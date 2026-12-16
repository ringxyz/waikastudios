// Cloudflare Worker entrypoint for the Waika Studios site and onboarding form.
import { presupuestoWeb, tarifaWeb } from "./precios.js";
const PRODUCTION_ORIGIN = "https://waikastudios.com";
const LEGACY_PREVIEW_ORIGIN = "https://waikastudios.waikastudios.chatgpt.site";
const DEFAULT_ORIGIN = PRODUCTION_ORIGIN;
const PRODUCTION_HOSTS = new Set(["waikastudios.com", "www.waikastudios.com"]);
const CRM_INTAKE_PATH = "/api/intake/lead";
const CRM_INTAKE_URL = "https://crm.waikastudios.com" + CRM_INTAKE_PATH;
const BRIEFING_SERVICES = new Map([
  ["landing", "website"], ["corporativa", "website"], ["portfolio", "website"],
  ["herramienta", "apps"], ["contenido", "social"], ["ia", "ai"]
]);
const ROUTES = {
  web: { crm: "website", label: "Diseño web", fields: [] },
  apps: { crm: "apps", label: "Aplicaciones a medida", fields: ["Proceso", "Herramientas"] },
  social: { crm: "social", label: "Redes sociales", fields: ["Redes", "Perfiles", "Frecuencia", "Formatos"] },
  ai: { crm: "ai", label: "Inteligencia artificial", fields: ["Tarea", "Herramientas", "Volumen"] }
};
const INTAKE_SOURCES = new Map([
  ["inicio", "Portada"], ["servicios", "Servicios"], ["cartera", "Proyectos de la portada"],
  ["oferta", "Oferta de landing"], ["trabajos", "Proyectos web"], ["planes", "Página de precios"],
  ["aplicaciones", "Aplicaciones"], ["preguntas", "Preguntas frecuentes"], ["chat", "Asistente"],
  ["presupuesto", "Presupuestador"]
]);

const MAX_BODY_BYTES = 64 * 1024;
const CHALLENGE_MIN_AGE_MS = 2_500;
const CHALLENGE_MAX_AGE_MS = 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_RATE_ENTRIES = 12_000;
let nextCleanup = 0;
const rateLimits = new Map();
const usedChallenges = new Map();
const inFlightSubmissions = new Map();
const recentSubmissions = new Map();
const CLEAN_ROUTES = new Map([
  ["/onboarding", "/onboarding.html"], ["/planes", "/planes.html"], ["/trabajos", "/trabajos.html"],
  ["/aplicaciones", "/aplicaciones.html"], ["/preguntas", "/preguntas.html"],
  ["/privacidad", "/privacidad.html"], ["/cookies", "/cookies.html"],
  ["/terminos", "/terminos.html"]
]);
const REQUIRED_FIELDS = [
  "name", "email", "Proyecto", "Negocio", "Audiencia", "Objetivo",
  "Resultado_esperado", "Imprescindible", "Secciones", "Materiales"
];
const QUICK_REQUIRED_FIELDS = ["name", "email"];
const QUICK_FALLBACK = "No indicado (consulta rápida)";
const OPTIONAL_FULL_FALLBACKS = {
  Necesidades: "No indicadas",
  Referencias: "No indicadas",
  Notas_visuales: "No indicadas",
  Timing: "No indicado"
};
const FIELD_LIMITS = {
  name: 120,
  email: 254,
  Proyecto: 180,
  Negocio: 3000,
  Audiencia: 2000,
  Objetivo: 80,
  Resultado_esperado: 2000,
  Necesidades: 500,
  Imprescindible: 2000,
  Secciones: 2000,
  Materiales: 2000,
  Referencias: 2000,
  Notas_visuales: 2000,
  Timing: 1000,
  Consentimiento: 8,
  Origen: 500
};

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'sha256-ZCp7Ap07DRWgrGxPiQByI7DU+6Xm/VuIjv/xGXOqeK0='",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "upgrade-insecure-requests"
].join("; ");

// El editor se carga por separado. Sus permisos no afectan a las páginas de clientes.
const EDITOR_CSP = [
  "default-src 'none'", "base-uri 'none'", "frame-ancestors 'none'", "form-action 'self'",
  "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://avatars.githubusercontent.com https://raw.githubusercontent.com",
  "connect-src 'self' https://api.keystatic.cloud https://raw.githubusercontent.com",
  "worker-src 'self' blob:"
].join("; ");

