const header = document.querySelector("[data-header]");
const scenes = [...document.querySelectorAll("[data-scene], [data-stagger]")];
const horizontal = document.querySelector("[data-horizontal]");
const rail = document.querySelector("[data-rail]");
const railCurrent = document.querySelector("[data-rail-current]");
const railProgress = document.querySelector("[data-rail-progress]");
const form = document.querySelector("#project-form");
const status = document.querySelector("#form-status");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let prefersReducedMotion = motionPreference.matches;
motionPreference.addEventListener("change", (event) => { prefersReducedMotion = event.matches; });
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
}

function setMobileNav(open) {
  if (!menuToggle || !mobileNav) return;
  document.body.classList.toggle("menu-open", open);
  const en = document.documentElement.lang === "en";
  const label = open ? (en ? "Close menu" : "Cerrar menú") : (en ? "Open menu" : "Abrir menú");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", label);
  const text = menuToggle.querySelector(".sr-only");
  if (text) text.textContent = label;
  mobileNav.inert = !open;
}

setMobileNav(false);
menuToggle?.addEventListener("click", () => setMobileNav(!document.body.classList.contains("menu-open")));
document.addEventListener("waika:locale-change", () => setMobileNav(document.body.classList.contains("menu-open")));
mobileNav?.addEventListener("click", event => {
  if (event.target.closest("a")) setMobileNav(false);
});
document.addEventListener("pointerdown", event => {
  if (document.body.classList.contains("menu-open") && !mobileNav?.contains(event.target) && !menuToggle?.contains(event.target)) setMobileNav(false);
});
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
    setMobileNav(false);
    menuToggle?.focus();
  }
});
window.matchMedia("(min-width: 861px)").addEventListener("change", () => setMobileNav(false));

