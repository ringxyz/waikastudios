(() => {
const form = document.querySelector("#briefing-form");
const modeSwitch = document.querySelector(".briefing-mode-switch");
const modeTabs = [...document.querySelectorAll(".briefing-mode-tab")];
const quickStep = document.querySelector("#quick-step");
const fullPanel = document.querySelector("#full-steps-panel");
const allFullSteps = [...document.querySelectorAll(".briefing-full-step")];
let steps = [];
const stepTabs = [...document.querySelectorAll(".briefing-step-tab")];
const service = () => form.elements.namedItem("service")?.value || "";
const reference = document.querySelector("#briefing-reference");
const contact = document.querySelector("#briefing-contact");
let lastReceipt = null;
const booking = form.querySelector(".ai-booking");
const openAgenda = document.querySelector("#show-agenda");
const followUp = document.querySelector("#follow-up");
const exampleBox = form.querySelector("#briefing-example");
const exampleName = form.querySelector("#example-name");
const removeExample = form.querySelector("#remove-example");
const examples = JSON.parse(exampleBox?.dataset.examples || "{}");
const allowedServices = [...form.querySelectorAll('input[name="service"]')].map((field) => field.value);
const allowedEntries = new Set(["inicio", "servicios", "cartera", "oferta", "trabajos", "planes", "aplicaciones", "preguntas", "chat", "presupuesto"]);
const publicExample = (key) => typeof key === "string" && Object.hasOwn(examples, key) ? key : undefined;
let example;
let entryPoint;

function renderExample() {
  if (!exampleBox) return;
  const visible = Boolean(example && (activeMode === "quick" || service() === "web"));
  exampleBox.hidden = !visible;
  if (exampleName) exampleName.textContent = visible ? examples[example] : "";
}

function selectRoute() {
  const route = service() || "web";
  steps = allFullSteps.filter((step) => {
    const key = step.dataset.route;
    step.disabled = Boolean(key && key !== route);
    step.hidden = step.disabled;
    step.classList.remove("is-active");
    return !step.disabled;
  });
  form.querySelectorAll("[data-only-ai], [data-only-apps], [data-unless-ai], [data-only-web]").forEach((block) => {
    const visible = block.hasAttribute("data-only-ai")
      ? route === "ai"
      : block.hasAttribute("data-only-apps")
        ? route === "apps"
        : block.hasAttribute("data-only-web")
          ? route === "web"
          : !["ai", "apps"].includes(route);
    block.hidden = !visible;
    block.querySelectorAll("input, textarea").forEach((field) => { field.disabled = !visible; });
  });
  renderQuoteSelection();
  renderExample();
}
const backButton = document.querySelector("#back-button");
const nextButton = document.querySelector("#next-button");
const progressBar = document.querySelector("#progress-bar");
const stepLabel = document.querySelector("#step-label");
const progressPercent = document.querySelector("#progress-percent");
const status = document.querySelector("#briefing-status");
const progress = document.querySelector(".briefing-progress");
const actions = document.querySelector(".briefing-actions");
const metaRow = document.querySelector(".briefing-meta");
const clearDraftButton = document.querySelector("#clear-draft");
const quoteCard = document.querySelector("#briefing-quote");
const quotePagesLabel = document.querySelector("#briefing-quote-pages");
const quoteFeaturesLabel = document.querySelector("#briefing-quote-features");
const quoteTotalLabel = document.querySelector("#briefing-quote-total");
const quoteCaption = document.querySelector("#briefing-quote-caption");
const storageKey = "waika-briefing-draft-v1";
const deliveryEndpoint = "/api/briefing";
const challengeEndpoint = "/api/form-challenge";
const draftLifetimeMs = 48 * 60 * 60 * 1000;
const pricing = window.waikaPrices || {
  base: 250, adicional: 75, eur: 0.92,
  extras: { admin: 100, form: 45, chatbot: 180, onboarding: 90, signup: 55, weekly: 140 }
};
const quotePrices = pricing.extras;
const quoteAddonNames = Object.freeze({
  admin: "quote.addon.admin", form: "quote.addon.form", chatbot: "quote.addon.chatbot",
  onboarding: "quote.addon.onboarding", signup: "quote.addon.signup", weekly: "quote.addon.weekly"
});
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let activeMode = "quick";
let currentStep = 0;
let maxVisitedStep = 0;
let formChallenge = null;
let submissionId = createSubmissionId();
let quoteSelection = null;
let draftExpiryTimer;
let clearConfirmPending = false;
let clearConfirmTimer;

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
  return text && text !== key ? text : (document.documentElement.lang === "en" ? english : spanish) || "";
}

function isValidEmail(value) {
  const trimmed = String(value || "").trim();
  return trimmed.length <= 254 && emailPattern.test(trimmed);
}

function fieldByName(name) {
  return form.elements.namedItem(name);
}

function syncSharedField(sourceName) {
  const pairs = [
    ["quickName", "name", (val) => val],
    ["quickEmail", "email", (val) => val],
    ["quickProject", "project", (val) => val.slice(0, 180)],
    ["quickConsent", "consent", (val) => val]
  ];
  for (const [quickName, fullName, toFull] of pairs) {
    const quickField = fieldByName(quickName);
    const fullField = fieldByName(fullName);
    if (!quickField || !fullField) continue;
    if (sourceName === quickName) {
      if (quickField.type === "checkbox") fullField.checked = quickField.checked;
      else fullField.value = toFull(quickField.value);
    } else if (sourceName === fullName) {
      if (fullField.type === "checkbox") quickField.checked = fullField.checked;
      else quickField.value = fullField.value;
    }
  }
}

function syncAllSharedFields(direction) {
  const keys = direction === "toFull"
    ? ["quickName", "quickEmail", "quickProject", "quickConsent"]
    : ["name", "email", "project", "consent"];
  keys.forEach((key) => {
    const field = fieldByName(key);
    if (!field) return;
    if (field.type === "checkbox") {
      syncSharedField(key);
    } else if (field.value) {
      syncSharedField(key);
    }
  });
}

function normalizeQuoteSelection(selection) {
  const pages = Number(selection?.pages);
  if (!Number.isInteger(pages) || pages < 1 || pages > 10 || !Array.isArray(selection?.addons)) return null;
  const currency = selection?.currency === "EUR" ? "EUR" : "USD";
  return { pages, addons: [...new Set(selection.addons)].filter((key) => typeof key === "string" && Object.hasOwn(quotePrices, key)), currency };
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
    } else if (key !== "consent" && key !== "quickConsent") {
      data[key] = value;
    }
  });
  data.consent = fieldByName("consent")?.checked === true;
  data.quickConsent = fieldByName("quickConsent")?.checked === true;
  return data;
}

