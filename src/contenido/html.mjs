import { defaultTreeAdapter as dom, html } from 'parse5';

export function atributo(nodo, nombre) {
  return nodo.attrs?.find(attr => attr.name === nombre)?.value;
}

export function asignar(nodo, nombre, valor) {
  const attr = nodo.attrs.find(item => item.name === nombre);
  if (attr) attr.value = valor;
  else nodo.attrs.push({ name: nombre, value: valor });
}

export function* elementos(raiz) {
  for (const hijo of raiz.childNodes || []) {
    if (hijo.tagName) yield hijo;
    yield* elementos(hijo);
  }
}

export function elemento(tag, attrs, ...hijos) {
  const nodo = dom.createElement(tag, html.NS.HTML, Object.entries(attrs).map(([name,value]) => ({ name, value })));
  for (const hijo of hijos) {
    if (typeof hijo === 'string') dom.insertText(nodo, hijo);
    else dom.appendChild(nodo, hijo);
  }
  return nodo;
}

export function tieneClase(nodo, clase) {
  return atributo(nodo, 'class')?.split(/\s+/).includes(clase);
}
