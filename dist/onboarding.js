(() => {
const form = document.querySelector("#briefing-form");
const allSteps = [...form.querySelectorAll(".briefing-step")];
let steps = [];
const service = () => form.elements.namedItem("service").value;
const quick = form.elements.namedItem("quick");
const reference = document.querySelector("#briefing-reference");
const contact = document.querySelector("#briefing-contact");
let restoredStep = 0;
let lastReceipt = null;
const booking = form.querySelector(".ai-booking");
const openAgenda = document.querySelector("#show-agenda");
function selectRoute() {
  const route = service();
  quick.disabled = route !== "web" || Boolean(quoteSelection);
  quick.closest("label").hidden = quick.disabled;
  steps = allSteps.filter(step => {
    const key = step.dataset.route;
    const skipped = !quick.disabled && quick.checked && ["4","5","6"].includes(step.dataset.step);
    step.disabled = skipped || Boolean(key && key !== "start" && key !== route);
    step.classList.remove("is-active");
    return !step.disabled;
  });
  form.querySelectorAll("[data-only-ai],[data-unless-ai]").forEach(block => {
    block.hidden = block.hasAttribute("data-only-ai") !== (route === "ai");
    block.querySelectorAll("textarea").forEach(field => { field.disabled = block.hidden; });
  });
  renderQuoteSelection();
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
const quotePrices = Object.freeze({ admin: 100, form: 45, chatbot: 180, onboarding: 90, signup: 55, weekly: 140 });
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
  return window.waikaTranslate?.(key) || (document.documentElement.lang === "en" ? english : spanish);
}

function normalizeQuoteSelection(selection) {
  const pages = Number(selection?.pages);
  if (!Number.isInteger(pages) || pages < 1 || pages > 10 || !Array.isArray(selection?.addons)) return null;
  return { pages, addons: [...new Set(selection.addons)].filter((key) => Object.hasOwn(quotePrices, key)) };
}

function renderQuoteSelection() {
  if (!quoteCard) return;
  quoteCard.hidden = !quoteSelection || service() !== "web";
  if (!quoteSelection) return;

  const en = document.documentElement.lang === "en";
  const pages = quoteSelection.pages;
  const addons = quoteSelection.addons;
  const estimate = 250 + ((pages - 1) * 75) + addons.reduce((sum, key) => sum + quotePrices[key], 0);
  quotePagesLabel.textContent = `${t("quote.briefPages", "Páginas", "Pages")}: ${pages}`;
  quoteFeaturesLabel.textContent = `${t("quote.briefExtras", "Funciones", "Features")}: ${addons.length
    ? addons.map((key) => t(quoteAddonNames[key], key, key)).join(", ")
    : t("quote.briefNoExtras", "Sin extras seleccionados", "No extras selected")}`;
  quoteTotalLabel.textContent = window.waikaMoney?.(estimate) || new Intl.NumberFormat(en ? "en-US" : "es-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 0
  }).format(estimate);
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

async function getFormChallenge() {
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
  formChallenge = result;
  return result;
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
  if (quoteSelection) return true;
  return Object.entries(data).some(([key, value]) => {
    if (key === "website") return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "boolean") return value;
    return String(value || "").trim().length > 0;
  });
}

function syncClearDraftVisibility() {
  if (!clearDraftButton) return;
  const isComplete = form.classList.contains("is-complete");
  const hasDraft = !isComplete && hasDraftContent();
  if (!hasDraft && clearDraftConfirm) clearDraftConfirm.hidden = true;
  const confirmOpen = Boolean(clearDraftConfirm && !clearDraftConfirm.hidden);
  clearDraftButton.hidden = !hasDraft || confirmOpen;
}

function openClearConfirm() {
  if (!clearDraftConfirm || form.classList.contains("is-complete") || !hasDraftContent()) return;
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

function applyFormData(data) {
  form.reset();
  Object.entries(data || {}).forEach(([key, value]) => {
    if ((key === "needs" || key === "channels") && Array.isArray(value)) {
      form.querySelectorAll(`[name="${key}"]`).forEach((input) => {
        input.checked = value.includes(input.value);
      });
    } else if (key === "quick") {
      quick.checked = value === "on" || value === true;
    } else if (key === "website") {
      return;
    } else if (key === "consent") {
      const consent = form.elements.namedItem("consent");
      if (consent) consent.checked = Boolean(value);
    } else {
      const field = form.elements.namedItem(key);
      if (field && "value" in field) field.value = value;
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
  if (!undoSnapshot) return;
  const snapshot = undoSnapshot;
  discardUndoSnapshot(false);
  submissionId = snapshot.submissionId;
  quoteSelection = normalizeQuoteSelection(snapshot.quoteSelection);
  applyFormData(snapshot.data);
  selectRoute();
  saveDraft();
  showStep(Math.min(snapshot.currentStep, steps.length - 1));
  status.className = "form-status";
  status.textContent = t("onboarding.clearRestored", "Se restauraron tus respuestas.", "Your answers were restored.");
}

function scheduleDraftExpiry(expiresAt) {
  window.clearTimeout(draftExpiryTimer);
  const remaining = expiresAt - Date.now();
  if (remaining <= 0) {
    try { localStorage.removeItem(storageKey); } catch {}
    quoteSelection = null;
    renderQuoteSelection();
    syncClearDraftVisibility();
    return;
  }
  draftExpiryTimer = window.setTimeout(() => {
    try { localStorage.removeItem(storageKey); } catch {}
    quoteSelection = null;
    renderQuoteSelection();
    syncClearDraftVisibility();
  }, remaining);
}

function saveDraft() {
  try {
    const savedAt = Date.now();
    const pending = lastReceipt?.notificationPending
      ? { reference: lastReceipt.reference, retryable: lastReceipt.retryable === true }
      : null;
    localStorage.setItem(storageKey, JSON.stringify({ version: 3, savedAt, step: currentStep, submissionId, data: readData(), quoteSelection, pending }));
    scheduleDraftExpiry(savedAt + draftLifetimeMs);
  } catch {}
  syncClearDraftVisibility();
}

function restoreDraft() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey) || "null"); } catch {}
  if (!saved) {
    syncClearDraftVisibility();
    return;
  }
  if (!saved.version || !Number.isFinite(saved.savedAt) || saved.savedAt > Date.now() || Date.now() - saved.savedAt >= draftLifetimeMs || !saved.data) {
    try { localStorage.removeItem(storageKey); } catch {}
    syncClearDraftVisibility();
    return;
  }
  scheduleDraftExpiry(saved.savedAt + draftLifetimeMs);
  if (Number.isInteger(saved.step) && saved.step > 0) restoredStep = saved.step;
  if (/^WK-[A-F0-9]{12}$/.test(saved.pending?.reference)) {
    lastReceipt = { reference: saved.pending.reference, retryable: saved.pending.retryable === true,
      crmAccepted: true, notificationPending: true };
  }
  if (/^[0-9a-f-]{36}$/i.test(saved.submissionId || "")) submissionId = saved.submissionId;
  quoteSelection = normalizeQuoteSelection(saved.quoteSelection);
  renderQuoteSelection();
  applyFormData(saved.data);
  selectRoute();
  syncClearDraftVisibility();
}

function importQuoteSelection() {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get("quote");
  if (!raw || raw.length > 1000) return;

  try {
    const selection = JSON.parse(raw);
    restoredStep = 0;
    currentStep = 0;
    quoteSelection = normalizeQuoteSelection(selection);
    if (!quoteSelection) return;
    form.elements.namedItem("service").value = "web";
    selectRoute();
    renderQuoteSelection();
    const { pages, addons } = quoteSelection;
    const estimate = 250 + ((pages - 1) * 75) + addons.reduce((sum, key) => sum + quotePrices[key], 0);
    const money = window.waikaMoney?.(estimate) || new Intl.NumberFormat(document.documentElement.lang === "en" ? "en-US" : "es-US", {
      style: "currency", currency: "USD", maximumFractionDigits: 0
    }).format(estimate);
    const summary = [
      t("quote.briefTitle", "Estimación seleccionada en el presupuestador:", "Estimate selected in the quote builder:"),
      `${t("quote.briefPages", "Páginas", "Pages")}: ${pages}`,
      `${t("quote.briefExtras", "Funciones", "Features")}: ${addons.length
        ? addons.map((key) => t(quoteAddonNames[key], key, key)).join(", ")
        : t("quote.briefNoExtras", "Sin extras seleccionados", "No extras selected")}`,
      `${t("quote.briefEstimate", "Estimación orientativa", "Indicative estimate")}: ${money}`
    ].join("\n");
    const field = form.elements.namedItem("mustHave");
    if (field) {
      const markers = ["Estimación seleccionada en el presupuestador:", "Estimate selected in the quote builder:"];
      const lines = field.value.split("\n");
      let markerIndex;
      while ((markerIndex = lines.findIndex((line) => markers.includes(line.trim()))) !== -1) {
        lines.splice(markerIndex, 4);
      }
      const existingText = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
      const separator = existingText ? "\n\n" : "";
      const available = Math.max(0, field.maxLength - existingText.length - separator.length);
      field.value = `${existingText}${separator}${summary.slice(0, available)}`;
      saveDraft();
    }
    syncClearDraftVisibility();
    url.searchParams.delete("quote");
    history.replaceState(null, "", `${url.pathname}${url.hash}`);
  } catch {
    url.searchParams.delete("quote");
    history.replaceState(null, "", `${url.pathname}${url.hash}`);
  }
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
  if (form.classList.contains("is-complete")) return;
  const stepChanged = index !== currentStep;
  currentStep = index;
  if (stepChanged) {
    closeClearConfirm(false);
    discardUndoSnapshot(false);
  }
  if (focusHeading && service()) saveDraft();
  contact.hidden = reference.hidden = true;
  booking.hidden = true;
  status.className = "form-status";
  steps.forEach((step, stepIndex) => step.classList.toggle("is-active", stepIndex === index));
  const percent = service() ? Math.round(((index + 1) / steps.length) * 100) : 0;
  const en = document.documentElement.lang === "en";
  progress.setAttribute("aria-label", t("onboarding.progress", "Progreso del briefing", "Briefing progress"));
  stepLabel.textContent = `${t("onboarding.step", "Paso", "Step")} ${index + 1} ${en ? "of" : "de"} ${steps.length}`;
  if (!service()) stepLabel.textContent = en ? "Choose a service" : "Elige un servicio";
  progressPercent.textContent = service() ? `${percent}%` : "";
  progressBar.style.width = `${percent}%`;
  backButton.hidden = index === 0;
  const action = index === steps.length - 1
    ? t("onboarding.send", "Enviar briefing", "Send briefing")
    : t("onboarding.continue", "Continuar", "Continue");
  setNextButtonLabel(action);
  status.textContent = "";
  status.className = "form-status";
  const heading = steps[index].querySelector("legend");
  if (focusHeading && heading) {
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }
}

function validateStep() {
  const fields = [...steps[currentStep].querySelectorAll("input:enabled, textarea:enabled")];
  const required = fields.filter((field) => field.required);
  const radioGroups = [...new Set(required.filter((field) => field.type === "radio").map((field) => field.name))];
  const missingRadio = radioGroups.some((name) => !form.querySelector(`input[name="${name}"]:checked`));
  const checks = fields.filter(field => ["channels","needs"].includes(field.name));
  const invalid = (checks.length && !checks.some(field => field.checked) && checks[0]) ||
    required.find(field => field.type !== "radio" && (!field.checkValidity() || !field.value.trim()));
  if (missingRadio || invalid) {
    status.textContent = t("onboarding.required", "Completa este paso para continuar.", "Complete this step to continue.");
    status.className = "form-status error";
    const field = invalid || required.find((field) => field.type === "radio");
    field?.setAttribute("aria-invalid", "true");
    field?.setAttribute("aria-describedby", "briefing-status");
    field?.focus();
    field?.scrollIntoView({block:"center"});
    return false;
  }
  return true;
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
  const en = document.documentElement.lang === "en";
  const pending = result.crmAccepted && result.notificationPending;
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
  actions.hidden = true;
  saveNote.hidden = true;
  if (clearDraftButton) clearDraftButton.hidden = true;
  if (clearDraftConfirm) clearDraftConfirm.hidden = true;
  form.classList.add("is-complete");
  booking.hidden = service() !== "ai";
  document.querySelector("#follow-up").hidden = !booking.hidden;
  status.dataset.i18n = "onboarding.received";
  status.textContent = t("onboarding.received", "Gracias. Tu briefing se ha enviado correctamente. Revisaremos la información y nos pondremos en contacto contigo lo antes posible.", "Thank you. Your briefing was sent successfully. We'll review it and get back to you as soon as we can.");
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

async function submitBriefing() {
  if (nextButton.disabled) return;
  nextButton.disabled = backButton.disabled = clearDraftButton.disabled = true;
  const data = readData();
  steps[currentStep].inert = true;
  let challenge;
  try {
    challenge = await getFormChallenge();
    const remainingWait = challenge.issuedAt + challenge.minWaitMs - Date.now();
    if (remainingWait > 0) await new Promise((resolve) => window.setTimeout(resolve, remainingWait + 100));
  } catch {
    nextButton.disabled = backButton.disabled = clearDraftButton.disabled = false;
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
    Idioma: document.documentElement.lang === "en" ? "en" : "es",
    ...answersFor(data),
    Timing: data.timing || "No indicado",
    Consentimiento: data.consent ? "Sí" : "No",
    Origen: window.location.origin + window.location.pathname
  };

  nextButton.disabled = true;
  backButton.disabled = true;
  nextButton.textContent = t("onboarding.sending", "Enviando tu briefing…", "Sending your briefing…");
  status.textContent = t("onboarding.sending", "Enviando tu briefing…", "Sending your briefing…");
  status.className = "form-status";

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
    try { localStorage.removeItem(storageKey); } catch {}
    window.clearTimeout(draftExpiryTimer);
    showCompletion(result);
  } catch {
    formChallenge = null;
    nextButton.disabled = clearDraftButton.disabled = false;
    backButton.disabled = false;
    setNextButtonLabel(t("onboarding.send", "Enviar briefing", "Send briefing"));
    showProblem(lastReceipt || {});
  }
}

nextButton.addEventListener("click", () => {
  if (lastReceipt?.notificationPending) {
    if (lastReceipt.retryable) submitBriefing();
    return;
  }
  lastReceipt = null;
  if (!validateStep()) return;
  if (currentStep === steps.length - 1) { saveDraft(); submitBriefing(); }
  else showStep(currentStep + 1);
});
backButton.addEventListener("click", () => showStep(Math.max(0, currentStep - 1)));
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", event => {
  discardUndoSnapshot(true);
  event.target.removeAttribute("aria-invalid");
  event.target.removeAttribute("aria-describedby");
  if (["service", "quick"].includes(event.target.name)) {
    selectRoute();
    showStep(0, false);
  }
  saveDraft();
});
clearDraftButton?.addEventListener("click", openClearConfirm);
clearDraftCancel?.addEventListener("click", () => closeClearConfirm(true));
clearDraftAccept?.addEventListener("click", () => {
  const snapshot = {
    data: readData(),
    quoteSelection: quoteSelection ? { pages: quoteSelection.pages, addons: [...quoteSelection.addons] } : null,
    currentStep,
    submissionId
  };
  if (clearDraftConfirm) clearDraftConfirm.hidden = true;
  window.clearTimeout(draftExpiryTimer);
  try { localStorage.removeItem(storageKey); } catch {}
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
  form.querySelectorAll("[aria-invalid]").forEach(field => {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  });
  selectRoute();
  submissionId = createSubmissionId();
  formChallenge = null;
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
document.addEventListener("waika:locale-change", () => {
  renderQuoteSelection();
  if (lastReceipt?.success) showReceipt(lastReceipt);
  else if (lastReceipt?.notificationPending) showProblem(lastReceipt);
  else showStep(currentStep, false);
  if (undoSnapshot) renderUndoStatus();
});
document.addEventListener("waika:currency-change", () => {
  renderQuoteSelection();
  importQuoteSelection();
});
restoreDraft();
selectRoute();
importQuoteSelection();
showStep(service() && restoredStep < steps.length ? restoredStep : 0, false);
if (lastReceipt?.notificationPending && currentStep === steps.length - 1) showProblem(lastReceipt);
else lastReceipt = null;
getFormChallenge().catch(() => {});
})();
