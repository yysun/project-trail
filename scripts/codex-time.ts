// The optional local index supplies dates only for user items already authorized by the App Server.
// Keep the private schema here. A matching message under another thread never changes its citation.
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import { extractCodexItem, type Evidence } from './codex.ts';

type Row = Record<string, SQLOutputValue>;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const select = `SELECT i.turn_id, i.item_id, i.item_type, i.item_json, i.created_at_ms,
  t.started_at, t.completed_at
  FROM thread_items i LEFT JOIN thread_turns t USING (thread_id, turn_id)`;

function verifiedTime(m: Evidence, row: Row) {
  const { created_at_ms: at, started_at: start, completed_at: end } = row;
  // Turn bounds have second precision. A follow-up can arrive well after the turn starts.
  if (
    typeof at !== 'number' ||
    !Number.isSafeInteger(at) ||
    at < 1e12 ||
    at >= 1e13 ||
    (start !== null && (typeof start !== 'number' || at < start * 1000)) ||
    (end !== null && (typeof end !== 'number' || at >= (end + 1) * 1000)) ||
    row.item_type !== 'userMessage' ||
    typeof row.item_json !== 'string'
  )
    return null;
  try {
    const item = JSON.parse(row.item_json);
    if (item.id !== m.item || item.type !== 'userMessage') return null;
    const value = extractCodexItem(item);
    return value?.kind === m.kind && value.text === m.text ? at : null;
  } catch {
    return null;
  }
}

function lookup(db: DatabaseSync, missing: Evidence[]) {
  db.exec('BEGIN');
  const exact = db.prepare(select + ' WHERE i.thread_id=? AND i.turn_id=? AND i.item_id=? LIMIT 2');
  const repairs = new Map<Evidence, number>();
  const alternate: Evidence[] = [];
  for (const m of missing) {
    const rows = exact.all(m.thread, m.turn, m.item);
    if (!rows.length && uuid.test(m.turn) && uuid.test(m.item)) alternate.push(m);
    if (rows.length !== 1) continue;
    const at = verifiedTime(m, rows[0]);
    if (at !== null) repairs.set(m, at);
  }
  const direct = repairs.size;
  if (alternate.length) {
    // One scan of the user-message index. Short legacy item IDs are local to their thread.
    const query = db.prepare(
      select +
        ` WHERE i.item_type='userMessage' AND (i.turn_id,i.item_id)
      IN (SELECT value ->> 0, value ->> 1 FROM json_each(?))`,
    );
    const pairs = alternate.map((m) => [m.turn, m.item]);
    const matches = new Map<string, Row | null>();
    for (const row of query.iterate(JSON.stringify(pairs))) {
      const key = JSON.stringify([row.turn_id, row.item_id]);
      matches.set(key, matches.has(key) ? null : row);
    }
    for (const m of alternate) {
      const row = matches.get(JSON.stringify([m.turn, m.item]));
      if (!row) continue;
      const at = verifiedTime(m, row);
      if (at !== null) repairs.set(m, at);
    }
  }
  return { repairs, direct };
}

export async function recoverCodexTimes(
  messages: Evidence[],
  file = join(process.env.CODEX_HOME ?? join(homedir(), '.codex'), 'thread_history_1.sqlite'),
) {
  const missing = messages.filter((m) => m.kind !== 'report' && m.at === null);
  if (!missing.length) return { recovered: 0, alternate: 0 };
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(file, { readOnly: true });
    let result;
    try {
      result = lookup(db, missing);
    } finally {
      db.close();
    }
    for (const [m, at] of result.repairs) m.at = at;
    return { recovered: result.repairs.size, alternate: result.repairs.size - result.direct };
  } catch {
    // Missing, busy or incompatible databases cannot invalidate the scoped App Server read.
    return { recovered: 0, alternate: 0, unavailable: true };
  }
}
