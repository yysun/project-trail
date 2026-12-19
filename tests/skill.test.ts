// Exercise only the shipped skill, through a user-level link in a temporary home.
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';

test('linked skill runs CLI and interactive Studio without a checkout or npm packages', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'trail-skill-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  // A surrounding CommonJS project must not affect the standalone ES module.
  writeFileSync(join(root, 'package.json'), JSON.stringify({ type: 'commonjs' }));
  const skill = join(root, 'skill source', 'project-trail');
  const links = join(root, '.agents', 'skills');
  const cwd = join(root, 'work');
  cpSync(new URL('../skills/project-trail/', import.meta.url), skill, { recursive: true });
  mkdirSync(links, { recursive: true });
  symlinkSync(skill, join(links, 'project-trail'), 'dir');
  mkdirSync(join(cwd, 'Client'), { recursive: true });
  const cli = join(links, 'project-trail', 'scripts', 'trail.mjs');
  const command = join(root, '.local', 'bin', 'trail');
  mkdirSync(dirname(command), { recursive: true });
  symlinkSync(cli, command);
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const address = probe.address();
  assert.ok(address && typeof address !== 'string');
  await new Promise<void>((done) => probe.close(() => done()));
  const env = {
    HOME: root,
    PATH: dirname(process.execPath),
    TRAIL_HOME: join(root, 'library'),
    TRAIL_PORT: String(address.port),
  };
  const run = (...args: string[]) =>
    execFileSync(command, args, {
      cwd,
      env,
      encoding: 'utf8',
      timeout: 12000,
    }).trim();
  const id = JSON.parse(run('project', 'add', './Client', 'Client')).result;
  assert.equal(
    JSON.parse(run('project', 'list')).projects[0].path,
    realpathSync(join(cwd, 'Client')),
  );
  run('group', 'create', 'My Group', id);
  const goal = JSON.parse(run('intention', 'create', id, 'Resume playback')).result;

  // Own the child directly so teardown never has to trust a PID saved in a file.
  const child = spawn(process.execPath, [cli, '--studio'], { cwd, env, stdio: 'ignore' });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await once(child, 'exit');
    }
  });
  const origin = 'http://127.0.0.1:' + address.port;
  const headers = { 'X-Project-Trail': '1' };
  for (let n = 0; n < 100; n++) {
    assert.equal(child.exitCode, null);
    const response = await fetch(origin + '/api/trail?ping', { headers }).catch(() => null);
    if (response) {
      assert.equal((await response.json()).pid, child.pid);
      break;
    }
    if (n === 99) assert.fail('Studio did not start');
    await wait(30);
  }
  assert.equal(run('open', 'My Group'), origin + '/group/my-group');
  assert.equal(run('open', 'Client'), origin + '/project/client');
  assert.equal(run('open', goal), origin + '/' + goal);
  const html = await (await fetch(origin + '/group/my-group')).text();
  const js = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  const css = html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];
  assert.ok(js && css);
  assert.match(await (await fetch(origin + js)).text(), /Export PDF/);
  assert.match(await (await fetch(origin + css)).text(), /@media print/);
  const api = origin + '/api/trail?scope=group/my-group';
  const data = await (await fetch(api, { headers })).json();
  assert.ok(Object.hasOwn(data.overview.citations, goal));
  assert.equal((await fetch(api)).status, 403);
  assert.equal(
    (await fetch(api, { headers: { ...headers, Origin: 'https://example.org' } })).status,
    403,
  );
  for (const path of [
    '/workspace.json',
    '/scripts/trail.mjs',
    '/.local/private',
    '/src/main.ts',
    '/SKILL.md',
  ])
    assert.equal((await fetch(origin + path)).status, 404);
});

test('team requirements survive a refresh without chat citations or personal decisions', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'trail-team-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cli = new URL('../skills/project-trail/scripts/trail.mjs', import.meta.url);
  const run = (args: string[], data?: object) =>
    JSON.parse(
      execFileSync(process.execPath, [fileURLToPath(cli), ...args], {
        env: { ...process.env, TRAIL_HOME: join(root, 'library') },
        input: JSON.stringify(data),
        encoding: 'utf8',
      }),
    );
  const project = run(['project', 'add', root, 'Client']).result;
  const group = run(['group', 'create', 'Product', project]).result;
  const title = '【团队】按班级核对出勤';
  const created = run(['intention', 'create', project, title]);
  const id = created.result;
  const requirement = 'Client .docs/reqs/attendance.md';
  const initial = run(['intention', 'edit', id], { revision: created.revision, note: requirement });
  const note = '仅含已完成课节。\n\n' + requirement;
  const team = {
    label: '【团队】',
    area: 'Features',
    category: '考勤',
    summary: '本地核对',
    goal: '核对出勤',
    evolution: '按点名人数统计。\n后来区分已完成和未完成的课节。',
    outcome: 'Survived',
  };
  run(['intention', 'edit', id], { revision: initial.revision, note, team });
  const { intentions } = run(['intention', 'list', group]);
  assert.equal(intentions.length, 1);
  assert.equal(intentions[0].id, id);
  assert.equal(intentions[0].action, null);
  assert.equal(intentions[0].suggestedOutcome, 'Survived');
  const { intention, sources } = run(['intention', 'show', id]);
  assert.equal(intention.title, title);
  assert.equal(intention.edits.at(-1).note, note);
  assert.deepEqual(intention.edits.at(-1).team, team);
  assert.deepEqual(intention.ids, []);
  assert.deepEqual(sources, []);
});
