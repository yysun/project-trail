// The CLI accepts reviewed directory pairs. Studio can only select opaque IDs from
// discovery. Both paths check eligibility again inside the revision-guarded write.
import { absent, current } from '../core/history-links.ts';
import { record, requireThat, type Workspace } from '../core/trail.ts';
import { archiveId, destinations, type Inventory } from './discovery.ts';

export function linkHistory(s: Workspace, inventory: Inventory, links: unknown, byPath = false) {
  requireThat(Array.isArray(links) && links.length > 0, 'Select historical folders');
  const targets = destinations(s, inventory);
  const saved = (s.historyLinks ??= []);
  for (const input of links) {
    const { from, to } = record(input);
    const old = inventory.missing.find((f) => (byPath ? f.path : f.id) === from);
    const target = [...targets].find(([path, id]) => (byPath ? path : id) === to)?.[0];
    requireThat(old?.ids && absent(old.path), 'Historical folder unavailable. Refresh and retry.');
    requireThat(target && current(target), 'Current project unavailable. Refresh and retry.');
    requireThat(
      !saved.some((l) => l.from === old.path),
      'Folder already linked. Unlink it before changing projects.',
    );
    saved.push({ from: old.path, to: target });
  }
  return links.length;
}

export function unlinkHistory(s: Workspace, id: unknown) {
  const links = s.historyLinks ?? [];
  const index = links.findIndex((l) => archiveId(l.from) === id);
  requireThat(index >= 0, 'Unknown historical link');
  links.splice(index, 1);
  if (!links.length) delete s.historyLinks;
  return 1;
}
