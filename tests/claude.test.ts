// Transcript fixtures contain only synthetic data. No host history or model is needed.
import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { readClaude } from '../scripts/claude.ts';

function fixture(t: TestContext) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'pt-claude-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, 'test-project');
  mkdirSync(root);
  const dir = (path: string) => join(base, path.replace(/[^a-zA-Z0-9]/g, '-'));
  function save(sessionId: string, rows: (object | string)[], cwd = root) {
    mkdirSync(dir(cwd), { recursive: true });
    writeFileSync(
      join(dir(cwd), sessionId + '.jsonl'),
      rows
        .map((row, i) =>
          typeof row === 'string'
            ? row
            : JSON.stringify({
                sessionId,
                cwd,
                uuid: String(i),
                timestamp: '2026-12-16T00:00:00Z',
                ...row,
              }),
        )
        .join('\n'),
    );
  }
  const read = (roots = [root]) => readClaude(roots, base);
  return { base, root, save, read, dir };
}
const user = (content: unknown) => ({
  type: 'user',
  message: { content },
  origin: { kind: 'human' },
});
const command = {
  ...user(
    '<command-message>plan</command-message><command-name>/plan</command-name><command-args>go</command-args>',
  ),
  origin: null,
};
const queue = { type: 'queue-operation', operation: 'enqueue', content: '/plan go' };
test('explicit prompts, image captions, scoped queued commands and linked answers only', async (t) => {
  const { save, read } = fixture(t);
  const ask = {
    type: 'assistant',
    message: { content: [{ type: 'tool_use', id: 'q', name: 'AskUserQuestion' }] },
  };
  const result = {
    ...user([{ type: 'tool_result', tool_use_id: 'q', content: 'never include' }]),
    toolUseResult: {
      questions: [{ question: 'Z' }, { question: 'A' }],
      answers: { A: 'second', Z: 'first' },
    },
  };
  save('a', [
    user('goal'),
    user([{ type: 'image' }, { type: 'text', text: 'caption' }]),
    queue,
    command,
    ask,
    result,
    { ...user('junk'), isMeta: true },
    { ...user('junk'), isCompactSummary: true },
    { ...user('junk'), isSidechain: true },
    user('<bash-input>ignored</bash-input>'),
    user('[Request interrupted by user]'),
    { ...user('notification'), origin: { kind: 'task-notification' } },
    user([{ type: 'tool_result', tool_use_id: 'other' }]),
    { ...user('unsupported'), origin: undefined },
    queue,
  ]);
  save('b', [command, result]);
  const r = await read();
  assert.deepEqual(
    r.messages.map((m) => [m.kind, m.text]),
    [
      ['request', 'goal'],
      ['request', 'caption'],
      ['request', '/plan go'],
      ['reply', 'first'],
      ['reply', 'second'],
    ],
  );
  assert.equal(r.gaps, 2);
  assert.equal(r.messages[3].thread, 'claude:a');
  assert.notEqual(r.messages[3].item, r.messages[4].item);
});
test('scope requires a matching root and session, allows real subdirectories and registered worktrees', async (t) => {
  const { save, read, base, root, dir } = fixture(t);
  assert.equal((await read()).messages.length, 0);
  const sub = join(root, 'docs'),
    nested = join(root, 'child'),
    other = join(base, 'worktree');
  mkdirSync(sub);
  mkdirSync(join(nested, '.git'), { recursive: true });
  mkdirSync(other);
  symlinkSync(other, join(root, 'redirect'));
  save('a', [
    user('yes'),
    { ...user('sub'), cwd: sub },
    { ...user('no'), cwd: nested },
    { ...user('no'), cwd: other },
    { ...user('no'), cwd: join(root, 'redirect') },
    { ...user('no'), sessionId: 'different' },
  ]);
  save('b', [
    { ...user('other repo'), cwd: root.replace('test-project', 'test.project') },
    user('no'),
  ]);
  save('c', [user('worktree')], other);
  symlinkSync(join(dir(root), 'a.jsonl'), join(dir(root), 'copy.jsonl'));
  mkdirSync(join(dir(root), 'subagents'));
  writeFileSync(join(dir(root), 'subagents', 'x.jsonl'), 'invalid');
  const r = await read([root, other]);
  assert.deepEqual(
    r.messages.map((m) => m.text),
    ['yes', 'sub', 'worktree'],
  );
  assert.deepEqual([r.sessions, r.gaps, r.skipped], [2, 4, 2]);
});
test('bad records are gaps, timestamps stay unknown and conflicting evidence fails', async (t) => {
  const { save, read } = fixture(t);
  const a = { ...user('keep'), uuid: 'a' };
  save('session', [a, a, '{', user([]), { ...user('undated'), timestamp: null }]);
  const r = await read();
  assert.equal(r.gaps, 3);
  assert.deepEqual(
    r.messages.map((m) => m.at),
    [Date.parse('2026-12-16T00:00:00Z'), null],
  );
  save('session', [a, { ...user('conflict'), uuid: 'a' }]);
  await assert.rejects(read(), /Conflicting/);
});
