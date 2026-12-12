import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom, parse, serialize } from 'parse5';
import { asignar, atributo, elemento, elementos, tieneClase } from '../contenido/html.mjs';
import { imagenesPortafolio, SIZES_COVERFLOW } from '../contenido/imagenes-portafolio.mjs';
import { seccionesPortada } from './secciones-portada.mjs';

const ordenOriginal = Object.keys(seccionesPortada);

export async function leerDistribucionPortada(raiz) {
  const distribucion = JSON.parse(await readFile(join(raiz, 'src/config/distribucion-portada.json'), 'utf8'));
  const ruta = distribucion.fotoCabecera;
  if (!ruta) return distribucion;
  if (!ruta.startsWith('/media/portada/') || ruta.includes('..') || /[\\?#]/.test(ruta)) {
    throw new Error('Ruta de foto de cabecera inválida: ' + ruta);
  }
  const bytes = await readFile(join(raiz, 'dist', ruta));
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  return { ...distribucion, fotoCabecera: ruta + '?v=' + version };
}

function sinAtributo(nodo, nombre) {
  nodo.attrs = nodo.attrs.filter(atributo => atributo.name !== nombre);
}

function ordenVisible(distribucion) {
  if (!Array.isArray(distribucion?.secciones)) return ordenOriginal;
  const visitadas = new Set();
  const visibles = [];
  for (const fila of distribucion.secciones) {
    const id = fila?.seccion;
    if (!ordenOriginal.includes(id) || visitadas.has(id)) continue;
    visitadas.add(id);
    if (fila.visible !== false) visibles.push(id);
  }
  return visibles;
}

/** Repara también enlaces a la portada desde cabeceras de páginas interiores. */
export function ajustarEnlacesDePortada(documento, distribucion) {
  const visibles = ordenVisible(distribucion);
  for (const enlace of [...elementos(documento)].filter(nodo => nodo.tagName === 'a')) {
    const href = atributo(enlace, 'href');
    const fragmento = /^\/?#(servicios|portafolio|preguntas)$/.exec(href || '')?.[1];
    if (!fragmento || visibles.includes(fragmento) || atributo(enlace, 'data-skip-intro') !== undefined) continue;
    if (fragmento === 'servicios' && enlace.parentNode.tagName === 'nav') dom.detachNode(enlace);
    else asignar(enlace, 'href', { servicios: '/planes', portafolio: '/trabajos', preguntas: '/preguntas' }[fragmento]);
  }
}

function ficha(proyecto, index, total, textos) {
  const agencia = proyecto.credito === 'agencia';
  const clave = agencia ? 'work.agency' : 'work.client';
  const credito = textos[clave]?.es || (agencia ? 'Colaboración para Lymbicorp' : 'Cliente Waika');
  const diferida = Math.min(index, total - index) > 3;
  const { src, srcset } = imagenesPortafolio(proyecto.slug, proyecto.imagen);
  const imagen = elemento('img', {
    ...(diferida ? { 'data-src': src } : { src }),
    ...(srcset ? { [diferida ? 'data-srcset' : 'srcset']: srcset, sizes: SIZES_COVERFLOW } : {}),
    width: '1280', height: '800', loading: 'lazy', decoding: 'async', draggable: 'false',
    alt: proyecto.alt, 'data-alt-es': proyecto.alt, 'data-alt-en': proyecto.altEn || proyecto.alt,
  });
  const descripcion = elemento('small', {
    'data-descripcion-es': proyecto.descripcion, 'data-descripcion-en': proyecto.descripcionEn || proyecto.descripcion,
  }, proyecto.descripcion);
  return elemento('a', {
    class: 'portfolio-card', 'data-coverflow-card': '', href: proyecto.enlace, target: '_blank', rel: 'noopener noreferrer',
  },
    imagen,
    elemento('span', { class: 'portfolio-card-tag', 'data-i18n': clave }, credito),
    elemento('span', { class: 'portfolio-card-no' }, String(index + 1).padStart(2, '0')),
    elemento('span', { class: 'portfolio-card-info' },
      elemento('strong', {}, proyecto.nombre), descripcion,
      elemento('b', { 'data-i18n': 'work.open' }, textos['work.open']?.es || 'Visitar web ↗'),
    ),
  );
}

function textoLocalizado(nodo, par) {
  if (!nodo) return;
  sinAtributo(nodo, 'data-i18n');
  asignar(nodo, 'data-es', par.es);
  asignar(nodo, 'data-en', par.en);
  nodo.childNodes = [];
  dom.insertText(nodo, par.es);
}

function actualizarPortafolio(seccion, proyectos, destacados, textos) {
  const ordenados = proyectos.filter(proyecto => !proyecto.oculto)
    .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, 'es'));
  const porSlug = new Map(ordenados.map(proyecto => [proyecto.slug, proyecto]));
  const tarjetas = destacados?.length
    ? [...new Set(destacados)].map(slug => porSlug.get(slug)).filter(Boolean)
    : ordenados;
  const nodos = [...elementos(seccion)];
  const escenario = nodos.find(nodo => tieneClase(nodo, 'coverflow-stage'));
  if (!escenario) return;
  escenario.childNodes = [];
  tarjetas.forEach((proyecto, i) => dom.appendChild(escenario, ficha(proyecto, i, tarjetas.length, textos)));

  const controles = nodos.find(nodo => tieneClase(nodo, 'coverflow-controls'));
  if (tarjetas.length > 1) {
    const actual = nodos.find(nodo => atributo(nodo, 'data-coverflow-current') !== undefined);
    actual.parentNode.childNodes = [actual];
    dom.insertText(actual.parentNode, ' / ' + tarjetas.length);
  } else {
    if (controles) dom.detachNode(controles);
    const ayuda = nodos.find(nodo => atributo(nodo, 'data-i18n') === 'portfolio.drag');
    if (ayuda) dom.detachNode(ayuda);
    if (!tarjetas.length) {
      const carrusel = nodos.find(nodo => atributo(nodo, 'data-coverflow') !== undefined);
      if (carrusel) dom.detachNode(carrusel);
      const cabecera = nodos.find(nodo => tieneClase(nodo, 'portfolio-showcase-head'));
      if (cabecera) dom.detachNode(cabecera);
      const muestra = nodos.find(nodo => tieneClase(nodo, 'portfolio-showcase'));
      if (muestra) sinAtributo(muestra, 'aria-labelledby');
    }
  }

  for (const [clave, lista, plantilla] of [
    ['portfolio.count', tarjetas, { es: '{proyectos} proyectos · {colaboraciones} colaboraciones', en: '{proyectos} projects · {colaboraciones} collaborations' }],
    ['portfolio.all', ordenados, { es: 'Ver los {proyectos} proyectos web ↗', en: 'See all {proyectos} websites ↗' }],
  ]) {
    const nodo = nodos.find(nodo => atributo(nodo, 'data-i18n') === clave);
    const colaboraciones = lista.filter(proyecto => proyecto.credito === 'agencia').length;
    const par = {};
    for (const idioma of ['es', 'en']) {
      let texto = textos[clave]?.[idioma] || plantilla[idioma];
      if (lista.length === 1) {
        texto = texto.replace('los {proyectos} proyectos', '{proyectos} proyecto')
          .replace('all {proyectos} websites', '{proyectos} website')
          .replace('{proyectos} proyectos', '{proyectos} proyecto').replace('{proyectos} projects', '{proyectos} project');
      }
      if (colaboraciones === 1) {
        texto = texto.replace('{colaboraciones} colaboraciones', '{colaboraciones} colaboración')
          .replace('{colaboraciones} collaborations', '{colaboraciones} collaboration');
      }
      par[idioma] = texto.replaceAll('{proyectos}', String(lista.length)).replaceAll('{colaboraciones}', String(colaboraciones));
    }
    textoLocalizado(nodo, par);
  }
}

