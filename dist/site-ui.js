// Waika se visita en el navegador, sin avisos automáticos de instalación.
window.addEventListener("beforeinstallprompt", (event) => event.preventDefault());

if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".rail-card, .manifesto-card, .service, .app-item, .work-card, .quote-summary, .briefing-form, .review-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      if (reduced.matches) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

const waikaCopy = {
  "nav.services": { es: "Servicios", en: "Services" },
  "nav.work": { es: "Proyectos", en: "Work" },
  "nav.apps": { es: "Aplicaciones", en: "Applications" },
  "nav.pricing": { es: "Presupuesta tu web", en: "Build a quote" },
  "nav.method": { es: "Método", en: "Method" },
  "nav.faq": { es: "Preguntas frecuentes", en: "FAQ" },
  "nav.main": { es: "Navegación principal", en: "Main navigation" },
  "nav.mobile": { es: "Navegación móvil", en: "Mobile navigation" },
  "nav.footer": { es: "Información y enlaces", en: "Information and links" },
  "footer.instagram": { es: "Instagram de Waika Studios", en: "Waika Studios on Instagram" },
  "nav.start": { es: "Empezar", en: "Start" },
  "nav.startProject": { es: "Empezar un proyecto", en: "Start a project" },
  "cta.start": { es: "Empezar proyecto", en: "Start a project" },
  "cta.seeWork": { es: "Ver proyectos", en: "See our work" },
  "hero.titleOne": {"es":"Webs y apps","en":"Websites & apps"},
  "hero.titleTwo": {"es":"con carácter.","en":"with character."},
  "hero.copy": {"es":"Diseñamos y desarrollamos webs y aplicaciones para que tus clientes puedan reservar, comprar o pedirte un presupuesto.","en":"We design and build websites and apps that let your customers book, buy or request a quote."},
  "hero.eyebrow": {"es":"Waika Studios · Estudio digital desde 2016","en":"Waika Studios · Digital studio since 2016"},
  "marquee.strategy": { es: "ESTRATEGIA", en: "STRATEGY" },
  "marquee.design": { es: "DISEÑO WEB", en: "WEB DESIGN" },
  "marquee.ai": { es: "IA APLICADA", en: "APPLIED AI" },
  "marquee.content": { es: "CONTENIDO", en: "CONTENT" },
  "marquee.convert": { es: "WEBS QUE CONVIERTEN", en: "WEBS THAT CONVERT" },
  "marquee.motion": { es: "MOVIMIENTO CON PROPÓSITO", en: "PURPOSEFUL MOTION" },
  "marquee.systems": { es: "SISTEMAS QUE CRECEN", en: "SYSTEMS THAT GROW" },
  "marquee.pause": { es: "Pausar movimiento", en: "Pause motion" },
  "marquee.resume": { es: "Reanudar movimiento", en: "Resume motion" },
  "manifesto.eyebrow": { es: "Una mirada completa", en: "A broader view" },
  "manifesto.title": { es: "Menos ruido. Más intención en cada pantalla.", en: "Less noise. More intention on every screen." },
  "manifesto.copy": { es: "Waika une desarrollo web, comunicación e inteligencia artificial aplicada. No vendemos piezas sueltas: ordenamos lo que el negocio necesita decir, mostrar y automatizar.", en: "Waika brings together web development, communication and applied AI. We do more than deliver isolated pieces: we shape what a business needs to say, show and automate." },
  "manifesto.direct": { es: "Directo", en: "Direct" },
  "manifesto.cardTitle": { es: "Piensas el proyecto con quien lo ejecuta.", en: "Shape the project with the people building it." },
  "manifesto.cardCopy": { es: "Sin capas innecesarias, sin promesas infladas y sin estética genérica de plantilla.", en: "No unnecessary layers, inflated promises or generic template aesthetics." },
  "services.eyebrow": { es: "02 / Capacidades", en: "02 / Capabilities" },
  "services.title": { es: "Un sistema digital, no una lista de servicios.", en: "A digital system, not a list of services." },
  "service.webTitle": { es: "Webs con dirección", en: "Websites with direction" },
  "service.webCopy": { es: "Landings y sitios corporativos con narrativa, velocidad y contenido editable.", en: "Landing pages and corporate sites with a clear story, speed and editable content." },
  "service.aiTitle": { es: "Estrategia de IA", en: "AI strategy" },
  "service.aiCopy": { es: "Decisiones prácticas para incorporar IA donde reduce trabajo o mejora la venta.", en: "Practical ways to use AI where it reduces busywork or supports sales." },
  "service.toolsTitle": { es: "Herramientas a medida", en: "Custom tools" },
  "service.toolsCopy": { es: "Aplicaciones, formularios y automatizaciones que convierten información en acción.", en: "Apps, forms and automations that turn information into action." },
  "service.contentTitle": { es: "Contenido y redes", en: "Content and social" },
  "service.contentCopy": { es: "Piezas visuales, video, imagen y publicaciones con una voz reconocible.", en: "Visual assets, video, imagery and posts with a distinctive voice." },
  "portfolio.eyebrow": { es: "Portafolio web", en: "Web portfolio" },
  "portfolio.count": { es: "14 proyectos · 7 colaboraciones", en: "14 projects · 7 collaborations" },
  "portfolio.titleFirst": { es: "Trabajo real.", en: "Real work." },
  "portfolio.titleSecond": { es: "Enlaces reales.", en: "Live websites." },
  "portfolio.description": { es: "Proyectos desarrollados para clientes directos de Waikastudios y como colaborador web de Lymbicorp. Abre cualquier caso para verlo en funcionamiento.", en: "Projects built for Waika Studios clients and in collaboration with Lymbicorp. Open any project to see the live website." },
  "portfolio.explore": { es: "Explora los proyectos.", en: "Explore the projects." },
  "portfolio.drag": { es: "Desliza o arrastra para recorrerlos. Abre cualquier tarjeta para visitar la web real.", en: "Scroll or drag to browse. Open any card to visit its live website." },
  "portfolio.next": { es: "¿Quieres que el siguiente sea el tuyo?", en: "Shall we build yours next?" },
  "portfolio.nextCopy": { es: "Cuéntanos qué necesitas y saldrás del onboarding con un briefing claro para empezar.", en: "Tell us what you need and leave the briefing with a clear starting point." },
  "system.eyebrow": { es: "04 / Sistema de trabajo", en: "04 / How we work" },
  "system.label": { es: "Sistema de trabajo de Waika", en: "Waika workflow" },
  "system.title": { es: "De idea dispersa a presencia lista para salir.", en: "From scattered idea to launch-ready presence." },
  "system.copy": { es: "Cada proyecto avanza con decisiones visibles: primero entendemos, después damos forma y solo entonces publicamos.", en: "Every project moves through clear decisions: first we understand, then shape, and only then publish." },
  "system.brief": { es: "Brief", en: "Brief" }, "system.listen": { es: "Escuchar", en: "Listen" },
  "system.briefCopy": { es: "Nombre, objetivo, público, referencias, materiales y lo que no debe perderse.", en: "Name, goal, audience, references, materials and what must not be lost." },
  "system.direction": { es: "Dirección", en: "Direction" }, "system.organize": { es: "Ordenar", en: "Shape" },
  "system.directionCopy": { es: "Copy, estructura, tono visual y ritmo de scroll antes de producir recursos.", en: "Copy, structure, visual tone and scroll rhythm before producing assets." },
  "system.build": { es: "Construcción", en: "Build" }, "system.test": { es: "Probar", en: "Test" },
  "system.buildCopy": { es: "HTML real, movimiento medido, estados del formulario y respuesta móvil.", en: "Real code, measured motion, form states and a polished mobile experience." },
  "system.delivery": { es: "Entrega", en: "Delivery" }, "system.publish": { es: "Publicar", en: "Launch" },
  "system.deliveryCopy": { es: "Revisión, ajustes finales, dominio, analítica y base preparada para crecer.", en: "Review, final adjustments, domain, analytics and a foundation for growth." },
  "system.after": { es: "Después", en: "After launch" }, "system.iterate": { es: "Iterar", en: "Iterate" },
  "system.afterCopy": { es: "Campañas, IA, contenido y nuevas piezas según lo que el negocio aprenda.", en: "Campaigns, AI, content and new features shaped by what the business learns." },
  "offer.eyebrow": { es: "05 / Oferta inicial", en: "05 / Launch offer" },
  "offer.title": { es: "Primera versión de landing premium en 24-48 horas laborables.", en: "First premium landing-page version in 24-48 business hours." },
  "offer.copy": { es: "El plazo empieza cuando pago, onboarding y materiales obligatorios están completos.", en: "The clock starts once payment, the briefing and required materials are complete." },
  "offer.commitment": { es: "Compromiso Waika", en: "Waika commitment" },
  "offer.commitmentLabel": { es: "Garantía de plazo", en: "Delivery-time guarantee" },
  "offer.refund": { es: "Si la primera versión no está lista dentro de 24-48 horas laborables, te devolvemos el 50%.", en: "If the first version is not ready within 24-48 business hours, we refund 50%." },
  "offer.guaranteeFine": { es: "Aplica a la primera versión una vez completados pago, briefing y materiales; no a cambios posteriores ni a la fecha de publicación.", en: "Applies to the first version after payment, briefing and materials are complete; not to later revisions or publication date." },
  "method.eyebrow": { es: "06 / Método", en: "06 / Method" },
  "method.title": { es: "Un proceso corto, visible y revisable.", en: "A short, transparent and reviewable process." },
  "method.brief": { es: "Reunimos objetivos, materiales y referencias.", en: "We gather goals, materials and references." },
  "method.story": { es: "Definimos escenas, copy y movimiento antes de gastar saldo visual.", en: "We define scenes, copy and motion before spending generation credits." },
  "method.build": { es: "Construimos la web con contenido real y recursos temporales si hace falta.", en: "We build with real content and temporary assets when needed." },
  "method.review": { es: "Revisamos, ajustamos y dejamos el proyecto listo para usar.", en: "We review, refine and get the project ready to use." },
  "about.eyebrow": { es: "07 / Waika Studios", en: "07 / Waika Studios" },
  "about.title": { es: "Un estudio pequeño para trabajar cerca.", en: "A small studio, close to the work." },
  "about.copy": { es: "Desde 2016, Waika une diseño y tecnología para trabajar con clientes internacionales. El proceso es remoto, directo y colaborativo: pensar, hacer, medir y ajustar.", en: "Since 2016, Waika has brought design and technology together for international clients. We work remotely and collaboratively: think, build, measure and refine." },
  "about.mapAlt": { es: "Mapa del alcance internacional de Waika Studios: proyectos en Canadá, Estados Unidos, Panamá, Venezuela y España.", en: "Map of Waika Studios' international work: projects in Canada, the United States, Panama, Venezuela and Spain." },
  "about.mapCaption": { es: "Países donde hemos realizado proyectos · trabajo remoto", en: "Countries where we've completed projects · remote work" },
  "footer.copyright": { es: "© Waika Studios", en: "© Waika Studios" },
  "footer.brandCopy": { es: "Diseño digital e inteligencia artificial aplicada.", en: "Digital design and applied artificial intelligence." },
  "footer.paymentMethods": { es: "Métodos de pago", en: "Payment methods" },
  "tools.eyebrow": { es: "Herramientas que usamos", en: "Tools we use" },
  "portfolio.all": { es: "Ver los 14 proyectos web ↗", en: "See all 14 websites ↗" },
  "pricing.title": { es: "Tu web, a tu medida.", en: "Your website, your way." },
  "pricing.intro": { es: "Elige cuántas páginas necesitas y añade las funciones que te ayudarían. Verás cómo cambia una estimación inicial, sin compromiso.", en: "Choose the number of pages and features you need. See an initial estimate adjust as you go, with no obligation." },
  "pricing.webTitle": { es: "Landing interactiva", en: "Interactive landing page" },
  "pricing.webDescription": { es: "Una página para presentar tu oferta, explicar tu negocio y captar contactos. No incluye panel de administración.", en: "A page to present your offer, explain your business and attract enquiries. No admin dashboard included." },
  "pricing.webPrice": { es: "$250", en: "$250" },
  "pricing.editableTitle": { es: "Landing con contenido editable", en: "Landing page with editable content" },
  "pricing.editableDescription": { es: "Incluye un panel para editar los textos e imágenes acordados. No es un constructor visual para rehacer toda la web.", en: "Includes a panel to edit the agreed text and images. It is not a visual builder for rebuilding the whole website." },
  "pricing.editablePrice": { es: "$350", en: "$350" },
  "pricing.socialTitle": { es: "Gestión de redes sociales", en: "Social media management" },
  "pricing.socialDescription": { es: "Plan de gestión desde el alcance acordado. La frecuencia y las piezas se detallan en la propuesta.", en: "A management plan based on an agreed scope. Posting frequency and assets are defined in the proposal." },
  "pricing.socialPrice": { es: "Desde $250", en: "From $250" },
  "pricing.moreTitle": { es: "Aplicaciones y trabajo a medida", en: "Custom apps and software" },
  "pricing.moreDescription": { es: "Analizamos primero el proceso y el alcance. La asesoría se puede contratar por hora; la tarifa se confirma antes de reservar.", en: "We first assess the workflow and scope. Consulting is available by the hour; the rate is confirmed before booking." },
  "pricing.morePrice": { es: "Bajo estudio", en: "Scoping first" },
  "pricing.listOne": { es: "Diseño adaptable a móvil y escritorio", en: "Responsive design for mobile and desktop" },
  "pricing.listTwo": { es: "Estructura pensada para el objetivo del negocio", en: "A structure shaped around the business goal" },
  "pricing.listThree": { es: "Revisión del contenido y de la navegación", en: "Content and navigation review" },
  "pricing.listFour": { es: "Primera versión en 24-48 horas laborables, según condiciones", en: "First version in 24-48 business hours, subject to the conditions" },
  "pricing.editOne": { es: "Todo lo incluido en la landing interactiva", en: "Everything included in the interactive landing page" },
  "pricing.editTwo": { es: "Panel para textos e imágenes acordados", en: "A dashboard for agreed text and images" },
  "pricing.editThree": { es: "Control editorial sin rehacer la estructura", en: "Editorial control without rebuilding the structure" },
  "pricing.socialOne": { es: "Alcance y calendario definidos contigo", en: "Scope and schedule defined with you" },
  "pricing.socialTwo": { es: "Gestión mensual desde el paquete acordado", en: "Monthly management from the agreed package" },
  "pricing.customOne": { es: "Aplicaciones, CRM y automatizaciones", en: "Apps, CRMs and automations" },
  "pricing.customTwo": { es: "Presupuesto después de entender el proceso", en: "A quote after understanding the workflow" },
  "pricing.taxNote": { es: "Precios orientativos; el alcance, los impuestos aplicables y las condiciones se confirman en la propuesta.", en: "Indicative prices. Scope, applicable taxes and terms are confirmed in the proposal." },
  "pricing.guaranteeTitle": { es: "Primera versión de la landing en 24-48 horas laborables.", en: "First landing-page version in 24-48 business hours." },
  "pricing.guaranteeCopy": { es: "La garantía del 50% se limita a la landing page. El plazo empieza cuando el pago, el briefing y los materiales necesarios están completos; no cubre extras ni rondas posteriores de cambios.", en: "The 50% guarantee applies only to the landing page. The clock starts when payment, the briefing and required materials are complete; extras and later revision rounds are not covered." },
  "pricing.guaranteeSmall": { es: "El plazo se refiere a la primera versión, no a la publicación final. El presupuesto y las condiciones se confirman por escrito.", en: "The deadline applies to the first version, not final publication. The estimate and terms are confirmed in writing." },
  "pricing.ctaTitle": { es: "Cuéntanos qué necesitas construir.", en: "Tell us what you need to build." },
  "quote.kicker": { es: "Tu web, a tu medida", en: "Built around your needs" },
  "quote.title": { es: "Empieza por lo esencial. Añade lo que te sirva.", en: "Start with the essentials. Add what helps." },
  "quote.pagesTitle": { es: "¿Cuántas páginas imaginas?", en: "How many pages do you need?" },
  "quote.pagesHint": { es: "1 página base · hasta 10 páginas", en: "1 base page · up to 10 pages" },
  "quote.pagesAria": { es: "Cantidad de páginas de la web", en: "Number of website pages" },
  "quote.pagesDescription": { es: "La primera página cuesta $250. Cada página adicional suma $75 a esta estimación.", en: "The first page is $250. Each additional page adds $75 to this estimate." },
  "quote.addonsTitle": { es: "¿Qué funciones quieres incluir?", en: "Which features would you like?" },
  "quote.adminTitle": { es: "Contenido editable", en: "Editable content" },
  "quote.adminCopy": { es: "Panel para editar textos e imágenes acordados.", en: "A dashboard for editing agreed text and images." },
  "quote.formTitle": { es: "Formulario de contacto", en: "Contact form" },
  "quote.formCopy": { es: "Recibe consultas desde tu propia web.", en: "Receive enquiries from your website." },
  "quote.chatTitle": { es: "Chatbot con IA", en: "AI chatbot" },
  "quote.chatCopy": { es: "Asistente conectado a la información de tu negocio.", en: "An assistant grounded in your business information." },
  "quote.onboardingTitle": { es: "Onboarding paso a paso", en: "Step-by-step onboarding" },
  "quote.onboardingCopy": { es: "Formulario guiado para solicitudes más completas.", en: "A guided form for more complete enquiries." },
  "quote.signupTitle": { es: "Captación para newsletter", en: "Newsletter signup" },
  "quote.signupCopy": { es: "Un formulario para que se suscriban a tus novedades.", en: "A form for visitors to subscribe to your updates." },
  "quote.weeklyTitle": { es: "Boletín semanal automatizado", en: "Automated weekly newsletter" },
  "quote.weeklyCopy": { es: "Puesta en marcha para preparar y enviar contenido semanal.", en: "Setup to prepare and send weekly content." },
  "quote.summaryKicker": { es: "Estimación inicial", en: "Initial estimate" },
  "quote.summaryTitle": { es: "Tu web", en: "Your website" },
  "quote.summaryCaption": { es: "Presupuesto orientativo · USD", en: "Indicative estimate · USD" },
  "quote.guarantee": { es: "La garantía del 50% corresponde a la landing base de $250 en 24-48 horas laborables, si se cumplen las condiciones. No cubre extras.", en: "The 50% guarantee applies to the $250 base landing page within 24-48 business hours, subject to the terms. Extras are not covered." },
  "quote.noGuarantee": { es: "La garantía de 24-48 horas y devolución del 50% se ofrece solo para una landing page; no aplica a webs multipágina.", en: "The 24-48 hour, 50% refund guarantee is for a landing page only; it does not apply to multi-page websites." },
  "quote.continue": { es: "Continuar con el briefing", en: "Continue to the project brief" },
  "quote.disclaimer": { es: "Importes estimativos, no vinculantes. Dominio y hosting incluidos el primer año en la landing base. Renovaciones, IVA y costes de servicios externos se confirman aparte.", en: "Indicative, non-binding estimates. One year of domain and hosting is included in the base landing page. Renewals, VAT and third-party service costs are confirmed separately." },
  "quote.note": { es: "El panel, el chatbot, el boletín y otras integraciones pueden implicar costes de licencias, consumo o mantenimiento que no están incluidos en este cálculo.", en: "The admin panel, chatbot, newsletter and other integrations may have licensing, usage or maintenance costs not included in this estimate." },
  "quote.otherTitle": { es: "¿Buscas algo distinto?", en: "Looking for something else?" },
  "quote.baseLine": { es: "Landing · {count} página", en: "Landing page · {count} page" },
  "quote.baseLinePlural": { es: "Landing · {count} páginas", en: "Website · {count} pages" },
  "quote.extraPage": { es: "{count} página adicional", en: "{count} additional page" },
  "quote.extraPages": { es: "{count} páginas adicionales", en: "{count} additional pages" },
  "quote.onePage": { es: "1 página", en: "1 page" },
  "quote.nPages": { es: "{count} páginas", en: "{count} pages" },
  "quote.addon.admin": { es: "Contenido editable", en: "Editable content" },
  "quote.addon.form": { es: "Formulario de contacto", en: "Contact form" },
  "quote.addon.chatbot": { es: "Chatbot con IA", en: "AI chatbot" },
  "quote.addon.onboarding": { es: "Onboarding paso a paso", en: "Step-by-step onboarding" },
  "quote.addon.signup": { es: "Captación para newsletter", en: "Newsletter signup" },
  "quote.addon.weekly": { es: "Boletín semanal · puesta en marcha", en: "Weekly newsletter · setup" },
  "quote.briefTitle": { es: "Estimación seleccionada en el presupuestador:", en: "Estimate selected in the quote builder:" },
  "quote.briefPages": { es: "Páginas", en: "Pages" },
  "quote.briefExtras": { es: "Funciones", en: "Features" },
  "quote.briefNoExtras": { es: "Sin extras seleccionados", en: "No extras selected" },
  "quote.briefEstimate": { es: "Estimación orientativa", en: "Indicative estimate" },
  "quote.briefKicker": { es: "Tu selección del presupuestador", en: "Your quote-builder selection" },
  "quote.briefCaption": { es: "Estimación orientativa; confirmaremos el alcance antes de preparar la propuesta.", en: "Indicative estimate; we will confirm the scope before preparing your proposal." },
  "notFound.label": { es: "404 · Enlace sin destino", en: "404 · No destination" },
  "notFound.title": { es: "Este camino no existe.", en: "This path does not exist." },
  "notFound.copy": { es: "La dirección puede haber cambiado. Volvamos a una página que sí te acerque a tu próximo proyecto.", en: "This address may have changed. Let's get you back to a page that can move your next project forward." },
  "notFound.home": { es: "Volver al inicio", en: "Back to the homepage" },
  "notFound.work": { es: "Ver proyectos", en: "Explore our work" },
  "work.title": { es: "Webs reales. Contexto claro.", en: "Real websites. Clear context." },
  "work.intro": { es: "Un recorrido por proyectos para clientes de Waika Studios y colaboraciones realizadas para otras agencias.", en: "A selection of websites built for Waika Studios clients and projects delivered in collaboration with other agencies." },
  "work.client": { es: "Cliente Waika", en: "Waika client" },
  "work.agency": { es: "Colaboración para Lymbicorp", en: "Built for Lymbicorp" },
  "work.open": { es: "Visitar web ↗", en: "Visit website ↗" },
  "work.carouselLabel": { es: "Proyectos web de Waika Studios", en: "Waika Studios web projects" },
  "work.skip": { es: "Proyecto anterior", en: "Previous project" },
  "work.next": { es: "Proyecto siguiente", en: "Next project" },
  "work.previousText": { es: "Anterior", en: "Previous" },
  "work.nextText": { es: "Siguiente", en: "Next" },
  "work.cta": { es: "¿Tienes un proyecto parecido?", en: "Working on a similar project?" },
  "apps.title": { es: "Software para resolver trabajo real.", en: "Software built to solve real work." },
  "apps.intro": { es: "Aplicaciones, sistemas y herramientas que muestran cómo convertimos necesidades de negocio en productos digitales.", en: "Apps, systems and tools that show how business needs can become useful digital products." },
  "apps.private": { es: "Muestra de producto · sin datos de clientes", en: "Product showcase · no client data" },
  "apps.type.kitchen": { es: "Producto digital · Cocina", en: "Digital product · Kitchen design" },
  "apps.type.wellbeing": { es: "Producto digital · Bienestar", en: "Digital product · Wellbeing" },
  "apps.type.planning": { es: "Producto digital · Planificación técnica", en: "Digital product · Technical planning" },
  "apps.type.management": { es: "Herramienta interna · Gestión", en: "Internal tool · Management" },
  "apps.type.construction": { es: "Herramienta interna · Construcción", en: "Internal tool · Construction" },
  "apps.cta": { es: "¿Qué herramienta le ahorraría tiempo a tu equipo?", en: "What tool would save your team time?" },
  "apps.screenshotPending": { es: "Captura de demostración pendiente", en: "Demo screenshot pending" },
  "apps.open": { es: "Abrir aplicación", en: "Open app" },
  "apps.kitchen": { es: "Planos técnicos de cocina", en: "Kitchen planning" },
  "apps.kitchenCopy": { es: "Convierte croquis e imágenes en planos ajustables. Permite revisar medidas y módulos, guardar borradores y exportar documentación visual.", en: "Turn sketches and images into editable plans. Review dimensions and units, save drafts and export visual documentation." },
  "apps.kalorai": { es: "Análisis de comidas con IA", en: "AI-assisted meal tracking" },
  "apps.kaloraiCopy": { es: "Analiza una comida desde una foto, registra calorías y macronutrientes y propone la siguiente comida según los objetivos de cada persona.", en: "Analyze a meal from a photo, track calories and macros, and suggest a next meal based on personal goals." },
  "apps.lightplan": { es: "Planificación de instalaciones", en: "Installation planning" },
  "apps.lightplanCopy": { es: "Coloca y organiza elementos eléctricos, iluminación, domótica, seguridad y climatización sobre un plano. Incluye capas y exportación.", en: "Place and organize electrical, lighting, smart-home, security and climate-control elements on a floor plan, with layers and exports." },
  "apps.crm": { es: "CRM interno para equipos", en: "Internal team CRM" },
  "apps.crmCopy": { es: "Un sistema de gestión de clientes, oportunidades, agenda y seguimiento, diseñado alrededor del proceso de un equipo de reformas.", en: "A customer, opportunity, calendar and follow-up system shaped around a home renovation team's workflow." },
  "apps.budget": { es: "Presupuestos de obra", en: "Renovation estimates" },
  "apps.budgetCopy": { es: "Herramienta para preparar y revisar presupuestos con partidas, costes y control de cambios adaptados al trabajo de reformas.", en: "A tool for preparing and reviewing renovation estimates, line items, costs and changes." },
  "apps.disclaimer": { es: "Estas fichas presentan muestras visuales sin datos personales ni de clientes. Cuando hay un enlace disponible, aparece junto a la aplicación.", en: "These visual showcases contain no personal or client data. Where available, a link appears alongside the application." },
  "faq.title": { es: "Preguntas claras. Decisiones mejores.", en: "Clear answers. Better decisions." },
  "faq.eyebrow": { es: "08 / Preguntas frecuentes", en: "08 / Frequently asked questions" },
  "faq.intro": { es: "Lo que conviene saber antes de iniciar una web, solicitar una propuesta o completar el briefing.", en: "What to know before starting a website, requesting a proposal or completing the project briefing." },
  "faq.all": { es: "Ver todas las preguntas", en: "Browse all questions" },
  "faq.q1": { es: "¿Cómo funciona el plazo de 24-48 horas?", en: "How does the 24-48 hour timeline work?" },
  "faq.a1": { es: "Se refiere a la primera versión de una landing cubierta por la propuesta. El reloj empieza cuando el pago, el briefing y los materiales necesarios están completos. Si Waika no cumple ese plazo, devuelve el 50% del importe cubierto. No es una promesa de publicación final en ese mismo plazo.", en: "It applies to the first version of a landing page covered by the proposal. The clock starts when payment, the briefing and required materials are complete. If Waika misses that deadline, 50% of the covered fee is refunded. It is not a promise of final publication within that same window." },
  "faq.q2": { es: "¿Cómo se calcula el presupuesto de mi web?", en: "How is my website estimate calculated?" },
  "faq.a2": { es: "La landing de una página parte de $250, con dominio y hosting incluidos durante el primer año. Las páginas y funciones adicionales suman importes estimativos en el presupuestador; el alcance y el precio final se confirman por escrito.", en: "A one-page landing starts at $250, including domain and hosting for the first year. Additional pages and features add indicative amounts in the quote builder; the final scope and price are confirmed in writing." },
  "faq.q3": { es: "¿El precio incluye dominio y alojamiento?", en: "Are domain and hosting included?" },
  "faq.a3": { es: "La landing base incluye el dominio y el hosting durante el primer año. Las renovaciones posteriores y los servicios de terceros pueden generar costes adicionales y se detallan en la propuesta.", en: "The base landing page includes domain and hosting for the first year. Later renewals and third-party services may add costs, which are detailed in the proposal." },
  "faq.q4": { es: "¿Puedo pedir una aplicación o un CRM a medida?", en: "Can I request a custom app or CRM?" },
  "faq.a4": { es: "Sí. Primero estudiamos el proceso, los usuarios y las integraciones necesarias. Después preparamos un presupuesto específico. No publicamos un precio cerrado sin conocer el alcance.", en: "Yes. We first assess the workflow, users and required integrations, then prepare a project-specific quote. We do not publish a fixed price without understanding the scope." },
  "faq.q5": { es: "¿Qué ocurre después de enviar el briefing?", en: "What happens after I send the briefing?" },
  "faq.a5": { es: "El briefing se envía a nuestro flujo interno para organizar la información del proyecto. Revisamos las respuestas y nos ponemos en contacto para aclarar el alcance y preparar los siguientes pasos.", en: "Your briefing goes to our internal workflow so we can organize the project information. We review it and follow up to clarify scope and agree on next steps." },
  "faq.q6": { es: "¿Gestionan redes sociales y crean contenido?", en: "Do you manage social media and create content?" },
  "faq.a6": { es: "La gestión de redes empieza en $250. La frecuencia, las piezas y el alcance se detallan en la propuesta. Los paquetes de creación de contenido se están definiendo; consúltanos para valorar el formato adecuado.", en: "Social media management starts at $250. Frequency, assets and scope are specified in the proposal. Content-creation packages are still being defined; contact us to discuss the right format." },
  "faq.q7": { es: "¿Puedo solicitar asesoría?", en: "Can I book a consultation?" },
  "faq.a7": { es: "Sí, la asesoría puede contratarse por hora. Confirmaremos la tarifa y el formato antes de reservar.", en: "Yes, consulting can be booked by the hour. We confirm the rate and format before booking." },
  "faq.cta": { es: "¿No encuentras tu respuesta?", en: "Didn't find your answer?" },
  "testimonials.eyebrow": { es: "Opiniones de clientes · Google", en: "Client reviews · Google" },
  "testimonials.title": { es: "El trabajo se nota en la experiencia.", en: "Good work is felt in the experience." },
  "testimonials.rating": { es: "8 reseñas en Google", en: "8 Google reviews" },
  "testimonials.ratingAria": { es: "Ver el perfil de Waika Studios y sus 8 reseñas en Google; valoración media 5 de 5.", en: "See Waika Studios' Google profile and all 8 reviews; average rating 5 out of 5." },
  "testimonials.group": { es: "Reseñas de clientes publicadas en Google", en: "Client reviews published on Google" },
  "testimonials.stars": { es: "5 de 5 estrellas", en: "5 out of 5 stars" },
  "testimonials.client": { es: "Cliente", en: "Client" },
  "testimonials.all": { es: "Ver perfil y reseñas en Google ↗", en: "See our Google profile and reviews ↗" },
  "testimonials.pause": { es: "Pausar movimiento", en: "Pause motion" },
  "testimonials.resume": { es: "Reanudar movimiento", en: "Resume motion" },
  "legal.notice": { es: "Antes del lanzamiento público hay que confirmar la identidad legal registrada de Waika Studios, domicilio de contacto, plazo de conservación y condiciones contractuales definitivas.", en: "Before public launch, confirm Waika Studios' registered legal identity, contact address, retention period and final contractual terms." },
  "footer.privacy": { es: "Privacidad", en: "Privacy" },
  "footer.terms": { es: "Términos", en: "Terms" },
  "footer.cookies": { es: "Cookies", en: "Cookies" },
  "footer.cookieSettings": { es: "Configurar cookies", en: "Cookie settings" },
  "dock.top": { es: "Volver arriba", en: "Back to top" },
  "dock.language": { es: "Cambiar idioma", en: "Change language" },
  "dock.chat": { es: "Abrir el asistente", en: "Open assistant" },
  "dock.more": { es: "Accesos rápidos", en: "Quick actions" },
  "dock.chatShort": { es: "Chat", en: "Chat" },
  "dock.languageShort": { es: "EN", en: "ES" },
  "dock.topShort": { es: "Arriba", en: "Top" },
  "dock.chatPrompt": { es: "Hola, estoy aquí para ayudarte", en: "Hi, I’m here to help" },
  "dock.currency": { es: "Cambiar divisa", en: "Change currency" },
  "dock.currencyShort": { es: "USD", en: "USD" },
  "chat.title": { es: "Asistente Waika", en: "Waika assistant" },
  "chat.close": { es: "Cerrar asistente", en: "Close assistant" },
  "chat.intro": { es: "Puedo orientarte sobre servicios, precios y cómo empezar. Si tu proyecto es específico, prepara el briefing.", en: "I can help with services, pricing and how to get started. For a project-specific proposal, start the briefing." },
  "chat.placeholder": { es: "Escribe tu pregunta…", en: "Ask a question…" },
  "chat.send": { es: "Enviar", en: "Send" },
  "chat.busy": { es: "Pensando…", en: "Thinking…" },
  "chat.thinking": { es: "Pensando…", en: "Thinking…" },
  "chat.retry": { es: "Reintentar", en: "Retry" },
  "chat.error": { es: "Ahora no puedo responder. Puedes continuar por el briefing.", en: "I can't reply right now. You can continue through the project briefing." },
  "chat.opening": { es: "Hola. ¿Qué te gustaría saber sobre Waika?", en: "Hi. What would you like to know about Waika?" },
  "chat.briefingAction": { es: "Completar el briefing ↗", en: "Complete the project brief ↗" },
  "cookie.title": { es: "Tu privacidad, primero.", en: "Your privacy comes first." },
  "cookie.message": { es: "Este sitio solo usa almacenamiento necesario para recordar tus preferencias. No activamos analítica ni publicidad sin permiso.", en: "This site only uses essential storage to remember your preferences. Analytics and advertising stay off unless you opt in." },
  "cookie.accept": { es: "Aceptar opcionales", en: "Accept optional" },
  "cookie.reject": { es: "Rechazar opcionales", en: "Reject optional" },
  "cookie.settings": { es: "Configurar", en: "Settings" },
  "cookie.preferences": { es: "Preferencias de privacidad", en: "Privacy preferences" },
  "cookie.necessary": { es: "Necesarias", en: "Essential" },
  "cookie.necessaryHelp": { es: "Mantienen funciones básicas, como recordar este ajuste.", en: "Keep basic features working, such as remembering this choice." },
  "cookie.analytics": { es: "Analítica", en: "Analytics" },
  "cookie.analyticsHelp": { es: "Ayuda a entender el uso del sitio. Actualmente no se carga ninguna herramienta de analítica.", en: "Helps us understand site usage. No analytics tool is currently loaded." },
  "cookie.marketing": { es: "Marketing", en: "Marketing" },
  "cookie.marketingHelp": { es: "Permite funciones promocionales. Actualmente no se carga ninguna herramienta de marketing.", en: "Enables promotional features. No marketing tool is currently loaded." },
  "cookie.save": { es: "Guardar preferencias", en: "Save preferences" },
  "cookie.cancel": { es: "Cancelar", en: "Cancel" },
  "cookie.onlyNecessary": { es: "Solo necesarias", en: "Essential only" },
  "cookie.close": { es: "Cerrar preferencias", en: "Close preferences" },
  "onboarding.title": { es: "Vamos a darle dirección.", en: "Let's give it direction." },
  "onboarding.subtitle": { es: "Unas preguntas bien elegidas para entender tu negocio, ordenar la idea y llegar a una primera propuesta con criterio.", en: "A few thoughtful questions to understand your business, shape the idea and prepare a considered proposal." },
  "onboarding.step": { es: "Paso", en: "Step" },
  "onboarding.progress": { es: "Progreso del briefing", en: "Briefing progress" },
  "onboarding.continue": { es: "Continuar", en: "Continue" },
  "onboarding.send": { es: "Enviar briefing", en: "Send briefing" },
  "onboarding.back": { es: "Atrás", en: "Back" },
  "onboarding.clear": { es: "Borrar respuestas guardadas", en: "Clear saved answers" },
  "onboarding.skip": { es: "Saltar al formulario", en: "Skip to the briefing" },
  "onboarding.backHome": { es: "Volver a Waika Studios", en: "Back to Waika Studios" },
  "onboarding.honeypot": { es: "Deja este campo vacío", en: "Leave this field empty" },
  "onboarding.emailPlaceholder": { es: "tu@email.com", en: "you@example.com" },
  "onboarding.saved": { es: "Tus respuestas se guardan en este dispositivo durante 48 horas. Puedes borrarlas cuando quieras.", en: "Your answers are saved on this device for 48 hours. You can clear them at any time." },
  "onboarding.received": { es: "Gracias. Tu briefing se ha enviado correctamente. Revisaremos la información y nos pondremos en contacto contigo lo antes posible.", en: "Thank you. Your briefing was sent successfully. We'll review it and get back to you as soon as we can." },
  "onboarding.sending": { es: "Enviando tu briefing…", en: "Sending your briefing…" },
  "onboarding.invalid": { es: "No pudimos validar el formulario. Recarga la página e inténtalo de nuevo.", en: "We couldn't validate the form. Reload the page and try again." },
  "onboarding.error": { es: "No pudimos enviarlo. Revisa la conexión e inténtalo de nuevo; tus respuestas siguen guardadas.", en: "We couldn't send it. Check your connection and try again; your answers are still saved." },
  "onboarding.required": { es: "Completa este paso para continuar.", en: "Complete this step to continue." }
  ,"onboarding.namePlaceholder": { es: "Nombre y apellidos", en: "First and last name" }
  ,"onboarding.projectPlaceholder": { es: "¿Cómo se llama?", en: "What is it called?" }
  ,"onboarding.businessPlaceholder": { es: "Qué vendes, qué haces y qué te hace diferente...", en: "What you offer and what makes you different…" }
  ,"onboarding.audiencePlaceholder": { es: "Tipo de cliente, sector, ubicación, nivel de conocimiento...", en: "Customer type, industry, location, level of awareness…" }
  ,"onboarding.successPlaceholder": { es: "Más llamadas, más confianza, más ventas, ahorrar tiempo...", en: "More calls, trust or sales; less time spent…" }
  ,"onboarding.mustPlaceholder": { es: "Una sección, integración, idioma, función o limitación...", en: "A section, integration, language, feature or constraint…" }
  ,"onboarding.sectionsPlaceholder": { es: "Inicio, servicios, quiénes somos, casos, contacto...", en: "Home, services, about, case studies, contact…" }
  ,"onboarding.materialsPlaceholder": { es: "Logo, fotos, textos, vídeos, testimonios, catálogo, redes...", en: "Logo, photos, copy, video, testimonials, catalogue, social…" }
  ,"onboarding.referencesPlaceholder": { es: "Pega una o varias URLs, una por línea...", en: "Paste one or more URLs, one per line…" }
  ,"onboarding.notesPlaceholder": { es: "Color, ritmo, tipografía, movimiento, fotografía, tono...", en: "Colour, pace, typography, motion, photography, tone…" }
  ,"onboarding.timingPlaceholder": { es: "Lanzamiento, campaña, evento, urgencia o ninguna fecha concreta...", en: "Launch, campaign, event, urgency or no specific date…" }
};

