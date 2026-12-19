import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chart,
  dateRange,
  filters,
  rowCells,
  timeline,
  topicBlock,
} from '../src/intention-board.ts';
import {
  coverage,
  outcomeCounts,
  promptOrder,
  rowDetails,
  statusLabel,
} from '../src/library-board.ts';
import { change, emptyWorkspace, register, type Intention } from '../src/core/trail.ts';
import { overview } from '../src/server/overview.ts';
import { outcomeText } from '../src/outcome-text.ts';

test('outcome filters use the visible label independently of manual decisions', () => {
  const item = {
    id: 'i-1',
    project: 'p-1',
    title: '目标',
    ids: ['s'],
    edits: [],
    proposal: {
      area: 'Features',
      category: '作者',
      title: '目标',
      ids: ['s'],
      source: 's',
      accepted: 's',
      summary: '描述',
      decision: '从检索原文到创作连环画。\n\nSupporting evidence',
    },
  };
  assert.equal(statusLabel(item), 'Proposed');
  const classified = { ...item, suggestedOutcome: 'Changed direction' as const };
  assert.equal(statusLabel(classified), 'Changed direction');
  const paused: Intention = { ...classified, edits: [{ at: 'today', action: 'pause' }] };
  assert.equal(statusLabel(paused), 'Changed direction');
  const accepted: Intention = {
    ...classified,
    suggestedOutcome: 'Survived',
    edits: [{ at: 'today', action: 'accept' }],
  };
  const unclassified: Intention = { ...item, proposal: undefined, edits: paused.edits };
  assert.deepEqual(outcomeCounts([classified, paused, accepted, unclassified]), {
    entries: [
      ['Changed direction', 2],
      ['Survived', 1],
    ],
    unlabeled: 1,
  });
  for (const i of [classified, paused, accepted, unclassified, item]) {
    assert.equal(statusLabel(i), rowDetails(i, ['p-1'], () => 'Test').status);
  }
  const render = (i: Intention) => {
    return rowCells({
      ...rowDetails(i, ['p-1'], () => 'Test'),
      title: i.title,
      aspect: 'Features',
      counts: '1 prompt',
      range: '',
      activityHtml: '<span class="chart"></span>',
    });
  };
  const [first, rest] = render(classified).split('<span class="chart"></span>');
  assert.match(first, /目标<.*1 prompt/s);
  assert.doesNotMatch(first, /class="status|AI inferred|project-names/);
  assert.match(
    rest,
    /class="now"><span>描述<.*class="status moved">Changed direction<.*class="ending"><span>从检索原文到创作连环画。<.*class="attribution">AI inferred<\/span><\/span>/s,
  );
  assert.doesNotMatch(render(classified), /How it evolved|Supporting evidence|Accepted/);
  assert.doesNotMatch(render(item), /AI inferred|How it evolved/);
  const manual = render(accepted);
  assert.match(
    manual,
    /class="status alive">Survived<.*从检索原文到创作连环画。<.*class="decision">Accepted by you<\/span><\/span>/s,
  );
  assert.doesNotMatch(manual, /AI inferred|How it evolved|Supporting evidence/);
  const onlyDecision = render(unclassified);
  assert.match(onlyDecision, /Paused by you/);
  assert.doesNotMatch(onlyDecision, /class="status|AI inferred|Open/);
});

test('calendar columns count local days, not UTC midnights, and keep the latest dated prompt filled', () => {
  const start = new Date(2026, 11, 15, 23, 59).getTime();
  const next = start + 60000;
  const last = new Date(2026, 11, 17).getTime();
  const axis = timeline([last, next, start, next]);
  assert.equal(axis.unit, 'day');
  assert.deepEqual(axis.labels, ['Dec 15', 'Dec 16', 'Dec 17']);
  const counts = axis.counts([next, next, start]);
  assert.deepEqual(counts, [1, 2, 0]);
  assert.match(chart(counts, axis.labels), /class="latest" title="Dec 16 · 2 prompts"/);
  assert.doesNotMatch(chart([0, 0, 0], axis.labels), /latest|axis/);
  assert.deepEqual(timeline([]).labels, []);
  assert.equal(dateRange([]), '');
});

test('overview scopes evidence, keeps undated messages separate and withholds chat text by default', () => {
  const s = emptyWorkspace();
  const p = register(s, 'One', '/one');
  const q = register(s, 'Two', '/two');
  const source = {
    id: '1',
    chat: 'private session',
    kind: 'request' as const,
    at: null,
    text: 'private text',
  };
  p.sources = [source, { ...source, id: '2', at: 0 }];
  q.sources = [{ ...source, text: 'unrelated' }];
  const add = (title: string, ids: string[]) =>
    change(s, { type: 'create', project: p.id, title, ids });
  const a = add('First', ['1', '2']),
    b = add('Second', ['2']),
    none = add('No references', []);
  const view = overview(s, 'project/one', false)!;
  assert.equal(view.messages.length, 2);
  assert.deepEqual(view.citations, { [a]: [0, 1], [b]: [0], [none]: [] });
  assert.doesNotMatch(JSON.stringify(view), /private|unrelated/);
  assert.match(coverage(view.messages), /1 session · 2 prompts · 1 undated/);
  assert.equal(overview(s, 'project/unknown', true), undefined);
  assert.deepEqual(
    overview(s, p.id, true)!.messages.map((m) => m.source?.text),
    ['private text', 'private text'],
  );
  assert.equal(overview(s, 'intentions', false)!.messages.length, 3);
});

test('shared worktrees and snapshot aliases count once while every citation still resolves', () => {
  const s = emptyWorkspace();
  const main = register(s, 'Main', '/main');
  const branch = register(s, 'Branch', '/branch');
  const other = register(s, 'Other', '/other');
  const group = change(s, { type: 'group', name: 'Shared', members: [main.id, branch.id] });
  const saved = {
    id: '42',
    chat: 'snapshot',
    text: 'private',
    kind: 'request' as const,
    at: 60000,
  };
  const live = { ...saved, id: 's-live', chat: 'provider', at: 60500 };
  main.sources = [saved, live];
  branch.sources = [
    { ...live, at: null },
    { ...live, id: 's-distinct', at: 59999 },
  ];
  other.sources = [{ ...saved }];
  const a = change(s, { type: 'create', project: main.id, title: 'Both', ids: ['42', 's-live'] });
  const b = change(s, { type: 'create', project: branch.id, title: 'Branch', ids: ['s-live'] });
  const before = structuredClone(s);
  const view = overview(s, group, false)!;
  assert.equal(view.messages.length, 2);
  assert.deepEqual(view.citations, { [a]: [1], [b]: [1] });
  assert.doesNotMatch(JSON.stringify(view), /private|provider|snapshot/);
  const prompts = overview(s, group, true)!;
  assert.deepEqual(prompts.citations, view.citations);
  assert.equal(prompts.messages.length, 2);
  assert.deepEqual(prompts.messages[1].alsoIn, [branch.id]);
  assert.equal(prompts.messages[1].source?.text, saved.text);
  assert.equal(overview(s, main.id, false)!.messages.length, 1);
  assert.equal(overview(s, branch.id, false)!.messages[1].at, null);
  assert.equal(overview(s, 'intentions', false)!.messages.length, 3);
  assert.deepEqual(s, before);

  // An uncited second candidate invalidates the snapshot match, even on the intention row.
  main.sources.push({ ...live, id: 's-another' });
  const ambiguous = overview(s, group, true)!;
  assert.equal(ambiguous.messages.length, 4);
  assert.equal(ambiguous.citations[a].length, 2);
  assert.ok(ambiguous.citations[a].includes(ambiguous.citations[b][0]));
});

test('shared view escapes library text and keeps nonstandard intentions visible in All', () => {
  const text = '<b title="goal"> &';
  const cells = rowCells({
    title: text,
    aspect: text,
    counts: '',
    range: '',
    activityHtml: '<span class="chart"></span>',
    status: text,
    summary: text,
    projects: 'Client & Co · Server',
    endingHtml: '',
  });
  const [identity, narrative] = cells.split('<span class="chart"></span>');
  assert.match(
    identity.trim(),
    /<span class="project-names">Client &amp; Co · Server<\/span><\/span>$/,
  );
  assert.doesNotMatch(narrative, /Client|project-names/);
  const topic = topicBlock('pt-0', text, ['Exploration', 'Features'], [cells], false);
  assert.doesNotMatch(topic, /<b title="goal">/);
  assert.match(topic, /&lt;b title=&quot;goal&quot;&gt; &amp;/);
  assert.match(topic, /aria-controls="list-pt-0"/);
  assert.match(filters(['', 'Engineering'], 'All'), /All <span>2/);
});

test('project category priority survives chronological sorting of the intentions within it', () => {
  const items = ['late', 'undated', 'early', 'tie'].map((id) => ({
    id,
    project: 'p',
    title: id,
    edits: [],
    ids: [],
  }));
  const order = promptOrder(items, {
    messages: [0, 10, 20, 30, null].map((at) => ({ at, project: 'p', session: 0 })),
    citations: { late: [1, 3], undated: [4], early: [2, 4, 0], tie: [0, 1] },
  });
  items.sort(order.newestFirst);
  assert.deepEqual(
    items.map((i) => i.id),
    ['late', 'early', 'tie', 'undated'],
  );
  assert.deepEqual(
    items.sort(order.byFirst).map((i) => i.id),
    ['tie', 'early', 'late', 'undated'],
  );
});

test('Auto fits twelve months and keeps the eight-column limit for other scales', () => {
  const start = new Date(2024, 0, 1).getTime(); // Monday
  for (const [year, month, day, unit, size] of [
    [2024, 0, 8, 'day', 8],
    [2024, 0, 9, 'week', 2],
    [2024, 1, 25, 'week', 8],
    [2024, 1, 26, 'month', 2],
    [2024, 7, 31, 'month', 8],
    [2024, 8, 1, 'month', 9],
    [2024, 11, 31, 'month', 12],
    [2025, 0, 1, 'quarter', 5],
    [2025, 11, 31, 'quarter', 8],
    [2026, 0, 1, 'year', 3],
    [2031, 11, 31, 'year', 8],
    [2032, 0, 1, 'year range', 5],
  ] as const) {
    const end = new Date(year, month, day, 23, 59).getTime();
    const axis = timeline([end, start, end]);
    assert.equal(axis.unit, unit);
    assert.equal(axis.labels.length, size);
    assert.deepEqual(axis.counts([end, start, end]), [1, ...Array(size - 2).fill(0), 2]);
  }
  assert.deepEqual(timeline([start, new Date(2032, 0, 1).getTime()]).labels, [
    '2024–2025',
    '2026–2027',
    '2028–2029',
    '2030–2031',
    '2032',
  ]);
});

test('weekly periods start Monday, cross New Year and keep inactive weeks', () => {
  const times = [
    new Date(2027, 0, 1),
    new Date(2027, 0, 3, 23, 59),
    new Date(2027, 0, 4),
    new Date(2027, 0, 18),
  ].map((d) => d.getTime());
  const axis = timeline(times);
  assert.equal(axis.unit, 'week');
  assert.deepEqual(axis.labels, ['Dec 28, 2026', 'Jan 4, 2027', 'Jan 11, 2027', 'Jan 18, 2027']);
  assert.deepEqual(axis.counts(times), [2, 1, 0, 1]);
  const fall = [
    new Date(2026, 9, 27),
    new Date(2026, 10, 1, 23, 59),
    new Date(2026, 10, 2),
    new Date(2026, 11, 16),
  ].map((d) => d.getTime());
  assert.deepEqual(timeline(fall).counts(fall), [2, 1, 0, 0, 0, 0, 0, 1]);
});

test('local midnights stay aligned over leap day and daylight saving changes', () => {
  for (const [month, day] of [
    [1, 28],
    [2, 9],
    [10, 2],
  ]) {
    const times = [0, 1, 2].flatMap((offset) =>
      [0, 23].map((hour) => new Date(2024, month, day + offset, hour, 59).getTime()),
    );
    const axis = timeline(times);
    assert.deepEqual(axis.counts(times), [2, 2, 2]);
    if (month === 1) assert.equal(axis.labels[1], 'Feb 29');
  }
});

test('suggestions separate supporting evidence and keep the complete original for legacy citations', () => {
  const id = 's-0a575db34d15bcdedf46bc70';
  const text = 'The test found 19 of 25 goals. Can we recover the rest?';
  const evidence = 'See Mac #281–285 and ' + id;
  assert.deepEqual(outcomeText(text + '\r\n\r\n' + evidence), { text, evidence });
  const narrative = '读者按主题选材。\n读者也能成为作者。';
  assert.deepEqual(outcomeText(narrative + '\n\n' + evidence), { text: narrative, evidence });
  const legacy = 'Readers chose a story (#256).\r\nReaders could also write one (#257).';
  assert.deepEqual(outcomeText(legacy), {
    text: 'Readers chose a story.\r\nReaders could also write one.',
    evidence: legacy,
  });
  for (const [decision, expected] of [
    [
      'Use badges (#256, #257) and refresh on demand (#260, #261, #269).',
      'Use badges and refresh on demand.',
    ],
    ['PeekPal Mac #281–285 and #288–289 introduced the idea.', 'PeekPal Mac introduced the idea.'],
    ['Mac ' + id + ' requested it.', 'Mac requested it.'],
    ['The request (' + id + ' and #289) remains open.', 'The request remains open.'],
    ['支持手动刷新（#260、#261）。', '支持手动刷新。'],
    ['#256, #257', ''],
  ])
    assert.deepEqual(outcomeText(decision), { text: expected, evidence: decision });
  const plain = 'See issue #256, PR #19 and color #123456. Keep #12ab34 and 62 drafts.';
  assert.deepEqual(outcomeText(plain), { text: plain, evidence: '' });
});

test('short calendar years retain their actual local timeline boundaries', () => {
  for (const year of ['0026', '2026']) {
    const at = new Date(year + '-03-01T00:00:00').getTime();
    const axis = timeline([at]);
    assert.deepEqual(axis.labels, ['Mar 1']);
    assert.deepEqual(axis.counts([at]), [1]);
  }
});
