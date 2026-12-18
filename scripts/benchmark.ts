// The default benchmark is local only. Subscription processing has a separate entry point.
import { benchmark } from './run-sample.ts';
import { extract } from './gemma.ts';

benchmark((messages) => extract(messages, fetch, console.error)).catch(() => {
  console.error(
    'Incomplete benchmark. Check the local gemma4:e4b installation, schema, time limits and snapshot. No score issued.',
  );
  process.exitCode = 1;
});
