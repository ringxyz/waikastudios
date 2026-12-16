import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { Script } from "node:vm";
import { dirname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";
import { leerFichasAplicaciones } from "../src/contenido/aplicaciones.mjs";
import { atributo, elementos, tieneClase } from "../src/contenido/html.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicRoot = join(root, process.argv[2] || "dist");
const pages = [
  "index.html", "onboarding.html", "planes.html", "trabajos.html", "aplicaciones.html",
  "preguntas.html", "privacidad.html", "cookies.html", "terminos.html", "404.html"
];
const indexablePages = new Set(["index.html", "planes.html", "trabajos.html", "preguntas.html"]);
const canonicalOrigin = "https://waikastudios.com";
const legacyOrigin = "https://waikastudios.waikastudios.chatgpt.site";
const cleanRoutes = new Map([
  ["/", "index.html"], ["/planes", "planes.html"], ["/trabajos", "trabajos.html"],
  ["/aplicaciones", "aplicaciones.html"], ["/preguntas", "preguntas.html"],
  ["/privacidad", "privacidad.html"], ["/cookies", "cookies.html"], ["/terminos", "terminos.html"]
]);
const errors = [];
const exists = async (path) => access(path, constants.F_OK).then(() => true, () => false);
const files = new Map();
for (const page of pages) files.set(page, await readFile(join(publicRoot, page), "utf8"));
const uiSource = await readFile(join(publicRoot, "site-ui.js"), "utf8");
if (!/data-back-top aria-label="[^"]+"><svg[^>]*>.*?<\/svg><\/button>/.test(uiSource) || uiSource.includes("dock.topShort")) {
  errors.push("La flecha de retorno debe tener nombre accesible y ningún texto visible.");
}
const panel = await readFile(join(publicRoot, "keystatic/index.html"), "utf8");
if (!uiSource.includes('editor.href = "/keystatic"') || !panel.includes("noindex") ||
    !panel.includes('/keystatic/panel.js?v=') || !(await exists(join(publicRoot, "keystatic/panel.js")))) {
  errors.push("Verifica el acceso a Keystatic y la compilación del editor.");
}
const commonKeys = [...uiSource.matchAll(/"([^"]+)":\s*\{/g)].map((match) => match[1]);
const esCopy = new Map();
for (const [, key, rawValue] of uiSource.matchAll(/"([^"]+)":\s*\{\s*"?es"?:\s*"((?:[^"\\]|\\.)*)"/g)) {
  esCopy.set(key, JSON.parse(`"${rawValue}"`));
}

const standardNavPages = new Set([
  "index.html", "planes.html", "trabajos.html", "aplicaciones.html",
  "preguntas.html", "privacidad.html", "terminos.html", "cookies.html", "404.html"
]);
const routeByPage = new Map([
  ["index.html", null], ["planes.html", "/planes"], ["trabajos.html", "/trabajos"],
  ["aplicaciones.html", "/aplicaciones"], ["preguntas.html", "/preguntas"],
  ["privacidad.html", "/privacidad"], ["terminos.html", "/terminos"],
  ["cookies.html", "/cookies"], ["404.html", null]
]);

function stripTags(value) {
  return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function getAttr(attrs, name) {
  return attrs.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1] ?? null;
}

function parseAnchors(fragment) {
  return [...fragment.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attrs, inner]) => ({
    href: getAttr(attrs, "href"),
    i18n: getAttr(attrs, "data-i18n"),
    ariaCurrent: getAttr(attrs, "aria-current"),
    text: stripTags(inner)
  }));
}

