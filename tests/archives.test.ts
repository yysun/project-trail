// Isolated CLI and API scenarios keep real provider histories and personal decisions untouched.
import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { origin, workspaceApi } from '../src/server/workspace.ts';
import { readState, update } from '../src/core/store.ts';
import { change, register, emptyWorkspace, type Source } from '../src/core/trail.ts';
import { ingest } from '../src/core/evidence.ts';
import { uniqueSources } from '../src/core/deduplicate.ts';
import { discoverProjects, withActivity, projectCards } from '../src/server/discovery.ts';
import { linkedFolders } from '../src/core/history-links.ts';
import { linkHistory } from '../src/server/history-links.ts';
import type { Evidence } from '../scripts/codex.ts';

function fixture(t: TestContext) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'pt-archive-')));
  const live = join(root, 'now', 'Same'),
    old = join(root, 'before', 'Same'),
    home = join(root, 'library');
  const claude = join(root, '.claude'),
    codex = join(root, '.codex');
  const save = (path: string, id: string, uuid: string, origin = 'human') => {
    const folder = join(claude, 'projects', path.replace(/[^a-zA-Z0-9]/g, '-'));
    mkdirSync(folder, { recursive: true });
    writeFileSync(
      join(folder, id + '.jsonl'),
      JSON.stringify({
        cwd: path,
        uuid,
        sessionId: id,
        type: 'user',
        origin: { kind: origin },
        message: { content: 'private chat' },
        timestamp: '2026-01-01T00:00:12Z',
      }),
    );
  };
  mkdirSync(live, { recursive: true });
  save(old, 'chat', '1');
  save(live, 'chat', '1');
  save(old, 'other', '2');
  save(join(root, 'generated'), 'auto', '3', 'peer');
  const env = {
    HOME: root,
    TRAIL_HOME: home,
    PATH: root + ':' + process.env.PATH,
    CODEX_HOME: codex,
    CLAUDE_CONFIG_DIR: claude,
  };
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return { root, home, env, live, old, claude, codex };
}
async function api(query: string, body?: unknown, status = 200) {
  const req = Object.assign(Readable.from(body ? [JSON.stringify(body)] : []), {
    url: '/api/trail' + query,
    method: body ? 'POST' : 'GET',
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

test('manual link checks opaque selections, coalesces identities, suspends returned paths and preserves state on undo', async (t) => {
  const { root, env, live, old, home, codex, claude } = fixture(t);
  const before = process.env;
  process.env = { ...before, ...env };
  t.after(() => {
    process.env = before;
  });
  const view = await api('?discover');
  const ready = await api('?discover=' + view.discovery.token + '&revision=0');
  assert.equal(ready.discovery.archived.length, 1);
  assert.equal(ready.projects.length, 1);
  assert.ok(
    !JSON.stringify(ready).includes(root) && !JSON.stringify(ready).includes('private chat'),
  );
  const from = ready.discovery.archived[0].id,
    to = ready.projects[0].id;
  const link = (a = from, b = to) => ({
    revision: 0,
    operation: { type: 'link-history', from: a, to: b },
  });
  await api('', link(old), 400);
  await api('', link(from, live), 400);
  await api('', link('arch-not-real'), 400);
  assert.equal(readState().revision, 0);
  await api('', link());
  const after = await api('?discover');
  assert.equal(after.discovery.archived[0].target, to);
  assert.deepEqual(after.projects[0].activity['Claude Code'], { messages: 2, chats: 2 });
  assert.deepEqual(linkedFolders(readState(), live), [old]);
  assert.equal(readState().projects.length, 0);
  const file = join(home, 'workspace.json');
  const bytes = readFileSync(file);
  await api('', link(), 409);
  assert.deepEqual(readFileSync(file), bytes);
  mkdirSync(old, { recursive: true });
  assert.deepEqual(linkedFolders(readState(), live), []);
  const fresh = await withActivity(await discoverProjects(codex, claude), codex, claude);
  assert.equal(projectCards(readState(), fresh).length, 2);
  assert.throws(() => linkHistory(emptyWorkspace(), fresh, [{ from, to }]), /unavailable/);
  await api('', { revision: 1, operation: { type: 'unlink-history', from } });
  assert.deepEqual(readState(), { ...emptyWorkspace(), revision: 2 });
});

test('CLI imports linked human evidence once and keeps the original numeric citation and decision', (t) => {
  const { home, root, live, old, env } = fixture(t);
  execFileSync('git', ['init', '-q', live]);
  const cli = resolve('skills/project-trail/scripts/trail.mjs');
  function run(args: string[], input?: unknown) {
    return JSON.parse(
      execFileSync(process.execPath, [cli, ...args], {
        cwd: root,
        env,
        input: JSON.stringify(input),
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      }),
    );
  }
  writeFileSync(
    join(root, 'codex'),
    `#!/usr/bin/env node
 const row={id:'t',cwd:${JSON.stringify(old)},source:'cli',threadSource:'user',ephemeral:false,attachedToThreadId:null,parentThreadId:null};
 const items=['Original','New'].map((text,i)=>({id:'m'+i,type:'userMessage',startedAtMs:60530,content:[{type:'text',text}]}));
 require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
   const {id,method,params}=JSON.parse(line);
   if(method==='initialized')return;
   let result={};
   if(method==='thread/list') result={data:params.cwd.includes(row.cwd)&&!params.archived?[row]:[],nextCursor:null};
   if(method==='thread/read')result={thread:row};
   if(method==='thread/turns/list')result={data:[{id:'u',itemsView:'full',items}],nextCursor:null};
   console.log(JSON.stringify({id,result}));
 });`,
    { mode: 0o700 },
  );
  const id = update(
    0,
    (s) => {
      const p = register(s, 'Current', live);
      p.sources.push({ id: '42', chat: 'snapshot', kind: 'request', text: 'Original', at: 60000 });
      const id = change(s, { type: 'create', project: p.id, title: 'Keep', ids: ['42'] });
      change(s, { type: 'edit', id, action: 'pause', note: 'Mine' });
      return id;
    },
    home,
  ).result;
  const before = run(['intention', 'show', id]);
  const pair = { from: old, to: live };
  assert.throws(() => run(['project', 'link-history'], { revision: 1, links: [pair, pair] }));
  assert.equal(readState(home).revision, 1);
  run(['project', 'link-history'], { revision: 1, links: [pair] });
  const first = run(['history', 'read', 'Current']);
  assert.equal(first.added, 4);
  assert.equal(readState(home).projects[0].sources.length, 5);
  assert.equal(first.sources.length, 4);
  assert.equal(run(['project', 'list']).projects[0].messages, 4);
  assert.equal(projectCards(readState(home))[0].messages, 4);
  assert.equal(first.sources.find((r: Source) => r.text === 'Original').id, '42');
  assert.equal(run(['history', 'read', 'Current']).added, 0);
  assert.deepEqual(run(['history', 'list', 'Current']).sources, first.sources);
  const after = run(['intention', 'show', id]);
  assert.deepEqual(after.intention, before.intention);
  assert.deepEqual(after.sources, before.sources);
});

test('same words across providers or ambiguous minutes never erase distinct human evidence', () => {
  const p = register(emptyWorkspace(), 'Project', '/repo');
  const src: Source = { id: '1', chat: 'snapshot', text: 'go', kind: 'request', at: 60000 };
  p.sources.push(src);
  const m: Evidence = {
    thread: 'c',
    item: 'one',
    turn: 'turn',
    kind: 'request',
    text: 'go',
    at: 60300,
  };
  assert.equal(
    ingest(p, [
      m,
      { ...m, item: 'two' },
      { ...m, thread: 'claude:c' },
      { ...m, item: 'three', kind: 'reply' },
      { ...m, item: 'four', at: null },
    ]).added,
    5,
  );
  assert.equal(uniqueSources(p.sources).length, 6);
  const rows = [src, { ...src, id: 's-review', chat: 'c', at: 60050 }];
  assert.deepEqual(uniqueSources(rows), [src]);
  assert.equal(rows.length, 2);
  assert.equal(uniqueSources([...rows, { ...src, id: '2' }]).length, 3);
});

test('separate reads retain both provider identities when a snapshot match becomes ambiguous', () => {
  const p = register(emptyWorkspace(), 'Project', '/repo');
  const original: Source = { id: '1', chat: 'snapshot', kind: 'request', text: 'yes', at: 60000 };
  p.sources.push(original);
  const first: Evidence = {
    thread: 'a',
    item: '1',
    turn: '1',
    kind: 'request',
    text: 'yes',
    at: 60040,
  };
  const later = { ...first, thread: 'b', at: 60200 };
  assert.equal(ingest(p, [first]).added, 1);
  assert.deepEqual(uniqueSources(p.sources), [original]);
  assert.equal(ingest(p, [later]).added, 1);
  assert.equal(ingest(p, [first, later]).added, 0);
  assert.deepEqual(
    uniqueSources(p.sources).map((m) => m.chat),
    ['snapshot', 'a', 'b'],
  );
});
