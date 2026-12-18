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
import { coverage, statusLabel } from '../src/library-board.ts';
import { change, emptyWorkspace, register } from '../src/core/trail.ts';
import { overview } from '../src/server/overview.ts';

test('outcome filters respect manual choices and never infer acceptance from a proposal', () => {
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
      decision: '待确认',
    },
  };
  assert.equal(statusLabel(item), 'Proposed');
  const classified = { ...item, suggestedOutcome: 'Changed direction' as const };
  assert.equal(statusLabel(classified), 'Changed direction');
  assert.equal(statusLabel({ ...classified, edits: [{ at: 'today', action: 'pause' }] }), 'Paused');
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

test('shared view escapes library text and keeps nonstandard intentions visible in All', () => {
  const text = '<b title="goal"> &';
  const cells = rowCells({
    title: text,
    aspect: text,
    counts: '',
    range: '',
    activityHtml: '',
    status: text,
    summary: text,
    projects: text,
    endingHtml: '',
  });
  const topic = topicBlock('pt-0', text, ['Exploration', 'Features'], [cells], false);
  assert.doesNotMatch(topic, /<b title="goal">/);
  assert.match(topic, /&lt;b title=&quot;goal&quot;&gt; &amp;/);
  assert.match(topic, /aria-controls="list-pt-0"/);
  assert.match(filters(['', 'Engineering'], 'All'), /All <span>2/);
});
