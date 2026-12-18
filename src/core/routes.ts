// Studio and the CLI share paths. Route keys have no leading slash.
type Named = { id: string; name: string };

// Names are URL segments. Stable IDs still identify records during edits and refreshes.
export function namedRoutes(kind: 'group' | 'project', items: Named[]) {
  const paths = new Map<string, string>();
  const ids = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const { id, name } of items) {
    const slug = name.trim().normalize().toLowerCase().replace(/\s+/g, '-');
    const path = kind + '/' + encodeURIComponent(slug);
    paths.set(id, path);
    counts.set(path, (counts.get(path) ?? 0) + 1);
  }
  for (const [id, path] of paths) {
    // A qualified bookmark still works if a duplicate is later renamed.
    ids.set(path + '/' + id, id);
    if (counts.get(path) === 1) ids.set(path, id);
    else paths.set(id, path + '/' + id);
    // Browsers collapse dot segments. Keep the original slug for legacy hash input only.
    if (path === kind + '/.' || path === kind + '/..') paths.set(id, id);
  }
  return { paths, ids };
}

export function workspaceRoutes(data: { projects: Named[]; groups: Named[] }) {
  const projects = namedRoutes('project', data.projects);
  const groups = namedRoutes('group', data.groups);
  return {
    resolve: (path: string) => projects.ids.get(path) ?? groups.ids.get(path) ?? path,
    link: (id: string) => trailLink(projects.paths.get(id) ?? groups.paths.get(id) ?? id),
  };
}

export const trailLink = (path: string) => '/' + path;

// Retired sample bookmarks must never select a similarly named private record.
export function workspaceKey({ pathname, hash }: Pick<URL, 'pathname' | 'hash'>) {
  if (hash) return hash.startsWith('#trail/') ? hash.slice(7) : '';
  return pathname === '/projects' ? '' : pathname.slice(1).replace(/\/$/, '');
}