function initCoverflow() {
  const carousel = document.querySelector("[data-coverflow]");
  const viewport = carousel?.querySelector("[data-coverflow-viewport]");
  const cards = [...(carousel?.querySelectorAll("[data-coverflow-card]") || [])];
  const jumps = [...(carousel?.querySelectorAll("[data-coverflow-jump]") || [])];
  const current = carousel?.querySelector("[data-coverflow-current]");
  const useProject = document.querySelector("[data-use-project]");
  if (!carousel || !viewport || cards.length === 0) return;

  const state = { pos: 0, target: 0, width: 0, frame: null, drag: null, suppressClick: false, selected: 0 };
  const count = cards.length;
  const indexAt = (value) => ((Math.round(value) % count) + count) % count;

  const paint = () => {
    if (!state.width) return;
    const pitch = state.width * .7;
    cards.forEach((card, index) => {
      let offset = ((index - state.pos) % count + count) % count;
      if (offset > count / 2) offset -= count;
      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, .66);
      const tilt = Math.min(42 * ramp, 76) * Math.sign(offset);
      card.style.transform = `translateX(calc(-50% + ${offset * pitch}px)) translateZ(${-state.width * .34 * ramp}px) rotateY(${-tilt}deg)`;
      card.style.opacity = String(distance < 2.5 ? 1 : Math.max(0, 1 - (distance - 2.5) / .75));
      card.style.zIndex = String(100 - Math.round(distance * 10));
      card.style.pointerEvents = distance < 2.5 ? "auto" : "none";
    });

    const selected = indexAt(state.pos);
    if (selected !== state.selected || !cards[state.selected].classList.contains("is-active")) {
      state.selected = selected;
      cards.forEach((card, index) => {
        const active = index === selected;
        card.classList.toggle("is-active", active);
        card.tabIndex = active ? 0 : -1;
        card.setAttribute("aria-hidden", String(!active));
        card.setAttribute("aria-current", active ? "true" : "false");
      });
      jumps.forEach((button, index) => {
        const active = index === selected;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-current", active ? "true" : "false");
      });
      if (current) current.textContent = String(selected + 1).padStart(2, "0");
      if (useProject && cards[selected].dataset.example) {
        const target = new URL(useProject.href);
        target.searchParams.set("ejemplo", cards[selected].dataset.example);
        useProject.href = target.pathname + target.search;
        const selectedTitle = cards[selected].querySelector(".portfolio-card-info strong")?.textContent;
        if (selectedTitle) useProject.setAttribute("aria-description", selectedTitle);
      }
    }
  };

  const settle = (target) => {
    if (state.frame !== null) cancelAnimationFrame(state.frame);
    state.target = target;
    if (prefersReducedMotion) {
      state.pos = target;
      paint();
      return;
    }
    const step = () => {
      const remaining = target - state.pos;
      if (Math.abs(remaining) < .0005) {
        state.pos = target;
        state.frame = null;
        paint();
        return;
      }
      state.pos += remaining * .15;
      paint();
      state.frame = requestAnimationFrame(step);
    };
    state.frame = requestAnimationFrame(step);
  };

  const goTo = (index) => {
    const target = index + Math.round((state.target - index) / count) * count;
    settle(target);
  };
  const nudge = (amount) => settle(Math.round(state.target) + amount);

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (state.frame !== null) cancelAnimationFrame(state.frame);
    state.frame = null;
    // Capture only when dragging so taps still reach the link.
    state.target = state.pos;
    state.drag = { id: event.pointerId, x: event.clientX, pos: state.pos, moved: false };
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!state.drag || state.drag.id !== event.pointerId || !state.width) return;
    const delta = event.clientX - state.drag.x;
    if (!state.drag.moved) {
      if (Math.abs(delta) <= 7) return;
      viewport.setPointerCapture(event.pointerId);
      state.drag.moved = true;
    }
    state.pos = state.drag.pos - delta / (state.width * .7);
    state.target = state.pos;
    paint();
  });
  const endDrag = (event) => {
    if (!state.drag || state.drag.id !== event.pointerId) return;
    state.suppressClick = state.drag.moved;
    state.drag = null;
    settle(Math.round(state.pos));
    window.setTimeout(() => { state.suppressClick = false; }, 0);
  };
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); nudge(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); nudge(1); }
  });
  let wheelDelta = 0;
  let lastWheel = 0;
  viewport.addEventListener("wheel", event => {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    if (event.timeStamp - lastWheel > 180) wheelDelta = 0;
    lastWheel = event.timeStamp;
    if (!Number.isFinite(wheelDelta)) return;
    wheelDelta += event.deltaX * (event.deltaMode === 1 ? 16 : 1);
    if (Math.abs(wheelDelta) >= 38) {
      nudge(Math.sign(wheelDelta));
      wheelDelta = Infinity;
    }
  }, { passive: true });
  cards.forEach((card, index) => card.addEventListener("click", (event) => {
    if (state.suppressClick) { event.preventDefault(); return; }
    if (index !== state.selected || !card.classList.contains("is-active")) {
      event.preventDefault();
      goTo(index);
    }
  }));
  jumps.forEach((button) => button.addEventListener("click", () => {
    const targetIndex = Number(button.dataset.coverflowJump);
    if (Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < count) {
      goTo(targetIndex);
    }
  }));
  carousel.querySelector("[data-coverflow-prev]")?.addEventListener("click", () => nudge(-1));
  carousel.querySelector("[data-coverflow-next]")?.addEventListener("click", () => nudge(1));

  const measure = () => {
    state.width = cards[0].offsetWidth;
    paint();
  };
  measure();
  new ResizeObserver(measure).observe(viewport);
}

