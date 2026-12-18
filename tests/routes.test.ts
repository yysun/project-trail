// Personal and example project links must remain distinct across name and ID bookmarks.
import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalRoute, projectRoute, projects } from '../src/catalog.ts';
import { namedRoutes, workspaceRoutes, workspaceKey } from '../src/core/routes.ts';

test('example project names are unique, URL-safe and distinct from other routes', () => {
  const routes = Object.keys(projects).map(projectRoute);
  assert.equal(new Set(routes).size, routes.length);
  for (const route of routes) {
    assert.match(route, /^[a-z0-9-]+$/);
    assert.doesNotMatch(route, /^(examples$|projects$|trail$|g-)/);
    assert.equal(canonicalRoute(route), route);
  }
});

test('a group and project can share a name in examples and in the workspace', () => {
  const group = { id: 'aw', name: 'Agent World' };
  const examples = namedRoutes('group', [group]);
  assert.equal(examples.paths.get('aw'), 'group/agent-world');
  assert.equal(examples.ids.get('group/agent-world'), 'aw');
  assert.equal(projectRoute('Original'), 'agent-world');
  const { link, resolve } = workspaceRoutes({
    projects: [{ id: 'p-1', name: group.name }],
    groups: [{ ...group, id: 'g-1' }],
  });
  assert.equal(link('p-1'), '#trail/project/agent-world');
  assert.equal(link('g-1'), '#trail/group/agent-world');
  assert.equal(link('i-1'), '#trail/i-1');
  assert.equal(link(''), '#trail');
  for (const id of ['p-1', 'g-1', 'i-1']) {
    assert.equal(resolve(id), id);
    assert.equal(resolve(link(id).slice(7)), id);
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
    assert.equal(link(id), '#trail/project/my-app/' + id);
    assert.equal(resolve('project/my-app/' + id), id);
  }
  const single = workspaceRoutes({ projects: [projects[0]], groups: [] });
  assert.equal(single.resolve('project/my-app/p-1'), 'p-1');
  assert.equal(single.link('p-1'), '#trail/project/my-app');
});

test('special characters stay inside a single segment and names cannot act as intention IDs', () => {
  const project = { id: 'p-1', name: 'i-测试 / #1 " & %' };
  const { link, resolve } = workspaceRoutes({ projects: [project], groups: [] });
  const hash = new URL(link(project.id), 'http://localhost/').hash;
  assert.equal(hash, '#trail/project/i-%E6%B5%8B%E8%AF%95-%2F-%231-%22-%26-%25');
  assert.equal(resolve(hash.slice(7)), project.id);
  assert.equal(resolve('project/%broken'), 'project/%broken');
});

test('old project bookmarks resolve to names without rewriting other views', () => {
  const bookmarks = {
    'p-0': 'agent-world',
    'p-1': 'agent-world-skill',
    'p-2': 'agent-world-runner',
    'p-3': 'llm-runtime',
    'p-4': 'agent-cli',
    'p-5': 'awesome-agent-world',
    '0': 'peeky-pal',
    '1': 'peekpal',
  };
  for (const [route, name] of Object.entries(bookmarks)) assert.equal(canonicalRoute(route), name);
  for (const route of ['', 'projects', 'g-aw', 'trail', 'trail/p-3', 'p-99']) {
    assert.equal(canonicalRoute(route), route);
  }
});

test('home aliases always resolve to the user library and examples have separate links', () => {
  for (const path of ['', 'projects', 'trail', 'trail/']) assert.equal(workspaceKey(path), '');
  for (const path of ['examples', 'group/peekpal', 'g-aw', 'peeky-pal', 'p-0']) {
    assert.equal(workspaceKey(path), null);
  }
  for (const key of ['intentions', 'i-3', 'group/peekpal', 'project/peeky-pal']) {
    assert.equal(workspaceKey('trail/' + key), key);
  }
});
