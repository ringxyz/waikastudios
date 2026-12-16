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
      label: 'Captura de pantalla principal',
      description: 'Muestra visual sin datos personales ni de clientes (formato recomendado 16:10).',
      directory: 'dist/media/aplicaciones',
      publicPath: '/media/aplicaciones/',
      validation: { isRequired: true },
    }, 'captura'),
    tipoAcceso: fields.select({
      label: 'Tipo de acceso',
      description: 'Indica si cuenta con una demo pública o es una herramienta interna privada.',
      options: [
        { label: 'Demo pública', value: 'demo' },
        { label: 'Herramienta privada', value: 'privada' },
      ],
      defaultValue: 'privada',
    }),
    enlace: {
      ...enlaceOpcional,
      validate(valor: string | null) {
        if (valor && !esEnlaceWeb(valor)) throw new Error('Introduce una dirección http:// o https:// válida.');
        return valor || null;
      },
    },
    tipo: fields.text({ label: 'Tipo de aplicación', validation: { isRequired: true } }),
    descripcion: fields.text({ label: 'Descripción', multiline: true, validation: { isRequired: true } }),
    alt: fields.text({
      label: 'Descripción de la captura',
      description: 'Describe lo que se ve para quien usa un lector de pantalla.',
      validation: { isRequired: true },
    }),
    capacidades: fields.array(
      fields.object({
        es: fields.text({ label: 'Capacidad (español)', validation: { isRequired: true } }),
        en: fields.text({ label: 'Capacidad (inglés)', validation: { isRequired: true } }),
      }),
      {
        label: 'Capacidades clave',
        description: 'Puntos breves sobre lo que resuelve la aplicación (se muestran en la ficha y en el panel de detalles).',
        itemLabel: props => props.fields.es.value || 'Capacidad',
        validation: { length: { max: 6 } },
      },
    ),
    galeria: fields.array(
      fields.object({
        imagen: imagenEditable({
          label: 'Captura adicional',
          description: 'Captura sin datos personales ni de clientes.',
          directory: 'dist/media/aplicaciones',
          publicPath: '/media/aplicaciones/',
          validation: { isRequired: true },
        }, 'captura'),
        etiquetaEs: fields.text({ label: 'Etiqueta de vista (español)', validation: { isRequired: true } }),
        etiquetaEn: fields.text({ label: 'Etiqueta de vista (inglés)', validation: { isRequired: true } }),
        altEs: fields.text({ label: 'Descripción de la captura (español)', validation: { isRequired: true } }),
        altEn: fields.text({ label: 'Descripción de la captura (inglés)', validation: { isRequired: true } }),
      }),
      {
        label: 'Galería de pantallas (opcional)',
        description: 'Hasta 3 pantallas adicionales para explorar en el panel de detalles.',
        itemLabel: props => props.fields.etiquetaEs.value || 'Pantalla',
        validation: { length: { max: 3 } },
      },
    ),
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
