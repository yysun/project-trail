// Discover local directories without importing messages. Only opaque IDs, names and provider
// labels with aggregate counts leave the server. Recheck each selected directory before a group can register it.
import { createHash } from 'node:crypto';
import {
  createReadStream,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
} from 'node:fs';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join } from 'node:path';
import { register, requireThat, type Workspace } from '../core/trail.ts';
import { uniqueSources } from '../core/deduplicate.ts';

import { absent, current } from '../core/history-links.ts';
import {
  codexCounts,
  claudeCounts,
  summarize,
  type ActivityIds,
  type Activity,
} from './activity.ts';

type Provider = keyof Activity;
type Folder = {
  id: string;
  path: string;
  name: string;
  providers: Provider[];
  activity?: Activity;
  ids?: ActivityIds;
};
const digest = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 24);
const info = (path: string) => lstatSync(path, { throwIfNoEntry: false });

const codexHome = () => process.env.CODEX_HOME || join(homedir(), '.codex');
const claudeHome = () => process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
export async function discoverProjects(codex = codexHome(), claude = claudeHome()) {
  const folders = new Map<string, Folder>();
  const unavailable = new Map<string, Folder>();
  const issues = new Set<Provider>();
  const seen = new Set<string>();
  function add(value: unknown, provider: Provider) {
    if (typeof value !== 'string' || !isAbsolute(value) || value.includes('\0')) return;
    const key = provider + '\0' + value;
    if (seen.has(key)) return;
    seen.add(key);
    let path: string;
    let store = folders;
    try {
      path = realpathSync(value);
      if (!statSync(path).isDirectory()) return;
    } catch {
      if (!absent(value)) {
        issues.add(provider);
        return;
      }
      path = value;
      store = unavailable;
    }
    const name = basename(path).trim();
    if (!name) return;
    const folder: Folder = store.get(path) ?? {
      id: (store === folders ? 'found-' : 'arch-') + digest(path),
      path,
      name,
      providers: [],
    };
    if (!folder.providers.includes(provider)) folder.providers.push(provider);
    store.set(path, folder);
  }
  try {
    const file = join(codex, 'state_5.sqlite');
    if (info(file)?.isFile()) {
      const { DatabaseSync } = await import('node:sqlite');
      const db = new DatabaseSync(file, { readOnly: true });
      try {
        for (const sql of [
          'SELECT DISTINCT path FROM project_roots',
          `SELECT DISTINCT cwd AS path FROM threads WHERE source IN ('cli','vscode')
        AND (thread_source='user' OR thread_source IS NULL) AND attached_thread_parent_id IS NULL`,
        ]) {
          try {
            for (const row of db.prepare(sql).iterate()) add(row.path, 'Codex');
          } catch {
            issues.add('Codex');
          }
        }
      } finally {
        db.close();
      }
    }
  } catch {
    issues.add('Codex');
  }
  const provider = 'Claude Code';
  const config =
    claude === join(homedir(), '.claude')
      ? join(homedir(), '.claude.json')
      : join(claude, '.claude.json');
  try {
    if (info(config)?.isFile()) {
      const data = JSON.parse(readFileSync(config, 'utf8'));
      for (const path of Object.keys(data.projects ?? {})) add(path, provider);
    }
  } catch {
    issues.add(provider);
  }
  async function scan(path: string, session: boolean) {
    const input = createReadStream(path, { encoding: 'utf8' });
    try {
      for await (const line of createInterface({ input, crlfDelay: Infinity })) {
        if (!line.trim()) continue;
        try {
          const row = JSON.parse(line);
          if (!session) add(row.project, provider);
          else if (typeof row.cwd === 'string' && isAbsolute(row.cwd) && !row.isSidechain) {
            add(row.cwd, provider);
            return;
          }
        } catch {
          issues.add(provider);
        }
      }
    } catch {
      issues.add(provider);
    } finally {
      input.destroy();
    }
  }
  try {
    const history = join(claude, 'history.jsonl');
    if (info(history)?.isFile()) await scan(history, false);
  } catch {
    issues.add(provider);
  }
  try {
    const root = join(claude, 'projects');
    if (info(root)?.isDirectory()) {
      for (const dir of readdirSync(root, { withFileTypes: true })) {
        if (!dir.isDirectory()) continue;
        const path = join(root, dir.name);
        try {
          for (const file of readdirSync(path, { withFileTypes: true })) {
            if (file.isFile() && file.name.endsWith('.jsonl'))
              await scan(join(path, file.name), true);
          }
        } catch {
          issues.add(provider);
        }
      }
    }
  } catch {
    issues.add(provider);
  }
  const entries = [...folders.values()].sort(
    (a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path),
  );
  const coverage = { missing: unavailable.size, partial: [...issues] };
  const missing = [...unavailable.values()].sort((a, b) => a.path.localeCompare(b.path));
  return {
    entries,
    missing,
    coverage,
    token: digest(JSON.stringify([entries, missing, coverage])),
  };
}

