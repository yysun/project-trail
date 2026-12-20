// Single-user store. A sibling lock serializes writers and rename publishes only complete states.
import { homedir } from 'node:os';
import { join, isAbsolute, resolve } from 'node:path';
import {
  closeSync,
  existsSync,
  fsyncSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import { emptyWorkspace, requireThat, TrailError, validate, type Workspace } from './trail.ts';

export function home() {
  const dir = process.env.TRAIL_HOME ?? join(homedir(), '.project-trail');
  requireThat(isAbsolute(dir), 'TRAIL_HOME must be absolute');
  return resolve(dir);
}
function checkFolder(dir: string) {
  const folder = lstatSync(dir);
  requireThat(
    folder.isDirectory() &&
      (process.platform === 'win32' ||
        (folder.uid === process.getuid?.() && !(folder.mode & 0o077))),
    'Use a private workspace directory (mode 0700)',
  );
  return folder;
}
type PrivateFile = 'workspace.json' | 'server.json' | `analysis-${string}.json`;
export function readPrivate(dir: string, name: PrivateFile) {
  const path = join(dir, name);
  if (!existsSync(dir)) return null;
  const folder = checkFolder(dir);
  const file = lstatSync(path, { throwIfNoEntry: false });
  if (!file) return null;
  requireThat(
    file.isFile() &&
      file.nlink === 1 &&
      (process.platform === 'win32' || (file.uid === folder.uid && !(file.mode & 0o077))),
    'Unsafe private file: ' + name,
  );
  if (name === 'server.json' && file.size > 4096) return '';
  return readFileSync(path, 'utf8');
}
export function readState(dir = home()): Workspace {
  const raw = readPrivate(dir, 'workspace.json');
  if (raw === null) return emptyWorkspace();
  try {
    return validate(JSON.parse(raw));
  } catch {
    throw new TrailError('Cannot read workspace. Check format and permissions. Nothing replaced.');
  }
}
export function withWriter<T>(dir: string, fn: () => T) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  checkFolder(dir);
  const lock = join(dir, 'write.lock');
  let handle;
  try {
    handle = openSync(lock, 'wx', 0o600);
  } catch {
    throw new TrailError('Workspace busy. Refresh and retry. See README for lock recovery.');
  }
  try {
    writeFileSync(handle, String(process.pid));
    return fn();
  } finally {
    closeSync(handle);
    unlinkSync(lock);
  }
}

// Call while holding the writer lock. Publish a complete private file in one rename.
export function publish(dir: string, name: PrivateFile, value: unknown) {
  const tmp = join(dir, randomUUID() + '.tmp');
  try {
    const fd = openSync(tmp, 'wx', 0o600);
    try {
      writeFileSync(fd, JSON.stringify(value) + '\n');
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    renameSync(tmp, join(dir, name));
  } finally {
    if (existsSync(tmp)) unlinkSync(tmp);
  }
}

export function update<T>(revision: number, apply: (s: Workspace) => T, dir = home()) {
  return withWriter(dir, () => {
    const state = readState(dir);
    requireThat(state.revision === revision, 'Workspace changed. Refresh and retry.');
    const result = apply(state);
    state.revision++;
    validate(state);
    publish(dir, 'workspace.json', state);
    return { revision: state.revision, result };
  });
}
