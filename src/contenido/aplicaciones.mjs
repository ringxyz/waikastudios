import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom } from 'parse5';
import { esEnlaceWeb } from '../content-web/enlace-web.mjs';
import { elemento, elementos, tieneClase } from './html.mjs';

export async function leerFichasAplicaciones(raiz) {
  const dir = join(raiz, 'src/content/aplicaciones');
  const archivos = await readdir(dir).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const fichas = await Promise.all(archivos.filter(nombre => nombre.endsWith('.json')).map(async archivo => {
    const ficha = JSON.parse(await readFile(join(dir, archivo), 'utf8'));
    if (ficha.captura) {
      const ruta = ficha.captura;
      if (!ruta.startsWith('/media/aplicaciones/') || ruta.includes('..') || /[\\?#]/.test(ruta)) {
        throw new Error('Ruta de captura de aplicación inválida: ' + ruta);
      }
      const bytes = await readFile(join(raiz, 'dist', ruta));
      const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      ficha.captura = ruta + '?v=' + version;
    }
    return { ...ficha, slug: archivo.slice(0, -5) };
  }));
  return fichas.sort((a, b) => a.orden - b.orden || a.slug.localeCompare(b.slug, 'es'));
}

function texto(tag, atributos, es, en = es) {
  return elemento(tag, { ...atributos, 'data-es': es, 'data-en': en || es }, es);
}

function tarjeta(aplicacion, textos, indice = 0) {
  const { nombre, tipo, descripcion, ingles = {}, captura, alt, enlace, slug } = aplicacion;
  const tituloId = 'titulo-aplicacion-' + slug;
  const copia = elemento('div', {},
    texto('span', { class: 'app-type' }, tipo, ingles.tipo),
    texto('h2', { id: tituloId }, nombre, ingles.nombre),
  );
  const detalle = captura ? copia : elemento('div', {});
  dom.appendChild(detalle, texto('p', {}, descripcion, ingles.descripcion));
  if (captura) dom.appendChild(copia,
    elemento('span', { class: 'app-status', 'data-i18n': 'apps.private' }, textos['apps.private'].es),
  );
  if (esEnlaceWeb(enlace)) {
    const abrir = elemento('a', { href: enlace, 'data-i18n': 'apps.open' }, textos['apps.open'].es);
    dom.appendChild(detalle, elemento('p', { class: 'app-enlace' }, abrir));
  }
  const ctaText = textos['apps.requestSimilar']?.es || 'Solicitar algo similar ↗';
  const accion = elemento('a', { class: 'app-action', href: '/onboarding.html?app=' + slug, 'data-i18n': 'apps.requestSimilar' }, ctaText);
  dom.appendChild(detalle, elemento('div', { class: 'app-actions' }, accion));
  if (!captura) return elemento('article', { class: 'app-item app-texto', id: 'aplicacion-' + slug }, copia, detalle);
  const nombreEn = ingles.nombre || nombre;
  const altEs = alt || 'Captura de ' + nombre;
  const imgAttrs = {
    src: captura,
    decoding: 'async',
    alt: altEs,
    'data-alt-es': altEs,
    'data-alt-en': ingles.alt || alt || 'Screenshot of ' + nombreEn,
  };
  if (indice === 0) imgAttrs.fetchpriority = 'high';
  else imgAttrs.loading = 'lazy';
  if (/\.svg(?:$|\?)/i.test(captura)) {
    imgAttrs.width = '960';
    imgAttrs.height = '600';
  }
  const visual = elemento('div', { class: 'app-visual' }, elemento('img', imgAttrs));
  return elemento('article', { class: 'app-item', id: 'aplicacion-' + slug }, copia, visual);
}

export function aplicarFichasAplicaciones(documento, fichas, textos) {
  const lista = [...elementos(documento)].find(nodo => tieneClase(nodo, 'app-list'));
  if (!lista) return;
  if (!fichas.some(ficha => ficha.captura)) {
    const nota = [...elementos(documento)].find(nodo => tieneClase(nodo, 'app-disclaimer'));
    if (nota) dom.detachNode(nota);
  }
  lista.childNodes = [];
  fichas.forEach((ficha, indice) => dom.appendChild(lista, tarjeta(ficha, textos, indice)));
}
