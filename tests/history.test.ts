// The legacy reader must preserve citations and decisions without shipping chats.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readSnapshot } from '../scripts/snapshot.ts';
import { createHistory, decisionLabel } from '../src/history.ts';
import { syntheticHistory } from './synthetic-history.ts';

const snapshot = syntheticHistory();
const history = createHistory(snapshot);

test('offline tools require an explicit private snapshot', () => {
  assert.throws(() => readSnapshot(''), /TRAIL_SNAPSHOT/);
  assert.throws(() => readSnapshot('relative.html'), /TRAIL_SNAPSHOT/);
});

test('group coverage includes context-only messages', () => {
  const world = history.scope(Object.keys(snapshot.world.projects));
  const peekpal = history.scope(['Mac', 'Server']);
  assert.deepEqual([world.goals.length, world.ids.length], [28, 107]);
  assert.deepEqual([peekpal.goals.length, peekpal.ids.length], [34, 268]);
  assert.equal(peekpal.ids.filter((id) => history.context[id]).length, 21);
  assert.equal(new Set([...world.ids, ...peekpal.ids]).size, 375);
});

test('all histories point to source prompts and sessions', () => {
  for (const track of history.tracks) {
    assert.equal(history.findTrack(track.title), track);
    assert.ok(track.ids.includes(track.outcome.prompt));
    for (const id of track.ids) {
      const [session, , text] = history.prompts[id];
      assert.ok(history.sessions[session] && text);
      assert.ok(history.related[id].includes(track.index));
    }
  }
});

test('a single member keeps the shared history and adding owners counts it once', () => {
  const shared = history.tracks.find((t) => t.projects?.length === 3)!;
  const owners = history.owners(shared);
  const single = history.scope([owners[0]]);
  assert.ok(single.goals.includes(shared));
  assert.ok(shared.ids.every((id) => single.ids.includes(id)));
  assert.equal(history.scope(owners).goals.filter((t) => t === shared).length, 1);
});

test('a successor links both directions through the same decision', () => {
  const s = syntheticHistory();
  const [first, second] = s.world.tracks;
  const link = { title: second.title, prompt: first.outcome.prompt, reason: 'Replaced' };
  first.successors = [link];
  const h = createHistory(s);
  const original = h.findTrack(first.title);
  const [{ target }] = h.replacements(original);
  assert.equal(target.title, second.title);
  assert.deepEqual(h.replacements(target), [{ target: original, link }]);
});

test('client and server outcomes stay independent', () => {
  const s = syntheticHistory();
  s.peekpal.tracks[0].outcome.open = 'Pending';
  s.peekpal.tracks[25].status = 'Delivered';
  const h = createHistory(s);
  const [client] = h.forMembers(['Mac']);
  const [server] = h.forMembers(['Server']);
  assert.equal(server.status, 'Delivered');
  assert.equal(client.outcome.open, 'Pending');
  assert.notEqual(client.index, server.index);
});

test('a direction choice does not establish acceptance', () => {
  const t = history.tracks[0];
  assert.equal(decisionLabel(t), 'No acceptance recorded');
  assert.equal(
    decisionLabel({ ...t, outcome: { ...t.outcome, action: 'chosen' } }),
    'Direction chosen',
  );
  assert.equal(decisionLabel({ ...t, outcome: { ...t.outcome, action: 'accepted' } }), 'Accepted');
});
