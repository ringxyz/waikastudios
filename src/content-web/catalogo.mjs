// Las secciones agrupan los controles del panel. Cada campo conserva la clave que consume la web.
export const paginasDeTexto = {
  inicio: {
    archivo: 'inicio', titulo: 'Textos de la portada', ruta: '/',
    secciones: {
      titular: ['Titular animado', {
        'headline.fixed': 'Primera línea fija',
        'headline.first': 'Primera frase',
        'headline.second': 'Segunda frase',
        'headline.third': 'Tercera frase',
        'headline.fourth': 'Cuarta frase',
        'headline.intro': 'Descripción bajo el titular',
        'headline.pause': 'Botón de pausa',
        'headline.resume': 'Botón para continuar',
      }],
      presentacion: ['Portada con proyectos y botones compartidos', {
        'hero.eyebrow': 'Línea sobre el título', 'hero.titleOne': 'Título · primera frase',
        'hero.titleTwo': 'Título · segunda frase', 'hero.copy': 'Descripción',
        'hero.previous': 'Botón anterior', 'hero.next': 'Botón siguiente',
        'hero.selection': 'Nombre de la galería para lectores de pantalla', 'cta.seeWork': 'Botón para ver los proyectos',
        'hero.reviews': 'Enlace a las reseñas del estudio',
      }],
      cintas: ['Cintas de palabras en movimiento', {
        'marquee.strategy': 'Primera cinta · palabra 1', 'marquee.design': 'Primera cinta · palabra 2',
        'marquee.ai': 'Primera cinta · palabra 3', 'marquee.content': 'Primera cinta · palabra 4',
        'marquee.convert': 'Segunda cinta · frase 1', 'marquee.motion': 'Segunda cinta · frase 2',
        'marquee.systems': 'Segunda cinta · frase 3', 'marquee.pause': 'Botón para pausar', 'marquee.resume': 'Botón para reanudar',
      }],
      servicios: ['Servicios del estudio', {
        'services.eyebrow': 'Línea sobre el título', 'services.title': 'Título de la sección',
        'service.webTitle': 'Web · nombre', 'service.webCopy': 'Web · descripción',
        'service.aiTitle': 'IA · nombre', 'service.aiCopy': 'IA · descripción',
        'service.toolsTitle': 'Herramientas · nombre', 'service.toolsCopy': 'Herramientas · descripción',
        'service.contentTitle': 'Contenido · nombre', 'service.contentCopy': 'Contenido · descripción',
        'service.webAction': 'Web · enlace de consulta', 'service.aiAction': 'IA · enlace de consulta',
        'service.toolsAction': 'Aplicaciones · enlace de consulta', 'service.contentAction': 'Redes · enlace de consulta',
        'service.quote': 'Enlace al presupuestador de la web',
      }],
      portafolio: ['Proyectos de la portada', {
        'portfolio.eyebrow': 'Línea sobre el título', 'portfolio.titleFirst': 'Título · primera frase',
        'portfolio.titleSecond': 'Título · segunda frase', 'portfolio.description': 'Descripción',
        'portfolio.count': 'Texto con el número de proyectos y colaboraciones', 'portfolio.explore': 'Texto que invita a ver los proyectos',
        'portfolio.drag': 'Instrucciones para pasar de un proyecto a otro', 'portfolio.next': 'Título al final del carrusel',
        'portfolio.nextCopy': 'Texto al final del carrusel', 'portfolio.all': 'Enlace a todos los proyectos',
        'work.carouselLabel': 'Descripción del carrusel para lectores de pantalla', 'work.skip': 'Botón anterior · para lectores de pantalla',
        'work.next': 'Botón siguiente · para lectores de pantalla', 'work.previousText': 'Botón anterior', 'work.nextText': 'Botón siguiente',
      }],
      oferta: ['Oferta y método de trabajo', {
        'offer.eyebrow': 'Línea sobre el título de la oferta', 'offer.title': 'Título de la oferta', 'offer.copy': 'Descripción',
        'offer.commitment': 'Título de la garantía', 'offer.commitmentLabel': 'Garantía · para lectores de pantalla',
        'offer.refund': 'Descripción de la garantía', 'offer.guaranteeFine': 'Condiciones de la garantía',
        'offer.quote': 'Garantía · botón corto de la calculadora',
        'home.proceso': 'Frase sobre el proceso de trabajo',
      }],
      opiniones: ['Reseñas de clientes y enlace a preguntas', {
        'testimonials.title': 'Título de las reseñas', 'testimonials.rating': 'Número y origen de las reseñas',
        'testimonials.ratingAria': 'Enlace a Google · para lectores de pantalla', 'testimonials.group': 'Grupo de reseñas · para lectores de pantalla',
        'testimonials.stars': 'Valoración · para lectores de pantalla', 'testimonials.client': 'Texto junto al nombre del cliente',
        'testimonials.all': 'Enlace a todas las reseñas', 'testimonials.pause': 'Botón para pausar', 'testimonials.resume': 'Botón para reanudar',
        'faq.all': 'Enlace a la página de preguntas frecuentes',
      }],
    },
  },
  planes: {
    archivo: 'planes', titulo: 'Planes', ruta: '/planes',
    secciones: {
      cabecera: ['Encabezado y número de páginas', {
        'pricing.title': 'Título de la página', 'pricing.intro': 'Introducción', 'quote.kicker': 'Línea sobre la calculadora',
        'quote.title': 'Título de la calculadora', 'quote.pagesTitle': 'Pregunta sobre el número de páginas',
        'quote.pagesHint': 'Texto bajo el selector de páginas', 'quote.pagesAria': 'Selector de páginas · para lectores de pantalla', 'quote.pagesDescription': 'Descripción del número de páginas',
      }],
      funciones: ['Funciones que puede añadir el cliente', {
        'quote.addonsTitle': 'Título de las opciones', 'quote.adminTitle': 'Panel editable · título', 'quote.adminCopy': 'Panel editable · descripción',
        'quote.formTitle': 'Formulario · título', 'quote.formCopy': 'Formulario · descripción',
        'quote.chatTitle': 'Chat · título', 'quote.chatCopy': 'Chat · descripción',
        'quote.onboardingTitle': 'Formulario de proyecto · título', 'quote.onboardingCopy': 'Formulario de proyecto · descripción',
        'quote.signupTitle': 'Registro · título', 'quote.signupCopy': 'Registro · descripción',
        'quote.weeklyTitle': 'Seguimiento · título', 'quote.weeklyCopy': 'Seguimiento · descripción',
        'quote.addon.admin': 'Resumen · panel editable', 'quote.addon.form': 'Resumen · formulario', 'quote.addon.chatbot': 'Resumen · chatbot',
        'quote.addon.onboarding': 'Resumen · formulario de proyecto', 'quote.addon.signup': 'Resumen · registro', 'quote.addon.weekly': 'Resumen · seguimiento',
      }],
      resumen: ['Resumen y condiciones del presupuesto', {
        'quote.summaryKicker': 'Línea sobre el resumen', 'quote.summaryTitle': 'Título del resumen', 'quote.summaryCaption': 'Texto junto al total',
        'quote.guarantee': 'Mensaje con garantía', 'quote.noGuarantee': 'Mensaje sin garantía de plazo', 'quote.continue': 'Botón para continuar al formulario',
        'quote.disclaimer': 'Aviso de estimación', 'quote.note': 'Nota del presupuesto',
      }],
      adicionales: ['Otros servicios y garantía', {
        'quote.otherTitle': 'Título de otros servicios', 'pricing.socialTitle': 'Redes · título', 'pricing.socialDescription': 'Redes · descripción',
        'pricing.moreTitle': 'A medida · título', 'pricing.moreDescription': 'A medida · descripción', 'pricing.morePrice': 'A medida · indicación de precio',
        'pricing.guaranteeTitle': 'Título de la garantía', 'pricing.guaranteeCopy': 'Descripción de la garantía',
        'pricing.guaranteeSmall': 'Condiciones de la garantía', 'pricing.ctaTitle': 'Texto sobre el botón del final',
      }],
    },
  },
  aplicaciones: {
    archivo: 'aplicaciones', titulo: 'Textos de Aplicaciones', ruta: '/aplicaciones',
    secciones: {
      arribaDeLaPagina: ['Arriba de la página', {
        'apps.title': 'Título principal', 'apps.intro': 'Texto debajo del título', 'apps.contact': 'Enlace de consulta',
      }],
      juntoAFichas: ['Textos que se repiten en las fichas', {
        'apps.private': 'Etiqueta de muestra', 'apps.screenshotPending': 'Aviso cuando falta la captura',
        'apps.open': 'Texto del enlace a la aplicación',
      }],
      debajoDeLasFichas: ['Debajo de las fichas', {
        'apps.disclaimer': 'Nota sobre las muestras', 'apps.cta': 'Pregunta junto al botón de contacto',
      }],
    },
  },
  briefing: {
    archivo: 'briefing', titulo: 'Formulario de proyecto', ruta: '/onboarding.html',
    secciones: {
      introduccion: ['Encabezado y botones del formulario', {
        'brief.volver': 'Enlace para volver a la web', 'brief.antetitulo': 'Texto con la duración del formulario',
        'brief.titulo': 'Título · primera frase', 'brief.tituloEnfasis': 'Título · segunda frase', 'brief.descripcion': 'Introducción',
        'brief.nota': 'Nota junto al formulario', 'onboarding.skip': 'Enlace para saltar al formulario', 'onboarding.step': 'Indicador de paso',
        'onboarding.progress': 'Indicador de progreso · para lectores de pantalla', 'onboarding.back': 'Botón para volver al paso anterior',
        'onboarding.continue': 'Botón para ir al siguiente paso', 'onboarding.send': 'Botón para enviar',
      }],
      selector: ['Inicio · Servicio principal', {
        'intake.choose': '¿Qué tienes en mente?',
        'intake.chooseHelp': 'Elige por dónde empezar. Puedes volver y cambiar tu elección.',
        'intake.quick': 'Opción de briefing web breve',
        'intake.web': 'Diseño web',
        'intake.webDetail': 'Una web nueva, un rediseño o una tienda online.',
        'intake.apps': 'Aplicaciones', 'intake.appsDetail': 'Descripción de aplicaciones',
        'intake.social': 'Redes sociales',
        'intake.socialDetail': 'Estrategia, creación de contenido y gestión de perfiles.',
        'intake.ai': 'Inteligencia artificial',
        'intake.aiDetail': 'Asistentes y automatizaciones. Al final podrás reservar una videollamada.',
        'intake.store': 'Tienda online',
        'intake.otherWeb': 'Otra web o rediseño',
      }],
      consulta: ['Consulta breve y elección del recorrido', {
        'intake.short': 'Botón de consulta breve', 'intake.long': 'Botón de proyecto detallado',
        'intake.switch': 'Cambiar de servicio', 'intake.sendShort': 'Enviar consulta',
        'intake.shortTitle': 'Título de la consulta', 'intake.shortHelp': 'Ayuda para la consulta',
        'intake.question': 'Pregunta al cliente', 'intake.webHint': 'Ejemplo para webs',
        'intake.fromChat': 'Ayuda para la pregunta que el cliente trae del asistente',
        'intake.quoteHint': 'Ejemplo al enviar un presupuesto',
        'intake.example': 'Proyecto elegido en la galería', 'intake.removeExample': 'Botón para quitar la referencia',
        'intake.exampleHint': 'Ejemplo al elegir un proyecto como referencia',
        'intake.socialHint': 'Ejemplo para redes', 'intake.aiHint': 'Ejemplo para IA', 'intake.appsHint': 'Ejemplo para aplicaciones',
        'intake.receivedShort': 'Confirmación de la consulta',
      }],
      aplicaciones: ['Aplicaciones · Usuarios y funciones', {
        'intake.appUsers': 'Quién usará la aplicación', 'intake.appUsersHint': 'Ejemplo de usuarios',
        'intake.appTitle': 'Título del paso', 'intake.appHelp': 'Texto de ayuda',
        'intake.workflow': 'Proceso actual', 'intake.workflowHint': 'Ejemplo del proceso',
        'intake.features': 'Funciones clave', 'intake.featuresHint': 'Ejemplo de funciones',
        'intake.appTools': 'Herramientas actuales', 'intake.appToolsHint': 'Ejemplo de herramientas',
        'intake.appResult': 'Resultado deseado', 'intake.appResultHint': 'Ejemplo de resultado',
      }],
      redes: ['Redes sociales · Perfiles y contenido', {
        'intake.channelsTitle': '¿En qué redes te gustaría estar?',
        'intake.channelsHelp': 'Puedes elegir varias, aunque todavía no tengas perfiles.',
        'intake.advise': 'Necesito orientación',
        'intake.other': 'Otra red',
        'intake.profiles': 'Perfiles actuales o nombre de la otra red (opcional)',
        'intake.socialGoal': '¿Qué quieres conseguir con las redes?',
        'intake.socialExample': 'Por ejemplo, conseguir reservas locales a través de Instagram.',
        'intake.planTitle': '¿Qué contenido necesitas?',
        'intake.planHelp': 'Cuéntanos qué podemos hacer por tu equipo.',
        'intake.contentType': 'Formatos y tareas que quieres delegar',
        'intake.contentHint': 'Reels, carruseles, guiones, responder mensajes…',
        'intake.frequency': '¿Con qué frecuencia te gustaría publicar?',
        'intake.frequencyHint': 'Dos veces por semana, o prefiero que me asesoren.',
        'intake.resources': '¿Con qué material cuentas?',
        'intake.resourcesHint': 'Fotos, vídeos, equipo para grabar o empezar desde cero.',
      }],
      inteligencia: ['Inteligencia artificial · Necesidad y proceso', {
        'intake.aiTitle': '¿Dónde te ayudaría la IA?',
        'intake.aiHelp': 'Elige una primera idea. Puedes concretarla con nosotros en la videollamada.',
        'intake.assistant': 'Atender consultas',
        'intake.automate': 'Automatizar una tarea',
        'intake.analyse': 'Analizar documentos o datos',
        'intake.create': 'Crear contenido',
        'intake.explore': 'Explorar posibilidades',
        'intake.task': 'Describe una tarea que quieras mejorar',
        'intake.taskHint': 'Cada día copiamos los datos de las consultas de WhatsApp al CRM.',
        'intake.processTitle': '¿Cómo lo haces hoy?',
        'intake.processHelp': 'Describe el proceso sin incluir datos de clientes, contraseñas ni información confidencial.',
        'intake.tools': '¿Qué herramientas o canales utilizas?',
        'intake.toolsHint': 'Correo, formularios, Excel, WhatsApp o ninguna todavía.',
        'intake.volume': '¿Cuántas veces lo haces y quién interviene? (opcional)',
        'intake.volumeHint': 'Dos personas revisan unas 30 solicitudes al día.',
        'intake.result': '¿Qué resultado te gustaría obtener?',
        'intake.resultHint': 'Recibir un resumen y revisar la respuesta antes de enviarla.',
        'intake.users': '¿Quién usaría la solución?',
        'intake.usersHint': 'Nuestro equipo, los clientes o ambos.',
      }],
      cita: ['Videollamada tras enviar una solicitud de IA', {
        'intake.invite': 'Después de enviar tu solicitud podrás elegir una hora para hablar por Google Meet.',
        'intake.bookedTitle': 'Hablemos de tu idea de IA',
        'intake.bookedHelp': 'Reserva 30 minutos por Google Meet. Utiliza el mismo correo de tu solicitud. La cita quedará reservada cuando la confirmes en Google Calendar.',
        'intake.viewAgenda': 'Ver horarios disponibles',
        'intake.external': 'Abrir en Google Calendar',
        'intake.follow': 'Ayuda para conservar la referencia',
      }],
      identidad: ['Nombre y proyecto', {
        'brief.paso1Titulo': 'Pregunta principal', 'brief.paso1Ayuda': 'Texto de ayuda',
        'brief.persona': 'Nombre de contacto · etiqueta', 'onboarding.namePlaceholder': 'Nombre de contacto · ejemplo',
        'brief.proyecto': 'Nombre del proyecto · etiqueta', 'onboarding.projectPlaceholder': 'Nombre del proyecto · ejemplo',
      }],
      negocio: ['Negocio y público', {
        'brief.paso2Titulo': 'Pregunta principal', 'brief.paso2Ayuda': 'Texto de ayuda',
        'brief.negocio': 'Negocio · etiqueta', 'onboarding.businessPlaceholder': 'Negocio · ejemplo',
        'brief.publico': 'Público · etiqueta', 'onboarding.audiencePlaceholder': 'Público · ejemplo',
      }],
      objetivos: ['Objetivo de la web', {
        'brief.paso3Titulo': 'Pregunta principal', 'brief.paso3Ayuda': 'Texto de ayuda', 'brief.ventas': 'Opción · ventas',
        'brief.presentar': 'Opción · presentación', 'brief.reservas': 'Opción · reservas', 'brief.automatizar': 'Opción · automatización',
        'brief.exito': 'Pregunta de seguimiento', 'onboarding.successPlaceholder': 'Ejemplo de respuesta',
      }],
      necesidades: ['Tipo de proyecto', {
        'brief.paso4Titulo': 'Pregunta principal', 'brief.paso4Ayuda': 'Texto de ayuda', 'brief.landing': 'Opción · landing',
        'brief.corporativa': 'Opción · corporativa', 'brief.portafolio': 'Opción · portafolio', 'brief.herramienta': 'Opción · herramienta',
        'brief.imprescindible': 'Pregunta de seguimiento',
        'onboarding.mustPlaceholder': 'Ejemplo de respuesta',
      }],
      materiales: ['Secciones y materiales', {
        'brief.paso5Titulo': 'Pregunta principal', 'brief.paso5Ayuda': 'Texto de ayuda', 'brief.secciones': 'Secciones · etiqueta',
        'onboarding.sectionsPlaceholder': 'Secciones · ejemplo', 'brief.materiales': 'Materiales · etiqueta',
        'onboarding.materialsPlaceholder': 'Materiales · ejemplo',
      }],
      referencias: ['Referencias visuales', {
        'brief.paso6Titulo': 'Pregunta principal', 'brief.paso6Ayuda': 'Texto de ayuda', 'brief.referencias': 'Referencias · etiqueta',
        'onboarding.referencesPlaceholder': 'Referencias · ejemplo', 'brief.notas': 'Preferencias · etiqueta',
        'onboarding.notesPlaceholder': 'Preferencias · ejemplo',
      }],
      contacto: ['Contacto y consentimiento', {
        'brief.paso7Titulo': 'Pregunta principal', 'brief.paso7Ayuda': 'Texto de ayuda', 'brief.correo': 'Correo electrónico · etiqueta',
        'onboarding.emailPlaceholder': 'Correo electrónico · ejemplo', 'brief.fecha': 'Fecha · etiqueta',
        'onboarding.timingPlaceholder': 'Fecha · ejemplo', 'brief.consentirInicio': 'Consentimiento · inicio',
        'brief.enlacePrivacidad': 'Consentimiento · enlace a privacidad', 'brief.consentirFin': 'Consentimiento · cierre',
      }],
      mensajes: ['Avisos al guardar o enviar', {
        'onboarding.saved': 'Aviso de guardado local', 'onboarding.clear': 'Botón para borrar el borrador',
        'onboarding.received': 'Confirmación de recepción', 'onboarding.sending': 'Envío en curso',
        'onboarding.invalid': 'Aviso cuando falta una respuesta', 'onboarding.error': 'Aviso si el envío falla', 'onboarding.required': 'Aviso de respuesta obligatoria',
        'onboarding.modeLabel': 'Selector de modo · para lectores de pantalla', 'onboarding.modeQuick': 'Pestaña de consulta rápida',
        'onboarding.modeFull': 'Pestaña de briefing completo', 'onboarding.quickSend': 'Botón para enviar consulta rápida',
        'onboarding.quickSending': 'Envío de consulta rápida en curso', 'onboarding.quickReceived': 'Confirmación de consulta rápida',
        'onboarding.quickSummaryPlaceholder': 'Ejemplo de consulta rápida', 'onboarding.optional': 'Etiqueta de campo opcional',
        'onboarding.clearConfirm': 'Confirmación para borrar borrador', 'onboarding.cleared': 'Aviso tras borrar el borrador',
        'onboarding.errRequired': 'Error de campo obligatorio', 'onboarding.errName': 'Error de nombre vacío',
        'onboarding.errProject': 'Error de proyecto vacío', 'onboarding.errQuickSummary': 'Error de resumen vacío',
        'onboarding.errEmailRequired': 'Error de correo vacío', 'onboarding.errEmailInvalid': 'Error de correo no válido',
        'onboarding.errGoal': 'Error de objetivo sin elegir', 'onboarding.errConsent': 'Error de consentimiento sin marcar',
      }],
      presupuesto: ['Presupuesto que acompaña al formulario', {
        'quote.briefTitle': 'Título de la estimación', 'quote.briefPages': 'Etiqueta de páginas',
        'quote.briefExtras': 'Etiqueta de funciones', 'quote.briefNoExtras': 'Sin extras seleccionados', 'quote.briefEstimate': 'Etiqueta del total',
        'quote.briefKicker': 'Línea sobre el resumen', 'quote.briefCaption': 'Nota de la estimación',
      }],
    },
  },
  textosTrabajos: {
    archivo: 'trabajos', titulo: 'Textos de Trabajos', ruta: '/trabajos',
    secciones: {
      presentacion: ['Encabezado, fichas y final de la página', {
        'work.title': 'Título de la página', 'work.intro': 'Introducción', 'work.cta': 'Texto sobre el botón del final',
        'work.use': 'Botón para elegir un proyecto como referencia',
        'work.demo': 'Etiqueta para demostraciones', 'work.client': 'Texto de las fichas de clientes directos', 'work.agency': 'Texto de las fichas en colaboración', 'work.open': 'Enlace al proyecto',
      }],
    },
  },
  pagina404: {
    archivo: '404', titulo: 'Página no encontrada (404)', ruta: '/404.html',
    secciones: {
      mensaje: ['Mensaje y botones de la página', {
        'notFound.label': 'Línea sobre el título', 'notFound.title': 'Título', 'notFound.copy': 'Descripción',
        'notFound.home': 'Enlace a la portada', 'notFound.work': 'Enlace a Trabajos',
      }],
    },
  },
  comunes: {
    archivo: 'comunes', titulo: 'Cabecera y pie', ruta: '/',
    secciones: {
      cabecera: ['Menú de la cabecera', {
        'nav.services': 'Enlace a servicios', 'nav.work': 'Enlace al portafolio', 'nav.apps': 'Enlace a aplicaciones',
        'nav.pricing': 'Enlace al presupuesto', 'nav.faq': 'Enlace a preguntas', 'nav.start': 'Botón para empezar un proyecto en la cabecera',
        'nav.startProject': 'Enlace para empezar un proyecto en el menú móvil', 'cta.start': 'Botón para empezar un proyecto desde las páginas',
        'cta.ask': 'Botón de consulta breve', 'cta.byEmail': 'Enlace de contacto por correo',
        'nav.main': 'Navegación principal · para lectores de pantalla', 'nav.mobile': 'Menú móvil · para lectores de pantalla',
      }],
      pie: ['Pie de página', {
        'footer.brandCopy': 'Descripción del estudio', 'footer.copyright': 'Línea de derechos de autor', 'footer.paymentMethods': 'Medios de pago',
        'footer.instagram': 'Enlace de Instagram · para lectores de pantalla', 'footer.privacy': 'Enlace a privacidad',
        'footer.terms': 'Enlace a condiciones de uso', 'footer.cookies': 'Enlace a cookies',
        'footer.cookieSettings': 'Botón de preferencias de cookies', 'nav.footer': 'Enlaces del pie · para lectores de pantalla',
      }],
      accesos: ['Botones flotantes de la web', {
        'dock.top': 'Volver arriba · para lectores de pantalla',
        'dock.language': 'Cambiar idioma · para lectores de pantalla', 'dock.chat': 'Abrir chat · para lectores de pantalla',
        'dock.chatShort': 'Abrir chat · botón', 'dock.more': 'Abrir los accesos rápidos',
        'dock.chatPrompt': 'Invitación del asistente', 'dock.currency': 'Cambiar moneda · para lectores de pantalla',
      }],
      asistente: ['Ventana del chat', {
        'chat.title': 'Título', 'chat.close': 'Botón de cierre', 'chat.intro': 'Bienvenida', 'chat.placeholder': 'Ejemplo en el campo de mensaje',
        'chat.send': 'Botón para enviar', 'chat.busy': 'Envío en curso', 'chat.error': 'Mensaje de error',
        'chat.briefingAction': 'Enlace al formulario de proyecto',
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
