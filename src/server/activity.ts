// Home counts use local user history. Keep only totals in memory, never return chat contents.
import { lstatSync, readdirSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { extractCodexItem } from '../../scripts/codex.ts';
import { readClaude } from '../../scripts/claude.ts';
import { isHumanKind } from '../core/trail.ts';

type Counts = { messages: number; chats: number };
export type Activity = Partial<Record<'Codex' | 'Claude Code', Counts | null>>;

export async function codexCounts(home: string) {
  const file = join(home, 'thread_history_1.sqlite');
  const state = join(home, 'state_5.sqlite');
  if (!lstatSync(file).isFile() || !lstatSync(state).isFile()) throw Error('Missing local index');
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(state, { readOnly: true });
  let history: DatabaseSync | undefined;
  try {
    history = new DatabaseSync(file, { readOnly: true });
    history.exec('BEGIN');
    const items = history.prepare(
      "SELECT item_json, turn_id FROM thread_items WHERE thread_id=? AND item_type='userMessage'",
    );
    const folders = new Map<string, Counts>();
    const threads = db.prepare(`SELECT id, cwd, rollout_path FROM threads
      WHERE source IN ('cli','vscode') AND thread_source='user' AND attached_thread_parent_id IS NULL`);
    for (const { id, cwd, rollout_path } of threads.iterate()) {
      if (typeof cwd !== 'string' || typeof id !== 'string') continue;
      let folder: string;
      try {
        folder = realpathSync(cwd);
      } catch {
        continue;
      }
      const counts: Counts = folders.get(folder) ?? { messages: 0, chats: 0 };
      folders.set(folder, counts);
      let rows = items.all(id);
      // A split chat can span two projections. The continuation replaces overlapping turns
      // in the first projection. Use the rollout UUID as a key only, never open its path.
      const continuation =
        typeof rollout_path === 'string' &&
        rollout_path.match(/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.jsonl$/i)?.[1];
      if (continuation && continuation !== id) {
        const next = items.all(continuation);
        if (next.length && !db.prepare('SELECT 1 FROM threads WHERE id=?').get(continuation)) {
          const prefix = history
            .prepare(
              `SELECT turn_id FROM thread_turns WHERE thread_id=?
            AND rollout_end_ordinal < (SELECT min(rollout_ordinal) FROM thread_turns WHERE thread_id=?)`,
            )
            .all(id, continuation);
          const keep = new Set(prefix.map((t) => t.turn_id));
          rows = rows.filter((r) => keep.has(r.turn_id)).concat(next);
        }
      }
      const before = counts.messages;
      for (const row of rows) {
        try {
          const item = JSON.parse(String(row.item_json));
          if (item.type === 'userMessage' && isHumanKind(extractCodexItem(item)?.kind))
            counts.messages++;
        } catch {
          // Unsupported or malformed items cannot establish human intent.
          continue;
        }
      }
      if (counts.messages > before) counts.chats++;
    }
    return folders;
  } finally {
    history?.close();
    db.close();
  }
}

// Avoid reading hundreds of MB on every poll. Invalidate only the changed transcript directory.
const cached = new Map<string, { stamp: string; counts: Counts }>();
export async function claudeCounts(home: string, path: string) {
  const base = join(home, 'projects');
  const dir = join(base, path.replace(/[^a-zA-Z0-9]/g, '-'));
  const key = JSON.stringify([base, path]);
  const info = lstatSync(dir, { throwIfNoEntry: false });
  if (!info) {
    cached.delete(key);
    return { messages: 0, chats: 0 };
  }
  if (!info.isDirectory() || realpathSync(dir) !== dir) throw Error('Unsafe transcript directory');
  const stamp = JSON.stringify(
    readdirSync(dir)
      .filter((f) => f.endsWith('.jsonl'))
      .map((f) => {
        const stat = lstatSync(join(dir, f));
        return [f, stat.ino, stat.size, stat.mtimeMs, stat.ctimeMs];
      }),
  );
  const old = cached.get(key);
  if (old?.stamp === stamp) return old.counts;
  const history = await readClaude([path], base);
  const messages = history.messages.filter((m) => isHumanKind(m.kind));
  const counts = {
    messages: messages.length,
    chats: new Set(messages.map((m) => m.thread)).size,
  };
  cached.set(key, { stamp, counts });
  return counts;
}
