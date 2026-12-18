import { readFile } from 'node:fs/promises';
import { defaultTreeAdapter as dom } from 'parse5';
import { atributo, elemento, elementos, tieneClase, asignar } from './html.mjs';

const paginas = new Set(['preguntas', 'privacidad', 'terminos', 'cookies']);
const correo = /([\w.%+-]+@[\w.-]+\.[a-z]{2,})/gi;

function buscar(raiz, predicado) {
  for (const nodo of elementos(raiz)) if (predicado(nodo)) return nodo;
}

function conClase(raiz, clase) {
  return buscar(raiz, el => tieneClase(el, clase));
}

function reemplazarTexto(el, copia, enlazarCorreo = false) {
  el.attrs = el.attrs.filter(a => !['data-i18n', 'data-editorial-es', 'data-editorial-en', 'data-editorial-correo'].includes(a.name));
  el.attrs.push({ name: 'data-editorial-es', value: copia.es }, { name: 'data-editorial-en', value: copia.en });
  for (const hijo of [...el.childNodes]) dom.detachNode(hijo);
  if (enlazarCorreo) {
    el.attrs.push({ name: 'data-editorial-correo', value: '' });
    for (const [indice, parte] of copia.es.split(correo).entries()) {
      if (indice % 2 === 0) dom.insertText(el, parte);
      else {
        dom.appendChild(el, elemento('a', { href: 'mailto:' + parte }, parte));
      }
    }
  } else dom.insertText(el, copia.es);
  return el;
}

const acciones = new Map([
  ['precio', ['/planes', 'service.quote']],
  ['web', ['/onboarding.html?desde=preguntas&servicio=web', 'service.webAction']],
  ['apps', ['/onboarding.html?desde=preguntas&servicio=apps', 'service.toolsAction']],
  ['social', ['/onboarding.html?desde=preguntas&servicio=social', 'service.contentAction']],
  ['ai', ['/onboarding.html?desde=preguntas&servicio=ai', 'service.aiAction']],
  ['consulta', ['/onboarding.html?desde=preguntas', 'cta.ask']],
]);

function aplicarPreguntas(raiz, datos, portada) {
  const lista = conClase(raiz, portada ? 'home-faq-list' : 'faq-list');
  if (portada && !lista) return;
  for (const hijo of [...lista.childNodes]) dom.detachNode(hijo);
  const entradas = portada ? datos.preguntas.filter(item => item.enPortada) : datos.preguntas;
  for (const {pregunta, respuesta, siguiente} of entradas) {
    const ficha = elemento('details', portada ? { class: 'home-faq-item' } : {});
    dom.appendChild(ficha, reemplazarTexto(elemento('summary', {}), pregunta));
    dom.appendChild(ficha, reemplazarTexto(elemento('p', {}), respuesta));
    if (acciones.has(siguiente)) {
      const [href, clave] = acciones.get(siguiente);
      dom.appendChild(ficha, elemento('a', { class: 'faq-siguiente', href },
        elemento('span', { 'data-i18n': clave }), elemento('span', { 'aria-hidden': 'true' }, '↗')));
    }
    dom.appendChild(lista, ficha);
  }
  const intro = conClase(raiz, portada ? 'home-faq-heading' : 'page-intro');
  reemplazarTexto(buscar(intro, el => el.tagName === (portada ? 'h2' : 'h1')), datos.titulo);
  reemplazarTexto(buscar(intro, el => el.tagName === 'p'), datos.introduccion);
  if (portada) return;
  reemplazarTexto(buscar(conClase(raiz, 'page-cta'), el => el.tagName === 'h2'), datos.llamada);

  const script = buscar(raiz, el => el.tagName === 'script' && atributo(el,'type') === 'application/ld+json'
    && el.childNodes.some(n => n.value?.includes('"FAQPage"')));
  if (!entradas.length) {
    if (script) dom.detachNode(script);
    return;
  }
  const schema = {
    '@context':'https://schema.org', '@type':'FAQPage',
    mainEntity: entradas.map(({pregunta, respuesta}) => ({
      '@type':'Question', name: pregunta.es, acceptedAnswer: {'@type':'Answer', text: respuesta.es},
    })),
  };
  const destino = script || elemento('script', {type:'application/ld+json'});
  if (!script) dom.appendChild(buscar(raiz, el => el.tagName === 'head'), destino);
  asignar(destino, 'data-editorial-faq', '');
  for (const hijo of [...destino.childNodes]) dom.detachNode(hijo);
  dom.insertText(destino, JSON.stringify(schema).replace(/</g,'\\u003c'));
}

function aplicarLegal(raiz, datos) {
  const articulo = conClase(raiz, 'legal-copy');
  const intro = conClase(articulo, 'page-intro');
  reemplazarTexto(buscar(intro, el => el.tagName === 'h1'), datos.titulo);
  reemplazarTexto(buscar(intro, el => el.tagName === 'p'), datos.introduccion);
  const avisoExistente = conClase(articulo, 'legal-warning');
  const tieneAviso = Boolean(datos.aviso?.es?.trim() || datos.aviso?.en?.trim());
  if (tieneAviso) {
    const aviso = avisoExistente || elemento('div', { class: 'legal-warning' });
    reemplazarTexto(aviso, { es: datos.aviso.es || '', en: datos.aviso.en || '' });
    if (!avisoExistente) {
      const siguiente = articulo.childNodes[articulo.childNodes.indexOf(intro) + 1];
      if (siguiente) dom.insertBefore(articulo, aviso, siguiente);
      else dom.appendChild(articulo, aviso);
    }
  } else if (avisoExistente) {
    dom.detachNode(avisoExistente);
  }
  asignar(articulo, 'data-editorial-legal', '');
  for (const hijo of [...articulo.childNodes]) {
    if (hijo.tagName === 'h2' || hijo.tagName === 'p') dom.detachNode(hijo);
  }
  const accion = articulo.childNodes.find(el => el.tagName === 'button');
  function agregar(el) {
    if (accion) dom.insertBefore(articulo, el, accion);
    else dom.appendChild(articulo, el);
  }
  for (const seccion of datos.secciones) {
    agregar(reemplazarTexto(elemento('h2', {}), seccion.titulo));
    for (const parrafo of seccion.parrafos) agregar(reemplazarTexto(elemento('p', {}), parrafo, true));
  }
}

export async function aplicarFaqYLegales(documento, pathname) {
  const ruta = pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/,'');
  const portada = ruta === '' || ruta === 'index';
  if (!portada && !paginas.has(ruta)) return;
  const nombre = portada ? 'preguntas' : ruta;
  const rutaDatos = new URL('../config/paginas/' + nombre + '.json', import.meta.url);
  const datos = JSON.parse(await readFile(rutaDatos, 'utf8'));
  if (nombre === 'preguntas') aplicarPreguntas(documento, datos, portada);
  else aplicarLegal(documento, datos);
}
