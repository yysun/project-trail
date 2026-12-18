// Provider identities are exact. The migrated Codex snapshot has only numeric IDs and
// minute stamps, so reconcile it only when both sides give one candidate in this project.
import { createHash } from 'node:crypto';
import type { Evidence } from '../../scripts/codex.ts';
import type { Source } from './trail.ts';

export function messageId(m: Pick<Evidence, 'thread' | 'turn' | 'item'>) {
  return (
    's-' +
    createHash('sha256')
      .update(JSON.stringify([m.thread, m.turn, m.item]))
      .digest('hex')
      .slice(0, 24)
  );
}
type Match = Pick<Source, 'kind' | 'text' | 'at'>;
function key(m: Match) {
  return JSON.stringify([
    m.kind,
    Math.floor(m.at! / 60000),
    m.text.normalize('NFKC').replace(/\s+/g, ' ').trim(),
  ]);
}

export function snapshotDuplicates(rows: Source[]) {
  const groups = new Map<string, { saved: Set<string>; live: Set<string> }>();
  for (const row of rows) {
    if (row.at === null || row.chat.startsWith('claude:')) continue;
    const saved = /^\d+$/.test(row.id);
    if (!saved && !row.id.startsWith('s-')) continue;
    const k = key(row);
    let pair = groups.get(k);
    if (!pair) groups.set(k, (pair = { saved: new Set(), live: new Set() }));
    (saved ? pair.saved : pair.live).add(row.id);
  }
  const duplicates = new Set<string>();
  for (const { saved, live } of groups.values())
    if (saved.size === 1 && live.size === 1) for (const id of live) duplicates.add(id);
  return duplicates;
}

export function uniqueSources(rows: Source[]) {
  const duplicates = snapshotDuplicates(rows);
  return rows.filter((r) => !duplicates.has(r.id));
}
