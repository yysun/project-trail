// Synthetic transcripts exercise the protocol without access to a Codex installation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { extractCodexItem, inventory, rootsFor, scopeFor } from '../scripts/codex.ts';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { coverage, macMessages } from '../scripts/sample.ts';

const row = {
  id: 't',
  cwd: '/mac',
  source: 'vscode',
  parentThreadId: null,
  attachedToThreadId: null,
  ephemeral: false,
};
const user = (id: string, text: string) => ({
  type: 'userMessage',
  id,
  startedAtMs: 123,
  content: [{ type: 'text', text }],
});
const page = (data: unknown[], nextCursor: string | null = null) => ({ data, nextCursor });
test('reused worktree paths cannot include unrelated checkouts', (t) => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'trail-roots-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const git = (...args: string[]) =>
    execFileSync('git', args, {
      cwd: base,
      stdio: 'ignore',
      env: { PATH: process.env.PATH, HOME: base, GIT_CONFIG_NOSYSTEM: '1' },
    });
  const root = join(base, 'main'),
    other = join(base, 'linked');
  git('init', root);
  git(
    '-C',
    root,
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '--allow-empty',
    '-m',
    'fixture',
  );
  git('-C', root, 'worktree', 'add', '--detach', other);
  assert.deepEqual(rootsFor(root), [root, other]);
  renameSync(other, join(base, 'removed'));
  git('init', other);
  assert.deepEqual(rootsFor(root), [root]);
});
test('a folder outside Git is its own root, but a folder inside a checkout must be its root', (t) => {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'trail-scope-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const plain = join(base, 'plain'),
    repo = join(plain, 'repo');
  mkdirSync(plain);
  execFileSync('git', ['init', '-q', repo], {
    env: { PATH: process.env.PATH, HOME: base, GIT_CONFIG_NOSYSTEM: '1' },
  });
  mkdirSync(join(repo, 'src'));
  assert.deepEqual(scopeFor(plain), [plain]);
  assert.deepEqual(scopeFor(repo), [repo]);
  assert.throws(() => scopeFor(join(repo, 'src')), /Expected checkout root/);
});
test('reads only scoped interactive history, paginates and attributes evidence', async () => {
  const second = { ...row, id: 'a', cwd: '/worktree' };
  const calls: string[] = [];
  const result = await inventory(['/mac', '/worktree'], async (method, params) => {
    const p = params as Record<string, unknown>;
    calls.push(method);
    if (method === 'thread/list') {
      assert.equal(p.currentAccountOnly, true);
      assert.equal(p.useStateDbOnly, true);
      assert.deepEqual(p.cwd, ['/mac', '/worktree']);
      if (p.archived) return page([second, row]);
      return p.cursor
        ? page([row])
        : page(
            [
              { ...row, id: 'other', cwd: '/mac-2' },
              { ...row, id: 'child', parentThreadId: 't' },
              { ...row, id: 'attached', attachedToThreadId: 'z' },
              { ...row, id: 'auto' },
            ],
            'c',
          );
    }
    if (method === 'thread/read') {
      assert.equal(p.includeTurns, false);
      assert.ok(['t', 'a', 'auto'].includes(String(p.threadId)));
      return {
        thread: {
          ...(p.threadId === 'a' ? second : row),
          id: p.threadId,
          threadSource: p.threadId === 'auto' ? 'automation' : 'user',
        },
      };
    }
    assert.equal(method, 'thread/turns/list');
    assert.notEqual(p.threadId, 'auto');
    assert.equal(p.sortDirection, 'asc');
    assert.equal(p.itemsView, 'full');
    if (p.threadId === 'a') return page([]);
    return p.cursor
      ? page([
          {
            itemsView: 'full',
            id: 'v',
            items: [
              user(
                '1',
                '<send_user_message_question_reply>[{"answer":"one"},{"answer":"two"}]</send_user_message_question_reply>',
              ),
              user('2', '<send_user_message_question_reply>broken'),
              {
                id: '3',
                type: 'agentMessage',
                phase: 'final_answer',
                text: 'done',
                startedAtMs: 234,
              },
            ],
          },
        ])
      : page(
          [
            {
              itemsView: 'full',
              id: 'u',
              items: [
                user('1', 'goal'),
                user('1', 'goal'),
                user('2', '<environment_context>foo'),
                { id: '3', type: 'agentMessage', phase: 'commentary', text: 'working' },
                { id: '4', type: 'commandExecution' },
              ],
            },
          ],
          'd',
        );
  });
  assert.equal(calls.filter((m) => m === 'thread/read').length, 3);
  assert.deepEqual([result.active, result.archived, result.skipped, result.gaps], [1, 1, 5, 1]);
  assert.deepEqual(
    result.messages.map((m) => [m.kind, m.text, m.thread, m.turn, m.item]),
    [
      ['request', 'goal', 't', 'u', '1'],
      ['reply', 'one two', 't', 'v', '1'],
      ['report', 'done', 't', 'v', '3'],
    ],
  );
});
test('incomplete or looping pagination cannot silently pass', async () => {
  await assert.rejects(
    inventory(['/test'], async () => page([], 'same')),
    /cursor/,
  );
  await assert.rejects(
    inventory(['/test'], async () => ({})),
    /page/,
  );
});
test('minute ties, changed wording and reports cannot inflate snapshot coverage', () => {
  const rows = macMessages({
    1: [0, '15 08:01', 'hello', 0],
    2: [0, '15 08:02', 'world', 1],
    3: [0, '15 08:03', 'a', 0],
    4: [5, '15 08:04', 'foreign', 0],
  });
  const item = {
    thread: 't',
    turn: 'u',
    item: 'i',
    at: rows[0].at,
    kind: 'request' as const,
    text: 'hello',
  };
  const counts = coverage(
    [
      item,
      item,
      { ...item, kind: 'reply', text: ' world ', at: rows[1].at },
      { ...item, kind: 'report', text: 'a', at: rows[2].at },
    ],
    rows,
  );
  assert.deepEqual(
    [counts.requests, counts.replies, counts.ambiguous, counts.missing],
    [0, 1, 1, 1],
  );
});

test('ambient browser snapshots alone are excluded while the human request keeps its citation text', () => {
  const context = '<in-app-browser-context source="ambient-ui-state">tab</in-app-browser-context>';
  assert.equal(extractCodexItem(user('1', context)), null);
  assert.equal(extractCodexItem(user('2', context + '\n## My request:  ')), null);
  const text = context + '\n## My request:\nRemember the search';
  assert.deepEqual(extractCodexItem(user('3', text)), { kind: 'request', text });
});
