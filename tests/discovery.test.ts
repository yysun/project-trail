// Exercise Studio discovery with isolated local indexes, transcripts and a private library.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readState } from '../src/core/store.ts';
import { discoverProjects } from '../src/server/discovery.ts';
import { workspaceApi, origin } from '../src/server/workspace.ts';

async function request(query: string, body?: object, status = 200) {
  const req = Object.assign(Readable.from(body ? [JSON.stringify(body)] : []), {
    method: body ? 'POST' : 'GET',
    url: '/api/trail' + query,
    headers: {
      host: new URL(origin()).host,
      origin: origin(),
      'x-project-trail': '1',
      'content-type': 'application/json',
    },
  });
  let response = '';
  const res = {
    writeHead(code: number) {
      assert.equal(code, status);
    },
    end(data: string) {
      response = data;
    },
  };
  await workspaceApi(req as unknown as IncomingMessage, res as unknown as ServerResponse);
  return JSON.parse(response);
}

test('discovery unifies real folders without importing chats and validates members again at save', async (t) => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'pt-discovery-')));
  const folder = (name: string) => {
    const path = join(root, name);
    mkdirSync(path, { recursive: true });
    return path;
  };
  const codex = folder('codex'),
    claude = folder('claude'),
    home = join(root, 'library');
  const old = process.env;
  process.env = { ...old, CODEX_HOME: codex, CLAUDE_CONFIG_DIR: claude, TRAIL_HOME: home };
  t.after(() => {
    process.env = old;
    rmSync(root, { recursive: true, force: true });
  });
  assert.deepEqual((await discoverProjects()).entries, []);
  const shared = folder('Shared'),
    alias = join(root, 'alias'),
    a = folder('one/Twin'),
    b = folder('two/Twin');
  symlinkSync(shared, alias);
  const file = join(codex, 'state_5.sqlite');
  const db = new DatabaseSync(file);
  db.exec(
    'CREATE TABLE project_roots(path); CREATE TABLE threads(cwd,source,thread_source,attached_thread_parent_id)',
  );
  const add = db.prepare('INSERT INTO project_roots VALUES(?)');
  for (const path of [shared, a, join(root, 'missing')]) add.run(path);
  const thread = db.prepare("INSERT INTO threads VALUES(?,'vscode',?,?)");
  thread.run(folder('Thread'), null, null);
  thread.run(folder('Child'), 'user', 'parent');
  thread.run(folder('Agent'), 'agent', null);
  db.close();
  writeFileSync(
    join(claude, '.claude.json'),
    JSON.stringify({ projects: { [alias]: {}, [b]: {} }, secret: 'private' }),
  );
  writeFileSync(
    join(claude, 'history.jsonl'),
    JSON.stringify({ project: folder('History'), display: 'private' }),
  );
  const dir = folder('claude/projects/test');
  writeFileSync(
    join(dir, 'session.jsonl'),
    [
      {},
      { cwd: root, isSidechain: true },
      { cwd: folder('Transcript'), message: 'private' },
      { cwd: root },
    ]
      .map((r) => JSON.stringify(r))
      .join('\n'),
  );
  const view = await request('?discover');
  assert.equal(view.discovery.missing, 1);
  assert.deepEqual(view.discovery.partial, []);
  assert.deepEqual(
    view.projects.map((p: { name: string }) => p.name),
    ['History', 'Shared', 'Thread', 'Transcript', 'Twin', 'Twin'],
  );
  assert.deepEqual(view.projects[1].providers, ['Codex', 'Claude Code']);
  assert.equal(new Set(view.projects.map((p: { id: string }) => p.id)).size, 6);
  assert.ok(!JSON.stringify(view).includes(root) && !JSON.stringify(view).includes('private'));
  assert.deepEqual(await request('?revision=0&discover=' + view.discovery.token), { revision: 0 });
  assert.equal((await request('?revision=0&discover=old')).projects.length, 6);
  assert.ok(!existsSync(home));
  const group = (members: string[]) => ({
    revision: 0,
    operation: { type: 'group', name: 'Trial', members },
  });
  const id = view.projects[1].id;
  await request('', group([id, 'found-unknown']), 400);
  rmSync(a, { recursive: true });
  await request('', group([id, view.projects[4].id]), 400);
  assert.ok(!existsSync(join(home, 'workspace.json')));
  await request('', group([id]));
  await request('', group([view.projects[2].id]), 409);
  const saved = readState();
  assert.deepEqual(
    saved.projects.map((p) => p.path),
    [shared],
  );
  assert.deepEqual(saved.groups[0].members, [saved.projects[0].id]);
  assert.deepEqual(saved.projects[0].sources, []);
  const merged = (await request('?discover')).projects;
  assert.equal(merged[0].id, saved.projects[0].id);
  assert.deepEqual(merged[0].providers, ['Codex', 'Claude Code']);
  assert.equal(merged.length, 5);
  writeFileSync(join(claude, '.claude.json'), 'malformed');
  writeFileSync(file, 'malformed');
  const degraded = await discoverProjects();
  assert.deepEqual(degraded.coverage.partial, ['Codex', 'Claude Code']);
  assert.deepEqual(
    degraded.entries.map((p) => p.name),
    ['History', 'Transcript'],
  );
});
