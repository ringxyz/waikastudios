(() => {
const form = document.querySelector("#briefing-form");
const allSteps = [...form.querySelectorAll(".briefing-step")];
let steps = [];
const service = () => form.elements.namedItem("service").value;
const booking = form.querySelector(".ai-booking");
const openAgenda = document.querySelector("#show-agenda");
function selectRoute() {
  const route = service();
  steps = allSteps.filter(step => {
    const key = step.dataset.route;
    step.disabled = Boolean(key && key !== "start" && key !== route);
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
const quoteCard = document.querySelector("#briefing-quote");
const quoteKicker = document.querySelector("#briefing-quote-kicker");
const quotePagesLabel = document.querySelector("#briefing-quote-pages");
const quoteFeaturesLabel = document.querySelector("#briefing-quote-features");
const quoteMetaLabel = document.querySelector("#briefing-quote-meta");
const quoteTotalLabel = document.querySelector("#briefing-quote-total");
const quoteCurrencyLabel = document.querySelector("#briefing-quote-currency");
const quoteCaption = document.querySelector("#briefing-quote-caption");
const quotePolicy = document.querySelector("#briefing-quote-policy");
const quoteEditLink = document.querySelector("#briefing-quote-edit");
const quoteRemoveButton = document.querySelector("#briefing-quote-remove");
const storageKey = "waika-briefing-draft-v1";
const deliveryEndpoint = "/api/briefing";
const challengeEndpoint = "/api/form-challenge";
const draftLifetimeMs = 48 * 60 * 60 * 1000;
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

function activeCurrency() {
  return window.waikaCurrency?.() === "EUR" ? "EUR" : "USD";
}

function normalizeCurrency(code) {
  const upper = String(code || "").toUpperCase();
  if (upper === "EUR" || upper === "USD") return upper;
  return activeCurrency();
}

function quotePricing(currency = activeCurrency()) {
  return window.waikaQuotePricing?.(currency) || {
    base: 250,
    extraPage: 75,
    addons: quotePrices
  };
}

function formatQuoteMoney(value, currency = activeCurrency()) {
  const en = document.documentElement.lang === "en";
  return window.waikaMoney?.(value, currency) || new Intl.NumberFormat(en ? "en-US" : "es-ES", {
    style: "currency", currency, maximumFractionDigits: 0
  }).format(value);
}

function normalizeQuoteSelection(selection) {
  const pages = Number(selection?.pages);
  if (!Number.isInteger(pages) || pages < 1 || pages > 10 || !Array.isArray(selection?.addons)) return null;
  return {
    pages,
    addons: [...new Set(selection.addons)].filter((key) => Object.hasOwn(quotePrices, key)),
    currency: normalizeCurrency(selection?.currency)
  };
}

function computeQuoteSnapshot(selection) {
  if (!selection) return null;
  const currency = activeCurrency();
  const pricing = quotePricing(currency);
  const { pages, addons } = selection;
  const estimate = pricing.base
    + ((pages - 1) * pricing.extraPage)
    + addons.reduce((sum, key) => sum + (Object.hasOwn(pricing.addons, key) ? pricing.addons[key] : quotePrices[key]), 0);
  const featuresText = addons.length
    ? addons.map((key) => t(quoteAddonNames[key], key, key)).join(", ")
    : t("quote.briefNoExtras", "Sin extras seleccionados", "No extras selected");
  const formattedEstimate = formatQuoteMoney(estimate, currency);
  const summary = [
    `${t("quote.briefPages", "Páginas", "Pages")}: ${pages}`,
    `${t("quote.briefExtras", "Funciones", "Features")}: ${featuresText}`,
    `${t("quote.briefEstimate", "Estimación orientativa", "Indicative estimate")}: ${formattedEstimate} (${currency})`
  ].join(" | ");
  return { pages, addons, currency, estimate, featuresText, formattedEstimate, summary };
}

function renderQuoteSelection() {
  if (!quoteCard) return;
  quoteCard.hidden = !quoteSelection || service() !== "web";
  if (!quoteSelection) return;

  const snapshot = computeQuoteSnapshot(quoteSelection);
  quoteSelection.currency = snapshot.currency;
  quoteKicker.textContent = t(
    "quote.briefKicker",
    "Tu selección del presupuestador",
    "Your quote-builder selection"
  );
  quotePagesLabel.textContent = `${t("quote.briefPages", "Páginas", "Pages")}: ${snapshot.pages}`;
  quoteFeaturesLabel.textContent = `${t("quote.briefExtras", "Funciones", "Features")}: ${snapshot.featuresText}`;
  if (quoteMetaLabel) {
    quoteMetaLabel.textContent = t(
      "quote.briefMeta",
      "Se enviará adjunto de forma estructurada, separado de tus notas.",
      "Attached as structured data, separate from your notes."
    );
  }
  quoteTotalLabel.textContent = snapshot.formattedEstimate;
  if (quoteCurrencyLabel) {
    quoteCurrencyLabel.textContent = t(
      "quote.briefCurrency",
      `${snapshot.currency} · tarifa orientativa`,
      `${snapshot.currency} · indicative rate`
    );
  }
  quoteCaption.textContent = t(
    "quote.briefCaption",
    "Estimación orientativa; confirmaremos el alcance antes de preparar la propuesta.",
    "Indicative estimate; we will confirm the scope before preparing your proposal."
  );
  if (quotePolicy) {
    quotePolicy.textContent = t(
      "quote.currencyPolicy",
      "Precios base en USD; estimación en EUR a 1 USD ≈ 0,92 EUR. El importe final y la divisa se confirman por escrito.",
      "Base prices in USD; EUR estimate at 1 USD ≈ 0.92 EUR. Final amount and currency are confirmed in writing."
    );
  }
  if (quoteEditLink) {
    quoteEditLink.textContent = t("quote.briefEdit", "Editar presupuesto ↗", "Edit quote ↗");
    quoteEditLink.href = `/planes?quote=${encodeURIComponent(JSON.stringify({
      pages: snapshot.pages,
      addons: snapshot.addons,
      currency: snapshot.currency
    }))}`;
  }
  if (quoteRemoveButton) {
    quoteRemoveButton.textContent = t("quote.briefRemove", "Quitar estimación", "Remove estimate");
  }
}

async function getFormChallenge() {
  if (formChallenge && Date.now() < formChallenge.expiresAt - 60_000) return formChallenge;
  const response = await fetch(challengeEndpoint, {
    method: "GET",
    headers: { Accept: "application/json", "Accept-Language": document.documentElement.lang === "en" ? "en" : "es" },
    credentials: "same-origin",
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
    if (key === "needs" || key === "channels") {
      (data[key] ??= []).push(value);
    } else if (key !== "consent") data[key] = value;
  });
  data.consent = form.elements.namedItem("consent")?.checked === true;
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
    localStorage.setItem(storageKey, JSON.stringify({ version: 2, savedAt, submissionId, data: readData(), quoteSelection }));
    scheduleDraftExpiry(savedAt + draftLifetimeMs);
  } catch {}
}

function restoreDraft() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey) || "null"); } catch {}
  if (!saved) return;
  if (!saved.version || !saved.savedAt || Date.now() - saved.savedAt > draftLifetimeMs || !saved.data) {
    try { localStorage.removeItem(storageKey); } catch {}
    return;
  }
  scheduleDraftExpiry(saved.savedAt + draftLifetimeMs);
  if (/^[0-9a-f-]{36}$/i.test(saved.submissionId || "")) submissionId = saved.submissionId;
  quoteSelection = normalizeQuoteSelection(saved.quoteSelection);
  renderQuoteSelection();
  Object.entries(saved.data).forEach(([key, value]) => {
    if (key === "needs" || key === "channels") {
      if (Array.isArray(value)) form.querySelectorAll(`[name="${key}"]`).forEach(input => { input.checked = value.includes(input.value); });
    } else if (key === "consent") {
      const consent = form.elements.namedItem("consent");
      if (consent) consent.checked = value;
    } else {
      const field = form.elements.namedItem(key);
      if (field && "value" in field) field.value = value;
    }
  });
}

