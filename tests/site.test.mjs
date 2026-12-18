import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { brotliCompressSync, constants } from 'node:zlib';
import { parse } from 'parse5';
import { optimize } from 'svgo';
import { atributo, elementos, tieneClase } from '../src/contenido/html.mjs';
import { editarPagina, leerContenido, scriptConTextos } from '../src/contenido/sitio.mjs';
import { presupuestoWeb, tarifaWeb } from '../worker/precios.js';

const url = 'https://waikastudios.com';
const read = file => readFile('dist/' + file, 'utf8');
const listed = html => [...elementos(parse(html))];
const translations = nodes => {
  const block = nodes.find(node => atributo(node, 'id') === 'waika-textos');
  return block ? JSON.parse(block.childNodes[0].value) : {};
};
const pages = {};
const data = await leerContenido();
for (const name of ['index', 'trabajos', 'aplicaciones', 'planes', 'preguntas', 'onboarding', 'cookies', 'terminos', 'privacidad', '404']) {
  const html = await read(name + '.html');
  const nodes = listed(html);
  pages[name] = nodes;
  assert.equal(nodes.filter(n => n.tagName === 'h1').length, 1, name);
  assert(!html.includes('Prueba local.'), name);
  for (const [key, value] of Object.entries(translations(nodes))) {
    assert.deepEqual(value, data.textos[key], name + ' · ' + key);
    assert(value.es && value.en, name + ' · ' + key);
  }
  for (const n of nodes.filter(n => n.tagName === 'script' && atributo(n, 'src'))) {
    assert.match(atributo(n, 'src'), /^\/[a-z-]+\.js\?v=[a-f0-9]+$/, name);
  }
  for (const n of nodes.filter(n => n.tagName === 'a' && atributo(n, 'target') === '_blank')) {
    assert.match(atributo(n, 'rel') || '', /noopener|noreferrer/, name);
  }
}
const ui = await read('site-ui.js');
assert.equal(ui.trim(), (await scriptConTextos(data.textos)).trim());
assert(!ui.includes('"intake.quoteHint"'));
assert(!Object.hasOwn(translations(pages.index), 'intake.question'));
assert.equal(translations(pages.onboarding)['intake.quoteHint'].es, data.textos['intake.quoteHint'].es);
assert(brotliCompressSync(ui, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length < 16 * 1024);
const links = name => pages[name].filter(n => n.tagName === 'a' && atributo(n, 'href')?.startsWith('/onboarding.html'))
  .map(n => new URL(atributo(n, 'href'), url).searchParams);
const routes = ['ai', 'apps', 'social', 'web'];
assert.deepEqual(links('index').filter(q => q.get('desde') === 'servicios').map(q => q.get('servicio')).sort(), routes);
assert.deepEqual(pages.onboarding.filter(n => atributo(n, 'name') === 'service').map(n => atributo(n, 'value')).sort(), routes);
for (const [page, route] of [['trabajos', 'web'], ['aplicaciones', 'apps'], ['planes', 'apps'], ['planes', 'social']]) {
  assert(links(page).some(q => q.get('desde') === page && q.get('servicio') === route), page + ' · ' + route);
}
for (const name of ['name', 'project', 'question', 'email', 'consent']) {
  const nodes = pages.onboarding.filter(n => atributo(n, 'name') === name);
  assert.equal(nodes.length, 1, name);
  assert.equal(atributo(nodes[0], 'required'), '', name);
}
assert.equal(pages.onboarding.filter(n => n.tagName === 'iframe').length, 0);
assert.equal(pages.onboarding.filter(n => atributo(n, 'role') === 'progressbar').length, 1);
assert.equal(pages.index.filter(n => tieneClase(n, 'review-card')).length, 3);
assert.equal(pages.index.filter(n => tieneClase(n, 'tools-marquee-group') && atributo(n, 'aria-hidden') === 'true').length, 1);
assert(!pages.aplicaciones.some(n => tieneClase(n, 'app-visual-pending')));
const gallery = pages.trabajos.filter(n => tieneClase(n, 'work-card'));
const examples = JSON.parse(atributo(pages.onboarding.find(n => atributo(n, 'id') === 'briefing-example'), 'data-examples'));
assert.deepEqual(Object.keys(examples).sort(), data.proyectos.map(p => p.slug).sort());
assert.equal(gallery.length, Object.keys(examples).length);
for (const project of gallery) {
  const action = [...elementos(project)].find(n => tieneClase(n, 'work-reference'));
  const query = new URL(atributo(action, 'href'), url).searchParams;
  assert.equal(atributo(project, 'id'), 'proyecto-' + query.get('ejemplo'));
  assert.equal(query.get('servicio'), 'web');
  assert(Object.hasOwn(examples, query.get('ejemplo')));
}
const slides = pages.index.filter(n => tieneClase(n, 'portfolio-card'));
if (slides.length) {
  assert.equal(links('index').find(q => q.get('desde') === 'cartera').get('ejemplo'), atributo(slides[0], 'data-example'));
  for (const n of slides) assert(Object.hasOwn(examples, atributo(n, 'data-example')));
}
for (const name of ['index', 'preguntas']) {
  const faqLinks = pages[name].filter(n => tieneClase(n, 'faq-siguiente'));
  for (const n of faqLinks) {
    const target = new URL(atributo(n, 'href'), url);
    assert.equal(target.origin, url);
    assert(['/planes', '/onboarding.html'].includes(target.pathname));
    const service = target.searchParams.get('servicio');
    if (service) assert(routes.includes(service));
    assert(n.childNodes[0].childNodes[0].value.trim());
  }
}
const styles = await read('styles.css');
const faqAfterRules = [...styles.matchAll(/([^{}]*(?:faq-list|home-faq-item)[^{}]*:?:after[^{}]*)\{([^}]*)\}/g)];
assert(faqAfterRules.length > 0, 'expected FAQ summary pseudo-element rules in dist/styles.css');
for (const [, selector, body] of faqAfterRules) {
  const contents = [...body.matchAll(/\bcontent\s*:\s*([^;]+)/g)].map(m => m[1].trim());
  for (const value of contents) {
    assert(value === '""' || value === "''", `FAQ selector "${selector.trim()}" must not set a non-empty content glyph (got ${value})`);
  }
}
const openFaqRule = faqAfterRules.find(([, selector]) => selector.includes('[open]'));
assert(openFaqRule, 'expected an open-state FAQ summary pseudo-element rule in dist/styles.css');
assert.match(openFaqRule[2], /\bcontent\s*:\s*(?:""|'')/, 'open-state FAQ summary::after must lock empty content');
const prices = Object.fromEntries(pages.planes.filter(n => atributo(n, 'name') === 'addon')
  .map(n => [atributo(n, 'value'), Number(atributo(n, 'data-price'))]));
