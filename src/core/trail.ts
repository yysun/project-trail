// Local facts shared by the CLI and browser. Human decisions never come from the analyzer.
import type { Track } from '../history.ts';
import { areas, type DraftIntention } from '../analysis.ts';
export const actions = ['accept', 'pause', 'abandon', 'reopen'] as const;
export type Action = (typeof actions)[number];
export const outcomes = [
  'Survived',
  'Changed direction',
  'Superseded',
  'Abandoned',
  'Unresolved',
] as const;
type Outcome = (typeof outcomes)[number];
function readOutcome(value: unknown): Outcome | undefined {
  if (value === undefined) return;
  const outcome = outcomes.find((name) => name === value);
  requireThat(outcome, 'Unknown suggested outcome');
  return outcome;
}
export type Source = {
  id: string;
  chat: string;
  context?: string;
  at: number | null;
  text: string;
  kind: 'request' | 'reply';
};
// Use the same allowlist for imported evidence, workspace validation and project cards.
export function isHumanKind(kind: unknown): kind is Source['kind'] {
  return kind === 'request' || kind === 'reply';
}
export type Project = { id: string; name: string; path: string | null; sources: Source[] };
export type Group = { id: string; name: string; members: string[] };
export type Proposal = {
  title: string;
  summary: string;
  ids: string[];
  decision: string;
  source: string;
  accepted: string | null;
  area: string;
  category: string;
};
// Only these reviewed fields are displayable. Evidence and personal notes stay private.
export type TeamReview = {
  evolution?: string;
  outcome?: Outcome;
  // One calendar day per cited requirement, including unknowns and repeated days.
  requirementDates?: (string | null)[];
  area: (typeof areas)[number];
  category: string;
  label: string;
  goal: string;
  summary: string;
};
export type Edit = {
  team?: TeamReview;
  at: string;
  title?: string;
  action?: Action;
  note?: string;
  reviewed?: Proposal;
  reviewedOutcome?: Outcome;
};
export type Intention = {
  id: string;
  project: string;
  title: string;
  ids: string[];
  edits: Edit[];
  proposal?: Proposal;
  // Older v1 readers strictly validate the keys inside proposal and reviewed.
  suggestedOutcome?: Outcome;
  history?: { owners: string[]; track: Track };
  draft?: { model: string; generatedAt: string; sampleSha256: string; original: DraftIntention };
  mergedInto?: string;
  splitFrom?: string;
};
export type Workspace = {
  version: 1;
  historyLinks?: { from: string; to: string }[];
  revision: number;
  projects: Project[];
  groups: Group[];
  intentions: Intention[];
};
export const emptyWorkspace = (): Workspace => ({
  version: 1,
  revision: 0,
  projects: [],
  groups: [],
  intentions: [],
});

