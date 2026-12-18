// Collect once per explicit request. Preserve Codex identity and separate provider diagnostics.
import { readCodex, rootsFor, type Evidence } from './codex.ts';
import { recoverCodexTimes } from './codex-time.ts';
import { readClaude } from './claude.ts';

function counts(messages: Evidence[]) {
  const totals = { request: 0, reply: 0, report: 0, undatedUsers: 0 };
  for (const m of messages) {
    totals[m.kind]++;
    if (m.kind !== 'report' && m.at === null) totals.undatedUsers++;
  }
  return totals;
}

export async function readProject(dir: string) {
  const roots = rootsFor(dir);
  const { messages: codex, ...indexed } = await readCodex(roots);
  const timestamps = await recoverCodexTimes(codex);
  indexed.gaps -= timestamps.recovered;
  const { messages: claude, ...local } = await readClaude(roots);
  const providers = {
    codex: { ...indexed, ...counts(codex), timestamps },
    claude: { ...local, ...counts(claude) },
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
