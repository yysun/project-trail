// A link records an explicit folder association. Recheck absence at use time so a reused
// directory cannot silently contribute new messages to a different project.
import { lstatSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, normalize } from 'node:path';
import type { Workspace } from './trail.ts';

export function absent(path: string) {
  if (!isAbsolute(path) || normalize(path) !== path) return false;
  try {
    return !lstatSync(path, { throwIfNoEntry: false });
  } catch {
    return false;
  }
}
export function current(path: string) {
  try {
    return realpathSync(path) === path && statSync(path).isDirectory();
  } catch {
    return false;
  }
}

export function linkedFolders(s: Workspace, path: string) {
  if (!current(path)) return [];
  return (s.historyLinks ?? []).filter((l) => l.to === path && absent(l.from)).map((l) => l.from);
}