function initMarquee() {
  const tracks = [...document.querySelectorAll("[data-marquee-track]")];
  if (tracks.length === 0) return;
  const marquee = document.querySelector("[data-marquee]");
  const motionToggle = marquee?.querySelector("[data-marquee-toggle]");
  let paused = false;
  motionToggle?.addEventListener("click", () => {
    paused = !paused;
    const locale = document.documentElement.lang === "en" ? "en" : "es";
    const key = paused ? "marquee.resume" : "marquee.pause";
    motionToggle.setAttribute("aria-pressed", String(paused));
    motionToggle.dataset.i18nAria = key;
    motionToggle.querySelector(".sr-only").textContent = locale === "en"
      ? (paused ? "Resume motion" : "Pause motion")
      : (paused ? "Reanudar movimiento" : "Pausar movimiento");
    motionToggle.setAttribute("aria-label", motionToggle.querySelector(".sr-only").textContent);
    marquee.classList.toggle("is-motion-paused", paused);
    if (paused && animationFrame !== 0) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (!paused) {
      start();
    }
  });
  const states = tracks.map((track) => ({ track, offset: 0, width: 0, speed: Number(track.dataset.speed) || -30, direction: 1 }));
  let previousTime = performance.now();
  let previousScroll = window.scrollY;
  let scrollVelocity = 0;
  let animationFrame = 0;

  const measure = () => states.forEach((item) => {
    item.width = item.track.firstElementChild?.getBoundingClientRect().width || 0;
    if (item.speed > 0 && item.offset === 0) item.offset = -item.width;
  });
  measure();
  const observer = new ResizeObserver(measure);
  states.forEach(({ track }) => observer.observe(track));
  if (marquee) observer.observe(marquee);
  document.fonts?.ready.then(measure);

  const animate = (time) => {
    animationFrame = 0;
    if (prefersReducedMotion) return;
    const delta = Math.min((time - previousTime) / 1000, .05);
    const scrollDelta = window.scrollY - previousScroll;
    if (Math.abs(scrollDelta) > .1) {
      scrollVelocity += ((scrollDelta / Math.max(delta, .016)) - scrollVelocity) * .18;
      states.forEach((item) => { item.direction = scrollDelta < 0 ? -1 : 1; });
    } else {
      scrollVelocity *= .9;
    }
    previousScroll = window.scrollY;
    previousTime = time;
    const factor = 1 + Math.min(Math.abs(scrollVelocity) / 850, 2.5);

    states.forEach((item) => {
      if (!item.width || paused) return;
      item.offset += item.speed * item.direction * factor * delta;
      while (item.offset <= -item.width) item.offset += item.width;
      while (item.offset > 0) item.offset -= item.width;
      item.track.style.transform = `translate3d(${item.offset}px, 0, 0)`;
    });
    animationFrame = requestAnimationFrame(animate);
  };
  const start = () => {
    if (!prefersReducedMotion && !paused && animationFrame === 0) {
      previousTime = performance.now();
      animationFrame = requestAnimationFrame(animate);
    }
  };
  motionPreference.addEventListener("change", (event) => {
    if (event.matches && animationFrame !== 0) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (!event.matches) {
      start();
    }
  });
  start();
}

