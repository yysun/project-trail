// Isolated workspaces and a stdio Codex fixture exercise the public CLI and browser boundary.
import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import {
  chmodSync,
  mkdtempSync,
  mkdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
  readFileSync,
  statSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readState, update } from '../src/core/store.ts';
import { change, register, select, scoped } from '../src/core/trail.ts';
import { workspaceApi, origin } from '../src/server/workspace.ts';

function temp(t: TestContext) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'pt-test-')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test('atomic writes reject stale revisions, corrupt files, locks and symlinks', (t) => {
  const dir = temp(t),
    file = join(dir, 'workspace.json');
  update(0, (s) => register(s, 'Mac', '/mac'), dir);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  const before = readFileSync(file);
  assert.throws(() => update(0, (s) => register(s, 'Other', '/other'), dir), /changed/);
  assert.throws(
    () =>
      update(
        1,
        (s) => {
          s.projects[0].name = '';
        },
        dir,
      ),
    /text/,
  );
  assert.deepEqual(before, readFileSync(file));
  writeFileSync(join(dir, 'write.lock'), '1');
  assert.throws(() => update(1, () => {}, dir), /busy/);
  assert.deepEqual(before, readFileSync(file));
  chmodSync(file, 0o644);
  assert.throws(() => readState(dir), /Unsafe/);
  chmodSync(file, 0o600);
  writeFileSync(file, '{"version":2}');
  assert.throws(() => readState(dir), /Cannot read/);
  const unsafe = temp(t);
  symlinkSync(file, join(unsafe, 'workspace.json'));
  assert.throws(() => update(0, () => {}, unsafe), /Unsafe/);
  assert.equal(readFileSync(file, 'utf8'), '{"version":2}');
});
test('ambiguous names and dangling membership fail, ungrouping preserves projects', (t) => {
  const s = readState(temp(t)),
    a = register(s, 'Mac', '/a'),
    b = register(s, 'mac', '/b');
  assert.throws(() => select(s.projects, 'Mac'), /ambiguous/);
  const id = change(s, { type: 'group', name: 'Study', members: [a.id] });
  assert.throws(() => change(s, { type: 'group', name: 'study', members: [] }));
  assert.throws(() => change(s, { type: 'group', id, name: 'Study', members: ['unknown'] }));
  const first = change(s, { type: 'create', project: a.id, title: 'A' });
  const second = change(s, { type: 'create', project: b.id, title: 'B' });
  assert.throws(() => change(s, { type: 'merge', id: first, other: second }));
  assert.deepEqual(
    scoped(s, id).map((i) => i.id),
    [first],
  );
  change(s, { type: 'ungroup', id });
  assert.equal(scoped(s).length, 2);
});
test('CLI combines scoped Codex and Claude evidence, preserves human edits on refresh, merges and splits', (t) => {
  const cwd = temp(t),
    home = join(cwd, 'private'),
    root = join(cwd, 'Mac');
  const cli = fileURLToPath(new URL('../skills/project-trail/scripts/trail.mjs', import.meta.url));
  const env = { HOME: cwd, TRAIL_HOME: home, PATH: cwd + ':' + process.env.PATH };
  execFileSync('git', ['init', '-q', root], { cwd, env });
  writeFileSync(
    join(cwd, 'codex'),
    `#!/usr/bin/env node
 const row={id:'t',cwd:process.cwd()+'/Mac',source:'cli',ephemeral:false,attachedToThreadId:null,parentThreadId:null,threadSource:'user'};
 const items=['First','Second'].map(text=>({id:text,type:'userMessage',startedAtMs:42,content:[{type:'text',text}]}));
 items.push({id:'assistant',type:'agentMessage',phase:'final_answer',text:'Done',startedAtMs:55});
 require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  const {id,method,params}=JSON.parse(line);
  let result={};
  switch(method){
   case 'initialize':break;
   case 'initialized':return;
   case 'thread/list':
    if(params.cwd.length!==1||params.cwd[0]!==row.cwd)process.exit(2);
    result={data:params.archived?[]:[row,{...row,id:'other',cwd:'/outside'}],nextCursor:null};break;
   case 'thread/read':result={thread:row};break;
   case 'thread/turns/list':result={data:[{id:'turn',itemsView:'full',items}],nextCursor:null};break;
   default:process.exit(2);
  }
  console.log(JSON.stringify({id,result}));
 });`,
    { mode: 0o700 },
  );
  function run(args: string[], input?: object, error?: RegExp) {
    const r = spawnSync(process.execPath, [cli, ...args], {
      env,
      cwd,
      input: JSON.stringify(input),
      encoding: 'utf8',
      timeout: 10000,
    });
    if (error) {
      assert.equal(r.status, 1);
      assert.match(r.stderr, error);
      return;
    }
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout);
  }
  const project = run(['project', 'add', root]).result;
  const result = run(['history', 'read', project]);
  assert.equal(result.skipped, 1);
  assert.equal(result.added, 2);
  assert.equal(run(['history', 'read', project]).added, 0);
  const [a, b] = result.sources.map((s: { id: string }) => s.id);
  const proposal = {
    title: 'Host',
    ids: [a],
    source: a,
    decision: 'Requested',
    accepted: null,
    summary: 'Description',
  };
  const apply = ['intention', 'apply', project];
  const revision = run(['history', 'list', project]).revision;
  run(apply, { revision, intentions: [proposal, { ...proposal, accepted: b }] }, /cite/);
  run(apply, { revision, intentions: [{ ...proposal, verified: true }] }, /Unsupported/);
  run(
    apply,
    { revision, intentions: [{ ...proposal, outcome: 'Accepted' }] },
    /Unknown suggested outcome/,
  );
  assert.equal(readState(home).intentions.length, 0);
  const id = run(apply, {
    revision,
    intentions: [
      { ...proposal, area: 'Exploration', category: '试验', outcome: 'Changed direction' },
    ],
  }).result[0];
  const first = run(['intention', 'show', id]);
  assert.equal(first.current.suggestedOutcome, 'Changed direction');
  assert.equal(first.current.action, null);
  assert.equal(first.intention.proposal.category, '试验');
  assert.equal(first.intention.proposal.area, 'Exploration');
  run(apply, { revision, intentions: [proposal] }, /changed/);
  const accepted = run(['intention', 'accept', id]);
  const revised = run(apply, {
    revision: accepted.revision,
    intentions: [{ ...proposal, id, title: 'Different title', decision: 'Different decision' }],
  });
  const after = run(['intention', 'show', id]);
  assert.equal(after.current.title, 'Host');
  assert.equal(after.current.action, 'accept');
  assert.equal(after.intention.edits[0].reviewed.decision, 'Requested');
  assert.equal(after.intention.edits[0].reviewedOutcome, 'Changed direction');
  assert.equal(after.intention.suggestedOutcome, undefined);
  assert.equal(after.intention.proposal.decision, 'Different decision');
  const edit = run(['intention', 'edit', id], {
    revision: revised.revision,
    action: 'pause',
    note: 'Hold',
    title: 'Mine',
  });
  run(apply, {
    revision: edit.revision,
    intentions: [{ ...proposal, id, title: 'Updated', ids: [b], source: b, accepted: b }],
  });
  const show = () => run(['intention', 'show', id]);
  assert.equal(show().current.title, 'Mine');
  assert.equal(show().current.action, 'pause');
  assert.equal(show().intention.proposal.title, 'Updated');
  assert.equal(show().sources.length, 2);
  const branch = run(['intention', 'split', id, 'Part', b]).result;
  assert.equal(run(['intention', 'show', branch]).sources[0].text, 'Second');
  run(['intention', 'accept', branch]);
  run(['intention', 'merge', id, branch]);
  assert.equal(show().merged[0].action, 'accept');
  assert.equal(show().current.action, 'pause');
  assert.equal(show().sources.length, 2);
  run(['intention', 'rename', branch, 'Hidden'], undefined, /surviving/);
  run(['intention', 'abandon', id]);
  run(['intention', 'reopen', id]);
  assert.equal(show().current.action, 'reopen');

  const folder = join(cwd, '.claude', 'projects', root.replace(/[^a-zA-Z0-9]/g, '-'));
  mkdirSync(folder, { recursive: true });
  const file = join(folder, 't.jsonl');
  const line = (uuid: string, text: string, timestamp: string | null = null) =>
    JSON.stringify({
      type: 'user',
      origin: { kind: 'human' },
      sessionId: 't',
      uuid,
      cwd: root,
      timestamp,
      message: { content: text },
    });
  writeFileSync(
    file,
    [line('turn', 'First', new Date(10).toISOString()), line('other', 'Unknown time')].join('\n'),
  );
  const both = run(['history', 'read', project]);
  assert.equal(both.added, 2);
  assert.equal(both.providers.claude.undatedUsers, 1);
  assert.equal(both.providers.codex.request, 2);
  assert.equal(both.gaps, 1);
  assert.deepEqual(
    both.sources.map((s: { chat: string }) => s.chat),
    ['claude:t', 't', 't', 'claude:t'],
  );
  assert.equal(both.sources[1].id, a);
  assert.equal(both.sources[2].id, b);
  assert.deepEqual(run(['history', 'list', project]).sources, both.sources);
  const mixed = run(['intention', 'create', project, 'Mixed', a, both.sources[0].id]).result;
  assert.equal(run(['history', 'read', project]).added, 0);
  assert.equal(run(['intention', 'show', mixed]).sources.length, 2);
  assert.equal(show().current.action, 'reopen');
  const before = readState(home);
  writeFileSync(file, [line('new', 'Do not publish'), line('turn', 'Changed')].join('\n'));
  run(['history', 'read', project], undefined, /evidence changed/);
  assert.deepEqual(readState(home), before);
  writeFileSync(file, '');
  assert.deepEqual(run(['history', 'read', project]).sources, both.sources);
});
test('browser API requires local requests, checks revisions and rejects arbitrary project registration', async (t) => {
  const home = temp(t),
    old = process.env.TRAIL_HOME;
  process.env.TRAIL_HOME = home;
  t.after(() => {
    if (old === undefined) delete process.env.TRAIL_HOME;
    else process.env.TRAIL_HOME = old;
  });
  const target = origin();
  const headers = {
    host: new URL(target).host,
    origin: target,
    'x-project-trail': '1',
    'content-type': 'application/json',
  };
  async function post(body: string, override: Record<string, string> = {}) {
    const req = Object.assign(Readable.from([body]), {
      url: '/api/trail',
      headers: { ...headers, ...override },
      method: 'POST',
    });
    let code = 0;
    const res = {
      writeHead(n: number) {
        code = n;
      },
      end() {},
    };
    await workspaceApi(req as unknown as IncomingMessage, res as unknown as ServerResponse);
    return code;
  }
  const payload = JSON.stringify({
    revision: 0,
    operation: { type: 'group', name: 'Example', members: [] },
  });
  for (const key of ['origin', 'host', 'x-project-trail'])
    assert.equal(await post(payload, { [key]: 'outside' }), 403);
  assert.equal(await post('invalid'), 400);
  assert.equal(await post('x'.repeat(65537)), 413);
  assert.equal(
    await post(JSON.stringify({ revision: 0, operation: { type: 'register', path: '/outside' } })),
    400,
  );
  assert.equal(await post(payload), 200);
  assert.equal(await post(payload), 409);
  assert.equal(readState(home).revision, 1);
});

test('Projects home API sends saved counts without prompts or paths', async (t) => {
  const dir = temp(t),
    old = process.env.TRAIL_HOME;
  process.env.TRAIL_HOME = dir;
  t.after(() => {
    if (old === undefined) delete process.env.TRAIL_HOME;
    else process.env.TRAIL_HOME = old;
  });
  const id = update(0, (s) => {
    const p = register(s, 'Home', '/private/path');
    p.sources = ['a', 'b', 'a'].map((chat, n) => ({
      id: String(n),
      at: null,
      chat,
      kind: 'request',
      text: 'private text',
    }));
    return p.id;
  }).result;
  const req = {
    method: 'GET',
    url: '/api/trail',
    headers: { host: new URL(origin()).host, 'x-project-trail': '1' },
  };
  let response = '';
  const res = {
    writeHead(code: number) {
      assert.equal(code, 200);
    },
    end(body: string) {
      response = body;
    },
  };
  await workspaceApi(req as unknown as IncomingMessage, res as unknown as ServerResponse);
  assert.deepEqual(JSON.parse(response).projects, [{ id, name: 'Home', messages: 3, chats: 2 }]);
  assert.ok(!response.includes('private'));
});
