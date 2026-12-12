// Las acciones de la lista usan el mismo árbol, archivos y permisos que el editor local.
type Archivo = { type: string; path: string; sha: string };
type Escritura = { path: string; contents: string };
type Ficha = { oculto?: boolean; imagen?: string };
type Inicio = { proyectosDestacados?: string[]; proyectosCabecera?: string[] };
type Proyecto = { slug: string; archivo: Archivo; ficha: Ficha };
type Cambios = { escrituras: Escritura[]; borrados: string[]; vigilar?: string[]; comprobarCatalogo?: boolean };
type Arbol = Map<string, Archivo>;

const api = '/api/keystatic';
const cabeceras = { 'no-cors': '1' };
const rutaInicio = 'src/content-web/inicio.json';
const esFicha = (ruta: string) => /^src\/content\/proyectos\/[^/]+\.json$/.test(ruta);

async function leerArbol(): Promise<Arbol> {
  const respuesta = await fetch(`${api}/tree`, { headers: cabeceras, cache: 'no-store' });
  if (!respuesta.ok) throw new Error('No se pudo leer la lista de proyectos.');
  const entradas: Archivo[] = await respuesta.json();
  return new Map(entradas.filter(entrada => entrada.type === 'blob').map(entrada => [entrada.path, entrada]));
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

async function editar(slugs: readonly string[], preparar: (proyectos: Proyecto[], arbol: Arbol) => Cambios | Promise<Cambios>) {
  const seleccion = [...new Set(slugs)];
  if (!seleccion.length) return;
  if (seleccion.some(slug => !slug || /[/\\]/.test(slug) || slug === '.' || slug === '..')) {
    throw new Error('La selección contiene una ficha no válida.');
  }
  // Dos pestañas pueden editar las mismas fichas o la misma selección de portada.
  await navigator.locks.request('waika-lista-proyectos', async () => {
    const arbol = await leerArbol();
    const archivos = seleccion.map(slug => {
      const archivo = arbol.get(`src/content/proyectos/${slug}.json`);
      if (!archivo) throw new Error(`El proyecto «${slug}» ya no está en la lista. Actualiza la página.`);
      return { slug, archivo };
    });
    const proyectos = await Promise.all(archivos.map(async proyecto => ({
      ...proyecto, ficha: await leerJson<Ficha>(proyecto.archivo),
    })));
    const { escrituras, borrados, vigilar = [], comprobarCatalogo } = await preparar(proyectos, arbol);
    if (!escrituras.length && !borrados.length) return;

    // El guardado local nativo no admite precondiciones. Detecta ediciones de otras
    // pantallas desde la lectura de las fichas antes de enviar el único cambio.
    const actual = await leerArbol();
    const rutas = [...archivos.map(({ archivo }) => archivo.path), ...borrados, ...vigilar];
    if (comprobarCatalogo) rutas.push(...[...arbol.keys(), ...actual.keys()].filter(esFicha));
    if (rutas.some(ruta => actual.get(ruta)?.sha !== arbol.get(ruta)?.sha)) {
      throw new Error('La selección ha cambiado. Actualiza la lista y vuelve a intentarlo.');
    }
    await guardar(escrituras, borrados);
  });
}

export function cambiarVisibilidad(slugs: readonly string[], oculto: boolean) {
  return editar(slugs, proyectos => ({
    escrituras: proyectos.filter(({ ficha }) => (ficha.oculto === true) !== oculto)
      .map(({ archivo, ficha }) => escritura(archivo.path, { ...ficha, oculto })),
    borrados: [],
  }));
}

export function eliminarProyectos(slugs: readonly string[]) {
  return editar(slugs, async (proyectos, arbol) => {
    const capturas = new Map<string, string>();
    for (const { slug, archivo, ficha } of proyectos) {
      const directorio = `/media/proyectos/${slug}/`;
      if (ficha.imagen?.startsWith(directorio) && /^imagen\.[a-z0-9]+$/i.test(ficha.imagen.slice(directorio.length))) {
        if (arbol.has('dist' + ficha.imagen)) capturas.set(archivo.path, ficha.imagen);
      }
    }
    // Las fichas antiguas pueden compartir una foto guardada en la carpeta de su dueño.
    const compartidas = new Set<string>();
    if (capturas.size) {
      const elegidas = new Set(proyectos.map(({ archivo }) => archivo.path));
      const restantes = [...arbol.values()].filter(archivo => esFicha(archivo.path) && !elegidas.has(archivo.path));
      const otrasFichas = await Promise.all(restantes.map(archivo => leerJson<Ficha>(archivo)));
      for (const ficha of otrasFichas) {
        if (ficha.imagen) compartidas.add(ficha.imagen.split(/[?#]/, 1)[0]);
      }
    }
    const borrados: string[] = [];
    for (const { archivo } of proyectos) {
      const captura = capturas.get(archivo.path);
      if (captura && !compartidas.has(captura)) borrados.push('dist' + captura);
      borrados.push(archivo.path);
    }
    const escrituras: Escritura[] = [];
    const portada = arbol.get(rutaInicio);
    if (portada) {
      const inicio = await leerJson<Inicio>(portada);
      const eliminados = new Set(proyectos.map(({ slug }) => slug));
      const limpio = { ...inicio };
      for (const campo of ['proyectosDestacados', 'proyectosCabecera'] as const) {
        const lista = inicio[campo];
        if (lista) limpio[campo] = lista.filter(slug => !eliminados.has(slug));
      }
      if (JSON.stringify(limpio) !== JSON.stringify(inicio)) escrituras.push(escritura(rutaInicio, limpio));
    }
    return { escrituras, borrados, vigilar: [rutaInicio], comprobarCatalogo: capturas.size > 0 };
  });
}
