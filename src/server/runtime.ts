// The saved port is a hint. Only a live loopback response can identify this user's library.
import { createHash } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { home, publish, readPrivate, withWriter } from '../core/store.ts';
import { TrailError } from '../core/trail.ts';

const validPort = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1024 && v <= 65535;
export function port() {
  const value = Number(process.env.TRAIL_PORT ?? 43173);
  if (!validPort(value)) throw new TrailError('Invalid TRAIL_PORT');
  return value;
}
export const origin = (value = port()) => 'http://127.0.0.1:' + value;
const workspaceKey = () => createHash('sha256').update(home()).digest('hex');

export function serverInfo(value: number) {
  return {
    workspace: workspaceKey(),
    pid: process.pid,
    port: value,
    url: origin(value),
    startedAt: new Date(performance.timeOrigin).toISOString(),
  };
}
type ServerInfo = ReturnType<typeof serverInfo>;
function parseInfo(value: unknown): ServerInfo | null {
  if (!value || typeof value !== 'object') return null;
  const { workspace, pid, port, url, startedAt } = value as ServerInfo;
  if (
    !validPort(port) ||
    url !== origin(port) ||
    workspace !== workspaceKey() ||
    !Number.isSafeInteger(pid) ||
    pid <= 0 ||
    typeof startedAt !== 'string' ||
    !Number.isFinite(Date.parse(startedAt))
  )
    return null;
  return { workspace, pid, port, url: origin(port), startedAt };
}
function saved(raw: string | null) {
  try {
    return raw ? parseInfo(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

async function probe(value: number, required: boolean) {
  let response;
  try {
    response = await fetch(origin(value) + '/api/trail?ping', {
      headers: { 'X-Project-Trail': '1' },
      redirect: 'manual',
      signal: AbortSignal.timeout(1200),
    });
  } catch {
    return null;
  }
  const data = response.ok ? parseInfo(await response.json().catch(() => null)) : null;
  if (data?.port === value) return data;
  if (required)
    throw new TrailError(
      'Port belongs to another workspace or server. Choose a different TRAIL_PORT.',
    );
  return null;
}

// Both a listening Vite process and a CLI opener can repair the record. Never hold
// the data lock during a ping. Recheck the old bytes under lock to elect one winner.
export async function discover(listening?: ServerInfo): Promise<ServerInfo | null> {
  const dir = home();
  for (let attempt = 0; attempt < 10; attempt++) {
    const raw = readPrivate(dir, 'server.json');
    const previous = saved(raw);
    const preferred = listening?.port ?? port();
    const existing =
      previous && previous.port !== preferred ? await probe(previous.port, false) : null;
    const server = existing ?? listening ?? (await probe(preferred, true));
    if (!server) return null;
    if (raw === JSON.stringify(server) + '\n') return server;
    try {
      const claimed = withWriter(dir, () => {
        if (readPrivate(dir, 'server.json') !== raw) return false;
        publish(dir, 'server.json', server);
        return true;
      });
      if (claimed) return server;
    } catch (error) {
      if (!(error instanceof TrailError && error.message.startsWith('Workspace busy'))) throw error;
      await wait(50);
    }
  }
  throw new TrailError('Server registration busy. Retry trail open. See README for lock recovery.');
}
