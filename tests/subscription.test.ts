// No live subscription or network is required for these protocol and isolation checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLogin, readTurn } from '../scripts/subscription.ts';
import { macMessages, checkSample, sampleDigest } from '../scripts/sample.ts';
import { syntheticHistory } from './synthetic-history.ts';
import { runExtraction } from '../scripts/extraction.ts';
import { extract, model } from '../scripts/gemma.ts';

const start = { type: 'thread.started' };
const turn = { type: 'turn.started' };
const done = { type: 'turn.completed' };
const item = (type: string, text: string) => ({ type: 'item.completed', item: { type, text } });
const reply = item('agent_message', '{"rows":[[1,2]]}');
const log = (...events: object[]) => events.map((e) => JSON.stringify(e)).join('\n');

test('the opt-in input pin rejects even a same-size one-character substitution', () => {
  const rows = macMessages(syntheticHistory().peekpal.prompts);
  const digest = sampleDigest(rows);
  assert.throws(() => checkSample(rows), /changed/);
  rows[0].text = '!' + rows[0].text.slice(1);
  assert.notEqual(sampleDigest(rows), digest);
  assert.throws(() => checkSample(rows), /changed/);
});

test('ChatGPT sign-in is mandatory', () => {
  checkLogin('Logged in using ChatGPT\n');
  for (const status of ['Logged in using an API key', 'Not logged in', ''])
    assert.throws(() => checkLogin(status));
});

test('only completed tool-free Codex turns count', () => {
  const warning = {
    type: 'item.completed',
    item: {
      type: 'error',
      message: 'Code Mode is unavailable because code-mode host is disabled.',
    },
  };
  assert.deepEqual(readTurn(log(start, warning, turn, reply, done)), [[1, 2]]);
  for (const invalid of [
    [start, turn, reply],
    [start, turn, reply, reply, done],
    [start, turn, reply, { type: 'turn.failed' }],
    [start, turn, item('agent_message', '{}'), done],
    [start, turn, item('agent_message', 'partial'), done],
    [start, turn, item('command_execution', ''), reply, done],
    [start, turn, item('mcp_tool_call', ''), reply, done],
    [start, turn, warning, reply, done],
  ])
    assert.throws(() => readTurn(log(...invalid)));
});

test('both transports receive the same blind extraction and consolidation tasks', async () => {
  const input = [
    { session: 0, id: 1, text: 'a', editorial: 'excluded' },
    { session: 1, id: 2, text: 'b' },
  ];
  const outputs = [
    [{ title: 'first', ids: [1], accepted: 0, verified: 0 }],
    [{ title: 'second', ids: [2], accepted: 0, verified: 0 }],
    [[1, 2]],
  ];
  const local: unknown[] = [];
  const gemma = await extract(input, async (url, init) => {
    if (String(url).endsWith('/show'))
      return Response.json({
        details: { family: 'gemma4' },
        capabilities: ['completion'],
        model_info: {},
      });
    const { messages, format } = JSON.parse(String(init?.body));
    local.push([messages[0].content, messages[1].content, format]);
    return Response.json({
      model,
      done: true,
      done_reason: 'stop',
      message: { role: 'assistant', content: JSON.stringify({ rows: outputs[local.length - 1] }) },
    });
  });
  let index = 0;
  const other = await runExtraction(
    input,
    'fixture',
    async () => async (instructions, content, schema) => {
      assert.deepEqual([instructions, content, schema], local[index]);
      return readTurn(
        log(start, turn, item('agent_message', JSON.stringify({ rows: outputs[index++] })), done),
      );
    },
    () => {},
  );
  assert.equal(index, 3);
  assert.deepEqual(other.predictions, gemma.predictions);
  assert.ok(!JSON.stringify(local).includes('excluded'));
});