function scheduleDraftExpiry(expiresAt) {
  window.clearTimeout(draftExpiryTimer);
  const remaining = expiresAt - Date.now();
  if (remaining <= 0) {
    try { localStorage.removeItem(storageKey); } catch {}
    quoteSelection = null;
    renderQuoteSelection();
    return;
  }
  draftExpiryTimer = window.setTimeout(() => {
    try { localStorage.removeItem(storageKey); } catch {}
    quoteSelection = null;
    renderQuoteSelection();
  }, remaining);
}

function saveDraft() {
  try {
    const savedAt = Date.now();
    const pending = lastReceipt?.notificationPending
      ? { reference: lastReceipt.reference, retryable: lastReceipt.retryable === true }
      : null;
    localStorage.setItem(storageKey, JSON.stringify({
      version: 3,
      savedAt,
      submissionId,
      mode: activeMode,
      currentStep,
      maxVisitedStep,
      data: readData(),
      quoteSelection,
      example,
      entryPoint,
      pending
    }));
    scheduleDraftExpiry(savedAt + draftLifetimeMs);
  } catch {}
}

function restoreDraft() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey) || "null"); } catch {}
  if (!saved) return;
  if (!saved.version || !Number.isFinite(saved.savedAt) || saved.savedAt > Date.now() || Date.now() - saved.savedAt >= draftLifetimeMs || !saved.data) {
    try { localStorage.removeItem(storageKey); } catch {}
    return;
  }
  scheduleDraftExpiry(saved.savedAt + draftLifetimeMs);
  if (/^WK-[A-F0-9]{12}$/.test(saved.pending?.reference)) {
    lastReceipt = { reference: saved.pending.reference, retryable: saved.pending.retryable === true,
      crmAccepted: true, notificationPending: true };
  }
  if (/^[0-9a-f-]{36}$/i.test(saved.submissionId || "")) submissionId = saved.submissionId;
  quoteSelection = normalizeQuoteSelection(saved.quoteSelection);
  example = publicExample(saved.example);
  entryPoint = allowedEntries.has(saved.entryPoint) ? saved.entryPoint : undefined;
  renderQuoteSelection();
  renderExample();
  if (saved.mode === "quick" || saved.mode === "full") activeMode = saved.mode;
  Object.entries(saved.data).forEach(([key, value]) => {
    if (key === "needs" || key === "channels") {
      if (Array.isArray(value)) {
        form.querySelectorAll(`[name="${key}"]`).forEach((input) => { input.checked = value.includes(input.value); });
      }
    } else if (key === "quick" || key === "website") {
      return;
    } else if (key === "consent" || key === "quickConsent") {
      const box = fieldByName(key);
      if (box) box.checked = Boolean(value);
    } else {
      const field = fieldByName(key);
      if (field && "value" in field) field.value = value;
    }
  });
  selectRoute();
  const savedStep = Number.isInteger(saved.currentStep) ? saved.currentStep : saved.step;
  if (Number.isInteger(savedStep)) {
    currentStep = Math.max(0, Math.min(steps.length - 1, savedStep));
  }
  if (Number.isInteger(saved.maxVisitedStep)) {
    maxVisitedStep = Math.max(currentStep, Math.min(steps.length - 1, saved.maxVisitedStep));
  } else {
    maxVisitedStep = currentStep;
  }
  if (activeMode === "quick") syncAllSharedFields("toFull");
  else syncAllSharedFields("toQuick");
}

