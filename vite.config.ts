// Development only. Static previews have no library access or bundled history.
import { workspaceApi } from './src/server/workspace.ts';
import { port, discover, serverInfo } from './src/server/runtime.ts';
import { defineConfig } from 'vite';
const local = { host: '127.0.0.1', port: port(), strictPort: true, cors: false };
export default defineConfig({
  publicDir: false,
  // Vite keeps its process lock in the cache. Independent ports must not share it.
  cacheDir: 'node_modules/.vite-trail-' + local.port,
  server: {
    ...local,
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key,p12,pfx,cer,der}',
        '.npmrc',
        '.yarnrc.yml',
        '**/.git/**',
        '**/.local/**',
        '**/docs/design/**',
        '**/workspace.json',
        '**/server.json',
        '**/write.lock',
        '**/*.tmp',
      ],
    },
  },
  preview: local,
  plugins: [
    {
      name: 'project-trail-local',
      configureServer(server) {
        const listener = server.httpServer;
        let listenerPort = local.port;
        listener?.once('listening', () => {
          const addr = listener.address();
          if (!addr || typeof addr === 'string' || addr.address !== '127.0.0.1') {
            server.config.logger.error('ProjectTrail requires a loopback listener.');
            void server.close();
            return;
          }
          listenerPort = addr.port;
          const current = serverInfo(listenerPort);
          void discover(current)
            .then((active) => {
              if (active && active.port !== listenerPort) {
                server.config.logger.info('ProjectTrail already running at ' + active.url);
                return server.close();
              }
            })
            .catch((error) =>
              server.config.logger.error('ProjectTrail registration failed: ' + error.message),
            );
        });
        server.middlewares.use((req, res, next) => {
          if (req.url?.split('?')[0] === '/api/trail') void workspaceApi(req, res, listenerPort);
          else {
            // A project name may look like a module or contain an encoded slash.
            if (
              /^\/(project|group)\//.test(req.url ?? '') &&
              req.headers.accept?.includes('text/html')
            )
              req.url = '/index.html';
            next();
          }
        });
      },
    },
  ],
});
