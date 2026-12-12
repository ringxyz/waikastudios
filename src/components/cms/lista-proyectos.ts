import { cambiarVisibilidad, eliminarProyectos } from './acciones-proyectos';
import './lista-proyectos.css';

const enProyectos = () => /^\/keystatic\/collection\/proyectos\/?$/.test(location.pathname);
const claveFila = 'key:';
type Proyecto = { slug: string; nombre: string; oculto: boolean };
type Accion = 'ocultar' | 'mostrar' | 'eliminar';
const seleccion = new Map<string, Proyecto>();
let barra: HTMLElement | undefined;
let filtro = location.search;
const iconos = {
  visible: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  oculto: '<path d="m3 3 18 18M10.6 5.1A12 12 0 0 1 12 5c6.5 0 10 7 10 7a21 21 0 0 1-3 3.8M6.5 6.5A19 19 0 0 0 2 12s3.5 7 10 7c1.9 0 3.5-.5 5-1.4M10 10a3 3 0 0 0 4 4"/>',
  papelera: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
};

function boton(etiqueta: string, icono: keyof typeof iconos) {
  const control = document.createElement('button');
  control.type = 'button';
  control.title = etiqueta;
  control.setAttribute('aria-label', etiqueta);
  control.dataset.icono = icono;
  control.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconos[icono]}</svg>`;
  return control;
}

function confirmarEliminacion(proyectos: readonly Proyecto[]): Promise<boolean> {
  const cantidad = proyectos.length;
  const dialogo = document.createElement('dialog');
  dialogo.className = 'waika-confirmar-eliminacion';
  dialogo.setAttribute('aria-labelledby', 'waika-titulo-eliminar');
  dialogo.setAttribute('aria-describedby', 'waika-detalle-eliminar');
  dialogo.innerHTML = '<form method="dialog"><h2 id="waika-titulo-eliminar"></h2><p id="waika-detalle-eliminar"></p><ul></ul><div><button value="cancelar" autofocus>Cancelar</button><button value="eliminar"></button></div></form>';
  dialogo.querySelector('h2')!.textContent = cantidad === 1 ? `¿Eliminar «${proyectos[0].nombre}»?` : `¿Eliminar ${cantidad} proyectos?`;
  dialogo.querySelector('p')!.textContent = cantidad === 1
    ? 'Se eliminará la ficha con su captura de Trabajos y se quitará de la portada.'
    : 'Se eliminarán estas fichas con sus capturas de Trabajos y se quitarán de la portada.';
  const lista = dialogo.querySelector('ul')!;
  if (cantidad === 1) lista.remove();
  else for (const proyecto of proyectos) {
    const item = document.createElement('li');
    item.textContent = proyecto.nombre;
    lista.append(item);
  }
  dialogo.querySelector('button[value="eliminar"]')!.textContent = cantidad === 1 ? 'Eliminar proyecto' : `Eliminar ${cantidad} proyectos`;
  document.body.append(dialogo);
  return new Promise(resolve => {
    dialogo.addEventListener('close', () => {
      dialogo.remove();
      resolve(dialogo.returnValue === 'eliminar');
    }, { once: true });
    dialogo.showModal();
  });
}

type Posicion = { columna?: string; orden?: string | null; arriba: number; izquierda: number; slug?: string };
const clavePosicion = 'waikaPosicionProyectos';
let posicion: Posicion | undefined = enProyectos() && history.state?.[clavePosicion] || undefined;
let refrescarAlVolver = false;
let guardando = false;
if (posicion) {
  const estado = { ...history.state };
  delete estado[clavePosicion];
  history.replaceState(estado, '');
}

function posicionActual(tabla: HTMLElement, slug?: string): Posicion {
  const cabecera = tabla.querySelector<HTMLElement>('[aria-sort="ascending"],[aria-sort="descending"]');
  const cuerpo = tabla.querySelector('[role="rowgroup"]:last-child')!;
  return {
    columna: cabecera?.dataset.key, orden: cabecera?.getAttribute('aria-sort'),
    arriba: cuerpo.scrollTop, izquierda: cuerpo.scrollLeft, slug,
  };
}

function restaurarPosicion(tabla: HTMLElement) {
  if (!posicion) return;
  const cabecera = tabla.querySelector<HTMLElement>(`[role="columnheader"][data-key="${CSS.escape(posicion.columna || '')}"]`);
  if (cabecera && cabecera.getAttribute('aria-sort') !== posicion.orden) {
    cabecera.click(); // Keystatic guarda la búsqueda en la URL y el orden en la propia tabla.
    return;
  }
  const cuerpo = tabla.querySelector('[role="rowgroup"]:last-child');
  if (!cuerpo) return;
  cuerpo.scrollTo(posicion.izquierda, posicion.arriba);
  if (posicion.slug && tabla.querySelector('[data-key^="key:"]') && !tabla.querySelector('.waika-acciones')) return;
  const celda = tabla.querySelector(`[role="row"][data-key="${CSS.escape(claveFila + posicion.slug)}"] .waika-acciones`);
  const destino = celda?.querySelector('button') || tabla;
  destino.focus({ preventScroll: true });
  posicion = undefined;
}

function marcarGuardando(valor: boolean) {
  guardando = valor;
  document.querySelectorAll<HTMLInputElement | HTMLButtonElement>('.waika-acciones button, .waika-casilla input').forEach(control => { control.disabled = valor; });
  actualizarBarra();
}

function entrarEnAcciones(event: KeyboardEvent) {
  if (event.key !== 'Tab' || event.shiftKey) return;
  const casilla = (event.currentTarget as HTMLElement).querySelector<HTMLInputElement>('.waika-casilla input:enabled');
  if (!casilla) return;
  event.preventDefault();
  event.stopPropagation();
  casilla.focus();
}

// Evita que React Aria abra la ficha al usar un control dentro de su fila.
function aislarDeLaFila(elemento: HTMLElement) {
  for (const evento of ['focusin', 'focusout', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup', 'click', 'dblclick']) {
    elemento.addEventListener(evento, e => e.stopPropagation());
  }
}

async function aplicar(accion: Accion, proyectos: readonly Proyecto[], control: HTMLButtonElement) {
  if (guardando || !proyectos.length) return;
  if (accion === 'eliminar' && !await confirmarEliminacion(proyectos)) return;
  const tabla = document.querySelector<HTMLElement>('[role="grid"]');
  if (!enProyectos() || !control.isConnected || !tabla || guardando) return;
  const url = location.href;
  const slug = proyectos.length === 1 && accion !== 'eliminar' ? proyectos[0].slug : undefined;
  const posicionAnterior = posicionActual(tabla, slug);
  const slugs = proyectos.map(proyecto => proyecto.slug);
  marcarGuardando(true);
  try {
    if (accion === 'eliminar') await eliminarProyectos(slugs);
    else await cambiarVisibilidad(slugs, accion === 'ocultar');
    if (enProyectos()) {
      if (url === location.href) history.replaceState({ ...history.state, [clavePosicion]: posicionAnterior }, '');
      location.reload(); // Renueva también el árbol que usará Keystatic al abrir una ficha.
    } else {
      refrescarAlVolver = true; // Respeta una ficha que se esté editando en otra pantalla.
      marcarGuardando(false);
    }
  } catch (error) {
    marcarGuardando(false);
    window.alert(error instanceof Error ? error.message : 'No se pudo guardar el cambio. Inténtalo de nuevo.');
    control.focus();
  }
}

function actualizarBarra() {
  if (!seleccion.size) {
    barra?.remove();
    barra = undefined;
    return;
  }
  const tabla = document.querySelector<HTMLElement>('[role="grid"]');
  if (!tabla) return;
  if (!barra?.isConnected) {
    barra = document.createElement('div');
    barra.className = 'waika-barra-seleccion';
    barra.setAttribute('role', 'group');
    barra.setAttribute('aria-label', 'Acciones de selección');
    barra.innerHTML = '<span role="status"></span><button type="button" value="ocultar">Ocultar</button><button type="button" value="mostrar">Mostrar</button><button type="button" value="eliminar">Eliminar</button><button type="button" value="limpiar">Limpiar selección</button>';
    tabla.before(barra);
    barra.addEventListener('click', event => {
      const control = (event.target as Element).closest('button');
      if (!control || guardando) return;
      if (control.value === 'limpiar') {
        const primera = tabla.querySelector<HTMLInputElement>('.waika-casilla input:checked');
        seleccion.clear();
        completarLista();
        (primera || tabla).focus();
      } else {
        void aplicar(control.value as Accion, [...seleccion.values()], control);
      }
    });
  }
  const contador = barra.querySelector('[role="status"]')!;
  const texto = seleccion.size === 1 ? '1 seleccionado' : `${seleccion.size} seleccionados`;
  if (contador.textContent !== texto) contador.textContent = texto;
  const proyectos = [...seleccion.values()];
  for (const control of barra.querySelectorAll('button')) {
    control.disabled = guardando || (control.value === 'ocultar' && proyectos.every(p => p.oculto)) ||
      (control.value === 'mostrar' && proyectos.every(p => !p.oculto));
  }
}

function mostrarCasilla(fila: HTMLElement, proyecto: Proyecto) {
  const celda = fila.querySelector<HTMLElement>(`[data-key="${CSS.escape('@@slug' + proyecto.slug)}"]`);
  if (!celda) return;
  let casilla = celda.querySelector<HTMLInputElement>('.waika-casilla input');
  if (!casilla) {
    const etiqueta = document.createElement('label');
    etiqueta.className = 'waika-casilla';
    casilla = document.createElement('input');
    casilla.type = 'checkbox';
    etiqueta.append(casilla);
    celda.prepend(etiqueta);
    celda.classList.add('waika-celda-seleccion');
    aislarDeLaFila(etiqueta);
  }
  casilla.checked = seleccion.has(proyecto.slug);
  if (casilla.checked) seleccion.set(proyecto.slug, proyecto);
  casilla.disabled = guardando;
  casilla.setAttribute('aria-label', `Seleccionar ${proyecto.nombre}`);
  fila.toggleAttribute('data-waika-marcada', casilla.checked);
  casilla.onchange = () => {
    if (casilla.checked) seleccion.set(proyecto.slug, proyecto);
    else seleccion.delete(proyecto.slug);
    fila.toggleAttribute('data-waika-marcada', casilla.checked);
    actualizarBarra();
  };
}

function mostrarAcciones(fila: HTMLElement) {
  const slug = fila.dataset.key!.slice(claveFila.length);
  const celda = fila.querySelector<HTMLElement>(`[data-key="${CSS.escape('oculto' + slug)}"]`);
  const valor = celda?.querySelector<HTMLElement>(':scope > span[id]');
  // Mientras Keystatic lee las fichas, sus celdas aún no contienen un booleano.
  if (!celda || !valor || !['true', 'false'].includes(valor.textContent || '')) return;
  const oculto = valor.textContent === 'true';
  const nombre = fila.querySelector(`[data-key="${CSS.escape('nombre' + slug)}"]`)?.textContent || slug;
  const proyecto = { slug, nombre, oculto };
  mostrarCasilla(fila, proyecto);
  const anterior = celda.querySelector<HTMLElement>('.waika-acciones');
  const etiqueta = `${oculto ? 'Mostrar' : 'Ocultar'} ${nombre} en la web`;
  if (anterior?.dataset.slug === slug && anterior.firstElementChild?.getAttribute('aria-label') === etiqueta) return;

  const acciones = document.createElement('div');
  acciones.className = 'waika-acciones';
  acciones.dataset.slug = slug;
  const ojo = boton(etiqueta, oculto ? 'oculto' : 'visible');
  const borrar = boton(`Eliminar ${nombre}`, 'papelera');
  ojo.disabled = borrar.disabled = guardando;
  acciones.append(ojo, borrar);
  valor.setAttribute('aria-label', oculto ? 'Oculto' : 'Visible');
  celda.classList.add('waika-celda-acciones');
  if (anterior) anterior.replaceWith(acciones);
  else celda.append(acciones);
  fila.addEventListener('keydown', entrarEnAcciones);

  aislarDeLaFila(acciones);
  ojo.addEventListener('click', () => void aplicar(oculto ? 'mostrar' : 'ocultar', [proyecto], ojo));
  borrar.addEventListener('click', () => void aplicar('eliminar', [proyecto], borrar));
}

function completarLista() {
  if (!enProyectos() || filtro !== location.search) {
    seleccion.clear();
    actualizarBarra();
    filtro = location.search;
  }
  if (!enProyectos()) return;
  if (refrescarAlVolver) {
    refrescarAlVolver = false;
    location.reload();
    return;
  }
  const cabecera = document.querySelector<HTMLElement>('[role="columnheader"][data-key="oculto"]');
  const tabla = cabecera?.closest<HTMLElement>('[role="grid"]');
  if (!tabla) return;
  const titulo = cabecera!.querySelector<HTMLElement>('span[title]');
  if (titulo && titulo.textContent !== 'Acciones') {
    titulo.textContent = 'Acciones';
    titulo.title = 'Ordenar por visibilidad';
    cabecera!.setAttribute('aria-label', 'Acciones. Ordenar por visibilidad');
  }
  tabla.querySelectorAll<HTMLElement>('[role="row"][data-key^="key:"]').forEach(mostrarAcciones);
  actualizarBarra();
  restaurarPosicion(tabla);
}

// Keystatic virtualiza las filas y navega entre colecciones sin cargar otro documento.
let frame = 0;
const observer = new MutationObserver(() => {
  if (frame || (!enProyectos() && !seleccion.size)) return;
  frame = requestAnimationFrame(() => { frame = 0; completarLista(); });
});
observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-sort', 'data-key'] });
completarLista();
if (import.meta.hot) import.meta.hot.dispose(() => { observer.disconnect(); cancelAnimationFrame(frame); });