function applyIncomingParams() {
  const url = new URL(window.location.href);
  const incoming = {};
  const entry = url.searchParams.get("desde");
  if (allowedEntries.has(entry)) entryPoint = entry;
  const requestedExample = publicExample(url.searchParams.get("ejemplo"));
  if (requestedExample) {
    example = requestedExample;
    const serviceControl = form.elements.namedItem("service");
    if (serviceControl) serviceControl.value = "web";
    selectRoute();
    renderExample();
  }
  const requestedService = url.searchParams.get("servicio");
  if (allowedServices.includes(requestedService)) {
    const serviceControl = form.elements.namedItem("service");
    if (serviceControl) serviceControl.value = requestedService;
    selectRoute();
  }
  const rawQuote = url.searchParams.get("quote");
  if (rawQuote && rawQuote.length <= 1000) {
    try {
      incoming.quote = normalizeQuoteSelection(JSON.parse(rawQuote));
      if (incoming.quote) {
        currentStep = 0;
        quoteSelection = incoming.quote;
        quoteSelection.currency = window.waikaCurrency?.() || quoteSelection.currency;
        activeMode = "full";
        const serviceControl = form.elements.namedItem("service");
        if (serviceControl) serviceControl.value = "web";
        selectRoute();
        renderQuoteSelection();
        saveDraft();
      }
    } catch {}
    url.searchParams.delete("quote");
    history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
}

function errorCopyFor(key) {
  const fallbacks = {
    "onboarding.errRequired": ["Este campo es obligatorio.", "This field is required."],
    "onboarding.errName": ["Escribe tu nombre.", "Enter your name."],
    "onboarding.errProject": ["Escribe el nombre de tu negocio o proyecto.", "Enter your business or project name."],
    "onboarding.errQuickSummary": ["Cuéntanos brevemente qué necesitas construir.", "Briefly tell us what you need to build."],
    "onboarding.errEmailRequired": ["Introduce tu correo electrónico.", "Enter your email address."],
    "onboarding.errEmailInvalid": ["Introduce un correo electrónico válido (ejemplo: tu@email.com).", "Enter a valid email address (example: you@email.com)."],
    "onboarding.errGoal": ["Elige un objetivo principal para continuar.", "Choose a primary goal to continue."],
    "onboarding.errService": ["Elige un servicio para continuar.", "Choose a service to continue."],
    "onboarding.errChannels": ["Elige al menos una red social.", "Choose at least one social platform."],
    "onboarding.errConsent": ["Debes aceptar el aviso de privacidad para continuar.", "You must accept the privacy notice to continue."]
  };
  const [es, en] = fallbacks[key] || fallbacks["onboarding.errRequired"];
  return t(key, es, en);
}

function clearFieldError(field) {
  if (!field) return;
  const errorId = `err-${field.name}`;
  if (field.type === "radio" || field.name === "channels") {
    const group = field.closest(".field-group");
    const grid = group?.querySelector(".choice-grid");
    grid?.classList.remove("is-invalid");
    group?.querySelectorAll(`input[name="${field.name}"]`).forEach((input) => {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    });
    group?.querySelector(`#${errorId}`)?.remove();
    return;
  }
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
  const container = field.closest("label") || field.parentElement;
  container?.classList.remove("is-invalid");
  const existing = document.getElementById(errorId);
  if (existing) existing.remove();
}

function setFieldError(field, errorKey) {
  if (!field) return;
  const errorId = `err-${field.name}`;
  const message = errorCopyFor(errorKey);
  let errorEl = document.getElementById(errorId);
  if (!errorEl) {
    errorEl = document.createElement("p");
    errorEl.id = errorId;
    errorEl.className = "field-error";
    errorEl.setAttribute("role", "alert");
  }
  errorEl.dataset.errorKey = errorKey;
  errorEl.textContent = message;

  if (field.type === "radio" || field.name === "channels") {
    const group = field.closest(".field-group");
    const grid = group?.querySelector(".choice-grid");
    grid?.classList.add("is-invalid");
    group?.querySelectorAll(`input[name="${field.name}"]`).forEach((input) => {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", errorId);
    });
    if (grid && !errorEl.parentElement) grid.insertAdjacentElement("afterend", errorEl);
    return;
  }

  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", errorId);
  const label = field.closest("label");
  if (field.type === "checkbox" && label?.classList.contains("consent")) {
    label.classList.add("is-invalid");
    if (!errorEl.parentElement) label.insertAdjacentElement("afterend", errorEl);
  } else if (label) {
    if (!errorEl.parentElement) label.appendChild(errorEl);
  } else if (!errorEl.parentElement) {
    field.insertAdjacentElement("afterend", errorEl);
  }
}

function clearStepErrors(container) {
  if (!container) return;
  container.querySelectorAll("input, textarea").forEach((field) => clearFieldError(field));
}

function validateSingleField(field) {
  if (!field || field.disabled) return true;
  if (field.name === "channels") {
    const anyChecked = Boolean(form.querySelector('input[name="channels"]:checked'));
    if (!anyChecked) {
      setFieldError(field, "onboarding.errChannels");
      return false;
    }
    clearFieldError(field);
    return true;
  }
  if (!field.required) return true;
  if (field.type === "radio") {
    const checked = form.querySelector(`input[name="${field.name}"]:checked`);
    if (!checked) {
      const radioKey = field.name === "service" ? "onboarding.errService" : "onboarding.errGoal";
      setFieldError(field, radioKey);
      return false;
    }
    clearFieldError(field);
    return true;
  }
  if (field.type === "checkbox") {
    if (!field.checked) {
      setFieldError(field, "onboarding.errConsent");
      return false;
    }
    clearFieldError(field);
    return true;
  }
  const trimmed = field.value.trim();
  if (field.type === "email") {
    if (!trimmed) {
      setFieldError(field, "onboarding.errEmailRequired");
      return false;
    }
    if (!isValidEmail(trimmed)) {
      setFieldError(field, "onboarding.errEmailInvalid");
      return false;
    }
    clearFieldError(field);
    return true;
  }
  if (!trimmed) {
    const keyMap = {
      name: "onboarding.errName",
      quickName: "onboarding.errName",
      project: "onboarding.errProject",
      quickProject: "onboarding.errQuickSummary"
    };
    setFieldError(field, keyMap[field.name] || "onboarding.errRequired");
    return false;
  }
  clearFieldError(field);
  return true;
}

function setNextButtonLabel(text) {
  const label = document.createElement("span");
  label.textContent = text;
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  nextButton.replaceChildren(label, " ", arrow);
}

function validateStep() {
  const container = activeMode === "quick" ? quickStep : steps[currentStep];
  if (!container) return true;
  const enabledFields = [...container.querySelectorAll("input:enabled, textarea:enabled")];
  const fields = enabledFields.filter((field) => field.required || field.name === "channels");
  const seenGroups = new Set();
  let firstInvalid = null;

  for (const field of fields) {
    if (field.type === "radio" || field.name === "channels") {
      if (seenGroups.has(field.name)) continue;
      seenGroups.add(field.name);
    }
    const ok = validateSingleField(field);
    if (!ok && !firstInvalid) firstInvalid = field;
  }

  if (firstInvalid) {
    status.textContent = "";
    status.className = "form-status";
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ block: "center" });
    return false;
  }
  return true;
}