Object.assign(waikaCopy, {"headline.fixed":{"es":"Diseñamos","en":"We design"},"headline.first":{"es":"páginas web.","en":"websites."},"headline.second":{"es":"aplicaciones.","en":"apps."},"headline.third":{"es":"tiendas online.","en":"online stores."},"headline.fourth":{"es":"soluciones con IA.","en":"AI tools."},"headline.intro":{"es":"Un solo equipo para diseñar y desarrollar tu web o aplicación, desde la primera idea hasta el lanzamiento.","en":"One team to design and build your website or app, from the first idea to launch."},"headline.pause":{"es":"Pausar titular","en":"Pause headline"},"headline.resume":{"es":"Reanudar titular","en":"Resume headline"},"hero.eyebrow":{"es":"Waika Studios · Estudio digital desde 2016","en":"Waika Studios · Digital studio since 2016"},"hero.titleOne":{"es":"Webs y apps","en":"Websites & apps"},"hero.titleTwo":{"es":"con carácter.","en":"with character."},"hero.copy":{"es":"Diseñamos y desarrollamos webs y aplicaciones para que tus clientes puedan reservar, comprar o pedirte un presupuesto.","en":"We design and build websites and apps that let your customers book, buy or request a quote."},"hero.previous":{"es":"Proyecto anterior","en":"Previous project"},"hero.next":{"es":"Proyecto siguiente","en":"Next project"},"hero.selection":{"es":"Proyectos seleccionados","en":"Selected projects"},"cta.seeWork":{"es":"Ver proyectos","en":"See our work"},"marquee.strategy":{"es":"ESTRATEGIA","en":"STRATEGY"},"marquee.design":{"es":"DISEÑO WEB","en":"WEB DESIGN"},"marquee.ai":{"es":"IA APLICADA","en":"APPLIED AI"},"marquee.content":{"es":"CONTENIDO","en":"CONTENT"},"marquee.convert":{"es":"WEBS QUE CONVIERTEN","en":"WEBS THAT CONVERT"},"marquee.motion":{"es":"MOVIMIENTO CON PROPÓSITO","en":"PURPOSEFUL MOTION"},"marquee.systems":{"es":"SISTEMAS QUE CRECEN","en":"SYSTEMS THAT GROW"},"marquee.pause":{"es":"Pausar movimiento","en":"Pause motion"},"marquee.resume":{"es":"Reanudar movimiento","en":"Resume motion"},"services.eyebrow":{"es":"02 / Capacidades","en":"02 / Capabilities"},"services.title":{"es":"Un sistema digital, no una lista de servicios.","en":"A digital system, not a list of services."},"service.webTitle":{"es":"Webs con dirección","en":"Websites with direction"},"service.webCopy":{"es":"Landings y sitios corporativos con narrativa, velocidad y contenido editable.","en":"Landing pages and corporate sites with a clear story, speed and editable content."},"service.aiTitle":{"es":"Estrategia de IA","en":"AI strategy"},"service.aiCopy":{"es":"Decisiones prácticas para incorporar IA donde reduce trabajo o mejora la venta.","en":"Practical ways to use AI where it reduces busywork or supports sales."},"service.toolsTitle":{"es":"Herramientas a medida","en":"Custom tools"},"service.toolsCopy":{"es":"Aplicaciones, formularios y automatizaciones que convierten información en acción.","en":"Apps, forms and automations that turn information into action."},"service.contentTitle":{"es":"Contenido y redes","en":"Content and social"},"service.contentCopy":{"es":"Piezas visuales, video, imagen y publicaciones con una voz reconocible.","en":"Visual assets, video, imagery and posts with a distinctive voice."},"portfolio.eyebrow":{"es":"Portafolio web","en":"Web portfolio"},"portfolio.titleFirst":{"es":"Trabajo real.","en":"Real work."},"portfolio.titleSecond":{"es":"Enlaces reales.","en":"Live websites."},"portfolio.description":{"es":"Proyectos desarrollados para clientes directos de Waikastudios y como colaborador web de Lymbicorp. Abre cualquier caso para verlo en funcionamiento.","en":"Projects built for Waika Studios clients and in collaboration with Lymbicorp. Open any project to see the live website."},"portfolio.count":{"es":"{proyectos} proyectos · {colaboraciones} colaboraciones","en":"{proyectos} projects · {colaboraciones} collaborations"},"portfolio.explore":{"es":"Explora los proyectos.","en":"Explore the projects."},"portfolio.drag":{"es":"Desliza o arrastra para recorrerlos. Abre cualquier tarjeta para visitar la web real.","en":"Scroll or drag to browse. Open any card to visit its live website."},"portfolio.next":{"es":"¿Quieres que el siguiente sea el tuyo?","en":"Shall we build yours next?"},"portfolio.nextCopy":{"es":"Cuéntanos qué necesitas y saldrás del onboarding con un briefing claro para empezar.","en":"Tell us what you need and leave the briefing with a clear starting point."},"portfolio.all":{"es":"Ver los {proyectos} proyectos web ↗","en":"See all {proyectos} websites ↗"},"work.carouselLabel":{"es":"Proyectos web de Waika Studios","en":"Waika Studios web projects"},"work.skip":{"es":"Proyecto anterior","en":"Previous project"},"work.next":{"es":"Proyecto siguiente","en":"Next project"},"work.previousText":{"es":"Anterior","en":"Previous"},"work.nextText":{"es":"Siguiente","en":"Next"},"offer.eyebrow":{"es":"05 / Oferta inicial","en":"05 / Launch offer"},"offer.title":{"es":"Primera versión de landing premium en 24-48 horas laborables.","en":"First premium landing-page version in 24-48 business hours."},"offer.copy":{"es":"El plazo empieza cuando pago, onboarding y materiales obligatorios están completos.","en":"The clock starts once payment, the briefing and required materials are complete."},"offer.commitment":{"es":"Compromiso Waika","en":"Waika commitment"},"offer.commitmentLabel":{"es":"Garantía de plazo","en":"Delivery-time guarantee"},"offer.refund":{"es":"Si la primera versión no está lista dentro de 24-48 horas laborables, te devolvemos el 50%.","en":"If the first version is not ready within 24-48 business hours, we refund 50%."},"offer.guaranteeFine":{"es":"Aplica a la primera versión una vez completados pago, briefing y materiales; no a cambios posteriores ni a la fecha de publicación.","en":"Applies to the first version after payment, briefing and materials are complete; not to later revisions or publication date."},"home.proceso":{"es":"Un proceso claro: briefing, diseño, construcción y revisión.","en":"A clear process: briefing, design, build and review."},"testimonials.title":{"es":"El trabajo se nota en la experiencia.","en":"Good work is felt in the experience."},"testimonials.rating":{"es":"8 reseñas en Google","en":"8 Google reviews"},"testimonials.ratingAria":{"es":"Ver el perfil de Waika Studios y sus 8 reseñas en Google; valoración media 5 de 5.","en":"See Waika Studios' Google profile and all 8 reviews; average rating 5 out of 5."},"testimonials.group":{"es":"Reseñas de clientes publicadas en Google","en":"Client reviews published on Google"},"testimonials.stars":{"es":"5 de 5 estrellas","en":"5 out of 5 stars"},"testimonials.client":{"es":"Cliente","en":"Client"},"testimonials.all":{"es":"Ver perfil y reseñas en Google ↗","en":"See our Google profile and reviews ↗"},"testimonials.pause":{"es":"Pausar movimiento","en":"Pause motion"},"testimonials.resume":{"es":"Reanudar movimiento","en":"Resume motion"},"faq.all":{"es":"Ver todas las preguntas","en":"Browse all questions"},"pricing.title":{"es":"Tu web, a tu medida.","en":"Your website, your way."},"pricing.intro":{"es":"Elige cuántas páginas necesitas y añade las funciones que te ayudarían. Verás cómo cambia una estimación inicial, sin compromiso.","en":"Choose the number of pages and features you need. See an initial estimate adjust as you go, with no obligation."},"quote.kicker":{"es":"Tu web, a tu medida","en":"Built around your needs"},"quote.title":{"es":"Empieza por lo esencial. Añade lo que te sirva.","en":"Start with the essentials. Add what helps."},"quote.pagesTitle":{"es":"¿Cuántas páginas imaginas?","en":"How many pages do you need?"},"quote.pagesHint":{"es":"1 página base · hasta 10 páginas","en":"1 base page · up to 10 pages"},"quote.pagesAria":{"es":"Cantidad de páginas de la web","en":"Number of website pages"},"quote.pagesDescription":{"es":"La primera página cuesta $250. Cada página adicional suma $75 a esta estimación.","en":"The first page is $250. Each additional page adds $75 to this estimate."},"quote.addonsTitle":{"es":"¿Qué funciones quieres incluir?","en":"Which features would you like?"},"quote.adminTitle":{"es":"Contenido editable","en":"Editable content"},"quote.adminCopy":{"es":"Panel para editar textos e imágenes acordados.","en":"A dashboard for editing agreed text and images."},"quote.formTitle":{"es":"Formulario de contacto","en":"Contact form"},"quote.formCopy":{"es":"Recibe consultas desde tu propia web.","en":"Receive enquiries from your website."},"quote.chatTitle":{"es":"Chatbot con IA","en":"AI chatbot"},"quote.chatCopy":{"es":"Asistente conectado a la información de tu negocio.","en":"An assistant grounded in your business information."},"quote.onboardingTitle":{"es":"Onboarding paso a paso","en":"Step-by-step onboarding"},"quote.onboardingCopy":{"es":"Formulario guiado para solicitudes más completas.","en":"A guided form for more complete enquiries."},"quote.signupTitle":{"es":"Captación para newsletter","en":"Newsletter signup"},"quote.signupCopy":{"es":"Un formulario para que se suscriban a tus novedades.","en":"A form for visitors to subscribe to your updates."},"quote.weeklyTitle":{"es":"Boletín semanal automatizado","en":"Automated weekly newsletter"},"quote.weeklyCopy":{"es":"Puesta en marcha para preparar y enviar contenido semanal.","en":"Setup to prepare and send weekly content."},"quote.addon.admin":{"es":"Contenido editable","en":"Editable content"},"quote.addon.form":{"es":"Formulario de contacto","en":"Contact form"},"quote.addon.chatbot":{"es":"Chatbot con IA","en":"AI chatbot"},"quote.addon.onboarding":{"es":"Onboarding paso a paso","en":"Step-by-step onboarding"},"quote.addon.signup":{"es":"Captación para newsletter","en":"Newsletter signup"},"quote.addon.weekly":{"es":"Boletín semanal · puesta en marcha","en":"Weekly newsletter · setup"},"quote.summaryKicker":{"es":"Estimación inicial","en":"Initial estimate"},"quote.summaryTitle":{"es":"Tu web","en":"Your website"},"quote.summaryCaption":{"es":"Presupuesto orientativo · USD","en":"Indicative estimate · USD"},"quote.guarantee":{"es":"La garantía del 50% corresponde a la landing base de $250 en 24-48 horas laborables, si se cumplen las condiciones. No cubre extras.","en":"The 50% guarantee applies to the $250 base landing page within 24-48 business hours, subject to the terms. Extras are not covered."},"quote.noGuarantee":{"es":"La garantía de 24-48 horas y devolución del 50% se ofrece solo para una landing page; no aplica a webs multipágina.","en":"The 24-48 hour, 50% refund guarantee is for a landing page only; it does not apply to multi-page websites."},"quote.continue":{"es":"Continuar con el briefing","en":"Continue to the project brief"},"quote.disclaimer":{"es":"Importes estimativos, no vinculantes. Dominio y hosting incluidos el primer año en la landing base. Renovaciones, IVA y costes de servicios externos se confirman aparte.","en":"Indicative, non-binding estimates. One year of domain and hosting is included in the base landing page. Renewals, VAT and third-party service costs are confirmed separately."},"quote.note":{"es":"El panel, el chatbot, el boletín y otras integraciones pueden implicar costes de licencias, consumo o mantenimiento que no están incluidos en este cálculo.","en":"The admin panel, chatbot, newsletter and other integrations may have licensing, usage or maintenance costs not included in this estimate."},"quote.otherTitle":{"es":"¿Buscas algo distinto?","en":"Looking for something else?"},"pricing.socialTitle":{"es":"Gestión de redes sociales","en":"Social media management"},"pricing.socialDescription":{"es":"Plan de gestión desde el alcance acordado. La frecuencia y las piezas se detallan en la propuesta.","en":"A management plan based on an agreed scope. Posting frequency and assets are defined in the proposal."},"pricing.moreTitle":{"es":"Aplicaciones y trabajo a medida","en":"Custom apps and software"},"pricing.moreDescription":{"es":"Analizamos primero el proceso y el alcance. La asesoría se puede contratar por hora; la tarifa se confirma antes de reservar.","en":"We first assess the workflow and scope. Consulting is available by the hour; the rate is confirmed before booking."},"pricing.morePrice":{"es":"Bajo estudio","en":"Scoping first"},"pricing.guaranteeTitle":{"es":"Primera versión de la landing en 24-48 horas laborables.","en":"First landing-page version in 24-48 business hours."},"pricing.guaranteeCopy":{"es":"La garantía del 50% se limita a la landing page. El plazo empieza cuando el pago, el briefing y los materiales necesarios están completos; no cubre extras ni rondas posteriores de cambios.","en":"The 50% guarantee applies only to the landing page. The clock starts when payment, the briefing and required materials are complete; extras and later revision rounds are not covered."},"pricing.guaranteeSmall":{"es":"El plazo se refiere a la primera versión, no a la publicación final. El presupuesto y las condiciones se confirman por escrito.","en":"The deadline applies to the first version, not final publication. The estimate and terms are confirmed in writing."},"pricing.ctaTitle":{"es":"Cuéntanos qué necesitas construir.","en":"Tell us what you need to build."},"apps.title":{"es":"Software para resolver trabajo real.","en":"Software built to solve real work."},"apps.intro":{"es":"Aplicaciones, sistemas y herramientas que muestran cómo convertimos necesidades de negocio en productos digitales.","en":"Apps, systems and tools that show how business needs can become useful digital products."},"apps.private":{"es":"Muestra de producto · sin datos de clientes","en":"Product showcase · no client data"},"apps.screenshotPending":{"es":"Captura de demostración pendiente","en":"Demo screenshot pending"},"apps.open":{"es":"Abrir aplicación","en":"Open app"},"apps.disclaimer":{"es":"Estas fichas presentan muestras visuales sin datos personales ni de clientes. Cuando hay un enlace disponible, aparece junto a la aplicación.","en":"These visual showcases contain no personal or client data. Where available, a link appears alongside the application."},"apps.cta":{"es":"¿Qué herramienta le ahorraría tiempo a tu equipo?","en":"What tool would save your team time?"},"brief.volver":{"es":"Volver a la web","en":"Back to the website"},"brief.antetitulo":{"es":"Empezar un proyecto","en":"Start a project"},"brief.titulo":{"es":"Vamos a darle","en":"Let's give it"},"brief.tituloEnfasis":{"es":"dirección.","en":"direction."},"brief.descripcion":{"es":"Elige el servicio que te interesa. Te preguntaremos solo lo necesario para entender tu proyecto.","en":"Choose the service you need. We’ll ask only the questions relevant to your project."},"brief.nota":{"es":"Sin compromiso · Puedes volver atrás","en":"No commitment · You can go back"},"onboarding.skip":{"es":"Saltar al formulario","en":"Skip to the briefing"},"onboarding.step":{"es":"Paso","en":"Step"},"onboarding.progress":{"es":"Progreso del briefing","en":"Briefing progress"},"onboarding.back":{"es":"Atrás","en":"Back"},"onboarding.continue":{"es":"Continuar","en":"Continue"},"onboarding.send":{"es":"Enviar briefing","en":"Send briefing"},"intake.choose":{"es":"¿Qué tienes en mente?","en":"What are you planning?"},"intake.chooseHelp":{"es":"Elige por dónde empezar. Puedes volver y cambiar tu elección.","en":"Pick a starting point. You can go back and change your choice."},"intake.quick":{"es":"Aún no sé qué necesito. Prefiero el formulario breve de 5 pasos.","en":"I’m still exploring. I’d prefer the short 5-step form."},"intake.web":{"es":"Diseño web","en":"Web design"},"intake.webDetail":{"es":"Una web nueva, un rediseño o una tienda online.","en":"A new website, a redesign or an online store."},"intake.social":{"es":"Redes sociales","en":"Social media"},"intake.socialDetail":{"es":"Estrategia, creación de contenido y gestión de perfiles.","en":"Strategy, content creation and account management."},"intake.ai":{"es":"Inteligencia artificial","en":"Artificial intelligence"},"intake.aiDetail":{"es":"Asistentes y automatizaciones. Al final podrás reservar una videollamada.","en":"Assistants and automation. You can book a video call at the end."},"intake.store":{"es":"Tienda online","en":"Online store"},"intake.otherWeb":{"es":"Otra web o rediseño","en":"Other website or redesign"},"intake.channelsTitle":{"es":"¿En qué redes te gustaría estar?","en":"Where would you like to be active?"},"intake.channelsHelp":{"es":"Puedes elegir varias, aunque todavía no tengas perfiles.","en":"Pick as many as you like, even if you have no accounts yet."},"intake.advise":{"es":"Necesito orientación","en":"I need advice"},"intake.other":{"es":"Otra red","en":"Another platform"},"intake.profiles":{"es":"Perfiles actuales o nombre de la otra red (opcional)","en":"Existing profiles or other network (optional)"},"intake.socialGoal":{"es":"¿Qué quieres conseguir con las redes?","en":"What would you like to achieve on social media?"},"intake.socialExample":{"es":"Por ejemplo, conseguir reservas locales a través de Instagram.","en":"For example, get local bookings through Instagram."},"intake.planTitle":{"es":"¿Qué contenido necesitas?","en":"What content do you need?"},"intake.planHelp":{"es":"Cuéntanos qué podemos hacer por tu equipo.","en":"Tell us how we can support your team."},"intake.contentType":{"es":"Formatos y tareas que quieres delegar","en":"Formats and tasks you want to delegate"},"intake.contentHint":{"es":"Reels, carruseles, guiones, responder mensajes…","en":"Reels, carousels, scripts, replying to messages…"},"intake.frequency":{"es":"¿Con qué frecuencia te gustaría publicar?","en":"How often would you like to post?"},"intake.frequencyHint":{"es":"Dos veces por semana, o prefiero que me asesoren.","en":"Twice a week, or I’d like advice."},"intake.resources":{"es":"¿Con qué material cuentas?","en":"What materials do you have?"},"intake.resourcesHint":{"es":"Fotos, vídeos, equipo para grabar o empezar desde cero.","en":"Photos, videos, someone to film or starting from scratch."},"intake.aiTitle":{"es":"¿Dónde te ayudaría la IA?","en":"Where could AI help you?"},"intake.aiHelp":{"es":"Elige una primera idea. Puedes concretarla con nosotros en la videollamada.","en":"Pick a starting point. We can work out the details on a video call."},"intake.assistant":{"es":"Atender consultas","en":"Answer enquiries"},"intake.automate":{"es":"Automatizar una tarea","en":"Automate a task"},"intake.analyse":{"es":"Analizar documentos o datos","en":"Analyse documents or data"},"intake.create":{"es":"Crear contenido","en":"Create content"},"intake.explore":{"es":"Explorar posibilidades","en":"Explore possibilities"},"intake.task":{"es":"Describe una tarea que quieras mejorar","en":"Describe a task you want to improve"},"intake.taskHint":{"es":"Cada día copiamos los datos de las consultas de WhatsApp al CRM.","en":"Every day we copy WhatsApp enquiries into our CRM."},"intake.processTitle":{"es":"¿Cómo lo haces hoy?","en":"How do you do it today?"},"intake.processHelp":{"es":"Describe el proceso sin incluir datos de clientes, contraseñas ni información confidencial.","en":"Describe the process without sharing customer data, passwords or confidential information."},"intake.tools":{"es":"¿Qué herramientas o canales utilizas?","en":"Which tools or channels do you use?"},"intake.toolsHint":{"es":"Correo, formularios, Excel, WhatsApp o ninguna todavía.","en":"Email, forms, Excel, WhatsApp or none yet."},"intake.volume":{"es":"¿Cuántas veces lo haces y quién interviene? (opcional)","en":"How often does this happen and who is involved? (optional)"},"intake.volumeHint":{"es":"Dos personas revisan unas 30 solicitudes al día.","en":"Two people review about 30 requests per day."},"intake.result":{"es":"¿Qué resultado te gustaría obtener?","en":"What outcome would you like?"},"intake.resultHint":{"es":"Recibir un resumen y revisar la respuesta antes de enviarla.","en":"Get a summary and review the reply before sending it."},"intake.users":{"es":"¿Quién usaría la solución?","en":"Who would use the solution?"},"intake.usersHint":{"es":"Nuestro equipo, los clientes o ambos.","en":"Our team, our customers or both."},"intake.invite":{"es":"Después de enviar tu solicitud podrás elegir una hora para hablar por Google Meet.","en":"After submitting you can choose a time to talk on Google Meet."},"intake.bookedTitle":{"es":"Hablemos de tu idea de IA","en":"Let’s talk about your AI idea"},"intake.bookedHelp":{"es":"Reserva 30 minutos por Google Meet. Utiliza el mismo correo de tu solicitud. La cita quedará reservada cuando la confirmes en Google Calendar.","en":"Book 30 minutes on Google Meet. Use the same email address as your request. Your appointment is booked once you confirm it in Google Calendar."},"intake.viewAgenda":{"es":"Ver horarios disponibles","en":"See available times"},"intake.external":{"es":"Abrir en Google Calendar","en":"Open in Google Calendar"},"intake.follow":{"es":"Revisaremos tus respuestas y te escribiremos para comentar los próximos pasos.","en":"We’ll review your answers and email you about the next steps."},"brief.paso1Titulo":{"es":"Primero, pongamos nombre al proyecto.","en":"First, let's name the project."},"brief.paso1Ayuda":{"es":"Así podremos leer tus respuestas con el contexto adecuado.","en":"This gives us the context to understand your answers."},"brief.persona":{"es":"Tu nombre","en":"Your name"},"onboarding.namePlaceholder":{"es":"Nombre y apellidos","en":"First and last name"},"brief.proyecto":{"es":"Nombre del negocio o proyecto","en":"Business or project name"},"onboarding.projectPlaceholder":{"es":"¿Cómo se llama?","en":"What is it called?"},"brief.paso2Titulo":{"es":"¿Qué haces y para quién?","en":"What do you do, and for whom?"},"brief.paso2Ayuda":{"es":"No hace falta que suene perfecto. Queremos entenderlo como lo explicarías a un cliente.","en":"It doesn't need to sound polished. Explain it as you would to a customer."},"brief.negocio":{"es":"Describe tu negocio","en":"Describe your business"},"onboarding.businessPlaceholder":{"es":"Qué vendes, qué haces y qué te hace diferente...","en":"What you offer and what makes you different…"},"brief.publico":{"es":"¿A quién quieres atraer?","en":"Who do you want to reach?"},"onboarding.audiencePlaceholder":{"es":"Tipo de cliente, sector, ubicación, nivel de conocimiento...","en":"Customer type, industry, location, level of awareness…"},"brief.paso3Titulo":{"es":"¿Qué debería conseguir la web?","en":"What should the website achieve?"},"brief.paso3Ayuda":{"es":"Elige el resultado más importante ahora. Luego podrás añadir contexto.","en":"Choose the most important outcome. You can add context below."},"brief.ventas":{"es":"Vender o captar solicitudes","en":"Sell or attract enquiries"},"brief.presentar":{"es":"Presentar el negocio","en":"Present the business"},"brief.reservas":{"es":"Conseguir reservas o citas","en":"Get bookings or appointments"},"brief.automatizar":{"es":"Ordenar o automatizar algo","en":"Organize or automate a process"},"brief.exito":{"es":"¿Qué tendría que pasar para decir “ha funcionado”?","en":"What would make you say “this worked”?"},"onboarding.successPlaceholder":{"es":"Más llamadas, más confianza, más ventas, ahorrar tiempo...","en":"More calls, trust or sales; less time spent…"},"brief.paso4Titulo":{"es":"¿Qué necesitas construir?","en":"What do you need to build?"},"brief.paso4Ayuda":{"es":"Marca todo lo que aplique. Esto nos ayuda a medir el alcance desde el principio.","en":"Select everything that applies. This helps us scope the work early."},"brief.landing":{"es":"Landing de campaña","en":"Campaign landing page"},"brief.corporativa":{"es":"Web corporativa","en":"Business website"},"brief.portafolio":{"es":"Portfolio o catálogo","en":"Portfolio or catalog"},"brief.herramienta":{"es":"Herramienta o formulario","en":"Tool or form"},"brief.imprescindible":{"es":"¿Hay algo imprescindible que deba estar?","en":"Is there anything that must be included?"},"onboarding.mustPlaceholder":{"es":"Una sección, integración, idioma, función o limitación...","en":"A section, integration, language, feature or constraint…"},"brief.paso5Titulo":{"es":"¿Qué debe contar la página?","en":"What should the website communicate?"},"brief.paso5Ayuda":{"es":"Piensa en las dudas que una persona necesita resolver antes de contactarte.","en":"Think about the questions someone needs answered before reaching out."},"brief.secciones":{"es":"¿Qué páginas o secciones imaginas?","en":"Which pages or sections do you have in mind?"},"onboarding.sectionsPlaceholder":{"es":"Inicio, servicios, quiénes somos, casos, contacto...","en":"Home, services, about, case studies, contact…"},"brief.materiales":{"es":"¿Qué materiales ya tienes?","en":"What materials do you already have?"},"onboarding.materialsPlaceholder":{"es":"Logo, fotos, textos, vídeos, testimonios, catálogo, redes...","en":"Logo, photos, copy, video, testimonials, catalogue, social…"},"brief.paso6Titulo":{"es":"Enséñanos el universo visual.","en":"Show us the visual direction."},"brief.paso6Ayuda":{"es":"Las referencias pueden ser webs, perfiles, marcas o cualquier cosa que explique el tono.","en":"References can be websites, profiles, brands or anything that conveys the tone."},"brief.referencias":{"es":"Webs o referencias que te gustan","en":"Websites or references you like"},"onboarding.referencesPlaceholder":{"es":"Pega una o varias URLs, una por línea...","en":"Paste one or more URLs, one per line…"},"brief.notas":{"es":"¿Qué te gusta de ellas y qué quieres evitar?","en":"What do you like about them, and what should we avoid?"},"onboarding.notesPlaceholder":{"es":"Color, ritmo, tipografía, movimiento, fotografía, tono...","en":"Colour, pace, typography, motion, photography, tone…"},"brief.paso7Titulo":{"es":"¿Cómo te contactamos?","en":"How can we reach you?"},"brief.paso7Ayuda":{"es":"Revisaremos tus respuestas y nos pondremos en contacto para aclarar el alcance y los siguientes pasos.","en":"We'll review your answers and get in touch to clarify the scope and next steps."},"brief.correo":{"es":"Email de contacto","en":"Contact email"},"onboarding.emailPlaceholder":{"es":"tu@email.com","en":"you@example.com"},"brief.fecha":{"es":"¿Hay una fecha o contexto importante?","en":"Is there an important date or context?"},"onboarding.timingPlaceholder":{"es":"Lanzamiento, campaña, evento, urgencia o ninguna fecha concreta...","en":"Launch, campaign, event, urgency or no specific date…"},"brief.consentirInicio":{"es":"He leído el","en":"I have read the"},"brief.enlacePrivacidad":{"es":"aviso de privacidad","en":"privacy notice"},"brief.consentirFin":{"es":"y entiendo que Waika registrará mi solicitud en su CRM para responderme por correo y hacer seguimiento del proyecto.","en":"and understand that Waika will record my request in its CRM to reply by email and follow up on my project."},"onboarding.saved":{"es":"Tus respuestas se guardan en este dispositivo durante 48 horas. Puedes borrarlas cuando quieras.","en":"Your answers are saved on this device for 48 hours. You can clear them at any time."},"onboarding.clear":{"es":"Borrar respuestas guardadas","en":"Clear saved answers"},"onboarding.received":{"es":"Hemos recibido tu solicitud.","en":"We’ve received your request."},"onboarding.sending":{"es":"Enviando tu briefing…","en":"Sending your briefing…"},"onboarding.invalid":{"es":"No pudimos validar el formulario. Recarga la página e inténtalo de nuevo.","en":"We couldn't validate the form. Reload the page and try again."},"onboarding.error":{"es":"No pudimos enviarlo. Revisa la conexión e inténtalo de nuevo; tus respuestas siguen guardadas.","en":"We couldn't send it. Check your connection and try again; your answers are still saved."},"onboarding.required":{"es":"Completa este paso para continuar.","en":"Complete this step to continue."},"quote.briefTitle":{"es":"Estimación seleccionada en el presupuestador:","en":"Estimate selected in the quote builder:"},"quote.briefPages":{"es":"Páginas","en":"Pages"},"quote.briefExtras":{"es":"Funciones","en":"Features"},"quote.briefNoExtras":{"es":"Sin extras seleccionados","en":"No extras selected"},"quote.briefEstimate":{"es":"Estimación orientativa","en":"Indicative estimate"},"quote.briefKicker":{"es":"Tu selección del presupuestador","en":"Your quote-builder selection"},"quote.briefCaption":{"es":"Estimación orientativa; confirmaremos el alcance antes de preparar la propuesta.","en":"Indicative estimate; we will confirm the scope before preparing your proposal."},"work.title":{"es":"Webs reales. Contexto claro.","en":"Real websites. Clear context."},"work.intro":{"es":"Un recorrido por proyectos para clientes de Waika Studios, colaboraciones con otras agencias y demostraciones propias.","en":"A selection of websites built for Waika Studios clients, agency collaborations and demo projects."},"work.cta":{"es":"¿Tienes un proyecto parecido?","en":"Working on a similar project?"},"work.demo":{"es":"Proyecto de demostración","en":"Demo project"},"work.client":{"es":"Cliente Waika","en":"Waika client"},"work.agency":{"es":"Colaboración para Lymbicorp","en":"Built for Lymbicorp"},"work.open":{"es":"Visitar web ↗","en":"Visit website ↗"},"notFound.label":{"es":"404 · Enlace sin destino","en":"404 · No destination"},"notFound.title":{"es":"Este camino no existe.","en":"This path does not exist."},"notFound.copy":{"es":"La dirección puede haber cambiado. Volvamos a una página que sí te acerque a tu próximo proyecto.","en":"This address may have changed. Let's get you back to a page that can move your next project forward."},"notFound.home":{"es":"Volver al inicio","en":"Back to the homepage"},"notFound.work":{"es":"Ver proyectos","en":"Explore our work"},"nav.services":{"es":"Servicios","en":"Services"},"nav.work":{"es":"Proyectos","en":"Work"},"nav.apps":{"es":"Aplicaciones","en":"Applications"},"nav.pricing":{"es":"Presupuesta tu web","en":"Build a quote"},"nav.faq":{"es":"Preguntas frecuentes","en":"FAQ"},"nav.start":{"es":"Empezar","en":"Start"},"nav.startProject":{"es":"Empezar un proyecto","en":"Start a project"},"cta.start":{"es":"Empezar proyecto","en":"Start a project"},"nav.main":{"es":"Navegación principal","en":"Main navigation"},"nav.mobile":{"es":"Navegación móvil","en":"Mobile navigation"},"footer.brandCopy":{"es":"Diseño digital e inteligencia artificial aplicada.","en":"Digital design and applied artificial intelligence."},"footer.copyright":{"es":"© Waika Studios","en":"© Waika Studios"},"footer.paymentMethods":{"es":"Métodos de pago","en":"Payment methods"},"footer.instagram":{"es":"Instagram de Waika Studios","en":"Waika Studios on Instagram"},"footer.privacy":{"es":"Privacidad","en":"Privacy"},"footer.terms":{"es":"Términos","en":"Terms"},"footer.cookies":{"es":"Cookies","en":"Cookies"},"footer.cookieSettings":{"es":"Configurar cookies","en":"Cookie settings"},"nav.footer":{"es":"Información y enlaces","en":"Information and links"},"dock.top":{"es":"Volver arriba","en":"Back to top"},"dock.topShort":{"es":"Arriba","en":"Top"},"dock.language":{"es":"Cambiar idioma","en":"Change language"},"dock.chat":{"es":"Abrir el asistente","en":"Open assistant"},"dock.chatShort":{"es":"Chat","en":"Chat"},"dock.more":{"es":"Accesos rápidos","en":"Quick actions"},"dock.chatPrompt":{"es":"Hola, estoy aquí para ayudarte","en":"Hi, I’m here to help"},"dock.currency":{"es":"Cambiar divisa","en":"Change currency"},"chat.title":{"es":"Asistente Waika","en":"Waika assistant"},"chat.close":{"es":"Cerrar asistente","en":"Close assistant"},"chat.intro":{"es":"Puedo orientarte sobre servicios, precios y cómo empezar. Si tu proyecto es específico, prepara el briefing.","en":"I can help with services, pricing and how to get started. For a project-specific proposal, start the briefing."},"chat.placeholder":{"es":"Escribe tu pregunta…","en":"Ask a question…"},"chat.send":{"es":"Enviar","en":"Send"},"chat.busy":{"es":"Pensando…","en":"Thinking…"},"chat.error":{"es":"Ahora no puedo responder. Puedes continuar por el briefing.","en":"I can't reply right now. You can continue through the project briefing."},"chat.briefingAction":{"es":"Completar el briefing ↗","en":"Complete the project brief ↗"},"cookie.title":{"es":"Tu privacidad, primero.","en":"Your privacy comes first."},"cookie.message":{"es":"Este sitio solo usa almacenamiento necesario para recordar tus preferencias. No activamos analítica ni publicidad sin permiso.","en":"This site only uses essential storage to remember your preferences. Analytics and advertising stay off unless you opt in."},"cookie.accept":{"es":"Aceptar opcionales","en":"Accept optional"},"cookie.reject":{"es":"Rechazar opcionales","en":"Reject optional"},"cookie.settings":{"es":"Configurar","en":"Settings"},"cookie.preferences":{"es":"Preferencias de privacidad","en":"Privacy preferences"},"cookie.necessary":{"es":"Necesarias","en":"Essential"},"cookie.necessaryHelp":{"es":"Mantienen funciones básicas, como recordar este ajuste.","en":"Keep basic features working, such as remembering this choice."},"cookie.analytics":{"es":"Analítica","en":"Analytics"},"cookie.analyticsHelp":{"es":"Ayuda a entender el uso del sitio. Actualmente no se carga ninguna herramienta de analítica.","en":"Helps us understand site usage. No analytics tool is currently loaded."},"cookie.marketing":{"es":"Marketing","en":"Marketing"},"cookie.marketingHelp":{"es":"Permite funciones promocionales. Actualmente no se carga ninguna herramienta de marketing.","en":"Enables promotional features. No marketing tool is currently loaded."},"cookie.save":{"es":"Guardar preferencias","en":"Save preferences"},"cookie.cancel":{"es":"Cancelar","en":"Cancel"},"cookie.onlyNecessary":{"es":"Solo necesarias","en":"Essential only"}});
let waikaCurrency = "USD";
// Prices are defined in USD. Keep the displayed EUR estimate consistent
// across the site with a single published rate until live FX data is added.
const USD_TO_EUR_RATE = 0.92;

