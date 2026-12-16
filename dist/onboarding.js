(() => {
const form = document.querySelector("#briefing-form");
const allSteps = [...form.querySelectorAll(".briefing-step")];
let steps = [];
const service = () => form.elements.namedItem("service").value;
const quick = form.elements.namedItem("quick");
const input = name => form.elements.namedItem(name);
const identity = form.querySelector('[data-step="1"]');
const lastStep = form.querySelector('[data-step="7"]');
const identityLabels = ["name", "project"].map(name => input(name).closest("label"));
const questionLabel = input("question").closest("label");
const detailButton = form.querySelector("#detail-button");
const expandButton = form.querySelector("#expand-brief");
const serviceInfo = form.querySelector(".briefing-service");
const exampleBox = form.querySelector("#briefing-example");
const examples = JSON.parse(exampleBox.dataset.examples || "{}");
const removeExample = form.querySelector("#remove-example");
let example;
const publicExample = key => typeof key === "string" && Object.hasOwn(examples, key) ? key : undefined;
const changeService = form.querySelector("#change-service");
const draftDialog = document.querySelector(".draft-dialog");
const en = () => document.documentElement.lang === "en";
let short = false;
let draftLoaded = false;
let sending = false;
let entryPoint;
const allowedEntries = new Set(["inicio", "servicios", "cartera", "oferta", "trabajos", "planes", "aplicaciones", "preguntas", "chat", "presupuesto"]);
let draftConflict = false;
let savedRevision = 0;
let details = {};
let sentCurrency;
const allowedServices = [...form.querySelectorAll('input[name="service"]')].map(field => field.value);
const reference = document.querySelector("#briefing-reference");
const contact = document.querySelector("#briefing-contact");
let restoredStep = 0;
let lastReceipt = null;
const booking = form.querySelector(".ai-booking");
const openAgenda = document.querySelector("#show-agenda");
function selectRoute() {
  const route = service();
  // Keep the five-step option available for people returning to an older draft.
  quick.disabled = !quick.checked || short || route !== "web" || Boolean(quoteSelection);
  quick.closest("label").hidden = quick.disabled;
  steps = allSteps.filter(step => {
    const key = step.dataset.route;
    const skipped = short ? key !== "start" && step !== lastStep :
      !quick.disabled && quick.checked && ["4","5","6"].includes(step.dataset.step);
    step.disabled = skipped || Boolean(key && key !== "start" && key !== route);
    step.classList.remove("is-active");
    return !step.disabled;
  });
  form.querySelectorAll("[data-only-ai],[data-unless-ai],[data-only-apps]").forEach(block => {
    block.hidden = block.hasAttribute("data-only-apps") ? route !== "apps"
      : block.hasAttribute("data-only-ai") ? route !== "ai" : ["ai","apps"].includes(route);
    block.querySelectorAll("textarea").forEach(field => { field.disabled = block.hidden; });
  });
  if (short) questionLabel.before(...identityLabels);
  else identity.append(...identityLabels);
  questionLabel.hidden = input("question").disabled = !short && !input("question").value.trim();
  input("question").required = short;
  input("timing").closest("label").hidden = input("timing").disabled = short;
  for (const [selector, key] of [
    ["legend", short ? "intake.shortTitle" : "brief.paso7Titulo"],
    [".step-help", short ? "intake.shortHelp" : "brief.paso7Ayuda"]
  ]) {
    const node = lastStep.querySelector(selector);
    node.dataset.i18n = key;
    node.removeAttribute("data-es");
    node.removeAttribute("data-en");
    node.textContent = t(key);
  }
  updateQuestion();
  renderQuoteSelection();
}
function updateQuestion() {
  const route = service();
  if (!route) return;
  const kind = route === "web" && example ? "example" : route === "web" && quoteSelection ? "quote" : route;
  input("question").dataset.i18nPlaceholder = "intake." + kind + "Hint";
  input("question").placeholder = t(input("question").dataset.i18nPlaceholder);
}
const backButton = document.querySelector("#back-button");
const nextButton = document.querySelector("#next-button");
const progressBar = document.querySelector("#progress-bar");
const stepLabel = document.querySelector("#step-label");
const progressPercent = document.querySelector("#progress-percent");
const status = document.querySelector("#briefing-status");
const progress = document.querySelector(".briefing-progress");
const actions = document.querySelector(".briefing-actions");
const saveNote = document.querySelector(".briefing-save");
const clearDraftButton = document.querySelector("#clear-draft");
const clearDraftConfirm = document.querySelector("#clear-draft-confirm");
const clearDraftCancel = document.querySelector("#clear-draft-cancel");
const clearDraftAccept = document.querySelector("#clear-draft-accept");
const quoteCard = document.querySelector("#briefing-quote");
const quotePagesLabel = document.querySelector("#briefing-quote-pages");
const quoteFeaturesLabel = document.querySelector("#briefing-quote-features");
const quoteTotalLabel = document.querySelector("#briefing-quote-total");
const quoteCaption = document.querySelector("#briefing-quote-caption");
const storageKey = "waika-briefing-draft-v1";
const deliveryEndpoint = "/api/briefing";
const challengeEndpoint = "/api/form-challenge";
const draftLifetimeMs = 48 * 60 * 60 * 1000;
const undoLifetimeMs = 20_000;
const pricing = window.waikaPrices;
const quotePrices = pricing.extras;
const quoteAddonNames = Object.freeze({
  admin: "quote.addon.admin", form: "quote.addon.form", chatbot: "quote.addon.chatbot",
  onboarding: "quote.addon.onboarding", signup: "quote.addon.signup", weekly: "quote.addon.weekly"
});
let currentStep = 0;
let formChallenge = null;
let submissionId = createSubmissionId();
let quoteSelection = null;
let draftExpiryTimer;
let undoSnapshot = null;
let undoExpiryTimer;

function createSubmissionId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const values = window.crypto?.getRandomValues
    ? window.crypto.getRandomValues(new Uint32Array(4))
    : [Date.now(), Math.floor(Math.random() * 0xffffffff), Math.floor(Math.random() * 0xffffffff), Math.floor(Math.random() * 0xffffffff)];
  const hex = [...values].map(value => value.toString(16).padStart(8, "0")).join("");
  return hex.replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, "$1-$2-$3-$4-$5");
}

