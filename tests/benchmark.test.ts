// Model-free contract tests. All prompts and provider responses are synthetic.
import assert from 'node:assert/strict';
import test from 'node:test';
import { consolidate, parseGoals } from '../scripts/extraction.ts';
import { extract, model, rowsFrom } from '../scripts/gemma.ts';
import { score } from '../scripts/score.ts';
import { syntheticHistory } from './synthetic-history.ts';
import { macMessages } from '../scripts/sample.ts';

const local = {
  details: { family: 'gemma4' },
  model_info: { architecture: 'gemma4' },
  capabilities: ['completion'],
};
const done = (rows: unknown[]) => ({
  model,
  done: true,
  done_reason: 'stop',
  message: { role: 'assistant', content: JSON.stringify({ rows }) },
});
const a = { title: 'publish updates', ids: [1, 2], accepted: 0, verified: 0, batch: 1 };
const b = { ...a, ids: [3], batch: 2 };
const c = { ...a, ids: [4], batch: 2 };
const messages = [
  { id: 1, text: 'one', session: 1, private: 'excluded' },
  { id: 2, text: 'two', session: 1 },
  { id: 3, text: 'three', session: 2 },
];

test('fixed loopback, hidden labels, no raw chat in consolidation', async () => {
  const inputs: unknown[] = [];
  const result = await extract(messages, async (url, options) => {
    assert.equal(options?.redirect, 'error');
    const body = JSON.parse(String(options?.body));
    assert.equal(body.model, 'gemma4:e4b');
    if (url === 'http://127.0.0.1:11434/api/show') {
      assert.deepEqual(Object.keys(body), ['model']);
      return Response.json(local);
    }
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.equal(body.tools, undefined);
    assert.equal(body.think, false);
    const input = JSON.parse(body.messages[1].content);
    inputs.push(input);
    if (inputs.length === 3) return Response.json(done([[1, 2]]));
    return Response.json(
      done([{ title: a.title, ids: input.map(([id]: number[]) => id), accepted: 0, verified: 0 }]),
    );
  });
  assert.deepEqual(inputs, [
    [
      [1, 'one'],
      [2, 'two'],
    ],
    [[3, 'three']],
    [
      [1, 1, a.title],
      [2, 2, a.title],
    ],
  ]);
  assert.deepEqual(result.predictions[0].ids, [1, 2, 3]);
  assert.equal(result.metrics.calls, 3);
});

test('foreign, unrecognized and unavailable models fail before a chat request', async () => {
  for (const value of [
    { ...local, remote_host: 'cloud' },
    { ...local, remote_model: 'other' },
    {},
    null,
  ]) {
    let calls = 0;
    await assert.rejects(
      extract(messages, async () => {
        calls++;
        return Response.json(value);
      }),
      /Local Gemma/,
    );
    assert.equal(calls, 1);
  }
  await assert.rejects(
    extract(messages, async () => new Response(null, { status: 503 })),
    /unavailable/,
  );
});

test('truncated, tool or malformed replies cannot silently score', () => {
  const ok = done([]);
  for (const r of [
    { ...ok, done: false },
    { ...ok, done_reason: 'length' },
    { ...ok, model: 'other' },
    { ...ok, message: { ...ok.message, tool_calls: [{}] } },
    { ...ok, message: { ...ok.message, content: '{}' } },
  ])
    assert.throws(() => rowsFrom(r));
  for (const row of [
    {},
    { title: 'x', ids: ['1'], accepted: 0, verified: 0 },
    { title: 'x', ids: [], accepted: 0, verified: 0 },
  ])
    assert.throws(() => parseGoals([row], new Set([1])));
});

