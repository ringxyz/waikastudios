import { fields, singleton } from '@keystatic/core';
import { objetoDesplegable } from './grupos-editor.mjs';

function bilingue(label: string, multiline = false, required = true) {
  const campo = (idioma: string) => fields.text({
    label: idioma, multiline, ...(required ? { validation: { isRequired: true } } : {}),
  });
  return objetoDesplegable({ es: campo('Español'), en: campo('Inglés') }, { label });
}

function paginaLegal(label: string, ruta: string) {
  return singleton({
    label, previewUrl: '/' + ruta, path: 'src/config/paginas/' + ruta,
    format: { data: 'json' },
    schema: {
      titulo: bilingue('Encabezado de la página'),
      introduccion: bilingue('Texto bajo el encabezado', true),
      aviso: bilingue('Aviso destacado', true, false),
      secciones: fields.array(fields.object({
        titulo: bilingue('Título del apartado'),
        parrafos: fields.array(bilingue('Párrafo', true), {
          label: 'Párrafos', itemLabel: ({ fields }) => fields.es.value || 'Nuevo párrafo',
        }),
      }), {
        label: 'Apartados del documento', itemLabel: ({ fields }) => fields.titulo.fields.es.value || 'Nuevo apartado',
      }),
    },
  });
}

export const paginasFaqYLegales = {
  paginaPreguntas: singleton({
    label: 'Preguntas frecuentes', previewUrl: '/preguntas', path: 'src/config/paginas/preguntas',
    format: { data: 'json' },
    schema: {
      titulo: bilingue('Encabezado de la página'),
      introduccion: bilingue('Texto bajo el encabezado', true),
      preguntas: fields.array(fields.object({
        pregunta: bilingue('Pregunta'),
        respuesta: bilingue('Respuesta', true),
        siguiente: fields.select({
          label: 'Enlace debajo de la respuesta',
          description: 'Elige a dónde llevar a quien quiera dar el siguiente paso.',
          options: [
            { label: 'Sin enlace', value: 'ninguno' },
            { label: 'Calcular el precio de una web', value: 'precio' },
            { label: 'Consultar por una web', value: 'web' },
            { label: 'Consultar por una aplicación', value: 'apps' },
            { label: 'Consultar por redes sociales', value: 'social' },
            { label: 'Consultar por inteligencia artificial', value: 'ai' },
            { label: 'Elegir servicio', value: 'consulta' },
          ],
          defaultValue: 'ninguno',
        }),
        enPortada: fields.checkbox({ label: 'Mostrar también en la portada', defaultValue: false }),
      }), {
        label: 'Preguntas y respuestas',
        itemLabel: ({ fields }) => fields.pregunta.fields.es.value || 'Nueva pregunta',
      }),
      llamada: bilingue('Texto sobre el botón del final'),
    },
  }),
  paginaPrivacidad: paginaLegal('Aviso de privacidad', 'privacidad'),
  paginaTerminos: paginaLegal('Condiciones de uso', 'terminos'),
  paginaCookies: paginaLegal('Cookies y preferencias', 'cookies'),
};