function currencyLocale() {
  return document.documentElement.lang === "en" ? "en-US" : "es-ES";
}

function formatWaikaMoney(value) {
  const displayValue = waikaCurrency === "EUR" ? value * USD_TO_EUR_RATE : value;
  return new Intl.NumberFormat(currencyLocale(), {
    style: "currency", currency: waikaCurrency, maximumFractionDigits: 0
  }).format(displayValue);
}

function formatCurrencyCopy(value) {
  return value.replace(/\$(250|350|180|140|100|90|75|55|45)\b/g, (_, amount) => formatWaikaMoney(Number(amount)))
    .replace(/\bUSD\b/g, waikaCurrency);
}

function waikaText(key, locale = document.documentElement.lang) {
  const value = waikaCopy[key]?.[locale === "en" ? "en" : "es"] || key;
  return formatCurrencyCopy(value);
}

window.waikaMoney = formatWaikaMoney;
window.waikaCurrency = () => waikaCurrency;

function inferCurrency() {
  const language = String(navigator.language || "").toLowerCase();
  const region = language.split("-")[1]?.toUpperCase();
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const euroRegions = new Set(["AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"]);
  return euroRegions.has(region) || /^(Europe\/(Madrid|Paris|Berlin|Rome|Lisbon|Amsterdam|Brussels|Vienna|Dublin|Helsinki|Athens|Zagreb|Ljubljana|Bratislava|Tallinn|Riga|Vilnius|Luxembourg))/.test(timezone) ? "EUR" : "USD";
}

