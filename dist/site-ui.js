// Waika se visita en el navegador, sin avisos automáticos de instalación.
window.addEventListener("beforeinstallprompt", (event) => event.preventDefault());

if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".rail-card, .manifesto-card, .service, .work-card, .quote-summary, .briefing-form, .review-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      if (reduced.matches) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

// Only price labels and controls outside the CMS have a built-in translation.
const waikaCopy = {
  "footer.editor": { es: "Editar la web en Keystatic", en: "Edit website in Keystatic" },
  "tools.eyebrow": { es: "Herramientas que usamos", en: "Tools we use" },
  "pricing.socialPrice": { es: "Desde $250", en: "From $250" },
  "quote.baseLine": { es: "Landing · {count} página", en: "Landing page · {count} page" },
  "quote.baseLinePlural": { es: "Landing · {count} páginas", en: "Website · {count} pages" },
  "quote.extraPage": { es: "{count} página adicional", en: "{count} additional page" },
  "quote.extraPages": { es: "{count} páginas adicionales", en: "{count} additional pages" },
  "quote.onePage": { es: "1 página", en: "1 page" },
  "quote.nPages": { es: "{count} páginas", en: "{count} pages" },
  "dock.languageShort": { es: "EN", en: "ES" },
  "dock.currencyShort": { es: "USD", en: "USD" },
  "onboarding.backHome": { es: "Volver a Waika Studios", en: "Back to Waika Studios" },
  "onboarding.honeypot": { es: "Deja este campo vacío", en: "Leave this field empty" },
};
const pageCopy = document.getElementById("waika-textos");
if (pageCopy) Object.assign(waikaCopy, JSON.parse(pageCopy.textContent));
Object.assign(waikaCopy, {"cta.seeWork":{"es":"Ver proyectos","en":"See our work"},"work.carouselLabel":{"es":"Proyectos web de Waika Studios","en":"Waika Studios web projects"},"work.skip":{"es":"Proyecto anterior","en":"Previous project"},"work.next":{"es":"Proyecto siguiente","en":"Next project"},"work.previousText":{"es":"Anterior","en":"Previous"},"work.nextText":{"es":"Siguiente","en":"Next"},"work.title":{"es":"Proyectos web","en":"Web projects"},"work.intro":{"es":"Abre una web para probarla o elígela como referencia para tu proyecto. Cada ficha indica si es un encargo, una colaboración o una demo.","en":"Open a site to explore it or choose it as a reference for your own project. Each entry identifies client work, agency collaborations and demos."},"work.cta":{"es":"¿Tienes un proyecto parecido?","en":"Working on a similar project?"},"work.use":{"es":"Usar como referencia","en":"Use as a reference"},"work.demo":{"es":"Proyecto de demostración","en":"Demo project"},"work.client":{"es":"Cliente Waika","en":"Waika client"},"work.agency":{"es":"Colaboración para Lymbicorp","en":"Built for Lymbicorp"},"work.open":{"es":"Visitar web ↗","en":"Visit website ↗"},"nav.services":{"es":"Servicios","en":"Services"},"nav.work":{"es":"Proyectos","en":"Work"},"nav.apps":{"es":"Aplicaciones","en":"Applications"},"nav.pricing":{"es":"Presupuesta tu web","en":"Build a quote"},"nav.faq":{"es":"Preguntas frecuentes","en":"FAQ"},"nav.start":{"es":"Empezar","en":"Start"},"nav.startProject":{"es":"Empezar un proyecto","en":"Start a project"},"cta.start":{"es":"Contar mi idea","en":"Share my idea"},"cta.ask":{"es":"Hacer una consulta","en":"Ask a question"},"cta.byEmail":{"es":"Escribir por correo","en":"Email us"},"nav.main":{"es":"Navegación principal","en":"Main navigation"},"nav.mobile":{"es":"Navegación móvil","en":"Mobile navigation"},"footer.brandCopy":{"es":"Diseño digital e inteligencia artificial aplicada.","en":"Digital design and applied artificial intelligence."},"footer.copyright":{"es":"© Waika Studios","en":"© Waika Studios"},"footer.paymentMethods":{"es":"Métodos de pago","en":"Payment methods"},"footer.instagram":{"es":"Instagram de Waika Studios","en":"Waika Studios on Instagram"},"footer.privacy":{"es":"Privacidad","en":"Privacy"},"footer.terms":{"es":"Términos","en":"Terms"},"footer.cookies":{"es":"Cookies","en":"Cookies"},"footer.cookieSettings":{"es":"Configurar cookies","en":"Cookie settings"},"nav.footer":{"es":"Información y enlaces","en":"Information and links"},"dock.top":{"es":"Volver arriba","en":"Back to top"},"dock.language":{"es":"Cambiar idioma","en":"Change language"},"dock.chat":{"es":"Abrir el asistente","en":"Open assistant"},"dock.chatShort":{"es":"Chat","en":"Chat"},"dock.more":{"es":"Accesos rápidos","en":"Quick actions"},"dock.chatPrompt":{"es":"Hola, estoy aquí para ayudarte","en":"Hi, I’m here to help"},"dock.currency":{"es":"Cambiar divisa","en":"Change currency"},"chat.title":{"es":"Asistente Waika","en":"Waika assistant"},"chat.close":{"es":"Cerrar asistente","en":"Close assistant"},"chat.intro":{"es":"¿Qué te gustaría hacer? Puedo orientarte sobre servicios y precios. Evita compartir datos sensibles.","en":"What do you have in mind? I can help with services and pricing. Please keep sensitive details private."},"chat.placeholder":{"es":"Escribe tu pregunta…","en":"Ask a question…"},"chat.send":{"es":"Enviar","en":"Send"},"chat.busy":{"es":"Pensando…","en":"Thinking…"},"chat.error":{"es":"Ahora no puedo responder. Puedes dejar tu pregunta al equipo.","en":"I can’t reply right now. You can send your question to the team."},"chat.briefingAction":{"es":"Pasar mi pregunta al formulario ↗","en":"Take my question to the form ↗"},"cookie.title":{"es":"Tu privacidad, primero.","en":"Your privacy comes first."},"cookie.message":{"es":"Este sitio solo usa almacenamiento necesario para recordar tus preferencias. No activamos analítica ni publicidad sin permiso.","en":"This site only uses essential storage to remember your preferences. Analytics and advertising stay off unless you opt in."},"cookie.accept":{"es":"Aceptar opcionales","en":"Accept optional"},"cookie.reject":{"es":"Rechazar opcionales","en":"Reject optional"},"cookie.settings":{"es":"Configurar","en":"Settings"},"cookie.preferences":{"es":"Preferencias de privacidad","en":"Privacy preferences"},"cookie.necessary":{"es":"Necesarias","en":"Essential"},"cookie.necessaryHelp":{"es":"Mantienen funciones básicas, como recordar este ajuste.","en":"Keep basic features working, such as remembering this choice."},"cookie.analytics":{"es":"Analítica","en":"Analytics"},"cookie.analyticsHelp":{"es":"Ayuda a entender el uso del sitio. Actualmente no se carga ninguna herramienta de analítica.","en":"Helps us understand site usage. No analytics tool is currently loaded."},"cookie.marketing":{"es":"Marketing","en":"Marketing"},"cookie.marketingHelp":{"es":"Permite funciones promocionales. Actualmente no se carga ninguna herramienta de marketing.","en":"Enables promotional features. No marketing tool is currently loaded."},"cookie.save":{"es":"Guardar preferencias","en":"Save preferences"},"cookie.cancel":{"es":"Cancelar","en":"Cancel"},"cookie.onlyNecessary":{"es":"Solo necesarias","en":"Essential only"}});
window.waikaPrices = {"base":250,"adicional":75,"eur":0.92,"extras":{"admin":100,"form":45,"chatbot":180,"onboarding":90,"signup":55,"weekly":140}};
let waikaCurrency = "USD";
// Prices are defined in USD. Keep the displayed EUR estimate consistent
// across the site with a single published rate until live FX data is added.
const USD_TO_EUR_RATE = window.waikaPrices.eur;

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