function t(key, spanish, english) {
  const text = window.waikaTranslate?.(key);
  return text && text !== key ? text : (en() ? english : spanish) || "";
}

function normalizeQuoteSelection(selection) {
  const pages = Number(selection?.pages);
  if (!Number.isInteger(pages) || pages < 1 || pages > 10 || !Array.isArray(selection?.addons)) return null;
  return { pages, addons: [...new Set(selection.addons)].filter((key) => typeof key === "string" && Object.hasOwn(quotePrices, key)) };
}

function renderQuoteSelection() {
  if (!quoteCard) return;
  quoteCard.hidden = !quoteSelection || service() !== "web";
  if (!quoteSelection) return;

  const en = document.documentElement.lang === "en";
  const pages = quoteSelection.pages;
  const addons = quoteSelection.addons;
  const estimate = pricing.base + ((pages - 1) * pricing.adicional) + addons.reduce((sum, key) => sum + quotePrices[key], 0);
  quotePagesLabel.textContent = `${t("quote.briefPages", "Páginas", "Pages")}: ${pages}`;
  quoteFeaturesLabel.textContent = `${t("quote.briefExtras", "Funciones", "Features")}: ${addons.length
    ? addons.map((key) => t(quoteAddonNames[key], key, key)).join(", ")
    : t("quote.briefNoExtras", "Sin extras seleccionados", "No extras selected")}`;
  const currency = sentCurrency || window.waikaCurrency();
  quoteTotalLabel.textContent = new Intl.NumberFormat(en ? "en-US" : "es-ES", {
    style: "currency", currency, maximumFractionDigits: 0
  }).format(estimate * (currency === "EUR" ? pricing.eur : 1));
  quoteCaption.textContent = t(
    "quote.briefCaption",
    "Estimación orientativa; confirmaremos el alcance antes de preparar la propuesta.",
    "Indicative estimate; we will confirm the scope before preparing your proposal."
  );
  document.querySelector("#briefing-quote-kicker").textContent = t(
    "quote.briefKicker",
    "Tu selección del presupuestador",
    "Your quote-builder selection"
  );
}

let challengeRequest;
function getFormChallenge() {
  if (!challengeRequest) challengeRequest = fetchChallenge().finally(() => { challengeRequest = null; });
  return challengeRequest;
}

async function fetchChallenge() {
  if (formChallenge && Date.now() < formChallenge.expiresAt - 60_000) return formChallenge;
  const response = await fetch(challengeEndpoint, {
    method: "GET",
    headers: { Accept: "application/json", "Accept-Language": document.documentElement.lang === "en" ? "en" : "es" },
    credentials: "same-origin",
    signal: AbortSignal.timeout(12000),
    cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok || !result.token) throw new Error("No se pudo validar el formulario.");
  // The visitor's device clock may differ from the server clock.
  const received = Date.now();
  formChallenge = { token: result.token, issuedAt: received, minWaitMs: result.minWaitMs,
    expiresAt: received + (result.expiresAt - result.issuedAt) };
  return formChallenge;
}

function readData() {
  const data = {};
  new FormData(form).forEach((value, key) => {
    if (key === "website") return;
    if (key === "needs" || key === "channels") {
      (data[key] ??= []).push(value);
    } else if (key !== "consent") data[key] = value;
  });
  data.consent = form.elements.namedItem("consent")?.checked === true;
  return data;
}

function hasDraftContent(data = readData()) {
  if (draftLoaded || quoteSelection || example) return true;
  return Object.entries(data).some(([key, value]) => {
    if (key === "website" || (key === "service" && !draftLoaded)) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "boolean") return value;
    return String(value || "").trim().length > 0;
  });
}

function syncClearDraftVisibility() {
  if (!clearDraftButton) return;
  const isComplete = form.classList.contains("is-complete");
  const hasDraft = !isComplete && !draftConflict && hasDraftContent();
  if (!hasDraft && clearDraftConfirm) clearDraftConfirm.hidden = true;
  const confirmOpen = Boolean(clearDraftConfirm && !clearDraftConfirm.hidden);
  clearDraftButton.hidden = !hasDraft || confirmOpen;
}

