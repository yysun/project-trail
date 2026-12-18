// Aggregate counts only. Never print private IDs, filenames, chat contents or RPC diagnostics.
import { readProject } from './codex.ts';
import { readSnapshot } from './snapshot.ts';
import { macMessages, coverage } from './sample.ts';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

try {
  const dir = process.argv[2];
  if (!dir) throw Error();
  const { messages, ...counts } = await readProject(dir);
  const totals = { request: 0, reply: 0, report: 0 };
  for (const m of messages) totals[m.kind]++;
  const mac = fileURLToPath(new URL('../../peeky-pal', import.meta.url));
  console.log(
    JSON.stringify(
      {
        ...counts,
        ...totals,
        ...(realpathSync(dir) === mac
          ? { coverage: coverage(messages, macMessages(readSnapshot().peekpal.prompts)) }
          : {}),
      },
      null,
      2,
    ),
  );
} catch {
  console.error(
    'History read failed. Supply a Git checkout root and check local Codex access and protocol support.',
  );
  process.exitCode = 1;
}
