#!/usr/bin/env node
// Keep the executable independent of the caller's working directory. Node strips TS natively.
import { run } from '../src/cli/main.ts';
import { TrailError } from '../src/core/trail.ts';

try {
  const data = await run(process.argv.slice(2));
  console.log(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
} catch (error) {
  console.error(
    JSON.stringify({
      error:
        error instanceof TrailError
          ? error.message
          : 'Operation failed. Check paths, permissions, input and local services.',
    }),
  );
  process.exitCode = 1;
}