function updatePrimaryActionLabel() {
  if (activeMode === "quick") {
    setNextButtonLabel(t("onboarding.quickSend", "Enviar consulta", "Send inquiry"));
    return;
  }
  const label = currentStep === steps.length - 1
    ? t("onboarding.send", "Enviar briefing", "Send briefing")
    : t("onboarding.continue", "Continuar", "Continue");
  setNextButtonLabel(label);
}

function updateStepTabs() {
  stepTabs.forEach((tab, index) => {
    const isCurrent = index === currentStep;
    const isReachable = index <= maxVisitedStep;
    tab.classList.toggle("is-current", isCurrent);
    tab.classList.toggle("is-visited", isReachable && !isCurrent);
    tab.disabled = !isReachable;
    tab.setAttribute("aria-disabled", String(!isReachable));
    if (isCurrent) tab.setAttribute("aria-current", "step");
    else tab.removeAttribute("aria-current");
  });
}

function showStep(index, focusHeading = true) {
  if (form.classList.contains("is-complete") || !steps.length) return;
  const clamped = Math.max(0, Math.min(steps.length - 1, index));
  currentStep = clamped;
  maxVisitedStep = Math.max(maxVisitedStep, clamped);
  if (contact) contact.hidden = true;
  if (reference) reference.hidden = true;
  if (booking) booking.hidden = true;
  steps.forEach((step, stepIndex) => step.classList.toggle("is-active", stepIndex === clamped));
  const percent = Math.round(((clamped + 1) / steps.length) * 100);
  const en = document.documentElement.lang === "en";
  progress.setAttribute("aria-label", t("onboarding.progress", "Progreso del briefing", "Briefing progress"));
  progress.setAttribute("aria-valuenow", String(percent));
  stepLabel.textContent = `${t("onboarding.step", "Paso", "Step")} ${clamped + 1} ${en ? "of" : "de"} ${steps.length}`;
  progressPercent.textContent = `${percent}%`;
  progressBar.style.transform = `scaleX(${percent / 100})`;
  updateStepTabs();
  backButton.hidden = activeMode === "quick" || clamped === 0;
  updatePrimaryActionLabel();
  status.textContent = "";
  status.className = "form-status";
  const heading = steps[clamped].querySelector("legend");
  if (focusHeading && activeMode === "full" && heading) {
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }
}

