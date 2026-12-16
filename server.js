import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";
import worker from "./worker/index.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicRoot = join(root, "dist");
const port = Number(process.env.PORT || 3000);
const cleanRoutes = new Map([
  ["/planes", "planes.html"],
  ["/trabajos", "trabajos.html"],
  ["/aplicaciones", "aplicaciones.html"],
  ["/preguntas", "preguntas.html"],
  ["/privacidad", "privacidad.html"],
  ["/cookies", "cookies.html"],
  ["/terminos", "terminos.html"]
]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon"
};

function cachePolicyFor(path) {
  const extension = extname(path).toLowerCase();
  if (extension === ".html" || extension === ".xml" || extension === ".txt") {
    return "no-cache, max-age=0, must-revalidate";
  }
  if ([".css", ".js"].includes(extension)) {
    return "public, max-age=86400, stale-while-revalidate=604800";
  }
  if ([".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg", ".ico", ".woff", ".woff2"].includes(extension)) {
    return "public, max-age=604800, stale-while-revalidate=2592000";
  }
  return "public, max-age=3600";
}

function assetPath(urlPath) {
  let pathname;
  try { pathname = decodeURIComponent(urlPath.split("?")[0]); }
  catch { return null; }
  if (/[\u0000-\u001f\\:]/.test(pathname) || pathname.split("/").some(part => part === ".." ||
      (part.startsWith(".") && part !== ".well-known"))) return null;
  if (pathname.endsWith("/") && pathname !== "/") pathname = pathname.slice(0, -1);
  const relative = pathname === "/" ? "index.html" : cleanRoutes.get(pathname) || pathname.replace(/^\/+/, "");
  const candidate = normalize(join(publicRoot, relative));
  if (!candidate.startsWith(publicRoot + sep) || !Object.hasOwn(contentTypes, extname(candidate).toLowerCase())) return null;
  return candidate;
}