function initProjectPreview() {
  const box = document.querySelector(".muestra");
  if (!box) return;
  const screens = box.querySelectorAll(".muestra-web");
  if (screens.length < 2) return;
  const credits = box.querySelectorAll(".muestra-credito");
  let active = 0;
  function show(direction) {
    const focused = screens[active] === document.activeElement;
    const creditFocused = credits[active] === document.activeElement;
    screens[active].hidden = credits[active].hidden = true;
    active = (active + direction + screens.length) % screens.length;
    const screen = screens[active];
    screen.hidden = credits[active].hidden = false;
    if (focused) screen.focus({ preventScroll: true });
    if (creditFocused) credits[active].focus({ preventScroll: true });
    if (!prefersReducedMotion && screen.animate) {
      screen.animate([{ opacity: .46, transform: 'translateX(' + direction * 12 + 'px)' },
        { opacity: 1, transform: 'translateX(0)' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }
  box.querySelectorAll("[data-mover]").forEach(button => {
    button.hidden = false;
    button.addEventListener("click", () => show(Number(button.dataset.mover)));
  });
  box.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(event.key === "ArrowRight" ? 1 : -1);
  });
  let start;
  const display = box.querySelector(".pantalla");
  display.addEventListener("pointerdown", event => { if (event.isPrimary) start = event; });
  display.addEventListener("pointercancel", () => { start = null; });
  display.addEventListener("pointerup", event => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    show(dx > 0 ? -1 : 1);
    // Ignore only the synthetic click following this swipe.
    const suppress = e => e.preventDefault();
    display.addEventListener("click", suppress, { capture: true, once: true });
    setTimeout(() => display.removeEventListener("click", suppress, true), 350);
  });
}

function initHeadline() {
  const section = document.querySelector(".titular-animado");
  if (!section) return;
  const control = section.querySelector(".control-titular");
  const words = [...section.querySelectorAll(".palabra")];
  const marks = [...control.querySelectorAll(".marca")];
  let index = 0;
  let paused = false;
  let onscreen = true;
  let timer;
  function refresh() {
    clearInterval(timer);
    control.hidden = motionPreference.matches;
    if (paused || control.hidden || document.hidden || !onscreen) return;
    timer = setInterval(() => {
      const previous = index;
      index = (index + 1) % words.length;
      words.forEach((word, i) => {
        word.classList.toggle("anterior", i === previous);
        word.classList.toggle("actual", i === index);
        marks[i].classList.toggle("actual", i === index);
      });
    }, 2900);
  }
  control.addEventListener("click", () => {
    paused = !paused;
    control.classList.toggle("en-pausa", paused);
    const key = paused ? "headline.resume" : "headline.pause";
    control.dataset.i18nAria = key;
    control.setAttribute("aria-label", window.waikaTranslate(key));
    refresh();
  });
  const visibility = new IntersectionObserver(entries => {
    onscreen = entries[0].isIntersecting;
    refresh();
  });
  visibility.observe(section.querySelector(".titular-visual") || section.querySelector("h1"));
  document.addEventListener("visibilitychange", refresh);
  motionPreference.addEventListener("change", refresh);
  refresh();
}

function waikaTranslateSafe(key, fallbackEs, fallbackEn) {
  if (typeof window.waikaTranslate === "function") {
    const value = window.waikaTranslate(key);
    if (value && value !== key) return value;
  }
  return document.documentElement.lang === "en" ? (fallbackEn || fallbackEs) : fallbackEs;
}

function initWorkFilters() {
  const bar = document.querySelector("[data-work-filters]");
  const grid = document.querySelector(".work-grid");
  if (!bar || !grid) return;
  const cards = [...grid.querySelectorAll(".work-card")];
  const pills = [...bar.querySelectorAll("[data-filter-credito]")];
  const sectorSelect = bar.querySelector("[data-filter-sector]");
  const countEl = bar.querySelector("[data-work-count]");
  const emptyEl = document.querySelector("[data-work-empty]");
  const resetBtn = document.querySelector("[data-work-reset]");
  if (cards.length === 0) return;

  const allowedCreditos = new Set(pills.map(p => p.dataset.filterCredito));
  const allowedSectors = new Set(sectorSelect ? [...sectorSelect.options].map(o => o.value) : ["all"]);
  const params = new URLSearchParams(window.location.search);
  let activeCredito = allowedCreditos.has(params.get("credito")) ? params.get("credito") : "all";
  let activeSector = allowedSectors.has(params.get("sector")) ? params.get("sector") : "all";

  const syncUrl = () => {
    const nextUrl = new URL(window.location.href);
    if (activeCredito === "all") nextUrl.searchParams.delete("credito");
    else nextUrl.searchParams.set("credito", activeCredito);
    if (activeSector === "all") nextUrl.searchParams.delete("sector");
    else nextUrl.searchParams.set("sector", activeSector);
    history.replaceState(null, "", nextUrl.pathname + nextUrl.search + nextUrl.hash);
  };

  const updateCount = (visible) => {
    if (!countEl) return;
    const total = cards.length;
    const key = total === 1 ? "work.countShowingOne" : "work.countShowing";
    const template = waikaTranslateSafe(
      key,
      total === 1 ? "Mostrando {visible} de {total} proyecto" : "Mostrando {visible} de {total} proyectos",
      total === 1 ? "Showing {visible} of {total} project" : "Showing {visible} of {total} projects"
    );
    countEl.textContent = template.replace("{visible}", String(visible)).replace("{total}", String(total));
  };

  const apply = (pushUrl = false) => {
    let visible = 0;
    cards.forEach((card) => {
      const matchCredito = activeCredito === "all" || card.dataset.credito === activeCredito;
      const matchSector = activeSector === "all" || card.dataset.sector === activeSector;
      const matches = matchCredito && matchSector;
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    pills.forEach((pill) => {
      const active = pill.dataset.filterCredito === activeCredito;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-pressed", String(active));
    });
    if (sectorSelect && sectorSelect.value !== activeSector) sectorSelect.value = activeSector;
    grid.classList.toggle("is-filtered", activeCredito !== "all" || activeSector !== "all");
    if (emptyEl) emptyEl.hidden = visible > 0;
    updateCount(visible);
    if (pushUrl) syncUrl();
  };

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCredito = pill.dataset.filterCredito || "all";
      apply(true);
    });
  });

  sectorSelect?.addEventListener("change", () => {
    activeSector = sectorSelect.value || "all";
    apply(true);
  });

  resetBtn?.addEventListener("click", () => {
    activeCredito = "all";
    activeSector = "all";
    apply(true);
  });

  document.addEventListener("waika:locale-change", () => {
    const visible = cards.filter(card => !card.hidden).length;
    updateCount(visible);
  });

  apply(false);
}

