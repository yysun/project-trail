// Aggregate counts only. Never print private IDs, filenames, chat contents or RPC diagnostics.
import { readProject } from './history.ts';
import { readSnapshot } from './snapshot.ts';
import { macMessages, coverage } from './sample.ts';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

try {
  const dir = process.argv[2];
  if (!dir) throw Error();
  const { messages, codex, stats } = await readProject(dir);
  const totals = { request: 0, reply: 0, report: 0 };
  for (const m of messages) totals[m.kind]++;
  const mac = fileURLToPath(new URL('../../peeky-pal', import.meta.url));
  console.log(
    JSON.stringify(
      {
        ...stats,
        ...totals,
        ...(realpathSync(dir) === mac && process.env.TRAIL_SNAPSHOT
          ? { coverage: coverage(codex, macMessages(readSnapshot().peekpal.prompts)) }
          : {}),
      },
      null,
      2,
    ),
  );
} catch {
  console.error(
    'History read failed. Supply a Git checkout root and check local Codex access and Claude transcript permissions.',
  );
  process.exitCode = 1;
}
