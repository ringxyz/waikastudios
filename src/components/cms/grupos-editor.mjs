import { fields } from '@keystatic/core';
import { createElement as h, useEffect, useId, useRef, useState } from 'react';

const columna = { display: 'grid', gap: '1rem', minWidth: 0 };
const selectorInvalido = '[aria-invalid="true"]';

function mostrarErrores(bloque) {
  if (!bloque) return;
  const errores = [...bloque.querySelectorAll(selectorInvalido)];
  const error = errores.find(campo => !campo.closest('[hidden]')) || errores[0];
  if (!error) return;
  for (let padre = error.parentElement; padre; padre = padre.parentElement) {
    if (padre.tagName === 'DETAILS') padre.open = true;
  }
  const panel = error.closest('[data-selector-idioma]');
  if (panel?.hidden) document.getElementById(panel.dataset.selectorIdioma)?.click();
  const formulario = bloque.closest('[role="dialog"], main') || bloque;
  if (bloque.contains(formulario.querySelector(selectorInvalido))) {
    requestAnimationFrame(() => { if (error.getClientRects().length) error.focus(); });
  }
}

export function BloqueDesplegable({ titulo, children, forceValidation = false, abiertoAlInicio = false }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!forceValidation) return;
    const cuadro = requestAnimationFrame(() => mostrarErrores(ref.current));
    // Keystatic mantiene forceValidation activo tras el primer intento.
    // Volver a guardar debe revelar también un campo que se haya vuelto a cerrar.
    const formulario = ref.current.closest('form');
    let siguiente;
    const alGuardar = () => { siguiente = requestAnimationFrame(() => mostrarErrores(ref.current)); };
    formulario?.addEventListener('submit', alGuardar);
    return () => {
      cancelAnimationFrame(cuadro);
      cancelAnimationFrame(siguiente);
      formulario?.removeEventListener('submit', alGuardar);
    };
  }, [forceValidation]);
  return h('details', {
    ref, open: abiertoAlInicio || undefined, 'aria-labelledby': id,
    style: {
      fontFamily: 'var(--kui-typography-font-family-base, system-ui)', fontSize: '0.9rem', lineHeight: 1.45,
      color: 'var(--kui-color-foreground-neutral, CanvasText)',
      border: '1px solid color-mix(in srgb, currentColor 23%, transparent)', borderRadius: '0.5rem',
    },
  },
  h('summary', { id, style: { cursor: 'pointer', fontWeight: 600, padding: '0.8rem 1rem' } }, titulo),
  h('div', { style: { ...columna, padding: '0.25rem 1rem 1rem' } }, children));
}

function control(prop, forceValidation, key) {
  return h(prop.schema.Input, { ...prop, key, autoFocus: false, forceValidation });
}

/** Agrupa campos de formulario de Keystatic que se guardan en el mismo objeto. */
export function objetoDesplegable(campos, opciones) {
  const esquema = fields.object(campos, opciones);
  return {
    ...esquema,
    Input({ fields: controles, forceValidation }) {
      return h(BloqueDesplegable, { titulo: opciones.label, forceValidation },
        opciones.description && h('p', { style: { margin: 0 } }, opciones.description),
        Object.entries(controles).map(([clave, prop]) => control(prop, forceValidation, clave)));
    },
  };
}

const idiomas = { es: 'Español', en: 'Inglés' };

function textosPorIdioma(controles, idioma) {
  return Object.values(controles).map(par => par.fields[idioma]);
}

function EditorDeIdiomas({ fields: controles, schema, forceValidation, subgrupos }) {
  const id = useId();
  const [elegido, elegir] = useState('es');
  const incompleto = idioma => textosPorIdioma(controles, idioma).some(campo => !campo.value);
  function contenido(codigo) {
    const restantes = new Set(Object.keys(controles));
    const grupos = Object.entries(subgrupos || {}).map(([titulo, claves]) => {
      for (const clave of claves) restantes.delete(clave);
      return h(BloqueDesplegable, { key: titulo, titulo },
        claves.map(clave => control(controles[clave].fields[codigo], forceValidation, clave)));
    });
    return [...Array.from(restantes, clave => control(controles[clave].fields[codigo], forceValidation, clave)), ...grupos];
  }
  return h(BloqueDesplegable, { titulo: schema.label, forceValidation },
    h('fieldset', { style: { display: 'flex', flexWrap: 'wrap', gap: '1rem', margin: 0, border: 0, padding: 0 } },
      h('legend', { style: { fontSize: '0.85em', padding: '0 0 0.3rem' } }, 'Idioma que quieres editar'),
      Object.entries(idiomas).map(([codigo, nombre]) => h('label', { key: codigo, style: { cursor: 'pointer' } },
        h('input', { id: id + codigo, type: 'radio', name: id, checked: elegido === codigo, onChange: () => elegir(codigo) }),
        ' ' + nombre + (forceValidation && incompleto(codigo) ? ' · falta texto' : '')))),
    Object.keys(idiomas).map(codigo => h('div', {
      key: codigo, hidden: elegido !== codigo, 'data-selector-idioma': id + codigo,
    }, h('div', { style: columna }, contenido(codigo)))));
}

export function seccionDeTextos(campos, label, subgrupos) {
  return {
    ...fields.object(campos, { label }),
    Input: props => h(EditorDeIdiomas, { ...props, subgrupos }),
  };
}
