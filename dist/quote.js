(() => {
  const builder = document.querySelector("[data-quote-builder]");
  if (!builder) return;

  const pageSlider = builder.querySelector("#quote-pages");
  const pageValue = builder.querySelector("#quote-pages-value");
  const totalOutputs = [...builder.querySelectorAll("#quote-total, [data-quote-sticky-total]")];
  const breakdowns = [...builder.querySelectorAll("#quote-breakdown, [data-quote-breakdown]")];
  const ctas = [...builder.querySelectorAll("[data-quote-cta]")];
  const eligibles = [...builder.querySelectorAll("[data-quote-guarantee]")];
  const notEligibles = [...builder.querySelectorAll("[data-quote-not-eligible]")];
  const inlineGuarantee = builder.querySelector("[data-quote-inline-guarantee]");
  const summary = builder.querySelector(".quote-summary");
  const stickyBar = builder.querySelector("[data-quote-sticky-bar]");
  const stickyToggle = builder.querySelector("[data-quote-sticky-toggle]");
  const stickyToggleLabel = builder.querySelector("[data-quote-sticky-toggle-label]");
  const stickyPanel = builder.querySelector("[data-quote-sticky-panel]");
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

  function money(value) {
    return window.waikaMoney?.(value) || new Intl.NumberFormat(locale(), {
      style: "currency", currency: "USD", maximumFractionDigits: 0
    }).format(value);
  }

  function line(label, value) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    const amount = document.createElement("strong");
    name.textContent = label;
    amount.textContent = money(value);
    item.append(name, amount);
    return item;
  }

  function setPanelOpen(open, { restoreFocus = false } = {}) {
    if (!stickyPanel || !stickyToggle) return;
    stickyPanel.hidden = !open;
    stickyToggle.setAttribute("aria-expanded", String(open));
    if (stickyToggleLabel) {
      const labelKey = open ? "quote.hideBreakdown" : "quote.viewBreakdown";
      stickyToggleLabel.dataset.i18n = labelKey;
      stickyToggleLabel.textContent = translate(labelKey);
    }
    if (!open && restoreFocus) stickyToggle.focus();
  }

  function update() {
    const pageCount = Math.min(10, Math.max(1, Number(pageSlider.value) || 1));
    const chosen = addons.filter((input) => input.checked);
    const prices = window.waikaPrices;
    const extrasTotal = chosen.reduce((sum, input) => sum + prices.extras[input.value], 0);
    const basePrice = prices.base;
    const pagePrice = (pageCount - 1) * prices.adicional;
    const total = basePrice + pagePrice + extrasTotal;
    const wordedCount = pageCount === 1
      ? translate("quote.onePage")
      : translate("quote.nPages", { count: pageCount });
    const formattedTotal = money(total);

    pageValue.textContent = wordedCount;
    totalOutputs.forEach((output) => { output.textContent = formattedTotal; });
    builder.querySelectorAll("[data-quote-option-price]").forEach((price) => {
      price.textContent = `+${money(Number(price.dataset.quoteOptionPrice))}`;
    });

    const rowData = [[translate("quote.baseLine", { count: 1 }), basePrice]];
    if (pageCount > 1) {
      rowData.push([
        translate(pageCount === 2 ? "quote.extraPage" : "quote.extraPages", { count: pageCount - 1 }),
        pagePrice
      ]);
    }
    chosen.forEach((input) => rowData.push([translate(addonKeys[input.value]), prices.extras[input.value]]));
    breakdowns.forEach((list) => {
      list.replaceChildren(...rowData.map(([label, value]) => line(label, value)));
    });

    const hasGuarantee = pageCount === 1;
    eligibles.forEach((el) => { el.hidden = !hasGuarantee; });
    notEligibles.forEach((el) => { el.hidden = hasGuarantee; });
    inlineGuarantee?.classList.toggle("is-not-eligible", !hasGuarantee);

    const href = `/onboarding.html?quote=${encodeURIComponent(JSON.stringify({
      pages: pageCount,
      addons: chosen.map((input) => input.value)
    }))}`;
    ctas.forEach((link) => { link.href = href; });
  }

  if (stickyBar && summary) {
    const mobileQuery = matchMedia("(max-width: 860px)");
    let frame = null;

    const updateStickyVisibility = () => {
      frame = null;
      const isCompact = mobileQuery.matches;
      const viewHeight = window.innerHeight;
      const builderRect = builder.getBoundingClientRect();
      const summaryRect = summary.getBoundingClientRect();
      const builderInView = builderRect.top < viewHeight - 80 && builderRect.bottom > 100;
      const summaryInView = summaryRect.top < viewHeight - 24 && summaryRect.bottom > 0;
      const shouldShow = isCompact && builderInView && !summaryInView;

      stickyBar.hidden = !shouldShow;
      document.body.classList.toggle("quote-bar-visible", shouldShow);
      if (!shouldShow && stickyPanel && !stickyPanel.hidden) setPanelOpen(false);
    };

    const scheduleSticky = () => {
      frame ??= requestAnimationFrame(updateStickyVisibility);
    };

    stickyToggle?.addEventListener("click", () => {
      setPanelOpen(Boolean(stickyPanel?.hidden));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && stickyPanel && !stickyPanel.hidden) {
        setPanelOpen(false, { restoreFocus: true });
      }
    });
    document.addEventListener("pointerdown", (event) => {
      if (stickyPanel && !stickyPanel.hidden && !stickyBar.contains(event.target)) {
        setPanelOpen(false);
      }
    });
    window.addEventListener("scroll", scheduleSticky, { passive: true });
    window.addEventListener("resize", scheduleSticky);
    mobileQuery.addEventListener("change", scheduleSticky);
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(scheduleSticky);
      ro.observe(builder);
      ro.observe(summary);
    }
    updateStickyVisibility();
  }

  pageSlider.addEventListener("input", update);
  addons.forEach((input) => input.addEventListener("change", update));
  document.addEventListener("waika:locale-change", update);
  document.addEventListener("waika:currency-change", update);
  update();
})();
