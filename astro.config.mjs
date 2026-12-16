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
const stylesDir = fileURLToPath(new URL('./src/styles', import.meta.url));
const generated = new Set(['_astro', 'keystatic', 'site-ui.js']);
const isGeneratedStyle = name => /^styles(?:-[a-z-]+)?\.css$/.test(name);
const themeFile = new URL('./src/config/estilos-web.json', import.meta.url);
const pages = new Set(['index', 'trabajos', 'aplicaciones', 'planes', 'onboarding', 'preguntas', 'cookies', 'privacidad', 'terminos', '404']);
const versionDe = source => createHash('sha256').update(source).digest('hex').slice(0, 12);

const routeBundles = {
  'styles-home.css': [join(stylesDir, 'home.css'), join(stylesDir, 'escaparate.css')],
  'styles-portada-proyectos.css': [join(stylesDir, 'portada-proyectos.css')],
  'styles-onboarding.css': [join(stylesDir, 'onboarding.css')],
  'styles-planes.css': [join(stylesDir, 'planes.css')],
  'styles-aplicaciones.css': [join(stylesDir, 'aplicaciones.css')],
  'styles-legal.css': [join(stylesDir, 'legal.css')],
};

const pageStyles = {
  'index.html': ['styles-home.css'],
  'onboarding.html': ['styles-onboarding.css'],
  'planes.html': ['styles-planes.css'],
  'aplicaciones.html': ['styles-aplicaciones.css'],
  'privacidad.html': ['styles-legal.css'],
  'cookies.html': ['styles-legal.css'],
  'terminos.html': ['styles-legal.css'],
};

function extraStylesFor(pageName, distribucion) {
  const extras = [...(pageStyles[pageName] || [])];
  if (pageName === 'index.html' && distribucion?.estiloCabecera === 'proyectos') {
    extras.push('styles-portada-proyectos.css');
  }
  return extras;
}

function minifyCss(filename, source) {
  return transform({ filename, code: Buffer.from(source), minify: true }).code.toString();
}

function linkStyles(html, extras, versions) {
  const href = name => versions ? `/${name}?v=${versions[name]}` : `/${name}`;
  const tags = ['styles.css', ...extras].map(name => `<link rel="stylesheet" href="${href(name)}">`).join('');
  return html.replace(/<link\s+rel="stylesheet"\s+href="\/styles\.css"\s*\/?>/, tags);
}

async function publicStyles(bundle = 'styles.css') {
  if (bundle !== 'styles.css') {
    const files = routeBundles[bundle];
    if (!files) throw new Error(`Unknown stylesheet bundle: ${bundle}`);
    const parts = await Promise.all(files.map(file => readFile(file, 'utf8')));
    return parts.map(part => part.trimEnd()).join('\n') + '\n';
  }
  const [base, interactions, settings] = await Promise.all([
    readFile(join(templates, 'styles.css'), 'utf8'),
    readFile(join(stylesDir, 'interaccion.css'), 'utf8'),
    readFile(themeFile, 'utf8'),
  ]);
  return [base, interactions, generarEstilosWeb(JSON.parse(settings))].map(part => part.trimEnd()).join('\n') + '\n';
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
          return !generated.has(name) && !isGeneratedStyle(name) && !name.endsWith('.html');
        },
      });
      await cp(templates, fileURLToPath(dir), { recursive: true });
      await compilarEditor(fileURLToPath(dir));
      const bundleNames = ['styles.css', ...Object.keys(routeBundles)];
      const [content, ...rawBundles] = await Promise.all([
        leerContenido(),
        ...bundleNames.map(name => publicStyles(name)),
      ]);
      const styleVersions = {};
      const writeJobs = bundleNames.map((name, i) => {
        const minified = minifyCss(name, rawBundles[i]);
        styleVersions[name] = versionDe(minified);
        return writeFile(new URL(name, dir), minified);
      });
      const script = await scriptConTextos(content.textos);
      await Promise.all([...writeJobs, writeFile(new URL('site-ui.js', dir), script)]);
      // The public server caches these assets. A new URL picks up an edit on the next visit.
      const versionScript = versionDe(script);
      const versionApp = versionDe(await readFile(new URL('app.js', dir)));
      const versionForm = versionDe(await readFile(new URL('onboarding.js', dir)));
      const versionQuote = versionDe(await readFile(new URL('quote.js', dir)));
      const htmlFiles = (await readdir(dir)).filter(name => name.endsWith('.html'));
      await Promise.all(htmlFiles.map(async name => {
        const page = new URL(name, dir);
        const html = await editarPagina(await readFile(page, 'utf8'), name, content);
        const withStyles = linkStyles(html, extraStylesFor(name, content.distribucion), styleVersions);
        await writeFile(page, withStyles.replaceAll('src="/onboarding.js"', `src="/onboarding.js?v=${versionForm}"`)
          .replaceAll('src="/quote.js"', `src="/quote.js?v=${versionQuote}"`)
          .replaceAll('src="/app.js"', `src="/app.js?v=${versionApp}"`)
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
          const styleFile = url.pathname.startsWith('/') ? url.pathname.slice(1) : '';
          const styleRequest = styleFile === 'styles.css' || Object.hasOwn(routeBundles, styleFile);
          if ((legacyPage || styleRequest || url.pathname === '/site-ui.js') &&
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
                const rendered = await editarPagina(await readFile(join(templates, file), 'utf8'), file, datos);
                body = linkStyles(rendered, extraStylesFor(file, datos.distribucion));
                type = 'text/html';
              } else if (url.pathname === '/site-ui.js') {
                body = await scriptConTextos((await leerTextos()).textos);
                type = 'text/javascript';
              } else {
                body = await publicStyles(styleFile);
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
