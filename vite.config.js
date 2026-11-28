import { defineConfig } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('./manifest.json', import.meta.url), 'utf8'));

/**
 * In the GitHub Actions build, the installed app (PWA) must open the exact address of the game,
 * for example /space-lab/. We write it in the manifest of the build, using the name of the repository.
 */
function pwaAddress() {
  return {
    name: 'pwa-address',
    apply: 'build',
    closeBundle() {
      const repo = (process.env.GITHUB_REPOSITORY || '').split('/')[1];
      if (!repo) return; // local build: the relative addresses of manifest.json are fine
      const file = 'dist/manifest.json';
      const data = JSON.parse(readFileSync(file, 'utf8'));
      data.start_url = `/${repo}/`;
      data.scope = `/${repo}/`;
      writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
    },
  };
}

export default defineConfig({
  plugins: [pwaAddress()],
  base: './',
  build: {
    rollupOptions: {
      // Three.js in its own file: it does not change between our versions, so the browser keeps it in cache
      output: { manualChunks: { three: ['three'] } },
    },
    chunkSizeWarningLimit: 800,
  },
  define: { __APP_VERSION__: JSON.stringify(manifest.version) },
});