function updateCurrencyButtons() {
  for (const button of document.querySelectorAll("button[data-currency]")) {
    const rateNote = waikaCurrency === "EUR" ? " 1 USD ≈ " + USD_TO_EUR_RATE.toLocaleString(currencyLocale()) + " EUR" : "";
    const currencyLabel = `${waikaText("dock.currency")} (${waikaCurrency}).${rateNote}`;
    button.setAttribute("aria-label", currencyLabel);
    button.title = currencyLabel;
    button.querySelector(".site-dock-button-label")?.replaceChildren(document.createTextNode(waikaCurrency));
    if (button.classList.contains("quote-currency")) {
      button.hidden = false;
      button.textContent = (document.documentElement.lang === "en" ? "Show in " : "Ver en ") + (waikaCurrency === "EUR" ? "USD" : "EUR");
      button.setAttribute("aria-label", button.textContent + ". " + currencyLabel);
    }
  }
}

function setCurrency(next, { persist = true } = {}) {
  waikaCurrency = next === "EUR" ? "EUR" : "USD";
  if (persist) {
    try { localStorage.setItem("waika-currency", waikaCurrency); } catch {}
  }
  document.documentElement.dataset.currency = waikaCurrency.toLowerCase();
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (waikaCopy[key]) element.textContent = waikaText(key);
  });
  updateCurrencyButtons();
  document.dispatchEvent(new CustomEvent("waika:currency-change", { detail: waikaCurrency }));
}

