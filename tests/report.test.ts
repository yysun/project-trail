// Exercise the printable projection with private data already present in the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reportHtml } from '../src/report.ts';
import { emptyWorkspace, register, scoped, type Intention } from '../src/core/trail.ts';
import { overview } from '../src/server/overview.ts';
import type { Track } from '../src/history.ts';

test('group report counts a shared goal once, attributes owners and excludes private fields', () => {
  const s = emptyWorkspace();
  const a = register(s, 'Client & Co', '/private/client');
  const b = register(s, 'Server', '/private/server');
  const c = register(s, 'Outside', '/private/outside');
  a.sources.push({
    id: '1',
    at: null,
    chat: 'private-chat',
    context: 'private-context',
    text: 'private-source',
    kind: 'reply',
  });
  b.sources.push({
    id: '2',
    at: 0,
    chat: 'private-other',
    text: 'private-request',
    kind: 'request',
  });
  const g = { id: 'g-1', name: '<Group>', members: [a.id, b.id] };
  s.groups.push(g);
  const track = {
    title: 'Original',
    area: 'Features',
    category: 'Sharing',
    status: 'Prototype',
    steps: [{ text: 'Plan', ids: [1, 2] }],
    ids: [1, 2],
    outcome: { conclusion: 'Testing' },
  } as Track;
  const goal: Intention = {
    id: 'i-1',
    title: 'Original',
    project: a.id,
    ids: ['1'],
    edits: [{ at: '2026-12-16', action: 'pause', title: 'Edited <title>', note: 'private-note' }],
    suggestedOutcome: 'Survived',
    history: { owners: g.members, track },
    proposal: {
      title: 'Suggested',
      ids: ['1'],
      decision: 'Continue immediately <script>',
      summary: 'Example & goal',
      area: 'Features',
      category: 'Sharing',
      source: '1',
      accepted: '1',
    },
  };
  s.intentions.push(
    goal,
    { ...goal, id: 'i-2', title: 'private-merged', mergedInto: goal.id },
    { id: 'i-3', project: c.id, title: 'private-outside', ids: [], edits: [] },
  );
  const html = reportHtml(
    g.name,
    g.members,
    (id) => s.projects.find((p) => p.id === id)!.name,
    scoped(s, g.id),
    overview(s, g.id, true)!,
  );
  assert.equal(html.match(/<h3>/g)?.length, 1);
  for (const expected of [
    '&lt;Group&gt;',
    'Client &amp; Co · Server',
    '2 prompts',
    '1 undated',
    'latest',
    'Edited &lt;title&gt;',
    'Your decision · Paused',
    'Continue immediately &lt;script&gt;',
    'Curated · Prototype',
    'Connections',
  ])
    assert.ok(html.includes(expected), expected);
  assert.match(
    html,
    /Your decision · Paused[\s\S]*Analysis · Suggested · Survived[\s\S]*Continue immediately/,
  );
  assert.doesNotMatch(html, /private|<script>/);
});

test('manual, alternate and empty scopes stay distinct even without dates', () => {
  const item = { id: 'i-1', project: 'p', title: 'Unclassified', ids: [], edits: [] };
  const render = (items: Intention[]) =>
    reportHtml('One', ['p'], () => 'One', items, { messages: [], citations: { 'i-1': [] } });
  const d = { ...item, title: 'private draft', draft: {} as NonNullable<Intention['draft']> };
  assert.match(render([]), /No saved intentions/);
  assert.match(render([d]), /1 alternate draft excluded/);
  assert.doesNotMatch(render([d]), /private draft|<h3>/);
  const html = render([item]);
  for (const expected of [
    'Other',
    'Unclassified',
    'No linked prompts',
    'No decision history saved',
  ])
    assert.ok(html.includes(expected));
});