function openClearConfirm() {
  if (!clearDraftConfirm || sending || draftConflict || form.classList.contains("is-complete") || !hasDraftContent()) return;
  clearDraftConfirm.hidden = false;
  if (clearDraftButton) clearDraftButton.hidden = true;
  clearDraftCancel?.focus();
  clearDraftConfirm.scrollIntoView?.({ block: "nearest" });
}

function closeClearConfirm(restoreFocus = false) {
  if (!clearDraftConfirm || clearDraftConfirm.hidden) return;
  clearDraftConfirm.hidden = true;
  syncClearDraftVisibility();
  if (restoreFocus && clearDraftButton && !clearDraftButton.hidden) clearDraftButton.focus();
}

function discardUndoSnapshot(clearStatus = false) {
  window.clearTimeout(undoExpiryTimer);
  undoSnapshot = null;
  if (clearStatus && status?.classList.contains("clear-draft-status")) {
    status.textContent = "";
    status.className = "form-status";
  }
}

function applyFormData(data, restoreConsent = true) {
  form.reset();
  Object.entries(data || {}).forEach(([key, value]) => {
    if ((key === "needs" || key === "channels") && Array.isArray(value)) {
      form.querySelectorAll(`[name="${key}"]`).forEach((field) => {
        field.checked = value.includes(field.value);
      });
    } else if (key === "quick") {
      quick.checked = value === "on" || value === true;
    } else if (key === "website") {
      return;
    } else if (key === "consent") {
      const consent = form.elements.namedItem("consent");
      if (consent) consent.checked = Boolean(restoreConsent && value === true);
    } else {
      const field = form.elements.namedItem(key);
      if (field && "value" in field && typeof value === "string") field.value = value;
    }
  });
}

function renderUndoStatus() {
  if (!undoSnapshot || !status) return;
  status.className = "form-status clear-draft-status";
  status.replaceChildren();
  const message = document.createElement("span");
  message.textContent = t("onboarding.cleared", "Se borraron las respuestas guardadas.", "Saved answers cleared.");
  const undoButton = document.createElement("button");
  undoButton.type = "button";
  undoButton.id = "undo-clear-draft";
  undoButton.className = "clear-draft-undo";
  undoButton.textContent = t("onboarding.clearUndo", "Deshacer", "Undo");
  undoButton.addEventListener("click", restoreUndoSnapshot);
  status.append(message, undoButton);
}

function restoreUndoSnapshot() {
  if (!undoSnapshot || sending || draftConflict) return;
  const snapshot = undoSnapshot;
  discardUndoSnapshot(false);
  submissionId = snapshot.submissionId;
  short = snapshot.short;
  entryPoint = snapshot.entryPoint;
  example = snapshot.example;
  sentCurrency = snapshot.sentCurrency;
  lastReceipt = snapshot.lastReceipt ? { ...snapshot.lastReceipt } : null;
  details = { ...snapshot.details };
  quoteSelection = normalizeQuoteSelection(snapshot.quoteSelection);
  document.querySelector("#from-chat").hidden = !snapshot.fromChatVisible;
  applyFormData(snapshot.data, true);
  previousService = service();
  selectRoute();
  saveDraft();
  showStep(Math.min(snapshot.currentStep, steps.length - 1));
  status.className = "form-status";
  status.textContent = t("onboarding.clearRestored", "Se restauraron tus respuestas.", "Your answers were restored.");
}

function scheduleDraftExpiry(expiresAt) {
  window.clearTimeout(draftExpiryTimer);
  const remaining = expiresAt - Date.now();
  draftExpiryTimer = window.setTimeout(() => {
    try {
      const current = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (current?.submissionId === submissionId && current.savedAt + draftLifetimeMs <= Date.now()) {
        localStorage.removeItem(storageKey);
        draftLoaded = false;
        quoteSelection = null;
        renderQuoteSelection();
        syncClearDraftVisibility();
      }
    } catch {}
  }, Math.max(0, remaining));
}

function saveDraft() {
  if (form.classList.contains("is-complete") || draftConflict) return;
  try {
    const savedAt = Date.now();
    const other = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (other && (other.submissionId !== submissionId || other.savedAt !== savedRevision)) {
      showDraftConflict();
      return;
    }
    const pending = lastReceipt?.notificationPending
      ? { reference: lastReceipt.reference, retryable: lastReceipt.retryable === true, currency: sentCurrency }
      : null;
    // Keep details for a return to the long path. Only readData() goes to the server.
    const visible = readData();
    if (!short) details = { ...visible };
    const data = short ? { ...details, ...visible } : visible;
    // A previous choice is not consent for a new session or for a different request.
    if (!pending) delete data.consent;
    localStorage.setItem(storageKey, JSON.stringify({ version: 4, savedAt, step: currentStep, submissionId, data, short, entryPoint, example, quoteSelection, pending }));
    savedRevision = savedAt;
    scheduleDraftExpiry(savedAt + draftLifetimeMs);
    draftLoaded = true;
  } catch {
    saveNote.removeAttribute("data-i18n");
    saveNote.textContent = en() ? "This browser can’t save a draft. Keep this tab open." : "Este navegador no permite guardar el borrador. Mantén esta pestaña abierta.";
  }
  syncClearDraftVisibility();
}

