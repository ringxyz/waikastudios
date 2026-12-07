// Las acciones de la lista usan el mismo árbol, archivos y permisos que el editor local.
type Archivo = { type: string; path: string; sha: string };
type Escritura = { path: string; contents: string };
type Ficha = { oculto?: boolean; imagen?: string };
type Inicio = { proyectosDestacados?: string[] };

const api = '/api/keystatic';
const cabeceras = { 'no-cors': '1' };
const rutaInicio = 'src/content-web/inicio.json';

async function leerArbol(): Promise<Archivo[]> {
  const respuesta = await fetch(`${api}/tree`, { headers: cabeceras, cache: 'no-store' });
  if (!respuesta.ok) throw new Error('No se pudo leer la lista de proyectos.');
  return respuesta.json();
}

async function leerJson<T>(archivo: Archivo): Promise<T> {
  const ruta = archivo.path.split('/').map(encodeURIComponent).join('/');
  const respuesta = await fetch(`${api}/blob/${archivo.sha}/${ruta}`, { headers: cabeceras, cache: 'no-store' });
  if (!respuesta.ok) throw new Error('La ficha ha cambiado. Actualiza la lista y vuelve a intentarlo.');
  return respuesta.json();
}

function escritura(path: string, datos: unknown): Escritura {
  const bytes = new TextEncoder().encode(JSON.stringify(datos, null, 2) + '\n');
  return { path, contents: btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join('')) };
}

async function guardar(additions: Escritura[], rutasEliminadas: string[]) {
  const respuesta = await fetch(`${api}/update`, {
    method: 'POST',
    headers: { ...cabeceras, 'Content-Type': 'application/json' },
    body: JSON.stringify({ additions, deletions: rutasEliminadas.map(path => ({ path })) }),
  });
  if (!respuesta.ok) throw new Error('Keystatic no pudo guardar el cambio. Actualiza la lista para comprobar la ficha.');
}

async function editar(slug: string, accion: (archivo: Archivo, arbol: Archivo[]) => Promise<void>) {
  if (!slug || /[/\\]/.test(slug) || slug === '.' || slug === '..') throw new Error('La ficha no es válida.');
  // Dos pestañas pueden borrar proyectos de la misma selección de portada.
  await navigator.locks.request('waika-lista-proyectos', async () => {
    const arbol = await leerArbol();
    const archivo = arbol.find(entrada => entrada.path === `src/content/proyectos/${slug}.json` && entrada.type === 'blob');
    if (!archivo) throw new Error('Este proyecto ya no está en la lista. Actualiza la página.');
    await accion(archivo, arbol);
  });
}

export function cambiarVisibilidad(slug: string, oculto: boolean) {
  return editar(slug, async archivo => {
    const ficha = await leerJson<Ficha>(archivo);
    if ((ficha.oculto === true) !== oculto) await guardar([escritura(archivo.path, { ...ficha, oculto })], []);
  });
}

export function eliminarProyecto(slug: string) {
  return editar(slug, async (archivo, arbol) => {
    const ficha = await leerJson<Ficha>(archivo);
    const rutas = [archivo.path];
    const directorio = `/media/proyectos/${slug}/`;
    if (ficha.imagen?.startsWith(directorio) && /^imagen\.[a-z0-9]+$/i.test(ficha.imagen.slice(directorio.length))) {
      const rutaImagen = 'dist' + ficha.imagen;
      if (arbol.some(entrada => entrada.type === 'blob' && entrada.path === rutaImagen)) rutas.push(rutaImagen);
    }
    const cambios: Escritura[] = [];
    const portada = arbol.find(entrada => entrada.path === rutaInicio && entrada.type === 'blob');
    if (portada) {
      const inicio = await leerJson<Inicio>(portada);
      if (inicio.proyectosDestacados?.includes(slug)) {
        cambios.push(escritura(rutaInicio, { ...inicio, proyectosDestacados: inicio.proyectosDestacados.filter(id => id !== slug) }));
      }
    }
    await guardar(cambios, rutas);
  });
}
