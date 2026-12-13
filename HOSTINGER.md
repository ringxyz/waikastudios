# Publicar en Hostinger

Este repositorio está preparado para importarse como aplicación Node.js.

## Acceder al editor

En las páginas con el pie completo, el extremo derecho de la fila de enlaces contiene un acceso transparente a `/keystatic`. También se puede recorrer con el teclado. Solo el editor se carga con los permisos de conexión de Keystatic Cloud. El acceso a los archivos depende de la cuenta autorizada en el equipo de Waika.

La versión para Hostinger se compila con Vite desde `src/editor/panel.tsx` y reutiliza los formularios de Keystatic. Guarda el contenido en GitHub. El acceso comienza en la rama `edicion`. Antes de modificar contenido, comprueba la rama en el panel y el correo de autor en Keystatic Cloud, ya que el historial de este repositorio es público. Mantén el acceso de la aplicación limitado a `ringxyz/waikastudios`. No copies secretos en el código del panel.

Guardar en `edicion` no publica. Para publicar, revisa las diferencias con `main`, integra los cambios de contenido en una copia actualizada del proyecto, ejecuta `npm run build` y `npm test` y revisa la vista previa. Incluye la salida de `dist` en la versión que se publique en `main`. Sincroniza `edicion` con la versión publicada conservando los borradores pendientes.

## Preparar los cambios guardados en Keystatic

