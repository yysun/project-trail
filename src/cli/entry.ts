// Build entry for the skill's single executable. The build embeds Studio's browser assets.
import { TrailError } from '../core/trail.ts';
import { serveStudio } from '../server/studio.ts';
import { run } from './main.ts';

declare const __TRAIL_FILES__: Record<string, string>;

try {
  if (process.argv[2] === '--studio') {
    await serveStudio(__TRAIL_FILES__);
  } else {
    const data = await run(process.argv.slice(2));
    console.log(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  }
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