function importQuoteSelection() {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get("quote");
  if (!raw || raw.length > 1000) return;

  try {
    const selection = JSON.parse(raw);
    const normalized = normalizeQuoteSelection(selection);
    if (!normalized) return;
    quoteSelection = normalized;
    form.elements.namedItem("service").value = "web";
    selectRoute();
    const requestedCurrency = String(selection?.currency || "").toUpperCase();
    if ((requestedCurrency === "EUR" || requestedCurrency === "USD") && window.waikaSetCurrency) {
      window.waikaSetCurrency(requestedCurrency, { persist: true });
    }
    renderQuoteSelection();
    saveDraft();
  } catch {
  } finally {
    url.searchParams.delete("quote");
    const search = url.searchParams.toString();
    history.replaceState(null, "", `${url.pathname}${search ? `?${search}` : ""}${url.hash}`);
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
  currentStep = index;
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
    (invalid || required.find((field) => field.type === "radio"))?.focus();
    return false;
  }
  return true;
}

function showCompletion() {
  allSteps.forEach((step) => { step.classList.remove("is-active"); step.hidden = true; });
  progress.hidden = true;
  actions.hidden = true;
  saveNote.hidden = true;
  form.classList.add("is-complete");
  clearDraftButton.hidden = true;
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
  if (booking.hidden || !form.classList.contains("is-complete")) return;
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
  let challenge;
  try {
    challenge = await getFormChallenge();
    const remainingWait = challenge.issuedAt + challenge.minWaitMs - Date.now();
    if (remainingWait > 0) await new Promise((resolve) => window.setTimeout(resolve, remainingWait + 100));
  } catch {
    nextButton.disabled = backButton.disabled = clearDraftButton.disabled = false;
    status.textContent = t("onboarding.invalid", "No pudimos validar el formulario. Recarga la página e inténtalo de nuevo.", "We couldn't validate the form. Reload the page and try again.");
    status.className = "form-status error";
    return;
  }
  const quoteSnapshot = data.service === "web" ? computeQuoteSnapshot(quoteSelection) : null;
  const payload = {
    website: data.website || "",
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
    Origen: window.location.origin + window.location.pathname,
    Presupuesto_resumen: quoteSnapshot ? quoteSnapshot.summary : "",
    Presupuesto_paginas: quoteSnapshot ? String(quoteSnapshot.pages) : "",
    Presupuesto_funciones: quoteSnapshot ? quoteSnapshot.featuresText : "",
    Presupuesto_estimacion: quoteSnapshot ? quoteSnapshot.formattedEstimate : "",
    Presupuesto_divisa: quoteSnapshot ? quoteSnapshot.currency : ""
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
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error(result.message || "No se pudo entregar el briefing.");
    try { localStorage.removeItem(storageKey); } catch {}
    showCompletion();
  } catch (error) {
    formChallenge = null;
    nextButton.disabled = clearDraftButton.disabled = false;
    backButton.disabled = false;
    setNextButtonLabel(t("onboarding.send", "Enviar briefing", "Send briefing"));
    status.textContent = error?.message || t("onboarding.error", "No pudimos enviarlo. Revisa la conexión e inténtalo de nuevo; tus respuestas siguen guardadas.", "We couldn't send it. Check your connection and try again; your answers are still saved.");
    status.className = "form-status error";
  }
}

