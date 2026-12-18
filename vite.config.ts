import { defineConfig } from 'vite';
import { prototypePath, readSnapshot } from './scripts/snapshot.ts';
import { draftPath, readDraft } from './scripts/local-draft.ts';

const local = { host: '127.0.0.1', port: 43173, strictPort: true, cors: false };
const snapshot = 'virtual:project-trail-snapshot';
const draft = 'virtual:peekpal-draft';

export default defineConfig({
  server: local,
  preview: local,
  plugins: [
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