function setCurrency(next, { persist = true } = {}) {
  waikaCurrency = next === "EUR" ? "EUR" : "USD";
  if (persist) {
    try { localStorage.setItem("waika-currency", waikaCurrency); } catch {}
  }
  document.documentElement.dataset.currency = waikaCurrency.toLowerCase();
  const button = document.querySelector("button[data-currency]");
  if (button) {
    const rateNote = waikaCurrency === "EUR" ? " 1 USD ≈ 0,92 EUR" : "";
    const currencyLabel = `${waikaText("dock.currency")} (${waikaCurrency}).${rateNote}`;
    button.setAttribute("aria-label", currencyLabel);
    button.title = currencyLabel;
    button.querySelector(".site-dock-button-label")?.replaceChildren(document.createTextNode(waikaCurrency));
  }
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (waikaCopy[key]) element.textContent = waikaText(key);
  });
  document.dispatchEvent(new CustomEvent("waika:currency-change", { detail: waikaCurrency }));
}

function initCurrency() {
  let saved = null;
  try { saved = localStorage.getItem("waika-currency"); } catch {}
  setCurrency(saved === "EUR" || saved === "USD" ? saved : inferCurrency(), { persist: false });
  document.querySelector("button[data-currency]")?.addEventListener("click", () => setCurrency(waikaCurrency === "USD" ? "EUR" : "USD"));
}

