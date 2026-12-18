// Separate entry point so the default benchmark never transmits messages off-device.
import { benchmark } from './run-sample.ts';
import { subscription } from './subscription.ts';

benchmark(subscription).catch(() => {
  console.error(
    'Incomplete Codex benchmark. Check the frozen sample, ChatGPT CLI login, quota and tool-free schema support. No score issued.',
  );
  process.exitCode = 1;
});
