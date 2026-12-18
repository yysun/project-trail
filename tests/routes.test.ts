// Keep CLI and browser navigation aligned with current names and old personal bookmarks.
import assert from 'node:assert/strict';
import test from 'node:test';
import { workspaceRoutes, workspaceKey } from '../src/core/routes.ts';

const keyOf = (path: string) => workspaceKey(new URL(path, 'http://localhost/'));

test('projects and groups with the same name have distinct paths', () => {
  const group = { id: 'g-1', name: 'Agent World' };
  const { link, resolve } = workspaceRoutes({
    projects: [{ id: 'p-1', name: group.name }],
    groups: [group],
  });
  assert.equal(link('p-1'), '/project/agent-world');
  assert.equal(link('g-1'), '/group/agent-world');
  assert.equal(link('i-1'), '/i-1');
  assert.equal(link(''), '/');
  for (const id of ['p-1', 'g-1', 'i-1']) {
    assert.equal(resolve(id), id);
    assert.equal(resolve(keyOf(link(id))), id);
  }
});

test('ambiguous names require an ID and cannot silently select the first match', () => {
  const projects = [
    { id: 'p-1', name: 'My App' },
    { id: 'p-2', name: 'my-app' },
    { id: 'p-3', name: 'My App' },
  ];
  const { link, resolve } = workspaceRoutes({ projects, groups: [] });
  assert.equal(resolve('project/my-app'), 'project/my-app');
  for (const { id } of projects) {
    assert.equal(link(id), '/project/my-app/' + id);
    assert.equal(resolve('project/my-app/' + id), id);
  }
  const single = workspaceRoutes({ projects: [projects[0]], groups: [] });
  assert.equal(single.resolve('project/my-app/p-1'), 'p-1');
  assert.equal(single.link('p-1'), '/project/my-app');
});

test('special characters stay inside a single segment and names cannot act as intention IDs', () => {
  const project = { id: 'p-1', name: 'i-测试 / #1 " & %' };
  const { link, resolve } = workspaceRoutes({ projects: [project], groups: [] });
  const path = new URL(link(project.id), 'http://localhost/').pathname;
  assert.equal(path, '/project/i-%E6%B5%8B%E8%AF%95-%2F-%231-%22-%26-%25');
  assert.equal(resolve(keyOf(path)), project.id);
  assert.equal(resolve('project/%broken'), 'project/%broken');
});

test('dot names survive browser path normalization and read legacy hash bookmarks', () => {
  const projects = [
    { id: 'p-1', name: '.' },
    { id: 'p-2', name: '..' },
  ];
  const { link, resolve } = workspaceRoutes({ projects, groups: [] });
  for (const { id, name } of projects) {
    assert.equal(link(id), '/' + id);
    assert.equal(resolve(keyOf(link(id))), id);
    assert.equal(resolve(keyOf('/#trail/project/' + name)), id);
  }
});

test('legacy Studio bookmarks survive, including IDs, scopes and encoded names', () => {
  for (const path of ['/', '/projects', '/#projects', '/#trail', '/#trail/'])
    assert.equal(keyOf(path), '');
  for (const key of [
    'intentions',
    'i-3',
    'p-1',
    'g-2',
    'group/agent-world',
    'project/test%2Fapp',
    'found-7',
  ]) {
    assert.equal(keyOf('/#trail/' + key), key);
    assert.equal(keyOf('/' + key), key);
    assert.equal(keyOf('/' + key + '/'), key);
  }
});

test('retired snapshot fragments cannot open matching personal records', () => {
  for (const fragment of ['examples', 'group/agent-world', 'g-aw', 'peeky-pal', 'p-0']) {
    assert.equal(keyOf('/#' + fragment), '');
  }
});