function addSharedControls() {
  if (document.querySelector("[data-site-ui]")) return;
  const shared = document.createElement("div");
  shared.dataset.siteUi = "true";
  shared.innerHTML = `
    <div class="site-dock" role="group" aria-label="Accesos rápidos">
      <span class="site-dock-nudge" data-i18n="dock.chatPrompt">Hola, estoy aquí para ayudarte</span>
      <div class="site-dock-actions" id="site-dock-actions">
        <button type="button" data-chat-open aria-expanded="false" aria-controls="waika-chat" aria-label="Abrir el asistente" title="Abrir el asistente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.8 7.5 8.4 8.4 0 0 1-3.7-.9L4 19l1-4a7.3 7.3 0 0 1-.9-3.5A7.6 7.6 0 0 1 12 4a7.6 7.6 0 0 1 8 7.5Z"/><path d="M8.5 11.5h7M8.5 14.5h4"/></svg><span class="site-dock-button-label" data-i18n="dock.chatShort">Chat</span></button>
        <button type="button" data-language aria-label="Cambiar idioma" title="Cambiar idioma"><span class="site-dock-button-label" data-i18n="dock.languageShort">EN</span></button>
        <button type="button" data-currency aria-label="Cambiar divisa" title="Cambiar divisa"><span class="site-dock-button-label" data-i18n="dock.currencyShort">USD</span></button>
        <button type="button" data-back-top aria-label="Volver arriba" title="Volver arriba"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 14 7-7 7 7M12 7v13"/></svg><span class="site-dock-button-label" data-i18n="dock.topShort">Arriba</span></button>
      </div>
    </div>
    <section class="chat-panel" id="waika-chat" aria-labelledby="chat-title" aria-modal="false" hidden>
      <header class="chat-head"><strong id="chat-title">Asistente Waika</strong><button type="button" data-chat-close aria-label="Cerrar asistente">×</button></header>
      <div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions text"><p class="chat-message" data-chat-intro></p></div>
      <form class="chat-form" data-chat-form><label class="sr-only" for="chat-input">Escribe tu pregunta</label><textarea id="chat-input" name="message" maxlength="1200" required></textarea><button type="submit">Enviar</button></form>
    </section>
    <aside class="cookie-banner" role="region" aria-labelledby="cookie-title" hidden>
      <p><strong id="cookie-title">Tu privacidad, primero.</strong><br><span data-cookie-message></span></p>
      <div class="cookie-actions"><button type="button" data-cookie-reject></button><button type="button" data-cookie-accept></button><button type="button" data-cookie-settings></button></div>
    </aside>
    <dialog class="cookie-dialog" aria-labelledby="cookie-dialog-title">
      <form method="dialog" data-cookie-form>
        <h2 id="cookie-dialog-title">Preferencias de privacidad</h2>
        <div class="cookie-setting"><div><strong data-cookie-necessary-label></strong><p data-cookie-necessary-help></p></div><input type="checkbox" checked disabled aria-label="Siempre activas"></div>
        <label class="cookie-setting"><div><strong data-cookie-analytics-label></strong><p data-cookie-analytics-help></p></div><input type="checkbox" name="analytics" data-cookie-analytics></label>
        <label class="cookie-setting"><div><strong data-cookie-marketing-label></strong><p data-cookie-marketing-help></p></div><input type="checkbox" name="marketing" data-cookie-marketing></label>
        <div class="cookie-dialog-actions"><button type="button" data-cookie-only-necessary></button><button type="button" data-cookie-cancel></button><button type="button" data-cookie-save></button></div>
      </form>
    </dialog>`;
  document.body.append(shared);
  document.querySelector(".briefing-intro")?.append(shared.querySelector(".site-dock"));
}

