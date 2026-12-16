import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'parse5';
import { atributo, elementos, tieneClase } from '../src/contenido/html.mjs';
import { MAX_INLINE_SVG_BYTES, aplicarLogos, leerLogos } from '../src/contenido/logos.mjs';

const DATA_SVG_PREFIX = 'data:image/svg+xml;charset=utf-8,';

// 1. Real repository configuration: all 14 small SVGs inline, PNG stays external.
const repoLogos = await leerLogos(process.cwd());
assert.match(repoLogos.urls.get(repoLogos.fondoClaro), /^\/media\/logos\/fondoClaro\.png\?v=[a-f0-9]{12}$/);
assert.equal(repoLogos.pagos.length, 5);
assert.equal(repoLogos.tecnologias.length, 9);
for (const item of [...repoLogos.pagos, ...repoLogos.tecnologias]) {
  const url = repoLogos.urls.get(item.imagen);
  assert(url.startsWith(DATA_SVG_PREFIX), `${item.nombre} should inline as SVG data URI`);
  const decoded = decodeURIComponent(url.slice(DATA_SVG_PREFIX.length));
  assert(decoded.startsWith('<svg') && decoded.endsWith('</svg>'), `${item.nombre} should decode to SVG markup`);
}

// 2. Temporary fixture: small SVG inlines, oversized SVG and non-SVG stay external.
const fixture = await mkdtemp(join(tmpdir(), 'waika-logos-'));
try {
  await mkdir(join(fixture, 'src/config'), { recursive: true });
  await mkdir(join(fixture, 'dist/media/logos'), { recursive: true });

  const smallSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24"/></svg>';
  const oversizedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><!-- ${'x'.repeat(MAX_INLINE_SVG_BYTES + 1)} --></svg>`;
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  await writeFile(join(fixture, 'dist/media/logos/brand.png'), pngBytes);
  await writeFile(join(fixture, 'dist/media/logos/small.svg'), smallSvg, 'utf8');
  await writeFile(join(fixture, 'dist/media/logos/large.svg'), oversizedSvg, 'utf8');
  await writeFile(join(fixture, 'dist/media/logos/raster.png'), pngBytes);
  await writeFile(join(fixture, 'src/config/logos-web.json'), JSON.stringify({
    fondoClaro: '/media/logos/brand.png',
    pagos: [
      { nombre: 'SmallPay', imagen: '/media/logos/small.svg', soloImagen: true },
      { nombre: 'LargePay', imagen: '/media/logos/large.svg', soloImagen: false },
    ],
    tecnologias: [
      { nombre: 'SmallTool', imagen: '/media/logos/small.svg', soloImagen: false },
      { nombre: 'RasterTool', imagen: '/media/logos/raster.png', soloImagen: true },
    ],
  }));

  const datos = await leerLogos(fixture);
  const smallUrl = datos.urls.get('/media/logos/small.svg');
  const largeUrl = datos.urls.get('/media/logos/large.svg');
  const rasterUrl = datos.urls.get('/media/logos/raster.png');
  const brandUrl = datos.urls.get('/media/logos/brand.png');

  assert.equal(smallUrl, DATA_SVG_PREFIX + encodeURIComponent(smallSvg));
  assert.match(largeUrl, /^\/media\/logos\/large\.svg\?v=[a-f0-9]{12}$/);
  assert.match(rasterUrl, /^\/media\/logos\/raster\.png\?v=[a-f0-9]{12}$/);
  assert.match(brandUrl, /^\/media\/logos\/brand\.png\?v=[a-f0-9]{12}$/);

  const doc = parse(`<!doctype html><html><body>
    <header><img src="/waika-logo-horizontal.png" alt="Waika"></header>
    <main><div class="portfolio-showcase"></div></main>
    <footer><div class="footer-links"></div></footer>
  </body></html>`);

  aplicarLogos(doc, datos, {
    'footer.paymentMethods': { es: 'Métodos de pago' },
    'tools.eyebrow': { es: 'Herramientas que usamos' },
  });

  const nodes = [...elementos(doc)];
  const body = nodes.find(el => el.tagName === 'body');
  assert.equal(atributo(body, 'data-logos-cms'), '');

  const headerLogo = nodes.find(el => el.tagName === 'img' && atributo(el, 'alt') === 'Waika');
  assert.equal(atributo(headerLogo, 'src'), brandUrl);

  const paymentItems = nodes.filter(el => el.tagName === 'li' && tieneClase(el, 'payment-mark'));
  assert.equal(paymentItems.length, 2);

  // Small SVG payment logo: data URI, no loading="lazy", alt="", width="112", height="32", .sr-only label.
  const [smallPayLi, largePayLi] = paymentItems;
  const smallPayImg = [...elementos(smallPayLi)].find(el => el.tagName === 'img');
  const smallPaySpan = [...elementos(smallPayLi)].find(el => el.tagName === 'span');
  assert.equal(atributo(smallPayImg, 'src'), smallUrl);
  assert.equal(atributo(smallPayImg, 'alt'), '');
  assert.equal(atributo(smallPayImg, 'loading'), undefined);
  assert.equal(atributo(smallPayImg, 'decoding'), 'async');
  assert.equal(atributo(smallPayImg, 'width'), '112');
  assert.equal(atributo(smallPayImg, 'height'), '32');
  assert(tieneClase(smallPayImg, 'payment-mark-logo'));
  assert(tieneClase(smallPaySpan, 'sr-only'));
  assert.equal(smallPaySpan.childNodes[0].value, 'SmallPay');

  // Oversized SVG payment logo: external versioned URL, retains loading="lazy", visible label.
  const largePayImg = [...elementos(largePayLi)].find(el => el.tagName === 'img');
  const largePaySpan = [...elementos(largePayLi)].find(el => el.tagName === 'span');
  assert.equal(atributo(largePayImg, 'src'), largeUrl);
  assert.equal(atributo(largePayImg, 'alt'), '');
  assert.equal(atributo(largePayImg, 'loading'), 'lazy');
  assert(tieneClase(largePaySpan, 'payment-mark-name'));
  assert.equal(largePaySpan.childNodes[0].value, 'LargePay');

  // Technology marquee: 2 groups (1 visible + 1 aria-hidden copy), 2 items each.
  const toolItems = nodes.filter(el => el.tagName === 'li' && tieneClase(el, 'tool-logo-item'));
  assert.equal(toolItems.length, 4);

  const smallToolImg = [...elementos(toolItems[0])].find(el => el.tagName === 'img');
  const smallToolSpan = [...elementos(toolItems[0])].find(el => el.tagName === 'span');
  assert.equal(atributo(smallToolImg, 'src'), smallUrl);
  assert.equal(atributo(smallToolImg, 'alt'), '');
  assert.equal(atributo(smallToolImg, 'loading'), undefined);
  assert.equal(atributo(smallToolImg, 'width'), '32');
  assert.equal(atributo(smallToolImg, 'height'), '32');
  assert(tieneClase(smallToolImg, 'tool-logo'));
  assert(tieneClase(smallToolSpan, 'tool-logo-name'));

  const rasterToolImg = [...elementos(toolItems[1])].find(el => el.tagName === 'img');
  const rasterToolSpan = [...elementos(toolItems[1])].find(el => el.tagName === 'span');
  assert.equal(atributo(rasterToolImg, 'src'), rasterUrl);
  assert.equal(atributo(rasterToolImg, 'alt'), '');
  assert.equal(atributo(rasterToolImg, 'loading'), 'lazy');
  assert(tieneClase(rasterToolSpan, 'sr-only'));
} finally {
  await rm(fixture, { recursive: true, force: true });
}

// 3. Built HTML pages have zero external /media/logos/*.svg references and inline data URIs.
for (const page of ['index.html', 'planes.html', 'preguntas.html']) {
  const html = await readFile(join(process.cwd(), 'dist', page), 'utf8');
  assert(!/\/media\/logos\/[^"']+\.svg/.test(html), `${page} should not reference external /media/logos/*.svg files`);
  const nodes = [...elementos(parse(html))];
  const logoImgs = nodes.filter(el => el.tagName === 'img' && (tieneClase(el, 'payment-mark-logo') || tieneClase(el, 'tool-logo')));
  assert(logoImgs.length >= 5, `${page} should render payment/tool logo images`);
  for (const img of logoImgs) {
    assert(atributo(img, 'src')?.startsWith(DATA_SVG_PREFIX), `${page} logo img should use data:image/svg+xml`);
    assert.equal(atributo(img, 'alt'), '', `${page} logo img should keep alt=""`);
    assert.equal(atributo(img, 'loading'), undefined, `${page} inlined data URI img should omit loading="lazy"`);
  }
}

console.log('SVG logo data URI inlining, fallback thresholds, semantics and built HTML checks passed');
