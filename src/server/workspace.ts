// Bind Studio to a single workspace. Never expose registration, history reads or analysis over HTTP.
import { createHash } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { home, readState, update } from '../core/store.ts';
import { byId, change, record, TrailError } from '../core/trail.ts';

export function port() {
  const value = Number(process.env.TRAIL_PORT ?? 43173);
  if (!Number.isInteger(value) || value < 1024 || value > 65535)
    throw new TrailError('Invalid TRAIL_PORT');
  return value;
}
export const origin = () => 'http://127.0.0.1:' + port();
export const workspaceKey = () => createHash('sha256').update(home()).digest('hex');
export async function workspaceApi(req: IncomingMessage, res: ServerResponse) {
  const send = (status: number, body: unknown) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(JSON.stringify(body));
  };
  const expected = origin();
  if (
    req.headers.host !== '127.0.0.1:' + port() ||
    req.headers['x-project-trail'] !== '1' ||
    (req.headers.origin !== undefined && req.headers.origin !== expected) ||
    (req.method === 'POST' && req.headers.origin !== expected)
  )
    return send(403, { error: 'Local requests only' });
  try {
    const url = new URL(req.url!, expected);
    if (req.method === 'GET') {
      if (url.searchParams.has('ping')) return send(200, { workspace: workspaceKey() });
      const s = readState();
      if (url.searchParams.get('revision') === String(s.revision))
        return send(200, { revision: s.revision });
      const target = url.searchParams.get('intention');
      const item = target ? byId(s.intentions, target) : null;
      const sources = item
        ? byId(s.projects, item.project).sources.filter((src) => item.ids.includes(src.id))
        : [];
      return send(200, {
        revision: s.revision,
        projects: s.projects.map(({ id, name }) => ({ id, name })),
        groups: s.groups,
        intentions: s.intentions,
        sources,
      });
    }
    if (req.method !== 'POST') return send(405, { error: 'Unsupported method' });
    if (req.headers['content-type'] !== 'application/json')
      return send(415, { error: 'JSON required' });
    let body = '';
    req.setEncoding('utf8');
    for await (const part of req) {
      body += part;
      if (body.length > 65536) return send(413, { error: 'Request too large' });
    }
    const data = record(JSON.parse(body));
    if (!Number.isSafeInteger(data.revision)) return send(400, { error: 'Revision required' });
    return send(
      200,
      update(Number(data.revision), (s) => change(s, data.operation)),
    );
  } catch (err) {
    const reason =
      err instanceof TrailError ? err.message : 'Invalid request or unavailable workspace';
    send(reason.startsWith('Workspace changed') ? 409 : 400, { error: reason });
  }
}
