// A scan freezes evidence metadata. Only explicit completion of that exact run moves the baseline.
import { createHash, randomUUID } from 'node:crypto';
import { readProject } from '../../scripts/history.ts';
import { messageId, uniqueSources } from '../core/deduplicate.ts';
import { scanTrees, type Trees } from '../core/delta-files.ts';
import { current, linkedFolders } from '../core/history-links.ts';
import { home, publish, readPrivate, readState, withWriter } from '../core/store.ts';
import { outcomeText } from '../outcome-text.ts';
import {
  byId,
  decisionOf,
  displayTitle,
  requireThat,
  scoped,
  suggestedOutcomeOf,
  teamOf,
  type Project,
  type Workspace,
} from '../core/trail.ts';

const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
type ChatIndex = Record<string, { chat: string; turn: string; item: string; hash: string }>;
type Member = {
  trees: Trees;
  chats: ChatIndex;
  saved: Record<string, string>;
  coverage: string;
};
type Snapshot = {
  scope: string;
  readAt: string;
  revision: number;
  members: Record<string, Member>;
  rows: Record<string, string>;
};
type Cache = {
  analyzed?: Snapshot & { completedAt: string };
  pending?: Snapshot & { token: string };
};
function load(file: `analysis-${string}.json`): Cache {
  const raw = readPrivate(home(), file);
  if (raw) {
    try {
      const { data, checksum } = JSON.parse(raw);
      if (data && digest(data) === checksum) return data;
    } catch {
      /* A disposable cache can always be rebuilt. */
    }
  }
  return {};
}
function projects(s: Workspace, id: string) {
  const members = s.groups.find((g) => g.id === id)?.members ?? [id];
  requireThat(members.length, 'Select a nonempty project group');
  return members.map((key) => byId(s.projects, key));
}
function identity(s: Workspace, id: string) {
  return digest(projects(s, id).map((p) => [p.id, p.path, p.path && linkedFolders(s, p.path)]));
}
function rows(s: Workspace, id: string) {
  return Object.fromEntries(scoped(s, id).map((row) => [row.id, digest(row)]));
}
// Compare the visible inventory without resending all citations or private evidence notes.
function inventory(s: Workspace, id: string) {
  return scoped(s, id)
    .filter((i) => !i.draft)
    .map((i) => {
      const team = teamOf(i);
      const track = i.history?.track;
      const outcome = suggestedOutcomeOf(i);
      return {
        id: i.id,
        project: i.project,
        title: displayTitle(i),
        outcome: outcome ?? track?.status,
        action: decisionOf(i),
        summary: i.proposal?.summary ?? track?.summary ?? team?.summary,
        history:
          team?.evolution ??
          team?.goal ??
          (outcome && i.proposal
            ? outcomeText(i.proposal.decision).text
            : track?.outcome.conclusion),
      };
    });
}
function saved(p: Project) {
  return Object.fromEntries(uniqueSources(p.sources).map((m) => [m.id, digest(m)]));
}
function changedIds(old: Record<string, string>, next: Record<string, string>) {
  return [...new Set([...Object.keys(old), ...Object.keys(next)])].filter(
    (id) => old[id] !== next[id],
  );
}

