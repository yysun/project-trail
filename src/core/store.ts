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
export function readState(dir = home()): Workspace {
  const path = join(dir, 'workspace.json');
  if (!existsSync(dir)) return emptyWorkspace();
  const folder = checkFolder(dir);
  const file = lstatSync(path, { throwIfNoEntry: false });
  if (!file) return emptyWorkspace();
  requireThat(
    file.isFile() &&
      file.nlink === 1 &&
      (process.platform === 'win32' || (file.uid === folder.uid && !(file.mode & 0o077))),
    'Unsafe workspace file',
  );
  try {
    return validate(JSON.parse(readFileSync(path, 'utf8')));
  } catch {
    throw new TrailError('Cannot read workspace. Check format and permissions. Nothing replaced.');
  }
}
export function update<T>(revision: number, apply: (s: Workspace) => T, dir = home()) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  checkFolder(dir);
  const lock = join(dir, 'write.lock');
  let handle;
  try {
    handle = openSync(lock, 'wx', 0o600);
  } catch {
    throw new TrailError('Workspace busy. Refresh and retry. See README for lock recovery.');
  }
  const tmp = join(dir, randomUUID() + '.tmp');
  try {
    writeFileSync(handle, String(process.pid));
    const state = readState(dir);
    requireThat(state.revision === revision, 'Workspace changed. Refresh and retry.');
    const result = apply(state);
    state.revision++;
    validate(state);
    const fd = openSync(tmp, 'wx', 0o600);
    try {
      writeFileSync(fd, JSON.stringify(state) + '\n');
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    renameSync(tmp, join(dir, 'workspace.json'));
    return { revision: state.revision, result };
  } finally {
    closeSync(handle);
    try {
      if (existsSync(tmp)) unlinkSync(tmp);
    } finally {
      unlinkSync(lock);
    }
  }
}
