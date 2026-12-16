import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom, parse, serialize } from 'parse5';
import { archivosTextosWeb, textosDePagina } from '../content-web/catalogo.mjs';
import { ajustarEnlacesDePortada, leerDistribucionPortada, prepararPortada } from '../content-web/portada.mjs';
import { aplicarFaqYLegales } from './faq-legales.mjs';
import { aplicarFichasAplicaciones, leerFichasAplicaciones } from './aplicaciones.mjs';
import { aplicarLogos, leerLogos } from './logos.mjs';
import { tarifaWeb } from '../../worker/precios.js';
import { asignar, atributo, elemento, elementos, tieneClase } from './html.mjs';

const raiz = process.cwd();
const json = async archivo => JSON.parse(await readFile(join(raiz, archivo), 'utf8'));

export async function leerTextos() {
  const paginas = await Promise.all(Object.entries(archivosTextosWeb).map(async ([id, archivo]) => {
    const datos = await json('src/content-web/' + archivo + '.json');
    return { id, datos, textos: textosDePagina(id, datos) };
  }));
  return {
    textos: Object.assign({}, ...paginas.map(pagina => pagina.textos)),
    cabecera: paginas.find(pagina => pagina.id === 'inicio').datos.proyectosCabecera,
    destacados: paginas.find(pagina => pagina.id === 'inicio').datos.proyectosDestacados,
  };
}

async function proyectosPublicos() {
  const dir = 'src/content/proyectos';
  const archivos = await readdir(join(raiz, dir)).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const proyectos = await Promise.all(archivos.filter(nombre => nombre.endsWith('.json')).map(async nombre => ({
    ...await json(dir + '/' + nombre), slug: nombre.slice(0, -5),
  })));
  return proyectos.filter(proyecto => !proyecto.oculto);
}

export async function leerContenido() {
  const [copy, distribucion, logos, proyectos] = await Promise.all([
    leerTextos(), leerDistribucionPortada(raiz), leerLogos(raiz), proyectosPublicos(),
  ]);
  return { ...copy, distribucion, logos, proyectos };
}

export async function scriptConTextos(textos) {
  const script = await readFile(join(raiz, 'src/plantillas/site-ui.js'), 'utf8');
  const shared = Object.fromEntries(Object.entries(textos).filter(([key]) => esComun(key)));
  return script.replace('/* TEXTOS_DEL_PANEL */', () =>
    'Object.assign(waikaCopy, ' + JSON.stringify(shared) + ');\nwindow.waikaPrices = ' + JSON.stringify(tarifaWeb) + ';');
}

// The shared script is cacheable across pages. Each HTML only carries the other
// translations it renders, including controls that change state after a click.
const esComun = key => /^(nav|footer|dock|chat|cookie|cta|work)\./.test(key);
const dinamicos = {
  'index.html': /^(marquee|headline|testimonials)\./,
  'aplicaciones.html': /^apps\.(details|inquire|open|capabilities|closeDrawer|galleryLabel|mainView|drawerNote|private|demoBadge)$/,
  'onboarding.html': /^(intake|brief|onboarding|quote\.brief\w*|quote\.addon)\b/,
  'planes.html': /^(quote|pricing)\./,
  '404.html': /^notFound\./,
};

function incluirTextos(doc, archivo, textos) {
  const usados = new Set();
  let script;
  for (const nodo of elementos(doc)) {
    if (nodo.tagName === 'script' && atributo(nodo, 'src') === '/site-ui.js') script = nodo;
    for (const attr of nodo.attrs) if (attr.name.startsWith('data-i18n')) usados.add(attr.value);
  }
  if (!script) return;
  const pagina = Object.fromEntries(Object.entries(textos).filter(([key]) =>
    !esComun(key) && (usados.has(key) || dinamicos[archivo]?.test(key))));
  if (!Object.keys(pagina).length) return;
  const json = JSON.stringify(pagina).replaceAll('<', '\\u003c');
  dom.insertBefore(script.parentNode, elemento('script', { id: 'waika-textos', type: 'application/json' }, json), script);
}

export async function editarPagina(html, archivo, datos) {
  if (archivo === 'index.html') {
    html = prepararPortada(html, datos);
  }
  const doc = parse(html);
  if (archivo === 'onboarding.html') {
    const eleccion = [...elementos(doc)].find(nodo => atributo(nodo, 'id') === 'briefing-example');
    if (eleccion) {
      const referencias = Object.fromEntries(datos.proyectos.map(({slug, nombre}) => [slug, nombre]));
      asignar(eleccion, 'data-examples', JSON.stringify(referencias));
    }
  }
  if (archivo === 'aplicaciones.html') aplicarFichasAplicaciones(doc, await leerFichasAplicaciones(raiz), datos.textos);
  ajustarEnlacesDePortada(doc, datos.distribucion);
  await aplicarFaqYLegales(doc, archivo);
  aplicarLogos(doc, datos.logos, datos.textos);
  for (const nodo of elementos(doc)) {
    if (nodo.tagName === 'a' && nodo.parentNode.tagName === 'nav' &&
        atributo(nodo, 'href') === '/' + archivo.replace('.html', '')) asignar(nodo, 'aria-current', 'page');
    if (nodo.tagName === 'p' && nodo.parentNode.tagName === 'footer') asignar(nodo, 'data-i18n', 'footer.brandCopy');
    if (tieneClase(nodo, 'header-cta') && !atributo(nodo, 'data-i18n')) asignar(nodo, 'data-i18n', 'nav.start');
    const par = datos.textos[atributo(nodo, 'data-i18n')];
    if (par && !nodo.childNodes.some(hijo => hijo.tagName)) {
      nodo.childNodes = [];
      dom.insertText(nodo, par.es);
      if (atributo(nodo, 'data-es') !== undefined) {
        asignar(nodo, 'data-es', par.es);
        asignar(nodo, 'data-en', par.en);
      }
    }
    for (const [clave, attr] of [['data-i18n-aria', 'aria-label'], ['data-i18n-alt', 'alt'], ['data-i18n-placeholder', 'placeholder']]) {
      const traduccion = datos.textos[atributo(nodo, clave)];
      if (traduccion) asignar(nodo, attr, traduccion.es);
    }
  }
  incluirTextos(doc, archivo, datos.textos);
  return serialize(doc);
}
