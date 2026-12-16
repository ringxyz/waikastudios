import { collection, config, fields, singleton } from '@keystatic/core';
import { colorDeMarca } from './src/components/cms/color-de-marca.ts';
import { imagenEditable } from './src/components/cms/imagen-editable.tsx';
import { paginasDeContenido } from './src/components/cms/paginas-texto.mjs';
import { fichasAplicaciones } from './src/components/cms/fichas-aplicaciones.ts';
import { paginasFaqYLegales } from './src/components/cms/faq-legales.ts';
import { distribucionPortada } from './src/components/cms/distribucion-portada.ts';
import { logosWeb } from './src/components/cms/logos-web.ts';

const { aplicaciones: textosAplicaciones, ...otrasPaginas } = paginasDeContenido;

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
  { label: 'Satoshi', value: 'satoshi' },
  { label: 'Arial', value: 'arial' },
  { label: 'Georgia', value: 'georgia' },
  { label: 'Fuente del dispositivo', value: 'sistema' },
] as const;

const escalasDeTitulo = [
  { label: 'Equilibrado', value: 'original' },
  { label: 'Más compacto', value: 'compacto' },
  { label: 'Más grande', value: 'grande' },
] as const;

export default config({
  storage: { kind: 'local' },
  locale: 'es-ES',
  ui: {
    brand: { name: 'Waika Studios' },
    navigation: {
      Aplicaciones: ['fichasAplicaciones', 'textosAplicaciones'],
      Portada: ['inicio', 'distribucionPortada'],
      Trabajos: ['proyectos', 'textosTrabajos', 'disenoTrabajos'],
      'Otras páginas': ['planes', 'briefing', 'paginaPreguntas', 'pagina404'],
      'Toda la web': ['estilosWeb', 'logosWeb', 'comunes'],
      'Páginas legales': ['paginaPrivacidad', 'paginaTerminos', 'paginaCookies'],
    },
  },
  collections: {
    fichasAplicaciones,
    proyectos: collection({
      label: 'Webs del portafolio',
      slugField: 'nombre',
      path: 'src/content/proyectos/*',
      format: { data: 'json' },
      previewUrl: '/trabajos#proyecto-{slug}',
      columns: ['nombre', 'orden', 'credito', 'oculto'],
      schema: {
        nombre: fields.slug({
          name: { label: 'Nombre del proyecto', validation: { isRequired: true } },
          slug: { label: 'Nombre en la dirección de la ficha' },
        }),
        imagen: imagenEditable({
          label: 'Captura de la web',
          directory: 'dist/media/proyectos',
          publicPath: '/media/proyectos/',
          validation: { isRequired: true },
        }, 'captura'),
        enlace: fields.url({
          label: 'Enlace para visitar la web',
          validation: { isRequired: true },
        }),
        descripcion: fields.text({
          label: 'Texto debajo del nombre',
          validation: { isRequired: true },
        }),
        alt: fields.text({
          label: 'Qué se ve en la captura',
          description: 'Esta descripción se lee en voz alta al usar un lector de pantalla.',
          validation: { isRequired: true },
        }),
        credito: fields.select({
          label: 'Para quién se hizo',
          options: [
            { label: 'Proyecto de demostración', value: 'demo' },
            { label: 'Cliente de Waika', value: 'directo' },
            { label: 'Colaboración para Lymbicorp', value: 'agencia' },
          ],
          defaultValue: 'directo',
        }),
        oculto: fields.checkbox({
          label: 'Ocultar en la web',
          description: 'Oculta el proyecto en Trabajos y en la portada. Puedes volver a mostrarlo en cualquier momento.',
          defaultValue: false,
        }),
        orden: fields.integer({
          label: 'Posición en Trabajos',
          description: 'La web con el número más bajo aparece primero.',
          defaultValue: 1000,
          validation: { isRequired: true, min: 0 },
        }),
        descripcionEn: fields.text({ label: 'Texto debajo del nombre en inglés (opcional)' }),
        altEn: fields.text({ label: 'Descripción de la captura en inglés (opcional)' }),
        sector: fields.select({
          label: 'Sector (opcional)',
          options: [
            { label: 'Salud', value: 'salud' },
            { label: 'Tecnología', value: 'tecnologia' },
            { label: 'Música y medios', value: 'musica' },
            { label: 'Gastronomía', value: 'gastronomia' },
            { label: 'Moda', value: 'moda' },
            { label: 'Otros', value: 'otros' },
          ],
          defaultValue: 'otros',
        }),
        resumen: fields.text({ label: 'Resumen para la vista previa (opcional)', multiline: true }),
        resumenEn: fields.text({ label: 'Resumen en inglés (opcional)', multiline: true }),
        alcance: fields.array(fields.text({ label: 'Etiqueta de alcance' }), {
          label: 'Etiquetas de alcance (opcional)',
          itemLabel: props => props.value || 'Alcance',
        }),
        alcanceEn: fields.array(fields.text({ label: 'Scope tag (English)' }), {
          label: 'Etiquetas de alcance en inglés (opcional)',
          itemLabel: props => props.value || 'Scope',
        }),
      },
    }),
  },
  singletons: {
    textosAplicaciones,
    ...otrasPaginas,
    ...paginasFaqYLegales,
    distribucionPortada,
    logosWeb,
    estilosWeb: singleton({
      label: 'Estilos de la web',
      path: 'src/config/estilos-web',
      format: { data: 'json' },
      previewUrl: '/',
      schema: {
        fuente: fields.select({
          label: 'Tipografía de toda la web',
          description: 'Se aplica a títulos, párrafos, menús, formularios y botones.',
          options: fuentes,
          defaultValue: 'satoshi',
        }),
        tamanoH1: fields.select({
          label: 'Tamaño del título principal (H1)',
          description: 'El tamaño se adapta al ancho de la pantalla.',
          options: escalasDeTitulo,
          defaultValue: 'original',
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
