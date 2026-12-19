// Collect once per explicit request. Preserve Codex identity and separate provider diagnostics.
import { readCodex, rootsFor, type Evidence } from './codex.ts';
import { recoverCodexTimes } from './codex-time.ts';
import { readClaude } from './claude.ts';
import { requireThat } from '../src/core/trail.ts';

function counts(messages: Evidence[]) {
  const totals = { request: 0, reply: 0, report: 0, undatedUsers: 0 };
  for (const m of messages) {
    totals[m.kind]++;
    if (m.kind !== 'report' && m.at === null) totals.undatedUsers++;
  }
  return totals;
}

export async function readProject(dir: string, historical: string[] = []) {
  const active = rootsFor(dir);
  const roots = [...new Set([...active, ...historical])];
  // Discard an incomplete scan as a unit. Only a completed reader contributes
  // evidence. Git scope checks and the final, atomic import still fail closed.
  const [remote, files] = await Promise.all([
    readCodex(roots).catch(() => null),
    readClaude(roots).catch(() => null),
  ]);
  requireThat(
    remote || files,
    'Neither Codex nor Claude Code history is available. Check local access.',
  );
  const { messages: codex, ...indexed } = remote ?? {
    messages: [],
    active: 0,
    archived: 0,
    skipped: 0,
    gaps: 0,
    worktrees: active.length,
  };
  const timestamps = await recoverCodexTimes(codex);
  indexed.gaps -= timestamps.recovered;
  const { messages: claude, ...local } = files ?? {
    messages: [],
    sessions: 0,
    skipped: 0,
    gaps: 0,
  };
  indexed.worktrees = active.length;
  const providers = {
    codex: { status: remote ? 'ok' : 'unavailable', ...indexed, ...counts(codex), timestamps },
    claude: { status: files ? 'ok' : 'unavailable', ...local, ...counts(claude) },
  };
  return {
    codex,
    messages: [...codex, ...claude],
    stats: {
      ...indexed,
      skipped: indexed.skipped + local.skipped,
      gaps: indexed.gaps + local.gaps,
      providers,
    },
  };
}
