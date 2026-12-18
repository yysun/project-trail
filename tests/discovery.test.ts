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
import { discoverProjects, withActivity, projectCards } from '../src/server/discovery.ts';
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
  const counted = await request('?revision=0&discover=' + view.discovery.token);
  assert.equal(counted.revision, 0);
  assert.deepEqual(counted.projects[1].activity, {
    Codex: null,
    'Claude Code': { messages: 0, chats: 0 },
  });
  assert.ok(
    !JSON.stringify(counted).includes(root) && !JSON.stringify(counted).includes('private'),
  );
  assert.deepEqual(await request('?revision=0&discover=' + counted.discovery.token), {
    revision: 0,
  });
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

test('activity counts only user items, preserves split chats and refreshes changed transcripts', async (t) => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'pt-counts-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'projects', root.replace(/[^a-zA-Z0-9]/g, '-'));
  mkdirSync(dir, { recursive: true });
  const continuation = '12345678-1234-1234-1234-123456789012';
  const state = new DatabaseSync(join(root, 'state_5.sqlite'));
  state.exec(
    'CREATE TABLE project_roots(path); CREATE TABLE threads(id,cwd,rollout_path,source,thread_source,attached_thread_parent_id)',
  );
  const add = state.prepare("INSERT INTO threads VALUES(?,?,?,'vscode','user',?)");
  add.run('split', root, 'rollout-' + continuation + '.jsonl', null);
  add.run('other', root, 'other.jsonl', null);
  add.run('child', root, 'child.jsonl', 'other');
  add.run('system-only', root, 'system.jsonl', null);
  state
    .prepare("INSERT INTO threads VALUES('unknown',?,'legacy.jsonl','vscode',NULL,NULL)")
    .run(root);
  state.close();
  const db = new DatabaseSync(join(root, 'thread_history_1.sqlite'));
  db.exec(`CREATE TABLE thread_items(thread_id,turn_id,item_type,item_json);
    CREATE TABLE thread_turns(thread_id,turn_id,rollout_ordinal,rollout_end_ordinal);
    INSERT INTO thread_turns VALUES ('split','prefix',1,8), ('split','overlap',9,15), ('${continuation}','next',10,20)`);
  const msg = db.prepare("INSERT INTO thread_items VALUES(?,?,'userMessage',?)");
  const user = (text: string) =>
    JSON.stringify({ id: 'item', type: 'userMessage', content: [{ type: 'text', text }] });
  for (const [id, turn] of [
    ['split', 'prefix'],
    ['split', 'overlap'],
    [continuation, 'next'],
    ['other', 't'],
    ['child', 'c'],
    ['unknown', 't'],
  ])
    msg.run(id, turn, user('private'));
  msg.run('other', 't', user('# AGENTS.md instructions'));
  msg.run(
    'system-only',
    't',
    user('<in-app-browser-context source="ambient-ui-state">status</in-app-browser-context>'),
  );
  msg.run('system-only', 't', user('<realtime_delegation>auto</realtime_delegation>'));
  msg.run(
    'system-only',
    't',
    JSON.stringify({ type: 'agentMessage', phase: 'final_answer', text: 'done' }),
  );
  msg.run('system-only', 't', 'invalid');
  msg.run(
    'other',
    'u',
    user('<send_user_message_question_reply>[{"answer":"Yes"}]</send_user_message_question_reply>'),
  );
  db.close();
  const write = (n: number) =>
    writeFileSync(
      join(dir, 'session.jsonl'),
      Array.from({ length: n }, (_, i) =>
        JSON.stringify({
          sessionId: 'session',
          cwd: root,
          uuid: String(i),
          timestamp: '2026-12-01T01:02:03Z',
          type: 'user',
          message: { content: 'private' },
          origin: { kind: 'human' },
          isMeta: i === 0,
        }),
      ).join('\n'),
    );
  writeFileSync(
    join(dir, 'generated.jsonl'),
    [
      { type: 'assistant', message: { content: 'report' } },
      { type: 'user', message: { content: 'unknown' } },
      { type: 'user', origin: { kind: 'peer' }, message: { content: 'agent' } },
      {
        type: 'user',
        message: { content: [{ type: 'tool_result', tool_use_id: 'ordinary', content: 'output' }] },
      },
    ]
      .map((r, i) => JSON.stringify({ sessionId: 'generated', cwd: root, uuid: String(i), ...r }))
      .join('\n'),
  );
  write(3);
  const data = await discoverProjects(root, root);
  const counts = await withActivity(data, root, root);
  assert.deepEqual(counts.entries[0].activity, {
    Codex: { messages: 4, chats: 2 },
    'Claude Code': { messages: 2, chats: 1 },
  });
  assert.equal((await withActivity(data, root, root)).token, counts.token);
  write(4);
  const changed = await withActivity(data, root, root);
  assert.notEqual(changed.token, counts.token);
  assert.deepEqual(changed.entries[0].activity?.['Claude Code'], { messages: 3, chats: 1 });
  const cards = JSON.stringify(projectCards(readState(join(root, 'empty')), changed));
  assert.ok(!cards.includes('private') && !cards.includes(root) && !cards.includes(continuation));
});
