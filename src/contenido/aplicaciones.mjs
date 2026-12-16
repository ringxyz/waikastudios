import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom } from 'parse5';
import { esEnlaceWeb } from '../content-web/enlace-web.mjs';
import { elemento, elementos, tieneClase } from './html.mjs';

async function versionarCaptura(raiz, ruta) {
  if (!ruta || !ruta.startsWith('/media/aplicaciones/') || ruta.includes('..') || /[\\?#]/.test(ruta)) {
    throw new Error('Ruta de captura de aplicación inválida: ' + ruta);
  }
  const bytes = await readFile(join(raiz, 'dist', ruta));
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  return ruta + '?v=' + version;
}

export async function leerFichasAplicaciones(raiz) {
  const dir = join(raiz, 'src/content/aplicaciones');
  const archivos = await readdir(dir).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const fichas = await Promise.all(archivos.filter(nombre => nombre.endsWith('.json')).map(async archivo => {
    const ficha = JSON.parse(await readFile(join(dir, archivo), 'utf8'));
    if (ficha.captura) {
      ficha.captura = await versionarCaptura(raiz, ficha.captura);
    }
    if (Array.isArray(ficha.galeria)) {
      ficha.galeria = await Promise.all(ficha.galeria.slice(0, 3).map(async item => ({
        ...item,
        imagen: await versionarCaptura(raiz, item.imagen),
      })));
    }
    return { ...ficha, slug: archivo.slice(0, -5) };
  }));
  return fichas.sort((a, b) => a.orden - b.orden || a.slug.localeCompare(b.slug, 'es'));
}

function texto(tag, atributos, es, en = es) {
  return elemento(tag, { ...atributos, 'data-es': es, 'data-en': en || es }, es);
}

function tarjeta(aplicacion, textos) {
  const { nombre, tipo, descripcion, ingles = {}, captura, alt, enlace, slug, tipoAcceso = 'privada', capacidades = [] } = aplicacion;
  const tituloId = 'titulo-aplicacion-' + slug;
  const nombreEn = ingles.nombre || nombre;
  const altEs = alt || 'Captura de ' + nombre;
  const altEn = ingles.alt || alt || 'Screenshot of ' + nombreEn;
  const tieneDemo = esEnlaceWeb(enlace);

  const copia = elemento('div', { class: 'app-copy' },
    texto('span', { class: 'app-type' }, tipo, ingles.tipo),
    texto('h2', { id: tituloId }, nombre, nombreEn),
    texto('p', { class: 'app-desc' }, descripcion, ingles.descripcion),
  );

  if (Array.isArray(capacidades) && capacidades.length) {
    const resumen = elemento('ul', { class: 'app-capabilities' },
      ...capacidades.slice(0, 3).map(cap =>
        texto('li', {}, cap.es, cap.en || cap.es),
      ),
    );
    dom.appendChild(copia, resumen);
  }

  const esDemo = tipoAcceso === 'demo' && tieneDemo;
  const badgeKey = esDemo ? 'apps.demoBadge' : 'apps.private';
  dom.appendChild(copia,
    elemento('span', { class: 'app-status' + (esDemo ? ' app-status-demo' : ''), 'data-i18n': badgeKey }, textos[badgeKey].es),
  );

  const acciones = elemento('div', { class: 'app-actions' },
    elemento('button', {
      type: 'button',
      class: 'app-detail-btn',
      'data-app-open': slug,
      'data-i18n': 'apps.details',
    }, textos['apps.details'].es),
    elemento('a', {
      class: 'app-inquire-link',
      href: '/onboarding.html?app=' + encodeURIComponent(slug),
      'data-i18n': 'apps.inquire',
    }, textos['apps.inquire'].es),
  );

  if (tieneDemo) {
    dom.appendChild(acciones, elemento('a', {
      class: 'app-demo-link',
      href: enlace,
      target: '_blank',
      rel: 'noopener noreferrer',
      'data-i18n': 'apps.open',
    }, textos['apps.open'].es));
  }

  dom.appendChild(copia, acciones);

  if (!captura) return elemento('article', { class: 'app-item app-texto', id: 'aplicacion-' + slug }, copia);

  const abrirPreviewEs = 'Ver detalles de ' + nombre;
  const abrirPreviewEn = 'View details of ' + nombreEn;
  const trigger = elemento('button', {
    type: 'button',
    class: 'app-visual-trigger',
    'data-app-open': slug,
    'aria-label': abrirPreviewEs,
    'data-aria-es': abrirPreviewEs,
    'data-aria-en': abrirPreviewEn,
  }, elemento('img', {
    src: captura,
    width: '1280',
    height: '800',
    loading: 'lazy',
    decoding: 'async',
    alt: altEs,
    'data-alt-es': altEs,
    'data-alt-en': altEn,
  }));

  const visual = elemento('div', { class: 'app-visual' }, trigger);
  return elemento('article', { class: 'app-item', id: 'aplicacion-' + slug }, copia, visual);
}

function datosParaDrawer(fichas, textos) {
  return Object.fromEntries(fichas.map(ficha => {
    const nombreEn = ficha.ingles?.nombre || ficha.nombre;
    const altEs = ficha.alt || 'Captura de ' + ficha.nombre;
    const altEn = ficha.ingles?.alt || ficha.alt || 'Screenshot of ' + nombreEn;
    const pantallas = [];
    if (ficha.captura) {
      pantallas.push({
        src: ficha.captura,
        labelEs: textos['apps.mainView'].es,
        labelEn: textos['apps.mainView'].en,
        altEs,
        altEn,
      });
    }
    for (const item of ficha.galeria || []) {
      if (!item?.imagen) continue;
      pantallas.push({
        src: item.imagen,
        labelEs: item.etiquetaEs || textos['apps.mainView'].es,
        labelEn: item.etiquetaEn || item.etiquetaEs || textos['apps.mainView'].en,
        altEs: item.altEs || altEs,
        altEn: item.altEn || item.altEs || altEn,
      });
    }
    return [ficha.slug, {
      slug: ficha.slug,
      nombreEs: ficha.nombre,
      nombreEn,
      tipoEs: ficha.tipo,
      tipoEn: ficha.ingles?.tipo || ficha.tipo,
      descripcionEs: ficha.descripcion,
      descripcionEn: ficha.ingles?.descripcion || ficha.descripcion,
      tipoAcceso: ficha.tipoAcceso || 'privada',
      enlace: esEnlaceWeb(ficha.enlace) ? ficha.enlace : '',
      capacidades: (ficha.capacidades || []).map(cap => ({ es: cap.es, en: cap.en || cap.es })),
      pantallas,
    }];
  }));
}

export function aplicarFichasAplicaciones(documento, fichas, textos) {
  const lista = [...elementos(documento)].find(nodo => tieneClase(nodo, 'app-list'));
  if (!lista) return;
  if (!fichas.some(ficha => ficha.captura)) {
    const nota = [...elementos(documento)].find(nodo => tieneClase(nodo, 'app-disclaimer'));
    if (nota) dom.detachNode(nota);
  }
  lista.childNodes = [];
  for (const ficha of fichas) dom.appendChild(lista, tarjeta(ficha, textos));

  const body = [...elementos(documento)].find(nodo => nodo.tagName === 'body');
  if (body) {
    const previo = [...elementos(documento)].find(nodo => nodo.tagName === 'script' && nodo.attrs?.some(a => a.name === 'id' && a.value === 'waika-apps-data'));
    if (previo) dom.detachNode(previo);
    const json = JSON.stringify(datosParaDrawer(fichas, textos)).replaceAll('<', '\\u003c');
    const bloque = elemento('script', { id: 'waika-apps-data', type: 'application/json' }, json);
    const uiScript = [...elementos(body)].find(nodo => nodo.tagName === 'script' && nodo.attrs?.some(a => a.name === 'src' && a.value === '/site-ui.js'));
    if (uiScript) dom.insertBefore(uiScript.parentNode, bloque, uiScript);
    else dom.appendChild(body, bloque);
  }
}