export class TrailError extends Error {}
export function requireThat(condition: unknown, message: string): asserts condition {
  if (!condition) throw new TrailError(message);
}
export function text(value: unknown, limit = 200): string {
  requireThat(
    typeof value === 'string' && value.trim() && value.length <= limit && !value.includes('\0'),
    'Invalid or missing text',
  );
  return value.trim();
}
function strings(value: unknown): string[] {
  requireThat(
    Array.isArray(value) &&
      value.every((v) => typeof v === 'string') &&
      new Set(value).size === value.length,
    'Expected unique IDs',
  );
  return [...value];
}
export function record(value: unknown): Record<string, unknown> {
  requireThat(value && typeof value === 'object' && !Array.isArray(value), 'Expected an object');
  return value as Record<string, unknown>;
}
export function byId<T extends { id: string }>(list: T[], id: unknown): T {
  const found = list.find((v) => v.id === id);
  requireThat(found, 'Unknown ID');
  return found;
}
export function titleOf(item: Intention) {
  return item.edits.findLast((e) => e.title)?.title ?? item.proposal?.title ?? item.title;
}
export function teamOf(item: Intention) {
  if (item.proposal || item.history || item.draft) return;
  return item.edits.findLast((edit) => edit.team)?.team;
}
export function suggestedOutcomeOf(item: Intention) {
  return item.suggestedOutcome ?? teamOf(item)?.outcome;
}
export function displayTitle(item: Intention) {
  const title = titleOf(item);
  const label = item.edits.findLast((e) => e.team)?.team?.label;
  if (item.proposal && label && title.startsWith(label))
    return title.slice(label.length).trim() || item.proposal.title;
  if (item.proposal || !label || title.startsWith(label)) return title;
  return label + (label.endsWith('】') ? '' : ' ') + title;
}
export function decisionOf(item: Intention) {
  return item.edits.findLast((e) => e.action)?.action;
}
export function select<T extends { id: string; name: string }>(items: T[], query: string) {
  const exact = items.find((x) => x.id === query);
  if (exact) return exact;
  const candidates = items.filter((x) => x.name.toLowerCase() === query.toLowerCase());
  requireThat(candidates.length === 1, 'Missing or ambiguous selection. Use an exact ID.');
  return candidates[0];
}
export function ownersOf(i: Intention) {
  return i.history?.owners ?? [i.project];
}
export function citationIds(i: Intention) {
  return new Set([...i.ids, ...(i.history?.track.ids.map(String) ?? [])]);
}
export function sourcesFor(s: Workspace, i: Intention) {
  const ids = citationIds(i);
  return s.projects
    .filter((p) => ownersOf(i).includes(p.id))
    .flatMap((p) =>
      p.sources.filter(
        (src) =>
          ids.has(src.id) && (p.id === i.project || i.history?.track.ids.includes(Number(src.id))),
      ),
    )
    .sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity));
}
export function scoped(state: Workspace, scope?: string) {
  if (!scope) return state.intentions.filter((i) => !i.mergedInto);
  const members = state.groups.find((g) => g.id === scope)?.members ?? [
    byId(state.projects, scope).id,
  ];
  return state.intentions.filter(
    (i) => !i.mergedInto && ownersOf(i).some((id) => members.includes(id)),
  );
}
function uid(type: string) {
  return type + '-' + crypto.randomUUID().slice(0, 12);
}
function evidence(p: Project, value: unknown, allowed = new Set(p.sources.map((s) => s.id))) {
  const ids = strings(value);

  requireThat(
    ids.every((id) => allowed.has(id)),
    'Unknown evidence for this project',
  );
  return ids;
}
function proposal(p: Project, input: unknown, allowed?: Set<string>): Proposal {
  const row = record(input),
    ids = evidence(p, row.ids, allowed);
  const source = text(row.source),
    accepted = row.accepted == null ? null : text(row.accepted);
  requireThat(
    ids.includes(source) && (!accepted || ids.includes(accepted)),
    'Decision must cite its own evidence',
  );
  requireThat(
    Object.keys(row).every((k) =>
      [
        'id',
        'title',
        'ids',
        'source',
        'accepted',
        'summary',
        'decision',
        'area',
        'category',
      ].includes(k),
    ),
    'Unsupported proposal field',
  );
  return {
    title: text(row.title),
    summary: text(row.summary, 4000),
    ids,
    decision: text(row.decision, 2000),
    source,
    accepted,
    area: text(row.area ?? 'Features'),
    category: text(row.category ?? 'General'),
  };
}
function editFields(input: Record<string, unknown>) {
  const edit: Edit = { at: new Date().toISOString() };
  if (input.title !== undefined) edit.title = text(input.title);
  if (input.note !== undefined) edit.note = text(input.note, 2000);
  if (input.team !== undefined) {
    // A valid note keeps this edit readable by existing v1 clients.
    requireThat(
      edit.note && input.action === undefined,
      'Team reviews need evidence and no decision',
    );
    const team = record(input.team);
    const area = areas.find((a) => a === team.area);
    requireThat(area, 'Invalid team area');
    edit.team = {
      area,
      category: text(team.category),
      label: text(team.label, 40),
      goal: text(team.goal, 2000),
      summary: text(team.summary, 4000),
    };
    if (team.evolution !== undefined) edit.team.evolution = text(team.evolution, 4000);
    if (team.outcome !== undefined) edit.team.outcome = readOutcome(team.outcome);
    if (team.requirementDates !== undefined) {
      requireThat(Array.isArray(team.requirementDates), 'Expected requirement dates');
      edit.team.requirementDates = team.requirementDates.map((day: unknown) => {
        if (day === null) return null;
        requireThat(
          typeof day === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(day) &&
            Number.isFinite(Date.parse(day)) &&
            new Date(day).toISOString().slice(0, 10) === day,
          'Invalid requirement date',
        );
        return day;
      });
    }
  }
  if (input.action !== undefined) {
    const action = actions.find((a) => a === input.action);
    requireThat(action, 'Unsupported decision');
    edit.action = action;
  }
  requireThat(edit.action || edit.note || edit.title, 'No change supplied');
  return edit;
}
export function register(s: Workspace, name: string, path: string | null) {
  requireThat(!s.projects.some((p) => p.path === path), 'Project already registered');
  const p: Project = { id: uid('p'), name: text(name), path, sources: [] };
  s.projects.push(p);
  return p;
}
export function propose(s: Workspace, p: Project, rows: unknown) {
  requireThat(Array.isArray(rows) && rows.length > 0, 'Submit one or more intentions');
  const seen = new Set<string>();
  const allowed = new Set(p.sources.map((s) => s.id));
  return rows.map((input) => {
    const { outcome, ...fields } = record(input);
    const v = proposal(p, fields, allowed);
    const suggestedOutcome = readOutcome(outcome);
    const id = fields.id;
    let item: Intention;
    if (id === undefined) {
      requireThat(
        !s.intentions.some(
          (i) =>
            i.project === p.id &&
            (i.proposal?.title ?? i.title) === v.title &&
            i.ids.some((x) => v.ids.includes(x)),
        ),
        'Possible duplicate. Update by ID.',
      );
      item = { id: uid('i'), project: p.id, title: v.title, ids: [], edits: [] };
      s.intentions.push(item);
    } else {
      item = byId(s.intentions, id);
      requireThat(!item.mergedInto && item.project === p.id, 'Wrong project or merged intention');
    }
    requireThat(!seen.has(item.id), 'Repeated intention');
    seen.add(item.id);
    item.proposal = v;
    if (suggestedOutcome) item.suggestedOutcome = suggestedOutcome;
    else delete item.suggestedOutcome;
    item.ids = [...new Set([...item.ids, ...v.ids])];
    return item.id;
  });
}