async function assetResponse(request) {
  const path = assetPath(new URL(request.url).pathname);
  if (!path) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(path);
    const headers = {
      "Content-Type": contentTypes[extname(path).toLowerCase()] || "application/octet-stream",
      "Content-Length": String(body.byteLength),
      "Cache-Control": cachePolicyFor(path)
    };
    if (request.method === "HEAD") return new Response(null, { status: 200, headers });
    return new Response(body, { status: 200, headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

function envForHostinger() {
  // The existing Hostinger key is missing the final L. Prefer the standard name.
  const savedMakeUrl = process.env.MAKE_ONBOARDING_WEBHOOK_UR?.trim() || "";
  return {
    FORM_SIGNING_SECRET: process.env.FORM_SIGNING_SECRET,
    MAKE_ONBOARDING_WEBHOOK_URL: process.env.MAKE_ONBOARDING_WEBHOOK_URL ||
      (/^https:\/\/hook(?:\.[a-z0-9-]+)?\.make\.com\/[^/]/i.test(savedMakeUrl) ? savedMakeUrl : undefined),
    PILOT_INTAKE_TOKEN: process.env.PILOT_INTAKE_TOKEN,
    PILOT_INTAKE_TEST_URL: process.env.PILOT_INTAKE_TEST_URL,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL,
    TRUST_HOSTINGER_CDN: process.env.TRUST_HOSTINGER_CDN,
    PUBLIC_SITE_ORIGIN: process.env.PUBLIC_SITE_ORIGIN,
    ASSETS: { fetch: assetResponse }
  };
}

function isValidHostHeader(host) {
  if (typeof host !== "string" || !host || host.length > 255 || /[\u0000-\u0020\u007f\\/?#@]/.test(host)) {
    return false;
  }
  if (host.startsWith("[")) {
    const match = /^\[([0-9a-fA-F:]+)\](?::([1-9]\d{0,4}))?$/.exec(host);
    if (!match || isIP(match[1]) !== 6) return false;
    return match[2] === undefined || Number(match[2]) <= 65535;
  }
  const match = /^([a-zA-Z0-9.-]+)(?::([1-9]\d{0,4}))?$/.exec(host);
  if (!match) return false;
  const hostname = match[1];
  if (hostname.startsWith(".") || hostname.endsWith(".") || hostname.includes("..")) return false;
  if (match[2] !== undefined && Number(match[2]) > 65535) return false;
  return isIP(hostname) === 4 || hostname.split(".").every((label) => /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label));
}

function nodeRequest(request) {
  let protocol = "http";
  if (process.env.TRUST_HOSTINGER_CDN === "true") {
    const forwardedProto = String(request.headers["x-forwarded-proto"] || "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean)
      .at(-1);
    if (forwardedProto === "https" || forwardedProto === "http") protocol = forwardedProto;
  }
  const host = request.headers.host === undefined ? "localhost:" + port : request.headers.host;
  if (!request.url?.startsWith("/") || !isValidHostHeader(host)) return null;
  let url;
  try { url = new URL(protocol + "://" + host + request.url); }
  catch { return null; }
  if (url.username || url.password) return null;
  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (Array.isArray(value)) headers.set(key, value.join(", "));
    else if (value) headers.set(key, value);
  }
  headers.delete("CF-Connecting-IP");
  let clientIp = request.socket.remoteAddress || "unknown";
  if (process.env.TRUST_HOSTINGER_CDN === "true") {
    const forwarded = String(request.headers["x-forwarded-for"] || "").split(",").map((value) => value.trim()).filter(Boolean);
    const hostingerAppendedIp = forwarded.at(-1);
    if (hostingerAppendedIp && isIP(hostingerAppendedIp)) clientIp = hostingerAppendedIp;
  }
  headers.set("X-Waika-Client-IP", isIP(clientIp) ? clientIp : "unknown");
  const hasBody = !["GET", "HEAD"].includes(request.method);
  return new Request(url, { method: request.method, headers, body: hasBody ? request : undefined, duplex: hasBody ? "half" : undefined });
}

// Only compress cacheable public files. Keep private responses out of the cache.
const brotliAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);
const encoded = new Map();
let encodedBytes = 0;
const encodedLimit = 4 * 1024 * 1024;
function negotiatedEncoding(header) {
  const weights = new Map();
  for (const token of (header || "").toLowerCase().split(",")) {
    const [encoding, param] = token.trim().split(/\s*;\s*/);
    if (!["br", "gzip", "*", "identity"].includes(encoding)) continue;
    const weight = param === undefined ? 1 : /^q=([01](?:\.\d{0,3})?)$/.test(param) ? Number(param.slice(2)) : 0;
    weights.set(encoding, weight <= 1 ? weight : 0);
  }
  const br = weights.get("br") ?? weights.get("*") ?? 0;
  const gz = weights.get("gzip") ?? weights.get("*") ?? 0;
  if (!Math.max(br, gz) || (weights.get("identity") || 0) > Math.max(br, gz)) return null;
  return br >= gz ? "br" : "gzip";
}

async function encodeFile(buffer, tag, method) {
  const key = tag + method;
  if (encoded.has(key)) return encoded.get(key);
  const result = await (method === "br"
    ? brotliAsync(buffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
    : gzipAsync(buffer, { level: 5 }));
  if (result.length > encodedLimit || encoded.has(key)) return result;
  while (encodedBytes + result.length > encodedLimit) {
    const oldest = encoded.keys().next().value;
    encodedBytes -= encoded.get(oldest).length;
    encoded.delete(oldest);
  }
  encoded.set(key, result);
  encodedBytes += result.length;
  return result;
}

async function sendResponse(response, reply) {
  reply.statusCode = response.status;
  response.headers.forEach((value, key) => reply.setHeader(key, value));
  const cacheable = response.status === 200 && ["GET","HEAD"].includes(reply.req.method) &&
    !/no-store|private/i.test(response.headers.get("Cache-Control") || "");
  const compressible = cacheable && !response.headers.has("Content-Encoding") &&
    /^(text\/|application\/(?:json|xml)|image\/svg\+xml)/i.test(response.headers.get("Content-Type") || "");
  const method = compressible && negotiatedEncoding(reply.req.headers["accept-encoding"]);
  if (compressible) reply.appendHeader("Vary", "Accept-Encoding");
  if (!response.body || reply.req.method === "HEAD") {
    if (method) reply.removeHeader("Content-Length");
    return reply.end();
  }
  let buffer = Buffer.from(await response.arrayBuffer());
  if (cacheable) {
    // Hash the final representation, including canonical URLs after rewriting.
    const tag = '"' + createHash("sha256").update(buffer).digest("base64url").slice(0, 24) + '"';
    reply.setHeader("ETag", "W/" + tag);
    const validators = reply.req.headers["if-none-match"]?.split(",") || [];
    if (validators.some(value => [tag, "*"].includes(value.trim().replace(/^W\//, "")))) {
      reply.statusCode = 304;
      reply.removeHeader("Content-Length");
      return reply.end();
    }
    if (method && buffer.length >= 1024) {
      buffer = await encodeFile(buffer, tag, method);
      reply.setHeader("Content-Encoding", method);
      reply.setHeader("Content-Length", String(buffer.length));
    }
  }
  reply.end(buffer);
}

const server = createServer({ headersTimeout: 15_000, requestTimeout: 45_000 }, async (request, reply) => {
  try {
    const incoming = nodeRequest(request);
    if (!incoming) {
      reply.writeHead(400, { "Content-Type": "text/plain", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
      return reply.end("Bad request");
    }
    const response = await worker.fetch(incoming, envForHostinger());
    await sendResponse(response, reply);
  } catch (error) {
    console.error("Request failed", { name: error?.name || "Error" });
    if (reply.headersSent) return reply.end();
    const headers = {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Resource-Policy": "same-origin"
    };
    if (/^https:\/\//i.test(process.env.PUBLIC_SITE_ORIGIN || "")) {
      headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
    }
    reply.writeHead(500, headers);
    reply.end("Internal server error");
  }
});

server.listen(port, process.env.WAIKA_BIND_ADDRESS || "0.0.0.0", () => {
  console.log("Waika Studios listening on port " + server.address().port);
});
