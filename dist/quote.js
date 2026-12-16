(() => {
  const builder = document.querySelector("[data-quote-builder]");
  if (!builder) return;

  const pageSlider = builder.querySelector("#quote-pages");
  const pageValue = builder.querySelector("#quote-pages-value");
  const totalOutput = builder.querySelector("#quote-total");
  const breakdown = builder.querySelector("#quote-breakdown");
  const cta = builder.querySelector("[data-quote-cta]");
  const eligible = builder.querySelector("[data-quote-guarantee]");
  const notEligible = builder.querySelector("[data-quote-not-eligible]");
  const addons = [...builder.querySelectorAll("input[data-price]")];
  const addonKeys = {
    admin: "quote.addon.admin",
    form: "quote.addon.form",
    chatbot: "quote.addon.chatbot",
    onboarding: "quote.addon.onboarding",
    signup: "quote.addon.signup",
    weekly: "quote.addon.weekly"
  };

  function translate(key, vars = {}) {
    let result = window.waikaTranslate?.(key) || key;
    for (const [name, value] of Object.entries(vars)) result = result.replaceAll(`{${name}}`, String(value));
    return result;
  }

  function locale() {
    return document.documentElement.lang === "en" ? "en-US" : "es-US";
  }

  function currentCurrency() {
    return window.waikaCurrency?.() === "EUR" ? "EUR" : "USD";
  }

  function quotePricing(currency = currentCurrency()) {
    return window.waikaQuotePricing?.(currency) || {
      base: 250,
      extraPage: 75,
      addons: { admin: 100, form: 45, chatbot: 180, onboarding: 90, signup: 55, weekly: 140 }
    };
  }

  function money(value, currency = currentCurrency()) {
    return window.waikaMoney?.(value, currency) || new Intl.NumberFormat(locale(), {
      style: "currency", currency, maximumFractionDigits: 0
    }).format(value);
  }

  function line(label, value, currency) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const amount = document.createElement("strong");
    name.textContent = label;
    amount.textContent = money(value, currency);
    item.append(name, amount);
    return item;
  }

  function preloadQuoteSelection() {
    const raw = new URL(window.location.href).searchParams.get("quote");
    if (!raw || raw.length > 1000) return;
    try {
      const selection = JSON.parse(raw);
      const pages = Number(selection?.pages);
      if (Number.isInteger(pages) && pages >= 1 && pages <= 10) {
        pageSlider.value = String(pages);
      }
      if (Array.isArray(selection?.addons)) {
        const chosenSet = new Set(selection.addons.filter((key) => Object.hasOwn(addonKeys, key)));
        addons.forEach((input) => { input.checked = chosenSet.has(input.value); });
      }
      const currency = String(selection?.currency || "").toUpperCase();
      if ((currency === "EUR" || currency === "USD") && window.waikaSetCurrency) {
        window.waikaSetCurrency(currency, { persist: true });
      }
    } catch {}
  }

  function update() {
    const currency = currentCurrency();
    const pricing = quotePricing(currency);
    const pageCount = Math.min(10, Math.max(1, Number(pageSlider.value) || 1));
    const chosen = addons.filter((input) => input.checked);
    const addonAmount = (input) => Object.hasOwn(pricing.addons, input.value)
      ? pricing.addons[input.value]
      : Number(input.dataset.price || 0);
    const extrasTotal = chosen.reduce((sum, input) => sum + addonAmount(input), 0);
    const basePrice = pricing.base;
    const pagePrice = (pageCount - 1) * pricing.extraPage;
    const total = basePrice + pagePrice + extrasTotal;
    const wordedCount = pageCount === 1
      ? translate("quote.onePage")
      : translate("quote.nPages", { count: pageCount });

    pageValue.textContent = wordedCount;
    totalOutput.textContent = money(total, currency);
    builder.querySelectorAll("[data-quote-option-price]").forEach((price) => {
      const optionInput = price.closest(".quote-option")?.querySelector("input[data-price]");
      const configured = optionInput ? addonAmount(optionInput) : Number(price.dataset.quoteOptionPrice);
      price.textContent = `+${money(configured, currency)}`;
    });

    const rows = [line(translate("quote.baseLine", { count: 1 }), basePrice, currency)];
    if (pageCount > 1) {
      rows.push(line(
        translate(pageCount === 2 ? "quote.extraPage" : "quote.extraPages", { count: pageCount - 1 }),
        pagePrice,
        currency
      ));
    }
    chosen.forEach((input) => rows.push(line(translate(addonKeys[input.value]), addonAmount(input), currency)));
    breakdown.replaceChildren(...rows);

    const hasGuarantee = pageCount === 1;
    eligible.hidden = !hasGuarantee;
    notEligible.hidden = hasGuarantee;
    cta.href = `/onboarding.html?quote=${encodeURIComponent(JSON.stringify({
      pages: pageCount,
      addons: chosen.map((input) => input.value),
      estimate: total,
      currency
    }))}`;
  }

  pageSlider.addEventListener("input", update);
  addons.forEach((input) => input.addEventListener("change", update));
  document.addEventListener("waika:locale-change", update);
  document.addEventListener("waika:currency-change", update);
  preloadQuoteSelection();
  update();
})();