function initCurrency() {
  let saved = null;
  try { saved = localStorage.getItem("waika-currency"); } catch {}
  setCurrency(saved === "EUR" || saved === "USD" ? saved : inferCurrency(), { persist: false });
  for (const button of document.querySelectorAll("button[data-currency]")) {
    button.addEventListener("click", () => setCurrency(waikaCurrency === "USD" ? "EUR" : "USD"));
  }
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
        <button type="button" data-back-top aria-label="Volver arriba"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 14 7-7 7 7M12 7v13"/></svg></button>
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
  const menu = document.querySelector(".mobile-nav");
  const start = document.querySelector(".site-header .header-cta");
  if (start) {
    const tools = document.createElement("div");
    tools.className = "header-tools";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "header-language";
    start.before(tools);
    tools.append(button, start);
  }
  if (menu) {
    const language = document.createElement("button");
    language.type = "button";
    language.className = "menu-language";
    menu.lastElementChild?.before(language);
  }
  document.querySelector(".briefing-intro")?.append(shared.querySelector(".site-dock"));
  const links = document.querySelector("footer .footer-links");
  if (links) {
    const editor = document.createElement("a");
    editor.className = "footer-editor";
    editor.href = "/keystatic";
    editor.dataset.i18nAria = "footer.editor";
    editor.setAttribute("aria-label", waikaText("footer.editor"));
    editor.rel = "nofollow";
    links.append(editor);
  }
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
  document.querySelectorAll("[data-aria-es][data-aria-en]").forEach((element) => {
    element.setAttribute("aria-label", next === "en" ? element.dataset.ariaEn : element.dataset.ariaEs);
  });
  for (const languageSwitch of document.querySelectorAll(".menu-language, .header-language")) {
    languageSwitch.lang = next === "es" ? "en" : "es";
    const label = next === "es" ? "English" : "Español";
    languageSwitch.textContent = languageSwitch.classList.contains("menu-language") ? label : languageSwitch.lang.toUpperCase();
    languageSwitch.setAttribute("aria-label", label);
    languageSwitch.title = label;
  }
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
  updateCurrencyButtons();
  document.dispatchEvent(new CustomEvent("waika:locale-change", { detail: { locale: next } }));
}