function validateNavLinks(fail, section, actual, expected, activeHref) {
  if (actual.length !== expected.length) {
    fail(`${section}: expected ${expected.length} links, found ${actual.length}`);
    return;
  }
  expected.forEach((spec, index) => {
    const link = actual[index];
    if (link.href !== spec.href) {
      fail(`${section}[${index}]: expected href "${spec.href}", found "${link.href}"`);
    }
    if (link.i18n !== spec.i18n) {
      fail(`${section}[${index}] (${spec.href}): expected data-i18n="${spec.i18n}", found "${link.i18n}"`);
    }
    const expectedText = esCopy.get(spec.i18n);
    if (!expectedText) {
      fail(`${section}[${index}] (${spec.href}): missing Spanish copy for "${spec.i18n}"`);
    } else if (link.text !== expectedText) {
      fail(`${section}[${index}] (${spec.href}): raw text "${link.text}" does not match Spanish locale default "${expectedText}"`);
    }
    const shouldBeCurrent = activeHref !== null && spec.href === activeHref;
    if (shouldBeCurrent && link.ariaCurrent !== "page") {
      fail(`${section}[${index}] (${spec.href}): missing aria-current="page" on active route`);
    }
    if (!shouldBeCurrent && link.ariaCurrent !== null) {
      fail(`${section}[${index}] (${spec.href}): unexpected aria-current="${link.ariaCurrent}" on inactive route`);
    }
  });
}

function validateCookieButton(fail, section, fragment) {
  const buttonMatch = fragment.match(/<button\b([^>]*\bdata-cookie-open\b[^>]*)>([\s\S]*?)<\/button>/i);
  if (!buttonMatch) {
    fail(`${section}: missing cookie settings button`);
    return;
  }
  const [, attrs, inner] = buttonMatch;
  const i18n = getAttr(attrs, "data-i18n");
  if (i18n !== "footer.cookieSettings") {
    fail(`${section}: cookie button expected data-i18n="footer.cookieSettings", found "${i18n}"`);
  }
  const expectedText = esCopy.get("footer.cookieSettings");
  const text = stripTags(inner);
  if (expectedText && text !== expectedText) {
    fail(`${section}: cookie button text "${text}" does not match Spanish locale default "${expectedText}"`);
  }
}

