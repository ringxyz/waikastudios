import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { parse } from 'parse5';

const htmlSource = await readFile('dist/onboarding.html', 'utf8');
const scriptSource = await readFile('dist/onboarding.js', 'utf8');

class FakeClassList {
  constructor(el) { this.el = el; }
  _set() {
    return new Set((this.el.getAttribute('class') || '').split(/\s+/).filter(Boolean));
  }
  _write(set) {
    if (set.size) this.el.setAttribute('class', [...set].join(' '));
    else this.el.removeAttribute('class');
  }
  contains(name) { return this._set().has(name); }
  add(...names) { const s = this._set(); names.forEach(n => s.add(n)); this._write(s); }
  remove(...names) { const s = this._set(); names.forEach(n => s.delete(n)); this._write(s); }
  toggle(name, force) {
    const s = this._set();
    const shouldAdd = force === undefined ? !s.has(name) : Boolean(force);
    if (shouldAdd) s.add(name);
    else s.delete(name);
    this._write(s);
    return shouldAdd;
  }
}

class FakeElement {
  constructor(tagName, attrs = [], parent = null) {
    this.tagName = tagName.toUpperCase();
    this.attrs = new Map(attrs.map(a => [a.name, a.value]));
    this.children = [];
    this.childNodes = [];
    this.parentNode = parent;
    this.listeners = new Map();
    this.style = {};
    this.inert = false;
    this.open = false;
    this.returnValue = '';
    this.value = this.attrs.get('value') || (this.type === 'checkbox' ? 'on' : '');
    this.checked = this.attrs.has('checked');
    this.classList = new FakeClassList(this);
    this.dataset = new Proxy({}, {
      get: (_, prop) => {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        return this.attrs.get(key);
      },
      set: (_, prop, val) => {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        this.attrs.set(key, String(val));
        return true;
      },
      deleteProperty: (_, prop) => {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        this.attrs.delete(key);
        return true;
      },
    });
  }
  get id() { return this.attrs.get('id') || ''; }
  set id(v) { this.attrs.set('id', String(v)); }
  get name() { return this.attrs.get('name') || ''; }
  get type() { return (this.attrs.get('type') || (this.tagName === 'BUTTON' ? 'submit' : 'text')).toLowerCase(); }
  get className() { return this.attrs.get('class') || ''; }
  set className(v) { this.attrs.set('class', String(v)); }
  get hidden() { return this.attrs.has('hidden'); }
  set hidden(v) { if (v) this.attrs.set('hidden', ''); else this.attrs.delete('hidden'); }
  get disabled() { return this.attrs.has('disabled'); }
  set disabled(v) { if (v) this.attrs.set('disabled', ''); else this.attrs.delete('disabled'); }
  get required() { return this.attrs.has('required'); }
  set required(v) { if (v) this.attrs.set('required', ''); else this.attrs.delete('required'); }
  get href() { return this.attrs.get('href') || ''; }
  set href(v) { this.attrs.set('href', String(v)); }
  get placeholder() { return this.attrs.get('placeholder') || ''; }
  set placeholder(v) { this.attrs.set('placeholder', String(v)); }
  get firstElementChild() { return this.children[0] || null; }
  get textContent() {
    return this.childNodes.map(n => (typeof n === 'string' ? n : n.textContent)).join('');
  }
  set textContent(v) {
    this.childNodes = v === '' ? [] : [String(v)];
    this.children = [];
  }
  getAttribute(name) { return this.attrs.has(name) ? this.attrs.get(name) : null; }
  setAttribute(name, value) { this.attrs.set(name, String(value)); }
  removeAttribute(name) { this.attrs.delete(name); }
  hasAttribute(name) { return this.attrs.has(name); }
  append(...nodes) {
    for (const node of nodes) {
      if (node instanceof FakeElement) {
        node.remove();
        node.parentNode = this;
        this.children.push(node);
      }
      this.childNodes.push(node);
    }
  }
  replaceChildren(...nodes) {
    this.children = [];
    this.childNodes = [];
    this.append(...nodes);
  }
  before(...nodes) {
    if (!this.parentNode) return;
    const idx = this.parentNode.children.indexOf(this);
    const cnIdx = this.parentNode.childNodes.indexOf(this);
    for (const node of nodes) {
      if (node instanceof FakeElement) {
        node.remove();
        node.parentNode = this.parentNode;
        this.parentNode.children.splice(idx, 0, node);
      }
      this.parentNode.childNodes.splice(cnIdx, 0, node);
    }
  }
  after(...nodes) {
    if (!this.parentNode) return;
    const idx = this.parentNode.children.indexOf(this);
    const cnIdx = this.parentNode.childNodes.indexOf(this);
    for (const node of nodes) {
      if (node instanceof FakeElement) {
        node.remove();
        node.parentNode = this.parentNode;
        this.parentNode.children.splice(idx + 1, 0, node);
      }
      this.parentNode.childNodes.splice(cnIdx + 1, 0, node);
    }
  }
  remove() {
    if (!this.parentNode) return;
    this.parentNode.children = this.parentNode.children.filter(c => c !== this);
    this.parentNode.childNodes = this.parentNode.childNodes.filter(c => c !== this);
    this.parentNode = null;
  }
  addEventListener(type, fn, opts) {
    const list = this.listeners.get(type) || [];
    list.push({ fn, once: Boolean(opts?.once) });
    this.listeners.set(type, list);
  }
  dispatchEvent(event) {
    const list = [...(this.listeners.get(event.type) || [])];
    for (const entry of list) {
      if (entry.once) {
        this.listeners.set(event.type, (this.listeners.get(event.type) || []).filter(item => item !== entry));
      }
      entry.fn.call(this, event);
    }
  }
  click() {
    if (this.disabled) return;
    this.dispatchEvent({ type: 'click', target: this, preventDefault() {} });
  }
  focus() {}
  scrollIntoView() {}
  checkValidity() {
    if (this.type === 'checkbox') return !this.required || this.checked;
    if (this.required && !this.value.trim()) return false;
    return true;
  }
  matches(selector) {
    return selector.split(',').some(part => matchSingle(this, part.trim()));
  }
  closest(selector) {
    let cur = this;
    while (cur) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }
  querySelectorAll(selector) {
    const out = [];
    const walk = node => {
      for (const child of node.children) {
        if (child.matches(selector)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  reset() {
    for (const el of this.querySelectorAll('input, textarea')) {
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = false;
      else el.value = '';
    }
  }
  showModal() { this.open = true; }
  close() { this.open = false; this.dispatchEvent({ type: 'close', target: this }); }
}

function isFieldDisabled(el) {
  let cur = el;
  while (cur) {
    if ((cur.tagName === 'FIELDSET' || cur === el) && cur.disabled) return true;
    cur = cur.parentNode;
  }
  return false;
}

function matchSingle(el, sel) {
  if (!sel) return false;
  let rest = sel;
  const tagMatch = rest.match(/^[a-zA-Z0-9-]+/);
  if (tagMatch) {
    if (el.tagName !== tagMatch[0].toUpperCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  const idMatches = [...rest.matchAll(/#([a-zA-Z0-9_-]+)/g)];
  for (const m of idMatches) {
    if (el.id !== m[1]) return false;
  }
  const classMatches = [...rest.matchAll(/\.([a-zA-Z0-9_-]+)/g)];
  for (const m of classMatches) {
    if (!el.classList.contains(m[1])) return false;
  }
  const attrMatches = [...rest.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)];
  for (const m of attrMatches) {
    const [, attr, expected] = m;
    if (!el.hasAttribute(attr)) return false;
    if (expected !== undefined && el.getAttribute(attr) !== expected) return false;
  }
  if (rest.includes(':enabled') && isFieldDisabled(el)) return false;
  if (rest.includes(':checked') && !el.checked) return false;
  return true;
}

function buildTree(node, parent = null) {
  if (node.nodeName === '#text') return node.value;
  if (!node.tagName) {
    const root = new FakeElement('document', [], null);
    for (const child of node.childNodes || []) {
      const built = buildTree(child, root);
      if (built instanceof FakeElement) root.children.push(built);
      if (built !== null) root.childNodes.push(built);
    }
    return root;
  }
  const el = new FakeElement(node.tagName, node.attrs || [], parent);
  for (const child of node.childNodes || []) {
    const built = buildTree(child, el);
    if (built instanceof FakeElement) el.children.push(built);
    if (built !== null) el.childNodes.push(built);
  }
  return el;
}

function createStorage(map = new Map()) {
  return {
    _map: map,
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
  };
}

function mountOnboarding({ storageMap = new Map(), fetchImpl, lang = 'es' }) {
  const root = buildTree(parse(htmlSource));
  const htmlEl = root.querySelector('html');
  htmlEl.lang = lang;
  Object.defineProperty(htmlEl, 'lang', {
    get() { return this.getAttribute('lang') || 'es'; },
    set(v) { this.setAttribute('lang', v); },
    configurable: true,
  });

  const form = root.querySelector('#briefing-form');
  form.elements = {
    namedItem(name) {
      const matches = form.querySelectorAll(`[name="${name}"]`);
      if (!matches.length) return null;
      if (matches.length === 1) return matches[0];
      return {
        get value() { return matches.find(m => m.checked)?.value || ''; },
        set value(v) { matches.forEach(m => { m.checked = m.value === v; }); },
      };
    },
  };

  class FakeFormData {
    constructor(targetForm) {
      this.entries = [];
      for (const field of targetForm.querySelectorAll('input, textarea')) {
        if (!field.name || isFieldDisabled(field)) continue;
        if ((field.type === 'radio' || field.type === 'checkbox') && !field.checked) continue;
        this.entries.push([field.name, field.type === 'checkbox' ? (field.getAttribute('value') || 'on') : field.value]);
      }
    }
    forEach(cb) { for (const [k, v] of this.entries) cb(v, k); }
  }

  const docListeners = new Map();
  const winListeners = new Map();
  const document = {
    documentElement: htmlEl,
    querySelector: sel => root.querySelector(sel),
    querySelectorAll: sel => root.querySelectorAll(sel),
    getElementById: id => root.querySelector(`#${id}`),
    createElement: tag => new FakeElement(tag),
    addEventListener(type, fn) { (docListeners.get(type) || (docListeners.set(type, []), docListeners.get(type))).push(fn); },
    dispatchEvent(event) { for (const fn of docListeners.get(event.type) || []) fn(event); },
  };

  const localStorage = createStorage(storageMap);
  const sessionStorage = createStorage(new Map());
  const timers = new Set();

  const windowObj = {
    location: { href: 'https://waikastudios.com/onboarding.html', origin: 'https://waikastudios.com', pathname: '/onboarding.html', reload() {} },
    crypto: { randomUUID },
    waikaPrices: { base: 450, adicional: 100, eur: 0.92, extras: { admin: 150, form: 80, chatbot: 150, onboarding: 120, signup: 120, weekly: 100 } },
    waikaCurrency: () => 'EUR',
    waikaTranslate: key => ({
      'intake.short': 'Consulta breve',
      'intake.sendShort': 'Enviar consulta',
      'intake.shortTitle': 'Cuéntanos qué necesitas',
      'intake.shortHelp': 'Te responderemos por correo.',
      'intake.web': 'Web a medida',
      'intake.follow': 'Guarda esta referencia si quieres añadir información más adelante.',
      'intake.receivedShort': 'Consulta recibida.',
      'onboarding.received': 'Solicitud recibida.',
    }[key] || key),
    setTimeout(fn, ms) {
      const id = setTimeout(() => { timers.delete(id); fn(); }, Math.min(ms, 50));
      timers.add(id);
      return id;
    },
    clearTimeout(id) { timers.delete(id); clearTimeout(id); },
    addEventListener(type, fn) { (winListeners.get(type) || (winListeners.set(type, []), winListeners.get(type))).push(fn); },
  };

  const ctx = vm.createContext({
    window: windowObj,
    document,
    localStorage,
    sessionStorage,
    FormData: FakeFormData,
    URL,
    Intl,
    AbortSignal,
    history: { replaceState() {} },
    fetch: fetchImpl,
    console,
  });

  vm.runInContext(scriptSource, ctx, { filename: 'dist/onboarding.js' });
  return {
    document,
    form,
    localStorage,
    cleanup() { for (const id of timers) clearTimeout(id); },
    async flush() { await new Promise(r => setTimeout(r, 10)); },
  };
}

function fillShortBriefing(app) {
  const webRadio = app.document.querySelector('input[name="service"][value="web"]');
  webRadio.checked = true;
  app.form.dispatchEvent({ type: 'input', target: webRadio });
  app.document.querySelector('#next-button').click();
  app.form.elements.namedItem('name').value = 'Ana Prueba';
  app.form.elements.namedItem('project').value = 'Estudio Norte';
  app.form.elements.namedItem('question').value = 'Necesitamos una web corporativa.';
  app.form.elements.namedItem('email').value = 'ana@ejemplo.com';
  app.form.elements.namedItem('consent').checked = true;
}

const makeChallengeResponse = () => ({
  ok: true,
  status: 200,
  json: async () => ({ token: 'tok-1', issuedAt: Date.now() - 5000, minWaitMs: 0, expiresAt: Date.now() + 600_000 }),
});

// 1. Retryable HTTP 202 renders pending confirmation state and persists draft
{
  const storageMap = new Map();
  const submittedPayloads = [];
  let challengeFail = false;
  let briefingReply = () => ({
    ok: true,
    status: 202,
    json: async () => ({
      success: false, crmAccepted: true, notificationPending: true, retryable: true, reference: 'WK-9F3A12B4C801',
    }),
  });
  const fetchImpl = async (url, opts) => {
    if (url === '/api/form-challenge') {
      if (challengeFail) throw new Error('challenge failed');
      return makeChallengeResponse();
    }
    submittedPayloads.push(JSON.parse(opts.body));
    return briefingReply();
  };

  const app = mountOnboarding({ storageMap, fetchImpl });
  try {
    fillShortBriefing(app);
    app.document.querySelector('#next-button').click();
    await app.flush();

    assert.equal(app.form.classList.contains('is-complete'), true);
    assert.equal(app.document.querySelector('#briefing-status').className, 'form-status ok briefing-success briefing-pending');
    assert.match(app.document.querySelector('#briefing-status').textContent, /Solicitud registrada/);
    assert.equal(app.document.querySelector('#briefing-reference').textContent, 'Referencia WK-9F3A12B4C801');
    assert.equal(app.document.querySelector('#follow-up').hidden, false);
    assert.equal(app.document.querySelector('#briefing-contact').hidden, false);
    assert.equal(app.document.querySelector('#briefing-post-actions').hidden, false);
    assert.equal(app.document.querySelector('#retry-notification').hidden, false);
    assert.equal(app.document.querySelector('#new-briefing').hidden, false);
    assert.equal(app.document.querySelector('.briefing-actions').hidden, true);
    assert.equal(app.document.querySelector('.briefing-progress').hidden, true);
    assert.equal(app.document.querySelector('.briefing-save').hidden, true);
    assert.equal(app.document.querySelector('#clear-draft').hidden, true);
    for (const step of app.document.querySelectorAll('.briefing-step')) assert.equal(step.hidden, true);

    const stored = JSON.parse(storageMap.get('waika-briefing-draft-v1'));
    assert.equal(stored.pending.retryable, true);
    assert.equal(stored.pending.reference, 'WK-9F3A12B4C801');
  } finally { app.cleanup(); }

  // 2. Reload after retryable 202 restores pending confirmation view (not error state)
  const reloaded = mountOnboarding({ storageMap, fetchImpl });
  try {
    assert.equal(reloaded.form.classList.contains('is-complete'), true);
    assert.equal(reloaded.document.querySelector('#briefing-status').className, 'form-status ok briefing-success briefing-pending');
    assert.equal(reloaded.document.querySelector('#briefing-reference').textContent, 'Referencia WK-9F3A12B4C801');
    assert.equal(reloaded.document.querySelector('#retry-notification').hidden, false);
    assert.equal(reloaded.document.querySelector('#new-briefing').hidden, false);

    // 3. Challenge failure during #retry-notification keeps pending confirmation view with inline retry error
    challengeFail = true;
    reloaded.document.querySelector('#retry-notification').click();
    await reloaded.flush();
    assert.equal(reloaded.form.classList.contains('is-complete'), true);
    assert.equal(reloaded.document.querySelector('#briefing-retry-error').hidden, false);
    assert.match(reloaded.document.querySelector('#briefing-retry-error').textContent, /validar el reintento/);
    assert.equal(reloaded.document.querySelector('#retry-notification').disabled, false);
    assert.equal(reloaded.document.querySelector('#new-briefing').disabled, false);
    challengeFail = false;

    // 4. Locale switch in pending confirmation state updates all strings cleanly
    reloaded.document.documentElement.lang = 'en';
    reloaded.document.dispatchEvent({ type: 'waika:locale-change', detail: { locale: 'en' } });
    assert.equal(reloaded.document.querySelector('#briefing-status').textContent, 'Request recorded. Email confirmation is pending.');
    assert.equal(reloaded.document.querySelector('#briefing-reference').textContent, 'Reference WK-9F3A12B4C801');
    assert.match(reloaded.document.querySelector('#briefing-contact').textContent, /If you need help/);
    assert.match(reloaded.document.querySelector('#retry-notification').textContent, /Retry notification/);
    assert.equal(reloaded.document.querySelector('#new-briefing').textContent, 'Start another briefing');
    assert.match(reloaded.document.querySelector('#briefing-retry-error').textContent, /couldn't validate the retry/);

    // 5. Clicking #new-briefing resets form, clears localStorage, regenerates submissionId
    reloaded.document.documentElement.lang = 'es';
    reloaded.document.querySelector('#new-briefing').click();
    assert.equal(reloaded.form.classList.contains('is-complete'), false);
    assert.equal(reloaded.document.querySelector('.briefing-actions').hidden, false);
    assert.equal(reloaded.document.querySelector('#briefing-post-actions').hidden, true);
    assert.equal(reloaded.document.querySelector('.briefing-step[data-route="start"]').classList.contains('is-active'), true);
    assert.equal(storageMap.has('waika-briefing-draft-v1'), false);

    // 6. Non-retryable HTTP 202 hides #retry-notification, clears localStorage, uses new submissionId
    briefingReply = () => ({
      ok: true,
      status: 202,
      json: async () => ({
        success: false, crmAccepted: true, notificationPending: true, retryable: false, reference: 'WK-7DBA8926438D',
      }),
    });
    fillShortBriefing(reloaded);
    reloaded.document.querySelector('#next-button').click();
    await reloaded.flush();
    assert.notEqual(submittedPayloads[0].submissionId, submittedPayloads[1].submissionId);
    assert.equal(reloaded.form.classList.contains('is-complete'), true);
    assert.equal(reloaded.document.querySelector('#briefing-reference').textContent, 'Referencia WK-7DBA8926438D');
    assert.equal(reloaded.document.querySelector('#retry-notification').hidden, true);
    assert.equal(reloaded.document.querySelector('#new-briefing').hidden, false);
    assert.equal(storageMap.has('waika-briefing-draft-v1'), false);
  } finally { reloaded.cleanup(); }

  // 7. Reload after non-retryable HTTP 202 starts a clean form
  const afterNonRetryable = mountOnboarding({ storageMap, fetchImpl });
  try {
    assert.equal(afterNonRetryable.form.classList.contains('is-complete'), false);
    assert.equal(afterNonRetryable.document.querySelector('.briefing-step[data-route="start"]').classList.contains('is-active'), true);
  } finally { afterNonRetryable.cleanup(); }

  // 8. Legacy localStorage draft with pending: { reference, retryable: false } is cleared on reload
  storageMap.set('waika-briefing-draft-v1', JSON.stringify({
    version: 4,
    savedAt: Date.now() - 1000,
    step: 1,
    submissionId: '350fc6ff-fef1-43f1-82fe-2dadf539db72',
    data: { service: 'web', name: 'Ana', project: 'Test', question: 'Hola', email: 'ana@ejemplo.com', consent: true },
    short: true,
    pending: { reference: 'WK-AABBCCDDEEFF', retryable: false },
  }));
  const afterLegacy = mountOnboarding({ storageMap, fetchImpl });
  try {
    assert.equal(afterLegacy.form.classList.contains('is-complete'), false);
    assert.equal(afterLegacy.document.querySelector('.briefing-step[data-route="start"]').classList.contains('is-active'), true);
    assert.equal(storageMap.has('waika-briefing-draft-v1'), false);
  } finally { afterLegacy.cleanup(); }

  // 9. Retry succeeding with HTTP 200 transitions to full completion
  let retryStep = 0;
  briefingReply = () => {
    retryStep += 1;
    if (retryStep === 1) {
      return {
        ok: true,
        status: 202,
        json: async () => ({
          success: false, crmAccepted: true, notificationPending: true, retryable: true, reference: 'WK-112233445566',
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ success: true, crmAccepted: true, reference: 'WK-112233445566' }),
    };
  };
  const retryApp = mountOnboarding({ storageMap, fetchImpl });
  try {
    fillShortBriefing(retryApp);
    retryApp.document.querySelector('#next-button').click();
    await retryApp.flush();
    assert.equal(retryApp.document.querySelector('#retry-notification').hidden, false);
    retryApp.document.querySelector('#retry-notification').click();
    await retryApp.flush();
    assert.equal(retryApp.document.querySelector('#briefing-post-actions').hidden, true);
    assert.equal(retryApp.document.querySelector('#briefing-contact').hidden, true);
    assert.equal(retryApp.document.querySelector('#briefing-status').className, 'form-status ok briefing-success');
    assert.equal(storageMap.has('waika-briefing-draft-v1'), false);
  } finally { retryApp.cleanup(); }
}

console.log('Onboarding pending confirmation, retry, reload, locale and reset tests passed');