nextButton.addEventListener("click", () => {
  if (!validateStep()) return;
  saveDraft();
  if (currentStep === steps.length - 1) submitBriefing();
  else showStep(currentStep + 1);
});
backButton.addEventListener("click", () => showStep(Math.max(0, currentStep - 1)));
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", event => {
  if (event.target.name === "service") {
    selectRoute();
    showStep(0, false);
  }
  saveDraft();
});
clearDraftButton?.addEventListener("click", () => {
  window.clearTimeout(draftExpiryTimer);
  try { localStorage.removeItem(storageKey); } catch {}
  quoteSelection = null;
  renderQuoteSelection();
  form.reset();
  selectRoute();
  submissionId = createSubmissionId();
  formChallenge = null;
  showStep(0);
  status.textContent = document.documentElement.lang === "en" ? "Saved answers cleared." : "Se borraron las respuestas guardadas.";
});
quoteRemoveButton?.addEventListener("click", () => {
  quoteSelection = null;
  renderQuoteSelection();
  saveDraft();
});
document.addEventListener("waika:locale-change", () => {
  renderQuoteSelection();
  showStep(currentStep, false);
});
document.addEventListener("waika:currency-change", () => {
  if (quoteSelection) {
    quoteSelection.currency = activeCurrency();
    saveDraft();
  }
  renderQuoteSelection();
});
restoreDraft();
selectRoute();
importQuoteSelection();
showStep(0, false);
getFormChallenge().catch(() => {});
})();