function setMode(nextMode, { focus = false, persist = true } = {}) {
  const target = nextMode === "full" ? "full" : "quick";
  if (target === "full" && activeMode === "quick") syncAllSharedFields("toFull");
  if (target === "quick" && activeMode === "full") syncAllSharedFields("toQuick");

  activeMode = target;
  modeTabs.forEach((tab) => {
    const selected = tab.dataset.mode === activeMode;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });

  if (quickStep) {
    quickStep.hidden = activeMode !== "quick";
    quickStep.classList.toggle("is-active", activeMode === "quick");
  }
  if (fullPanel) {
    fullPanel.hidden = activeMode !== "full";
  }

  if (contact) contact.hidden = true;
  if (reference) reference.hidden = true;
  if (booking) booking.hidden = true;
  backButton.hidden = activeMode === "quick" || currentStep === 0;
  updatePrimaryActionLabel();
  status.textContent = "";
  status.className = "form-status";

  if (activeMode === "full") {
    showStep(currentStep, focus);
  } else if (focus) {
    quickStep?.querySelector("legend")?.focus?.();
  }

  if (persist) saveDraft();
}

function resetClearConfirmation() {
  clearConfirmPending = false;
  window.clearTimeout(clearConfirmTimer);
  if (!clearDraftButton) return;
  clearDraftButton.classList.remove("is-confirming");
  clearDraftButton.dataset.i18n = "onboarding.clear";
  clearDraftButton.textContent = t("onboarding.clear", "Borrar respuestas guardadas", "Clear saved answers");
}

function showReceipt(result) {
  const en = document.documentElement.lang === "en";
  const code = /^WK-[A-F0-9]{12}$/.test(result?.reference) ? result.reference : "";
  if (reference) {
    reference.hidden = !code;
    reference.textContent = code ? (en ? "Reference " : "Referencia ") + code : "";
  }
  if (contact) {
    contact.hidden = result?.success === true;
    const link = contact.querySelector("a");
    if (link) link.href = "mailto:waikastudios@gmail.com" + (code ? "?subject=" + code : "");
  }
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
  const activeContainer = activeMode === "quick" ? quickStep : steps[currentStep];
  if (activeContainer) activeContainer.inert = Boolean(pending);
  if (pending) {
    if (booking) booking.hidden = !(activeMode === "full" && service() === "ai");
    nextButton.hidden = !result.retryable;
    if (result.retryable) setNextButtonLabel(en ? "Retry notification" : "Reintentar aviso");
    backButton.hidden = true;
  }
  status.focus({ preventScroll: true });
  status.scrollIntoView({ block: "center" });
}

