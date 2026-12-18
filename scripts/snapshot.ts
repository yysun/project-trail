import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Snapshot } from '../src/history.ts';

export const prototypePath = fileURLToPath(new URL('../docs/design/index.html', import.meta.url));

// Only read the two embedded JSON objects. Never execute the prototype's script.
export function readSnapshot(): Snapshot {
  const html = readFileSync(prototypePath, 'utf8');
  function objectAfter(marker: string) {
    const start = html.indexOf(marker);
    const end = html.indexOf('\n};', start);
    if (start < 0 || end < 0)
      throw new Error('Snapshot block missing in docs/design/index.html: ' + marker);
    return JSON.parse(html.slice(start + marker.length, end + 2));
  }
  return {
    peekpal: objectAfter('const {prompts,sessions,tracks,context}='),
    world: objectAfter('const world='),
  };
}