En la rama `waika/trabajos-local`, `npm run dev` abre la web local y su [panel de Keystatic](http://127.0.0.1:4321/keystatic). Para preparar una versión con el contenido, los estilos y los logos guardados, ejecuta `npm run preparar:publicacion` desde la carpeta del proyecto. El comando compila Astro, comprueba las diez páginas y reúne el servidor Node, el Worker y los archivos públicos en `.publicacion-local/`. Este paso sólo escribe en el ordenador.

La carpeta generada es una aplicación Node independiente. En Windows puedes ensayarla ejecutando `npm start` dentro de esa carpeta con `$env:WAIKA_BIND_ADDRESS='127.0.0.1'` y un puerto local disponible en `$env:PORT`. La edición directa del disco y las acciones rápidas de selección múltiple pertenecen al entorno local de Astro.

Para publicar por Git desde main, usa `npm run build` con las dependencias de desarrollo instaladas. Este paso local genera y comprueba la versión de Astro y actualiza las páginas, estilos y scripts generados en `dist`. Las plantillas se editan en `src/plantillas/`, Proyectos en `src/pages/trabajos.astro` y los contenidos en Keystatic. Conserva los archivos multimedia de dist. Revisa y guarda en Git los fuentes y la salida juntos. El servidor sirve dist sin necesitar el editor. Tras el despliegue comprueba en el dominio la versión del CSS y los proyectos visibles.

Configuración de Hostinger:

- Repositorio: `ringxyz/waikastudios`
- Rama: `main`
- Comando de instalación: `npm install`
- Comando de inicio: `npm start`
- Versión de Node.js: 24 LTS (o 22 LTS mientras Hostinger complete la actualización)
- Puerto: el que proporcione Hostinger mediante `PORT`
- Carpeta pública: no hace falta configurarla; `server.js` sirve `dist`

Variables que deben añadirse en el panel de Hostinger, nunca en GitHub:

- `FORM_SIGNING_SECRET`: cadena aleatoria larga para firmar los desafíos del formulario.
- `MAKE_ONBOARDING_WEBHOOK_URL`: URL del webhook de Make que recibe el briefing.
- `PILOT_INTAKE_TOKEN` debe coincidir en la web y el CRM de operaciones. Al publicar cualquiera de los dos, conserva la variable en Hostinger. Si falta en el CRM, el servidor desactiva la recepción y devuelve 404 antes de crear la oportunidad.
- `ANTHROPIC_API_KEY`: clave privada para el chatbot; solo se usa en el servidor.
- `ANTHROPIC_MODEL`: modelo activo de Claude, por defecto `claude-sonnet-5`.
- `PUBLIC_SITE_ORIGIN`: origen público exacto, por ejemplo `https://tudominio.com`.
- `TRUST_HOSTINGER_CDN`: cambiar a `true` solo cuando el tráfico entre al servidor a través del CDN de Hostinger; entonces se usa la IP que Hostinger añade al final de `X-Forwarded-For`.

No subas `.env` ni claves reales. `.env.example` solo documenta los nombres necesarios. La web registra el contacto y el proyecto en el CRM antes de entregar las respuestas a Make. El escenario envía el aviso y el acuse antes del análisis y del archivo en Drive. El 200 de la web confirma la aceptación del webhook, no la llegada al buzón.

Tras cada despliegue revisa los accesos del CRM a `POST /api/intake/lead` y los registros de ejecución de la web. Un alta nueva devuelve 201 y un reintento de la misma oportunidad devuelve 200. Las incidencias usan referencias WK sin datos de contacto. Si la web responde 202, conserva el borrador. Reintenta el aviso solo si figura como rechazado. Si se perdió la respuesta o se reinició el servidor, comprueba Make y el buzón antes de reprocesar. El CRM solo recibe datos de contacto y clasificación, así que las respuestas completas dependen de la entrega a Make.

## Cierre SEO antes del lanzamiento

El dominio definitivo aún no está configurado. `PUBLIC_SITE_ORIGIN` debe ser el origen HTTPS elegido, sin ruta, consulta ni fragmento (por ejemplo, `https://www.tudominio.com`). El servidor usa ese valor para canonicals, Open Graph, JSON-LD, `robots.txt` y `sitemap.xml`; también redirige los otros hosts HTTPS a esa variante. Mientras el origen canónico no esté configurado, la vista previa y cualquier host no coincidente se sirven con `X-Robots-Tag: noindex` para evitar que compitan con el sitio final.

Una vez asignado el dominio y comprobado el SSL:

1. Verificar desde fuera del hosting que HTTP pasa a HTTPS y que `www`/sin `www` redirigen a la variante elegida.
2. Comprobar en la URL pública `/robots.txt`, `/sitemap.xml`, canonicals, `X-Robots-Tag`, el 404 y la imagen social. El sitemap debe listar solo inicio, presupuesto, proyectos y preguntas.
3. Crear una propiedad **Dominio** en Google Search Console y verificarla con el TXT que proporciona Search Console en el DNS del dominio.
4. Enviar `https://<dominio-canónico>/sitemap.xml` en Search Console; inspeccionar las cuatro páginas públicas, comprobar la canonical seleccionada y solicitar rastreo cuando todo responda bien.
5. Dar de alta el dominio en Bing Webmaster Tools (verificación DNS o importación desde Search Console) y enviar el mismo sitemap.
6. Medir la portada y las páginas principales con PageSpeed Insights en móvil y escritorio. Revisar Core Web Vitals en Search Console cuando haya datos de usuarios; una prueba de laboratorio no garantiza métricas de campo.
7. Volver a revisar cobertura/indexación y errores después del rastreo. Enviar un sitemap o pedir indexación no garantiza que un buscador indexe una página.

El alta en Search Console/Bing y la verificación pública quedan pendientes hasta conocer el dominio definitivo y tener acceso a su DNS/cuentas. La autoridad del dominio tampoco se obtiene por una configuración técnica ni puede garantizarse: dependerá de contenido útil, reputación y enlaces legítimos a lo largo del tiempo.

## Bloqueos de producción que no debe ocultar el lanzamiento

- **Antispam y costes:** el rate limit y la deduplicación actuales residen en memoria del proceso; sirven como defensa auxiliar, no como límite compartido entre reinicios o instancias. Antes de abrir el briefing/chat al público, configurar una capa persistente/perimetral, verificación Turnstile en servidor y límites de gasto del proveedor de IA. No se han configurado ni probado desde este repo.
- **Make:** el Worker envía clave de idempotencia, pero el escenario debe verificar una firma/timestamp y deduplicar en almacenamiento persistente. Una URL privada del webhook por sí sola no sustituye esa validación.
- **Privacidad/legal:** confirmar responsable legal y domicilio, proveedores/subencargados, transferencias y plazo de conservación del briefing; pedir revisión legal de los textos finales.
- **Contenido SEO:** confirmar los datos de organización y activar el dominio canónico antes de indexar. La web en inglés comparte actualmente las mismas URLs y no constituye una versión SEO inglesa independiente.
- **Muestras de aplicaciones:** `/aplicaciones` conserva marcadores de captura pendiente, por eso no está en el sitemap ni se indexa. Sustituirlos por capturas reales y revisadas para ocultar datos personales antes de habilitar su indexación.
- La web sirve Satoshi desde su propio dominio. Astro y npm start preparan los WOFF2 y su licencia desde [Fontshare](https://www.fontshare.com/fonts/satoshi) al iniciar una copia nueva. Para trabajar sin red se puede definir SATOSHI_ZIP con la ruta al paquete oficial. La carpeta dist/fonts/satoshi se incluye en el paquete de alojamiento y queda fuera de Git.
- **Verificación real:** esta lista describe preparación del repo; no prueba la respuesta del dominio, las cabeceras que entregue el CDN ni la propiedad en Search Console.