for (const page of pages) {
  const html = files.get(page);
  const fail = (message) => errors.push(`${page}: ${message}`);
  const copy = html.match(/<script id="waika-textos" type="application\/json">([\s\S]*?)<\/script>/)?.[1];
  const copyKeys = new Set([...commonKeys, ...Object.keys(JSON.parse(copy || '{}'))]);
  for (const el of elementos(parse(html))) {
    if (el.tagName === "link" && atributo(el, "rel")?.toLowerCase().split(/\s+/).includes("manifest")) {
      fail("the public website must not link an installable app manifest");
    }
  }
  if (!/<title>[^<]+<\/title>/i.test(html)) fail("missing title");
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) fail("missing meta description");
  if (!/<h1\b/i.test(html)) fail("missing primary heading");
  if (page !== "404.html" && !/<link\s+rel="canonical"\s+href="https:\/\//i.test(html)) fail("missing absolute canonical");
  if (page !== "404.html") {
    const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1] || "";
    if (!canonical.startsWith(`${canonicalOrigin}/`) && canonical !== canonicalOrigin) fail(`canonical must use ${canonicalOrigin}`);
    if (html.includes(legacyOrigin)) fail(`legacy staging origin remains in page metadata: ${legacyOrigin}`);
  }

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicateIds.length) fail(`duplicate IDs: ${[...new Set(duplicateIds)].join(", ")}`);
  const idsSet = new Set(ids);

  for (const [tag] of html.matchAll(/<[a-z][^>]*\bdata-i18n[^>]*>/gi)) {
    for (const [, attr, key] of tag.matchAll(/\b(data-i18n(?:-placeholder|-aria|-alt)?)="([^"]+)"/g)) {
      const localizedText = attr === "data-i18n" && tag.includes(' data-es="') && tag.includes(' data-en="');
      if (!copyKeys.has(key) && !localizedText) fail(`missing translation key "${key}"`);
    }
  }
  for (const [, value] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) continue;
    const url = new URL(value, "https://site.invalid/" + page);
    const pathname = decodeURIComponent(url.pathname);
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const targetName = cleanRoutes.get(cleanPath) || cleanPath.replace(/^\/+/, "");
    const targetPath = normalize(join(publicRoot, targetName));
    if (targetPath !== publicRoot && !targetPath.startsWith(`${publicRoot}${sep}`)) {
      fail(`unsafe local reference: ${value}`);
      continue;
    }
    if (!(await exists(targetPath))) {
      fail(`missing local asset or route: ${value}`);
      continue;
    }
    if (url.hash && (targetName === page || targetName === cleanRoutes.get(new URL("https://site.invalid/" + page).pathname))) {
      const fragment = decodeURIComponent(url.hash.slice(1));
      if (fragment && !idsSet.has(fragment)) fail(`missing in-page target #${fragment}`);
    }
  }
  for (const [, tag] of html.matchAll(/<a\b([^>]*)>/gi)) {
    if (/\btarget="_blank"/i.test(tag) && !/\brel="[^"]*\bnoopener\b/i.test(tag)) fail("external new-tab link missing rel=\"noopener\"");
    if (/\bon(?:click|error|load|submit)\s*=/i.test(tag)) fail("inline event handler violates CSP");
  }
  if (/\bnoindex\b/i.test(html) === indexablePages.has(page)) {
    fail("robots indexability does not match the page's current launch status");
  }
  if (indexablePages.has(page)) {
    for (const property of ["og:title", "og:description", "og:image"]) {
      if (!new RegExp(`<meta\\s+property="${property.replace(":", ":")}"\\s+content="[^"]+"`, "i").test(html)) fail(`missing ${property} social metadata`);
    }
    for (const name of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
      if (!new RegExp(`<meta\\s+name="${name}"\\s+content="[^"]+"`, "i").test(html)) fail(`missing ${name} social metadata`);
    }
    const image = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1];
    if (image) {
      try {
        const imagePath = join(publicRoot, decodeURIComponent(new URL(image).pathname).replace(/^\/+/, ""));
        if (!(await exists(imagePath))) fail(`social image is missing: ${image}`);
      } catch { fail(`social image URL is invalid: ${image}`); }
    }
  }
  if (standardNavPages.has(page)) {
    const servicesHref = page === "index.html" ? "#servicios" : "/#servicios";
    const activeHref = routeByPage.get(page) ?? null;
    const expectedPrimary = [
      { href: servicesHref, i18n: "nav.services" },
      { href: "/trabajos", i18n: "nav.work" },
      { href: "/aplicaciones", i18n: "nav.apps" },
      { href: "/planes", i18n: "nav.pricing" },
      { href: "/preguntas", i18n: "nav.faq" }
    ];
    const expectedMobile = [
      ...expectedPrimary,
      { href: "/onboarding.html", i18n: "nav.startProject" }
    ];
    const expectedFooter = [
      { href: "/trabajos", i18n: "nav.work" },
      { href: "/aplicaciones", i18n: "nav.apps" },
      { href: "/planes", i18n: "nav.pricing" },
      { href: "/preguntas", i18n: "nav.faq" },
      { href: "/privacidad", i18n: "footer.privacy" },
      { href: "/terminos", i18n: "footer.terms" },
      { href: "/cookies", i18n: "footer.cookies" }
    ];

    const headerMatch = html.match(/<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[^>]*>([\s\S]*?)<\/header>/i);
    if (!headerMatch) {
      fail("desktop header: missing .site-header");
    } else {
      const desktopNavMatch = headerMatch[1].match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/i);
      if (!desktopNavMatch) fail("desktop header: missing <nav>");
      else validateNavLinks(fail, "desktop nav", parseAnchors(desktopNavMatch[1]), expectedPrimary, activeHref);

      const ctaMatch = headerMatch[1].match(/<a\b([^>]*\bclass="[^"]*\bheader-cta\b[^"]*"[^>]*)>([\s\S]*?)<\/a>/i);
      if (!ctaMatch) {
        fail("desktop header: missing .header-cta");
      } else {
        validateNavLinks(fail, "header CTA", [{
          href: getAttr(ctaMatch[1], "href"),
          i18n: getAttr(ctaMatch[1], "data-i18n"),
          ariaCurrent: getAttr(ctaMatch[1], "aria-current"),
          text: stripTags(ctaMatch[2])
        }], [{ href: "/onboarding.html", i18n: "nav.start" }], null);
      }
    }

    const mobileNavMatch = html.match(/<nav\b[^>]*class="[^"]*\bmobile-nav\b[^"]*"[^>]*>([\s\S]*?)<\/nav>/i);
    if (!mobileNavMatch) fail("mobile nav: missing .mobile-nav");
    else validateNavLinks(fail, "mobile nav", parseAnchors(mobileNavMatch[1]), expectedMobile, activeHref);

    const footerNavMatch = html.match(/<nav\b[^>]*class="[^"]*\bfooter-links\b[^"]*"[^>]*>([\s\S]*?)<\/nav>/i);
    if (!footerNavMatch) {
      fail("footer nav: missing .footer-links");
    } else {
      validateNavLinks(fail, "footer nav", parseAnchors(footerNavMatch[1]), expectedFooter, activeHref);
      validateCookieButton(fail, "footer nav", footerNavMatch[1]);
    }
  } else if (page === "onboarding.html") {
    const headerMatch = html.match(/<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[^>]*>([\s\S]*?)<\/header>/i);
    if (!headerMatch) fail("onboarding header: missing .site-header");
    else if (/<nav\b/i.test(headerMatch[1])) fail("onboarding header: must remain free of primary <nav>");
    if (/\bclass="[^"]*\bmobile-nav\b/i.test(html)) fail("onboarding: must remain free of .mobile-nav");
    const onboardingFooterMatch = html.match(/<footer\b[^>]*class="[^"]*\bonboarding-footer\b[^"]*"[^>]*>([\s\S]*?)<\/footer>/i);
    if (!onboardingFooterMatch) {
      fail("onboarding footer: missing .onboarding-footer");
    } else {
      validateNavLinks(fail, "onboarding footer", parseAnchors(onboardingFooterMatch[1]), [
        { href: "/privacidad", i18n: "footer.privacy" },
        { href: "/terminos", i18n: "footer.terms" },
        { href: "/cookies", i18n: "footer.cookies" }
      ], null);
      validateCookieButton(fail, "onboarding footer", onboardingFooterMatch[1]);
    }
  }
}