// Only these operations are available to HTTP clients. Registration and ingestion stay CLI-only.
export function change(s: Workspace, value: unknown): string {
  const op = record(value);
  if (op.type === 'group') {
    const name = text(op.name, 80),
      members = strings(op.members);
    members.forEach((id) => byId(s.projects, id));
    const existing = op.id === undefined ? undefined : byId(s.groups, op.id);
    requireThat(
      !s.groups.some((g) => g !== existing && g.name.toLowerCase() === name.toLowerCase()),
      'Group name already in use',
    );
    if (existing) {
      existing.name = name;
      existing.members = members;
      return existing.id;
    }
    const g = { id: uid('g'), name, members };
    s.groups.push(g);
    return g.id;
  }
  if (op.type === 'ungroup') {
    const g = byId(s.groups, op.id);
    s.groups.splice(s.groups.indexOf(g), 1);
    return g.id;
  }
  if (op.type === 'create') {
    const p = byId(s.projects, op.project);
    const title = text(op.title);
    const item: Intention = {
      id: uid('i'),
      project: p.id,
      title,
      edits: [editFields({ title, note: op.note })],
      ids: evidence(p, op.ids ?? []),
    };
    s.intentions.push(item);
    return item.id;
  }
  const target = byId(s.intentions, op.id);
  requireThat(!target.mergedInto, 'Use the surviving intention');
  switch (op.type) {
    case 'edit': {
      const edit = editFields(op);
      if (edit.team)
        requireThat(
          !target.proposal && !target.history && !target.draft,
          'Use the existing analysis',
        );
      if (edit.action) {
        edit.title ??= titleOf(target);
        if (target.proposal) edit.reviewed = target.proposal;
        if (target.suggestedOutcome) edit.reviewedOutcome = target.suggestedOutcome;
      }
      target.edits.push(edit);
      break;
    }
    case 'merge': {
      const other = byId(s.intentions, op.other);
      requireThat(
        target !== other && !other.mergedInto && target.project === other.project,
        'Merge two distinct active intentions in one project',
      );
      other.mergedInto = target.id;
      target.ids = [...new Set([...target.ids, ...other.ids])];
      break;
    }
    case 'split': {
      const ids = strings(op.ids);
      requireThat(
        ids.length > 0 && ids.every((id) => target.ids.includes(id)),
        'Select existing sources to split out',
      );
      const id = change(s, { type: 'create', project: target.project, title: op.title, ids });
      byId(s.intentions, id).splitFrom = target.id;
      return id;
    }
    default:
      throw new TrailError('Unknown operation');
  }
  return target.id;
}

