import { collection, fields } from '@keystatic/core';
import { objetoDesplegable } from './grupos-editor.mjs';
import { imagenEditable } from './imagen-editable.tsx';
import { esEnlaceWeb } from '../../content-web/enlace-web.mjs';

const enlaceOpcional = fields.url({
  label: 'Enlace a la aplicación',
  description: 'Si quieres mostrar un enlace, escribe su dirección completa, empezando por https:// o http://.',
});

export const fichasAplicaciones = collection({
  label: 'Fichas de aplicaciones',
  slugField: 'nombre',
  path: 'src/content/aplicaciones/*',
  format: { data: 'json' },
  previewUrl: '/aplicaciones#aplicacion-{slug}',
  columns: ['nombre', 'tipo', 'orden'],
  schema: {
    nombre: fields.slug({
      name: { label: 'Nombre de la aplicación', validation: { isRequired: true } },
      slug: { label: 'Nombre en la dirección de la ficha' },
    }),
    captura: imagenEditable({
      label: 'Captura de pantalla',
      description: 'Si la dejas vacía se muestra el aviso de captura pendiente.',
      directory: 'dist/media/aplicaciones', publicPath: '/media/aplicaciones/',
    }, 'captura'),
    enlace: {
      ...enlaceOpcional,
      validate(valor: string | null) {
        if (valor && !esEnlaceWeb(valor)) throw new Error('Introduce una dirección http:// o https:// válida.');
        return valor || null;
      },
    },
    tipo: fields.text({ label: 'Tipo de aplicación', validation: { isRequired: true } }),
    descripcion: fields.text({ label: 'Descripción', multiline: true, validation: { isRequired: true } }),
    alt: fields.text({ label: 'Descripción de la captura', description: 'Describe lo que se ve para quien usa un lector de pantalla.' }),
    orden: fields.integer({
      label: 'Orden en la página', description: 'Los números menores aparecen primero.',
      defaultValue: 1000, validation: { isRequired: true, min: 0 },
    }),
    ingles: objetoDesplegable({
      nombre: fields.text({ label: 'Nombre en inglés' }),
      tipo: fields.text({ label: 'Tipo en inglés' }),
      descripcion: fields.text({ label: 'Descripción en inglés', multiline: true }),
      alt: fields.text({ label: 'Descripción de la captura en inglés' }),
    }, { label: 'Traducción al inglés', description: 'Deja un campo vacío para usar el texto español.' }),
  },
});