function restoreDraft() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey) || "null"); } catch {
    try { localStorage.removeItem(storageKey); } catch {}
  }
  if (!saved) {
    syncClearDraftVisibility();
    return;
  }
  if (!saved.version || !Number.isFinite(saved.savedAt) || saved.savedAt > Date.now() || Date.now() - saved.savedAt >= draftLifetimeMs ||
      !saved.data || !allowedServices.includes(saved.data.service) ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(saved.submissionId || "")) {
    try { localStorage.removeItem(storageKey); } catch {}
    syncClearDraftVisibility();
    return;
  }
  draftLoaded = true;
  savedRevision = saved.savedAt;
  details = saved.data;
  short = saved.short === true;
  entryPoint = allowedEntries.has(saved.entryPoint) ? saved.entryPoint : undefined;
  if (saved.data.service === "web") example = publicExample(saved.example);
  scheduleDraftExpiry(saved.savedAt + draftLifetimeMs);
  if (Number.isInteger(saved.step) && saved.step > 0) restoredStep = saved.step;
  if (/^WK-[A-F0-9]{12}$/.test(saved.pending?.reference)) {
    if (["EUR", "USD"].includes(saved.pending.currency)) sentCurrency = saved.pending.currency;
    lastReceipt = { reference: saved.pending.reference, retryable: saved.pending.retryable === true,
      crmAccepted: true, notificationPending: true };
  }
  submissionId = saved.submissionId;
  quoteSelection = saved.data.service === "web" ? normalizeQuoteSelection(saved.quoteSelection) : null;
  renderQuoteSelection();
  applyFormData(saved.data, Boolean(lastReceipt?.notificationPending));
  syncClearDraftVisibility();
}