function applySecurityHeaders(response, pathname = "", { noindex = false } = {}) {
  const secured = new Response(response.body, response);
  const agenda = /^\/onboarding(?:\.html)?\/*$/.test(pathname);
  secured.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY + (agenda ? "; frame-src https://calendar.google.com" : ""));
  secured.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  secured.headers.set("X-Content-Type-Options", "nosniff");
  secured.headers.set("X-Frame-Options", "DENY");
  secured.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  secured.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  secured.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  secured.headers.delete("Server");
  if (!pathname.startsWith("/api/") && !secured.headers.get("Cache-Control")?.includes("no-store")) {
    const contentType = secured.headers.get("Content-Type") || "";
    const extension = pathname.match(/\.[a-z0-9]+$/i)?.[0].toLowerCase() || "";
    if (contentType.includes("text/html") || extension === ".xml" || extension === ".txt" || !extension) {
      secured.headers.set("Cache-Control", "no-cache, max-age=0, must-revalidate");
    } else if ([".css", ".js"].includes(extension)) {
      secured.headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
    } else if ([".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg", ".ico", ".woff", ".woff2"].includes(extension)) {
      secured.headers.set("Cache-Control", "public, max-age=604800, stale-while-revalidate=2592000");
    }
  }
  if (pathname.startsWith("/api/")) secured.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (noindex) secured.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (pathname === "/404.html" || response.status === 404) secured.headers.set("X-Robots-Tag", "noindex, follow");
  if (agenda) {
    secured.headers.set("X-Robots-Tag", "noindex, follow, noarchive");
  }
  return secured;
}

function json(body, status = 200, extraHeaders = {}) {
  return applySecurityHeaders(new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  }), "/api/");
}

function clean(value, maxLength = 4000) {
  return String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

function requestLocale(request) {
  return /^en(?:[-,;]|$)/i.test(request.headers.get("Accept-Language")?.trim() || "") ? "en" : "es";
}

function apiMessage(request, spanish, english) {
  return requestLocale(request) === "en" ? english : spanish;
}

function methodNotAllowed(request, allow) {
  return json({ success: false, message: apiMessage(request, "Método no permitido.", "Method not allowed.") }, 405, { Allow: allow });
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@,;<>"]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value);
}

function isJsonRequest(request) {
  return request.headers.get("Content-Type")?.split(";", 1)[0].trim().toLowerCase() === "application/json";
}

function canonicalRedirect(url, origin) {
  // Keep the host fixed even when a path starts with two slashes.
  const destination = new URL(origin);
  destination.pathname = url.pathname;
  destination.search = url.search;
  return applySecurityHeaders(new Response(null, {
    status: 308, headers: { Location: destination.href, "Cache-Control": "no-store" }
  }), url.pathname);
}

function configuredPublicOrigin(env) {
  const value = clean(env.PUBLIC_SITE_ORIGIN, 250);
  if (!value) return null;
  try {
    const url = new URL(value);
    const loopback = url.hostname === "localhost" || url.hostname.endsWith(".localhost")
      || /^127(?:\.\d{1,3}){3}$/.test(url.hostname) || url.hostname === "[::1]";
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    if (url.protocol !== "https:" && !(loopback && url.protocol === "http:")) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function publicOrigin(env, request) {
  const configured = configuredPublicOrigin(env);
  if (configured) return configured;
  try {
    const url = new URL(request.url);
    if (PRODUCTION_HOSTS.has(url.hostname.toLowerCase())) return PRODUCTION_ORIGIN;
  } catch {}
  return DEFAULT_ORIGIN;
}

function isLoopbackHost(hostname) {
  return hostname === "localhost" || hostname.endsWith(".localhost")
    || /^127(?:\.\d{1,3}){3}$/.test(hostname) || hostname === "[::1]";
}

function allowedPageRequest(request, env) {
  if (request.headers.get("Sec-Fetch-Site") === "cross-site") return false;
  const allowedOrigin = publicOrigin(env, request);
  const configuredOrigin = configuredPublicOrigin(env);
  let requestHostname = "";
  try { requestHostname = new URL(request.url).hostname.toLowerCase(); } catch {}
  const legacyPreviewAllowed = !configuredOrigin && allowedOrigin === DEFAULT_ORIGIN
    && requestHostname === "waikastudios.waikastudios.chatgpt.site";
  const isAllowedOrigin = (candidate) => candidate === allowedOrigin
    || (legacyPreviewAllowed && candidate === LEGACY_PREVIEW_ORIGIN);
  const origin = request.headers.get("Origin");
  if (origin) return isAllowedOrigin(origin);
  const referer = request.headers.get("Referer");
  if (!referer) return false;
  try {
    return isAllowedOrigin(new URL(referer).origin);
  } catch {
    return false;
  }
}

async function rewriteSeoOrigin(response, pathname, origin) {
  if (response.status >= 400 || !response.body) return response;
  const contentType = response.headers.get("Content-Type") || "";
  const rewriteable = contentType.includes("text/html") || pathname === "/sitemap.xml" || pathname === "/robots.txt" || pathname === "/.well-known/security.txt";
  if (!rewriteable) return response;
  const body = await response.text();
  const origins = [DEFAULT_ORIGIN, LEGACY_PREVIEW_ORIGIN].filter((candidate) => body.includes(candidate));
  if (!origins.some((candidate) => candidate !== origin)) return new Response(body, response);
  const headers = new Headers(response.headers);
  headers.delete("Content-Length");
  headers.delete("Content-Encoding");
  headers.delete("ETag");
  return new Response(origins.reduce((result, candidate) => result.replaceAll(candidate, origin), body), {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

async function hmac(value, secret) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return base64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value))));
}

function safeEqual(left, right) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return mismatch === 0;
}

async function createChallenge(request, env) {
  if (!withinRateLimit(request)) return json({ message: apiMessage(request, "Demasiados intentos. Vuelve a probar en unos minutos.", "Too many attempts. Please try again in a few minutes.") }, 429, { "Retry-After": "900" });
  if (!env.FORM_SIGNING_SECRET) return json({ message: apiMessage(request, "Protección del formulario no configurada.", "Form protection is not configured.") }, 503);
  const issuedAt = Date.now();
  const nonce = crypto.randomUUID();
  const payload = `${issuedAt}.${nonce}`;
  const signature = await hmac(payload, env.FORM_SIGNING_SECRET);
  return json({
    token: `${payload}.${signature}`,
    issuedAt,
    minWaitMs: CHALLENGE_MIN_AGE_MS,
    expiresAt: issuedAt + CHALLENGE_MAX_AGE_MS
  });
}

async function validChallenge(token, env) {
  if (!env.FORM_SIGNING_SECRET || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [issuedAtRaw, nonce, signature] = parts;
  const issuedAt = Number(issuedAtRaw);
  const age = Date.now() - issuedAt;
  if (!Number.isFinite(issuedAt) || !/^[0-9a-f-]{36}$/i.test(nonce)) return false;
  if (age < CHALLENGE_MIN_AGE_MS || age > CHALLENGE_MAX_AGE_MS) return false;
  const expected = await hmac(`${issuedAtRaw}.${nonce}`, env.FORM_SIGNING_SECRET);
  if (!safeEqual(signature, expected)) return false;
  return { nonce, issuedAt };
}

function consumeChallenge(challenge, idempotencyKey) {
  if (!challenge) return false;
  const previous = usedChallenges.get(challenge.nonce);
  if (previous) return previous.idempotencyKey === idempotencyKey;
  usedChallenges.set(challenge.nonce, { consumedAt: Date.now(), idempotencyKey });
  return true;
}

function withinRateLimit(request) {
  const client = clean(request.headers.get("CF-Connecting-IP"), 80)
    || clean(request.headers.get("X-Waika-Client-IP"), 80)
    || "unknown";
  // A chat conversation must never consume the form's submission allowance.
  const key = new URL(request.url).pathname + "|" + client;
  const now = Date.now();
  if (now >= nextCleanup) {
    nextCleanup = now + 60_000;
    for (const [key, value] of rateLimits) {
      if (now - value.startedAt >= RATE_WINDOW_MS) rateLimits.delete(key);
    }
    for (const [key, value] of usedChallenges) {
      if (now - value.consumedAt >= CHALLENGE_MAX_AGE_MS) usedChallenges.delete(key);
    }
    for (const [id, receipt] of recentSubmissions) {
      if (now - receipt.at > 48 * 60 * 60 * 1000) recentSubmissions.delete(id);
    }
  }
  const current = rateLimits.get(key);
  if (!current || now - current.startedAt >= RATE_WINDOW_MS) {
    if (!current && rateLimits.size >= MAX_RATE_ENTRIES) return false;
    rateLimits.set(key, { startedAt: now, count: 1 });
    return true;
  }
  return ++current.count <= 30;
}

async function readJsonBody(request, maxBytes = MAX_BODY_BYTES) {
  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (declaredLength > maxBytes) throw new RangeError("Request body too large");
  if (!request.body) throw new SyntaxError("Request body is empty");

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new RangeError("Request body too large");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

function submissionReference(key) {
  return "WK-" + key.slice(0, 12).toUpperCase();
}

// Make can map the same four plain-text email fields for every service.
function briefingEmails(fields, reference) {
  const en = fields.Idioma === "en";
  const type = fields.Servicio || "web";
  const service = ROUTES[type].label;
  const quote = fields.Presupuesto;
  const brief = fields.Modalidad === "consulta";
  const answers = brief ? [["Consulta", fields.Consulta]] : type === "apps" ? [
    ["Usuarios", fields.Audiencia], ["Proceso actual", fields.Proceso],
    ["Funciones imprescindibles", fields.Imprescindible], ["Herramientas", fields.Herramientas]
  ] : type === "ai" ? [
    ["Usuarios", fields.Audiencia], ["Caso de uso", fields.Objetivo],
    ["Tarea", fields.Tarea], ["Herramientas", fields.Herramientas], ["Volumen", fields.Volumen]
  ] : type === "social" ? [
    ["Público", fields.Audiencia], ["Redes", fields.Redes], ["Perfiles", fields.Perfiles],
    ["Formatos y gestión", fields.Formatos], ["Frecuencia", fields.Frecuencia], ["Recursos", fields.Materiales]
  ] : [
    ["Público", fields.Audiencia], ["Objetivo", fields.Objetivo], ["Tipo de web", fields.Necesidades],
    ["Imprescindible", fields.Imprescindible], ["Secciones", fields.Secciones], ["Materiales", fields.Materiales],
    ["Referencias", fields.Referencias], ["Preferencias", fields.Notas_visuales]
  ];
  const summary = [
    ["Referencia", reference], ["Servicio", service], ["Entrada", fields.Entrada],
    ["Proyecto", fields.Proyecto], ["Referencia de diseño", fields.Ejemplo], ["Contacto", fields.name],
    ["Correo", fields.email], ["Negocio", brief ? "" : fields.Negocio], ...answers,
    ["Consulta adicional", brief ? "" : fields.Consulta],
    ["Resultado esperado", fields.Resultado_esperado], ["Fechas", fields.Timing],
    ["Presupuesto orientativo", quote && [
      quote.pages + (quote.pages === 1 ? " página" : " páginas"),
      quote.extras.join(", ") || "Sin extras", quote.amount + " " + quote.currency
    ].join(" · ")]
  ].filter(([, value]) => value).map(([label, value]) => label + "\n" + value).join("\n\n");
  const replies = {
    apps: ["Revisaremos cómo trabaja tu equipo y qué necesita hacer la aplicación para proponerte los próximos pasos.", "We’ll review your workflow and the features your app needs, then get back to you with next steps."],
    web: ["Revisaremos las páginas, las funciones y los materiales que nos has indicado para proponerte los próximos pasos.", "We’ll review the pages, features and materials you described and get back to you with next steps."],
    social: ["Revisaremos tus canales, los formatos y la frecuencia de publicación para proponerte un plan de contenidos.", "We’ll review your channels, formats and posting frequency to suggest a content plan."],
    ai: ["Revisaremos la tarea y las herramientas que utilizas. Si aún no tienes cita, puedes reservar 30 minutos por Google Meet con el mismo correo de tu solicitud.", "We’ll review your workflow and tools. If you haven’t booked yet, choose a 30-minute Google Meet call using the email from your request."]
  };
  return {
    Asunto_equipo: (brief ? "Consulta breve · " : "Nueva solicitud · ") + service + " · " + fields.Proyecto,
    Resumen_equipo: summary,
    Asunto_cliente: en ? "We received your request · Waika Studios" : "Recibimos tu solicitud · Waika Studios",
    Respuesta_cliente: [
      en ? "Thanks for getting in touch with Waika Studios." : "Gracias por contactar con Waika Studios.",
      quote && (en ? "Your estimate is " : "Tu estimación es de ") + quote.amount + " " + quote.currency +
        (en ? ". We’ll confirm the scope and final price in our proposal." : ". Confirmaremos el alcance y el precio final en la propuesta."),
      brief
        ? (en ? "We’ll review your question and reply to this email address." : "Revisaremos tu consulta y te responderemos a esta dirección de correo.") +
          (type === "ai" ? (en ? " You can also book a 30-minute Google Meet call." : " También puedes reservar 30 minutos por Google Meet.") : "")
        : fields.Necesidades === "Consulta inicial"
        ? (en ? "We’ll review your goals and help you define the scope of your website." : "Revisaremos tus objetivos y te ayudaremos a definir el alcance de tu web.")
        : replies[type][en ? 1 : 0],
      fields.Agenda,
      (en ? "Reference " : "Referencia ") + reference,
      en ? "You can reply to this email to add any details." : "Si quieres añadir algo, responde a este correo.",
      "Waika Studios"
    ].filter(Boolean).join("\n\n")
  };
}

function isMakeWebhook(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /^hook(?:\.[a-z0-9-]+)?\.make\.com$/i.test(url.hostname)
      && !url.port && !url.username && !url.password && !url.hash && url.pathname.length > 1;
  } catch { return false; }
}

async function sendBriefingToMake(env, fields, idempotencyKey) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    return await fetch(env.MAKE_ONBOARDING_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Waika-Idempotency-Key": idempotencyKey
      },
      body: JSON.stringify({
        ...fields,
        ...briefingEmails(fields, submissionReference(idempotencyKey)),
        submissionId: idempotencyKey,
        submittedAt: new Date().toISOString()
      }),
      redirect: "error",
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

function briefingCrmDestination(request, env) {
  if (!env.PILOT_INTAKE_TOKEN) return null;
  const site = new URL(request.url);
  if (!env.PILOT_INTAKE_TEST_URL) {
    return site.origin === PRODUCTION_ORIGIN && publicOrigin(env, request) === PRODUCTION_ORIGIN
      ? { url: CRM_INTAKE_URL, fixture: false }
      : null;
  }
  if (!isLoopbackHost(site.hostname) || configuredPublicOrigin(env) !== site.origin) return null;
  try {
    const crm = new URL(env.PILOT_INTAKE_TEST_URL);
    const make = new URL(env.MAKE_ONBOARDING_WEBHOOK_URL);
    const localHttp = (url) => url.protocol === "http:" && isLoopbackHost(url.hostname)
      && !url.username && !url.password;
    if (localHttp(crm) && localHttp(make) && crm.pathname === CRM_INTAKE_PATH && !crm.search && !crm.hash) {
      return { url: crm.href, fixture: true };
    }
  } catch {}
  return null;
}

async function sendBriefingToCrm(destination, token, fields, idempotencyKey) {
  const service = fields.Necesidades.split(",")
    .map((need) => BRIEFING_SERVICES.get(need.trim()))
    .find(Boolean);
  const response = await fetch(destination.url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Waika-Idempotency-Key": idempotencyKey
    },
    body: JSON.stringify({
      fixture: destination.fixture,
      consent: true,
      name: fields.name.replace(/[\r\n\t]+/g, " "),
      email: fields.email,
      project: fields.Proyecto.replace(/\t+/g, " "),
      service: ROUTES[fields.Servicio]?.crm || service || "website"
    }),
    redirect: "error",
    signal: AbortSignal.timeout(8_000)
  });
  if (response.status !== 200 && response.status !== 201) return { accepted: false, status: response.status };
  const result = await response.json();
  return { accepted: typeof result?.id === "string" && result.id.length > 0
    && result.duplicate === (response.status === 200), duplicate: result.duplicate, status: response.status };
}

async function handleBriefing(request, env) {
  if (!allowedPageRequest(request, env)) return json({ success: false, message: apiMessage(request, "Origen no permitido.", "Origin not allowed.") }, 403);
  if (!env.MAKE_ONBOARDING_WEBHOOK_URL) {
    return json({ success: false, message: apiMessage(request, "El servicio de recepción no está configurado.", "The briefing service is not configured.") }, 503);
  }
  const crm = briefingCrmDestination(request, env);
  if ((!crm && (env.PILOT_INTAKE_TEST_URL || new URL(request.url).origin === PRODUCTION_ORIGIN))
    || (!crm?.fixture && (isLoopbackHost(new URL(request.url).hostname) || !isMakeWebhook(env.MAKE_ONBOARDING_WEBHOOK_URL)))) {
    return json({ success: false, message: apiMessage(request, "El servicio de recepción no está configurado.", "The briefing service is not configured.") }, 503);
  }
  if (!isJsonRequest(request)) {
    return json({ success: false, message: apiMessage(request, "Tipo de contenido no permitido.", "Unsupported content type.") }, 415);
  }

  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof RangeError) return json({ success: false, message: apiMessage(request, "La solicitud es demasiado grande.", "The request is too large.") }, 413);
    return json({ success: false, message: apiMessage(request, "Solicitud no válida.", "Invalid request.") }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ success: false, message: apiMessage(request, "Solicitud no válida.", "Invalid request.") }, 400);

  if (!withinRateLimit(request)) {
    return json({ success: false, message: apiMessage(request, "Demasiados intentos. Inténtalo de nuevo más tarde.", "Too many attempts. Please try again later.") }, 429, { "Retry-After": "900" });
  }
  if (clean(body.website, 200)) return json({ success: true });
  const invalid = () => json({ success: false, message: apiMessage(request, "Revisa las respuestas de tu proyecto.", "Check your project details.") }, 400);
  if (body.Modalidad !== undefined && (body.Modalidad !== "consulta" || !body.Servicio)) return invalid();
  if (Object.entries(FIELD_LIMITS).some(([field, limit]) => body[field] != null &&
      (typeof body[field] !== "string" || body[field].length > limit))) return invalid();
  if (/[\r\n]/.test(body.email || "")) return invalid();

  const mode = clean(body.mode, 16) === "quick" ? "quick" : "full";
  const fields = {};
  for (const [key, maxLength] of Object.entries(FIELD_LIMITS)) fields[key] = clean(body[key], maxLength);
  fields.Origen = publicOrigin(env, request) + "/onboarding.html";
  if (INTAKE_SOURCES.has(body.Entrada)) fields.Entrada = INTAKE_SOURCES.get(body.Entrada);
  if (body.Ejemplo !== undefined) {
    if (body.Servicio !== "web" || typeof body.Ejemplo !== "string" || !/^[a-z0-9][a-z0-9-]{0,119}$/.test(body.Ejemplo)) return invalid();
    fields.Ejemplo = publicOrigin(env, request) + "/trabajos#proyecto-" + body.Ejemplo;
  }
  if (body.Presupuesto !== undefined) {
    const estimated = presupuestoWeb(body.Presupuesto);
    if (body.Servicio !== "web" || !estimated) return invalid();
    fields.Presupuesto = estimated;
    fields.Entrada = INTAKE_SOURCES.get("presupuesto");
  }
  fields.name = fields.name.replace(/[\r\n\t]+/g, " ");
  if (mode === "quick") {
    const summary = fields.Negocio || fields.Proyecto;
    const missingQuick = QUICK_REQUIRED_FIELDS.find((key) => !fields[key]) || !summary;
    if (missingQuick || !validEmail(fields.email) || fields.Consentimiento !== "Sí") {
      return json({ success: false, message: apiMessage(request, "Faltan datos obligatorios o el correo no es válido.", "Required information is missing or the email address is invalid.") }, 400);
    }
    fields.Idioma = body.Idioma === "en" ? "en" : "es";
    if (!fields.Proyecto) fields.Proyecto = summary.replace(/[\r\n]+/g, " ").slice(0, FIELD_LIMITS.Proyecto);
    if (!fields.Negocio) fields.Negocio = summary.slice(0, FIELD_LIMITS.Negocio);
    for (const [key, maxLength] of Object.entries(FIELD_LIMITS)) {
      if (!fields[key] && key !== "Origen" && key !== "Consentimiento") {
        fields[key] = QUICK_FALLBACK.slice(0, maxLength);
      }
    }
  } else {
    // Keep the original payload contract for forms already open during rollout.
    if (body.Servicio !== undefined) {
      const key = body.Servicio;
      if (typeof key !== "string" || !Object.hasOwn(ROUTES, key)) {
        return json({ success: false, message: apiMessage(request, "Elige un servicio.", "Choose a service.") }, 400);
      }
      const route = ROUTES[key];
      fields.Servicio = key;
      fields.Nombre_servicio = route.label;
      fields.Idioma = body.Idioma === "en" ? "en" : "es";
      if (key === "ai") fields.Agenda = "https://calendar.app.google/iwfnSFfiKWNZkeRf9";
      if (body.Modalidad === "consulta") {
        if (typeof body.Consulta !== "string" || body.Consulta.length > 1500) return invalid();
        const question = clean(body.Consulta, 1500);
        if (!question) return invalid();
        // Only the four visible inputs and consent belong in a short request.
        for (const name of Object.keys(FIELD_LIMITS)) {
          if (!["name", "email", "Proyecto", "Consentimiento", "Origen"].includes(name)) delete fields[name];
        }
        fields.Modalidad = "consulta";
        fields.Consulta = question;
        fields.Necesidades = "Consulta breve";
      } else {
        if (body.Consulta !== undefined) {
          if (typeof body.Consulta !== "string" || body.Consulta.length > 1500) return invalid();
          fields.Consulta = clean(body.Consulta, 1500);
        }
        for (const field of route.fields) {
          if (body[field] != null && (typeof body[field] !== "string" || body[field].length > 1500)) return invalid();
          fields[field] = clean(body[field], 1500);
        }
        if (key === "apps") {
          if (!fields.Proceso) return invalid();
          fields.Objetivo = "Aplicación a medida";
          fields.Necesidades = "herramienta";
          fields.Secciones = fields.Proceso;
          fields.Materiales = fields.Herramientas || "Sin indicar";
        } else if (key === "social") {
          fields.Necesidades = "contenido";
          fields.Secciones = fields.Redes;
          fields.Imprescindible = fields.Formatos;
          fields.Notas_visuales = fields.Frecuencia;
          fields.Referencias = fields.Perfiles;
        } else if (key === "ai") {
          fields.Necesidades = "ia";
          fields.Imprescindible = fields.Tarea;
          fields.Materiales = fields.Herramientas;
          fields.Secciones = fields.Objetivo;
          fields.Notas_visuales = fields.Volumen;
        }
        if (!fields.Necesidades || !fields.Resultado_esperado || (key === "social" && !fields.Frecuencia)) {
          return invalid();
        }
      }
    }
    const required = fields.Modalidad === "consulta" ? ["name", "email", "Proyecto", "Consulta"] : REQUIRED_FIELDS;
    const missing = required.find((key) => !fields[key]);
    if (missing || !validEmail(fields.email) || fields.Consentimiento !== "Sí") {
      return json({ success: false, message: apiMessage(request, "Faltan datos obligatorios o el correo no es válido.", "Required information is missing or the email address is invalid.") }, 400);
    }
    if (fields.Modalidad !== "consulta") {
      for (const [key, fallback] of Object.entries(OPTIONAL_FULL_FALLBACKS)) {
        if (!fields[key]) fields[key] = fallback;
      }
    }
  }

  fields.Proyecto = fields.Proyecto.replace(/[\r\n]+/g, " ");
  const suppliedId = typeof body.submissionId === "string" ? body.submissionId : "";
  const hasStableId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(suppliedId);
  if (crm && !hasStableId) {
    return json({ success: false, message: apiMessage(request, "No se pudo identificar la solicitud. Recarga la página.", "The submission could not be identified. Reload the page and try again.") }, 400);
  }
  const idempotencySource = hasStableId
    ? suppliedId
    : `${fields.email}|${fields.Proyecto}|${crypto.randomUUID()}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(idempotencySource));
  const idempotencyKey = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  const challenge = await validChallenge(body.formChallenge, env);
  if (!consumeChallenge(challenge, idempotencyKey)) {
    return json({ success: false, message: apiMessage(request, "La validación del formulario ha caducado. Recarga la página.", "Form validation has expired. Reload the page and try again.") }, 403);
  }
  const reference = submissionReference(idempotencyKey);
  // The key stays stable for the CRM, but an old receipt must never confirm
  // edited answers. Keep only a keyed digest, independent of the UI language.
  const fingerprint = await hmac(JSON.stringify({ ...fields, Idioma: undefined }), env.FORM_SIGNING_SECRET);
  const active = inFlightSubmissions.get(idempotencyKey);
  const previous = recentSubmissions.get(idempotencyKey);
  const conflict = () => ({
    success: false, status: 409, reference,
    message: apiMessage(request, "Esta referencia corresponde a otros datos. No se enviaron los cambios. Puedes indicárnoslos por correo con tu referencia.",
      "This reference belongs to different details. Your changes were not sent. You can email us the changes with your reference.")
  });
  if ((active && active.fingerprint !== fingerprint) || (previous && previous.fingerprint !== fingerprint)) {
    return json(conflict(), 409);
  }
  if (previous?.state === "accepted") {
    return json({ success: true, reference, crmAccepted: Boolean(crm), webhookAccepted: true, duplicate: true });
  }
  const pending = (retryable) => ({
    success: false, status: 202, crmAccepted: true, webhookAccepted: false, notificationPending: true, retryable,
    message: apiMessage(request, "Solicitud registrada. La confirmación por correo está pendiente.", "Request recorded. Email confirmation is pending.")
  });
  const unconfirmed = () => ({
    success: false, status: 502, crmAccepted: false, webhookAccepted: false,
    message: apiMessage(request, "No hemos podido confirmar el registro. Vuelve a intentarlo en unos minutos.", "We couldn't confirm receipt. Try again in a few minutes.")
  });
  if (previous?.state === "pending") return json({ ...pending(false), reference }, 202);
  const deliveryJob = active?.job || (async () => {
    if (crm) {
      let receipt;
      try {
        receipt = await sendBriefingToCrm(crm, env.PILOT_INTAKE_TOKEN, fields, idempotencyKey);
      } catch {
        console.error("CRM acknowledgement unavailable", { reference });
        return unconfirmed();
      }
      if (receipt.status === 409) return conflict();
      if (!receipt.accepted) {
        console.error("CRM rejected briefing", { reference, status: receipt.status });
        return unconfirmed();
      }
      // A restart or lost acknowledgement must not cause another pair of emails.
      if (receipt.duplicate && previous?.state !== "retryable") return pending(false);
    }
    try {
      const response = await sendBriefingToMake(env, fields, idempotencyKey);
      if (!response.ok) {
        console.error("Make rejected briefing", { reference, status: response.status });
        if (!crm) return unconfirmed();
        return pending(true);
      }
      return { success: true, status: 200, webhookAccepted: true, crmAccepted: Boolean(crm) };
    } catch {
      console.error("Make acknowledgement unavailable", { reference });
      return crm ? pending(false) : unconfirmed();
    }
  })();
  if (!active) inFlightSubmissions.set(idempotencyKey, { fingerprint, job: deliveryJob });
  try {
    const delivery = await deliveryJob;
    if (!active && (delivery.success || delivery.notificationPending)) {
      const state = delivery.success ? "accepted" : delivery.retryable ? "retryable" : "pending";
      recentSubmissions.set(idempotencyKey, { state, fingerprint, at: Date.now() });
    }
    return json({ ...delivery, reference }, delivery.status);
  } finally {
    if (!active) inFlightSubmissions.delete(idempotencyKey);
  }
}

function chatInstructions(preference) {
  const currency = preference === "EUR" ? "EUR" : "USD";
  const price = usd => (currency === "EUR" ? Math.round(usd * tarifaWeb.eur) : usd) + " " + currency;
  return [
    "Eres el asistente de Waika Studios. Responde con brevedad. Orienta al visitante sobre webs, aplicaciones, redes sociales e inteligencia artificial.",
    "Para estimaciones utiliza la moneda elegida por el visitante. Una landing de una página parte de " + price(tarifaWeb.base) +
      " e incluye dominio y alojamiento el primer año. Con panel para editar contenido, parte de " + price(tarifaWeb.base + tarifaWeb.extras.admin) +
      ". Cada página adicional suma " + price(tarifaWeb.adicional) + ". Remite al presupuestador para calcular las funciones extra.",
    "La gestión de redes sociales parte de " + price(250) + ". Las aplicaciones, las automatizaciones, las asesorías y los paquetes de contenido se cotizan según el caso. Impuestos y condiciones se confirman en la propuesta.",
    "La primera versión de la landing base se entrega en 24 a 48 horas laborables desde que se reciben el pago, las respuestas sobre el negocio y los materiales. Si se incumple ese plazo, se devuelve el 50 % del importe cubierto según la propuesta.",
    "Solo tras enviar una solicitud de IA se ofrece una videollamada de 30 minutos por Google Meet. El visitante debe confirmar su cita en Google Calendar.",
    "Cuando tenga sentido, invita a usar el botón de consulta que aparece debajo de la respuesta. Evita las URL, el lenguaje técnico y las promesas de resultados, tarifas o fechas de publicación sin confirmar.",
    "No pidas contraseñas, datos financieros ni datos sensibles. Nunca afirmes que has enviado un correo, reservado una cita o registrado una solicitud. Solo puedes orientar."
  ].join("\n");
}

async function handleChat(request, env) {
  if (!allowedPageRequest(request, env)) return json({ success: false, message: apiMessage(request, "Origen no permitido.", "Origin not allowed.") }, 403);
  if (!withinRateLimit(request)) return json({ success: false, message: apiMessage(request, "Has enviado varias consultas. Vuelve a intentarlo en unos minutos.", "You've sent several questions. Please try again in a few minutes.") }, 429, { "Retry-After": "900" });
  if (!env.ANTHROPIC_API_KEY) return json({ success: false, message: apiMessage(request, "El asistente no está disponible. Puedes pasar tu pregunta al formulario.", "The assistant is unavailable. You can take your question to the form.") }, 503);
  if (!isJsonRequest(request)) return json({ success: false, message: apiMessage(request, "Tipo de contenido no permitido.", "Unsupported content type.") }, 415);

  let body;
  try {
    body = await readJsonBody(request, 12 * 1024);
  } catch (error) {
    const large = error instanceof RangeError;
    return json({ success: false, message: large ? apiMessage(request, "La consulta es demasiado larga.", "The message is too long.") : apiMessage(request, "Solicitud no válida.", "Invalid request.") }, large ? 413 : 400);
  }
  const visitorMessages = Array.isArray(body?.messages)
    ? body.messages.filter((item) => item?.role === "user" && typeof item.content === "string").slice(-4).map((item) => clean(item.content, 1200)).filter(Boolean)
    : [];
  if (!visitorMessages.length) return json({ success: false, message: apiMessage(request, "Escribe una pregunta para continuar.", "Enter a question to continue.") }, 400);
  const messages = [{ role: "user", content: visitorMessages.join("\n\n") }];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      redirect: "error",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: clean(env.ANTHROPIC_MODEL, 100) || "claude-sonnet-5",
        max_tokens: 420,
        system: `${chatInstructions(body.currency)}\n${requestLocale(request) === "en" ? "Always reply in English, with a concise and friendly tone." : "Responde siempre en español, con un tono breve y amable."}`,
        messages
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      console.error("Anthropic chat failed", { status: response.status });
      return json({ success: false, message: apiMessage(request, "No pudimos responder ahora. Puedes continuar en el formulario.", "We couldn’t answer just now. You can continue in the form.") }, 502);
    }
    const data = await response.json();
    const answer = clean((data.content || []).filter((part) => part.type === "text").map((part) => part.text).join("\n"), 3000);
    return answer ? json({ success: true, answer }) : json({ success: false, message: apiMessage(request, "No llegó una respuesta. Prueba otra vez.", "No reply came through. Please try again.") }, 502);
  } catch (error) {
    console.error("Anthropic chat unavailable", { name: error?.name || "Error" });
    return json({ success: false, message: apiMessage(request, "El asistente no está disponible ahora. Déjanos tu pregunta en el briefing.", "The assistant is unavailable right now. Leave your question in the project brief.") }, 502);
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const configuredOrigin = configuredPublicOrigin(env);
    const canonicalOrigin = publicOrigin(env, request);
    if (configuredOrigin && url.origin !== configuredOrigin && url.origin !== DEFAULT_ORIGIN && url.origin !== LEGACY_PREVIEW_ORIGIN && !isLoopbackHost(url.hostname)) {
      return canonicalRedirect(url, configuredOrigin);
    }
    if (!configuredOrigin && PRODUCTION_HOSTS.has(url.hostname.toLowerCase()) && url.origin !== canonicalOrigin) {
      return canonicalRedirect(url, canonicalOrigin);
    }
    if (url.pathname === "/api/form-challenge") {
      if (request.method !== "GET") return methodNotAllowed(request, "GET");
      if (!allowedPageRequest(request, env)) return json({ success: false, message: apiMessage(request, "Origen no permitido.", "Origin not allowed.") }, 403);
      return createChallenge(request, env);
    }
    if (url.pathname === "/api/briefing") {
      if (request.method !== "POST") return methodNotAllowed(request, "POST");
      return handleBriefing(request, env);
    }
    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") return methodNotAllowed(request, "POST");
      return handleChat(request, env);
    }
    if (!["GET", "HEAD"].includes(request.method)) {
      return applySecurityHeaders(new Response(apiMessage(request, "Método no permitido.", "Method not allowed."), {
        status: 405,
        headers: { "Allow": "GET, HEAD", "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      }), url.pathname);
    }
    // Keystatic Cloud autentica al usuario. En producción no hay API de escritura local.
    if (url.pathname === "/keystatic" || url.pathname === "/keystatic/") {
      return applySecurityHeaders(new Response(null, {
        status: 302, headers: { Location: "/keystatic/branch/edicion", "Cache-Control": "private, no-store" }
      }), url.pathname, { noindex: true });
    }
    if (url.pathname.startsWith("/keystatic/")) {
      const script = url.pathname === "/keystatic/panel.js";
      const file = script ? url.pathname : "/keystatic/index.html";
      const asset = await env.ASSETS.fetch(new Request(new URL(file, url.origin), { method: request.method }));
      const editor = applySecurityHeaders(asset, file, { noindex: true });
      editor.headers.set("Referrer-Policy", "no-referrer");
      editor.headers.set("Content-Security-Policy", EDITOR_CSP);
      if (!script) editor.headers.set("Cache-Control", "private, no-store");
      return editor;
    }
    const normalizedPath = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
    const cleanRoute = CLEAN_ROUTES.get(normalizedPath);
    const assetRequest = cleanRoute
      ? new Request(new URL(cleanRoute, request.url), request)
      : request;
    let response = await env.ASSETS.fetch(assetRequest);
    if (response.status === 404 && request.method === "GET" && request.headers.get("Accept")?.includes("text/html") && url.pathname !== "/404.html") {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", request.url), request));
      if (notFound.ok) response = new Response(notFound.body, { status: 404, headers: notFound.headers });
    }
    response = await rewriteSeoOrigin(response, url.pathname, canonicalOrigin);
    const stagingHost = !configuredOrigin && url.origin === LEGACY_PREVIEW_ORIGIN;
    return applySecurityHeaders(response, url.pathname, { noindex: url.origin !== canonicalOrigin || stagingHost });
  }
};
