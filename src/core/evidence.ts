// Import only explicit user evidence. Immutable keys prevent a refresh from changing old citations.
import { messageId, snapshotDuplicates } from './deduplicate.ts';
import {
  isHumanKind,
  propose,
  register,
  requireThat,
  type Project,
  type Workspace,
} from './trail.ts';
import type { MacDraft } from '../analysis.ts';
import { readDraft } from '../../scripts/local-draft.ts';
import { macMessages } from '../../scripts/sample.ts';
import { readSnapshot } from '../../scripts/snapshot.ts';
import type { Evidence } from '../../scripts/codex.ts';

export function ingest(p: Project, messages: Evidence[]) {
  const known = new Map(p.sources.map((x) => [x.id, x]));
  let added = 0,
    backfilled = 0;
  const incoming = messages.flatMap((m) =>
    isHumanKind(m.kind)
      ? [{ id: messageId(m), chat: m.thread, kind: m.kind, text: m.text, at: m.at }]
      : [],
  );
  const duplicates = snapshotDuplicates([...p.sources, ...incoming]);
  for (const entry of incoming) {
    const { id, chat, kind, text, at } = entry;
    const old = known.get(id);
    if (old) {
      requireThat(
        old.chat === chat && old.text === text && old.kind === kind,
        'Previously recorded evidence changed',
      );
      if (old.at === null && at !== null && !chat.startsWith('claude:')) {
        old.at = at;
        backfilled++;
      }
    } else if (!duplicates.has(id)) {
      p.sources.push(entry);
      known.set(id, entry);
      added++;
    }
  }
  return { added, backfilled };
}

export function importSample(s: Workspace) {
  requireThat(
    !s.intentions.some((i) => i.draft),
    'PeekPal draft already imported with the analysis',
  );
  const draft = readDraft();
  requireThat(draft, 'No saved PeekPal draft. See README.');
  const p = register(s, draft.project, null);
  const { peekpal } = readSnapshot();
  p.sources = macMessages(peekpal.prompts).map((m) => ({
    id: String(m.id),
    chat: peekpal.sessions[m.session],
    at: m.at,
    text: m.text,
    kind: m.reply ? 'reply' : 'request',
  }));
  const items = propose(s, p, draftProposals(draft));
  return { id: p.id, count: items.length };
}

export function draftProposals(draft: MacDraft) {
  return draft.intentions.map((i) => ({
    title: i.title,
    summary: i.summary,
    area: i.area,
    category: i.category,
    ids: i.ids.map(String),
    decision: i.decision.text,
    source: String(i.decision.source),
    accepted: i.decision.accepted === null ? null : String(i.decision.accepted),
  }));
}
