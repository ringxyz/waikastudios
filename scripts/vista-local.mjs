// Isolated preview of the built site. Never reuse a real token, webhook or CRM.
import { randomUUID, createHash } from 'node:crypto';
import worker from '../worker/index.js';

const port = Number(process.argv[2] || 39573);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Puerto local no válido');
const origin = 'http://127.0.0.1:' + port;
const intake = origin + '/api/intake/lead';
const hook = origin + '/make';
Object.assign(process.env, {
  PORT: String(port), WAIKA_BIND_ADDRESS: '127.0.0.1', PUBLIC_SITE_ORIGIN: origin,
  PILOT_INTAKE_TOKEN: randomUUID(), FORM_SIGNING_SECRET: randomUUID(),
  PILOT_INTAKE_TEST_URL: intake, MAKE_ONBOARDING_WEBHOOK_URL: hook,
  MAKE_ONBOARDING_WEBHOOK_UR: '', ANTHROPIC_API_KEY: '', TRUST_HOSTINGER_CDN: 'false'
});
const leads = new Map();
const notified = new Set();
const services = { web: 'website', apps: 'apps', social: 'social', ai: 'ai' };

// Accept the same fields as the production adapter. Store a digest, never the answers.
globalThis.fetch = async (target, options) => {
  const key = options.headers['X-Waika-Idempotency-Key'];
  if (options.method !== 'POST' || options.redirect !== 'error' || !/^[a-f0-9]{64}$/.test(key)) throw new Error('Petición de prueba no válida');
  const data = JSON.parse(options.body);
  if (target === intake) {
    if (!data.consent || !data.fixture || !data.project || !data.name || !data.email ||
        !Object.values(services).includes(data.service)) return Response.json({}, {status: 400});
    const digest = createHash('sha256').update(options.body).digest('hex');
    const previous = leads.get(key);
    if (previous && previous.digest !== digest) return Response.json({}, {status: 409});
    leads.set(key, { digest, service: data.service });
    return Response.json({ id: 'local-' + key.slice(0, 12), duplicate: Boolean(previous) }, { status: previous ? 200 : 201 });
  }
  if (target === hook) {
    const reference = 'WK-' + key.slice(0, 12).toUpperCase();
    if (!leads.has(key) || leads.get(key).service !== services[data.Servicio] || notified.has(key) ||
        !data.Asunto_equipo || !data.Asunto_cliente || !data.Resumen_equipo?.includes(reference) ||
        !data.Respuesta_cliente?.includes(reference) ||
        data.Respuesta_cliente.includes('calendar.app.google') !== (data.Servicio === 'ai')) {
      return Response.json({}, { status: 400 });
    }
    notified.add(key);
    console.log('Simulación local correcta', data.Servicio, data.Modalidad === 'consulta' ? 'breve' : 'detallada',
      data.Idioma, data.Entrada || 'Directa', data.Ejemplo ? 'con referencia de diseño' : '',
      data.Presupuesto?.amount || '', data.Presupuesto?.currency || '', reference);
    return new Response('Aceptado solo en memoria', { status: 202 });
  }
  throw new Error('La vista local impide enviar solicitudes a servicios externos');
};
// The preview notice exists only on this loopback server, never in the published files.
const respond = worker.fetch.bind(worker);
worker.fetch = async (request, env) => {
  const response = await respond(request, env);
  if (request.method !== 'GET' || !response.ok || !response.headers.get('Content-Type')?.startsWith('text/html') ||
      !/^\/onboarding(?:\.html)?\/*$/.test(new URL(request.url).pathname)) return response;
  const headers = new Headers(response.headers);
  headers.delete('Content-Length');
  const note = '<p class="briefing-save" data-es="Prueba local. No se envían correos ni se crean oportunidades reales." data-en="Local preview. No emails are sent and no real leads are created.">Prueba local. No se envían correos ni se crean oportunidades reales.</p>';
  const live = '<p data-es="El calendario de Google es real." data-en="The Google calendar is live.">El calendario de Google es real.</p>';
  const html = (await response.text()).replace('<p id="follow-up"', note + '<p id="follow-up"')
    .replace('<button type="button" class="button-primary" id="show-agenda"', live + '<button type="button" class="button-primary" id="show-agenda"');
  return new Response(html, { status: response.status, headers });
};
console.log('Vista local en ' + origin + '. Los envíos se simulan sin CRM, correo, Make ni chat externo.');
await import('../server.js');