export function prepararPortada(htmlOriginal, { distribucion, proyectos, destacados, textos = {} } = {}) {
  const documento = parse(htmlOriginal);
  const nodos = [...elementos(documento)];
  const principal = nodos.find(nodo => nodo.tagName === 'main');
  if (!principal) return htmlOriginal;
  if (distribucion?.fotoCabecera) {
    const marco = nodos.find(nodo => tieneClase(nodo, 'hero-sequence-viewport'));
    if (marco) {
      const alt = distribucion.altFotoEs || '';
      marco.childNodes = [];
      dom.appendChild(marco, elemento('img', {
        class: 'hero-film-poster', src: distribucion.fotoCabecera, alt,
        'data-alt-es': alt, 'data-alt-en': distribucion.altFotoEn || alt, fetchpriority: 'high', decoding: 'async',
      }));
    }
  }
  const porId = new Map();
  for (const hijo of principal.childNodes.filter(nodo => nodo.tagName)) {
    const id = tieneClase(hijo, 'ticker') ? 'cinta' : tieneClase(hijo, 'method-compact') ? 'metodo' : atributo(hijo, 'id');
    if (ordenOriginal.includes(id)) {
      asignar(hijo, 'id', id);
      porId.set(id, hijo);
    }
  }
  const visibles = ordenVisible(distribucion).filter(id => porId.has(id));
  const ordenPersonalizado = visibles.join(',') !== ordenOriginal.join(',');
  if (ordenPersonalizado) {
    for (const bloque of porId.values()) dom.detachNode(bloque);
    for (const [posicion, id] of visibles.entries()) {
      const bloque = porId.get(id);
      dom.appendChild(principal, bloque);
      const clave = { servicios: 'services.eyebrow', oferta: 'offer.eyebrow' }[id];
      if (!clave) continue;
      const rotulo = [...elementos(bloque)].find(nodo => atributo(nodo, 'data-i18n') === clave);
      if (!rotulo) continue;
      const original = id === 'servicios' ? { es: '02 / Capacidades', en: '02 / Capabilities' } : { es: '05 / Oferta inicial', en: '05 / Launch offer' };
      const numero = String(posicion + 2).padStart(2, '0');
      const par = {};
      for (const idioma of ['es', 'en']) {
        par[idioma] = (textos[clave]?.[idioma] || original[idioma]).replace(/^\d+(?=\s*\/)/, numero);
      }
      textoLocalizado(rotulo, par);
    }
    const salto = nodos.find(nodo => atributo(nodo, 'data-skip-intro') !== undefined);
    const destino = visibles.find(id => id !== 'cinta') || visibles[0];
    const pie = nodos.find(nodo => nodo.tagName === 'footer');
    if (!destino && pie) asignar(pie, 'id', 'pie');
    if (salto) asignar(salto, 'href', '#' + (destino || 'pie'));
    ajustarEnlacesDePortada(documento, distribucion);
  }
  const portafolio = porId.get('portafolio');
  if (visibles.includes('portafolio') && portafolio && Array.isArray(proyectos)) {
    actualizarPortafolio(portafolio, proyectos, destacados, textos);
  }
  return serialize(documento);
}
