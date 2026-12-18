// A disposable Codex index tests identity matching and null-only refresh without real history.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { recoverCodexTimes } from '../scripts/codex-time.ts';
import type { Evidence } from '../scripts/codex.ts';
import { ingest } from '../src/core/evidence.ts';
import { emptyWorkspace, register, change } from '../src/core/trail.ts';

const now = 1786391085870;
const message = (patch: Partial<Evidence> = {}): Evidence => ({
  thread: 'main',
  turn: randomUUID(),
  item: randomUUID(),
  at: null,
  kind: 'request',
  text: 'Keep this',
  ...patch,
});
test('only verified user items in the scoped input receive dates', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pt-dates-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'history.sqlite');
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE thread_items(thread_id, turn_id, item_id, item_type, item_json, created_at_ms);
 CREATE TABLE thread_turns(thread_id, turn_id, started_at, completed_at);`);
  function add(m: Evidence, thread = m.thread, at = now, value = m.text) {
    db.prepare('INSERT INTO thread_turns VALUES(?,?,?,?)').run(
      thread,
      m.turn,
      Math.floor(now / 1000) - 180,
      Math.floor(now / 1000),
    );
    const item = JSON.stringify({
      type: 'userMessage',
      id: m.item,
      content: [{ type: 'text', text: value }],
    });
    db.prepare('INSERT INTO thread_items VALUES(?,?,?,?,?,?)').run(
      thread,
      m.turn,
      m.item,
      'userMessage',
      item,
      at,
    );
  }
  const direct = message({ item: 'item-1' }),
    alternate = message(),
    known = message({ at: now - 1 }),
    reply = message({ kind: 'reply', text: 'yes' });
  add(direct);
  add(alternate, 'previous');
  add(known);
  add(
    reply,
    reply.thread,
    now,
    '<send_user_message_question_reply>[{"answer":"yes"}]</send_user_message_question_reply>',
  );
  const ambiguous = message(),
    conflict = message(),
    invalid = message(),
    short = message({ item: 'item-2' }),
    late = message(),
    report = message({ kind: 'report' }),
    differentKind = message({ kind: 'reply' }),
    wrong = message(),
    early = message();
  add(ambiguous, 'a');
  add(ambiguous, 'b');
  add(conflict, conflict.thread, now, 'changed');
  add(conflict, 'previous');
  add(invalid, invalid.thread, 0);
  add(short, 'other');
  add(late, late.thread, now + 1000);
  add(report);
  add(differentKind);
  add(wrong, 'other', now, 'changed');
  add(early, early.thread, now - 200000);
  db.close();
  const untouched = [
    ambiguous,
    conflict,
    invalid,
    short,
    late,
    report,
    differentKind,
    wrong,
    early,
    known,
  ];
  const before = structuredClone(untouched);
  assert.deepEqual(await recoverCodexTimes([direct, alternate, reply, ...untouched], file), {
    recovered: 3,
    alternate: 1,
  });
  assert.deepEqual([direct.at, alternate.at, reply.at], [now, now, now]);
  assert.deepEqual(untouched, before);
});
test('absent, corrupt and unsupported indexes never prevent a history read', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pt-index-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'history.sqlite');
  const m = message();
  for (const state of ['missing', 'unsupported', 'corrupt']) {
    if (state === 'unsupported') new DatabaseSync(path).close();
    if (state === 'corrupt') writeFileSync(path, 'broken database');
    assert.deepEqual(await recoverCodexTimes([m], path), {
      recovered: 0,
      alternate: 0,
      unavailable: true,
    });
    assert.equal(m.at, null);
    if (state === 'missing') assert.equal(existsSync(path), false);
  }
});
test('refresh fills only a null Codex date and leaves existing decisions and IDs intact', () => {
  const state = emptyWorkspace(),
    p = register(state, 'sample', '/sample');
  const rows = [message(), message({ at: now - 100 }), message({ thread: 'claude:x' })];
  assert.deepEqual(ingest(p, rows), { added: 3, backfilled: 0 });
  const id = change(state, {
    type: 'create',
    project: p.id,
    title: 'Sample',
    ids: p.sources.map((s) => s.id),
  });
  change(state, { type: 'edit', action: 'accept', id });
  const expected = structuredClone(state);
  expected.projects[0].sources[0].at = now;
  const dated = rows.map((m) => ({ ...m, at: now }));
  assert.deepEqual(ingest(p, dated), { added: 0, backfilled: 1 });
  assert.deepEqual(ingest(p, dated), { added: 0, backfilled: 0 });
  assert.deepEqual(ingest(p, rows), { added: 0, backfilled: 0 });
  assert.deepEqual(state, expected);
});
