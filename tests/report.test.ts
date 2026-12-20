// Exercise the printable projection with private data already present in the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reportHtml } from '../src/report.ts';
import { statusLabel, statusInfo } from '../src/library-board.ts';
import {
  change,
  propose,
  validate,
  emptyWorkspace,
  register,
  scoped,
  type Intention,
} from '../src/core/trail.ts';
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
    outcome: { conclusion: 'Testing', open: 'Can the reader find it?' },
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
  assert.match(html, /<strong>1<\/strong> Survived/);
  assert.doesNotMatch(html, /<strong>1<\/strong> (Paused|Prototype)/);
  const section = html.slice(html.indexOf('<table class="r-section"'));
  const [identity, , summary] = section.split('<tbody>')[1].split('</td>');
  assert.match(
    identity,
    /2 prompts.*<span class="project-names">Client &amp; Co · Server<\/span>\s*<\/div>$/s,
  );
  assert.doesNotMatch(summary, /Client|project-names/);
  for (const expected of [
    '&lt;Group&gt;',
    '2 prompts',
    '1 undated',
    'latest',
    'Edited &lt;title&gt;',
    '>Survived<',
    'Paused by you',
    'Example &amp; goal',
    'Continue immediately &lt;script&gt;',
    'Connections',
  ])
    assert.ok(html.includes(expected), expected);
  assert.match(html, /Continue immediately.*Paused by you/);
  assert.doesNotMatch(html, /Can the reader find it|Testing<|Prototype|AI inferred/);
  assert.doesNotMatch(html, /private|<script>/);
});