const browserFiles = ["app.js", "site-ui.js", "onboarding.js", "quote.js"];
const browserSources = new Map();
for (const file of browserFiles) {
  const source = await readFile(join(publicRoot, file), "utf8");
  browserSources.set(file, source);
  if (/MAKE_ONBOARDING_WEBHOOK_URL|ANTHROPIC_API_KEY|FORM_SIGNING_SECRET/.test(source)) errors.push(`${file}: server secret/configuration leaked to browser code`);
}
for (const [label, filesToCompile] of [
  ["onboarding page", ["site-ui.js", "onboarding.js"]],
  ["quote page", ["app.js", "site-ui.js", "quote.js"]]
]) {
  try {
    new Script(filesToCompile.map((file) => browserSources.get(file)).join("\n;\n"), { filename: label });
  } catch (error) {
    errors.push(`${label}: scripts cannot load together as classic scripts (${error.message})`);
  }
}

const apps = files.get("aplicaciones.html");
if (/Captura de demostración pendiente/i.test(apps) && !/noindex/i.test(apps)) errors.push("aplicaciones.html: demo placeholders must remain noindex until safe screenshots are ready");
function* descendientes(nodo) {
  for (const hijo of nodo.childNodes || []) {
    yield hijo;
    yield* descendientes(hijo);
  }
}
const textoDe = nodo => [...descendientes(nodo)].filter(el => el.nodeName === "#text").map(el => el.value).join("");
// The prepared site must reflect the actual Keystatic collection, including an empty one.
if (process.argv[2]) {
  const fichas = await leerFichasAplicaciones(root);
  const tarjetas = [...elementos(parse(apps))].filter(el => tieneClase(el, "app-item"));
  if (fichas.length !== tarjetas.length) errors.push("aplicaciones.html: card count differs from the CMS");
  tarjetas.forEach((tarjeta, i) => {
    const ficha = fichas[i];
    if (!ficha) return;
    const hijos = [...elementos(tarjeta)];
    const titulo = hijos.find(el => el.tagName === "h2");
    const imagen = hijos.find(el => el.tagName === "img");
    const enlace = hijos.find(el => el.tagName === "a");
    if (atributo(tarjeta, "id") !== "aplicacion-" + ficha.slug || !titulo || textoDe(titulo) !== ficha.nombre ||
        (imagen && atributo(imagen, "src")) !== (ficha.captura || undefined) ||
        (enlace && atributo(enlace, "href")) !== (ficha.enlace || undefined)) {
      errors.push(`aplicaciones.html: wrong project, image, or link at position ${i + 1} (${ficha.slug})`);
    }
  });
}
const nodosFaq = [...descendientes(parse(files.get("preguntas.html")))];
const listaFaq = nodosFaq.find(el => el.attrs?.some(attr => attr.name === "class" && attr.value.split(/\s+/).includes("faq-list")));
if (!listaFaq) errors.push("preguntas.html: missing visible FAQ list");
else {
  const fichas = listaFaq.childNodes.filter(el => el.tagName === "details");
  const esquemas = [];
  for (const el of nodosFaq.filter(el => el.tagName === "script" && el.attrs.some(a => a.name === "type" && a.value === "application/ld+json"))) {
    try {
      const datos = JSON.parse(textoDe(el));
      if (datos["@type"] === "FAQPage") esquemas.push(datos);
    } catch { errors.push("preguntas.html: invalid JSON-LD markup"); }
  }
  const entidades = esquemas[0]?.mainEntity || [];
  if (esquemas.length !== (fichas.length ? 1 : 0) || !Array.isArray(entidades) || entidades.length !== fichas.length) {
    errors.push("preguntas.html: FAQPage JSON-LD and visible list have different question counts");
  } else {
    fichas.forEach((ficha, i) => {
      const pregunta = ficha.childNodes.find(el => el.tagName === "summary");
      const respuesta = ficha.childNodes.find(el => el.tagName === "p");
      const entrada = entidades[i];
      if (!pregunta || !respuesta || entrada?.["@type"] !== "Question" || entrada.acceptedAnswer?.["@type"] !== "Answer"
        || entrada.name !== textoDe(pregunta) || entrada.acceptedAnswer.text !== textoDe(respuesta)) {
        errors.push(`preguntas.html: visible question or answer differs from JSON-LD at position ${i + 1}`);
      }
    });
  }
}
for (const [file, source] of [["sitemap.xml", await readFile(join(publicRoot, "sitemap.xml"), "utf8")], ["robots.txt", await readFile(join(publicRoot, "robots.txt"), "utf8")]]) {
  if (source.includes(legacyOrigin)) errors.push(`${file}: legacy staging origin remains`);
}
const quotePage = files.get("planes.html");
if (!/data-quote-builder/.test(quotePage) || !/type="range"/.test(quotePage) || !/data-price="\d+"/.test(quotePage)) {
  errors.push("planes.html: quote builder needs a page-count slider and priced feature options");
}
const notFoundPage = files.get("404.html");
if (!/noindex/i.test(notFoundPage) || !/notFound\.title/.test(browserSources.get("site-ui.js"))) {
  errors.push("404.html: branded not-found page must remain noindex and use translated copy");
}
const onboardingPage = files.get("onboarding.html");
const consent = [...elementos(parse(onboardingPage))].find(el => tieneClase(el, "consent"));
if (!consent || !/<\/a>\s+<span data-i18n="brief.consentirFin"/.test(onboardingPage)) {
  errors.push("onboarding.html: preserve the space after the privacy link");
}
const home = [...elementos(parse(files.get("index.html")))];
const headings = home.filter(el => el.tagName === "h1");
if (headings.length !== 1 || [...elementos(headings[0])].some(el => tieneClase(el, "palabra"))) {
  errors.push("index.html: the primary heading must be unique and static");
}
if (!/id="back-button"[^>]*\bhidden\b/.test(onboardingPage)) errors.push("onboarding.html: back button should be hidden until the first step initializes");
if (!browserSources.get("onboarding.js").includes("function createSubmissionId()") ||
    !browserSources.get("onboarding.js").includes("Presupuesto: quoteSelection") ||
    !browserSources.get("onboarding.js").includes("quoteSelection = incoming.quote;") ||
    browserSources.get("onboarding.js").includes("importQuoteSelection(")) {
  errors.push("onboarding.js: send one structured quote without overwriting answers and tolerate browsers without randomUUID");
}
if (!onboardingPage.includes('id="briefing-quote"') || !browserSources.get("onboarding.js").includes("renderQuoteSelection()")) {
  errors.push("onboarding: quote-builder estimate must be visible and recalculated when the briefing opens");
}
if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Site verification passed: ${pages.length} pages, local references, translation keys, canonical metadata and launch indexing.`);
}