function showCompletion(result) {
  lastReceipt = result;
  showReceipt(result);
  if (modeSwitch) modeSwitch.hidden = true;
  if (quickStep) { quickStep.classList.remove("is-active"); quickStep.hidden = true; }
  if (fullPanel) fullPanel.hidden = true;
  allFullSteps.forEach((step) => { step.classList.remove("is-active"); step.hidden = true; });
  progress.hidden = true;
  actions.hidden = true;
  if (metaRow) metaRow.hidden = true;
  if (clearDraftButton) clearDraftButton.hidden = true;
  form.classList.add("is-complete");
  const isAiFull = activeMode === "full" && service() === "ai";
  if (booking) booking.hidden = !isAiFull;
  if (followUp) followUp.hidden = isAiFull;
  status.dataset.i18n = activeMode === "quick" ? "onboarding.quickReceived" : "onboarding.received";
  status.textContent = activeMode === "quick"
    ? t("onboarding.quickReceived", "Gracias. Tu consulta se ha enviado correctamente. Te responderemos en menos de 24 horas laborables.", "Thank you. Your inquiry was sent successfully. We'll reply within 24 business hours.")
    : t("onboarding.received", "Gracias. Tu briefing se ha enviado correctamente. Revisaremos la información y nos pondremos en contacto contigo lo antes posible.", "Thank you. Your briefing was sent successfully. We'll review it and get back to you as soon as we can.");
  status.className = "form-status ok briefing-success";
  status.setAttribute("tabindex", "-1");
  status.focus({ preventScroll: true });
  form.scrollIntoView({ block: "start" });
}

openAgenda?.addEventListener("click", () => {
  if (!booking || booking.hidden || activeMode !== "full" || service() !== "ai" || !(lastReceipt?.success || lastReceipt?.crmAccepted)) return;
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
  if (!agenda.hidden) agenda.scrollIntoView({ block: "nearest" });
});

function answersFor(data) {
  if (data.service === "apps") return {
    Audiencia: (data.appUsers || "").trim(),
    Objetivo: "Aplicación a medida",
    Resultado_esperado: (data.appResult || "").trim(),
    Necesidades: "herramienta",
    Imprescindible: (data.features || "").trim(),
    Secciones: (data.workflow || "").trim(),
    Materiales: (data.appTools || "").trim() || "Sin indicar",
    Proceso: (data.workflow || "").trim(),
    Herramientas: (data.appTools || "").trim()
  };
  if (data.service === "social") return {
    Audiencia: (data.audience || "").trim(),
    Objetivo: "Redes sociales",
    Resultado_esperado: (data.socialGoal || "").trim(),
    Necesidades: "contenido",
    Imprescindible: (data.contentType || "").trim(),
    Secciones: (data.channels || []).join(", "),
    Materiales: (data.resources || "").trim(),
    Referencias: (data.profiles || "").trim(),
    Notas_visuales: (data.frequency || "").trim(),
    Redes: (data.channels || []).join(", "),
    Perfiles: (data.profiles || "").trim(),
    Frecuencia: (data.frequency || "").trim(),
    Formatos: (data.contentType || "").trim()
  };
  if (data.service === "ai") return {
    Audiencia: (data.aiUsers || "").trim(),
    Objetivo: data.useCase || "",
    Resultado_esperado: (data.result || "").trim(),
    Necesidades: "ia",
    Imprescindible: (data.task || "").trim(),
    Secciones: data.useCase || "",
    Materiales: (data.tools || "").trim(),
    Notas_visuales: (data.volume || "").trim(),
    Tarea: (data.task || "").trim(),
    Herramientas: (data.tools || "").trim(),
    Volumen: (data.volume || "").trim()
  };
  if (data.quick === "on") return {
    Audiencia: data.audience, Objetivo: data.goal, Resultado_esperado: data.success,
    Necesidades: "Consulta inicial", Imprescindible: "Por definir", Secciones: "Por definir", Materiales: "Por definir"
  };
  return {
    Audiencia: (data.audience || "").trim(),
    Objetivo: data.goal || "",
    Resultado_esperado: (data.success || "").trim(),
    Necesidades: (data.needs || []).join(", ") || "No indicadas",
    Imprescindible: (data.mustHave || "").trim(),
    Secciones: (data.sections || "").trim(),
    Materiales: (data.materials || "").trim(),
    Referencias: (data.referenceUrls || "").trim() || "No indicadas",
    Notas_visuales: (data.referenceNotes || "").trim() || "No indicadas"
  };
}

