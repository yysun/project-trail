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

// Match against the full project, even when a view cites just one of its messages.
export function snapshotMatches(rows: Source[]) {
  const matches = new Map<Source, Source>();
  if (!rows.some((row) => /^\d+$/.test(row.id))) return matches;
  const groups = new Map<string, { saved: Source[]; live: Source[] }>();
  for (const row of rows) {
    if (row.at === null || row.chat.startsWith('claude:')) continue;
    const saved = /^\d+$/.test(row.id);
    if (!saved && !row.id.startsWith('s-')) continue;
    const k = key(row);
    let pair = groups.get(k);
    if (!pair) groups.set(k, (pair = { saved: [], live: [] }));
    (saved ? pair.saved : pair.live).push(row);
  }
  for (const { saved, live } of groups.values())
    if (saved.length === 1 && live.length === 1) matches.set(saved[0], live[0]);
  return matches;
}

export function uniqueSources(rows: Source[]) {
  const duplicates = new Set(snapshotMatches(rows).values());
  return rows.filter((r) => !duplicates.has(r));
}
