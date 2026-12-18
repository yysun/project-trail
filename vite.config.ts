// Development only. Static builds keep the original examples and omit local workspace access.
import { port, workspaceApi } from './src/server/workspace.ts';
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
        server.middlewares.use((req, res, next) => {
          if (req.url?.split('?')[0] === '/api/trail') void workspaceApi(req, res);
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
