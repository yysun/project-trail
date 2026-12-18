import assert from 'node:assert/strict';
import test from 'node:test';
import { readSnapshot } from '../scripts/snapshot.ts';
import { createHistory, decisionLabel } from '../src/history.ts';

const snapshot = readSnapshot();
const history = createHistory(snapshot);

test('group coverage matches the local trial, including context-only messages', () => {
  const world = history.scope(Object.keys(snapshot.world.projects));
  const peekpal = history.scope(['Mac', 'Server']);
  assert.deepEqual([world.goals.length, world.ids.length], [28, 107]);
  assert.deepEqual([peekpal.goals.length, peekpal.ids.length], [34, 268]);
  assert.equal(peekpal.ids.filter((id) => history.context[id]).length, 21);
  assert.equal(new Set([...world.ids, ...peekpal.ids]).size, 375);
});

test('all histories point to real source prompts and sessions', () => {
  for (const track of history.tracks) {
    assert.equal(history.findTrack(track.title), track);
    assert.ok(track.ids.includes(track.outcome.prompt), track.title);
    for (const id of track.ids) {
      const [session, , text] = history.prompts[id];
      assert.ok(history.sessions[session] && text);
      assert.ok(history.related[id].includes(track.index));
    }
  }
});

test('Skill retains the full router history and adding Runner counts it once', () => {
  const router = history.findTrack('Keep the router when Skill drops scripts');
  const skill = history.scope(['Skill']);
  assert.ok(skill.goals.includes(router));
  assert.ok(router.ids.every((id) => skill.ids.includes(id)));
  assert.equal(history.scope(['Skill', 'Runner']).goals.filter((t) => t === router).length, 1);
  assert.equal(router.status, 'Survived');
  assert.match(router.evidence, /Runner copied the router/);
  assert.equal(decisionLabel(router), 'Direction chosen');
});

test('YAML links to world.json and back through the same decision', () => {
  const yaml = history.findTrack('Load a team from agent-world.yaml');
  assert.equal(yaml.status, 'Superseded');
  const [{ target, link }] = history.replacements(yaml);
  assert.match(target.title, /world\.json/);
  assert.ok(history.owners(target).includes('Runner'));
  assert.match(history.prompts[link.prompt][2], /world\.json.*yaml/i);
  assert.deepEqual(history.replacements(target), [{ target: yaml, link }]);
});

test('the second monitor and the story server have independent results', () => {
  const { display, publisher } = history;
  assert.ok(history.forMembers(['Server']).includes(publisher));
  assert.ok(history.forMembers(['Mac']).includes(display));
  assert.equal(publisher.status, 'In server');
  assert.match(display.outcome.open ?? '', /unverified/);
  assert.notEqual(display.index, publisher.index);
});

test('choosing tabs does not count as accepting the delivered filter', () => {
  const filter = history.findTrack('Filter sessions by project');
  assert.equal(filter.status, 'In app');
  assert.match(history.prompts[filter.outcome.prompt][2], /tabs/);
  assert.equal(decisionLabel(filter), 'No acceptance recorded');
  assert.equal(decisionLabel(history.findTrack('What should the app be called?')), 'Accepted');
});