function translateEditorialContent(locale) {
  const editorial = document.querySelectorAll("[data-editorial-es][data-editorial-en]");
  editorial.forEach(element => {
    const texto = locale === "en" ? element.dataset.editorialEn : element.dataset.editorialEs;
    if (element.hasAttribute("data-editorial-correo")) {
      const partes = texto.split(/([\w.%+-]+@[\w.-]+\.[a-z]{2,})/gi);
      element.replaceChildren(...partes.map((parte, indice) => {
        if (indice % 2 === 0) return document.createTextNode(parte);
        const enlace = document.createElement("a");
        enlace.href = "mailto:" + parte;
        enlace.textContent = parte;
        return enlace;
      }));
    } else {
      element.textContent = texto.replace(/\$(\d+(?:\.\d+)?)\b/g, (_, cantidad) => formatWaikaMoney(Number(cantidad)))
        .replace(/\bUSD\b/g, waikaCurrency);
    }
  });
  const schema = document.querySelector("script[data-editorial-faq]");
  if (schema) {
    const mainEntity = [...document.querySelectorAll(".faq-list > details")].map(ficha => ({
      "@type": "Question", name: ficha.querySelector("summary").textContent,
      acceptedAnswer: { "@type": "Answer", text: ficha.querySelector("p").textContent },
    }));
    schema.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity })
      .replace(/</g, "\\u003c");
  }
  const article = document.querySelector("article.legal-copy");
  if (!article || article.hasAttribute("data-editorial-legal")) return;
  const english = locale === "en";
  const path = location.pathname.replace(/\/$/, "");
  const insertEmail = (element, before, after) => {
    const link = document.createElement("a");
    link.href = "mailto:waikastudios@gmail.com";
    link.textContent = "waikastudios@gmail.com";
    element.replaceChildren(document.createTextNode(before), link, document.createTextNode(after));
  };
  const title = article.querySelector("h1");
  const intro = article.querySelector(".page-intro > p");
  const headings = [...article.querySelectorAll(":scope > h2")];
  const paragraphs = [...article.querySelectorAll(":scope > p")];

  if (path === "/privacidad") {
    if (title) title.textContent = english ? "Privacy notice." : "Aviso de privacidad.";
    if (intro) intro.textContent = english
      ? "What data we receive when you contact Waika Studios and how we use it to respond to a project enquiry."
      : "Qué datos recibimos cuando contactas con Waika Studios y cómo los usamos para atender una solicitud de proyecto.";
    const headingText = english
      ? ["Data controller", "What we process and why", "Legal basis", "Providers and workflow", "Retention", "Your rights", "Scope of this version"]
      : ["Responsable", "Qué datos tratamos y para qué", "Base jurídica", "Proveedores y flujo de trabajo", "Conservación", "Tus derechos", "Alcance de esta versión"];
    headings.forEach((element, index) => { if (headingText[index]) element.textContent = headingText[index]; });
    const text = english ? [
      null,
      "Your project brief may include your name, contact email and the information you provide about your business, goals, materials, references and dates. We use it to respond, understand the scope and prepare next steps or a proposal.",
      "We process the information to take the pre-contractual steps you request by submitting the brief. If another use is proposed later, we will explain it separately and identify the applicable legal basis.",
      "The site sends project briefs to the Make automation workflow, which may create a document in Google Drive and prepare a prompt with Anthropic. Questions to the assistant are also sent to Anthropic to generate a response. Do not enter passwords, payment details or sensitive personal information.",
      "Before public launch, the specific providers and subprocessors, processing locations and safeguards for international transfers must be verified. The chat tool may remain disabled until this review is complete.",
      "A draft brief is stored in your browser for up to 48 hours and you can delete it manually. If the browser remains open, it is removed when that period expires; if it is closed earlier, expiry is cleaned up when the form is loaded again. Waika must set the final retention period for received enquiries in its internal schedule before launch.",
      null,
      "This notice describes the planned workflow for the project brief and assistant. The final version must identify the controller with its registered details and confirm provider, retention and transfer information before the form is opened to the public."
    ] : [
      null,
      "El briefing puede incluir nombre, correo de contacto y la información que facilites sobre tu negocio, objetivos, materiales, referencias y fechas. Se usa para responder a tu solicitud, entender el alcance y preparar los siguientes pasos o una propuesta.",
      "La información se trata para atender las medidas precontractuales que solicitas al enviar el briefing. Si más adelante se propone otro uso, se explicará por separado y se pedirá la base jurídica que corresponda.",
      "El sitio remite el briefing al flujo de automatización de Make, que puede generar un documento en Google Drive y preparar un prompt con Anthropic. Las consultas al asistente también se envían a Anthropic para producir una respuesta. No introduzcas contraseñas, datos de pago ni información personal sensible.",
      "Antes del lanzamiento deben verificarse los proveedores y subencargados concretos, ubicación del tratamiento y garantías aplicables a transferencias internacionales. La herramienta de chat puede permanecer desactivada hasta completar esa revisión.",
      "El borrador del briefing se guarda en el navegador con una caducidad de 48 horas y puedes borrarlo manualmente. Si el navegador permanece abierto, se elimina al vencer ese plazo; si se cierra antes, la caducidad se limpia cuando el formulario vuelve a cargarse. El periodo definitivo de conservación de las solicitudes recibidas por Waika debe fijarse en el calendario interno antes del lanzamiento.",
      null,
      "Este aviso describe el flujo previsto para el briefing y el asistente. La versión definitiva debe identificar al responsable con sus datos registrales y confirmar los detalles de proveedores, conservación y transferencias antes de abrir el formulario al público."
    ];
    paragraphs.forEach((element, index) => {
      if (index === 0) {
        insertEmail(element,
          english ? "Waika Studios. Privacy contact: " : "Waika Studios. Contacto de privacidad: ",
          english ? ". The controller's legal name and postal address will be added before the site is published on its final domain." : ". La razón social y dirección postal del responsable se incorporarán antes de publicar el sitio en el dominio definitivo.");
      } else if (index === 6) {
        insertEmail(element,
          english ? "You may request access, correction, deletion, objection, restriction or portability where applicable by writing to " : "Puedes solicitar acceso, rectificación, supresión, oposición, limitación o portabilidad, cuando corresponda, escribiendo a ",
          english ? ". You may also lodge a complaint with the competent data protection authority." : ". También puedes presentar una reclamación ante la autoridad de protección de datos competente.");
      } else if (text[index]) element.textContent = text[index];
    });
  } else if (path === "/terminos") {
    if (title) title.textContent = english ? "Terms of use." : "Condiciones de uso.";
    if (intro) intro.textContent = english
      ? "Information about this website and how Waika Studios services are presented."
      : "Información sobre este sitio y la forma de presentar los servicios de Waika Studios.";
    const headingText = english
      ? ["Website information", "Proposals and engagement", "First-version timeline", "Intellectual property", "Contact"]
      : ["Información del sitio", "Propuestas y contratación", "Plazo de primera versión", "Propiedad intelectual", "Contacto"];
    headings.forEach((element, index) => { if (headingText[index]) element.textContent = headingText[index]; });
    const text = english ? [
      "This website presents Waika Studios services, projects and indicative prices. The public information describes general scope; it does not replace a specific proposal or service agreement.",
      "Before work starts, the scope, final price, applicable taxes, materials, schedule, revisions, hosting and any relevant third-party services are agreed in writing. Custom app and software estimates depend on reviewing the workflow and required integrations.",
      "For a landing page included in the proposal, the 24–48 business-hour period starts once payment, the brief and required materials are complete. If Waika misses that deadline, 50% of the covered amount is refunded under the proposal's specific terms. This is not a promise of final publication and does not include later revision rounds.",
      "Projects shown link to their original websites. Their names, brands, copy and images belong to their respective owners. Displaying a work as a portfolio example does not transfer rights to use that content.",
      null
    ] : [
      "Este sitio presenta servicios, proyectos y precios orientativos de Waika Studios. La información pública ayuda a describir el alcance general; no sustituye una propuesta específica ni un acuerdo de servicio.",
      "Antes de empezar, se acuerdan por escrito el alcance, precio final, impuestos aplicables, materiales, calendario, revisiones, alojamiento y servicios de terceros que correspondan. El presupuesto de aplicaciones y software a medida depende del estudio del proceso y de las integraciones necesarias.",
      "Para la landing incluida en la propuesta, el plazo de 24-48 horas laborables comienza cuando se han completado el pago, el briefing y los materiales necesarios. Si Waika incumple ese plazo, se devuelve el 50% del importe cubierto, de acuerdo con las condiciones concretas de la propuesta. El plazo no equivale a publicación final ni incluye rondas posteriores de cambios.",
      "Los proyectos mostrados enlazan a sus sitios originales. Los nombres, marcas, textos e imágenes de esos sitios pertenecen a sus respectivos titulares. El uso de una obra como muestra del portafolio no transfiere derechos de uso sobre esos contenidos.",
      null
    ];
    paragraphs.forEach((element, index) => {
      if (index === 4) {
        insertEmail(element,
          english ? "For questions about this website or its services: " : "Para consultas sobre este sitio o los servicios: ",
          english ? ". Complete legal terms will be added alongside the registered identity before launch on the final domain." : ". Las condiciones legales completas se incorporarán junto con la identidad registral antes del lanzamiento en el dominio definitivo.");
      } else if (text[index]) element.textContent = text[index];
    });
  } else if (path === "/cookies") {
    if (title) title.textContent = english ? "Cookies and preferences." : "Cookies y preferencias.";
    if (intro) intro.textContent = english
      ? "Choose which options to save. Optional features are not activated just because you visit this page."
      : "Elige qué opciones guardar. Las funciones opcionales no se activan por el mero hecho de visitar esta página.";
    const headingText = english
      ? ["Current site status", "Local brief storage", "Preferences", "Manage or withdraw your choice"]
      : ["Estado actual del sitio", "Almacenamiento local del briefing", "Preferencias", "Gestionar o retirar tu elección"];
    const text = english ? [
      "No analytics or advertising tool is currently loaded. The site uses browser storage to remember your language, cookie preferences and, while completing the brief, your answers on that device.",
      "The draft is saved only in the browser where you write it and expires after 48 hours. You can delete it from the project-brief page. The local copy is removed when the brief is sent.",
      "The preference controls let you accept or reject analytics and marketing options. As these tools are not installed yet, no optional script loads even if you accept. If added in the future, your choice will be applied before they are activated.",
      "Return to this page or open the preference controls in the site footer to change the choice saved in your browser."
    ] : [
      "Actualmente no se carga una herramienta de analítica ni de publicidad. La web usa almacenamiento local del navegador para recordar el idioma, las preferencias de cookies y, durante el briefing, tus respuestas en ese dispositivo.",
      "El borrador se guarda solo en el navegador donde lo escribes y caduca a las 48 horas. Puedes borrarlo desde la propia página del briefing. Al enviarlo, la copia local se elimina.",
      "El control de preferencias permite aceptar o rechazar opciones de analítica y marketing. Como estas herramientas aún no están instaladas, no se carga ningún script opcional aunque aceptes. Si se incorporan en el futuro, la elección se aplicará antes de activarlas.",
      "Puedes volver a esta página o abrir el control de preferencias en el pie del sitio para modificar la decisión guardada en tu navegador."
    ];
    headings.forEach((element, index) => { if (headingText[index]) element.textContent = headingText[index]; });
    paragraphs.forEach((element, index) => { if (text[index]) element.textContent = text[index]; });
  }
}

