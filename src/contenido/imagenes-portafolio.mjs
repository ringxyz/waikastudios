import { existsSync } from 'node:fs';
import { join } from 'node:path';

const ANCHOS_PORTAFOLIO = [400, 800, 1280];

export const SIZES_TRABAJOS = '(max-width: 520px) 100vw, 50vw';
export const SIZES_COVERFLOW = '(max-width: 520px) 82vw, (max-width: 860px) 72vw, 610px';

export function imagenesPortafolio(slug, imagenOriginal, raiz = process.cwd()) {
  const rutaCms = `/media/proyectos/${slug}/imagen.webp`;
  if (imagenOriginal !== rutaCms) {
    return { src: imagenOriginal, srcset: undefined };
  }
  const variantes = ANCHOS_PORTAFOLIO.map(ancho => ({
    ancho,
    url: `/media/portfolio/${slug}-${ancho}.webp`,
    archivo: join(raiz, 'dist', 'media', 'portfolio', `${slug}-${ancho}.webp`),
  }));
  if (!variantes.every(variante => existsSync(variante.archivo))) {
    return { src: imagenOriginal, srcset: undefined };
  }
  return {
    src: `/media/portfolio/${slug}-800.webp`,
    srcset: variantes.map(variante => `${variante.url} ${variante.ancho}w`).join(', '),
  };
}
