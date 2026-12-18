// Rehearse two independent calls on synthetic data without a CLI or account.
import test from 'node:test';
import assert from 'node:assert/strict';
import { groupProject } from '../scripts/project-wide.ts';
import { projectSubscription } from '../scripts/subscription.ts';
import { projectGemma } from '../scripts/gemma.ts';
import { score } from '../scripts/score.ts';

const messages = [
  { session: 5, id: 1, text: 'start', label: 'hidden' },
  { session: 9, id: 2, text: 'continue' },
  { session: 9, id: 3, text: 'another' },
];
const groups = [
  { title: 'alpha', ids: [1, 2] },
  { title: 'beta', ids: [3] },
];
const first = { goal: 1, accepted: 2, verified: 0 };
const second = { goal: 2, accepted: 0, verified: 0 };

function run(groupRows: unknown[] | null, decisions: unknown[] | null, inputs: string[] = []) {
  return groupProject(messages, 'fixture', async () => async (_, content) => {
    inputs.push(content);
    return inputs.length === 1 ? groupRows : decisions;
  });
}

test('both passes see all original evidence, only the second sees predicted groups', async () => {
  const inputs: string[] = [];
  const { predictions, metrics } = await run(groups, [second, first], inputs);
  const chats = [
    { chat: 1, messages: [[1, 'start']] },
    {
      chat: 2,
      messages: [
        [2, 'continue'],
        [3, 'another'],
      ],
    },
  ];
  assert.deepEqual(
    inputs.map((s) => JSON.parse(s)),
    [{ chats }, { chats, groups: groups.map((g, i) => ({ ...g, goal: i + 1 })) }],
  );
  assert.equal(metrics.calls, 2);
  assert.equal(metrics.citations, 4);
  assert.deepEqual(
    predictions.map((p) => p.ids),
    [[1, 2], [3]],
  );
  assert.equal(predictions[0].parts[0].accepted, 2);
  assert.equal(predictions[1].parts[0].accepted, 0);
  await assert.rejects(projectSubscription(messages), /changed/);
});

test('missing, duplicate, malformed or regrouping responses cannot issue a score', async () => {
  for (const rows of [
    [],
    null,
    [{ ...groups[0], accepted: 2 }],
    [{ title: 'no sources', ids: [] }],
  ]) {
    const inputs: string[] = [];
    await assert.rejects(run(rows, [first], inputs));
    assert.equal(inputs.length, 1);
  }
  for (const decisions of [
    null,
    [],
    [first],
    [first, first],
    [first, { ...second, goal: 3 }],
    [first, { ...second, ids: [1] }],
    [first, { ...second, accepted: '0' }],
  ]) {
    await assert.rejects(run(groups, decisions));
  }
});

test('foreign and invented IDs count against validity without moving evidence', async () => {
  const result = await run(
    [{ title: 'alpha', ids: [1, 2, 88888] }, groups[1]],
    [
      { ...first, accepted: 3 },
      { ...second, verified: 99999 },
    ],
  );
  assert.equal(result.metrics.invalid, 3);
  assert.equal(result.metrics.citations, 6);
  assert.deepEqual(
    result.predictions.map((p) => p.ids),
    [[1, 2], [3]],
  );
  const report = score(result.predictions, [
    { title: 'alpha', ids: [1, 2], accepted: 2 },
    { title: 'beta', ids: [3], accepted: 0 },
  ]);
  assert.equal(report.unsupportedAcceptance, 1);
  assert.equal(report.missedAcceptance, 1);
  assert.equal(report.unsupportedVerification, 1);
  assert.equal(report.claimed[0].accepted, 'invalid');
  assert.ok(!JSON.stringify(report).match(/88888|99999/));
});

test('oversize inputs stop before inference', async () => {
  await assert.rejects(
    groupProject(
      [{ id: 1, session: 0, text: 'x'.repeat(48 * 1024) }],
      'fixture',
      async () => async () => assert.fail('unexpected inference'),
    ),
    /too large/,
  );
});

test('local Gemma uses the same project instructions, evidence, schemas and decisions', async () => {
  const calls: unknown[] = [];
  const responses = [groups, [second, first]];
  const expected = await groupProject(messages, 'fixture', async () => async (...args) => {
    calls.push(args.slice(0, 3));
    return responses[calls.length - 1];
  });
  let chats = 0;
  const result = await projectGemma(messages, async (url, init) => {
    assert.equal(init?.redirect, 'error');
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, 'gemma4:e4b');
    if (url === 'http://127.0.0.1:11434/api/show') {
      assert.deepEqual(Object.keys(body), ['model']);
      return Response.json({
        details: { family: 'gemma4' },
        capabilities: ['completion'],
        model_info: {},
      });
    }
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.equal(body.think, false);
    assert.deepEqual(body.options, { temperature: 0, seed: 42, num_ctx: 32768, num_predict: 8192 });
    assert.deepEqual(
      [body.messages[0].content, body.messages[1].content, body.format],
      calls[chats],
    );
    return Response.json({
      model: body.model,
      done: true,
      done_reason: 'stop',
      message: { role: 'assistant', content: JSON.stringify({ rows: responses[chats++] }) },
    });
  });
  assert.equal(chats, 2);
  assert.deepEqual(result.predictions, expected.predictions);
});

test('project Gemma rejects a truncated acceptance pass without splitting or retrying', async () => {
  let chats = 0;
  await assert.rejects(
    projectGemma(messages, async (url) => {
      if (String(url).endsWith('/show'))
        return Response.json({
          details: { family: 'gemma4' },
          capabilities: ['completion'],
          model_info: {},
        });
      return Response.json({
        model: 'gemma4:e4b',
        done: true,
        done_reason: ++chats === 1 ? 'stop' : 'length',
        message: { role: 'assistant', content: JSON.stringify({ rows: groups }) },
      });
    }),
    /No complete rows/,
  );
  assert.equal(chats, 2);
});
