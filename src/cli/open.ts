// Reuse a verified Studio listener or start the same executable in server mode.
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { discover } from '../server/runtime.ts';
import { TrailError } from '../core/trail.ts';

export async function openStudio(path: string) {
  const running = await discover();
  if (running) return running.url + path;
  const child = spawn(process.execPath, [import.meta.filename, '--studio'], {
    cwd: import.meta.dirname,
    detached: true,
    stdio: 'ignore',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      CODEX_HOME: process.env.CODEX_HOME,
      CLAUDE_CONFIG_DIR: process.env.CLAUDE_CONFIG_DIR,
      TRAIL_HOME: process.env.TRAIL_HOME,
      TRAIL_PORT: process.env.TRAIL_PORT,
    },
  });
  child.unref();
  const started = Date.now();
  while (Date.now() - started < 9000) {
    await wait(150);
    const server = await discover();
    if (server) return server.url + path;
    // A simultaneous launch can lose the port before the winner starts listening.
    if (child.exitCode !== null && Date.now() - started >= 3000) break;
  }
  throw new TrailError('Cannot start Studio. Check the library permissions and TRAIL_PORT.');
}
