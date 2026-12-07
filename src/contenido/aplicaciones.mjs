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

function tarjeta(aplicacion, textos) {
  const { nombre, tipo, descripcion, ingles = {}, captura, alt, enlace, slug } = aplicacion;
  const tituloId = 'titulo-aplicacion-' + slug;
  const copia = elemento('div', {},
    texto('span', { class: 'app-type' }, tipo, ingles.tipo),
    texto('h2', { id: tituloId }, nombre, ingles.nombre),
    texto('p', {}, descripcion, ingles.descripcion),
    elemento('span', { class: 'app-status', 'data-i18n': 'apps.private' }, textos['apps.private'].es),
  );
  if (esEnlaceWeb(enlace)) {
    const abrir = elemento('a', { href: enlace, 'data-i18n': 'apps.open' }, textos['apps.open'].es);
    dom.appendChild(copia, elemento('p', { class: 'app-enlace' }, abrir));
  }
  const nombreEn = ingles.nombre || nombre;
  const altEs = alt || 'Captura de ' + nombre;
  const avisoId = 'aviso-captura-' + slug;
  const visual = captura
    ? elemento('div', { class: 'app-visual' }, elemento('img', {
      src: captura, loading: 'lazy', decoding: 'async', alt: altEs,
      'data-alt-es': altEs, 'data-alt-en': ingles.alt || alt || 'Screenshot of ' + nombreEn,
    }))
    : elemento('div', { class: 'app-visual app-visual-pending', role: 'img', 'aria-labelledby': avisoId + ' ' + tituloId },
      elemento('span', { id: avisoId, 'data-i18n': 'apps.screenshotPending' }, textos['apps.screenshotPending'].es));
  return elemento('article', { class: 'app-item', id: 'aplicacion-' + slug }, copia, visual);
}

export function aplicarFichasAplicaciones(documento, fichas, textos) {
  const lista = [...elementos(documento)].find(nodo => tieneClase(nodo, 'app-list'));
  if (!lista) return;
  lista.childNodes = [];
  for (const ficha of fichas) dom.appendChild(lista, tarjeta(ficha, textos));
}
