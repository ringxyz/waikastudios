import { fields, singleton } from '@keystatic/core';
import { campoDeTexto, paginasDeTexto } from '../../content-web/catalogo.mjs';

function camposBilingues(campos) {
  return Object.fromEntries(Object.entries(campos).map(([clave, label]) => {
    const multiline = /descripción|condiciones|aviso|introducción|bienvenida|ayuda|consentimiento/i.test(label);
    return [campoDeTexto(clave), fields.object({
      es: fields.text({ label: 'Español', multiline, validation: { isRequired: true } }),
      en: fields.text({ label: 'Inglés', multiline, validation: { isRequired: true } }),
    }, { label, layout: [6, 6] })];
  }));
}

function paginaDeTexto(id, pagina) {
  const schema = Object.fromEntries(Object.entries(pagina.secciones).map(([grupo, [label, campos]]) =>
    [grupo, fields.object(camposBilingues(campos), { label })],
  ));
  if (id === 'inicio') {
    schema.proyectosDestacados = fields.array(
      fields.relationship({ label: 'Proyecto', collection: 'proyectos', validation: { isRequired: true } }),
      {
        label: 'Proyectos destacados en el carrusel',
        description: 'Deja la lista vacía para mostrar todos los proyectos por su orden en el portafolio. Para mostrar una selección, añade los proyectos y arrástralos al orden deseado.',
        itemLabel: ({ value }) => value || 'Elegir proyecto',
      },
    );
  }
  return singleton({ label: pagina.titulo, path: `src/content-web/${pagina.archivo}`, format: { data: 'json' }, previewUrl: pagina.ruta, schema });
}

export const paginasDeContenido = Object.fromEntries(
  Object.entries(paginasDeTexto).map(([id, pagina]) => [id, paginaDeTexto(id, pagina)]),
);
