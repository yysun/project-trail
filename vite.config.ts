// Development only. Static builds keep the original examples and omit local workspace access.
import { workspaceApi } from './src/server/workspace.ts';
import { port, discover, serverInfo } from './src/server/runtime.ts';
import { defineConfig } from 'vite';
import { prototypePath, readSnapshot } from './scripts/snapshot.ts';
import { draftPath, readDraft } from './scripts/local-draft.ts';

const local = { host: '127.0.0.1', port: port(), strictPort: true, cors: false };
const snapshot = 'virtual:project-trail-snapshot';
const draft = 'virtual:peekpal-draft';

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
          else next();
        });
      },
    },
    {
      name: 'project-trail-snapshot',
      resolveId(id) {
        if (id === snapshot || id === draft) return '\0' + id;
      },
      load(id) {
        if (id === '\0' + draft) {
          if (this.environment.config.command !== 'serve') return 'export default null';
          this.addWatchFile(draftPath);
          return 'export default ' + JSON.stringify(readDraft());
        }
        if (id !== '\0' + snapshot) return;
        this.addWatchFile(prototypePath);
        return 'export default ' + JSON.stringify(readSnapshot());
      },
    },
  ],
});
