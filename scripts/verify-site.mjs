import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { Script } from "node:vm";
import { dirname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicRoot = join(root, "dist");
const pages = [
  "index.html", "onboarding.html", "planes.html", "trabajos.html", "aplicaciones.html",
  "preguntas.html", "privacidad.html", "cookies.html", "terminos.html", "404.html"
];
const indexablePages = new Set(["index.html", "planes.html", "trabajos.html", "preguntas.html"]);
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
const copyKeys = new Set([...uiSource.matchAll(/"([^"]+)":\s*\{/g)].map((match) => match[1]));

for (const page of pages) {
  const html = files.get(page);
  const fail = (message) => errors.push(`${page}: ${message}`);
  if (!/<title>[^<]+<\/title>/i.test(html)) fail("missing title");
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) fail("missing meta description");
  if (!/<h1\b/i.test(html)) fail("missing primary heading");
  if (page !== "404.html" && !/<link\s+rel="canonical"\s+href="https:\/\//i.test(html)) fail("missing absolute canonical");

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicateIds.length) fail(`duplicate IDs: ${[...new Set(duplicateIds)].join(", ")}`);
  const idsSet = new Set(ids);

  for (const [, key] of html.matchAll(/\bdata-i18n(?:-placeholder|-aria|-alt)?="([^"]+)"/g)) {
    if (!copyKeys.has(key)) fail(`missing translation key "${key}"`);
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
}

const browserFiles = ["app.js", "site-ui.js", "onboarding.js", "quote.js"];
const browserSources = new Map();
for (const file of browserFiles) {
  const source = await readFile(join(publicRoot, file), "utf8");
  browserSources.set(file, source);
  if (/MAKE_ONBOARDING_WEBHOOK_URL|ANTHROPIC_API_KEY|FORM_SIGNING_SECRET/.test(source)) errors.push(`${file}: server secret/configuration leaked to browser code`);
}
for (const [label, filesToCompile] of [
  ["onboarding page", ["app.js", "site-ui.js", "onboarding.js"]],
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
const quotePage = files.get("planes.html");
if (!/data-quote-builder/.test(quotePage) || !/type="range"/.test(quotePage) || !/data-price="\d+"/.test(quotePage)) {
  errors.push("planes.html: quote builder needs a page-count slider and priced feature options");
}
const notFoundPage = files.get("404.html");
if (!/noindex/i.test(notFoundPage) || !/notFound\.title/.test(browserSources.get("site-ui.js"))) {
  errors.push("404.html: branded not-found page must remain noindex and use translated copy");
}
const onboardingPage = files.get("onboarding.html");
if (!/id="back-button"[^>]*\bhidden\b/.test(onboardingPage)) errors.push("onboarding.html: back button should be hidden until the first step initializes");
if (!browserSources.get("onboarding.js").includes("function createSubmissionId()") || !browserSources.get("onboarding.js").includes("lines.splice(markerIndex, 4)")) {
  errors.push("onboarding.js: quote refresh must replace an earlier saved quote and tolerate browsers without randomUUID");
}
if (!onboardingPage.includes('id="briefing-quote"') || !browserSources.get("onboarding.js").includes("renderQuoteSelection()")) {
  errors.push("onboarding: quote-builder estimate must be visible and recalculated when the briefing opens");
}

const stylesSource = await readFile(join(publicRoot, "styles.css"), "utf8");
const stylesNoComments = stylesSource.replace(/\/\*[\s\S]*?\*\//g, "");
const cssSelectors = new Set();
const extractSelectors = (css) => {
  let depth = 0;
  let buffer = "";
  let inAtRule = false;
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === "{") {
      const prelude = buffer.trim().replace(/\s+/g, " ");
      buffer = "";
      if (prelude.startsWith("@")) {
        inAtRule = true;
      } else if (!inAtRule || depth >= 1) {
        for (const selector of prelude.split(",")) {
          const normalized = selector.trim().replace(/\s+/g, " ");
          if (normalized) cssSelectors.add(normalized);
        }
      }
      depth += 1;
    } else if (ch === "}") {
      depth = Math.max(0, depth - 1);
      if (depth === 0) inAtRule = false;
      buffer = "";
    } else if (ch === ";" && !buffer.includes("{")) {
      buffer = "";
    } else {
      buffer += ch;
    }
  }
};
extractSelectors(stylesNoComments);

const requiredStateTokens = [
  "--state-hover-lift",
  "--state-active-scale",
  "--state-disabled-opacity",
  "--state-duration",
  "--state-light-surface-hover",
  "--state-dark-surface-hover"
];
for (const token of requiredStateTokens) {
  if (!new RegExp(`${token}\\s*:`).test(stylesNoComments)) {
    errors.push(`styles.css: missing interactive state token ${token}`);
  }
}

const requiredInteractiveNonButtons = [
  ".site-header nav a",
  ".header-cta",
  ".header-quiet-link",
  ".cta-button",
  ".hero-work-link",
  ".hero-skip-inline",
  ".hero-skip",
  ".portfolio-all-link a",
  ".faq-list summary",
  ".guarantee-cta",
  ".footer-links a",
  ".onboarding-footer a",
  ".chat-message__action",
  ".google-rating",
  ".testimonials-link",
  ".home-faq-item summary",
  ".method-compact a",
  ".footer-instagram",
  ".mobile-nav a"
];
for (const selector of requiredInteractiveNonButtons) {
  if (!cssSelectors.has(`${selector}:hover`)) {
    errors.push(`styles.css: missing :hover rule for ${selector}`);
  }
  if (!cssSelectors.has(`${selector}:active`)) {
    errors.push(`styles.css: missing :active rule for ${selector}`);
  }
}

const requiredInteractiveButtons = [
  ".site-header .menu-toggle",
  ".ticker-motion-toggle",
  ".coverflow-buttons button",
  ".project-form button",
  ".button-secondary",
  ".button-primary",
  ".footer-links button",
  ".onboarding-footer button",
  ".clear-draft",
  ".cookie-page-action button",
  ".site-dock button",
  ".review-motion-toggle",
  ".chat-head button",
  ".chat-form button",
  ".cookie-actions button",
  ".cookie-dialog button",
  ".cookie-dialog-actions button[type=\"button\"]"
];
for (const selector of requiredInteractiveButtons) {
  if (cssSelectors.has(`${selector}:hover`)) {
    errors.push(`styles.css: unguarded :hover rule on button ${selector} (must use :hover:not(:disabled))`);
  }
  if (!cssSelectors.has(`${selector}:hover:not(:disabled)`)) {
    errors.push(`styles.css: missing :hover:not(:disabled) rule for ${selector}`);
  }
  if (!cssSelectors.has(`${selector}:active:not(:disabled)`)) {
    errors.push(`styles.css: missing :active:not(:disabled) rule for ${selector}`);
  }
  if (!cssSelectors.has(`${selector}:disabled`)) {
    errors.push(`styles.css: missing :disabled rule for ${selector}`);
  }
}
if (cssSelectors.has(".cookie-actions [data-cookie-settings]:hover")) {
  errors.push("styles.css: unguarded :hover rule on .cookie-actions [data-cookie-settings] (must use :hover:not(:disabled))");
}
if (!cssSelectors.has(".cookie-actions [data-cookie-settings]:hover:not(:disabled)")) {
  errors.push("styles.css: missing :hover:not(:disabled) rule for .cookie-actions [data-cookie-settings]");
}
if (!cssSelectors.has(".cookie-actions [data-cookie-settings]:active:not(:disabled)")) {
  errors.push("styles.css: missing :active:not(:disabled) rule for .cookie-actions [data-cookie-settings]");
}
if (!cssSelectors.has(".cookie-setting input:disabled")) {
  errors.push("styles.css: missing :disabled rule for .cookie-setting input");
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Site verification passed: ${pages.length} pages, local references, translation keys, canonical metadata, launch indexing and interactive CSS states.`);
}