function initWorkDrawer() {
  const drawer = document.querySelector("#work-drawer");
  if (!drawer || typeof drawer.showModal !== "function") return;
  const badgeEl = drawer.querySelector("[data-drawer-badge]");
  const closeBtn = drawer.querySelector("[data-drawer-close]");
  const titleEl = drawer.querySelector("[data-drawer-title]");
  const subtitleEl = drawer.querySelector("[data-drawer-subtitle]");
  const imgEl = drawer.querySelector("[data-drawer-img]");
  const summaryEl = drawer.querySelector("[data-drawer-summary]");
  const tagsEl = drawer.querySelector("[data-drawer-tags]");
  const similarLink = drawer.querySelector("[data-drawer-similar]");
  const visitLink = drawer.querySelector("[data-drawer-visit]");

  let activeCard = null;
  let lastTrigger = null;

  const populate = (card) => {
    const en = document.documentElement.lang === "en";
    const slug = card.dataset.slug || card.id.replace(/^proyecto-/, "");
    const siteLink = card.querySelector(".work-site");
    const disclosure = card.querySelector(".work-disclosure");
    const title = card.querySelector(".work-card-meta strong")?.textContent?.trim() || "";
    const small = card.querySelector(".work-card-meta small");
    const subtitle = (en ? small?.dataset.descripcionEn : small?.dataset.descripcionEs) || small?.textContent?.trim() || "";
    const img = card.querySelector("figure img");
    const summary = (en ? card.dataset.resumenEn : card.dataset.resumenEs) || "";
    const rawTags = (en ? card.dataset.alcanceEn : card.dataset.alcanceEs) || "";
    const tags = rawTags.split("|").map(t => t.trim()).filter(Boolean);

    if (badgeEl) {
      const badgeKey = disclosure?.dataset.i18n;
      badgeEl.textContent = badgeKey
        ? waikaTranslateSafe(badgeKey, disclosure?.textContent?.trim() || "", disclosure?.textContent?.trim() || "")
        : (disclosure?.textContent?.trim() || "");
    }
    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;
    if (imgEl && img) {
      imgEl.src = img.currentSrc || img.getAttribute("src") || "";
      imgEl.alt = (en ? img.dataset.altEn : img.dataset.altEs) || img.alt || title;
    }
    if (summaryEl) summaryEl.textContent = summary;
    if (tagsEl) {
      tagsEl.replaceChildren(...tags.map((tag) => {
        const span = document.createElement("span");
        span.className = "work-drawer-tag";
        span.textContent = tag;
        return span;
      }));
    }
    if (similarLink) {
      similarLink.href = "/onboarding.html?ref=" + encodeURIComponent(slug);
    }
    if (visitLink && siteLink) {
      visitLink.href = siteLink.href;
    }
  };

  document.querySelectorAll(".work-card .work-site").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const card = link.closest(".work-card");
      if (!card) return;
      event.preventDefault();
      activeCard = card;
      lastTrigger = link;
      populate(card);
      drawer.showModal();
    });
  });

  closeBtn?.addEventListener("click", () => drawer.close());
  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });
  drawer.addEventListener("close", () => {
    const target = lastTrigger;
    activeCard = null;
    if (target && typeof target.focus === "function") target.focus();
  });
  document.addEventListener("waika:locale-change", () => {
    if (drawer.open && activeCard) populate(activeCard);
  });
}