assert.deepEqual(prices, tarifaWeb.extras);
for (let count = 1; count <= 10; count++) {
  for (const currency of ['EUR', 'USD']) {
    const addons = Object.keys(prices);
    const amount = (tarifaWeb.base + (count - 1) * tarifaWeb.adicional + Object.values(prices).reduce((a,b) => a+b)) *
      (currency === 'EUR' ? tarifaWeb.eur : 1);
    assert.equal(presupuestoWeb({ pages: count, addons, currency }).amount, Math.round(amount));
  }
}
// User-editable content must remain text even when it contains markup.
const special = 'Sábado </script> <b> & "prueba"';
const fakeCopy = { ...data.textos, 'intake.quoteHint': { es: special, en: special } };
const example = await editarPagina('<main><p data-i18n="intake.quoteHint"></p></main><script src="/site-ui.js"></script>',
  'onboarding.html', { ...data, textos: fakeCopy });
const exampleNodes = listed(example);
assert.equal(exampleNodes.filter(n => n.tagName === 'script').length, 2);
assert(!exampleNodes.some(n => n.tagName === 'b'));
assert.equal(translations(exampleNodes)['intake.quoteHint'].es, special);
// The scoped css-what override must also work inside the dependency which uses it.
const svg = optimize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><style>.brand path {fill:red}</style><g class="brand"><path d="M1 1h8v8H1z"/></g></svg>');
assert.match(svg.data, /<path [^>]*(?:fill="|style="fill:)(?:red|#f00)"/);
console.log('10 pages, bilingual CMS, four service routes, prices, form, script budget and SVG passed');

// Bind a throwaway server exclusively to loopback. Do not copy deployment settings.
const configuredOrigin = 'http://localhost:4321';
const child = spawn(process.execPath, ['server.js'], {
  windowsHide: true,
  env: { SystemRoot: process.env.SystemRoot || '', PATH: process.env.PATH,
    WAIKA_BIND_ADDRESS: '127.0.0.1', PORT: '0', PUBLIC_SITE_ORIGIN: configuredOrigin, FORM_SIGNING_SECRET: randomUUID() },
  stdio: ['ignore', 'pipe', 'inherit']
});
try {
  const [line] = await once(child.stdout, 'data', { signal: AbortSignal.timeout(10000) });
  const match = line.toString().match(/port (\d+)/);
  assert(match, 'Local server not started');
  const base = 'http://127.0.0.1:' + match[1];
  const request = (path, options = {}) => fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(8000), ...options });
  for (const path of ['/', '/site-ui.js', '/styles.css', '/onboarding.html', '/trabajos']) {
    const page = await request(path, { headers: { 'Accept-Encoding': 'identity' } });
    assert.equal(page.status, 200, path);
    assert.match(page.headers.get('Vary'), /Accept-Encoding/i);
    assert.equal(page.headers.get('Content-Encoding'), null);
    const body = await page.text();
    const tag = page.headers.get('ETag');
    assert.match(tag, /^W\/"[^"]+"$/);
    for (const [preference, encoding] of [['gzip, br', 'br'], ['br;q=0, gzip', 'gzip'], ['gzip;q=0, br;q=0', null]]) {
      const encoded = await request(path, { headers: { 'Accept-Encoding': preference } });
      assert.equal(encoded.headers.get('Content-Encoding'), encoding, path);
      assert.equal(encoded.headers.get('ETag'), tag);
      if (encoding) assert(Number(encoded.headers.get('Content-Length')) < Buffer.byteLength(body));
      assert.equal(await encoded.text(), body, 'equivalent representation ' + path);
    }
    const cached = await request(path, { headers: { 'If-None-Match': '"old", ' + tag, 'Accept-Encoding': 'br' } });
    assert.equal(cached.status, 304, path);
    assert.equal(await cached.text(), '');
    assert.equal(cached.headers.get('Content-Length'), null);
    const head = await request(path, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
    assert.equal(head.headers.get('X-Content-Type-Options'), 'nosniff');
  }
  for (const path of ['/onboarding', '/onboarding/', '/onboarding.html']) {
    const form = await request(path);
    assert.match(form.headers.get('Content-Security-Policy'), /frame-src https:\/\/calendar\.google\.com/);
    assert.match(form.headers.get('X-Robots-Tag'), /noindex/);
    await form.body.cancel();
  }
  const route = await request('/keystatic');
  assert.equal(route.status, 302);
  assert.equal(route.headers.get('Location'), '/keystatic/branch/edicion');
  assert.match(route.headers.get('Cache-Control'), /no-store/);
  const panel = await request(route.headers.get('Location'));
  assert.equal(panel.headers.get('Referrer-Policy'), 'no-referrer');
  assert.match(panel.headers.get('Cache-Control'), /private, no-store/);
  assert.match(panel.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
  assert.match(panel.headers.get('Content-Security-Policy'), /api\.keystatic\.cloud/);
  assert.equal(panel.headers.get('ETag'), null);
  assert.match(await panel.text(), /keystatic\/panel\.js\?v=/);
  const denied = await request('/api/form-challenge', { headers: { Origin: base } });
  assert.equal(denied.status, 403);
  assert.match(denied.headers.get('Cache-Control'), /no-store/);
  await denied.body.cancel();
  const challenge = await request('/api/form-challenge', { headers: { Origin: configuredOrigin } });
  assert.equal(challenge.status, 200);
  assert.match(challenge.headers.get('Cache-Control'), /no-store/);
  assert.equal(challenge.headers.get('ETag'), null);
  assert.equal(challenge.headers.get('Content-Encoding'), null);
  assert((await challenge.json()).token);
  const absent = await request('/no-existe-waika', { headers: { Accept: 'text/html' } });
  assert.equal(absent.status, 404);
  assert.match(absent.headers.get('X-Robots-Tag'), /noindex/);
  await absent.body.cancel();
  console.log('Local Node server, Brotli, gzip, cache validation, private admin and form headers passed');
} finally {
  child.kill();
}
