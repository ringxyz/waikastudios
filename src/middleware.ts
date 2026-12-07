import { defineMiddleware } from 'astro:middleware';
import { editarPagina, leerContenido } from './contenido/sitio.mjs';

// Legacy HTML is served by Vite. Trabajos is the page rendered directly by Astro.
export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  if (!import.meta.env.DEV || !/^\/trabajos\/?$/.test(url.pathname) || !response.ok) return response;
  const html = await editarPagina(await response.text(), 'trabajos.html', await leerContenido());
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(html, { status: response.status, headers });
});
