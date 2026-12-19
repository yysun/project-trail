// Drive the standalone bundle against synthetic providers. PATH and both history
// roots are isolated so these tests cannot read account data or launch a real CLI.
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { promisify } from 'node:util';
import { WebSocketServer } from 'ws';

async function fixture(t: TestContext, { git = true } = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'pt-src-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cwd = join(root, 'client');
  const env = {
    HOME: root,
    TRAIL_HOME: join(root, 'library'),
    PATH: root,
    CODEX_HOME: join(root, 'codex home'),
    CLAUDE_CONFIG_DIR: join(root, 'transcripts'),
  };
  symlinkSync(execFileSync('which', ['git'], { encoding: 'utf8' }).trim(), join(root, 'git'));
  symlinkSync(process.execPath, join(root, 'node'));
  if (git) execFileSync('git', ['init', '-q', cwd], { env });
  else mkdirSync(cwd);
  const cli = join(root, 'trail.mjs');
  copyFileSync(new URL('../skills/project-trail/scripts/trail.mjs', import.meta.url), cli);
  const run = async (...args: string[]) => {
    const { stdout } = await promisify(execFile)(process.execPath, [cli, ...args], {
      cwd,
      env,
      timeout: 10000,
    });
    return JSON.parse(stdout);
  };
  await run('project', 'add', '.', 'Demo');
  const read = () => run('history', 'read', 'Demo');
  const list = () => run('history', 'list', 'Demo');
  const transcripts = join(env.CLAUDE_CONFIG_DIR, 'projects', cwd.replace(/[^a-zA-Z0-9]/g, '-'));
  function transcript(conflict = false) {
    mkdirSync(transcripts, { recursive: true });
    const row = {
      type: 'user',
      origin: { kind: 'human' },
      sessionId: 'session',
      uuid: 'u1',
      cwd,
      timestamp: '2026-01-01T00:00:00Z',
    };
    const lines = conflict ? ['From transcript', 'Conflict'] : ['From transcript'];
    writeFileSync(
      join(transcripts, 'session.jsonl'),
      lines.map((content) => JSON.stringify({ ...row, message: { content } })).join('\n'),
    );
  }
  const marker = join(root, 'cli-started');
  function installCli() {
    writeFileSync(
      join(root, 'codex'),
      `#!/usr/bin/env node
      if (process.argv[2]!=='app-server') process.exit(2);
      require('node:fs').writeFileSync(${JSON.stringify(marker)},'1');
      require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
        const {id,method}=JSON.parse(line);
        if(method==='initialized')return;
        const result=method==='initialize'?{}:{data:[],nextCursor:null};
        console.log(JSON.stringify({id,result}));
      });`,
      { mode: 0o700 },
    );
  }
  async function daemon(drop = false) {
    const dir = join(env.CODEX_HOME, 'app-server-control');
    mkdirSync(dir, { recursive: true });
    const path = join(root, 's');
    const server = createServer();
    const ws = new WebSocketServer({ server });
    t.after(() => {
      for (const c of ws.clients) c.terminate();
      ws.close();
      server.close();
    });
    const methods: string[] = [];
    const row = {
      id: 't',
      cwd,
      source: 'cli',
      parentThreadId: null,
      attachedToThreadId: null,
      ephemeral: false,
      threadSource: 'user',
    };
    ws.on('connection', (socket) => {
      socket.on('message', (data) => {
        const { id, method, params } = JSON.parse(data.toString());
        methods.push(method);
        if (method === 'initialized') return;
        let result;
        if (method === 'initialize') {
          socket.send(JSON.stringify({ method: 'notice', params: {} }));
          result = {};
        } else if (method === 'thread/list') {
          assert.deepEqual(params.cwd, [cwd]);
          assert.equal(params.currentAccountOnly, true);
          if (drop && params.archived) return socket.terminate();
          result = { data: params.archived ? [] : [row], nextCursor: null };
        } else if (method === 'thread/read') {
          result = { thread: row };
        } else {
          assert.equal(method, 'thread/turns/list');
          result = {
            data: [
              {
                id: 'turn',
                itemsView: 'full',
                items: [
                  {
                    type: 'userMessage',
                    id: 'item',
                    startedAtMs: 10,
                    content: [{ type: 'text', text: 'From socket' }],
                  },
                ],
              },
            ],
            nextCursor: null,
          };
        }
        socket.send(JSON.stringify({ id, result }));
      });
    });
    server.listen(path);
    await once(server, 'listening');
    symlinkSync(path, join(dir, 'app-server-control.sock'));
    return methods;
  }
  return { read, list, transcript, installCli, marker, daemon, cwd, env, transcripts };
}