document.addEventListener("waika:currency-change", () => {
  if (document.querySelector(".faq-list, .home-faq-list")) translateEditorialContent(document.documentElement.lang);
});

function applyLocale(locale) {
  const next = locale === "en" ? "en" : "es";
  document.documentElement.lang = next;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const value = waikaText(element.dataset.i18n, next);
    if (value !== element.dataset.i18n) element.textContent = value;
  });
  const linkTranslations = new Map([
    ["/#servicios", "nav.services"], ["/trabajos", "nav.work"], ["/aplicaciones", "nav.apps"],
    ["/planes", "nav.pricing"], ["/preguntas", "nav.faq"], ["/onboarding.html", "nav.startProject"],
    ["/privacidad", "footer.privacy"], ["/terminos", "footer.terms"], ["/cookies", "footer.cookies"]
  ]);
  document.querySelectorAll(".site-header nav a:not([data-i18n]), .mobile-nav a:not([data-i18n]), .footer-links a:not([data-i18n])").forEach((element) => {
    const key = linkTranslations.get(element.getAttribute("href"));
    if (key) element.textContent = waikaText(key, next);
  });
  document.querySelectorAll(".footer-links [data-cookie-open]:not([data-i18n])").forEach((element) => {
    element.textContent = waikaText("footer.cookieSettings", next);
  });
  document.querySelectorAll(".header-cta:not([data-i18n])").forEach((element) => {
    element.textContent = waikaText("nav.start", next);
  });
  const menuLabel = document.querySelector(".menu-toggle .sr-only");
  if (menuLabel) menuLabel.textContent = next === "en" ? "Open menu" : "Abrir menú";
  const menuButton = document.querySelector(".menu-toggle");
  if (menuButton) menuButton.setAttribute("aria-label", next === "en" ? "Open menu" : "Abrir menú");
  document.querySelectorAll("footer > p:not([data-i18n])").forEach((element) => {
    element.textContent = waikaText("footer.brandCopy", next);
  });
  document.querySelectorAll(".cookie-page-action[data-cookie-open]").forEach((element) => {
    element.textContent = next === "en" ? "Manage preferences" : "Configurar preferencias";
  });
  document.querySelectorAll(".site-header nav, .mobile-nav, .footer-links").forEach((element) => {
    if (element.hasAttribute("aria-label")) element.setAttribute("aria-label", waikaText(element.classList.contains("mobile-nav") ? "nav.mobile" : element.classList.contains("footer-links") ? "nav.footer" : "nav.main", next));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = waikaText(element.dataset.i18nPlaceholder, next);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", waikaText(element.dataset.i18nAria, next));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
    element.setAttribute("alt", waikaText(element.dataset.i18nAlt, next));
  });
  document.querySelectorAll("[data-brand-strip-label]").forEach((element) => {
    element.textContent = waikaText(element.dataset.brandStripLabel, next);
  });
  document.querySelectorAll(".footer-payments").forEach((element) => {
    const label = waikaText("footer.paymentMethods", next);
    element.setAttribute("aria-label", label);
    const text = element.querySelector(".footer-payments-label");
    if (text) text.textContent = label;
  });
  const toolsRegion = document.querySelector(".tools-marquee");
  if (toolsRegion) toolsRegion.setAttribute("aria-label", waikaText("tools.eyebrow", next));
  const projectKinds = [
    ["work.kind.wellness", "Wellness hub · Panamá", "Wellness hub · Panama"],
    ["work.kind.dental", "Clínica dental · Panamá", "Dental clinic · Panama"],
    ["work.kind.aesthetic", "Cirugía estética · Panamá", "Aesthetic surgery · Panama"],
    ["work.kind.neuro", "Salud y neurodesarrollo", "Health and neurodevelopment"],
    ["work.kind.hand", "Cirugía de mano y microcirugía", "Hand surgery and microsurgery"],
    ["work.kind.medical", "Proyecto médico", "Medical practice"],
    ["work.kind.neurocare", "Salud avanzada · Panamá", "Advanced care · Panama"],
    ["work.kind.tech", "Tecnología y distribución", "Technology and distribution"],
    ["work.kind.music", "Música · artista", "Music · artist"],
    ["work.kind.music", "Música · artista", "Music · artist"],
    ["work.kind.radio", "Radio y contenidos", "Radio and content"],
    ["work.kind.food", "Gastronomía", "Food and hospitality"],
    ["work.kind.restaurant", "Restauración · landing", "Restaurant · landing page"],
    ["work.kind.fashion", "Moda y portfolio", "Fashion and portfolio"]
  ];
  for (const selector of [".work-card-meta small", ".portfolio-card-info small"]) {
    document.querySelectorAll(selector).forEach((element, index) => {
      const description = next === "en" ? element.dataset.descripcionEn : element.dataset.descripcionEs;
      if (description !== undefined) element.textContent = description;
      else if (projectKinds[index]) element.textContent = projectKinds[index][next === "en" ? 2 : 1];
    });
  }
  document.querySelectorAll(".portfolio-card-tag:not([data-i18n])").forEach((element) => {
    element.textContent = waikaText(element.textContent.includes("Lymbicorp") ? "work.agency" : "work.client", next);
  });
  document.querySelectorAll(".portfolio-card-info b:not([data-i18n])").forEach((element) => {
    element.textContent = waikaText("work.open", next);
  });
  document.querySelectorAll(".portfolio-card img, .work-card img, .app-visual img[data-alt-es], .muestra img[data-alt-es]").forEach((element) => {
    const alt = next === "en" ? element.dataset.altEn : element.dataset.altEs;
    if (alt !== undefined) {
      element.alt = alt;
      return;
    }
    const name = element.closest("a")?.querySelector(".portfolio-card-info strong, .work-card-meta strong")?.textContent?.trim();
    if (name) element.alt = next === "en" ? `Website preview of ${name}` : `Vista previa de la web de ${name}`;
  });
  document.querySelectorAll(".work-card[aria-label], .portfolio-card[aria-label]").forEach((element) => element.removeAttribute("aria-label"));
  const homePortfolio = document.querySelector("[data-coverflow]");
  if (homePortfolio) homePortfolio.setAttribute("aria-label", waikaText("work.carouselLabel", next));
  const previousProject = document.querySelector("[data-coverflow-prev]");
  const nextProject = document.querySelector("[data-coverflow-next]");
  if (previousProject) previousProject.setAttribute("aria-label", waikaText("work.skip", next));
  if (nextProject) nextProject.setAttribute("aria-label", waikaText("work.next", next));
  if (previousProject) previousProject.textContent = waikaText("work.previousText", next);
  if (nextProject) nextProject.textContent = waikaText("work.nextText", next);
  const workCta = document.querySelector(".work-card") && document.querySelector(".page-cta h2");
  if (workCta) workCta.textContent = waikaText("work.cta", next);
  const notFound = document.querySelector("main .page-intro h1[data-i18n='notFound.title']");
  if (notFound) document.querySelector(".hero-work-link")?.setAttribute("aria-label", waikaText("notFound.work", next));
  const pageTitles = {
    "/": ["Waika Studios | Estrategia, diseño web e IA", "Waika Studios | Strategy, web design and AI"],
    "/trabajos": ["Proyectos web · Waika Studios", "Web projects · Waika Studios"],
    "/aplicaciones": ["Aplicaciones y software a medida · Waika Studios", "Custom apps and software · Waika Studios"],
    "/planes": ["Presupuestador web · Waika Studios", "Website quote builder · Waika Studios"],
    "/preguntas": ["Preguntas frecuentes · Waika Studios", "Frequently asked questions · Waika Studios"],
    "/onboarding": ["Empezar proyecto · Waika Studios", "Start a project · Waika Studios"],
    "/onboarding.html": ["Empezar proyecto · Waika Studios", "Start a project · Waika Studios"],
    "/privacidad": ["Privacidad · Waika Studios", "Privacy · Waika Studios"],
    "/terminos": ["Términos de uso · Waika Studios", "Terms of use · Waika Studios"],
    "/cookies": ["Cookies · Waika Studios", "Cookies · Waika Studios"]
  };
  const currentTitle = pageTitles[location.pathname.replace(/\/$/, "") || "/"];
  if (currentTitle) document.title = currentTitle[next === "en" ? 1 : 0];
  const pageDescription = document.querySelector('meta[name="description"]');
  if (pageDescription) {
    const descriptions = {
      "/": ["Estudio de diseño web, estrategia digital e inteligencia artificial aplicada para negocios internacionales.", "Web design, digital strategy and applied AI for international businesses."],
      "/trabajos": ["Proyectos web realizados por Waika Studios para clientes directos y otras agencias.", "Web projects by Waika Studios for direct clients and partner agencies."],
      "/aplicaciones": ["Aplicaciones, sistemas y herramientas digitales a medida creados por Waika Studios.", "Custom apps, systems and digital tools by Waika Studios."],
      "/planes": ["Configura las páginas y funciones de tu web y consulta un presupuesto inicial.", "Choose your website pages and features to get an initial estimate."],
      "/preguntas": ["Respuestas sobre webs, servicios, precios y proyectos de Waika Studios.", "Answers about Waika Studios websites, services, pricing and projects."],
      "/onboarding": ["Briefing inicial para construir tu proyecto digital con Waika Studios.", "A project briefing to help Waika Studios shape your digital project."],
      "/onboarding.html": ["Briefing inicial para construir tu proyecto digital con Waika Studios.", "A project briefing to help Waika Studios shape your digital project."],
      "/privacidad": ["Información de privacidad de Waika Studios y tratamiento de las consultas y briefings de proyectos.", "Waika Studios privacy information and how project enquiries and briefs are handled."],
      "/terminos": ["Información de uso del sitio y alcance orientativo de los servicios de Waika Studios.", "Website terms and indicative scope of Waika Studios services."],
      "/cookies": ["Consulta y gestiona las preferencias de cookies de Waika Studios.", "Review and manage Waika Studios cookie preferences."]
    }[location.pathname.replace(/\/$/, "") || "/"];
    if (descriptions) pageDescription.content = descriptions[next === "en" ? 1 : 0];
  }
  translateEditorialContent(next);
  document.querySelectorAll("[data-es][data-en]").forEach((element) => {
    if (!waikaCopy[element.dataset.i18n]) element.textContent = element.dataset[next];
  });
  const languageButton = document.querySelector("[data-language]");
  if (languageButton) {
    const languageLabel = languageButton.querySelector(".site-dock-button-label");
    if (languageLabel) languageLabel.textContent = next === "es" ? "EN" : "ES";
    else languageButton.textContent = next === "es" ? "EN" : "ES";
    languageButton.setAttribute("aria-label", languageButton.textContent.trim() + " · " + waikaText("dock.language", next));
  }
  const dock = document.querySelector(".site-dock");
  const dockToggle = document.querySelector("[data-dock-toggle]");
  if (dock) dock.setAttribute("aria-label", waikaText("dock.more", next));
  if (dockToggle) {
    dockToggle.setAttribute("aria-label", waikaText("dock.more", next));
    dockToggle.title = waikaText("dock.more", next);
  }
  const chatOpen = document.querySelector("[data-chat-open]");
  const chatClose = document.querySelector("[data-chat-close]");
  const backTop = document.querySelector("[data-back-top]");
  if (chatOpen) chatOpen.setAttribute("aria-label", waikaText("dock.chatShort", next) + " · " + waikaText("dock.chat", next));
  if (chatClose) chatClose.setAttribute("aria-label", waikaText("chat.close", next));
  if (backTop) backTop.setAttribute("aria-label", waikaText("dock.top", next));
  const chatTitle = document.getElementById("chat-title");
  const chatIntro = document.querySelector("[data-chat-intro]");
  const chatInput = document.getElementById("chat-input");
  const chatSubmit = document.querySelector("[data-chat-form] button[type=submit]");
  if (chatTitle) chatTitle.textContent = waikaText("chat.title", next);
  if (chatIntro) chatIntro.textContent = waikaText("chat.intro", next);
  if (chatInput) chatInput.placeholder = waikaText("chat.placeholder", next);
  if (chatSubmit && !chatSubmit.disabled) chatSubmit.textContent = waikaText("chat.send", next);
  document.querySelectorAll("[data-chat-retry]").forEach((button) => { button.textContent = waikaText("chat.retry", next); });
  document.querySelectorAll("[data-chat-briefing]").forEach((link) => { link.textContent = waikaText("chat.briefingAction", next); });
  const cookieSet = {
    "[data-cookie-message]": "cookie.message", "[data-cookie-reject]": "cookie.reject", "[data-cookie-accept]": "cookie.accept",
    "[data-cookie-settings]": "cookie.settings", "#cookie-title": "cookie.title", "#cookie-dialog-title": "cookie.preferences",
    "[data-cookie-necessary-label]": "cookie.necessary", "[data-cookie-necessary-help]": "cookie.necessaryHelp",
    "[data-cookie-analytics-label]": "cookie.analytics", "[data-cookie-analytics-help]": "cookie.analyticsHelp",
    "[data-cookie-marketing-label]": "cookie.marketing", "[data-cookie-marketing-help]": "cookie.marketingHelp",
    "[data-cookie-save]": "cookie.save", "[data-cookie-cancel]": "cookie.cancel", "[data-cookie-only-necessary]": "cookie.onlyNecessary"
  };
  Object.entries(cookieSet).forEach(([selector, key]) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = waikaText(key, next);
  });
  window.waikaLocale = next;
  document.dispatchEvent(new CustomEvent("waika:locale-change", { detail: { locale: next } }));
}

