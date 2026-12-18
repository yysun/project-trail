import { defineConfig } from 'vite';
import { prototypePath, readSnapshot } from './scripts/snapshot.ts';

const local = { host: '127.0.0.1', port: 43173, strictPort: true, cors: false };
const snapshot = 'virtual:project-trail-snapshot';

export default defineConfig({
  server: local,
  preview: local,
  plugins: [
    {
      name: 'project-trail-snapshot',
      resolveId(id) {
        if (id === snapshot) return '\0' + snapshot;
      },
      load(id) {
        if (id !== '\0' + snapshot) return;
        this.addWatchFile(prototypePath);
        return 'export default ' + JSON.stringify(readSnapshot());
      },
    },
  ],
});
