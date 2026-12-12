import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom } from 'parse5';
import { asignar, atributo, elemento, elementos, tieneClase } from './html.mjs';

export async function leerLogos(raiz) {
  const logos = JSON.parse(await readFile(join(raiz, 'src/config/logos-web.json'), 'utf8'));
  const archivos = new Set([logos.fondoClaro, logos.fondoOscuro, ...logos.pagos.map(x => x.imagen), ...logos.tecnologias.map(x => x.imagen)].filter(Boolean));
  const urls = new Map(await Promise.all([...archivos].map(async ruta => {
    if (!ruta.startsWith('/media/logos/') || ruta.includes('..') || ruta.includes('\\')) throw new Error('Ruta de logo inválida: ' + ruta);
    const bytes = await readFile(join(raiz, 'dist', ruta));
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    return [ruta, ruta + '?v=' + version];
  })));
  return { ...logos, urls };
}

function marca(dato, pagos, urls) {
  const imagen = elemento('img', {
    src: urls.get(dato.imagen), alt: '', loading: 'lazy', decoding: 'async',
    width: pagos ? '112' : '32', height: '32', class: pagos ? 'payment-mark-logo' : 'tool-logo',
  });
  const nombre = elemento('span', { class: dato.soloImagen ? 'sr-only' : pagos ? 'payment-mark-name' : 'tool-logo-name' }, dato.nombre);
  const clase = pagos ? 'payment-mark payment-mark--' + dato.nombre.toLowerCase().replace(/[^a-z0-9-]/g, '') : 'tool-logo-item';
  return elemento('li', { class: clase }, imagen, nombre);
}

export function aplicarLogos(doc, datos, textos) {
  const nodos = [...elementos(doc)];
  const body = nodos.find(el => el.tagName === 'body');
  asignar(body, 'data-logos-cms', '');
  for (const nodo of nodos) {
    if (nodo.tagName !== 'img' || atributo(nodo, 'src') !== '/waika-logo-horizontal.png') continue;
    const pie = nodo.parentNode.tagName === 'footer' || tieneClase(nodo.parentNode, 'footer-brand');
    const ruta = pie && datos.fondoOscuro ? datos.fondoOscuro : datos.fondoClaro;
    asignar(nodo, 'src', datos.urls.get(ruta));
    if (pie && datos.fondoOscuro) asignar(nodo, 'data-logo-oscuro', '');
  }
  const enlacesPie = nodos.find(el => tieneClase(el, 'footer-links'));
  if (enlacesPie && datos.pagos.length) {
    const titulo = textos['footer.paymentMethods']?.es || 'Métodos de pago';
    const seccion = elemento('section', { class: 'footer-payments', 'aria-label': titulo },
      elemento('p', { class: 'footer-payments-label', 'data-i18n': 'footer.paymentMethods' }, titulo),
      elemento('ul', { class: 'payment-marks' }, ...datos.pagos.map(dato => marca(dato, true, datos.urls))));
    dom.insertBefore(enlacesPie.parentNode, seccion, enlacesPie);
  }
  const carrusel = nodos.find(el => tieneClase(el, 'portfolio-showcase'));
  if (carrusel && datos.tecnologias.length) {
    const titulo = textos['tools.eyebrow']?.es || 'Herramientas que usamos';
    const pausar = textos['marquee.pause']?.es || 'Pausar movimiento';
    const grupos = [false,true].map(copia => elemento('ul', {
      class: 'tools-marquee-group', ...(copia ? { 'aria-hidden': 'true' } : {}),
    }, ...datos.tecnologias.map(dato => marca(dato, false, datos.urls))));
    const controles = elemento('div', { class: 'tools-marquee-controls' },
      elemento('button', {
        class: 'ticker-motion-toggle tools-motion-toggle',
        type: 'button',
        'data-tools-toggle': '',
        'data-i18n-aria': 'marquee.pause',
        'aria-pressed': 'false',
        'aria-label': pausar,
      },
        elemento('span', { 'aria-hidden': 'true' }, 'Ⅱ'),
        elemento('span', { class: 'sr-only', 'data-i18n': 'marquee.pause' }, pausar)));
    const seccion = elemento('section', { class: 'portfolio-tools-strip', 'data-i18n-aria': 'tools.eyebrow', 'aria-label': titulo },
      elemento('div', { class: 'tools-marquee', tabindex: '0' },
        elemento('div', { class: 'tools-marquee-track' }, ...grupos)),
      controles);
    dom.insertBefore(carrusel.parentNode, seccion, carrusel);
  }
}
