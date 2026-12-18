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
import { basename, isAbsolute, join } from 'node:path';
import { register, requireThat, type Workspace } from '../core/trail.ts';

import { codexCounts, claudeCounts, type Activity } from './activity.ts';

type Provider = keyof Activity;
type Folder = {
  id: string;
  path: string;
  name: string;
  providers: Provider[];
  activity?: Activity;
};
const digest = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 24);
const info = (path: string) => lstatSync(path, { throwIfNoEntry: false });

const codexHome = () => process.env.CODEX_HOME || join(homedir(), '.codex');
const claudeHome = () => process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
export async function discoverProjects(codex = codexHome(), claude = claudeHome()) {
  const folders = new Map<string, Folder>();
  const unavailable = new Set<string>();
  const issues = new Set<Provider>();
  const seen = new Set<string>();
  function add(value: unknown, provider: Provider) {
    if (typeof value !== 'string' || !isAbsolute(value) || value.includes('\0')) return;
    const key = provider + '\0' + value;
    if (seen.has(key)) return;
    seen.add(key);
    let path: string;
    try {
      path = realpathSync(value);
      if (!statSync(path).isDirectory()) return;
    } catch {
      unavailable.add(value);
      return;
    }
    const name = basename(path).trim();
    if (!name) return;
    const folder: Folder = folders.get(path) ?? {
      id: 'found-' + digest(path),
      path,
      name,
      providers: [],
    };
    if (!folder.providers.includes(provider)) folder.providers.push(provider);
    folders.set(path, folder);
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
  return { entries, coverage, token: digest(JSON.stringify([entries, coverage])) };
}

type Inventory = Awaited<ReturnType<typeof discoverProjects>>;
export async function withActivity(
  inventory: Inventory,
  codex = codexHome(),
  claude = claudeHome(),
): Promise<Inventory> {
  const totals = inventory.entries.some((f) => f.providers.includes('Codex'))
    ? await codexCounts(codex).catch(() => null)
    : null;
  const entries: Folder[] = [];
  for (const folder of inventory.entries) {
    const activity: Activity = {};
    if (folder.providers.includes('Codex'))
      activity.Codex = totals ? (totals.get(folder.path) ?? { messages: 0, chats: 0 }) : null;
    if (folder.providers.includes('Claude Code'))
      activity['Claude Code'] = await claudeCounts(claude, folder.path).catch(() => null);
    entries.push({ ...folder, activity });
  }
  return {
    ...inventory,
    entries,
    token: digest(JSON.stringify([inventory.token, entries.map((f) => f.activity)])),
  };
}
export function projectCards(s: Workspace, inventory?: Inventory) {
  const found = new Map(inventory?.entries.map((p) => [p.path, p]));
  const saved = s.projects.map(({ id, name, sources, path }) => {
    const match = path ? found.get(path) : undefined;
    if (path) found.delete(path);
    return {
      id,
      name,
      messages: sources.length,
      chats: new Set(sources.map((m) => m.chat)).size,
      ...(match ? { providers: match.providers, activity: match.activity } : {}),
    };
  });
  return [
    ...saved,
    ...[...found.values()].map(({ id, name, providers, activity }) => ({
      activity,
      id,
      name,
      providers,
      messages: 0,
      chats: 0,
    })),
  ];
}

export function selectedMembers(s: Workspace, ids: unknown[], inventory: Inventory) {
  return ids.map((id) => {
    if (typeof id !== 'string' || !id.startsWith('found-')) return id;
    const folder = inventory.entries.find((f) => f.id === id);
    requireThat(folder, 'Discovered project is no longer available. Refresh and retry.');
    return register(s, folder.name, folder.path).id;
  });
}
