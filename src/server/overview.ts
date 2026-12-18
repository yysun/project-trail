import { workspaceRoutes } from '../core/routes.ts';
import { scoped, sourcesFor, type Workspace } from '../core/trail.ts';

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
  const sessions = new Map<string, number>();
  const rows = s.projects
    .flatMap((p) =>
      p.sources
        .filter((src) => members.includes(p.id) || cited.has(src))
        .map((src) => {
          if (!sessions.has(src.chat)) sessions.set(src.chat, sessions.size);
          return { src, project: p.id, session: sessions.get(src.chat)! };
        }),
    )
    .sort((a, b) => (a.src.at ?? Infinity) - (b.src.at ?? Infinity));
  const index = new Map(rows.map(({ src }, n) => [src, n]));
  return {
    messages: rows.map(({ src, project, session }) => ({
      project,
      session,
      at: src.at,
      ...(includeText ? { source: src } : {}),
    })),
    citations: Object.fromEntries(
      byIntention.map((i) => [i.id, i.sources.map((src) => index.get(src)!)]),
    ),
  };
}

export type Overview = NonNullable<ReturnType<typeof overview>>;
