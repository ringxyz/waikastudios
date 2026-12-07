// Las secciones agrupan los controles del panel. Cada campo conserva la clave que consume la web.
export const paginasDeTexto = {
  inicio: {
    archivo: 'inicio', titulo: 'Portada', ruta: '/',
    secciones: {
      presentacion: ['Presentación', {
        'hero.eyebrow': 'Antetítulo del estudio', 'hero.titleOne': 'Titular · primera frase',
        'hero.titleTwo': 'Titular · segunda frase', 'hero.copy': 'Descripción',
        'hero.scroll': 'Indicación de desplazamiento', 'hero.skip': 'Saltar la introducción',
        'hero.sequenceAlt': 'Descripción accesible de la animación', 'cta.seeWork': 'Botón hacia el portafolio',
      }],
      cintas: ['Cintas de palabras en movimiento', {
        'marquee.strategy': 'Primera cinta · palabra 1', 'marquee.design': 'Primera cinta · palabra 2',
        'marquee.ai': 'Primera cinta · palabra 3', 'marquee.content': 'Primera cinta · palabra 4',
        'marquee.convert': 'Segunda cinta · frase 1', 'marquee.motion': 'Segunda cinta · frase 2',
        'marquee.systems': 'Segunda cinta · frase 3', 'marquee.pause': 'Botón de pausa', 'marquee.resume': 'Botón de reanudación',
      }],
      servicios: ['Servicios', {
        'services.eyebrow': 'Antetítulo', 'services.title': 'Título de la sección',
        'service.webTitle': 'Web · nombre', 'service.webCopy': 'Web · descripción',
        'service.aiTitle': 'IA · nombre', 'service.aiCopy': 'IA · descripción',
        'service.toolsTitle': 'Herramientas · nombre', 'service.toolsCopy': 'Herramientas · descripción',
        'service.contentTitle': 'Contenido · nombre', 'service.contentCopy': 'Contenido · descripción',
      }],
      portafolio: ['Portafolio y carrusel', {
        'portfolio.eyebrow': 'Antetítulo', 'portfolio.titleFirst': 'Título · primera frase',
        'portfolio.titleSecond': 'Título · segunda frase', 'portfolio.description': 'Descripción',
        'portfolio.count': 'Contador · usa {proyectos} y {colaboraciones}', 'portfolio.explore': 'Invitación a explorar',
        'portfolio.drag': 'Cómo recorrer el carrusel', 'portfolio.next': 'Título al final del carrusel',
        'portfolio.nextCopy': 'Texto al final del carrusel', 'portfolio.all': 'Enlace al portafolio completo · usa {proyectos}',
        'work.carouselLabel': 'Nombre accesible del carrusel', 'work.skip': 'Botón anterior · texto accesible',
        'work.next': 'Botón siguiente · texto accesible', 'work.previousText': 'Botón anterior', 'work.nextText': 'Botón siguiente',
      }],
      oferta: ['Oferta y método de trabajo', {
        'offer.eyebrow': 'Antetítulo de la oferta', 'offer.title': 'Título de la oferta', 'offer.copy': 'Descripción',
        'offer.commitment': 'Título de la garantía', 'offer.commitmentLabel': 'Garantía · texto accesible',
        'offer.refund': 'Descripción de la garantía', 'offer.guaranteeFine': 'Condiciones de la garantía',
        'home.proceso': 'Frase sobre el proceso de trabajo',
      }],
      opiniones: ['Reseñas y preguntas', {
        'testimonials.title': 'Título de las reseñas', 'testimonials.rating': 'Número y origen de las reseñas',
        'testimonials.ratingAria': 'Enlace a Google · texto accesible', 'testimonials.group': 'Grupo de reseñas · texto accesible',
        'testimonials.stars': 'Valoración · texto accesible', 'testimonials.client': 'Crédito junto al nombre del cliente',
        'testimonials.all': 'Enlace a todas las reseñas', 'testimonials.pause': 'Botón de pausa', 'testimonials.resume': 'Botón de reanudación',
        'faq.all': 'Enlace a la página de preguntas frecuentes',
      }],
    },
  },
  planes: {
    archivo: 'planes', titulo: 'Planes y presupuestos', ruta: '/planes',
    secciones: {
      cabecera: ['Introducción y número de páginas', {
        'pricing.title': 'Título de página', 'pricing.intro': 'Introducción', 'quote.kicker': 'Antetítulo del presupuesto',
        'quote.title': 'Título de la calculadora', 'quote.pagesTitle': 'Título del selector de páginas',
        'quote.pagesHint': 'Ayuda del selector', 'quote.pagesAria': 'Selector · texto accesible', 'quote.pagesDescription': 'Descripción del número de páginas',
      }],
      funciones: ['Opciones de la web', {
        'quote.addonsTitle': 'Título de las opciones', 'quote.adminTitle': 'Panel editable · título', 'quote.adminCopy': 'Panel editable · descripción',
        'quote.formTitle': 'Formulario · título', 'quote.formCopy': 'Formulario · descripción',
        'quote.chatTitle': 'Chat · título', 'quote.chatCopy': 'Chat · descripción',
        'quote.onboardingTitle': 'Briefing · título', 'quote.onboardingCopy': 'Briefing · descripción',
        'quote.signupTitle': 'Registro · título', 'quote.signupCopy': 'Registro · descripción',
        'quote.weeklyTitle': 'Seguimiento · título', 'quote.weeklyCopy': 'Seguimiento · descripción',
        'quote.addon.admin': 'Resumen · panel editable', 'quote.addon.form': 'Resumen · formulario', 'quote.addon.chatbot': 'Resumen · chatbot',
        'quote.addon.onboarding': 'Resumen · briefing', 'quote.addon.signup': 'Resumen · registro', 'quote.addon.weekly': 'Resumen · seguimiento',
      }],
      resumen: ['Resumen y condiciones del presupuesto', {
        'quote.summaryKicker': 'Antetítulo del resumen', 'quote.summaryTitle': 'Título del resumen', 'quote.summaryCaption': 'Texto del total',
        'quote.guarantee': 'Mensaje con garantía', 'quote.noGuarantee': 'Mensaje sin garantía de plazo', 'quote.continue': 'Botón hacia el briefing',
        'quote.disclaimer': 'Aviso de estimación', 'quote.note': 'Nota del presupuesto',
      }],
      adicionales: ['Otros servicios y garantía', {
        'quote.otherTitle': 'Título de otros servicios', 'pricing.socialTitle': 'Redes · título', 'pricing.socialDescription': 'Redes · descripción',
        'pricing.moreTitle': 'A medida · título', 'pricing.moreDescription': 'A medida · descripción', 'pricing.morePrice': 'A medida · indicación de precio',
        'pricing.guaranteeTitle': 'Título de la garantía', 'pricing.guaranteeCopy': 'Descripción de la garantía',
        'pricing.guaranteeSmall': 'Condiciones de la garantía', 'pricing.ctaTitle': 'Llamada final a la acción',
      }],
    },
  },
  aplicaciones: {
    archivo: 'aplicaciones', titulo: 'Aplicaciones', ruta: '/aplicaciones',
    secciones: {
      cabecera: ['Presentación y llamada a la acción', {
        'apps.title': 'Título de página', 'apps.intro': 'Introducción', 'apps.cta': 'Llamada final a la acción',
        'apps.private': 'Aviso junto a cada muestra', 'apps.screenshotPending': 'Marcador de captura pendiente', 'apps.disclaimer': 'Nota de las muestras',
      }],
      productos: ['Aplicaciones del catálogo', {
        'apps.type.kitchen': 'Cocina · categoría', 'apps.nombreKitchen': 'Cocina · nombre', 'apps.kitchenCopy': 'Cocina · descripción',
        'apps.type.wellbeing': 'Bienestar · categoría', 'apps.nombreKalorai': 'Bienestar · nombre', 'apps.kaloraiCopy': 'Bienestar · descripción',
        'apps.type.planning': 'Planificación · categoría', 'apps.nombreLightplan': 'Planificación · nombre', 'apps.lightplanCopy': 'Planificación · descripción',
        'apps.type.management': 'Gestión · categoría', 'apps.nombreCrm': 'Gestión · nombre', 'apps.crmCopy': 'Gestión · descripción',
        'apps.type.construction': 'Construcción · categoría', 'apps.nombreBudget': 'Construcción · nombre', 'apps.budgetCopy': 'Construcción · descripción',
      }],
    },
  },
  briefing: {
    archivo: 'briefing', titulo: 'Briefing de proyecto', ruta: '/onboarding.html',
    secciones: {
      introduccion: ['Presentación y navegación', {
        'brief.volver': 'Enlace de vuelta', 'brief.antetitulo': 'Duración y antetítulo',
        'brief.titulo': 'Titular · primera frase', 'brief.tituloEnfasis': 'Titular · segunda frase', 'brief.descripcion': 'Introducción',
        'brief.nota': 'Nota junto al formulario', 'onboarding.skip': 'Enlace para saltar al formulario', 'onboarding.step': 'Indicador de paso',
        'onboarding.progress': 'Progreso · texto accesible', 'onboarding.back': 'Botón de retroceso',
        'onboarding.continue': 'Botón de continuación', 'onboarding.send': 'Botón de envío',
      }],
      identidad: ['Paso 1 · Nombre del proyecto', {
        'brief.paso1Titulo': 'Pregunta principal', 'brief.paso1Ayuda': 'Texto de ayuda',
        'brief.persona': 'Nombre de contacto · etiqueta', 'onboarding.namePlaceholder': 'Nombre de contacto · ejemplo',
        'brief.proyecto': 'Nombre del proyecto · etiqueta', 'onboarding.projectPlaceholder': 'Nombre del proyecto · ejemplo',
      }],
      negocio: ['Paso 2 · Negocio y público', {
        'brief.paso2Titulo': 'Pregunta principal', 'brief.paso2Ayuda': 'Texto de ayuda',
        'brief.negocio': 'Negocio · etiqueta', 'onboarding.businessPlaceholder': 'Negocio · ejemplo',
        'brief.publico': 'Público · etiqueta', 'onboarding.audiencePlaceholder': 'Público · ejemplo',
      }],
      objetivos: ['Paso 3 · Objetivo de la web', {
        'brief.paso3Titulo': 'Pregunta principal', 'brief.paso3Ayuda': 'Texto de ayuda', 'brief.ventas': 'Opción · ventas',
        'brief.presentar': 'Opción · presentación', 'brief.reservas': 'Opción · reservas', 'brief.automatizar': 'Opción · automatización',
        'brief.exito': 'Pregunta de seguimiento', 'onboarding.successPlaceholder': 'Ejemplo de respuesta',
      }],
      necesidades: ['Paso 4 · Tipo de proyecto', {
        'brief.paso4Titulo': 'Pregunta principal', 'brief.paso4Ayuda': 'Texto de ayuda', 'brief.landing': 'Opción · landing',
        'brief.corporativa': 'Opción · corporativa', 'brief.portafolio': 'Opción · portafolio', 'brief.herramienta': 'Opción · herramienta',
        'brief.redes': 'Opción · redes', 'brief.ia': 'Opción · IA', 'brief.imprescindible': 'Pregunta de seguimiento',
        'onboarding.mustPlaceholder': 'Ejemplo de respuesta',
      }],
      materiales: ['Paso 5 · Secciones y materiales', {
        'brief.paso5Titulo': 'Pregunta principal', 'brief.paso5Ayuda': 'Texto de ayuda', 'brief.secciones': 'Secciones · etiqueta',
        'onboarding.sectionsPlaceholder': 'Secciones · ejemplo', 'brief.materiales': 'Materiales · etiqueta',
        'onboarding.materialsPlaceholder': 'Materiales · ejemplo',
      }],
      referencias: ['Paso 6 · Referencias visuales', {
        'brief.paso6Titulo': 'Pregunta principal', 'brief.paso6Ayuda': 'Texto de ayuda', 'brief.referencias': 'Referencias · etiqueta',
        'onboarding.referencesPlaceholder': 'Referencias · ejemplo', 'brief.notas': 'Preferencias · etiqueta',
        'onboarding.notesPlaceholder': 'Preferencias · ejemplo',
      }],
      contacto: ['Paso 7 · Contacto y consentimiento', {
        'brief.paso7Titulo': 'Pregunta principal', 'brief.paso7Ayuda': 'Texto de ayuda', 'brief.correo': 'Correo electrónico · etiqueta',
        'onboarding.emailPlaceholder': 'Correo electrónico · ejemplo', 'brief.fecha': 'Fecha · etiqueta',
        'onboarding.timingPlaceholder': 'Fecha · ejemplo', 'brief.consentirInicio': 'Consentimiento · inicio',
        'brief.enlacePrivacidad': 'Consentimiento · enlace a privacidad', 'brief.consentirFin': 'Consentimiento · cierre',
      }],
      mensajes: ['Borrador, validación y envío', {
        'onboarding.saved': 'Aviso de guardado local', 'onboarding.clear': 'Botón para borrar el borrador',
        'onboarding.received': 'Confirmación de recepción', 'onboarding.sending': 'Envío en curso',
        'onboarding.invalid': 'Error de validación', 'onboarding.error': 'Error de envío', 'onboarding.required': 'Aviso de respuesta obligatoria',
      }],
      presupuesto: ['Resumen importado del presupuesto', {
        'quote.briefTitle': 'Título de la estimación', 'quote.briefPages': 'Etiqueta de páginas',
        'quote.briefExtras': 'Etiqueta de funciones', 'quote.briefNoExtras': 'Sin extras seleccionados', 'quote.briefEstimate': 'Etiqueta del total',
        'quote.briefKicker': 'Antetítulo del resumen', 'quote.briefCaption': 'Nota de la estimación',
      }],
    },
  },
  textosTrabajos: {
    archivo: 'trabajos', titulo: 'Trabajos · textos', ruta: '/trabajos',
    secciones: {
      presentacion: ['Presentación y fichas', {
        'work.title': 'Título de página', 'work.intro': 'Introducción', 'work.cta': 'Llamada final a la acción',
        'work.client': 'Crédito de cliente directo', 'work.agency': 'Crédito de colaboración', 'work.open': 'Enlace al proyecto',
      }],
    },
  },
  pagina404: {
    archivo: '404', titulo: 'Página no encontrada (404)', ruta: '/404.html',
    secciones: {
      mensaje: ['Mensaje y enlaces', {
        'notFound.label': 'Antetítulo', 'notFound.title': 'Título', 'notFound.copy': 'Descripción',
        'notFound.home': 'Enlace a la portada', 'notFound.work': 'Enlace a Trabajos',
      }],
    },
  },
  comunes: {
    archivo: 'comunes', titulo: 'Cabecera, pie y controles comunes', ruta: '/',
    secciones: {
      cabecera: ['Cabecera y navegación', {
        'nav.services': 'Enlace a servicios', 'nav.work': 'Enlace al portafolio', 'nav.apps': 'Enlace a aplicaciones',
        'nav.pricing': 'Enlace al presupuesto', 'nav.faq': 'Enlace a preguntas', 'nav.start': 'Botón de cabecera',
        'nav.startProject': 'Enlace de proyecto en el menú móvil', 'cta.start': 'Botón de proyecto en las páginas',
        'nav.main': 'Navegación principal · texto accesible', 'nav.mobile': 'Menú móvil · texto accesible',
      }],
      pie: ['Pie de página', {
        'footer.brandCopy': 'Descripción del estudio', 'footer.copyright': 'Crédito', 'footer.paymentMethods': 'Medios de pago',
        'footer.instagram': 'Enlace de Instagram · texto accesible', 'footer.privacy': 'Enlace a privacidad',
        'footer.terms': 'Enlace a condiciones de uso', 'footer.cookies': 'Enlace a cookies',
        'footer.cookieSettings': 'Botón de preferencias de cookies', 'nav.footer': 'Enlaces del pie · texto accesible',
      }],
      accesos: ['Barra de accesos rápidos', {
        'dock.top': 'Volver arriba · texto accesible', 'dock.topShort': 'Volver arriba · botón',
        'dock.language': 'Cambiar idioma · texto accesible', 'dock.chat': 'Abrir chat · texto accesible',
        'dock.chatShort': 'Abrir chat · botón', 'dock.more': 'Abrir los accesos rápidos',
        'dock.chatPrompt': 'Invitación del asistente', 'dock.currency': 'Cambiar moneda · texto accesible',
      }],
      asistente: ['Asistente de la web', {
        'chat.title': 'Título', 'chat.close': 'Botón de cierre', 'chat.intro': 'Bienvenida', 'chat.placeholder': 'Ejemplo en el campo de mensaje',
        'chat.send': 'Botón de envío', 'chat.busy': 'Envío en curso', 'chat.error': 'Mensaje de error',
        'chat.briefingAction': 'Enlace al briefing',
      }],
      consentimiento: ['Aviso y preferencias de cookies', {
        'cookie.title': 'Título del aviso', 'cookie.message': 'Explicación', 'cookie.accept': 'Botón para aceptar',
        'cookie.reject': 'Botón para rechazar', 'cookie.settings': 'Botón para configurar', 'cookie.preferences': 'Título de preferencias',
        'cookie.necessary': 'Cookies necesarias', 'cookie.necessaryHelp': 'Ayuda sobre cookies necesarias',
        'cookie.analytics': 'Analítica', 'cookie.analyticsHelp': 'Ayuda sobre analítica', 'cookie.marketing': 'Marketing',
        'cookie.marketingHelp': 'Ayuda sobre marketing', 'cookie.save': 'Guardar preferencias', 'cookie.cancel': 'Cancelar',
        'cookie.onlyNecessary': 'Aceptar solo las necesarias',
      }],
    },
  },
};

export const archivosTextosWeb = Object.fromEntries(
  Object.entries(paginasDeTexto).map(([id, pagina]) => [id, pagina.archivo]),
);

export function campoDeTexto(clave) {
  return clave.replaceAll('.', '_');
}

export function textosDePagina(id, datos) {
  const textos = {};
  for (const [grupo, [, campos]] of Object.entries(paginasDeTexto[id].secciones)) {
    for (const clave of Object.keys(campos)) {
      const par = datos[grupo]?.[campoDeTexto(clave)];
      if (par) textos[clave] = par;
    }
  }
  return textos;
}