test('invalid sources count against validity and cannot add overlap', () => {
  const result = parseGoals(
    [{ title: 'x', ids: [1, 1, 99], accepted: 2, verified: 99 }],
    new Set([1, 2]),
  );
  assert.equal(result.invalid, 3);
  assert.equal(result.citations, 4);
  assert.deepEqual(result.goals[0].ids, [1]);
  const report = score([{ parts: result.goals, ids: result.goals[0].ids }], []);
  assert.equal(report.claimed[0].accepted, 'invalid');
  assert.equal(report.claimed[0].verified, 'invalid');
  assert.equal(report.unsupportedVerification, 1);
  assert.ok(!JSON.stringify(report).includes('99'));
});

test('invalid merges cannot invent evidence, duplicate predictions or erase a singleton', () => {
  const result = consolidate(
    [a, b, c],
    [
      [2, 3],
      [1, 99],
      [1, 2],
      [1, 3],
    ],
  );
  assert.deepEqual(result.rejected, {
    singleton: 0,
    unknownCandidate: 1,
    repeatedCandidate: 1,
    sameBatch: 1,
  });
  assert.deepEqual(
    result.predictions.map((p) => p.ids),
    [[1, 2, 3], [4]],
  );
});

test('greedy source matching is one-to-one with an inclusive .5 cutoff and audits claims', () => {
  const candidate = { ...a, accepted: 2, verified: 1 };
  const input = [candidate, a, { ...b, accepted: 3 }, c].map((g) => ({ parts: [g], ids: g.ids }));
  const refs = [
    { title: 'first', ids: [1, 2], accepted: 0 },
    { title: 'second', ids: [3, 6, 7], accepted: 3 },
    { title: 'third', ids: [8], accepted: 0 },
  ];
  const report = score(input, refs);
  assert.deepEqual([report.recovered, report.extra, report.missed], [2, 2, [3]]);
  assert.equal(report.unsupportedAcceptance, 1);
  assert.equal(report.missedAcceptance, 0);
  assert.equal(score([], refs).missedAcceptance, 1);
  assert.equal(report.unsupportedVerification, 1);
  assert.equal(report.review[2].f1, 0.5);
  assert.ok(!JSON.stringify(report).includes(a.title));
});

test('Mac subset includes context and excludes server messages', () => {
  const { peekpal } = syntheticHistory();
  const rows = macMessages(peekpal.prompts);
  assert.deepEqual(
    [rows.length, new Set(rows.map((r) => r.session)).size, rows.filter((r) => r.reply).length],
    [202, 11, 14],
  );
  assert.ok(rows.some((r) => peekpal.context[r.id]));
  assert.ok(rows.every((r) => r.session < 5 || r.session > 8));
});

test('truncation retries both halves, discards the partial result and counts the call', async () => {
  const seen: number[][] = [];
  const truncated = { ...done([{ title: 'partial' }]), done_reason: 'length' };
  const result = await extract(messages.slice(0, 2), async (url, options) => {
    if (String(url).endsWith('/show')) return Response.json(local);
    const input = JSON.parse(JSON.parse(String(options?.body)).messages[1].content);
    seen.push(input.map(([id]: number[]) => id));
    if (seen.length === 1) return Response.json(truncated);
    if (seen.length === 4) return Response.json(done([[1, 2]]));
    return Response.json(
      done([{ title: 'same goal', ids: [input[0][0]], accepted: 0, verified: 0 }]),
    );
  });
  assert.deepEqual(seen, [[1, 2], [1], [2], [1, 2]]);
  assert.deepEqual(
    result.predictions.map((p) => p.ids),
    [[1, 2]],
  );
  assert.equal(result.metrics.candidates, 2);
  assert.equal(result.metrics.calls, 4);
  assert.equal(result.metrics.truncations, 1);
  for (const phase of ['singleton', 'merge']) {
    let calls = 0;
    await assert.rejects(
      extract(messages.slice(0, 1), async (url) => {
        if (String(url).endsWith('/show')) return Response.json(local);
        return Response.json(++calls === 1 && phase === 'merge' ? done([]) : truncated);
      }),
      /Truncated/,
    );
  }
});
