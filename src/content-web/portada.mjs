import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultTreeAdapter as dom, parse, serialize } from 'parse5';
import { asignar, atributo, elemento, elementos, tieneClase } from '../contenido/html.mjs';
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
    if (!fragmento || visibles.includes(fragmento)) continue;
    if (fragmento === 'servicios' && enlace.parentNode.tagName === 'nav') dom.detachNode(enlace);
    else asignar(enlace, 'href', { servicios: '/planes', portafolio: '/trabajos', preguntas: '/preguntas' }[fragmento]);
  }
}

function ficha(proyecto, index, textos) {
  const agencia = proyecto.credito === 'agencia';
  const clave = proyecto.credito === 'demo' ? 'work.demo' : agencia ? 'work.agency' : 'work.client';
  const credito = textos[clave]?.es || (proyecto.credito === 'demo' ? 'Proyecto de demostración' : agencia ? 'Colaboración para Lymbicorp' : 'Cliente Waika');
  const imagen = elemento('img', {
    src: proyecto.imagen, width: '1280', height: '800', loading: 'lazy', decoding: 'async', draggable: 'false',
    alt: proyecto.alt, 'data-alt-es': proyecto.alt, 'data-alt-en': proyecto.altEn || proyecto.alt,
  });
  const descripcion = elemento('small', {
    'data-descripcion-es': proyecto.descripcion, 'data-descripcion-en': proyecto.descripcionEn || proyecto.descripcion,
  }, proyecto.descripcion);
  return elemento('a', {
    class: 'portfolio-card', 'data-coverflow-card': '', 'data-example': proyecto.slug,
    href: proyecto.enlace, target: '_blank', rel: 'noopener noreferrer',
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
  tarjetas.forEach((proyecto, i) => dom.appendChild(escenario, ficha(proyecto, i, textos)));
  const usar = nodos.find(nodo => atributo(nodo, 'data-use-project') !== undefined);
  if (usar && tarjetas.length) {
    asignar(usar, 'href', '/onboarding.html?desde=cartera&servicio=web&ejemplo=' + encodeURIComponent(tarjetas[0].slug));
    asignar(usar, 'data-i18n', 'work.use');
  } else if (usar) {
    const bloque = nodos.find(nodo => tieneClase(nodo, 'portfolio-cta'));
    if (bloque) dom.detachNode(bloque);
  }

  const controles = nodos.find(nodo => tieneClase(nodo, 'coverflow-controls'));
  if (tarjetas.length > 1) {
    const actual = nodos.find(nodo => atributo(nodo, 'data-coverflow-current') !== undefined);
    actual.parentNode.childNodes = [actual];
    dom.insertText(actual.parentNode, ' / ' + tarjetas.length);
    if (controles) {
      const botones = controles.childNodes.find(nodo => tieneClase(nodo, 'coverflow-buttons'));
      const existentes = controles.childNodes.find(nodo => tieneClase(nodo, 'coverflow-dots'));
      if (existentes) dom.detachNode(existentes);
      const grupo = elemento('div', {
        class: 'coverflow-dots',
        'data-coverflow-dots': '',
        role: 'group',
        'data-i18n-aria': 'work.jumpGroup',
        'aria-label': 'Saltar a un proyecto',
      }, ...tarjetas.map((proyecto, i) => elemento('button', {
        type: 'button',
        class: i === 0 ? 'coverflow-dot is-active' : 'coverflow-dot',
        'data-coverflow-jump': String(i),
        'aria-current': i === 0 ? 'true' : 'false',
      },
        elemento('span', { class: 'coverflow-dot-mark', 'aria-hidden': 'true' }),
        elemento('span', {
          class: 'sr-only',
          'data-es': `Ver proyecto ${i + 1}: ${proyecto.nombre}`,
          'data-en': `View project ${i + 1}: ${proyecto.nombre}`,
        }, `Ver proyecto ${i + 1}: ${proyecto.nombre}`),
      )));
      if (botones) dom.insertBefore(controles, grupo, botones);
      else dom.appendChild(controles, grupo);
    }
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

function llenarPantalla(marco, distribucion, proyectos, cabecera, textos) {
  if (distribucion?.fotoCabecera) {
    const alt = distribucion.altFotoEs || '';
    dom.appendChild(marco, elemento('img', {
      class: 'muestra-foto', src: distribucion.fotoCabecera, alt,
      'data-alt-es': alt, 'data-alt-en': distribucion.altFotoEn || alt, fetchpriority: 'high', decoding: 'async',
    }));
    return;
  }
  const visibles = (proyectos || []).filter(p => !p.oculto && p.imagen).sort((a,b) => a.orden - b.orden);
  const seleccion = [...new Set(cabecera || [])].map(slug => visibles.find(p => p.slug === slug)).filter(Boolean);
  const lista = seleccion.length ? seleccion : visibles.slice(0, 3);
  if (!lista.length) {
    dom.detachNode(marco);
    return;
  }

  const pantalla = elemento('div', { class: 'pantalla' });
  const pie = elemento('div', { class: 'muestra-pie', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const numero = n => String(n).padStart(2, '0');
  for (const [i, p] of lista.entries()) {
    const oculto = i === 0 ? {} : { hidden: '' };
    const vinculo = { href: p.enlace, target: '_blank', rel: 'noopener noreferrer', ...oculto };
    dom.appendChild(pantalla, elemento('a', { class: 'muestra-web', ...vinculo },
      elemento('img', { src: p.imagen, width: '1280', height: '800', alt: p.alt || p.nombre, draggable: 'false',
        'data-alt-es': p.alt || p.nombre, 'data-alt-en': p.altEn || p.alt || p.nombre,
        fetchpriority: i === 0 ? 'high' : 'low', decoding: 'async' })));
    const detalle = p.credito === 'demo' ? textos['work.demo'] : p.credito === 'agencia' ? textos['work.agency'] : { es: p.descripcion, en: p.descripcionEn };
    dom.appendChild(pie, elemento('a', { class: 'muestra-credito', ...vinculo },
      elemento('span', { class: 'muestra-numero' }, numero(i+1) + ' / ' + numero(lista.length)),
      elemento('span', { class: 'muestra-datos' },
        elemento('strong', {}, p.nombre, elemento('span', { 'aria-hidden': 'true' }, ' ↗')),
        elemento('small', { 'data-es': detalle.es, 'data-en': detalle.en || detalle.es }, detalle.es))));
  }
  const controles = elemento('div', { class: 'muestra-controles' }, pie);
  if (lista.length > 1) {
    for (const [dir, key] of [['-1','hero.previous'],['1','hero.next']]) {
      dom.appendChild(controles, elemento('button', { type: 'button', 'data-mover': dir, 'data-i18n-aria': key, hidden: '' },
        elemento('span', { 'aria-hidden': 'true' }, dir === '1' ? '→' : '←')));
    }
  }
  dom.appendChild(marco, elemento('div', { class: 'portatil' },
    elemento('div', { class: 'portatil-fondo', 'aria-hidden': 'true' }), pantalla,
    elemento('div', { class: 'base-portatil', 'aria-hidden': 'true' })));
  dom.appendChild(marco, controles);
}

function titularAnimado(nodos, textos) {
  const portada = nodos.find(n => tieneClase(n, 'escaparate'));
  const titular = nodos.find(n => atributo(n, 'id') === 'titular-portada');
  const descripcion = nodos.find(n => tieneClase(n, 'escaparate-descripcion'));
  if (!portada || !titular || !descripcion) return;
  asignar(portada, 'class', 'escaparate titular-animado');
  asignar(descripcion, 'data-i18n', 'headline.intro');
  const frases = ['headline.first','headline.second','headline.third','headline.fourth'];
  titular.childNodes = [];
  const titulo = idioma => [textos['headline.fixed'][idioma], textos['headline.first'][idioma]].join(' ');
  textoLocalizado(titular, { es: titulo('es'), en: titulo('en') });
  asignar(titular, 'class', 'sr-only');
  const visual = elemento('div', { class: 'titular-visual', 'aria-hidden': 'true' });
  dom.insertBefore(titular.parentNode, visual, titular);
  dom.appendChild(visual, elemento('span', { 'data-i18n': 'headline.fixed' }, textos['headline.fixed'].es));
  dom.insertText(visual, ' ');
  const palabras = elemento('em', { class: 'palabras' });
  for (const [indice,clave] of frases.entries()) {
    if (indice) dom.insertText(palabras, ' ');
    dom.appendChild(palabras, elemento('span', { 'data-i18n': clave, class: indice ? 'palabra' : 'palabra actual' }, textos[clave].es));
  }
  dom.appendChild(visual, palabras);
  const control = elemento('button', { type: 'button', class: 'control-titular', hidden: '',
    'data-i18n-aria': 'headline.pause', 'aria-label': textos['headline.pause'].es },
    elemento('span', { class: 'icono-pausa', 'aria-hidden': 'true' }),
    ...frases.map((_,i) => elemento('span', { class: i ? 'marca' : 'marca actual', 'aria-hidden': 'true' })));
  dom.appendChild(titular.parentNode, control);
  const fondo = elemento('div', { class: 'ondas', 'aria-hidden': 'true' },
    elemento('span', {}), elemento('span', {}));
  dom.appendChild(portada, fondo);
}

export function prepararPortada(htmlOriginal, { distribucion, proyectos, destacados, cabecera, textos = {} } = {}) {
  const documento = parse(htmlOriginal);
  const nodos = [...elementos(documento)];
  const principal = nodos.find(nodo => nodo.tagName === 'main');
  if (!principal) return htmlOriginal;
  const marco = nodos.find(nodo => tieneClase(nodo, 'muestra'));
  if (marco) {
    llenarPantalla(marco, distribucion, proyectos, cabecera, textos);
    const imagen = [...elementos(marco)].find(nodo => nodo.tagName === 'img');
    if (imagen) {
      for (const meta of nodos.filter(n => n.tagName === 'meta')) {
        const tipo = atributo(meta, 'property') || atributo(meta, 'name');
        if (tipo === 'og:image:width' || tipo === 'og:image:height') dom.detachNode(meta);
        if (tipo === 'og:image' || tipo === 'twitter:image') {
          asignar(meta, 'content', new URL(atributo(imagen, 'src'), 'https://waikastudios.com').href);
        } else if (tipo === 'og:image:alt') asignar(meta, 'content', atributo(imagen, 'alt'));
      }
    }
  }
  if (marco && distribucion?.estiloCabecera === 'texto' && textos['headline.fixed']) {
    if (marco.parentNode) dom.detachNode(marco);
    titularAnimado(nodos, textos);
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
  if (!visibles.includes('testimonios')) {
    const resenas = nodos.find(nodo => atributo(nodo, 'href') === '#testimonios');
    if (resenas) dom.detachNode(resenas);
  }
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
    ajustarEnlacesDePortada(documento, distribucion);
  }
  const portafolio = porId.get('portafolio');
  if (visibles.includes('portafolio') && portafolio && Array.isArray(proyectos)) {
    actualizarPortafolio(portafolio, proyectos, destacados, textos);
  }
  return serialize(documento);
}
