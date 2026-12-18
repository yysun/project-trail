// Exercise discovery with synthetic loopback responses. Never open a real user library in tests.
import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
  existsSync,
  symlinkSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { discover, origin, serverInfo } from '../src/server/runtime.ts';
import { home } from '../src/core/store.ts';
import { run } from '../src/cli/main.ts';

function setup(t: TestContext) {
  const before = { ...process.env };
  const dir = mkdtempSync(join(tmpdir(), 'trail-server-'));
  t.after(() => {
    for (const key of ['HOME', 'TRAIL_HOME', 'TRAIL_PORT']) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
    rmSync(dir, { recursive: true, force: true });
  });
  process.env.HOME = dir;
  delete process.env.TRAIL_HOME;
  delete process.env.TRAIL_PORT;
  assert.equal(home(), join(dir, '.project-trail'));
  const file = join(home(), 'server.json');
  const requests: string[] = [];
  const running = new Map<string, unknown>();
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    requests.push(url);
    assert.equal(options.redirect, 'manual');
    if (!running.has(url)) throw new Error('No listener');
    return Response.json(running.get(url));
  });
  const endpoint = (n: number) => origin(n) + '/api/trail?ping';
  return {
    dir,
    file,
    requests,
    endpoint,
    running,
    read: () => JSON.parse(readFileSync(file, 'utf8')),
  };
}

test('trail open prints named links for project and group selections and keeps intention IDs', async (t) => {
  const { dir, endpoint, running } = setup(t);
  const server = serverInfo(43173);
  running.set(endpoint(server.port), server);
  const project = await run(['project', 'add', dir, 'My App']);
  const group = await run(['group', 'create', 'My Group', 'My App']);
  const item = await run(['intention', 'create', 'My App', 'Example']);
  const base = server.url + '/#trail';
  assert.equal(await run(['open']), base);
  for (const [record, name, path] of [
    [project, 'My App', '/project/my-app'],
    [group, 'My Group', '/group/my-group'],
  ] as const) {
    assert.equal(await run(['open', name]), base + path);
    assert.equal(await run(['open', (record as { result: string }).result]), base + path);
  }
  const id = (item as { result: string }).result;
  assert.equal(await run(['open', id]), base + '/' + id);
});
test('a live custom server wins over the caller port and keeps the same private record', async (t) => {
  const { file, requests, endpoint, running, read } = setup(t);
  const server = serverInfo(43301);
  assert.deepEqual(await discover(server), server);
  assert.deepEqual(read(), server);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal(statSync(home()).mode & 0o777, 0o700);
  const original = statSync(file).ino;
  running.set(endpoint(server.port), server);
  process.env.TRAIL_PORT = '43302';
  assert.deepEqual(await discover(), server);
  assert.deepEqual(await discover(serverInfo(43302)), server);
  assert.equal(statSync(file).ino, original);
  assert.deepEqual(requests, [endpoint(server.port), endpoint(server.port)]);
  assert(!existsSync(join(home(), 'workspace.json')));
});
test('repairs corrupt or stale records and never follows a stored URL or a redirect', async (t) => {
  const { file, requests, endpoint, running, read } = setup(t);
  const actual = serverInfo(43173);
  await discover(actual);
  running.set(endpoint(43173), actual);
  for (const raw of [
    '{',
    'x'.repeat(5000),
    JSON.stringify({ ...serverInfo(43432), url: 'https://example.invalid' }),
    JSON.stringify({ ...actual, pid: 1 }),
  ]) {
    writeFileSync(file, raw);
    assert.deepEqual(await discover(), actual);
    assert.deepEqual(read(), actual);
  }
  assert.deepEqual(requests, Array(4).fill(endpoint(43173)));
  const stale = serverInfo(43333);
  writeFileSync(file, JSON.stringify(stale));
  running.set(endpoint(stale.port), { ...stale, workspace: 'other' });
  assert.deepEqual(await discover(), actual);
  assert.deepEqual(requests.slice(-2), [endpoint(stale.port), endpoint(43173)]);
});
test('foreign live port fails closed, alternate home stays isolated, unsafe metadata is refused', async (t) => {
  const { dir, requests, endpoint, running } = setup(t);
  const server = serverInfo(43173);
  await discover(server);
  running.set(endpoint(server.port), server);
  process.env.TRAIL_HOME = join(dir, 'other');
  await assert.rejects(discover(), /another workspace/);
  assert(!existsSync(home()));
  process.env.TRAIL_PORT = '65536';
  await assert.rejects(discover(), /Invalid TRAIL_PORT/);
  process.env.TRAIL_HOME = dir;
  symlinkSync(join(dir, '.project-trail', 'server.json'), join(dir, 'server.json'));
  await assert.rejects(discover(), /Unsafe/);
  assert.deepEqual(requests, [endpoint(43173)]);
});
test('a delayed probe cannot overwrite the winner of a concurrent registration', async (t) => {
  const { endpoint, running, read } = setup(t);
  const old = serverInfo(43333);
  const winner = serverInfo(43334);
  await discover(old);
  running.set(endpoint(winner.port), winner);
  const [a, b] = await Promise.all([discover(winner), discover(serverInfo(43335))]);
  assert.deepEqual(a, winner);
  assert.deepEqual(b, winner);
  assert.deepEqual(read(), winner);
});
