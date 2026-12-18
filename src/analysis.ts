import type { Snapshot } from './history.ts';

export const areas = ['Exploration', 'Features', 'Engineering'] as const;

export type DraftIntention = {
  id: number;
  area: (typeof areas)[number];
  category: string;
  title: string;
  summary: string;
  ids: number[];
  decision: {
    text: string;
    source: number;
    accepted: number | null;
    verified: null;
  };
};

export type MacDraft = {
  project: 'PeekPal Mac';
  sampleSha256: string;
  generatedAt: string;
  model: string;
  intentions: DraftIntention[];
};

// Resolve numeric citations against the existing local snapshot without duplicating chats on disk.
export function resolveDraft(draft: MacDraft, { peekpal }: Snapshot) {
  const seen = new Set<number>();
  return draft.intentions.map((item) => {
    const { decision, ids } = item;
    if (
      !Number.isSafeInteger(item.id) ||
      item.id < 1 ||
      seen.has(item.id) ||
      !areas.includes(item.area) ||
      ![item.title, item.category, item.summary, decision.text].every(
        (field) => typeof field === 'string' && field.trim().length > 0,
      ) ||
      !Array.isArray(ids) ||
      !ids.length ||
      new Set(ids).size !== ids.length ||
      !ids.includes(decision.source) ||
      (decision.accepted !== null && !ids.includes(decision.accepted)) ||
      decision.verified !== null
    )
      throw Error('Invalid draft intention');
    seen.add(item.id);
    const sources = ids
      .map((id) => {
        const prompt = peekpal.prompts[id];
        if (!Number.isSafeInteger(id) || !prompt || (prompt[0] >= 5 && prompt[0] <= 8))
          throw Error('Unknown Mac source');
        const [session, timestamp, text, reply] = prompt;
        return {
          id,
          session,
          chat: peekpal.sessions[session],
          timestamp,
          text,
          reply: Boolean(reply),
        };
      })
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp) || a.id - b.id);
    return { ...item, sources };
  });
}