function incomingSelection() {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get("quote");
  const requested = url.searchParams.get("servicio");
  const from = url.searchParams.get("desde");
  const source = allowedEntries.has(from) && from !== "presupuesto" ? from : undefined;
  try {
    const stored = sessionStorage.getItem("waika-chat-question");
    sessionStorage.removeItem("waika-chat-question");
    if (stored && source === "chat" && !draftLoaded) {
      const { at, question } = JSON.parse(stored);
      const age = Date.now() - at;
      if (Number.isFinite(at) && age >= 0 && age <= 120000 && typeof question === "string" &&
          question.trim() && question.length <= 1200) {
        input("question").value = question.trim();
        document.querySelector("#from-chat").hidden = false;
      }
    }
  } catch {}
  const route = allowedServices.includes(requested) ? requested : null;
  const selectedExample = route === "web" ? publicExample(url.searchParams.get("ejemplo")) : undefined;
  let quote = null;
  try { if (raw && raw.length <= 1000) quote = normalizeQuoteSelection(JSON.parse(raw)); } catch {}
  const parameters = ["quote", "servicio", "consulta", "desde", "ejemplo"];
  if (parameters.some(key => url.searchParams.has(key))) {
    for (const key of parameters) url.searchParams.delete(key);
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  if (quote) return { route: "web", quote, source: "presupuesto" };
  if (!draftLoaded) entryPoint = source;
  return route ? { route, source, example: selectedExample } : null;
}

function setNextButtonLabel(text) {
  const label = document.createElement('span');
  label.textContent = text;
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  nextButton.replaceChildren(label, ' ', arrow);
}

function showStep(index, focusHeading = true) {
  if (form.classList.contains("is-complete") || sending || draftConflict) return;
  clearValidation();
  const stepChanged = index !== currentStep;
  currentStep = index;
  if (stepChanged) {
    closeClearConfirm(false);
    discardUndoSnapshot(false);
  }
  if (focusHeading && service() && draftLoaded) saveDraft();
  if (draftConflict) return;
  contact.hidden = reference.hidden = true;
  booking.hidden = true;
  status.className = "form-status";
  steps.forEach((step, stepIndex) => step.classList.toggle("is-active", stepIndex === index));
  const percent = index ? Math.round(((index + 1) / steps.length) * 100) : 0;
  const en = document.documentElement.lang === "en";
  serviceInfo.hidden = index === 0;
  exampleBox.hidden = !index || !example || service() !== "web";
  form.querySelector("#example-name").textContent = example ? examples[example] : "";
  removeExample.hidden = Boolean(lastReceipt?.notificationPending);
  progress.hidden = index === 0 || short;
  document.querySelector("#active-service").textContent = service() ? t("intake." + service()) : "";
  changeService.hidden = Boolean(lastReceipt?.notificationPending);
  const fullOnly = service() === "web" && quick.checked;
  detailButton.hidden = index !== 0 || fullOnly;
  expandButton.hidden = !short || index === 0 || Boolean(lastReceipt?.notificationPending);
  progress.setAttribute("aria-label", t("onboarding.progress", "Progreso del briefing", "Briefing progress"));
  stepLabel.textContent = `${t("onboarding.step", "Paso", "Step")} ${index + 1} ${en ? "of" : "de"} ${steps.length}`;
  if (!service()) stepLabel.textContent = en ? "Choose a service" : "Elige un servicio";
  progressPercent.textContent = service() ? `${percent}%` : "";
  progress.setAttribute("aria-valuenow", String(percent));
  progress.setAttribute("aria-valuetext", stepLabel.textContent);
  progressBar.style.transform = `scaleX(${percent / 100})`;
  backButton.hidden = index === 0 || short;
  const action = index === 0 && !fullOnly ? t("intake.short")
    : index === steps.length - 1 ? sendLabel() : t("onboarding.continue", "Continuar", "Continue");
  setNextButtonLabel(action);
  status.textContent = "";
  const heading = steps[index].querySelector("legend");
  if (focusHeading && heading) {
    heading.focus({ preventScroll: true });
    form.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function sendLabel() {
  return short ? t("intake.sendShort") : t("onboarding.send", "Enviar solicitud", "Send request");
}

function clearValidation(name) {
  for (const field of form.querySelectorAll("[aria-invalid]")) {
    if (name && field.name !== name) continue;
    document.getElementById(field.getAttribute("aria-describedby"))?.remove();
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
}

function validateStep() {
  clearValidation();
  const step = steps[currentStep];
  const fields = [...step.querySelectorAll("input:enabled, textarea:enabled")];
  const issues = new Map();
  for (const field of fields) {
    const name = field.name;
    if (issues.has(name)) continue;
    const group = field.type === "radio" || ["channels","needs"].includes(name);
    if (group && fields.some(option => option.name === name && option.checked)) continue;
    if (!group && !field.required && !field.value.trim()) continue;
    if (!group && field.value.trim() && field.checkValidity() &&
        (name !== "email" || /^[^\s@]+@[^\s@]+\.[a-z]{2,63}$/i.test(field.value))) continue;
    const texts = {
      service: ["Elige el servicio que te interesa.", "Choose a service."],
      name: ["Escribe tu nombre.", "Enter your name."],
      project: ["Indica el nombre o una descripción corta de tu proyecto.", "Add a name or short description for your project."],
      email: ["Revisa tu correo. Usa un formato como nombre@empresa.com.", "Check your email. Use a format like name@company.com."],
      consent: ["Lee y acepta el aviso de privacidad para que podamos responderte.", "Read and accept the privacy notice so we can reply."],
      question: ["Cuéntanos qué necesitas en unas palabras.", "Tell us what you need in a few words."]
    };
    const fallback = group ? ["Elige una opción para continuar.", "Select an option to continue."] :
      ["Completa esta respuesta.", "Fill in this answer."];
    const hint = document.createElement("p");
    hint.className = "field-error";
    hint.id = "error-" + name;
    hint.textContent = (texts[name] || fallback)[en() ? 1 : 0];
    if (name === "service") step.querySelector(".step-help").after(hint);
    else (field.closest(".choice-grid") || field.closest("label")).after(hint);
    for (const match of fields.filter(item => item.name === name)) {
      match.setAttribute("aria-invalid", "true");
      match.setAttribute("aria-describedby", hint.id);
    }
    issues.set(name, field);
  }
  const first = issues.values().next().value;
  if (first) {
    first.focus({ preventScroll: true });
    first.scrollIntoView({ block: "center", behavior: "instant" });
  }
  return !first;
}

function showReceipt(result) {
  const en = document.documentElement.lang === "en";
  const code = /^WK-[A-F0-9]{12}$/.test(result?.reference) ? result.reference : "";
  reference.hidden = !code;
  reference.textContent = code ? (en ? "Reference " : "Referencia ") + code : "";
  contact.hidden = result?.success === true;
  contact.querySelector("a").href = "mailto:waikastudios@gmail.com" + (code ? "?subject=" + code : "");
}

function showProblem(result = {}) {
  setSending(false);
  const en = document.documentElement.lang === "en";
  const pending = result.crmAccepted && result.notificationPending;
  if (!pending) {
    sentCurrency = undefined;
    renderQuoteSelection();
  }
  lastReceipt = result;
  showReceipt(result);
  status.className = "form-status error";
  const message = pending
    ? (en ? "Request recorded. Email confirmation is pending." : "Solicitud registrada. La confirmación por correo está pendiente.")
    : result.message || (en ? "We couldn't confirm receipt. Check your connection." : "No hemos podido confirmar el registro. Revisa tu conexión.");
  status.textContent = message +
    (en ? " If you need help, email us." : " Si necesitas ayuda, escríbenos por correo.");
  steps[currentStep].inert = Boolean(pending);
  if (pending) {
    removeExample.hidden = true;
    changeService.hidden = expandButton.hidden = true;
    booking.hidden = service() !== "ai";
    nextButton.hidden = !result.retryable;
    if (result.retryable) setNextButtonLabel(en ? "Retry notification" : "Reintentar aviso");
    backButton.hidden = true;
  }
  status.focus({preventScroll:true});
  status.scrollIntoView({block:"center"});
}

function showCompletion(result) {
  discardUndoSnapshot(false);
  lastReceipt = result;
  showReceipt(result);
  allSteps.forEach((step) => { step.classList.remove("is-active"); step.hidden = true; });
  progress.hidden = true;
  serviceInfo.hidden = expandButton.hidden = exampleBox.hidden = true;
  actions.hidden = true;
  saveNote.hidden = true;
  form.classList.add("is-complete");
  if (clearDraftButton) clearDraftButton.hidden = true;
  if (clearDraftConfirm) clearDraftConfirm.hidden = true;
  booking.hidden = service() !== "ai";
  document.querySelector("#follow-up").hidden = !booking.hidden;
  status.dataset.i18n = short ? "intake.receivedShort" : "onboarding.received";
  status.textContent = t(status.dataset.i18n);
  status.className = "form-status ok briefing-success";
  status.setAttribute("tabindex", "-1");
  status.focus({preventScroll:true});
  form.scrollIntoView({block:"start"});
}

openAgenda.addEventListener("click", () => {
  if (booking.hidden || service() !== "ai" || !(lastReceipt?.success || lastReceipt?.crmAccepted)) return;
  const agenda = document.querySelector("#agenda");
  if (!agenda.firstElementChild) {
    const frame = document.createElement("iframe");
    frame.title = "Google Calendar · Waika Studios";
    frame.referrerPolicy = "no-referrer";
    frame.src = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2hDu4TZQU8_whnSnlRZNhz7TAEDz2wJwAcU-m8Tq947hxdECViwrm17xxNYvA1Riat2t1CUg16?gv=true";
    agenda.append(frame);
  }
  agenda.hidden = !agenda.hidden;
  openAgenda.setAttribute("aria-expanded", String(!agenda.hidden));
  if (!agenda.hidden) agenda.scrollIntoView({block:"nearest"});
});

function answersFor(data) {
  if (short) return { Modalidad: "consulta", Consulta: data.question };
  if (data.service === "apps") return {
    Audiencia: data.appUsers, Proceso: data.workflow, Imprescindible: data.features,
    Resultado_esperado: data.appResult, Herramientas: data.appTools
  };
  if (data.service === "social") return {
    Audiencia: data.audience, Objetivo: "Redes sociales", Resultado_esperado: data.socialGoal,
    Necesidades: "contenido", Imprescindible: data.contentType, Secciones: data.channels.join(", "),
    Materiales: data.resources, Referencias: data.profiles, Notas_visuales: data.frequency,
    Redes: data.channels.join(", "), Perfiles: data.profiles, Frecuencia: data.frequency, Formatos: data.contentType
  };
  if (data.service === "ai") return {
    Audiencia: data.aiUsers, Objetivo: data.useCase, Resultado_esperado: data.result,
    Necesidades: "ia", Imprescindible: data.task, Secciones: data.useCase,
    Materiales: data.tools, Notas_visuales: data.volume, Tarea: data.task,
    Herramientas: data.tools, Volumen: data.volume
  };
  if (data.quick === "on") return {
    Audiencia: data.audience, Objetivo: data.goal, Resultado_esperado: data.success,
    Necesidades: "Consulta inicial", Imprescindible: "Por definir", Secciones: "Por definir", Materiales: "Por definir"
  };
  return {
    Audiencia: data.audience, Objetivo: data.goal, Resultado_esperado: data.success,
    Necesidades: data.needs.join(", "), Imprescindible: data.mustHave, Secciones: data.sections,
    Materiales: data.materials, Referencias: data.referenceUrls, Notas_visuales: data.referenceNotes
  };
}

function setSending(value) {
  sending = value;
  if (value) closeClearConfirm(false);
  form.setAttribute("aria-busy", String(value));
  for (const button of [nextButton, backButton, clearDraftButton, clearDraftCancel, clearDraftAccept, changeService, expandButton, removeExample]) {
    if (button) button.disabled = value;
  }
  if (!value) {
    setNextButtonLabel(sendLabel());
    return;
  }
  nextButton.textContent = t("onboarding.sending", "Enviando tu solicitud…", "Sending your request…");
  status.textContent = nextButton.textContent;
  status.className = "form-status";
}

async function submitBriefing() {
  if (nextButton.disabled || sending || draftConflict) return;
  setSending(true);
  const data = readData();
  if (quoteSelection) sentCurrency ??= window.waikaCurrency();
  steps[currentStep].inert = true;
  let challenge;
  try {
    challenge = await getFormChallenge();
    const remainingWait = challenge.issuedAt + challenge.minWaitMs - Date.now();
    if (remainingWait > 0) await new Promise((resolve) => window.setTimeout(resolve, remainingWait + 100));
  } catch {
    showProblem(lastReceipt?.notificationPending ? lastReceipt : {message: t("onboarding.invalid", "No pudimos validar el formulario.", "We couldn't validate the form.")});
    return;
  }
  const payload = {
    website: form.elements.namedItem("website").value,
    formChallenge: challenge.token,
    submissionId,
    name: data.name,
    email: data.email,
    Proyecto: data.project,
    Negocio: data.business,
    Servicio: data.service,
    Entrada: entryPoint,
    Ejemplo: data.service === "web" ? example : undefined,
    Presupuesto: quoteSelection && data.service === "web" ? { ...quoteSelection, currency: sentCurrency } : undefined,
    Idioma: document.documentElement.lang === "en" ? "en" : "es",
    ...answersFor(data),
    Timing: short ? undefined : data.timing || "No indicado",
    Consulta: data.question || undefined,
    Consentimiento: data.consent ? "Sí" : "No",
    Origen: window.location.origin + window.location.pathname
  };

  try {
    const response = await fetch(deliveryEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "Accept-Language": document.documentElement.lang === "en" ? "en" : "es" },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) {
      if (result.notificationPending || !lastReceipt?.notificationPending) lastReceipt = result;
      if (result.notificationPending) saveDraft();
      throw new Error("Unconfirmed");
    }
    removeOwnDraft();
    window.clearTimeout(draftExpiryTimer);
    setSending(false);
    showCompletion(result);
  } catch {
    formChallenge = null;
    showProblem(lastReceipt || {});
  }
}

function begin(shortRequest, focus = true) {
  short = shortRequest;
  selectRoute();
  showStep(1, focus);
  getFormChallenge().catch(() => {});
}

function advance() {
  if (sending || draftConflict || form.classList.contains("is-complete")) return;
  if (lastReceipt?.notificationPending) {
    if (lastReceipt.retryable) submitBriefing();
    return;
  }
  lastReceipt = null;
  if (!validateStep()) return;
  if (currentStep === 0) { begin(service() !== "web" || !quick.checked); return; }
  if (currentStep === steps.length - 1) {
    // A corrupted or incomplete draft must be recoverable without starting over.
    const firstIncomplete = steps.findIndex(step => [...step.querySelectorAll("input:enabled,textarea:enabled")].some(field =>
      field.required && (!field.value.trim() || !field.checkValidity()) ||
      ["needs", "channels"].includes(field.name) && !step.querySelector('[name="' + field.name + '"]:checked')));
    if (firstIncomplete >= 0) {
      showStep(firstIncomplete);
      validateStep();
      return;
    }
    saveDraft();
    submitBriefing();
  }
  else showStep(currentStep + 1);
}
nextButton.addEventListener("click", advance);
detailButton.addEventListener("click", () => { if (validateStep()) begin(false); });
expandButton.addEventListener("click", () => { if (short && !sending && !lastReceipt?.notificationPending) begin(false); });
changeService.addEventListener("click", () => showStep(0));
removeExample.addEventListener("click", () => {
  if (sending || lastReceipt?.notificationPending || draftConflict) return;
  example = undefined;
  exampleBox.hidden = true;
  updateQuestion();
  saveDraft();
  steps[currentStep].querySelector("legend")?.focus({ preventScroll: true });
});
backButton.addEventListener("click", () => showStep(Math.max(0, currentStep - 1)));
form.addEventListener("submit", event => {
  event.preventDefault();
  if (currentStep < steps.length - 1) advance();
});
form.addEventListener("keydown", event => {
  if (event.key !== "Enter" || event.isComposing || event.target.tagName !== "INPUT" || event.target.type === "checkbox") return;
  event.preventDefault();
  if (currentStep !== steps.length - 1) advance();
  else if (event.target.name === "email") input("consent").focus();
});
let previousService = "";
form.addEventListener("input", event => {
  if (sending || draftConflict || lastReceipt?.notificationPending || event.target.name === "website") return;
  discardUndoSnapshot(true);
  clearValidation(event.target.name);
  if (["service","quick"].includes(event.target.name)) {
    if (previousService !== service()) {
      if (draftLoaded && previousService) {
        const requested = service();
        input("service").value = previousService;
        confirmDiscard({ route: requested, selectOnly: true });
        return;
      }
      input("consent").checked = false;
      previousService = service();
    }
    short = false;
    selectRoute();
    showStep(0, false);
    if (!draftLoaded) return;
  }
  saveDraft();
});

function removeOwnDraft() {
  try {
    const current = JSON.parse(localStorage.getItem(storageKey) || "null");
    // Another tab can save new answers while this one waits for the receipt.
    if (current?.submissionId === submissionId && current.savedAt === savedRevision) localStorage.removeItem(storageKey);
  } catch {}
}

function clearDraft() {
  window.clearTimeout(draftExpiryTimer);
  removeOwnDraft();
  draftLoaded = false;
  savedRevision = 0;
  details = {};
  sentCurrency = undefined;
  clearDraftButton.hidden = true;
  previousService = "";
  entryPoint = undefined;
  example = undefined;
  document.querySelector("#from-chat").hidden = true;
  short = false;
  quoteSelection = null;
  renderQuoteSelection();
  lastReceipt = null;
  nextButton.hidden = false;
  const agenda = document.querySelector("#agenda");
  agenda.replaceChildren();
  agenda.hidden = true;
  openAgenda.setAttribute("aria-expanded", "false");
  form.reset();
  allSteps.forEach(step => { step.inert = false; });
  submissionId = createSubmissionId();
  formChallenge = null;
  selectRoute();
}

function confirmDiscard(incoming = null) {
  if (draftDialog.open || sending || draftConflict) return;
  const pending = lastReceipt?.notificationPending;
  const locale = en();
  const title = incoming
    ? (locale ? "You have a saved request" : "Tienes una solicitud guardada")
    : (locale ? "Clear your answers?" : "¿Borrar tus respuestas?");
  draftDialog.querySelector("h2").textContent = title;
  const info = pending
    ? (locale ? "Your request is already registered. Keep your reference before clearing this copy." : "Tu solicitud ya está registrada. Guarda la referencia antes de borrar esta copia.")
    : (locale ? "Clearing your draft removes the answers saved on this device." : "Al borrar el borrador se perderán las respuestas guardadas en este dispositivo.");
  draftDialog.querySelector("p").textContent = t("intake." + service()) + ". " + info;
  draftDialog.querySelector('[value="keep"]').textContent = locale ? "Keep my answers" : "Conservar mis respuestas";
  draftDialog.querySelector('[value="discard"]').textContent = incoming
    ? (locale ? "Clear and start a new one" : "Borrar y empezar otra")
    : (locale ? "Clear answers" : "Borrar respuestas");
  draftDialog.returnValue = "";
  draftDialog.addEventListener("close", () => {
    if (draftDialog.returnValue !== "discard" || draftConflict) return;
    clearDraft();
    if (incoming) startIncoming(incoming, true);
    else {
      showStep(0);
      status.textContent = locale ? "Saved answers cleared." : "Se borraron las respuestas guardadas.";
    }
  }, { once: true });
  draftDialog.showModal();
}

function startIncoming(incoming, focus) {
  input("service").value = previousService = incoming.route;
  entryPoint = incoming.source;
  example = incoming.example;
  quoteSelection = incoming.quote || null;
  if (incoming.selectOnly) {
    selectRoute();
    showStep(0, focus);
    return;
  }
  begin(true, focus);
  if (quoteSelection || example) saveDraft();
}

function showDraftConflict() {
  if (sending || form.classList.contains("is-complete")) return;
  draftConflict = true;
  discardUndoSnapshot(false);
  if (draftDialog.open) draftDialog.close();
  if (clearDraftConfirm) clearDraftConfirm.hidden = true;
  allSteps.forEach(step => { step.inert = true; });
  actions.hidden = expandButton.hidden = changeService.hidden = removeExample.hidden = clearDraftButton.hidden = saveNote.hidden = true;
  status.className = "form-status error";
  status.textContent = en() ? "This draft changed in another tab. Reload to see the latest version."
    : "El borrador cambió en otra pestaña. Recarga para ver la última versión.";
  const reload = document.createElement("button");
  reload.type = "button";
  reload.className = "brief-link";
  reload.textContent = en() ? "Reload form" : "Recargar formulario";
  reload.addEventListener("click", () => window.location.reload());
  status.append(document.createElement("br"), reload);
  status.focus();
}
clearDraftButton?.addEventListener("click", openClearConfirm);
clearDraftCancel?.addEventListener("click", () => closeClearConfirm(true));
clearDraftAccept?.addEventListener("click", () => {
  if (sending || draftConflict) return;
  const visible = readData();
  const snapshot = {
    data: short ? { ...details, ...visible } : visible,
    details: { ...details },
    quoteSelection: quoteSelection ? { pages: quoteSelection.pages, addons: [...quoteSelection.addons] } : null,
    currentStep,
    submissionId,
    short,
    entryPoint,
    example,
    sentCurrency,
    lastReceipt: lastReceipt ? { ...lastReceipt } : null,
    fromChatVisible: !document.querySelector("#from-chat").hidden
  };
  if (clearDraftConfirm) clearDraftConfirm.hidden = true;
  clearDraft();
  showStep(0);
  syncClearDraftVisibility();
  undoSnapshot = snapshot;
  window.clearTimeout(undoExpiryTimer);
  undoExpiryTimer = window.setTimeout(() => discardUndoSnapshot(true), undoLifetimeMs);
  renderUndoStatus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && clearDraftConfirm && !clearDraftConfirm.hidden) {
    event.preventDefault();
    closeClearConfirm(true);
  }
});
window.addEventListener("storage", event => {
  if (event.key !== storageKey || draftConflict || (!draftLoaded && !event.newValue)) return;
  showDraftConflict();
});
window.addEventListener("pageshow", event => {
  if (!event.persisted || draftConflict) return;
  try {
    const current = JSON.parse(localStorage.getItem(storageKey) || "null");
    if ((current?.savedAt || 0) !== savedRevision) showDraftConflict();
  } catch {}
});
document.addEventListener("waika:locale-change", () => {
  if (sending) return;
  if (draftConflict) { showDraftConflict(); return; }
  renderQuoteSelection();
  if (lastReceipt?.success) showReceipt(lastReceipt);
  else if (lastReceipt?.notificationPending) showProblem(lastReceipt);
  else {
    const hadErrors = Boolean(form.querySelector("[aria-invalid]"));
    showStep(currentStep, false);
    if (hadErrors) validateStep();
  }
  if (undoSnapshot) renderUndoStatus();
});
document.addEventListener("waika:currency-change", () => {
  if (sending || lastReceipt?.success) return;
  renderQuoteSelection();
});
restoreDraft();
previousService = service();
selectRoute();
showStep(service() && restoredStep < steps.length ? restoredStep : 0, false);
if (lastReceipt?.notificationPending && currentStep === steps.length - 1) showProblem(lastReceipt);
else lastReceipt = null;
const incoming = incomingSelection();
if (incoming && !draftLoaded) startIncoming(incoming, false);
else if (incoming && (incoming.route !== service() || ((incoming.quote || incoming.example) && lastReceipt?.notificationPending))) confirmDiscard(incoming);
else if ((incoming?.quote || incoming?.example) && !lastReceipt?.notificationPending) {
  if (incoming.quote) quoteSelection = incoming.quote;
  if (incoming.example) example = incoming.example;
  entryPoint = incoming.source;
  const oldStep = steps[currentStep];
  if (incoming.quote) quick.checked = false;
  selectRoute();
  showStep(Math.max(1, steps.indexOf(oldStep)), false);
  saveDraft();
} else if (incoming && currentStep === 0 && !lastReceipt?.notificationPending) {
  begin(short, false);
}
if (service() && !lastReceipt?.notificationPending) getFormChallenge().catch(() => {});
syncClearDraftVisibility();
})();