test('running server wins over CLI, and conflicting Claude records do not block Codex', async (t) => {
  const f = await fixture(t);
  const calls = await f.daemon();
  f.installCli();
  f.transcript(true);
  const result = await f.read();
  assert.equal(result.providers.codex.transport, 'socket');
  assert.equal(result.providers.claude.status, 'unavailable');
  assert.deepEqual(
    result.sources.map((m: { text: string }) => m.text),
    ['From socket'],
  );
  assert.deepEqual(calls, [
    'initialize',
    'initialized',
    'thread/list',
    'thread/read',
    'thread/turns/list',
    'thread/list',
  ]);
  assert.equal(existsSync(f.marker), false);
});

test('a dropped socket discards partial results and retries the full read via CLI', async (t) => {
  const f = await fixture(t);
  const calls = await f.daemon(true);
  f.installCli();
  f.transcript();
  const result = await f.read();
  assert.ok(calls.includes('thread/turns/list'));
  assert.ok(existsSync(f.marker));
  assert.equal(result.providers.codex.transport, 'cli');
  assert.equal(result.providers.codex.status, 'ok');
  assert.deepEqual(
    result.sources.map((m: { text: string }) => m.text),
    ['From transcript'],
  );
});

test('Claude Code alone works without Codex and a later combined read preserves citations', async (t) => {
  const f = await fixture(t);
  f.transcript();
  const first = await f.read();
  assert.equal(first.providers.codex.status, 'unavailable');
  assert.equal(first.providers.claude.status, 'ok');
  assert.equal(first.added, 1);
  assert.equal(first.sources[0].text, 'From transcript');
  await f.daemon();
  const both = await f.read();
  assert.equal(both.providers.codex.transport, 'socket');
  assert.equal(both.added, 1);
  assert.equal(both.sources[1].id, first.sources[0].id);
  assert.equal((await f.read()).added, 0);
});

test('no available readers leaves the saved library untouched', async (t) => {
  const f = await fixture(t);
  const before = await f.list();
  await assert.rejects(f.read(), /Neither Codex nor Claude Code history is available/);
  assert.deepEqual(await f.list(), before);
  f.installCli();
  const empty = await f.read();
  assert.equal(empty.providers.codex.transport, 'cli');
  assert.equal(empty.providers.claude.status, 'unavailable');
  assert.equal(empty.added, 0);
});

test('a folder outside Git is its own root and excludes prompts typed in nested repositories', async (t) => {
  const f = await fixture(t, { git: false });
  const nested = join(f.cwd, 'api');
  execFileSync('git', ['init', '-q', nested], { env: f.env });
  mkdirSync(f.transcripts, { recursive: true });
  const row = (uuid: string, cwd: string, content: string) =>
    JSON.stringify({
      type: 'user',
      origin: { kind: 'human' },
      sessionId: 'session',
      uuid,
      cwd,
      timestamp: '2026-01-01T00:00:00Z',
      message: { content },
    });
  writeFileSync(
    join(f.transcripts, 'session.jsonl'),
    [row('u1', f.cwd, 'At the root'), row('u2', nested, 'Inside the nested repository')].join('\n'),
  );
  await f.daemon();
  const result = await f.read();
  assert.equal(result.providers.codex.status, 'ok');
  assert.equal(result.providers.codex.worktrees, 1);
  assert.equal(result.providers.claude.status, 'ok');
  assert.deepEqual(result.sources.map((m: { text: string }) => m.text).sort(), [
    'At the root',
    'From socket',
  ]);
});
