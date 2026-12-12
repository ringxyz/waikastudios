import { fields, singleton } from '@keystatic/core';
import { campoDeTexto, paginasDeTexto } from '../../content-web/catalogo.mjs';
import { seccionDeTextos } from './grupos-editor.mjs';

// Agrupaciones visuales de los apartados más largos. Los campos conservan su ubicación en el JSON.
const gruposDeOpciones = {
  'Panel de contenido editable': ['quote_adminTitle', 'quote_adminCopy', 'quote_addon_admin'],
  'Formulario de contacto': ['quote_formTitle', 'quote_formCopy', 'quote_addon_form'],
  'Chat de la web': ['quote_chatTitle', 'quote_chatCopy', 'quote_addon_chatbot'],
  'Formulario de proyecto paso a paso': ['quote_onboardingTitle', 'quote_onboardingCopy', 'quote_addon_onboarding'],
  'Suscripción al boletín': ['quote_signupTitle', 'quote_signupCopy', 'quote_addon_signup'],
  'Boletín semanal': ['quote_weeklyTitle', 'quote_weeklyCopy', 'quote_addon_weekly'],
};

const gruposLargos = {
  planes: { funciones: gruposDeOpciones },
  inicio: { portafolio: {
    'Botones e instrucciones del carrusel': ['portfolio_explore', 'portfolio_drag', 'work_carouselLabel', 'work_previousText', 'work_skip', 'work_nextText', 'work_next'],
    'Última tarjeta y enlace a Trabajos': ['portfolio_next', 'portfolio_nextCopy', 'portfolio_all'],
  } },
  comunes: { consentimiento: {
    'Ventana de preferencias': ['cookie_preferences', 'cookie_necessary', 'cookie_necessaryHelp', 'cookie_analytics', 'cookie_analyticsHelp', 'cookie_marketing', 'cookie_marketingHelp', 'cookie_save', 'cookie_cancel', 'cookie_onlyNecessary'],
  } },
};

const ayudas = {
  'portfolio.count': 'La web sustituye {proyectos} y {colaboraciones} por los números de la selección.',
  'portfolio.all': 'Escribe {proyectos} donde quieras mostrar el número total de fichas de Trabajos.',
};

function camposBilingues(campos) {
  return Object.fromEntries(Object.entries(campos).map(([clave, label]) => {
    const multiline = /descripción|condiciones|aviso|introducción|bienvenida|ayuda|consentimiento/i.test(label);
    return [campoDeTexto(clave), fields.object({
      es: fields.text({ label, multiline, description: ayudas[clave], validation: { isRequired: true } }),
      en: fields.text({ label, multiline, description: ayudas[clave], validation: { isRequired: true } }),
    }, { label })];
  }));
}

function paginaDeTexto(id, pagina) {
  const schema = Object.fromEntries(Object.entries(pagina.secciones).map(([grupo, [label, campos]]) =>
    [grupo, seccionDeTextos(camposBilingues(campos), label, gruposLargos[id]?.[grupo])],
  ));
  if (id === 'inicio') {
    schema.proyectosCabecera = fields.array(
      fields.relationship({ label: 'Proyecto', collection: 'proyectos', validation: { isRequired: true } }),
      {
        label: 'Proyectos del portátil',
        description: 'El primero aparece al entrar. Arrastra para reordenar. Si la lista queda vacía, se eligen hasta tres proyectos visibles. Una foto de cabecera sustituye al portátil.',
        itemLabel: ({ value }) => value || 'Elegir proyecto',
      },
    );
    schema.proyectosDestacados = fields.array(
      fields.relationship({ label: 'Proyecto', collection: 'proyectos', validation: { isRequired: true } }),
      {
        label: 'Proyectos del carrusel inferior',
        description: 'Con la lista vacía se muestran todos los proyectos visibles. Para elegir algunos, añádelos aquí y arrástralos al orden que quieras. Los proyectos ocultos se omiten aunque estén en la lista.',
        itemLabel: ({ value }) => value || 'Elegir proyecto',
      },
    );
  }
  return singleton({ label: pagina.titulo, path: `src/content-web/${pagina.archivo}`, format: { data: 'json' }, previewUrl: pagina.ruta, schema });
}

export const paginasDeContenido = Object.fromEntries(
  Object.entries(paginasDeTexto).map(([id, pagina]) => [id, paginaDeTexto(id, pagina)]),
);
