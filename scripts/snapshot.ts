// Historical tools accept only a separately supplied snapshot. Never fall back
// to live Studio data or execute any code in the HTML.
import { readFileSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import type { Snapshot } from '../src/history.ts';
import { checkSample, macMessages } from './sample.ts';

export function readSnapshot(path = process.env.TRAIL_SNAPSHOT): Snapshot {
  if (!path || !isAbsolute(path)) throw Error('Supply an absolute TRAIL_SNAPSHOT path');
  const html = readFileSync(path, 'utf8');
  function objectAfter(marker: string) {
    const start = html.indexOf(marker);
    const end = html.indexOf('\n};', start);
    if (start < 0 || end < 0) throw new Error('Snapshot block missing: ' + marker);
    return JSON.parse(html.slice(start + marker.length, end + 2));
  }
  const snapshot: Snapshot = {
    peekpal: objectAfter('const {prompts,sessions,tracks,context}='),
    world: objectAfter('const world='),
  };
  checkSample(macMessages(snapshot.peekpal.prompts));
  return snapshot;
}
