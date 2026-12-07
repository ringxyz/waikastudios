import { collection, config, fields, singleton } from '@keystatic/core';

const alturasDeImagen = [
  { label: 'Compacta', value: 'compacta' },
  { label: 'Original', value: 'actual' },
  { label: 'Alta', value: 'alta' },
] as const;

const espaciosEntreFichas = [
  { label: 'Compacto', value: 'compacto' },
  { label: 'Original', value: 'actual' },
  { label: 'Amplio', value: 'amplio' },
] as const;

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Waika Studios' },
    navigation: { Contenido: ['proyectos', 'disenoTrabajos'] },
  },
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
  singletons: {
    disenoTrabajos: singleton({
      label: 'Diseño de Trabajos',
      path: 'src/config/diseno-trabajos',
      format: { data: 'json' },
      previewUrl: '/trabajos',
      schema: {
        columnasEscritorio: fields.select({
          label: 'Columnas en escritorio',
          options: [
            { label: 'Una columna', value: '1' },
            { label: 'Dos columnas', value: '2' },
            { label: 'Tres columnas', value: '3' },
          ],
          defaultValue: '2',
        }),
        imagenEscritorio: fields.select({
          label: 'Altura de las imágenes en escritorio',
          options: alturasDeImagen,
          defaultValue: 'actual',
        }),
        espacioEscritorio: fields.select({
          label: 'Espacio entre fichas en escritorio',
          options: espaciosEntreFichas,
          defaultValue: 'actual',
        }),
        columnasMovil: fields.select({
          label: 'Columnas en móvil',
          options: [
            { label: 'Una columna', value: '1' },
            { label: 'Dos columnas', value: '2' },
          ],
          defaultValue: '1',
        }),
        imagenMovil: fields.select({
          label: 'Altura de las imágenes en móvil',
          options: alturasDeImagen,
          defaultValue: 'actual',
        }),
        espacioMovil: fields.select({
          label: 'Espacio entre fichas en móvil',
          options: espaciosEntreFichas,
          defaultValue: 'actual',
        }),
      },
    }),
  },
});
