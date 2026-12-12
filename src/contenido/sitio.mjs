import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom, parse, serialize } from 'parse5';
import { archivosTextosWeb, textosDePagina } from '../content-web/catalogo.mjs';
import { ajustarEnlacesDePortada, leerDistribucionPortada, prepararPortada } from '../content-web/portada.mjs';
import { aplicarFaqYLegales } from './faq-legales.mjs';
import { aplicarFichasAplicaciones, leerFichasAplicaciones } from './aplicaciones.mjs';
import { aplicarLogos, leerLogos } from './logos.mjs';
import { asignar, atributo, elementos, tieneClase } from './html.mjs';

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

export async function leerContenido() {
  const [copy, distribucion, logos] = await Promise.all([
    leerTextos(), leerDistribucionPortada(raiz), leerLogos(raiz),
  ]);
  return { ...copy, distribucion, logos };
}

export async function scriptConTextos(textos) {
  const script = await readFile(join(raiz, 'src/plantillas/site-ui.js'), 'utf8');
  return script.replace('/* TEXTOS_DEL_PANEL */', () => 'Object.assign(waikaCopy, ' + JSON.stringify(textos) + ');');
}

export async function editarPagina(html, archivo, datos) {
  if (archivo === 'index.html') {
    const dir = 'src/content/proyectos';
    const archivos = await readdir(join(raiz, dir)).catch(error => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    const nombres = archivos.filter(nombre => nombre.endsWith('.json'));
    const proyectos = await Promise.all(nombres.map(async nombre => ({
      ...await json(dir + '/' + nombre), slug: nombre.slice(0, -5),
    })));
    html = prepararPortada(html, { ...datos, proyectos });
  }
  const doc = parse(html);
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
  return serialize(doc);
}
