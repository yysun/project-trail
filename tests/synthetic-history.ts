// Generate the legacy import dimensions in memory. No user messages, source
// files, project histories or model output are required for the test suite.
import type { Snapshot } from '../src/history.ts';
import { projects } from '../src/catalog.ts';

export function syntheticHistory(): Snapshot {
  const sessions = (count: number, prefix: string) =>
    Array.from({ length: count }, (_, i) => prefix + i);
  const keys = Object.keys(projects).filter((k) => k !== 'Mac' && k !== 'Server');
  const peekpal: Snapshot['peekpal'] = {
    sessions: sessions(15, 'a'),
    prompts: {},
    tracks: [],
    context: {},
  };
  const world: Snapshot['world'] = {
    sessions: sessions(51, 'b'),
    prompts: {},
    tracks: [],
    topics: {},
    projects: Object.fromEntries(keys.map((k) => [k, k])),
  };
  for (let i = 0; i < 268; i++) {
    const session = i >= 202 ? 5 + (i % 4) : i % 11 < 5 ? i % 11 : (i % 11) + 4;
    peekpal.prompts[i + 1] = [session, '15 10:00', 'message ' + i, i < 14 ? 1 : 0];
    if (i >= 181 && i < 202) peekpal.context[i + 1] = 'context';
  }
  const track = (id: number, ids: number[]): Snapshot['world']['tracks'][number] => ({
    area: 'Features',
    category: 'Test',
    title: 'Goal ' + id,
    status: 'Open',
    summary: 'Summary ' + id,
    steps: [{ text: 'Step', ids }],
    evidence: 'Evidence',
    source: 'Source',
    outcome: { prompt: ids[0], response: 'Response', open: null, conclusion: 'Conclusion' },
  });
  for (let i = 0; i < 34; i++) peekpal.tracks.push(track(i, [i < 25 ? i + 1 : 203 + i - 25]));
  const stamps = [
    '2025-11-01',
    '2026-01-03',
    '2026-10-10',
    '2026-11-10',
    '2026-12-10',
    '2026-12-11',
    '2026-04-02',
    '2026-08-02',
  ];
  for (let i = 0; i < 107; i++) {
    const owner = keys[i < 6 ? i % 3 : i % keys.length];
    world.prompts[269 + i] = [
      15 + (i % 51),
      stamps[i % stamps.length] + ' 12:00',
      'entry ' + i,
      0,
      owner,
    ];
  }
  for (let i = 0; i < 28; i++) {
    const ids = i === 0 ? [269, 270, 271, 272, 273, 274] : i < 21 ? [275 + i, 276 + i] : [305 + i];
    const item = track(i + 34, ids);
    item.projects = [...new Set(ids.map((id) => world.prompts[id][4]!))];
    world.tracks.push(item);
  }
  return { peekpal, world };
}
