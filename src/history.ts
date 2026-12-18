// These types describe the curated example only. Prompt IDs are local to this snapshot.
type Prompt = [
  session: number,
  timestamp: string,
  text: string,
  clarification: 0 | 1,
  project?: string,
];

export type Comparison = { note: string; quotes: (number | null)[] };
export type Group = { id: string; name: string; members: string[] };
type Intention = {
  area: 'Exploration' | 'Features' | 'Engineering';
  title: string;
  category: string;
  projects?: string[];
  steps: { text: string; ids: number[] }[];
  status: string;
  summary: string;
  evidence: string;
  source: string;
  outcome: {
    prompt: number;
    response: string;
    open: string | null;
    conclusion: string;
    action?:
      'accepted' | 'paused' | 'withdrawn' | 'chosen' | 'kept' | 'retired' | 'reported' | null;
  };
  successors?: { title: string; prompt: number; reason: string }[];
};
export type Track = Intention & { index: number; ids: number[] };

type Collection = {
  prompts: Record<number, Prompt>;
  sessions: string[];
  tracks: Intention[];
};
export type Snapshot = {
  peekpal: Collection & { context: Record<number, string> };
  world: Collection & { projects: Record<string, string>; topics: Record<string, Comparison> };
};

export function createHistory({ peekpal, world }: Snapshot) {
  const prompts = { ...peekpal.prompts, ...world.prompts };
  const sessions = [...peekpal.sessions, ...world.sessions];
  const allIds = Object.keys(prompts)
    .map(Number)
    .sort((a, b) => prompts[a][1].localeCompare(prompts[b][1]) || a - b);
  const related: Record<number, number[]> = Object.fromEntries(allIds.map((id) => [id, []]));
  const tracks = [...peekpal.tracks, ...world.tracks].map((track, index) => {
    const ids = track.steps.flatMap((step) => step.ids);
    for (const id of ids) related[id].push(index);
    return { ...track, index, ids };
  });

  // PeekPal's server chats occupy session slots 5–8. Agent World labels each prompt.
  const server = (id: number) => prompts[id][0] >= 5 && prompts[id][0] <= 8;
  const sourceOf = (id: number) => prompts[id][4] ?? (server(id) ? 'Server' : 'Mac');
  const owners = (t: Track) => t.projects ?? [sourceOf(t.ids[0])];
  const forMembers = (members: string[]) =>
    tracks.filter((t) => owners(t).some((k) => members.includes(k)));
  function scope(members: string[]) {
    const goals = forMembers(members);
    // Include context-only prompts as well as evidence from outside this group.
    const history = new Set(goals.flatMap((t) => t.ids));
    const ids = allIds.filter((id) => members.includes(sourceOf(id)) || history.has(id));
    return { goals, ids };
  }
  const byTitle = new Map(tracks.map((t) => [t.title, t]));
  function findTrack(title: string) {
    const track = byTitle.get(title);
    if (!track) throw new Error('Missing intention: ' + title);
    return track;
  }
  function replacements(track: Track) {
    if (track.successors)
      return track.successors.map((link) => ({ target: findTrack(link.title), link }));
    return tracks.flatMap((target) =>
      (target.successors ?? [])
        .filter((link) => link.title === track.title)
        .map((link) => ({ target, link })),
    );
  }
  const display = findTrack('Show live work on a second monitor');
  const publisher = findTrack('Publish live project stories');
  return {
    prompts,
    sessions,
    tracks,
    context: peekpal.context,
    allIds,
    related,
    server,
    sourceOf,
    owners,
    forMembers,
    scope,
    findTrack,
    replacements,
    display,
    publisher,
  };
}

// A delivery report or a design choice alone cannot establish acceptance.
export function decisionLabel(t: Track) {
  return {
    chosen: 'Direction chosen',
    kept: 'Concept retained',
    reported: 'Issue reported',
    retired: 'Stopped by you',
    accepted: 'Accepted',
    paused: 'Paused by you',
    withdrawn: 'Withdrawn by you',
    unknown: 'No acceptance recorded',
  }[t.outcome.action ?? 'unknown'];
}