initHeadline();
initProjectPreview();
initCoverflow();
initMarquee();
initWorkFilters();
initWorkDrawer();
function updateHorizontalRail() {
  if (!horizontal || !rail) return;
  if (prefersReducedMotion || window.innerWidth <= 1180 || window.innerHeight <= 920) {
    horizontal.style.height = "auto";
    rail.style.transform = "none";
    updateNativeRailProgress();
    return;
  }

  horizontal.style.removeProperty("height");
  const rect = horizontal.getBoundingClientRect();
  const travel = horizontal.offsetHeight - window.innerHeight;
  const progress = clamp(-rect.top / travel, 0, 1);
  const sticky = horizontal.querySelector(".horizontal-sticky");
  const stickyStyle = sticky ? getComputedStyle(sticky) : null;
  const sidePadding = stickyStyle
    ? parseFloat(stickyStyle.paddingLeft) + parseFloat(stickyStyle.paddingRight)
    : 0;
  const visibleWidth = window.innerWidth - sidePadding;
  const maxShift = Math.max(0, rail.scrollWidth - visibleWidth);
  rail.style.transform = `translate3d(${-maxShift * progress}px, 0, 0)`;
  if (railProgress) railProgress.style.transform = `scaleX(${progress})`;
  if (railCurrent) railCurrent.textContent = String(Math.min(5, Math.floor(progress * 5) + 1)).padStart(2, "0");
}

function updateNativeRailProgress() {
  if (!rail || !railCurrent || !railProgress) return;
  const maxScroll = Math.max(rail.scrollWidth - rail.clientWidth, 0);
  const fraction = maxScroll ? clamp(rail.scrollLeft / maxScroll, 0, 1) : 0;
  const current = Math.min(5, Math.round(fraction * 4) + 1);
  railCurrent.textContent = String(current).padStart(2, "0");
  railProgress.style.transform = `scaleX(${current / 5})`;
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.04 });

scenes.forEach(scene => observer.observe(scene));

const reveal = new IntersectionObserver(entries => {
  let slot = 0;
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const element = entry.target;
    reveal.unobserve(element);
    if (prefersReducedMotion || element.matches(":focus-within")) continue;
    element.style.animationDelay = Math.min(slot++ * 55, 165) + "ms";
    element.classList.add("en-vista");
  }
}, { threshold: .06 });
document.querySelectorAll(".work-card, .app-item, .faq-list details, .home-faq-item, .portfolio-heading")
  .forEach(element => reveal.observe(element));

function onScroll() {
  updateHeader();
  updateHorizontalRail();
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => { updateHorizontalRail(); });
rail?.addEventListener("scroll", updateNativeRailProgress, { passive: true });
onScroll();
