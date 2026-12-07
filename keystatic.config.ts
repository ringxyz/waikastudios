import { collection, config, fields, singleton } from '@keystatic/core';
import { colorDeMarca } from './src/components/cms/color-de-marca.ts';
import { paginasDeContenido } from './src/components/cms/paginas-texto.mjs';
import { paginasFaqYLegales } from './src/components/cms/faq-legales.ts';
import { distribucionPortada } from './src/components/cms/distribucion-portada.ts';
import { logosWeb } from './src/components/cms/logos-web.ts';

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

const fuentes = [
  { label: 'Manrope', value: 'manrope' },
  { label: 'Playfair Display', value: 'playfair' },
  { label: 'Arial', value: 'arial' },
  { label: 'Georgia', value: 'georgia' },
  { label: 'Fuente del dispositivo', value: 'sistema' },
] as const;

const fuentesGenerales = [{ label: 'Diseño original', value: 'original' }, ...fuentes] as const;
const fuentesDeEncabezado = [{ label: 'Usar la fuente de títulos', value: 'heredar' }, ...fuentes] as const;
const escalasDeTitulo = [
  { label: 'Original', value: 'original' },
  { label: 'Más compacto', value: 'compacto' },
  { label: 'Más grande', value: 'grande' },
] as const;

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'Waika Studios' },
    navigation: {
      Páginas: ['inicio', 'textosTrabajos', 'aplicaciones', 'planes', 'briefing', 'paginaPreguntas', 'pagina404'],
      Portafolio: ['proyectos'],
      'Diseño y elementos comunes': ['comunes', 'distribucionPortada', 'disenoTrabajos', 'estilosWeb', 'logosWeb'],
      'Información legal': ['paginaPrivacidad', 'paginaTerminos', 'paginaCookies'],
    },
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
    ...paginasDeContenido,
    ...paginasFaqYLegales,
    distribucionPortada,
    logosWeb,
    estilosWeb: singleton({
      label: 'Estilos de la web',
      path: 'src/config/estilos-web',
      format: { data: 'json' },
      previewUrl: '/',
      schema: {
        fuenteCuerpo: fields.select({
          label: 'Fuente del texto general',
          options: fuentesGenerales,
          defaultValue: 'original',
        }),
        fuenteTitulos: fields.select({
          label: 'Fuente de los títulos',
          options: fuentesGenerales,
          defaultValue: 'original',
        }),
        fuenteH1: fields.select({
          label: 'Fuente del título principal (H1)',
          options: fuentesDeEncabezado,
          defaultValue: 'heredar',
        }),
        tamanoH1: fields.select({
          label: 'Tamaño del título principal (H1)',
          description: 'El tamaño se adapta al ancho de la pantalla.',
          options: escalasDeTitulo,
          defaultValue: 'original',
        }),
        fuenteH2: fields.select({
          label: 'Fuente de los títulos de sección (H2)',
          options: fuentesDeEncabezado,
          defaultValue: 'heredar',
        }),
        tamanoH2: fields.select({
          label: 'Tamaño de los títulos de sección (H2)',
          options: escalasDeTitulo,
          defaultValue: 'original',
        }),
        colorPrincipal: colorDeMarca(
          'Color principal',
          'Color de acento en los elementos destacados. Elige una muestra o escribe un código HEX.',
          '#9bd22d',
        ),
        colorSecundario: colorDeMarca(
          'Color secundario',
          'Color de los botones y enlaces destacados. Elige una muestra o escribe un código HEX.',
          '#527500',
        ),
      },
    }),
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
