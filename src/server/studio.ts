// The installed skill serves only its compiled UI and the existing loopback API.
// Never resolve a request against the skill folder or the caller's checkout.
import { once } from 'node:events';
import { createServer } from 'node:http';
import { discover, port, serverInfo } from './runtime.ts';
import { workspaceApi } from './workspace.ts';

const board =
  /^\/(?:projects|intentions|[pgi]-[a-f0-9-]+|(?:project|group)\/[^/]+(?:\/[pg]-[a-f0-9-]+)?)?\/?$/;

export async function serveStudio(files: Record<string, string>) {
  const listener = port();
  const server = createServer((req, res) => {
    if (req.headers.host !== '127.0.0.1:' + listener) return void res.writeHead(403).end();
    const path = req.url!.split('?')[0];
    if (path === '/api/trail') return void workspaceApi(req, res, listener);
    const key = board.test(path) ? '/index.html' : path;
    if (req.method !== 'GET' || !Object.hasOwn(files, key)) return void res.writeHead(404).end();
    res.writeHead(200, {
      'Content-Type':
        (key.endsWith('.js')
          ? 'text/javascript'
          : key.endsWith('.css')
            ? 'text/css'
            : 'text/html') + '; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy':
        "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    });
    res.end(files[key]);
  });
  server.listen(listener, '127.0.0.1');
  await once(server, 'listening');
  try {
    const active = await discover(serverInfo(listener));
    if (active?.port !== listener) server.close();
  } catch (error) {
    server.close();
    throw error;
  }
}
