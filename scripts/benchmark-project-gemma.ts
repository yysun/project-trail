// Run both passes locally over the identical pinned project used by Codex.
import { projectGemma } from './gemma.ts';
import { benchmark } from './run-sample.ts';
import { checkSample } from './sample.ts';

benchmark((messages) => {
  checkSample(messages);
  return projectGemma(messages, fetch, console.error);
}).catch(() => {
  console.error(
    'Project benchmark incomplete. Check the sample, local gemma4:e4b installation, time limits and response completeness. No score issued.',
  );
  process.exitCode = 1;
});
