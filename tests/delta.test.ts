// Drive the standalone skill against disposable chat files, repos and library. No live chat client.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

function fixture(t: TestContext) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'trail-delta-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const project = join(root, 'Reader'),
    library = join(root, 'library');
  const env = {
    HOME: root,
    TRAIL_HOME: library,
    CODEX_HOME: join(root, 'codex-home'),
    CLAUDE_CONFIG_DIR: join(root, 'local'),
    PATH: root,
    GIT_CONFIG_NOSYSTEM: '1',
  };
  symlinkSync(execFileSync('which', ['git'], { encoding: 'utf8' }).trim(), join(root, 'git'));
  const git = (cwd: string, ...args: string[]) =>
    execFileSync(
      'git',
      ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args],
      { env, cwd, encoding: 'utf8', stdio: 'pipe' },
    ).trim();
  const cli = fileURLToPath(new URL('../skills/project-trail/scripts/trail.mjs', import.meta.url));
  const run = (args: string[], data?: object) =>
    JSON.parse(
      execFileSync(process.execPath, [cli, ...args], {
        env,
        cwd: root,
        input: JSON.stringify(data),
        encoding: 'utf8',
        stdio: 'pipe',
        timeout: 10000,
      }),
    );
  const transcript = join(env.CLAUDE_CONFIG_DIR, 'projects', project.replace(/[^a-zA-Z0-9]/g, '-'));
  const chat = (sessionId: string, ...turns: string[]) =>
    writeFileSync(
      join(transcript, sessionId + '.jsonl'),
      turns
        .map((content, i) =>
          JSON.stringify({
            sessionId,
            cwd: project,
            uuid: 'm' + i,
            type: i % 2 ? 'assistant' : 'user',
            origin: { kind: i % 2 ? 'assistant' : 'human' },
            message: { content },
            timestamp: '2025-01-01T00:00:00Z',
          }),
        )
        .join('\n'),
    );
  mkdirSync(transcript, { recursive: true });
  mkdirSync(project);
  const id = run(['project', 'add', project]).result;
  const scan = (...args: string[]) => run(['--delta', id, ...args]);
  const begin = () => scan('begin');
  const finish = (r: { token: string; revision: number }, ...ids: string[]) =>
    scan('finish', r.token, String(r.revision), ...ids);
  const caches = () =>
    readdirSync(library)
      .filter((n) => n.startsWith('analysis-'))
      .map((n) => join(library, n));
  return { root, project, git, run, chat, scan, begin, finish, caches, id, transcript, env };
}

test('chat delta replays interrupted reads, checks roles, detects edits and refuses citation drift', (t) => {
  const { run, id, chat, scan, begin, finish, caches, env } = fixture(t);
  chat('a', 'Keep local only.', 'I will publish.');
  chat('b', 'Unrelated.');
  assert.equal(scan().mode, 'full');
  assert.deepEqual(caches(), []);
  const first = begin();
  assert.equal(first.projects[0].discovery.messages.length, 3);
  const second = begin();
  assert.equal(second.mode, 'full');
  assert.throws(() => finish(first), /Stale/);
  finish(second);
  const [cache] = caches();
  assert.equal(statSync(cache).mode & 0o777, 0o600);
  const bytes = readFileSync(cache, 'utf8');
  assert.doesNotMatch(bytes, /Keep local|I will publish|Unrelated/);
  assert.equal(scan().mode, 'unchanged');
  assert.equal(readFileSync(cache, 'utf8'), bytes);
  chat('a', 'Keep local only.', 'Preview only.', 'Yes.');
  const next = begin();
  assert.deepEqual(
    next.projects[0].discovery.messages.map((m: any) => [m.role, m.change, m.text]),
    [
      ['assistant', 'edited', 'Preview only.'],
      ['user', 'added', 'Yes.'],
    ],
  );
  assert.deepEqual(
    run(['--review-context', id, 'claude:a']).messages.map((m: any) => m.text),
    ['Keep local only.', 'Preview only.', 'Yes.'],
  );
  chat('a', 'Keep local only.', 'Preview only.', 'Yes.', 'Ready.');
  finish(next);
  assert.deepEqual(
    scan().projects[0].discovery.messages.map((m: any) => m.text),
    ['Ready.'],
  );
  const imported = run(['history', 'read', id]);
  const source = imported.sources.find((m: any) => m.text === 'Yes.').id;
  const analysis = begin();
  const saved = run(['intention', 'apply', id], {
    revision: analysis.revision,
    intentions: [
      {
        title: 'Local preview',
        ids: [source],
        source,
        decision: 'Keep the preview local.',
        summary: 'Preview only.',
        outcome: 'Survived',
      },
    ],
  });
  const row = saved.result[0];
  assert.equal(run(['intention', 'show', row]).current.suggestedOutcome, 'Survived');
  assert.throws(() => finish(analysis, row), /Workspace changed/);
  finish({ ...analysis, revision: saved.revision }, row);
  assert.equal(scan().mode, 'unchanged');
  const pending = begin();
  const pause = run(['intention', 'pause', row]);
  assert.throws(() => finish({ ...pending, revision: pause.revision }), /Unreviewed/);
  assert.deepEqual(scan().changedRows, [row]);
  chat('a', 'Keep local only.', 'Preview only.', 'No.');
  const conflict = begin();
  assert.deepEqual(conflict.projects[0].conflicts, [source]);
  assert.equal(conflict.blocked, true);
  assert.equal(conflict.token, undefined);
  assert.equal(run(['intention', 'show', row]).current.action, 'pause');
  chat('a', 'Keep local only.', 'Preview only.', 'Yes.');
  const gone = begin();
  assert.equal(gone.projects[0].discovery.removed.length, 1);
  finish(gone);
  renameSync(env.CLAUDE_CONFIG_DIR, env.CLAUDE_CONFIG_DIR + '-old');
  const offline = begin();
  assert.equal(offline.projects[0].coverageChanged, true);
  assert.equal(offline.projects[0].discovery.removed.length, 0);
  finish(offline);
  renameSync(env.CLAUDE_CONFIG_DIR + '-old', env.CLAUDE_CONFIG_DIR);
  assert.equal(scan().projects[0].coverageChanged, true);
  writeFileSync(cache, 'broken');
  assert.equal(scan().mode, 'full');
});

