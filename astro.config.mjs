import './scripts/preparar-satoshi.mjs';
import { createHash } from 'node:crypto';
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import sirv from 'sirv';
import { transform } from 'lightningcss';
import { generarEstilosWeb } from './src/styles/estilos-web.mjs';
import { compilarEditor } from './scripts/compilar-editor.mjs';
import { editarPagina, leerContenido, leerTextos, scriptConTextos } from './src/contenido/sitio.mjs';

// Only the local editor gets the filesystem-backed CMS routes.
const localEditor = process.env.NODE_ENV !== 'production';
const legacyRoot = fileURLToPath(new URL('./dist', import.meta.url));
const templates = fileURLToPath(new URL('./src/plantillas', import.meta.url));
const generated = new Set(['_astro', 'keystatic', 'site-ui.js', 'styles.css']);
const themeFile = new URL('./src/config/estilos-web.json', import.meta.url);
const pages = new Set(['index', 'trabajos', 'aplicaciones', 'planes', 'onboarding', 'preguntas', 'cookies', 'privacidad', 'terminos', '404']);
const versionDe = source => createHash('sha256').update(source).digest('hex').slice(0, 12);

async function publicStyles() {
  const [base, interactions, showcase, responsive, settings] = await Promise.all([
    readFile(join(templates, 'styles.css'), 'utf8'),
    readFile(join(templates, '../styles/interaccion.css'), 'utf8'),
    readFile(join(templates, '../styles/escaparate.css'), 'utf8'),
    readFile(join(templates, '../styles/responsive.css'), 'utf8'),
    readFile(themeFile, 'utf8'),
  ]);
  return [base, interactions, showcase, responsive, generarEstilosWeb(JSON.parse(settings))].map(part => part.trimEnd()).join('\n') + '\n';
}

const existingSite = {
  name: 'waika-existing-site',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await cp(legacyRoot, fileURLToPath(dir), {
        recursive: true,
        force: false,
        filter: source => {
          const name = source.slice(legacyRoot.length + 1);
          return !generated.has(name) && !name.endsWith('.html');
        },
      });
      await cp(templates, fileURLToPath(dir), { recursive: true });
      await compilarEditor(fileURLToPath(dir));
      const [sourceCss, content] = await Promise.all([publicStyles(), leerContenido()]);
      const css = transform({ filename: 'styles.css', code: Buffer.from(sourceCss), minify: true }).code.toString();
      const script = await scriptConTextos(content.textos);
      await Promise.all([writeFile(new URL('styles.css', dir), css), writeFile(new URL('site-ui.js', dir), script)]);
      // The public server caches these assets. A new URL picks up an edit on the next visit.
      const versionCss = versionDe(css);
      const versionScript = versionDe(script);
      const versionApp = versionDe(await readFile(new URL('app.js', dir)));
      const versionForm = versionDe(await readFile(new URL('onboarding.js', dir)));
      const versionQuote = versionDe(await readFile(new URL('quote.js', dir)));
      const htmlFiles = (await readdir(dir)).filter(name => name.endsWith('.html'));
      await Promise.all(htmlFiles.map(async name => {
        const page = new URL(name, dir);
        const html = await editarPagina(await readFile(page, 'utf8'), name, content);
        await writeFile(page, html.replaceAll('src="/onboarding.js"', `src="/onboarding.js?v=${versionForm}"`)
          .replaceAll('src="/quote.js"', `src="/quote.js?v=${versionQuote}"`)
          .replaceAll('src="/app.js"', `src="/app.js?v=${versionApp}"`)
          .replaceAll('href="/styles.css"', `href="/styles.css?v=${versionCss}"`)
          .replaceAll('src="/site-ui.js"', `src="/site-ui.js?v=${versionScript}"`));
      }));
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
        server.middlewares.use(async (request, response, next) => {
          const url = new URL(request.url || '/', 'http://localhost');
          if (url.pathname.replace(/\/$/, '') === '/keystatic/singleton/aplicaciones') {
            response.writeHead(302, { Location: '/keystatic/collection/fichasAplicaciones' + url.search });
            response.end();
            return;
          }
          if (url.pathname === '/trabajos.html') {
            response.writeHead(302, { Location: '/trabajos' + url.search });
            response.end();
            return;
          }
          const slug = url.pathname.replace(/^\/|\/$/g, '').replace(/\.html$/, '') || 'index';
          const legacyPage = pages.has(slug) && slug !== 'trabajos';
          if ((legacyPage || url.pathname === '/styles.css' || url.pathname === '/site-ui.js') &&
              (request.method === 'GET' || request.method === 'HEAD')) {
            try {
              let type, body;
              if (legacyPage) {
                const file = slug + '.html';
                const datos = await leerContenido();
                // Compare both designs locally without modifying the saved Keystatic choice.
                const muestra = url.searchParams.get('portada');
                if (slug === 'index' && ['texto','proyectos'].includes(muestra)) {
                  datos.distribucion = { ...datos.distribucion, estiloCabecera: muestra };
                }
                body = await editarPagina(await readFile(join(templates, file), 'utf8'), file, datos);
                type = 'text/html';
              } else if (url.pathname === '/site-ui.js') {
                body = await scriptConTextos((await leerTextos()).textos);
                type = 'text/javascript';
              } else {
                body = await publicStyles();
                type = 'text/css';
              }
              response.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' });
              response.end(request.method === 'HEAD' ? undefined : body);
            } catch (error) {
              next(error);
            }
            return;
          }
          // El panel compilado de dist nunca debe sustituir a Keystatic local en Astro.
          if (/^\/(?:api\/)?keystatic(?:\/|$)/.test(url.pathname)) return next();
          if (url.pathname === '/trabajos' || url.pathname === '/trabajos/') return next();
          serveExisting(request, response, next);
        });
      },
    }],
  },
});