export type Inventory = Awaited<ReturnType<typeof discoverProjects>>;
export async function withActivity(
  inventory: Inventory,
  codex = codexHome(),
  claude = claudeHome(),
): Promise<Inventory> {
  const folders = [...inventory.entries, ...inventory.missing];
  const totals = folders.some((f) => f.providers.includes('Codex'))
    ? await codexCounts(codex).catch(() => null)
    : null;
  const entries: Folder[] = [],
    missing: Folder[] = [];
  for (const folder of folders) {
    const ids: ActivityIds = {};
    if (folder.providers.includes('Codex'))
      ids.Codex = totals ? (totals.get(folder.path) ?? new Map()) : null;
    if (folder.providers.includes('Claude Code'))
      ids['Claude Code'] = await claudeCounts(claude, folder.path).catch(() => null);
    const activity = summarize(ids);
    if (folder.id.startsWith('arch-')) {
      if (Object.values(activity).some((c) => c?.messages))
        missing.push({ ...folder, activity, ids });
    } else entries.push({ ...folder, activity, ids });
  }
  return {
    ...inventory,
    entries,
    missing,
    token: digest(
      JSON.stringify([inventory.token, ...[...entries, ...missing].map((f) => [f.id, f.activity])]),
    ),
  };
}

export function combined(folders: Folder[]) {
  const ids: ActivityIds = {};
  for (const f of folders)
    for (const provider of f.providers) {
      const rows = f.ids?.[provider];
      if (!rows || ids[provider] === null) {
        ids[provider] = null;
        continue;
      }
      const entries = (ids[provider] ??= new Map());
      for (const [id, chat] of rows) entries.set(id, chat);
    }
  return summarize(ids);
}

export function destinations(s: Workspace, inventory: Inventory) {
  const targets = new Map(inventory.entries.map((f) => [f.path, f.id]));
  for (const p of s.projects) if (p.path && current(p.path)) targets.set(p.path, p.id);
  return targets;
}

export function historicalView(s: Workspace, inventory: Inventory) {
  const targets = destinations(s, inventory);
  const folders = inventory.missing.filter((f) => f.ids);
  const archived = folders.map(({ id, name, path, activity, providers }) => {
    const link = s.historyLinks?.find((l) => l.from === path);
    return {
      id,
      name: folders.some((f) => f.name === name && f.path !== path)
        ? name + ' · ' + basename(dirname(path))
        : name,
      providers,
      activity,
      target: link ? targets.get(link.to) : undefined,
      linked: !!link,
    };
  });
  for (const link of inventory.missing.some((f) => !f.ids) ? [] : (s.historyLinks ?? [])) {
    if (!folders.some((f) => f.path === link.from))
      archived.push({
        id: 'arch-' + digest(link.from),
        name: basename(link.from),
        providers: [],
        activity: undefined,
        target: targets.get(link.to),
        linked: true,
      });
  }
  return { archived, targets: [...targets.values()], historical: combined(folders) };
}

function merged(
  f: Folder | undefined,
  path: string | null,
  inventory: Inventory | undefined,
  s: Workspace,
) {
  const linked =
    inventory?.missing.filter(
      (old) => old.ids && s.historyLinks?.some((l) => l.from === old.path && l.to === path),
    ) ?? [];
  if (!linked.length || !path || !current(path))
    return f ? { providers: f.providers, activity: f.activity } : {};
  const folders = f ? [f, ...linked] : linked;
  return {
    providers: [...new Set(folders.flatMap((row) => row.providers))],
    activity: combined(folders),
    linked: linked.length,
  };
}
export function projectCards(s: Workspace, inventory?: Inventory) {
  const found = new Map(inventory?.entries.map((p) => [p.path, p]));
  const saved = s.projects.map(({ id, name, sources: rows, path }) => {
    const sources = uniqueSources(rows);
    const match = path ? found.get(path) : undefined;
    if (path) found.delete(path);
    return {
      id,
      name,
      messages: sources.length,
      chats: new Set(sources.map((m) => m.chat)).size,
      ...merged(match, path, inventory, s),
    };
  });
  return [
    ...saved,
    ...[...found.values()].map((f) => ({
      id: f.id,
      name: f.name,
      ...(inventory?.entries.some((other) => other.name === f.name && other.path !== f.path)
        ? { parent: basename(dirname(f.path)) }
        : {}),
      ...merged(f, f.path, inventory, s),
      messages: 0,
      chats: 0,
    })),
  ];
}

export function archiveId(path: string) {
  return 'arch-' + digest(path);
}
export function selectedMembers(s: Workspace, ids: unknown[], inventory: Inventory) {
  return ids.map((id) => {
    if (typeof id !== 'string' || !id.startsWith('found-')) return id;
    const folder = inventory.entries.find((f) => f.id === id);
    requireThat(folder, 'Discovered project is no longer available. Refresh and retry.');
    return register(s, folder.name, folder.path).id;
  });
}