function initBrandStrips() {
  const locale = () => document.documentElement.lang === "en" ? "en" : "es";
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


}

function initTestimonialMarquee() {
  const grid = document.querySelector(".review-columns");
  if (!grid || grid.dataset.marqueeReady) return;
  const sourceCards = [...grid.querySelectorAll(":scope > .review-card")];
  if (sourceCards.length !== 3) return;

  const animated = matchMedia("(width > 760px) and (prefers-reduced-motion: no-preference)");
  const render = () => {
    if (!animated.matches) {
      if (grid.dataset.marqueeReady) grid.replaceChildren(...sourceCards);
      delete grid.dataset.marqueeReady;
      return;
    }
    if (grid.dataset.marqueeReady || grid.classList.contains("is-offscreen")) return;
    const columns = sourceCards.map((_, index) => {
      const column = document.createElement("div");
      column.className = "review-column";
      if (index) column.setAttribute("aria-hidden", "true");
      const viewport = document.createElement("div");
      viewport.className = "review-marquee";
      const track = document.createElement("div");
      track.className = "review-track";
      // Reuse the originals for assistive technology and language changes.
      // Only the first item needs a copy for a seamless loop.
      for (let offset = 0; offset <= sourceCards.length; offset++) {
        const source = sourceCards[(index + offset) % sourceCards.length];
        const copy = offset === sourceCards.length;
        const card = index || copy ? source.cloneNode(true) : source;
        if (copy) card.setAttribute("aria-hidden", "true");
        track.append(card);
      }
      viewport.append(track);
      column.append(viewport);
      return column;
    });
    grid.replaceChildren(...columns);
    grid.dataset.marqueeReady = "true";
  };
  animated.addEventListener("change", render);
  if ("IntersectionObserver" in window) {
    grid.classList.add("is-offscreen");
    const observer = new IntersectionObserver(([entry]) => {
      grid.classList.toggle("is-offscreen", !entry.isIntersecting);
      if (entry.isIntersecting) render();
    }, { rootMargin: "160px 0px" });
    observer.observe(grid);
  } else render();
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
  document.querySelectorAll("[data-language], .menu-language, .header-language").forEach(button => button.addEventListener("click", () => {
    const next = document.documentElement.lang === "es" ? "en" : "es";
    try { localStorage.setItem("waika-locale", next); } catch {}
    applyLocale(next);
  }));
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
  // No optional technology runs on this site. Leave optional permissions off
  // by default and keep the preferences dialog available from every footer.
  banner.hidden = true;
  updateBannerLayout();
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
  let latestAction = null;
  const canTransfer = () => {
    try {
      // Do not offer to replace a draft in this browser.
      if (localStorage.getItem("waika-briefing-draft-v1")) return false;
      sessionStorage.removeItem("waika-chat-question");
      return true;
    } catch { return false; }
  };
  const addMessage = (text, role = "assistant", isError = false) => {
    const briefingMention = role === "assistant" && !isError && /(?:\*\*\s*)?(?:https?:\/\/[^\s/]+)?\/?onboarding(?:\.html)?(?:\s*\*\*)?/i.test(text);
    const visibleText = briefingMention
      ? text.replace(/\s*(?:para\s+)?(?:completar\s+)?(?:el\s+)?(?:formulario\s+)?(?:en\s+)?(?:\*\*\s*)?(?:https?:\/\/[^\s/]+)?\/?onboarding(?:\.html)?(?:\s*\*\*)?/i, "").replace(/\s{2,}/g, " ").trim()
      : text;
    const bubble = document.createElement("p");
    bubble.className = `chat-message${role === "user" ? " user" : ""}${isError ? " error" : ""}`;
    bubble.textContent = visibleText;
    messagesElement.append(bubble);
    if (role === "user") latestAction?.remove();
    if (role === "assistant") {
      const action = document.createElement("a");
      action.className = "chat-message__action";
      const onForm = Boolean(document.getElementById("briefing-form"));
      const question = messages.findLast(item => item.role === "user")?.content;
      const transfer = !onForm && question && canTransfer();
      action.href = onForm ? "mailto:waikastudios@gmail.com" : "/onboarding.html?desde=chat";
      action.dataset.i18n = onForm ? "cta.byEmail" : transfer ? "chat.briefingAction" : "cta.ask";
      action.textContent = waikaText(action.dataset.i18n);
      if (transfer) action.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !canTransfer()) return;
        // Only a deliberate click moves the visitor's latest question, never the chat history or the assistant's reply.
        try {
          sessionStorage.setItem("waika-chat-question", JSON.stringify({ question, at: Date.now() }));
        } catch {}
      });
      messagesElement.append(action);
      latestAction = action;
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
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content || submit.disabled) return;
    input.value = "";
    addMessage(content, "user");
    messages.push({ role: "user", content });
    submit.disabled = true;
    submit.textContent = waikaText("chat.busy");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "Accept-Language": document.documentElement.lang === "en" ? "en" : "es" },
        body: JSON.stringify({ locale: document.documentElement.lang, currency: waikaCurrency,
          messages: messages.filter(item => item.role === "user").slice(-4) }),
        signal: AbortSignal.timeout(18_000)
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || waikaText("chat.error"));
      messages.push({ role: "assistant", content: result.answer });
      addMessage(result.answer);
    } catch (error) {
      addMessage(waikaText("chat.error"), "assistant", true);
    } finally {
      submit.disabled = false;
      submit.textContent = waikaText("chat.send");
      if (!panel.hidden && panel.contains(document.activeElement)) input.focus();
    }
  });
}

