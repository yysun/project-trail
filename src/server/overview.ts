import { snapshotMatches } from '../core/deduplicate.ts';
import { workspaceRoutes } from '../core/routes.ts';
import { scoped, sourcesFor, type Source, type Workspace } from '../core/trail.ts';

// Index shared messages once. The overview needs dates and distinct sessions only.
// The reader explicitly opens Source prompts before any message text is included.
export function overview(s: Workspace, path: string, includeText: boolean) {
  const key = workspaceRoutes(s).resolve(path);
  const members =
    key === 'intentions'
      ? s.projects.map((p) => p.id)
      : (s.groups.find((g) => g.id === key)?.members ?? [key]);
  if (members.length && !s.projects.some((p) => members.includes(p.id))) return;
  const items = scoped(s, key === 'intentions' ? undefined : key);
  const byIntention = items.map((i) => ({ id: i.id, sources: sourcesFor(s, i) }));
  const cited = new Set(byIntention.flatMap((i) => i.sources));
  // Only provider IDs travel across worktrees. Numeric snapshot IDs are project-local.
  const unique = new Map<string | Source, { src: Source; projects: Set<string>; refs: Source[] }>();
  for (const p of s.projects) {
    const inScope = members.includes(p.id);
    const matches = snapshotMatches(p.sources);
    for (const src of p.sources) {
      if (!inScope && !cited.has(src)) continue;
      const exact = matches.get(src) ?? src;
      const id = exact.id.startsWith('s-') ? exact.id : src;
      let row = unique.get(id);
      if (!row) unique.set(id, (row = { src, projects: new Set(), refs: [] }));
      if (row.src.at === null || matches.has(src)) row.src = src;
      row.projects.add(p.id);
      row.refs.push(src);
    }
  }
  const sessions = new Map<string, number>();
  const index = new Map<Source, number>();
  const messages = [...unique.values()]
    .sort((a, b) => (a.src.at ?? Infinity) - (b.src.at ?? Infinity))
    .map(({ src, projects, refs }, n) => {
      for (const ref of refs) index.set(ref, n);
      if (!sessions.has(src.chat)) sessions.set(src.chat, sessions.size);
      const [project, ...alsoIn] = projects;
      return {
        project,
        ...(alsoIn.length ? { alsoIn } : {}),
        session: sessions.get(src.chat)!,
        at: src.at,
        ...(includeText ? { source: src } : {}),
      };
    });
  return {
    messages,
    citations: Object.fromEntries(
      byIntention.map((i) => [i.id, [...new Set(i.sources.map((src) => index.get(src)!))]]),
    ),
  };
}

export type Overview = NonNullable<ReturnType<typeof overview>>;