test('analyzed intentions retain full text and suggestions without inferring acceptance', () => {
  const item: Intention = {
    id: 'i',
    project: 'p',
    title: 'Test',
    edits: [],
    ids: ['1'],
    suggestedOutcome: 'Unresolved',
    proposal: {
      title: 'Check',
      summary: 'Long'.repeat(1000),
      decision: 'Still open',
      category: 'Test',
      area: 'Exploration',
      source: '1',
      ids: ['1'],
      accepted: '1',
    },
  };
  const html = reportHtml('Test', ['p'], () => 'One', [item], {
    messages: [{ project: 'p', session: 0, at: null }],
    citations: { i: [0] },
  });
  assert.ok(html.includes(item.proposal!.summary));
  assert.match(html, /Suggested · Unresolved/);
  assert.match(html, /1 undated/);
  assert.doesNotMatch(html, /Accepted|Your decision ·/);
});

test('the PDF lines up activity under shared dates between titles and outcomes', () => {
  const item = { id: 'i-1', project: 'p', title: 'Review', edits: [], ids: ['1', '2'] };
  const html = reportHtml('One', ['p'], () => 'One', [item], {
    messages: [15, 16].map((day) => ({
      project: 'p',
      session: 0,
      at: new Date(2026, 11, day).getTime(),
    })),
    citations: { 'i-1': [0, 1] },
  });
  const section = html.slice(html.indexOf('<table class="r-section"'));
  assert.match(
    section,
    /<th>Intention · Prompts by day<\/th><th>.*Dec 15.*Dec 16.*<\/th><th>Where it stands/,
  );
  const [title, activity, outcome] = section.split('<tbody>')[1].split('</td>');
  assert.match(title, /2 prompts · 1 session/);
  assert.doesNotMatch(title, /Dec 15|chart|r-stamp/);
  assert.match(activity, /class="chart"/);
  assert.doesNotMatch(activity, /r-stamp/);
  assert.match(outcome, /class="r-outcome"/);
});

test('the PDF sorts each category by first then last dated prompt, with undated rows last', () => {
  const citations = {
    Undated: [4],
    OtherTopic: [0],
    Later: [2],
    Longer: [3, 1],
    Earlier: [4, 1, 2],
    SameDates: [1, 2],
    NoSources: [],
  };
  const items: Intention[] = Object.keys(citations).map((id) => ({
    id,
    title: id,
    project: 'p',
    ids: [],
    edits: [],
    proposal: {
      title: id,
      area: 'Features',
      category: id === 'OtherTopic' ? 'Alpha' : 'Zulu',
      summary: 'Goal',
      decision: 'Pending',
      source: '1',
      accepted: null,
      ids: ['1'],
    },
  }));
  const html = reportHtml('One', ['p'], () => 'One', items, {
    messages: [0, 100, 200, 300, null].map((at) => ({ project: 'p', session: 0, at })),
    citations,
  });
  assert.deepEqual(
    [...html.matchAll(/<h3>(.*?)<\/h3>/g)].map((m) => m[1]),
    ['Earlier', 'SameDates', 'Longer', 'Later', 'Undated', 'NoSources', 'OtherTopic'],
  );
  assert.deepEqual(
    items.map((i) => i.id),
    Object.keys(citations),
  );
});

test('weekly report keeps the full scope, inactive weeks and the latest dated citation', () => {
  const item = { id: 'i', title: 'Launch', project: 'p', edits: [], ids: [] };
  const html = reportHtml('One', ['p'], () => 'One', [item], {
    messages: [
      new Date(2026, 9, 27).getTime(),
      new Date(2026, 10, 9).getTime(),
      new Date(2026, 11, 16).getTime(),
      null,
    ].map((at) => ({ at, project: 'p', session: 1 })),
    citations: { i: [0, 1, 3] },
  });
  assert.match(html, /Prompts by week \(Mon\)/);
  assert.match(html, /Oct<br>26.*Nov<br>2.*Dec<br>14/);
  assert.equal(html.match(/class="cell"/g)?.length, 8);
  assert.match(html, /class="latest" title="Nov 9 · 1 prompt"/);
  assert.match(html, /1 undated/);
  assert.match(html, /Oct 27.*Nov 9, 2026/);
});
