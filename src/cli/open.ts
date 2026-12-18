// Start the existing local Studio on demand. Return a verified link for the host browser.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { discover } from '../server/runtime.ts';
import { TrailError } from '../core/trail.ts';

export async function openStudio(hash: string) {
  const path = '/' + hash;
  const running = await discover();
  if (running) return running.url + path;
  const cwd = fileURLToPath(new URL('../../', import.meta.url));
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
    cwd,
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
    // A simultaneous launch can lose Vite's lock before the winner starts listening.
    if (child.exitCode !== null && Date.now() - started >= 3000) break;
  }
  throw new TrailError(
    'Cannot start Studio. Run npm ci and npm run dev in the ProjectTrail checkout for diagnostics.',
  );
}
