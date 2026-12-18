// Explicit one-time copy of the saved analyses. No chat reads, inference, or writes to the inputs.
// Keep each historical prompt in its own checkout and each cross-project track in one record.
import { join } from 'node:path';
import { realpathSync } from 'node:fs';
import { rootsFor } from '../../scripts/codex.ts';
import { readDraft } from '../../scripts/local-draft.ts';
import { readSnapshot } from '../../scripts/snapshot.ts';
import { projects } from '../catalog.ts';
import { createHistory } from '../history.ts';
import { byId, change, propose, register, requireThat, type Workspace } from './trail.ts';
import { draftProposals } from './evidence.ts';

const toronto = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Toronto',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
function timestamp(stamp: string) {
  const local = stamp.length === 8 ? '2026-12-' + stamp : stamp;
  const candidates = ['-04:00', '-05:00']
    .map((offset) => Date.parse(local.replace(' ', 'T') + ':00' + offset))
    .filter((at) => Number.isFinite(at) && toronto.format(at) === local);
  requireThat(candidates.length === 1, 'Missing or ambiguous snapshot time');
  return candidates[0];
}

export function importAnalysis(
  s: Workspace,
  parent: string,
  draft = readDraft(),
  load = readSnapshot,
) {
  requireThat(
    !s.projects.length && !s.groups.length && !s.intentions.length,
    'Import requires an empty library. Nothing replaced.',
  );
  requireThat(
    draft && draft.intentions.length === 66,
    'Expected the saved 66-proposal PeekPal Mac draft',
  );
  const snapshot = load();
  const h = createHistory(snapshot);
  requireThat(
    h.allIds.length === 375 && h.tracks.length === 62 && h.sessions.length === 66,
    'Incomplete analysis snapshot',
  );
  const names: Record<string, string> = { Mac: 'PeekPal Mac', Server: 'PeekPal Server' };
  const folders = Object.fromEntries(
    Object.entries(projects).map(([k, repo]) => {
      const path = realpathSync(join(parent, repo));
      rootsFor(path);
      return [k, register(s, names[k] ?? repo, path)];
    }),
  );
  const group = (name: string, keys: string[]) =>
    change(s, { type: 'group', name, members: keys.map((k) => folders[k].id) });
  group('Agent World', Object.keys(snapshot.world.projects));
  group('PeekPal', ['Mac', 'Server']);
  for (const id of h.allIds) {
    const [chat, stamp, text, reply] = h.prompts[id];
    folders[h.sourceOf(id)].sources.push({
      id: String(id),
      chat: h.sessions[chat],
      text,
      at: timestamp(stamp),
      kind: reply ? 'reply' : 'request',
      context: h.context[id],
    });
  }
  for (const track of h.tracks) {
    // V1 proposals must cite local sources. The archived steps retain every original citation.
    const key = h.sourceOf(track.outcome.prompt),
      project = folders[key];
    const source = String(track.outcome.prompt);
    const [id] = propose(s, project, [
      {
        title: track.title,
        area: track.area,
        category: track.category,
        summary: track.summary,
        decision: track.outcome.conclusion,
        ids: track.ids.filter((n) => h.sourceOf(n) === key).map(String),
        source,
        accepted: track.outcome.action === 'accepted' ? source : null,
      },
    ]);
    byId(s.intentions, id).history = { owners: h.owners(track).map((k) => folders[k].id), track };
  }
  const ids = propose(s, folders.Mac, draftProposals(draft));
  ids.forEach((id, n) => {
    byId(s.intentions, id).draft = {
      model: draft.model,
      generatedAt: draft.generatedAt,
      sampleSha256: draft.sampleSha256,
      original: draft.intentions[n],
    };
  });
  return {
    projects: s.projects.length,
    groups: s.groups.length,
    sources: h.allIds.length,
    curated: h.tracks.length,
    draft: ids.length,
  };
}
