// Studio never accepts arbitrary paths, chat reads or analysis. Only explicit group saves
// can register a project from a fresh discovery result.
import { overview } from './overview.ts';
import { linkHistory, unlinkHistory } from './history-links.ts';
import {
  discoverProjects,
  historicalView,
  projectCards,
  selectedMembers,
  withActivity,
} from './discovery.ts';
import { origin, port, serverInfo } from './runtime.ts';
export { origin } from './runtime.ts';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readState, update } from '../core/store.ts';
import { byId, change, record, sourcesFor, TrailError } from '../core/trail.ts';

// Cache the local metadata scan across the two-second workspace polls.
let scan: ReturnType<typeof discoverProjects> | undefined;
let until = 0;
function inventory(force = false) {
  if (force || !scan || Date.now() >= until) {
    const first = !scan;
    const folders = discoverProjects();
    scan = folders.then((data) => withActivity(data));
    // The initial request may finish before the background scan.
    void scan.catch(() => {
      until = 0;
    });
    until = Date.now() + 30000;
    // Paint the first inventory immediately. The next poll picks up the completed counts.
    if (first || force) return folders;
  }
  return scan;
}

export async function workspaceApi(
  req: IncomingMessage,
  res: ServerResponse,
  listenerPort = port(),
) {
  const send = (status: number, body: unknown) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(JSON.stringify(body));
  };
  const expected = origin(listenerPort);
  if (
    req.headers.host !== '127.0.0.1:' + listenerPort ||
    req.headers['x-project-trail'] !== '1' ||
    (req.headers.origin !== undefined && req.headers.origin !== expected) ||
    (req.method === 'POST' && req.headers.origin !== expected)
  )
    return send(403, { error: 'Local requests only' });
  try {
    const url = new URL(req.url!, expected);
    if (req.method === 'GET') {
      if (url.searchParams.has('ping')) return send(200, serverInfo(listenerPort));
      const discovery = url.searchParams.has('discover') ? await inventory() : undefined;
      const s = readState();
      if (
        url.searchParams.get('revision') === String(s.revision) &&
        (!discovery || discovery.token === url.searchParams.get('discover'))
      )
        return send(200, { revision: s.revision });
      const scope = url.searchParams.get('scope');
      const target = url.searchParams.get('intention');
      const item = target ? byId(s.intentions, target) : null;
      const sources = item ? sourcesFor(s, item) : [];
      return send(200, {
        revision: s.revision,
        projects: projectCards(s, discovery),
        ...(discovery
          ? {
              discovery: {
                ...historicalView(s, discovery),
                workspace: serverInfo(listenerPort).workspace,
                token: discovery.token,
                ...discovery.coverage,
              },
            }
          : {}),
        overview:
          scope && !discovery && !item
            ? overview(s, scope, url.searchParams.has('prompts'))
            : undefined,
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
    const op = record(data.operation);
    if (op.type === 'link-history') {
      const fresh = await withActivity(await discoverProjects());
      const result = update(Number(data.revision), (s) => linkHistory(s, fresh, [op]));
      scan = Promise.resolve(fresh);
      return send(200, result);
    }
    if (op.type === 'unlink-history')
      return send(
        200,
        update(Number(data.revision), (s) => unlinkHistory(s, op.from)),
      );
    const members = op.type === 'group' && Array.isArray(op.members) ? op.members : [];
    const selected = members.some((id) => typeof id === 'string' && id.startsWith('found-'));
    const fresh = selected ? await inventory(true) : undefined;
    return send(
      200,
      update(Number(data.revision), (s) =>
        change(s, fresh ? { ...op, members: selectedMembers(s, members, fresh) } : op),
      ),
    );
  } catch (err) {
    const reason =
      err instanceof TrailError ? err.message : 'Invalid request or unavailable workspace';
    send(reason.startsWith('Workspace changed') ? 409 : 400, { error: reason });
  }
}