test('a reviewed outcome replaces an imported label and history while keeping successors', () => {
  const track = {
    status: 'Prototype',
    summary: 'Earlier summary',
    outcome: {
      conclusion: 'The prototype changed after testing (#256).',
      open: 'Will a reader notice the cue while writing?',
    },
    successors: [{ title: 'Refresh & review', prompt: 256, reason: 'User request' }],
  } as Track;
  const item: Intention = {
    id: 'i',
    project: 'p',
    title: 'Notice updates',
    ids: ['256'],
    edits: [],
    history: { owners: ['p'], track },
    suggestedOutcome: 'Changed direction',
    proposal: {
      title: 'Notice updates',
      summary: 'Wait for the reader to refresh.',
      decision: 'Show unread indicators (#256, #257).',
      area: 'Features',
      category: 'Navigation',
      ids: ['256'],
      source: '256',
      accepted: null,
    },
  };
  const html = reportHtml('Mac', ['p'], () => 'Mac', [item], {
    messages: [{ project: 'p', session: 0, at: 0 }],
    citations: { i: [0] },
  });
  assert.match(html, /<strong>1<\/strong> Changed direction/);
  assert.match(html, /Where it stands<\/th><th>How it evolved<\/th>/);
  const [first, , summary, decision] = html.split('<tbody>')[1].split('</td>');
  assert.doesNotMatch(first, /class="status|attribution|project-names/);
  assert.match(summary, /Wait for the reader to refresh.*class="status moved">Changed direction</);
  assert.match(
    decision,
    /Show unread indicators\..*Superseded by<.*Refresh &amp; review.*class="attribution">AI inferred/,
  );
  assert.doesNotMatch(
    html,
    /Prototype|Earlier summary|#256|#257|Curated|prototype changed|Still open|Will a reader notice|No acceptance recorded/,
  );
  // A decision recorded in the imported history still replaces the AI attribution.
  const withdrawn = {
    ...item,
    history: {
      owners: ['p'],
      track: { ...track, outcome: { ...track.outcome, action: 'withdrawn' } } as Track,
    },
  };
  const kept = reportHtml('Mac', ['p'], () => 'Mac', [withdrawn], {
    messages: [{ project: 'p', session: 0, at: 0 }],
    citations: { i: [0] },
  });
  assert.match(kept, /Show unread indicators\..*Withdrawn by you/);
  assert.doesNotMatch(kept, /AI inferred/);
  // Without a reviewed outcome the imported label and history remain.
  const imported = reportHtml(
    'Mac',
    ['p'],
    () => 'Mac',
    [{ ...item, suggestedOutcome: undefined }],
    {
      messages: [{ project: 'p', session: 0, at: 0 }],
      citations: { i: [0] },
    },
  );
  assert.match(
    imported,
    /class="status testing">Prototype<.*The prototype changed after testing\..*Still open</,
  );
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
  for (const expected of ['Other', 'Unclassified', 'No linked prompts', 'Open'])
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
      decision:
        'Still open (#256, #257).\nReaders can now write <stories>.\n\nPrivate evidence s-0a575db34d15bcdedf46bc70',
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
  assert.equal(html.match(/How it evolved/g)?.length, 1);
  const section = html.slice(html.indexOf('<table class="r-section"'));
  const [first, , summary, evolution] = section.split('<tbody>')[1].split('</td>');
  assert.doesNotMatch(first, /class="status|AI inferred/);
  assert.match(summary, /class="status pending">Unresolved<\/span><\/span>$/);
  assert.match(
    evolution,
    /class="ending"><span>Still open\.<\/span><span>Readers can now write &lt;stories&gt;\.<\/span><span class="attribution">AI inferred<\/span><\/span>$/,
  );
  assert.doesNotMatch(html, /remaining gaps|Suggested outcome/);
  assert.match(html, /1 undated/);
  assert.doesNotMatch(html, /Accepted|Your decision ·|#256|#257|Private evidence|s-0a575/);
});

test('PDF totals count the labels in Where it stands, including reviewed outcomes', () => {
  const goal: Intention = {
    id: 'i',
    project: 'p',
    title: 'Read',
    ids: [],
    edits: [],
    suggestedOutcome: 'Survived',
    proposal: {
      title: 'Read',
      summary: 'Select a story',
      decision: 'Found a source',
      source: '1',
      ids: ['1'],
      accepted: null,
      area: 'Features',
      category: 'Stories',
    },
  };
  const items: Intention[] = [
    goal,
    { ...goal, id: 'j', edits: [{ at: 'today', action: 'accept' }] },
    {
      ...goal,
      id: 'k',
      history: {
        owners: ['p'],
        track: { status: 'In app', outcome: { conclusion: 'In the app' } } as Track,
      },
      suggestedOutcome: undefined,
      edits: [{ at: 'today', action: 'pause' }],
    },
    {
      ...goal,
      id: 'l',
      suggestedOutcome: undefined,
      proposal: undefined,
      edits: [{ at: 'today', action: 'abandon' }],
    },
  ];
  const html = reportHtml('One', ['p'], () => 'One', items, {
    messages: [],
    citations: Object.fromEntries(items.map((i) => [i.id, []])),
  });
  const start = html.indexOf('<table class="r-section"');
  const overview = html.slice(0, start);
  const rows = html.slice(start);
  assert.match(overview, /<strong>2<\/strong> Survived.*<strong>1<\/strong> In app/);
  assert.match(overview, /1 intention without an outcome/);
  assert.doesNotMatch(overview, /Accepted|Paused|Abandoned/);
  assert.equal(rows.match(/>Survived<\/span>/g)?.length, 2);
  assert.equal(rows.match(/>In app<\/span>/g)?.length, 1);
  for (const decision of ['Accepted by you', 'Paused by you', 'Abandoned by you'])
    assert.ok(rows.includes(decision));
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
  assert.doesNotMatch(title, /class="status/);
  assert.match(outcome, /class="status uncertain">Open</);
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

test('a team outcome belongs to its review, independently of personal decisions', () => {
  const s = emptyWorkspace();
  const p = register(s, 'Library', '/library');
  const id = change(s, { type: 'create', project: p.id, title: 'Check classes' });
  const item = s.intentions[0];
  const team = {
    label: '[Team]',
    area: 'Features',
    category: 'Schedule',
    goal: 'Read',
    summary: 'Local check',
  };
  const review = (outcome?: string) =>
    change(s, { type: 'edit', id, note: 'private-proof', team: { ...team, outcome } });
  review();
  assert.equal(statusLabel(item), 'Open');
  assert.throws(() => review('Accepted'), /Unknown suggested outcome/);
  review('Survived');
  change(s, { type: 'edit', id, title: 'List classes', note: 'rename' });
  assert.deepEqual(statusInfo(item), { status: 'Survived', attribution: 'AI inferred' });
  review();
  assert.equal(statusLabel(item), 'Open');
  review('Changed direction');
  change(s, { type: 'edit', id, action: 'pause' });
  assert.equal(statusLabel(item), 'Changed direction');
  assert.equal(statusInfo(item).status, 'Paused');
  const html = reportHtml(p.name, [p.id], () => p.name, s.intentions, overview(s, p.id, false)!);
  assert.match(html, /<strong>1<\/strong> Changed direction/);
  assert.match(html, /status moved">Changed direction/);
  assert.match(html, /Paused by you/);
  assert.doesNotMatch(html, /private-proof|Survived/);
  validate(s);
});

test('team origin survives a rename and changes area without publishing notes or adding a fourth section', () => {
  const s = emptyWorkspace();
  const p = register(s, 'Library', '/library');
  const id = change(s, { type: 'create', project: p.id, title: '【团队】查班' });
  const team = {
    label: '【团队】',
    area: 'Features',
    category: '排课',
    summary: '已在测试环境核对',
    goal: '查看老师的班级 #123\n\n核对 <课次>',
  };
  const edit = { type: 'edit', id, note: 'private-proof', team };
  const render = () =>
    reportHtml(p.name, [p.id], () => p.name, s.intentions, overview(s, p.id, false)!);
  assert.throws(() => change(s, { ...edit, note: undefined }), /evidence/);
  assert.throws(() => change(s, { ...edit, action: 'accept' }), /decision/);
  assert.throws(() => change(s, { ...edit, team: { ...team, area: 'Team' } }), /area/);
  change(s, edit);
  assert.match(render(), /【团队】查班/);
  assert.match(render(), /功能/);
  assert.match(render(), /查看老师的班级 #123/);
  assert.match(render(), /核对 &lt;课次&gt;/);
  for (const evolution of [null, 12, '  ', 'x'.repeat(4001)])
    assert.throws(() => change(s, { ...edit, team: { ...team, evolution } }), /Invalid/);
  change(s, {
    ...edit,
    team: {
      ...team,
      area: 'Engineering',
      outcome: 'Survived',
      evolution: '先查班级。\n再核对 <课次> & 老师。',
    },
  });
  change(s, { type: 'edit', id, title: '查课', note: 'private-rename' });
  validate(s);
  const html = render();
  assert.match(html, /工程/);
  assert.match(html, /保留/);
  assert.match(html, /当前进展/);
  assert.match(html, /【团队】查课/);
  assert.match(html, /已在测试环境核对/);
  assert.match(html, /演变过程<\/th>/);
  assert.match(html, /先查班级。<\/span><span>再核对 &lt;课次&gt; &amp; 老师。/);
  assert.doesNotMatch(html, /查看老师的班级|演变过程或团队目标/);
  assert.equal(s.intentions[0].edits.at(-2)?.team?.goal, team.goal);
  assert.doesNotMatch(html, /功能|其他|Engineering|Features|Other|private-|【团队】【团队】/);
  p.sources.push({ id: 'm', chat: 'c', text: 'Check my class', kind: 'request', at: null });
  propose(s, p, [
    {
      id,
      title: '查班',
      area: 'Exploration',
      category: '分析',
      summary: '个人试用',
      ids: ['m'],
      source: 'm',
      decision: '试用',
    },
  ]);
  validate(s);
  assert.match(render(), /个人试用/);
  assert.equal(statusLabel(s.intentions[0]), 'Proposed');
  assert.match(render(), /查课/);
  assert.doesNotMatch(render(), /工程|Engineering|已在测试环境核对|先查班级|【团队】/);
  assert.throws(() => change(s, edit), /existing analysis/);
  // The original title edit still contains the old flag when no user rename occurred.
  s.intentions[0].edits.pop();
  assert.match(render(), /查班/);
  assert.doesNotMatch(render(), /【团队】/);
});

test('each topic orders requirements with prompts on one local calendar without exposing notes', () => {
  const s = emptyWorkspace();
  const p = register(s, 'Calendar', '/calendar');
  const team = {
    label: '[Team]',
    area: 'Features',
    category: 'Scheduling',
    summary: 'Checked',
    goal: 'Plan',
  };
  function add(title: string, requirementDates: unknown, category = team.category) {
    const id = change(s, { type: 'create', project: p.id, title });
    change(s, {
      type: 'edit',
      id,
      team: { ...team, category, requirementDates },
      note: 'private-proof',
    });
    return id;
  }
  const late = add('Late goal', ['2024-03-02']);
  const edit = { type: 'edit', id: late, note: 'private-proof' };
  for (const requirementDates of [
    '2024-02-29',
    [1],
    ['2023-02-29'],
    ['2024-05-01T00:00:00Z'],
    ['<b>'],
  ])
    assert.throws(
      () => change(s, { ...edit, team: { ...team, requirementDates } }),
      /requirement date/,
    );
  add('Other goal', ['2024-02-28'], 'Separate');
  add('Unknown goal', [null]);
  p.sources.push({
    id: 'm',
    kind: 'request',
    chat: 'Chat',
    at: new Date(2024, 2, 1, 10).getTime(),
    text: 'private-message',
  });
  propose(s, p, [
    {
      title: 'Personal goal',
      area: team.area,
      category: team.category,
      summary: 'Checked',
      decision: 'Try',
      ids: ['m'],
      source: 'm',
    },
  ]);
  add('Early goal', ['2024-02-29', null, '2024-02-29']);
  validate(s);
  const data = overview(s, p.id, true)!;
  const html = reportHtml(p.name, [p.id], () => p.name, s.intentions, data);
  assert.deepEqual(
    [...html.matchAll(/<h3>(.*?)<\/h3>/g)].map((m) => m[1]),
    [
      '[Team] Early goal',
      'Personal goal',
      '[Team] Late goal',
      '[Team] Unknown goal',
      '[Team] Other goal',
    ],
  );
  assert.match(html, /1 session · 1 prompt/);
  assert.match(html, /3 requirements/);
  assert.match(html, /Feb 29, 2024 · 1 undated/);
  assert.match(html, /Feb 29.*? · 2 requirements"/);
  assert.match(html, /Mar 2, 2024/);
  assert.match(html, /requirements for team goals/);
  assert.doesNotMatch(html, /private-|2 prompts/);
  p.sources = [];
  s.intentions = s.intentions.filter((i) => !i.proposal);
  const only = reportHtml(p.name, [p.id], () => p.name, s.intentions, overview(s, p.id, false)!);
  assert.match(only, /Feb 29, 2024/);
  assert.doesNotMatch(only, /No saved prompts|\d+ prompts?/);
  add('Following January', ['2025-01-31']);
  const annual = reportHtml(p.name, [p.id], () => p.name, s.intentions, overview(s, p.id, false)!);
  assert.match(annual, /r-landscape/);
});

test('a rolling year keeps all twelve calendar months and marks the year change', () => {
  const item = { id: 'i', title: 'Launch', project: 'p', edits: [], ids: [] };
  const html = reportHtml('One', ['p'], () => 'One', [item], {
    messages: [new Date(2025, 8, 30), new Date(2026, 0, 1), new Date(2026, 7, 31)].map((date) => ({
      at: date.getTime(),
      project: 'p',
      session: 1,
    })),
    citations: { i: [0, 1] },
  });
  assert.match(html, /Prompts by month/);
  assert.match(html, /^<div class="r-paper r-landscape">/);
  assert.match(
    html,
    /Sep<small>2025<\/small>.*Dec<\/span><span>Jan<small>2026<\/small>.*Aug<\/span>/,
  );
  assert.equal(html.match(/class="cell"/g)?.length, 12);
  assert.match(html, /class="latest" title="Jan 2026 · 1 prompt"/);
  assert.match(html, /title="Aug 2026 · 0 prompts"/);
});

test('only twelve monthly columns select landscape', () => {
  const item = { id: 'i', title: 'Launch', project: 'p', edits: [], ids: [] };
  const render = (last: number) =>
    reportHtml('Web', ['p'], () => 'Web', [item], {
      messages: [0, last].map((month) => ({
        at: new Date(2026, month, 1).getTime(),
        project: 'p',
        session: 1,
      })),
      citations: { i: [0, 1] },
    });
  for (const last of [0, 1, 10, 12]) assert.doesNotMatch(render(last), /r-landscape/);
  assert.match(render(11), /r-landscape/);
});

test('language follows active titles, excluding team markers, hidden drafts and merged goals', () => {
  const goal = (title: string, id: string): Intention => ({
    title,
    id,
    project: 'p',
    ids: [],
    edits: [
      {
        at: 'today',
        note: 'private',
        team: {
          label: '【团队】',
          area: 'Exploration',
          category: '专题',
          goal: 'Goal',
          summary: '<safe>',
          outcome: 'Superseded',
          requirementDates: ['2025-10-02', '2026-09-30'],
        },
      },
    ],
  });
  const items = [goal('Check records', 'a'), goal('【团队】核对课表', 'b')];
  const render = () =>
    reportHtml('Web', ['p'], () => 'Web', items, { messages: [], citations: {} });
  assert.match(render(), /Exploration/);
  assert.match(render(), /Superseded/);
  items.push(goal('第三项', 'c'));
  items.push({ ...goal('Draft', 'd'), draft: {} as NonNullable<Intention['draft']> });
  items.push({ ...goal('Merged', 'e'), mergedInto: 'a' });
  const html = render();
  assert.match(html, /探索/);
  assert.match(html, /Check records/);
  assert.match(html, /3<\/strong> 已被取代/);
  assert.match(html, /status replaced">已被取代/);
  assert.match(html, /10月<small>2025<\/small>.*1月<small>2026<\/small>/);
  assert.match(html, /&lt;safe&gt;/);
  assert.doesNotMatch(html, /Exploration|Superseded|private|Draft|Merged/);
});