async function scan(s: Workspace, p: Project, roots: Set<string>, old?: Member) {
  requireThat(
    p.path && current(p.path),
    'Project folder unavailable. Keep the last analysis and reconcile scope.',
  );
  const { trees, requirements, done, repositories, shallow } = scanTrees(p.path, roots, old?.trees);
  const {
    messages,
    stats: { providers },
  } = await readProject(p.path, linkedFolders(s, p.path), true, true);
  const chats: ChatIndex = {};
  const sources = new Map(p.sources.map((m) => [m.id, m]));
  const conflicts: string[] = [];
  const updates = [];
  const last = new Map<string, string>();
  for (const m of messages) {
    const key = messageId(m);
    const hash = digest([last.get(m.thread), m.kind, m.at, m.text]);
    last.set(m.thread, key);
    const locator = { chat: m.thread, turn: m.turn, item: m.item };
    chats[key] = { ...locator, hash };
    const source = sources.get(key);
    if (source && (source.chat !== m.thread || source.text !== m.text || source.kind !== m.kind))
      conflicts.push(key);
    const previous = old?.chats[key];
    if (previous?.hash === hash) continue;
    updates.push({
      ...locator,
      at: m.at,
      text: m.text,
      change: previous ? 'edited' : 'added',
      ...(m.kind === 'report'
        ? { role: 'assistant' }
        : { role: 'user', id: key, kind: m.kind, saved: !!source }),
    });
  }
  const removed = [];
  for (const [key, m] of Object.entries(old?.chats ?? {})) {
    if (chats[key]) continue;
    const status = m.chat.startsWith('claude:') ? providers.claude.status : providers.codex.status;
    if (status === 'unavailable') chats[key] = m;
    else removed.push({ chat: m.chat, turn: m.turn, item: m.item });
  }
  const records = saved(p);
  const sent = new Set(updates.map((m) => ('id' in m ? m.id : undefined)));
  const savedChanges = changedIds(old?.saved ?? {}, records).filter((id) => !sent.has(id));
  const coverage = digest([
    shallow,
    ...Object.values(providers).map((v) => [v.status, v.gaps, v.skipped]),
  ]);
  const coverageChanged = !!old && coverage !== old.coverage;
  const changed =
    !old ||
    coverageChanged ||
    !!(
      updates.length +
      removed.length +
      savedChanges.length +
      conflicts.length +
      requirements.changed.length +
      requirements.removed.length +
      done.changed.length +
      done.removed.length +
      repositories.length
    );
  return {
    snapshot: { trees, chats, saved: records, coverage },
    output: {
      project: p.id,
      changed,
      coverageChanged,
      providers,
      shallow,
      conflicts,
      discovery: { messages: updates, removed, savedChanges, requirements },
      verification: { done, repositories },
    },
  };
}

export async function analysisDelta(s: Workspace, id: string, args: string[]) {
  const [action, token, revision, ...written] = args;
  const file = `analysis-${digest(id)}.json` as const;
  const store = (data: Cache) => publish(home(), file, { data, checksum: digest(data) });
  const scope = identity(s, id);
  if (action === 'finish') {
    return withWriter(home(), () => {
      const state = readState(),
        pending = load(file).pending;
      requireThat(
        pending && pending.token === token && pending.scope === identity(state, id),
        'Stale or missing analysis run. Restart.',
      );
      requireThat(
        String(state.revision) === revision,
        'Workspace changed. Reconcile before completion.',
      );
      const now = rows(state, id);
      const allowed = new Set(written);
      requireThat(
        changedIds(pending.rows, now).every((key) => allowed.has(key) && Object.hasOwn(now, key)),
        'Unreviewed intention changes. Restart analysis.',
      );
      for (const p of projects(state, id))
        requireThat(
          !changedIds(pending.members[p.id].saved, saved(p)).length,
          'Saved history changed. Restart analysis.',
        );
      const { token: _, ...frozen } = pending;
      const completedAt = new Date().toISOString();
      store({ analyzed: { ...frozen, rows: now, completedAt } });
      return { scope: id, revision: state.revision, readAt: pending.readAt, completedAt };
    });
  }
  requireThat(!args.length || (action === 'begin' && args.length === 1), 'Invalid analysis step');
  const prior = load(file);
  const old = prior.analyzed?.scope === scope ? prior.analyzed : undefined;
  const members = projects(s, id);
  const roots = new Set(s.projects.flatMap((p) => (p.path ? [p.path] : [])));
  const snapshot: Snapshot = {
    scope,
    readAt: new Date().toISOString(),
    revision: s.revision,
    members: {},
    rows: rows(s, id),
  };
  const results = [];
  for (const p of members) {
    const result = await scan(s, p, roots, old?.members[p.id]);
    snapshot.members[p.id] = result.snapshot;
    results.push(result.output);
  }
  const changedRows = changedIds(old?.rows ?? {}, snapshot.rows);
  const changed = !old || changedRows.length > 0 || results.some((r) => r.changed);
  const blocked = results.some((r) => r.conflicts.length);
  const next = action && !blocked ? randomUUID() : undefined;
  const check = () => {
    const state = readState();
    requireThat(
      state.revision === s.revision &&
        identity(state, id) === scope &&
        load(file).analyzed?.completedAt === prior.analyzed?.completedAt,
      'Scope or baseline changed. Restart analysis.',
    );
  };
  if (action)
    withWriter(home(), () => {
      check();
      store({ analyzed: prior.analyzed, pending: next ? { ...snapshot, token: next } : undefined });
    });
  else check();
  return {
    scope: id,
    revision: s.revision,
    readAt: snapshot.readAt,
    lastAnalyzed: old?.completedAt ?? null,
    inventory: changed ? inventory(s, id) : undefined,
    mode: !old ? 'full' : changed ? 'incremental' : 'unchanged',
    token: next,
    blocked,
    changedRows,
    projects: results,
  };
}
