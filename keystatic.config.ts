import { collection, config, fields } from '@keystatic/core';

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'Waika Studios' } },
  collections: {
    proyectos: collection({
      label: 'Proyectos',
      slugField: 'nombre',
      path: 'src/content/proyectos/*',
      format: { data: 'json' },
      columns: ['nombre', 'orden', 'credito'],
      schema: {
        nombre: fields.slug({
          name: { label: 'Nombre del proyecto', validation: { isRequired: true } },
          slug: { label: 'Identificador' },
        }),
        descripcion: fields.text({
          label: 'Descripción breve en español',
          validation: { isRequired: true },
        }),
        descripcionEn: fields.text({ label: 'Descripción breve en inglés' }),
        imagen: fields.image({
          label: 'Imagen del proyecto',
          directory: 'dist/media/proyectos',
          publicPath: '/media/proyectos/',
          validation: { isRequired: true },
        }),
        alt: fields.text({
          label: 'Texto alternativo en español',
          validation: { isRequired: true },
        }),
        altEn: fields.text({ label: 'Texto alternativo en inglés' }),
        enlace: fields.url({
          label: 'Enlace al proyecto',
          validation: { isRequired: true },
        }),
        credito: fields.select({
          label: 'Crédito',
          options: [
            { label: 'Cliente de Waika', value: 'directo' },
            { label: 'Colaboración para Lymbicorp', value: 'agencia' },
          ],
          defaultValue: 'directo',
        }),
        orden: fields.integer({
          label: 'Orden en el portafolio',
          description: 'Los números menores aparecen primero.',
          defaultValue: 1000,
          validation: { isRequired: true, min: 0 },
        }),
      },
    }),
  },
});
