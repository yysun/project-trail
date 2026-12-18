// Explicit subscription experiment. Both passes send the pinned Mac evidence to Codex.
import { benchmark } from './run-sample.ts';
import { projectSubscription } from './subscription.ts';

benchmark(projectSubscription).catch(() => {
  console.error(
    'Project benchmark incomplete. Check the pinned sample, ChatGPT CLI login, quota and response completeness. No score issued.',
  );
  process.exitCode = 1;
});
