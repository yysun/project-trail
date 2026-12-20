// Fingerprint selected Markdown and pin local Git ranges. The cache never stores document or commit text.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, relative } from 'node:path';
import { requireThat } from './trail.ts';

type Files = Record<string, { stamp: string; hash: string }>;
export type Trees = {
  requirements: Files;
  done: Files;
  git: Record<string, string>;
  boundaries: Record<string, string>;
};
const ignored = new Set([
  '.git',
  'node_modules',
  '.cache',
  '.local',
  '.venv',
  'vendor',
  'dist',
  'build',
  'coverage',
  'fixtures',
  '__fixtures__',
]);

function git(root: string, ...args: string[]) {
  return execFileSync('git', ['--no-pager', '-C', root, ...args], {
    encoding: 'utf8',
    timeout: 15000,
    maxBuffer: 16 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      GIT_NO_LAZY_FETCH: '1',
      GIT_OPTIONAL_LOCKS: '0',
      GIT_NO_REPLACE_OBJECTS: '1',
    },
  }).trimEnd();
}

function pin(root: string) {
  requireThat(
    realpathSync(git(root, 'rev-parse', '--show-toplevel')) === root,
    'Checkout root changed',
  );
  try {
    return git(root, 'rev-parse', '--verify', 'HEAD^{commit}');
  } catch {
    // An unborn branch can still have requirements.
    requireThat(!git(root, 'for-each-ref', '--count=1'), 'Cannot pin local revision');
    return '';
  }
}

function changes(root: string, prior: string | undefined, head: string) {
  if (prior === undefined) return { kind: 'new', head };
  if (head && /^[a-f0-9]{40,64}$/.test(prior)) {
    try {
      git(root, 'merge-base', '--is-ancestor', prior, head);
      const commits = git(
        root,
        'log',
        '--no-notes',
        '--format=%H %cI %B%x00',
        prior + '..' + head,
        '--',
      );
      return {
        kind: 'advanced',
        prior,
        head,
        commits: commits
          .split('\0')
          .map((s) => s.trim())
          .filter(Boolean),
      };
    } catch {
      // Missing base, non-fast-forward or a range too large to return. Never declare it unchanged.
    }
  }
  return { kind: 'recheck', prior, head };
}

export function scanTrees(root: string, members: Set<string>, previous?: Trees) {
  const trees: Trees = {
    requirements: {},
    done: {},
    git: Object.create(null),
    boundaries: Object.create(null),
  };
  const requirements: string[] = [],
    done: string[] = [];
  const repositories: {
    path: string;
    kind: string;
    head?: string;
    prior?: string;
    commits?: string[];
  }[] = [];
  const shallow: string[] = [];

  function documents(dir: string, key: 'requirements' | 'done') {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (
          entry.name !== '.git' &&
          !members.has(path) &&
          !lstatSync(join(path, '.git'), { throwIfNoEntry: false })
        )
          documents(path, key);
      } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
        const name = relative(root, path);
        const st = lstatSync(path, { bigint: true });
        requireThat(st.isFile(), 'Document changed during scan');
        const stamp = [st.dev, st.ino, st.size, st.ctimeNs, st.mtimeNs].join('/');
        const old = previous?.[key][name];
        const hash =
          old?.stamp === stamp
            ? old.hash
            : createHash('sha256').update(readFileSync(path)).digest('hex');
        trees[key][name] = { stamp, hash };
        if (hash !== old?.hash) (key === 'done' ? done : requirements).push(name);
      }
    }
  }
  function visit(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.name === '.git' && (entry.isDirectory() || entry.isFile())) {
        const name = relative(root, dir) || '.';
        const head = pin(dir);
        trees.git[name] = head;
        if (git(dir, 'rev-parse', '--is-shallow-repository') === 'true') {
          const file = git(dir, 'rev-parse', '--path-format=absolute', '--git-path', 'shallow');
          requireThat(lstatSync(file).isFile(), 'Cannot read shallow boundary');
          trees.boundaries[name] = createHash('sha256').update(readFileSync(file)).digest('hex');
          shallow.push(name);
        }
        const prior =
          previous && Object.hasOwn(previous.git, name) ? previous.git[name] : undefined;
        if (prior !== undefined && previous?.boundaries?.[name] !== trees.boundaries[name])
          repositories.push({ path: name, kind: 'recheck', prior, head });
        else if (prior !== head) repositories.push({ path: name, ...changes(dir, prior, head) });
      } else if (entry.name === '.docs' && entry.isDirectory() && !members.has(path)) {
        for (const folder of dir === root ? ['reqs', 'done'] : ['done']) {
          const target = join(path, folder);
          if (!members.has(target) && lstatSync(target, { throwIfNoEntry: false })?.isDirectory())
            documents(target, folder === 'done' ? 'done' : 'requirements');
        }
      } else if (entry.isDirectory() && !ignored.has(entry.name) && !members.has(path)) visit(path);
    }
  }
  visit(root);
  for (const [path, prior] of Object.entries(previous?.git ?? {}))
    if (!Object.hasOwn(trees.git, path)) repositories.push({ path, kind: 'removed', prior });
  const removed = (key: 'requirements' | 'done') =>
    Object.keys(previous?.[key] ?? {}).filter((path) => !trees[key][path]);
  return {
    trees,
    requirements: { changed: requirements, removed: removed('requirements') },
    done: { changed: done, removed: removed('done') },
    repositories,
    shallow,
  };
}
