// Cloudflare Worker entrypoint for the Waika Studios site and onboarding form.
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
  social: { crm: "social", label: "Redes sociales", fields: ["Redes", "Perfiles", "Frecuencia", "Formatos"] },
  ai: { crm: "ai", label: "Inteligencia artificial", fields: ["Tarea", "Herramientas", "Volumen"] }
};

const MAX_BODY_BYTES = 64 * 1024;
const CHALLENGE_MIN_AGE_MS = 2_500;
const CHALLENGE_MAX_AGE_MS = 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const rateLimits = new Map();
const usedChallenges = new Map();
const inFlightSubmissions = new Map();
const completedSubmissions = new Map();
const rejectedNotifications = new Map();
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
  const agenda = pathname === "/onboarding.html" || pathname === "/onboarding";
  secured.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY + (agenda ? "; frame-src https://calendar.google.com" : ""));
  secured.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  secured.headers.set("X-Content-Type-Options", "nosniff");
  secured.headers.set("X-Frame-Options", "DENY");
  secured.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  secured.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  secured.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  secured.headers.delete("Server");
  if (!pathname.startsWith("/api/")) {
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
  if (pathname === "/onboarding.html" || pathname === "/onboarding") {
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
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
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
  const body = await response.clone().text();
  const origins = [DEFAULT_ORIGIN, LEGACY_PREVIEW_ORIGIN].filter((candidate) => body.includes(candidate));
  if (!origins.some((candidate) => candidate !== origin)) return response;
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
  const now = Date.now();
  const current = rateLimits.get(client);
  if (!current || now - current.startedAt >= RATE_WINDOW_MS) {
    rateLimits.set(client, { startedAt: now, count: 1 });
    return true;
  }
  current.count += 1;
  if (rateLimits.size > 1000 || usedChallenges.size > 2000) {
    for (const [key, value] of rateLimits) {
      if (now - value.startedAt >= RATE_WINDOW_MS) rateLimits.delete(key);
    }
    for (const [key, value] of usedChallenges) {
      if (now - value.consumedAt >= CHALLENGE_MAX_AGE_MS) usedChallenges.delete(key);
    }
  }
  return current.count <= 30;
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
  const answers = type === "ai" ? [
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
    ["Referencia", reference], ["Servicio", service], ["Proyecto", fields.Proyecto], ["Contacto", fields.name],
    ["Correo", fields.email], ["Negocio", fields.Negocio], ...answers,
    ["Resultado esperado", fields.Resultado_esperado], ["Fechas", fields.Timing]
  ].filter(([, value]) => value).map(([label, value]) => label + "\n" + value).join("\n\n");
  const replies = {
    web: ["Revisaremos las páginas, las funciones y los materiales que nos has indicado para proponerte los próximos pasos.", "We’ll review the pages, features and materials you described and get back to you with next steps."],
    social: ["Revisaremos tus canales, los formatos y la frecuencia de publicación para proponerte un plan de contenidos.", "We’ll review your channels, formats and posting frequency to suggest a content plan."],
    ai: ["Revisaremos la tarea y las herramientas que utilizas. Si aún no tienes cita, puedes reservar 30 minutos por Google Meet con el mismo correo de tu solicitud.", "We’ll review your workflow and tools. If you haven’t booked yet, choose a 30-minute Google Meet call using the email from your request."]
  };
  return {
    Asunto_equipo: "Nueva solicitud · " + service + " · " + fields.Proyecto,
    Resumen_equipo: summary,
    Asunto_cliente: en ? "We received your request · Waika Studios" : "Recibimos tu solicitud · Waika Studios",
    Respuesta_cliente: [
      en ? "Thanks for getting in touch with Waika Studios." : "Gracias por contactar con Waika Studios.",
      fields.Necesidades === "Consulta inicial"
        ? (en ? "We’ll review your goals and help you define the scope of your website." : "Revisaremos tus objetivos y te ayudaremos a definir el alcance de tu web.")
        : replies[type][en ? 1 : 0],
      fields.Agenda,
      (en ? "Reference " : "Referencia ") + reference,
      en ? "You can reply to this email to add any details." : "Si quieres añadir algo, responde a este correo.",
      "Waika Studios"
    ].filter(Boolean).join("\n\n")
  };
}

async function sendBriefingToMake(env, fields, idempotencyKey, fixture) {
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
      redirect: fixture ? "error" : "follow",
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
  if (!crm && (env.PILOT_INTAKE_TEST_URL || new URL(request.url).origin === PRODUCTION_ORIGIN)) {
    return json({ success: false, message: apiMessage(request, "El servicio de recepción no está configurado.", "The briefing service is not configured.") }, 503);
  }
  if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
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

  if (clean(body.website, 200)) return json({ success: true });
  if (!withinRateLimit(request)) {
    return json({ success: false, message: apiMessage(request, "Demasiados intentos. Inténtalo de nuevo más tarde.", "Too many attempts. Please try again later.") }, 429, { "Retry-After": "900" });
  }
  const challenge = await validChallenge(body.formChallenge, env);

  const fields = {};
  for (const [key, maxLength] of Object.entries(FIELD_LIMITS)) fields[key] = clean(body[key], maxLength);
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
    for (const field of route.fields) fields[field] = clean(body[field], 1500);
    if (key === "social") {
      fields.Necesidades = "contenido";
      fields.Secciones = fields.Redes;
      fields.Imprescindible = fields.Formatos;
      fields.Notas_visuales = fields.Frecuencia;
      fields.Referencias = fields.Perfiles;
    }
    if (key === "ai") {
      fields.Necesidades = "ia";
      fields.Imprescindible = fields.Tarea;
      fields.Materiales = fields.Herramientas;
      fields.Secciones = fields.Objetivo;
      fields.Notas_visuales = fields.Volumen;
      fields.Agenda = "https://calendar.app.google/iwfnSFfiKWNZkeRf9";
    }
    if (!fields.Necesidades || !fields.Resultado_esperado || (key === "social" && !fields.Frecuencia)) {
      return json({ success:false, message:apiMessage(request, "Revisa las respuestas de tu proyecto.", "Check your project details.") }, 400);
    }
  }
  const missing = REQUIRED_FIELDS.find((key) => !fields[key]);
  if (missing || !validEmail(fields.email) || fields.Consentimiento !== "Sí") {
    return json({ success: false, message: apiMessage(request, "Faltan datos obligatorios o el correo no es válido.", "Required information is missing or the email address is invalid.") }, 400);
  }

  fields.Proyecto = fields.Proyecto.replace(/[\r\n]+/g, " ");
  const suppliedId = clean(body.submissionId, 80);
  const hasStableId = /^[0-9a-f-]{36}$/i.test(suppliedId);
  if (crm && !hasStableId) {
    return json({ success: false, message: apiMessage(request, "No se pudo identificar la solicitud. Recarga la página.", "The submission could not be identified. Reload the page and try again.") }, 400);
  }
  const idempotencySource = hasStableId
    ? suppliedId
    : `${fields.email}|${fields.Proyecto}|${crypto.randomUUID()}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(idempotencySource));
  const idempotencyKey = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  if (!consumeChallenge(challenge, idempotencyKey)) {
    return json({ success: false, message: apiMessage(request, "La validación del formulario ha caducado. Recarga la página.", "Form validation has expired. Reload the page and try again.") }, 403);
  }
  const reference = submissionReference(idempotencyKey);
  const now = Date.now();
  for (const entries of [completedSubmissions, rejectedNotifications]) {
    for (const [key, time] of entries) if (now - time > 48 * 60 * 60 * 1000) entries.delete(key);
  }
  if (completedSubmissions.has(idempotencyKey)) {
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
  const deliveryJob = inFlightSubmissions.get(idempotencyKey) || (async () => {
    if (crm) {
      let receipt;
      try {
        receipt = await sendBriefingToCrm(crm, env.PILOT_INTAKE_TOKEN, fields, idempotencyKey);
      } catch {
        console.error("CRM acknowledgement unavailable", { reference });
        return unconfirmed();
      }
      if (!receipt.accepted) {
        console.error("CRM rejected briefing", { reference, status: receipt.status });
        return unconfirmed();
      }
      // A restart or lost acknowledgement must not cause another pair of emails.
      if (receipt.duplicate && !rejectedNotifications.has(idempotencyKey)) return pending(false);
    }
    rejectedNotifications.delete(idempotencyKey);
    try {
      const response = await sendBriefingToMake(env, fields, idempotencyKey, crm?.fixture);
      if (!response.ok) {
        console.error("Make rejected briefing", { reference, status: response.status });
        if (!crm) return unconfirmed();
        rejectedNotifications.set(idempotencyKey, Date.now());
        return pending(true);
      }
      completedSubmissions.set(idempotencyKey, Date.now());
      return { success: true, status: 200, webhookAccepted: true, crmAccepted: Boolean(crm) };
    } catch {
      console.error("Make acknowledgement unavailable", { reference });
      return crm ? pending(false) : unconfirmed();
    }
  })();
  inFlightSubmissions.set(idempotencyKey, deliveryJob);
  try {
    const delivery = await deliveryJob;
    return json({ ...delivery, reference }, delivery.status);
  } finally {
    inFlightSubmissions.delete(idempotencyKey);
  }
}

const CHAT_SYSTEM = `Eres el asistente web de Waika Studios. Responde en el idioma indicado por el visitante, de forma breve, amable y concreta. Solo puedes afirmar estos datos: Waika diseña webs, contenido, herramientas digitales, aplicaciones, IA y automatizaciones; una landing interactiva sin administrador cuesta $250; una versión con administrador para editar el contenido acordado cuesta $350; la gestión de redes sociales empieza en $250; asesorías y paquetes de contenido aún no tienen tarifa publicada; apps y software a medida se cotizan después de estudiar el caso. Los impuestos aplicables y condiciones se confirman en la propuesta. Para landings, la primera versión se entrega en 24-48 horas laborables cuando el pago, briefing y materiales necesarios están completos; si se incumple ese plazo, se devuelve el 50% según esas condiciones. No prometas fecha de publicación, resultado comercial, precios adicionales o condiciones no listadas. Para conocer alcance y propuesta invita a completar /onboarding.html; menciona la ruta como referencia interna para activar el botón de briefing, no la muestres como texto Markdown. No pidas contraseñas, datos financieros ni información personal sensible. No eres soporte técnico de productos de terceros.`;

async function handleChat(request, env) {
  if (!allowedPageRequest(request, env)) return json({ success: false, message: apiMessage(request, "Origen no permitido.", "Origin not allowed.") }, 403);
  if (!withinRateLimit(request)) return json({ success: false, message: apiMessage(request, "Has enviado varias consultas. Vuelve a intentarlo en unos minutos.", "You've sent several questions. Please try again in a few minutes.") }, 429, { "Retry-After": "900" });
  if (!env.ANTHROPIC_API_KEY) return json({ success: false, message: apiMessage(request, "El asistente está terminando de configurarse. Puedes dejar tu pregunta en el briefing.", "The assistant is still being configured. You can leave your question in the project brief.") }, 503);
  if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) return json({ success: false, message: apiMessage(request, "Tipo de contenido no permitido.", "Unsupported content type.") }, 415);

  let body;
  try {
    body = await readJsonBody(request, 12 * 1024);
  } catch (error) {
    const large = error instanceof RangeError;
    return json({ success: false, message: large ? apiMessage(request, "La consulta es demasiado larga.", "The message is too long.") : apiMessage(request, "Solicitud no válida.", "Invalid request.") }, large ? 413 : 400);
  }
  const visitorMessages = Array.isArray(body?.messages)
    ? body.messages.filter((item) => item?.role === "user").slice(-4).map((item) => clean(item.content, 1200)).filter(Boolean)
    : [];
  if (!visitorMessages.length) return json({ success: false, message: apiMessage(request, "Escribe una pregunta para continuar.", "Enter a question to continue.") }, 400);
  const messages = [{ role: "user", content: visitorMessages.join("\n\n") }];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: clean(env.ANTHROPIC_MODEL, 100) || "claude-sonnet-5",
        max_tokens: 420,
        system: `${CHAT_SYSTEM}\n${requestLocale(request) === "en" ? "Always reply in English, with a concise and friendly tone." : "Responde siempre en español, con un tono breve y amable."}`,
        messages
      }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!response.ok) {
      console.error("Anthropic chat failed", { status: response.status });
      return json({ success: false, message: apiMessage(request, "No pudimos responder ahora. Inténtalo de nuevo o continúa por el briefing.", "We couldn't reply just now. Try again or continue with the project brief.") }, 502);
    }
    const data = await response.json();
    const answer = clean((data.content || []).filter((part) => part.type === "text").map((part) => part.text).join("\n"), 3000);
    return answer ? json({ success: true, answer }) : json({ success: false, message: apiMessage(request, "No llegó una respuesta. Prueba otra vez.", "No reply came through. Please try again.") }, 502);
  } catch (error) {
    clearTimeout(timer);
    console.error("Anthropic chat unavailable", { name: error?.name || "Error" });
    return json({ success: false, message: apiMessage(request, "El asistente no está disponible ahora. Déjanos tu pregunta en el briefing.", "The assistant is unavailable right now. Leave your question in the project brief.") }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const configuredOrigin = configuredPublicOrigin(env);
    const canonicalOrigin = publicOrigin(env, request);
    if (configuredOrigin && url.origin !== configuredOrigin && url.origin !== DEFAULT_ORIGIN && url.origin !== LEGACY_PREVIEW_ORIGIN && !isLoopbackHost(url.hostname)) {
      const destination = new URL(`${url.pathname}${url.search}`, configuredOrigin);
      return applySecurityHeaders(new Response(null, {
        status: 308,
        headers: { Location: destination.href, "Cache-Control": "no-store" }
      }), url.pathname);
    }
    if (!configuredOrigin && PRODUCTION_HOSTS.has(url.hostname.toLowerCase()) && url.origin !== canonicalOrigin) {
      const destination = new URL(`${url.pathname}${url.search}`, canonicalOrigin);
      return applySecurityHeaders(new Response(null, {
        status: 308,
        headers: { Location: destination.href, "Cache-Control": "no-store" }
      }), url.pathname);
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
        status: 302, headers: { Location: "/keystatic/branch/edicion" }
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