function initDock() {
  const dock = document.querySelector(".site-dock");
  const hero = document.querySelector(".escaparate");
  const footer = document.querySelector("footer");
  // Keep the floating quick actions clear of questions, totals and primary controls.
  const protectedAreas = [...document.querySelectorAll(".faq-list, .home-faq-list, .faq-actions, .quote-summary, .page-cta, .coverflow, .service-list, .estimate-link, .portfolio-cta, .other-services-grid, .app-list, .offer-cta, .work-reference, .work-card-meta")];
  const toggle = dock?.querySelector("[data-dock-toggle]");
  const close = () => {
    dock?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  toggle?.addEventListener("click", () => {
    const opened = dock.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(opened));
  });
  if (dock && !dock.closest(".briefing-intro")) {
    let frame;
    const update = () => {
      frame = null;
      const bottom = window.innerHeight;
      const footerRect = footer?.getBoundingClientRect();
      const intro = hero && hero.getBoundingClientRect().bottom > bottom * .42;
      const obstructed = !intro && protectedAreas.some(area => {
        const rect = area.getBoundingClientRect();
        return rect.top < bottom && rect.bottom > bottom - 96 && rect.right > innerWidth - 320;
      });
      dock.classList.toggle("is-scrolled", window.scrollY > 300);
      dock.classList.toggle("is-intro-visible", Boolean(intro));
      dock.classList.toggle("is-obstructing", obstructed);
      dock.classList.toggle("is-footer-visible", Boolean(footerRect && footerRect.top < bottom && footerRect.bottom > 0));
    };
    const schedule = () => { frame ??= requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const layoutObserver = new ResizeObserver(schedule);
    layoutObserver.observe(document.body);
    protectedAreas.forEach(area => layoutObserver.observe(area));
    update();
  }
  document.querySelector("[data-back-top]")?.addEventListener("click", () => {
    close();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  document.querySelector("[data-language]")?.addEventListener("click", close);
  dock?.querySelector("button[data-currency]")?.addEventListener("click", close);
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

function initAppDrawer() {
  const dialog = document.getElementById("app-drawer");
  const dataEl = document.getElementById("waika-apps-data");
  if (!dialog || !dataEl) return;
  let apps;
  try { apps = JSON.parse(dataEl.textContent); } catch { return; }
  const typeEl = dialog.querySelector("[data-drawer-type]");
  const titleEl = dialog.querySelector("[data-drawer-title]");
  const imageEl = dialog.querySelector("[data-drawer-image]");
  const thumbsEl = dialog.querySelector("[data-drawer-thumbs]");
  const capsEl = dialog.querySelector("[data-drawer-capabilities]");
  const inquireEl = dialog.querySelector("[data-drawer-inquire]");
  const demoEl = dialog.querySelector("[data-drawer-demo]");
  let currentSlug = null;
  let currentIndex = 0;
  let lastTrigger = null;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");

  const selectScreen = (app, index) => {
    const screens = app.pantallas || [];
    if (!screens.length) return;
    currentIndex = Math.max(0, Math.min(index, screens.length - 1));
    const screen = screens[currentIndex];
    const isEn = lang() === "en";
    imageEl.src = screen.src;
    imageEl.alt = isEn ? screen.altEn : screen.altEs;
    thumbsEl.querySelectorAll("button[role='tab']").forEach((btn, idx) => {
      const selected = idx === currentIndex;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
      btn.classList.toggle("is-active", selected);
    });
  };

  const render = (slug, screenIndex = 0) => {
    const app = apps[slug];
    if (!app) return;
    currentSlug = slug;
    const isEn = lang() === "en";
    typeEl.textContent = isEn ? app.tipoEn : app.tipoEs;
    titleEl.textContent = isEn ? app.nombreEn : app.nombreEs;
    inquireEl.href = "/onboarding.html?app=" + encodeURIComponent(app.slug);
    if (app.enlace) {
      demoEl.href = app.enlace;
      demoEl.hidden = false;
    } else {
      demoEl.hidden = true;
      demoEl.removeAttribute("href");
    }
    capsEl.replaceChildren(...(app.capacidades || []).map((cap) => {
      const li = document.createElement("li");
      li.textContent = isEn ? cap.en : cap.es;
      return li;
    }));
    const screens = app.pantallas || [];
    thumbsEl.hidden = screens.length <= 1;
    thumbsEl.replaceChildren(...screens.map((screen, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = "app-drawer-thumb";
      btn.setAttribute("aria-selected", String(idx === screenIndex));
      btn.tabIndex = idx === screenIndex ? 0 : -1;
      const thumbImg = document.createElement("img");
      thumbImg.src = screen.src;
      thumbImg.alt = "";
      thumbImg.width = 320;
      thumbImg.height = 200;
      thumbImg.decoding = "async";
      const label = document.createElement("span");
      label.textContent = isEn ? screen.labelEn : screen.labelEs;
      btn.append(thumbImg, label);
      btn.addEventListener("click", () => selectScreen(app, idx));
      return btn;
    }));
    selectScreen(app, screenIndex);
  };

  thumbsEl.addEventListener("keydown", (event) => {
    if (!currentSlug || (event.key !== "ArrowRight" && event.key !== "ArrowLeft")) return;
    const app = apps[currentSlug];
    const total = app?.pantallas?.length || 0;
    if (total <= 1) return;
    event.preventDefault();
    const next = (currentIndex + (event.key === "ArrowRight" ? 1 : total - 1)) % total;
    selectScreen(app, next);
    thumbsEl.querySelectorAll("button[role='tab']")[next]?.focus();
  });

  document.querySelectorAll("[data-app-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const slug = trigger.dataset.appOpen;
      if (!apps[slug]) return;
      lastTrigger = trigger;
      render(slug, 0);
      if (!dialog.open) dialog.showModal();
      dialog.querySelector("[data-drawer-close]")?.focus();
    });
  });

  dialog.querySelector("[data-drawer-close]")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    lastTrigger?.focus();
    lastTrigger = null;
  });
  document.addEventListener("waika:locale-change", () => {
    if (currentSlug && dialog.open) render(currentSlug, currentIndex);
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
initAppDrawer();
