// Exercise the legacy import with temporary repositories and a synthetic alternative draft.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { projects } from '../src/catalog.ts';
import { createHistory } from '../src/history.ts';
import { syntheticHistory } from './synthetic-history.ts';
import { importAnalysis } from '../src/core/import-analysis.ts';
import { overview } from '../src/server/overview.ts';
import { timeline } from '../src/intention-board.ts';
import { emptyWorkspace, validate, scoped, sourcesFor, change } from '../src/core/trail.ts';
import { update, readState } from '../src/core/store.ts';
import type { MacDraft } from '../src/analysis.ts';

test('import is atomic, retains cross-project history and never turns proposals into edits', (t) => {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), 'pt-analysis-')));
  t.after(() => rmSync(parent, { force: true, recursive: true }));
  const home = join(parent, 'library');
  const h = createHistory(syntheticHistory());
  const draft: MacDraft = {
    project: 'PeekPal Mac',
    model: 'fixture',
    generatedAt: new Date().toISOString(),
    sampleSha256: 'test',
    intentions: Array.from({ length: 66 }, (_, n) => {
      const source = h.allIds.filter((k) => h.sourceOf(k) === 'Mac')[n];
      return {
        id: n + 1,
        area: 'Features',
        category: 'test',
        title: 'Draft ' + n,
        summary: 'test',
        ids: [source],
        decision: { text: 'test', source, accepted: null, verified: null },
      };
    }),
  };
  assert.throws(() => importAnalysis(emptyWorkspace(), parent, null), /draft/);
  const run = (revision: number) =>
    update(revision, (s) => importAnalysis(s, parent, draft, syntheticHistory), home);
  for (const [k, name] of Object.entries(projects)) {
    if (k === 'Server') {
      assert.throws(() => run(0));
      assert.equal(readState(home).revision, 0);
    }
    execFileSync('git', ['init', '-q', join(parent, name)]);
  }
  assert.deepEqual(run(0).result, { projects: 8, groups: 2, sources: 375, curated: 62, draft: 66 });
  const s = readState(home);
  assert.equal(s.projects.flatMap((p) => p.sources).length, 375);
  assert.equal(s.intentions.filter((i) => i.history && i.history.owners.length > 1).length, 21);
  assert.ok(s.intentions.every((i) => !i.edits.length));
  assert.equal(scoped(s, s.groups[0].id).length, 28);
  assert.equal(scoped(s, s.groups[1].id).length, 100);
  for (const item of s.intentions) {
    if (!item.history) continue;
    const { track, owners } = item.history;
    assert.deepEqual(track, h.tracks[track.index]);
    for (const owner of owners) assert.ok(scoped(s, owner).includes(item));
    assert.deepEqual(new Set(sourcesFor(s, item).map((m) => m.id)), new Set(track.ids.map(String)));
  }
  const world = overview(s, 'group/agent-world', false)!;
  assert.equal(world.messages.length, 107);
  assert.equal(new Set(world.messages.map((m) => m.session)).size, 51);
  assert.equal(Object.keys(world.citations).length, 28);
  assert.ok(world.messages.every((m) => m.at !== null && !m.source));
  const axis = timeline(world.messages.map((m) => m.at!));
  assert.deepEqual(axis.labels, ['Q4 2025', 'Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026']);
  const shared = scoped(s, s.groups[0].id)[0];
  assert.equal(shared.history!.owners.length, 3);
  assert.deepEqual(
    axis.counts(world.citations[shared.id].map((n) => world.messages[n].at!)),
    [1, 1, 0, 0, 4],
  );
  const single = overview(s, shared.project, false)!;
  assert.equal(single.citations[shared.id].length, 6);
  assert.ok(single.citations[shared.id].some((n) => single.messages[n].project !== shared.project));
  const damaged = structuredClone(s);
  damaged.intentions[0].history!.owners = ['p-bad'];
  assert.throws(() => validate(damaged), /owners/);
  const broken = structuredClone(s);
  broken.intentions[0].history!.track.steps[0].ids = [999999];
  assert.throws(() => validate(broken), /references/);
  update(1, (s) => change(s, { type: 'edit', action: 'pause', id: s.intentions[0].id }), home);
  const saved = readState(home);
  assert.throws(() => run(2), /empty library/);
  assert.deepEqual(readState(home), saved);
});