async function submitBriefing() {
  if (nextButton.disabled) return;
  nextButton.disabled = backButton.disabled = clearDraftButton.disabled = true;
  const data = readData();
  const activeContainer = activeMode === "quick" ? quickStep : steps[currentStep];
  if (activeContainer) activeContainer.inert = true;
  let challenge;
  try {
    challenge = await getFormChallenge();
    const remainingWait = challenge.issuedAt + challenge.minWaitMs - Date.now();
    if (remainingWait > 0) await new Promise((resolve) => window.setTimeout(resolve, remainingWait + 100));
  } catch {
    nextButton.disabled = backButton.disabled = clearDraftButton.disabled = false;
    if (activeContainer && !lastReceipt?.notificationPending) activeContainer.inert = false;
    showProblem(lastReceipt?.notificationPending ? lastReceipt : { message: t("onboarding.invalid", "No pudimos validar el formulario.", "We couldn't validate the form.") });
    return;
  }
  const lang = document.documentElement.lang === "en" ? "en" : "es";
  const trapValue = form.elements.namedItem("website")?.value || "";
  const selectedService = data.service || "web";
  const payload = activeMode === "quick"
    ? {
        mode: "quick",
        Idioma: lang,
        website: trapValue,
        formChallenge: challenge.token,
        submissionId,
        ...(entryPoint ? { Entrada: entryPoint } : {}),
        name: (data.quickName || "").trim(),
        email: (data.quickEmail || "").trim(),
        Proyecto: (data.quickProject || "").trim().replace(/[\r\n]+/g, " ").slice(0, 180),
        Negocio: (data.quickProject || "").trim(),
        Consentimiento: data.quickConsent ? "Sí" : "No",
        Origen: window.location.origin + window.location.pathname
      }
    : {
        mode: "full",
        website: trapValue,
        formChallenge: challenge.token,
        submissionId,
        ...(entryPoint ? { Entrada: entryPoint } : {}),
        ...(selectedService === "web" && example ? { Ejemplo: example } : {}),
        ...(selectedService === "web" && quoteSelection ? { Presupuesto: quoteSelection } : {}),
        name: (data.name || "").trim(),
        email: (data.email || "").trim(),
        Proyecto: (data.project || "").trim(),
        Negocio: (data.business || "").trim(),
        Servicio: selectedService,
        Idioma: lang,
        ...answersFor(data),
        Timing: (data.timing || "").trim() || "No indicado",
        Consentimiento: data.consent ? "Sí" : "No",
        Origen: window.location.origin + window.location.pathname
      };

  nextButton.disabled = true;
  backButton.disabled = true;
  const sendingText = activeMode === "quick"
    ? t("onboarding.quickSending", "Enviando tu consulta…", "Sending your inquiry…")
    : t("onboarding.sending", "Enviando tu briefing…", "Sending your briefing…");
  nextButton.textContent = sendingText;
  status.textContent = sendingText;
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
    if (activeContainer && !lastReceipt?.notificationPending) activeContainer.inert = false;
    updatePrimaryActionLabel();
    showProblem(lastReceipt || {});
  }
}

function handleAdvanceOrSubmit() {
  resetClearConfirmation();
  if (lastReceipt?.notificationPending) {
    if (lastReceipt.retryable) submitBriefing();
    return;
  }
  lastReceipt = null;
  if (!validateStep()) return;
  if (activeMode === "quick") {
    saveDraft();
    submitBriefing();
    return;
  }
  if (currentStep === steps.length - 1) {
    saveDraft();
    submitBriefing();
  } else {
    maxVisitedStep = Math.max(maxVisitedStep, currentStep + 1);
    showStep(currentStep + 1);
    saveDraft();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  handleAdvanceOrSubmit();
});
form.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.type === "checkbox" || target.type === "radio") return;
  event.preventDefault();
  handleAdvanceOrSubmit();
});

modeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    resetClearConfirmation();
    setMode(tab.dataset.mode, { focus: true, persist: true });
  });
});

stepTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetStep = Number(tab.dataset.stepTarget);
    if (!Number.isInteger(targetStep) || targetStep > maxVisitedStep || targetStep === currentStep) return;
    resetClearConfirmation();
    showStep(targetStep);
    saveDraft();
  });
});

backButton.addEventListener("click", () => {
  resetClearConfirmation();
  showStep(Math.max(0, currentStep - 1));
  saveDraft();
});

form.addEventListener("input", (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    if (target.name === "service") {
      selectRoute();
      showStep(currentStep, false);
    }
    syncSharedField(target.name);
    if (target.getAttribute("aria-invalid") === "true") validateSingleField(target);
  }
  resetClearConfirmation();
  saveDraft();
});

form.addEventListener("change", (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement) {
    if (target.name === "service") {
      selectRoute();
      showStep(currentStep, false);
    }
    syncSharedField(target.name);
    if (target.getAttribute("aria-invalid") === "true" || target.type === "radio" || target.type === "checkbox") {
      clearFieldError(target);
    }
  }
  resetClearConfirmation();
  saveDraft();
});
removeExample?.addEventListener("click", () => {
  example = undefined;
  renderExample();
  saveDraft();
});

clearDraftButton?.addEventListener("click", () => {
  if (!clearConfirmPending) {
    clearConfirmPending = true;
    clearDraftButton.classList.add("is-confirming");
    clearDraftButton.dataset.i18n = "onboarding.clearConfirm";
    clearDraftButton.textContent = t("onboarding.clearConfirm", "¿Seguro? Haz clic de nuevo para borrar", "Are you sure? Click again to clear");
    window.clearTimeout(clearConfirmTimer);
    clearConfirmTimer = window.setTimeout(resetClearConfirmation, 8000);
    return;
  }
  resetClearConfirmation();
  window.clearTimeout(draftExpiryTimer);
  try { localStorage.removeItem(storageKey); } catch {}
  quoteSelection = null;
  renderQuoteSelection();
  clearStepErrors(form);
  lastReceipt = null;
  nextButton.hidden = false;
  if (reference) reference.hidden = true;
  if (contact) contact.hidden = true;
  if (booking) booking.hidden = true;
  const agenda = document.querySelector("#agenda");
  if (agenda) {
    agenda.replaceChildren();
    agenda.hidden = true;
  }
  openAgenda?.setAttribute("aria-expanded", "false");
  form.reset();
  if (quickStep) quickStep.inert = false;
  allFullSteps.forEach((step) => { step.inert = false; });
  form.querySelectorAll("[aria-invalid]").forEach(field => {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  });
  selectRoute();
  submissionId = createSubmissionId();
  formChallenge = null;
  currentStep = 0;
  maxVisitedStep = 0;
  if (activeMode === "full") showStep(0, false);
  else updatePrimaryActionLabel();
  status.textContent = t("onboarding.cleared", "Se borraron las respuestas guardadas.", "Saved answers cleared.");
  status.className = "form-status";
});

document.addEventListener("waika:locale-change", () => {
  renderQuoteSelection();
  if (lastReceipt?.success) {
    showReceipt(lastReceipt);
  } else if (lastReceipt?.notificationPending) {
    showProblem(lastReceipt);
  } else if (activeMode === "full") {
    showStep(currentStep, false);
  } else {
    updatePrimaryActionLabel();
  }
  form.querySelectorAll(".field-error[data-error-key]").forEach((el) => {
    el.textContent = errorCopyFor(el.dataset.errorKey);
  });
  if (clearConfirmPending && clearDraftButton) {
    clearDraftButton.textContent = t("onboarding.clearConfirm", "¿Seguro? Haz clic de nuevo para borrar", "Are you sure? Click again to clear");
  }
});

document.addEventListener("waika:currency-change", () => {
  if (quoteSelection) quoteSelection.currency = window.waikaCurrency?.() || quoteSelection.currency;
  renderQuoteSelection();
});

restoreDraft();
applyIncomingParams();
selectRoute();
setMode(activeMode, { focus: false, persist: false });
if (lastReceipt?.notificationPending && (activeMode === "quick" || currentStep === steps.length - 1)) showProblem(lastReceipt);
else lastReceipt = null;
getFormChallenge().catch(() => {});
})();
