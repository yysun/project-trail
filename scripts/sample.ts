// The 2026-12-15 through 17 snapshot uses Toronto minute stamps. Session slots 5–8 are the server.
import { createHash } from 'node:crypto';
import type { Message } from './extraction.ts';
import type { Evidence } from './codex.ts';
import type { Snapshot } from '../src/history.ts';

export const sampleHash = 'b8144fc9835f551e86768f5546340640a30985c98fd644b5e1550ad3cc42f96a';
export const sampleDigest = (messages: Message[]) =>
  createHash('sha256').update(JSON.stringify(messages)).digest('hex');
export function checkSample(messages: Message[]) {
  if (sampleDigest(messages) !== sampleHash) throw new Error('Sample changed');
}

export function macMessages(prompts: Snapshot['peekpal']['prompts']) {
  return Object.entries(prompts)
    .filter(([, p]) => p[0] < 5 || p[0] > 8)
    .map(([key, [session, stamp, text, reply]]) => ({
      id: Number(key),
      session,
      text,
      reply: !!reply,
      at: Date.parse('2026-12-' + stamp.replace(' ', 'T') + ':00-05:00'),
    }));
}
export function coverage(messages: Evidence[], sample: ReturnType<typeof macMessages>) {
  const normalize = (s: string) => s.normalize('NFKC').replace(/\s+/g, ' ').trim();
  const live = messages.filter((m) => m.kind !== 'report' && m.at !== null);
  const end = Math.max(...sample.map((s) => s.at)) + 60000;
  const counts = {
    requests: 0,
    replies: 0,
    ambiguous: 0,
    missing: 0,
    sameMinuteDifferentText: 0,
    afterCutoff: live.filter((m) => m.at! >= end).length,
  };
  const chats = new Set<string>();
  for (const s of sample) {
    const match = (m: Evidence) =>
      m.kind === (s.reply ? 'reply' : 'request') &&
      Math.floor(m.at! / 60000) === s.at / 60000 &&
      normalize(m.text) === normalize(s.text);
    const hits = live.filter(match);
    const duplicates = sample.filter(
      (t) => t.at === s.at && s.reply === t.reply && normalize(t.text) === normalize(s.text),
    );
    if (!hits.length) {
      counts.missing++;
      if (
        live.some(
          (m) =>
            m.kind === (s.reply ? 'reply' : 'request') &&
            Math.floor(m.at! / 60000) === s.at / 60000,
        )
      )
        counts.sameMinuteDifferentText++;
    } else if (hits.length !== 1 || duplicates.length !== 1) counts.ambiguous++;
    else {
      counts[s.reply ? 'replies' : 'requests']++;
      chats.add(hits[0].thread);
    }
  }
  return {
    ...counts,
    matchedChats: chats.size,
    unmatchedLive: live.length - counts.requests - counts.replies,
  };
}
