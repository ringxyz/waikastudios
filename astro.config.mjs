import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import sirv from 'sirv';

// Only the local editor gets the filesystem-backed CMS routes.
const localEditor = process.env.NODE_ENV !== 'production';
const legacyRoot = fileURLToPath(new URL('./dist', import.meta.url));
const legacyPortfolio = join(legacyRoot, 'trabajos.html');

const existingSite = {
  name: 'waika-existing-site',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await cp(legacyRoot, fileURLToPath(dir), {
        recursive: true,
        force: false,
        filter: (source) => source !== legacyPortfolio,
      });
    },
  },
};

export default defineConfig({
  outDir: './.trabajos-local',
  build: { format: 'file' },
  server: { host: '127.0.0.1', port: 4321 },
  devToolbar: { enabled: false },
  integrations: localEditor ? [existingSite, react(), keystatic()] : [existingSite],
  vite: {
    server: { watch: { ignored: ['**/.trabajos-local/**', '**/.publicacion-local/**'] } },
    plugins: [{
      name: 'waika-local-pages',
      configureServer(server) {
        // Resolve assets on each request so photos uploaded while editing are available immediately.
        const serveExisting = sirv(legacyRoot, { dev: true, extensions: ['html'], dotfiles: false });
        server.middlewares.use((request, response, next) => {
          const url = new URL(request.url || '/', 'http://localhost');
          if (url.pathname === '/trabajos.html') {
            response.writeHead(302, { Location: '/trabajos' + url.search });
            response.end();
            return;
          }
          if (url.pathname === '/trabajos' || url.pathname === '/trabajos/') return next();
          serveExisting(request, response, next);
        });
      },
    }],
  },
});