test('documents and nested Git use distinct roots, detect old edits, removals and rewrites', (t) => {
  const { project, root, git, scan, begin, finish } = fixture(t);
  const child = join(project, '.projects', 'API');
  const req = join(project, '.docs', 'reqs'),
    done = join(child, '.docs', 'done');
  for (const dir of [req, done, join(child, '.docs', 'reqs')]) mkdirSync(dir, { recursive: true });
  const file = join(req, 'read.md');
  writeFileSync(file, 'Offline A');
  writeFileSync(join(done, 'read.md'), 'Checked');
  writeFileSync(join(child, '.docs', 'reqs', 'other.md'), 'Skip');
  symlinkSync(root, join(project, 'cycle'));
  symlinkSync(join(done, 'read.md'), join(req, 'foreign.md'));
  git(child, 'init', '-q');
  git(child, 'commit', '--allow-empty', '-m', 'old');
  const initial = begin();
  assert.deepEqual(initial.projects[0].discovery.requirements.changed, ['.docs/reqs/read.md']);
  assert.deepEqual(initial.projects[0].verification.done.changed, [
    '.projects/API/.docs/done/read.md',
  ]);
  assert.equal(initial.projects[0].verification.repositories[0].kind, 'new');
  finish(initial);
  const stamp = statSync(file).mtime;
  writeFileSync(file, 'Offline B');
  utimesSync(file, stamp, stamp);
  rmSync(join(done, 'read.md'));
  git(child, 'commit', '--allow-empty', '-m', 'Remove offline support');
  const update = begin();
  const result = update.projects[0];
  assert.deepEqual(result.discovery.requirements.changed, ['.docs/reqs/read.md']);
  assert.deepEqual(result.verification.done.removed, ['.projects/API/.docs/done/read.md']);
  assert.equal(result.verification.repositories[0].commits.length, 1);
  assert.match(result.verification.repositories[0].commits[0], /Remove offline/);
  finish(update);
  utimesSync(file, new Date(), new Date());
  assert.equal(scan().mode, 'unchanged');
  git(child, 'commit', '--amend', '--allow-empty', '-m', 'rewrite');
  rmSync(file);
  const rewritten = scan().projects[0];
  assert.equal(rewritten.verification.repositories[0].kind, 'recheck');
  assert.deepEqual(rewritten.discovery.requirements.removed, ['.docs/reqs/read.md']);
});

test('group baselines are isolated, invalidated on membership change and never advance across an import', (t) => {
  const { id, project, run, chat, scan, begin, finish } = fixture(t);
  const nested = join(project, 'sub');
  mkdirSync(nested);
  const sibling = run(['project', 'add', nested]).result;
  mkdirSync(join(nested, '.docs', 'done'), { recursive: true });
  writeFileSync(join(nested, '.docs', 'done', 'private.md'), 'Other project');
  const group = run(['group', 'create', 'Both', id, sibling]).result;
  const first = run(['--delta', group, 'begin']);
  assert.deepEqual(
    first.projects.map((p: any) => p.project),
    [id, sibling],
  );
  assert.deepEqual(first.projects[0].verification.done.changed, []);
  assert.deepEqual(first.projects[1].verification.done.changed, ['.docs/done/private.md']);
  assert.deepEqual(scan().projects[0].verification.done.changed, []);
  run(['--delta', group, 'finish', first.token, String(first.revision)]);
  assert.equal(scan().mode, 'full');
  const p = begin();
  chat('a', 'new');
  const imported = run(['history', 'read', id]);
  assert.throws(() => finish({ ...p, revision: imported.revision }), /Saved history changed/);
  assert.equal(run(['--delta', group]).mode, 'incremental');
  run(['group', 'remove', group, sibling]);
  assert.equal(run(['--delta', group]).mode, 'full');
});

test('evidence archive topic names are not build outputs', (t) => {
  const { project, begin, finish, scan } = fixture(t);
  const dir = join(project, '.docs', 'reqs', 'build');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'rule.md');
  writeFileSync(file, 'Do not deploy.');
  const first = begin();
  assert.deepEqual(first.projects[0].discovery.requirements.changed, ['.docs/reqs/build/rule.md']);
  finish(first);
  writeFileSync(file, 'Require explicit signoff.');
  assert.deepEqual(scan().projects[0].discovery.requirements.changed, ['.docs/reqs/build/rule.md']);
});

test('newly visible Git history requires review even at the same shallow HEAD', (t) => {
  const { root, project, begin, finish, scan, git } = fixture(t);
  const source = join(root, 'source');
  mkdirSync(source);
  git(source, 'init', '-q');
  for (const text of ['First', 'Revert release', 'Current'])
    git(source, 'commit', '--allow-empty', '-m', text);
  const child = join(project, 'nested');
  git(project, 'clone', '--depth=1', 'file://' + source, child);
  const initial = begin();
  finish(initial);
  assert.equal(scan().mode, 'unchanged');
  git(child, 'fetch', '--deepen=1');
  const result = scan().projects[0];
  assert.deepEqual(result.shallow, ['nested']);
  const repo = result.verification.repositories[0];
  assert.equal(repo.kind, 'recheck');
  assert.equal(repo.head, repo.prior);
});
