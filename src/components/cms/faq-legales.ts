import { fields, singleton } from '@keystatic/core';

function bilingue(label: string, multiline = false) {
  const campo = (idioma: string) => fields.text({
    label: idioma, multiline, validation: { isRequired: true },
  });
  return fields.object({ es: campo('Español'), en: campo('Inglés') }, { label });
}

function paginaLegal(label: string, ruta: string) {
  return singleton({
    label, previewUrl: '/' + ruta, path: 'src/config/paginas/' + ruta,
    format: { data: 'json' },
    schema: {
      titulo: bilingue('Título de la página'),
      introduccion: bilingue('Introducción', true),
      aviso: bilingue('Aviso destacado', true),
      secciones: fields.array(fields.object({
        titulo: bilingue('Título de sección'),
        parrafos: fields.array(bilingue('Párrafo', true), {
          label: 'Párrafos', itemLabel: ({ fields }) => fields.es.value || 'Nuevo párrafo',
        }),
      }), {
        label: 'Secciones', itemLabel: ({ fields }) => fields.titulo.fields.es.value || 'Nueva sección',
      }),
    },
  });
}

export const paginasFaqYLegales = {
  paginaPreguntas: singleton({
    label: 'Preguntas frecuentes', previewUrl: '/preguntas', path: 'src/config/paginas/preguntas',
    format: { data: 'json' },
    schema: {
      titulo: bilingue('Título de la página'),
      introduccion: bilingue('Introducción', true),
      llamada: bilingue('Título de la llamada final'),
      preguntas: fields.array(fields.object({
        pregunta: bilingue('Pregunta'),
        respuesta: bilingue('Respuesta', true),
        enPortada: fields.checkbox({ label: 'Mostrar también en la portada', defaultValue: false }),
      }), {
        label: 'Preguntas en orden de aparición',
        itemLabel: ({ fields }) => fields.pregunta.fields.es.value || 'Nueva pregunta',
      }),
    },
  }),
  paginaPrivacidad: paginaLegal('Aviso de privacidad', 'privacidad'),
  paginaTerminos: paginaLegal('Condiciones de uso', 'terminos'),
  paginaCookies: paginaLegal('Cookies y preferencias', 'cookies'),
};
