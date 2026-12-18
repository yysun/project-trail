// Exercise draft generation and evidence validation without reading a private snapshot.
import assert from 'node:assert/strict';
import { mkdtemp, rm, stat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { groupProject } from '../scripts/project-wide.ts';
import { readDraft, saveDraft } from '../scripts/local-draft.ts';
import { draftSubscription } from '../scripts/subscription.ts';
import { syntheticHistory } from './synthetic-history.ts';
import { macMessages, sampleDigest } from '../scripts/sample.ts';
import { resolveDraft, type MacDraft } from '../src/analysis.ts';

const messages = [
  { id: 1, session: 1, text: 'First', secret: 'excluded' },
  { id: 2, session: 2, text: 'Second' },
];
const groups = [
  { title: 'Save a route', ids: [1, 2] },
  { title: 'Share a route', ids: [2] },
];
const result = {
  goal: 1,
  area: 'Features',
  category: 'Routes',
  summary: 'Keep a trip for later.',
  decision: 'The user accepted saving.',
  source: 2,
  accepted: 2,
  verified: 0,
};
const other = {
  ...result,
  goal: 2,
  summary: 'Send a route to others.',
  decision: 'Sharing remains open.',
  accepted: 0,
};

function generate(rows: unknown[], inputs: string[] = []) {
  return groupProject(
    messages,
    'fixture',
    async () => async (_, data) => {
      inputs.push(data);
      return inputs.length === 1 ? groups : rows;
    },
    'draft',
  );
}

test('draft retains generated text and joins decisions by goal even with shared messages', async () => {
  const data: string[] = [];
  const { intentions } = await generate([other, result], data);
  assert.equal(data.length, 2);
  assert.ok(!data.join('').includes('excluded'));
  assert.equal(JSON.parse(data[0]).groups, undefined);
  assert.equal(JSON.parse(data[1]).groups[0].title, groups[0].title);
  assert.deepEqual(
    intentions.map((i) => [
      i.title,
      i.summary,
      i.decision.text,
      i.decision.accepted,
      i.decision.verified,
    ]),
    [
      [groups[0].title, result.summary, result.decision, 2, null],
      [groups[1].title, other.summary, other.decision, null, null],
    ],
  );
  await assert.rejects(draftSubscription(messages), /Sample changed/);
});

test('draft requires one decision per goal and cannot certify delivery', async () => {
  for (const rows of [
    [result],
    [result, result],
    [other, { ...result, verified: 2 }],
    [other, { ...result, area: 'unknown' }],
  ]) {
    await assert.rejects(generate(rows));
  }
});

test('local file is private and invalid updates leave the last complete draft intact', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'trail-draft-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, 'draft.json');
  assert.equal(readDraft(path), null);
  const { intentions } = await generate([other, result]);
  const snapshot = syntheticHistory();
  const draft: MacDraft = {
    project: 'PeekPal Mac',
    sampleSha256: sampleDigest(macMessages(snapshot.peekpal.prompts)),
    generatedAt: new Date().toISOString(),
    model: 'fixture',
    intentions,
  };
  await saveDraft(draft, path, snapshot);
  assert.deepEqual(readDraft(path, snapshot), draft);
  if (process.platform !== 'win32') assert.equal((await stat(path)).mode & 0o777, 0o600);
  const changed = structuredClone(snapshot);
  changed.peekpal.prompts[1][2] = '!' + changed.peekpal.prompts[1][2].slice(1);
  assert.throws(() => readDraft(path, changed), /Invalid draft metadata/);
  const resolved = resolveDraft(draft, snapshot);
  assert.equal(resolved[0].sources[1].text, snapshot.peekpal.prompts[2][2]);
  assert.ok(!(await readFile(path, 'utf8')).includes('"sources"'));
  const item = intentions[0];
  for (const invalid of [
    { ...draft, sampleSha256: 'wrong' },
    { ...draft, intentions: [] },
    { ...draft, intentions: [item, item] },
    { ...draft, intentions: [{ ...item, summary: ' ' }] },
    { ...draft, intentions: [{ ...item, ids: [1, 2, 99999] }] },
    { ...draft, intentions: [{ ...item, decision: { ...item.decision, source: 3 } }] },
    { ...draft, intentions: [{ ...item, decision: { ...item.decision, accepted: 3 } }] },
  ])
    await assert.rejects(saveDraft(invalid, path, snapshot));
  assert.deepEqual(readDraft(path, snapshot), draft);
});
