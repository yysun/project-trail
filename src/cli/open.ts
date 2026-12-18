// Start the existing local Studio on demand. Return a verified link for the host browser.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { origin, workspaceKey } from '../server/workspace.ts';
import { TrailError } from '../core/trail.ts';

async function ready() {
  let response;
  try {
    response = await fetch(origin() + '/api/trail?ping', {
      headers: { 'X-Project-Trail': '1' },
      redirect: 'manual',
      signal: AbortSignal.timeout(1200),
    });
  } catch {
    return false;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.workspace !== workspaceKey())
    throw new TrailError(
      'Port belongs to another workspace or server. Choose a different TRAIL_PORT.',
    );
  return true;
}
export async function openStudio(id: string) {
  const url = origin() + '/#trail' + (id ? '/' + id : '');
  if (await ready()) return url;
  const cwd = fileURLToPath(new URL('../../', import.meta.url));
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
    cwd,
    detached: true,
    stdio: 'ignore',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      TRAIL_HOME: process.env.TRAIL_HOME,
      TRAIL_PORT: process.env.TRAIL_PORT,
    },
  });
  child.unref();
  for (let n = 0; n < 60; n++) {
    await wait(150);
    if (await ready()) return url;
    if (child.exitCode !== null) break;
  }
  throw new TrailError(
    'Cannot start Studio. Run npm ci and npm run dev in the ProjectTrail checkout for diagnostics.',
  );
}
