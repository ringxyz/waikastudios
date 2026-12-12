import { defineMiddleware } from 'astro:middleware';
import { editarPagina, leerContenido } from './contenido/sitio.mjs';

export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  if (!import.meta.env.DEV || !response.ok) return response;
  let html: string;
  if (/^\/keystatic(?:\/|$)/.test(url.pathname) && response.headers.get('content-type')?.includes('text/html')) {
    // Load on all editor routes so client-side navigation to the collection also gets its actions.
    html = await response.text() + '<script type="module" src="/src/components/cms/lista-proyectos.ts"></script>';
  } else if (/^\/trabajos\/?$/.test(url.pathname)) {
    html = await editarPagina(await response.text(), 'trabajos.html', await leerContenido());
  } else {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(html, { status: response.status, headers });
});