function initBrandStrips() {
  const locale = () => document.documentElement.lang === "en" ? "en" : "es";
  const paymentMarks = [
    ["PayPal", "paypal", "#003087"], ["USDT", "tether", "#26a17b"], ["Zelle", "zelle", "#6d1ed4"],
    ["Mony", "mony", "#ffffff"], ["Zinli", "zinli", "#a9e35b"]
  ];
  document.querySelectorAll("footer").forEach((footer) => {
    if (document.body.hasAttribute("data-logos-cms") || footer.querySelector(".footer-payments")) return;
    const section = document.createElement("section");
    section.className = "footer-payments";
    section.setAttribute("aria-label", waikaText("footer.paymentMethods", locale()));
    const label = document.createElement("p");
    label.className = "footer-payments-label";
    label.textContent = waikaText("footer.paymentMethods", locale());
    const list = document.createElement("ul");
    list.className = "payment-marks";
    paymentMarks.forEach(([name, brand, color]) => {
      const item = document.createElement("li");
      item.className = `payment-mark payment-mark--${brand}`;
      const logo = document.createElement("img");
      logo.className = "payment-mark-logo";
      logo.src = `/assets/logos/${brand}.svg`;
      logo.alt = "";
      logo.width = 112;
      logo.height = 32;
      logo.loading = "lazy";
      logo.decoding = "async";
      logo.style.setProperty("--payment-brand", color);
      logo.setAttribute("aria-hidden", "true");
      const wordmark = document.createElement("span");
      wordmark.className = "payment-mark-name";
      wordmark.textContent = name;
      logo.addEventListener("error", () => {
        logo.remove();
        item.classList.add("is-logo-fallback");
      }, { once: true });
      item.append(logo, wordmark);
      list.append(item);
    });
    section.append(label, list);
    footer.querySelector(".footer-links")?.before(section);
  });

  document.querySelectorAll("footer").forEach((footer) => {
    if (footer.querySelector(".footer-instagram")) return;
    const link = document.createElement("a");
    link.className = "footer-instagram";
    link.href = "https://www.instagram.com/waikastudios/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.dataset.i18nAria = "footer.instagram";
    link.dataset.es = "Instagram ↗";
    link.dataset.en = "Instagram ↗";
    link.setAttribute("aria-label", waikaText("footer.instagram", locale()));
    link.textContent = "Instagram ↗";
    footer.querySelector(":scope > span:last-child")?.before(link);
  });

  const portfolio = document.querySelector(".portfolio");
  if (document.body.hasAttribute("data-logos-cms") || !portfolio || !document.querySelector(".escaparate")) return;
  const section = document.createElement("section");
  section.className = "portfolio-tools-strip";
  section.setAttribute("aria-label", waikaText("tools.eyebrow", locale()));
  const viewport = document.createElement("div");
  viewport.className = "tools-marquee";
  viewport.tabIndex = 0;
  viewport.setAttribute("role", "region");
  viewport.setAttribute("aria-label", waikaText("tools.eyebrow", locale()));
  const track = document.createElement("div");
  track.className = "tools-marquee-track";
  const names = [
     ["WordPress", "wordpress"], ["Elementor", "elementor"], ["Codex", "openai"],
     ["Bricks", "bricks"], ["Figma", "figma"], ["Photoshop", "adobe-photoshop"],
     ["Illustrator", "adobe-illustrator"], ["Supabase", "supabase"], ["GitHub", "github"]
  ];
  [false, true].forEach((duplicate) => {
    const group = document.createElement("ul");
    group.className = "tools-marquee-group";
    if (duplicate) group.setAttribute("aria-hidden", "true");
     names.forEach(([name, slug]) => {
      const item = document.createElement("li");
      item.className = `tool-logo-item tool-logo-item--${name.toLowerCase()}`;
      const logo = document.createElement("img");
       logo.src = `/assets/logos/${slug}.svg`;
       logo.width = 32;
       logo.height = 32;
      logo.loading = "lazy";
      logo.decoding = "async";
      logo.alt = "";
       logo.setAttribute("aria-hidden", "true");
       logo.addEventListener("error", () => logo.remove(), { once: true });
      const label = document.createElement("span");
      label.textContent = name;
      item.append(logo, label);
      group.append(item);
    });
    track.append(group);
  });
   viewport.append(track);
   section.append(viewport);
   portfolio.querySelector(".portfolio-showcase")?.before(section);
}

function initTestimonialMarquee() {
  const grid = document.querySelector(".review-columns");
  if (!grid || grid.dataset.marqueeReady) return;
  const sourceCards = [...grid.querySelectorAll(":scope > .review-card")];
  if (sourceCards.length !== 3) return;

  const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  grid.replaceChildren();
  orders.forEach((order, columnIndex) => {
    const column = document.createElement("div");
    column.className = "review-column";
    if (columnIndex > 0) column.setAttribute("aria-hidden", "true");
    const viewport = document.createElement("div");
    viewport.className = "review-marquee";
    const track = document.createElement("div");
    track.className = "review-track";
    [false, true].forEach((duplicate) => {
      const set = document.createElement("div");
      set.className = "review-set";
      if (duplicate) set.setAttribute("aria-hidden", "true");
      order.forEach((reviewIndex) => set.append(sourceCards[reviewIndex].cloneNode(true)));
      track.append(set);
    });
    viewport.append(track);
    column.append(viewport);
    grid.append(column);
  });
  grid.dataset.marqueeReady = "true";
  const section = grid.closest(".testimonials");
  const motionToggle = section?.querySelector("[data-testimonials-toggle]");
  motionToggle?.addEventListener("click", () => {
    const paused = section.classList.toggle("is-motion-paused");
    const labelKey = paused ? "testimonials.resume" : "testimonials.pause";
    motionToggle.dataset.i18n = labelKey;
    motionToggle.setAttribute("aria-pressed", String(paused));
    motionToggle.textContent = waikaText(labelKey);
  });
}

function initLanguage() {
  let saved = "es";
  try { saved = localStorage.getItem("waika-locale") || "es"; } catch {}
  applyLocale(saved);
  document.querySelector("[data-language]")?.addEventListener("click", () => {
    const next = document.documentElement.lang === "es" ? "en" : "es";
    try { localStorage.setItem("waika-locale", next); } catch {}
    applyLocale(next);
  });
  window.waikaTranslate = waikaText;
}

function initCookies() {
  const banner = document.querySelector(".cookie-banner");
  const dialog = document.querySelector(".cookie-dialog");
  const analytics = document.querySelector("[data-cookie-analytics]");
  const marketing = document.querySelector("[data-cookie-marketing]");
  if (!banner) return;
  const intro = document.querySelector(".escaparate");
  if (intro) intro.append(banner);
  const updateBannerLayout = () => {
    const visible = !banner.hidden;
    document.body.classList.toggle("cookie-banner-visible", visible);
    if (visible) {
      document.documentElement.style.setProperty("--cookie-banner-height", `${Math.ceil(banner.getBoundingClientRect().height)}px`);
    } else {
      document.documentElement.style.removeProperty("--cookie-banner-height");
    }
  };
  const read = () => {
    try { return JSON.parse(localStorage.getItem("waika-consent-v1") || "null"); } catch { return null; }
  };
  const store = (values) => {
    const decision = { necessary: true, analytics: Boolean(values.analytics), marketing: Boolean(values.marketing), savedAt: new Date().toISOString() };
    try { localStorage.setItem("waika-consent-v1", JSON.stringify(decision)); } catch {}
    banner.hidden = true;
    updateBannerLayout();
    document.dispatchEvent(new CustomEvent("waika:consent-change", { detail: decision }));
  };
  const openSettings = () => {
    const saved = read();
    analytics.checked = saved?.analytics === true;
    marketing.checked = saved?.marketing === true;
    dialog.showModal();
  };
  const currentConsent = read();
  banner.hidden = Boolean(currentConsent && currentConsent.necessary === true && typeof currentConsent.analytics === "boolean" && typeof currentConsent.marketing === "boolean");
  updateBannerLayout();
  if (window.ResizeObserver) new ResizeObserver(updateBannerLayout).observe(banner);
  window.addEventListener("resize", updateBannerLayout, { passive: true });
  document.querySelector("[data-cookie-accept]")?.addEventListener("click", () => store({ analytics: true, marketing: true }));
  document.querySelector("[data-cookie-reject]")?.addEventListener("click", () => store({}));
  document.querySelectorAll("[data-cookie-open]").forEach(button => button.addEventListener("click", openSettings));
  document.querySelector("[data-cookie-settings]")?.addEventListener("click", openSettings);
  document.querySelector("[data-cookie-only-necessary]")?.addEventListener("click", () => { store({}); dialog.close(); });
  document.querySelector("[data-cookie-cancel]")?.addEventListener("click", () => dialog.close());
  document.querySelector("[data-cookie-save]")?.addEventListener("click", () => {
    store({ analytics: analytics.checked, marketing: marketing.checked });
    dialog.close();
  });
  dialog?.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
}

function initChat() {
  const panel = document.querySelector(".chat-panel");
  const messagesElement = document.querySelector(".chat-messages");
  const form = document.querySelector("[data-chat-form]");
  const input = document.getElementById("chat-input");
  const submit = form?.querySelector("button[type=submit]");
  if (!panel || !form || !input || !submit) return;
  const messages = [];
  const addMessage = (text, role = "assistant", options = {}) => {
    const opts = typeof options === "boolean" ? { isError: options } : (options || {});
    const { isError = false, retryable = false, onRetry = null, showBriefingAction = false } = opts;
    const briefingMention = role === "assistant" && !isError && /(?:\*\*\s*)?(?:https?:\/\/[^\s/]+)?\/?onboarding(?:\.html)?(?:\s*\*\*)?/i.test(text);
    const visibleText = briefingMention
      ? text.replace(/\s*(?:para\s+)?(?:completar\s+)?(?:el\s+)?(?:formulario\s+)?(?:en\s+)?(?:\*\*\s*)?(?:https?:\/\/[^\s/]+)?\/?onboarding(?:\.html)?(?:\s*\*\*)?/i, "").replace(/\s{2,}/g, " ").trim()
      : text;
    const bubble = document.createElement("p");
    bubble.className = `chat-message${role === "user" ? " user" : ""}${isError ? " error" : ""}`;
    bubble.textContent = visibleText;
    messagesElement.append(bubble);
    const shouldShowRetry = Boolean(retryable && typeof onRetry === "function");
    const shouldShowBriefing = briefingMention || Boolean(showBriefingAction);
    if (shouldShowRetry || shouldShowBriefing) {
      const actionsRow = document.createElement("div");
      actionsRow.className = "chat-message__actions";
      if (shouldShowRetry) {
        const retryButton = document.createElement("button");
        retryButton.type = "button";
        retryButton.className = "chat-message__retry";
        retryButton.dataset.chatRetry = "true";
        retryButton.textContent = waikaText("chat.retry");
        retryButton.addEventListener("click", () => {
          if (submit.disabled) return;
          bubble.remove();
          actionsRow.remove();
          onRetry();
        });
        actionsRow.append(retryButton);
      }
      if (shouldShowBriefing) {
        const action = document.createElement("a");
        action.className = "chat-message__action";
        action.href = "/onboarding.html";
        action.dataset.chatBriefing = "true";
        action.textContent = waikaText("chat.briefingAction");
        actionsRow.append(action);
      }
      messagesElement.append(actionsRow);
    }
    messagesElement.scrollTop = messagesElement.scrollHeight;
    return bubble;
  };
  document.querySelector("[data-chat-intro]").textContent = waikaText("chat.intro");
  const open = () => {
    panel.hidden = false;
    panel.classList.add("is-open");
    document.body.classList.add("chat-open");
    document.querySelector("[data-chat-open]")?.setAttribute("aria-expanded", "true");
    input.focus();
  };
  const close = () => {
    panel.classList.remove("is-open");
    panel.hidden = true;
    document.body.classList.remove("chat-open");
    document.querySelector("[data-chat-open]")?.setAttribute("aria-expanded", "false");
    document.querySelector("[data-chat-open]")?.focus();
  };
  document.querySelector("[data-chat-open]")?.addEventListener("click", open);
  document.querySelector("[data-chat-close]")?.addEventListener("click", close);
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !panel.hidden) close(); });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!submit.disabled && input.value.trim()) {
        if (typeof form.requestSubmit === "function") form.requestSubmit(submit);
        else form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }
  });
  const sendPrompt = async (content, { isRetry = false } = {}) => {
    if (!content || submit.disabled) return;
    if (!isRetry) addMessage(content, "user");
    const thinkingBubble = document.createElement("p");
    thinkingBubble.className = "chat-message thinking";
    thinkingBubble.setAttribute("role", "status");
    thinkingBubble.textContent = waikaText("chat.thinking");
    messagesElement.append(thinkingBubble);
    messagesElement.scrollTop = messagesElement.scrollHeight;
    input.disabled = true;
    submit.disabled = true;
    submit.textContent = waikaText("chat.busy");
    const payloadMessages = [...messages, { role: "user", content }].slice(-10);
    let succeeded = false;
    let errorMessage = waikaText("chat.error");
    let retryable = true;
    let showBriefingAction = true;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "Accept-Language": document.documentElement.lang === "en" ? "en" : "es" },
        body: JSON.stringify({ locale: document.documentElement.lang, messages: payloadMessages }),
        signal: AbortSignal.timeout(18_000)
      });
      let result = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }
      if (response.ok && result && result.success && typeof result.answer === "string" && result.answer.trim()) {
        succeeded = true;
        messages.push({ role: "user", content }, { role: "assistant", content: result.answer });
        if (input.value.trim() === content) input.value = "";
        thinkingBubble.remove();
        addMessage(result.answer);
      } else {
        errorMessage = (result && typeof result.message === "string" && result.message.trim())
          ? result.message.trim()
          : waikaText("chat.error");
        retryable = typeof result?.retryable === "boolean"
          ? result.retryable
          : (response.status >= 500 || response.status === 0);
        showBriefingAction = typeof result?.showBriefingAction === "boolean"
          ? result.showBriefingAction
          : (response.status >= 500 || response.status === 429 || response.status === 0);
      }
    } catch {
      errorMessage = waikaText("chat.error");
      retryable = true;
      showBriefingAction = true;
    } finally {
      thinkingBubble.remove();
      input.disabled = false;
      submit.disabled = false;
      submit.textContent = waikaText("chat.send");
      if (!succeeded) {
        if (!isRetry || !input.value.trim()) input.value = content;
        addMessage(errorMessage, "assistant", {
          isError: true,
          retryable,
          showBriefingAction,
          onRetry: retryable ? () => sendPrompt(content, { isRetry: true }) : null
        });
      }
      input.focus();
    }
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content || submit.disabled) return;
    sendPrompt(content, { isRetry: false });
  });
}

function initDock() {
  const dock = document.querySelector(".site-dock");
  const hero = document.querySelector(".escaparate");
  const footer = document.querySelector("footer");
  // Keep the floating quick actions clear of questions, totals and primary controls.
  const protectedAreas = [...document.querySelectorAll(".faq-list, .home-faq-list, .quote-summary, .page-cta, .coverflow-buttons")];
  const toggle = dock?.querySelector("[data-dock-toggle]");
  const close = () => {
    dock?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  toggle?.addEventListener("click", () => {
    const opened = dock.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(opened));
  });
  const update = () => {
    dock?.classList.toggle("is-scrolled", window.scrollY > 300);
    if (dock && hero) {
      dock.classList.toggle("is-intro-visible", hero.getBoundingClientRect().bottom > window.innerHeight * .42);
    }
    if (dock && footer && !dock.closest(".briefing-intro")) {
      const footerRect = footer.getBoundingClientRect();
      const bottom = window.innerHeight;
      const obstructed = protectedAreas.some(area => {
        const rect = area.getBoundingClientRect();
        return rect.top < bottom && rect.bottom > bottom - 86 && rect.right > innerWidth - 306;
      });
      dock.classList.toggle("is-obstructing", obstructed);
      dock.classList.toggle("is-footer-visible", footerRect.top < window.innerHeight && footerRect.bottom > 0);
    }
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  const layoutObserver = new ResizeObserver(update);
  protectedAreas.forEach(area => layoutObserver.observe(area));
  update();
  document.querySelector("[data-back-top]")?.addEventListener("click", () => {
    close();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  document.querySelector("[data-language]")?.addEventListener("click", close);
  document.querySelector("button[data-currency]")?.addEventListener("click", close);
  document.querySelector("[data-chat-open]")?.addEventListener("click", close);
  document.addEventListener("pointerdown", (event) => {
    if (dock?.classList.contains("is-open") && !dock.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dock?.classList.contains("is-open")) {
      close();
      toggle?.focus();
    }
  });
}

addSharedControls();
initLanguage();
initCurrency();
initBrandStrips();
initTestimonialMarquee();
initCookies();
initChat();
initDock();