// Fail closed on damaged or foreign state, before reading it into a view or replacing it.
export function validate(s: Workspace) {
  requireThat(
    s.version === 1 && Number.isSafeInteger(s.revision) && s.revision >= 0,
    'Unknown workspace version or revision',
  );
  const ids = new Set<string>();
  for (const [prefix, list] of [
    ['p', s.projects],
    ['g', s.groups],
    ['i', s.intentions],
  ] as const) {
    requireThat(Array.isArray(list), 'Invalid workspace');
    for (const row of list) {
      requireThat(
        typeof row.id === 'string' &&
          row.id.startsWith(prefix + '-') &&
          /^[pgi]-[a-f0-9-]+$/.test(row.id) &&
          !ids.has(row.id),
        'Invalid or duplicate ID',
      );
      ids.add(row.id);
    }
  }
  if (s.historyLinks !== undefined) {
    requireThat(Array.isArray(s.historyLinks), 'Invalid history links');
    strings(s.historyLinks.map((l) => l.from));
    for (const link of s.historyLinks) {
      requireThat(
        [link.from, link.to].every((path) => text(path, 16384) === path) && link.from !== link.to,
        'Invalid history link',
      );
    }
  }
  const sourceIds = new Map<string, Set<string>>();
  for (const p of s.projects) {
    text(p.name);
    if (p.path !== null) text(p.path, 16384);
    sourceIds.set(p.id, new Set(strings(p.sources.map((x) => x.id))));
    for (const src of p.sources) {
      text(src.id);
      text(src.chat, 1000);
      if (src.context !== undefined) text(src.context, 1000000);
      text(src.text, 1000000);
      requireThat(
        isHumanKind(src.kind) && (src.at === null || Number.isFinite(src.at)),
        'Invalid source',
      );
    }
  }
  for (const g of s.groups) {
    text(g.name, 80);
    strings(g.members).forEach((id) => byId(s.projects, id));
  }
  for (const item of s.intentions) {
    const p = byId(s.projects, item.project);
    text(item.title);
    evidence(p, item.ids, sourceIds.get(p.id));
    const checkProposal = (value: Proposal) => {
      const v = proposal(p, value, sourceIds.get(p.id));
      requireThat(
        v.ids.every((id) => item.ids.includes(id)),
        'Missing proposal evidence',
      );
    };
    if (item.proposal) checkProposal(item.proposal);
    if (readOutcome(item.suggestedOutcome)) requireThat(item.proposal, 'Missing outcome proposal');
    if (item.history) {
      const { track, owners } = item.history;
      requireThat(
        strings(owners).includes(item.project) &&
          owners.every((id) => sourceIds.has(id)) &&
          !item.draft,
        'Invalid history owners',
      );
      const refs = track.steps.flatMap((step) => {
        text(step.text, 1000000);
        return step.ids;
      });
      requireThat(
        refs.includes(track.outcome.prompt) &&
          refs.length === track.ids.length &&
          refs.every(
            (id, n) =>
              Number.isSafeInteger(id) &&
              id === track.ids[n] &&
              owners.filter((k) => sourceIds.get(k)!.has(String(id))).length === 1,
          ) &&
          item.ids.includes(String(track.outcome.prompt)),
        'Invalid history references',
      );
      for (const value of [
        track.title,
        track.summary,
        track.source,
        track.evidence,
        track.status,
        track.outcome.response,
        track.outcome.conclusion,
      ])
        text(value, 1000000);
      if (track.outcome.open) text(track.outcome.open, 1000000);
      for (const next of track.successors ?? []) {
        text(next.reason, 1000000);
        requireThat(
          refs.includes(next.prompt) &&
            s.intentions.some((i) => i.history?.track.title === next.title),
          'Invalid successor',
        );
      }
    }
    if (item.draft) {
      const { original } = item.draft;
      text(item.draft.model);
      requireThat(
        original.ids.every((id) => item.ids.includes(String(id))) &&
          original.ids.includes(original.decision.source) &&
          (original.decision.accepted === null ||
            original.ids.includes(original.decision.accepted)),
        'Invalid draft references',
      );
    }
    requireThat(Array.isArray(item.edits), 'Invalid edits');
    for (const e of item.edits) {
      text(e.at);
      editFields(e);
      if (e.reviewed) checkProposal(e.reviewed);
      if (readOutcome(e.reviewedOutcome)) requireThat(e.reviewed, 'Missing reviewed proposal');
    }
    if (item.splitFrom)
      requireThat(byId(s.intentions, item.splitFrom).project === p.id, 'Invalid split');
    const path = new Set([item.id]);
    let next = item;
    while (next.mergedInto) {
      next = byId(s.intentions, next.mergedInto);
      requireThat(next.project === p.id && !path.has(next.id), 'Invalid merge');
      path.add(next.id);
    }
  }
  return s;
}
