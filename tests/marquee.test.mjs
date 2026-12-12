import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script, createContext } from "node:vm";

const appSource = await readFile(new URL("../dist/app.js", import.meta.url), "utf8");

function createMarqueeHarness({
  reducedMotion = false,
  supportsIntersectionObserver = true,
  initialVisibilityState = "visible"
} = {}) {
  let now = 1000;
  let scrollY = 0;
  let nextRafId = 1;
  const rafQueue = new Map();
  let rafScheduledCount = 0;
  let rafCanceledCount = 0;
  const styleMutations = [];
  const docListeners = new Map();
  const winListeners = new Map();
  const motionListeners = [];
  const intersectionObservers = [];

  const addListener = (map, type, fn) => {
    if (!map.has(type)) map.set(type, []);
    map.get(type).push(fn);
  };
  const dispatch = (map, type, event = {}) => {
    for (const fn of map.get(type) || []) fn(event);
  };

  const makeTrack = (speed) => {
    let transform = "";
    const track = {
      dataset: { speed: String(speed) },
      firstElementChild: { getBoundingClientRect: () => ({ width: 500 }) },
      style: {
        get transform() { return transform; },
        set transform(value) {
          transform = value;
          styleMutations.push({ track, value });
        }
      }
    };
    return track;
  };

  const tracks = [makeTrack(-34), makeTrack(27)];
  const srOnly = { textContent: "Pausar movimiento" };
  const toggleListeners = new Map();
  const toggleAttrs = new Map([["aria-pressed", "false"]]);
  const motionToggle = {
    dataset: { i18nAria: "marquee.pause" },
    addEventListener: (type, fn) => addListener(toggleListeners, type, fn),
    setAttribute: (k, v) => toggleAttrs.set(k, v),
    getAttribute: (k) => toggleAttrs.get(k),
    querySelector: (sel) => (sel === ".sr-only" ? srOnly : null)
  };
  const marqueeClasses = new Set();
  const marquee = {
    classList: {
      toggle: (cls, force) => {
        if (force) marqueeClasses.add(cls);
        else marqueeClasses.delete(cls);
      },
      contains: (cls) => marqueeClasses.has(cls)
    },
    querySelector: (sel) => (sel === "[data-marquee-toggle]" ? motionToggle : null)
  };

  const motionPreference = {
    matches: reducedMotion,
    addEventListener: (type, fn) => {
      if (type === "change") motionListeners.push(fn);
    }
  };

  const document = {
    documentElement: { lang: "es" },
    visibilityState: initialVisibilityState,
    body: { classList: { remove() {}, toggle() { return false; } } },
    fonts: { ready: Promise.resolve() },
    querySelector: (sel) => (sel === "[data-marquee]" ? marquee : null),
    querySelectorAll: (sel) => (sel === "[data-marquee-track]" ? tracks : []),
    addEventListener: (type, fn) => addListener(docListeners, type, fn)
  };

  const window = {
    get scrollY() { return scrollY; },
    innerWidth: 1440,
    innerHeight: 900,
    devicePixelRatio: 1,
    matchMedia: (query) => {
      if (query === "(prefers-reduced-motion: reduce)") return motionPreference;
      return { matches: false, addEventListener() {} };
    },
    addEventListener: (type, fn) => addListener(winListeners, type, fn),
    scrollTo() {}
  };

  class MockResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  class MockIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.targets = [];
      intersectionObservers.push(this);
    }
    observe(target) {
      this.targets.push(target);
    }
    unobserve() {}
    disconnect() {}
  }

  const sandbox = {
    window,
    document,
    performance: { now: () => now },
    requestAnimationFrame: (cb) => {
      rafScheduledCount += 1;
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    },
    cancelAnimationFrame: (id) => {
      if (rafQueue.delete(id)) rafCanceledCount += 1;
    },
    ResizeObserver: MockResizeObserver,
    matchMedia: window.matchMedia,
    innerHeight: window.innerHeight,
    innerWidth: window.innerWidth,
    navigator: {},
    history: { pushState() {} },
    getComputedStyle: () => ({ paddingLeft: "0", paddingRight: "0" }),
    console
  };
  if (supportsIntersectionObserver) {
    sandbox.IntersectionObserver = MockIntersectionObserver;
    window.IntersectionObserver = MockIntersectionObserver;
  }

  const context = createContext(sandbox);
  try {
    new Script(appSource, { filename: "dist/app.js" }).runInContext(context);
  } catch (error) {
    if (supportsIntersectionObserver || error?.name !== "ReferenceError") {
      throw error;
    }
  }

  const marqueeObserver = intersectionObservers.find((obs) => obs.targets.includes(marquee) || obs.targets.includes(tracks[0]));

  const stepFrame = (dtMs = 16) => {
    now += dtMs;
    const entries = [...rafQueue.entries()];
    rafQueue.clear();
    for (const [, cb] of entries) cb(now);
    return entries.length;
  };

  const setIntersecting = (isIntersecting) => {
    assert.ok(marqueeObserver, "expected marquee IntersectionObserver to be registered");
    marqueeObserver.callback([{ target: marquee, isIntersecting }]);
  };

  const setDocumentHidden = (hidden) => {
    document.visibilityState = hidden ? "hidden" : "visible";
    dispatch(docListeners, "visibilitychange");
  };

  const clickPauseToggle = () => {
    dispatch(toggleListeners, "click");
  };

  const setReducedMotion = (matches) => {
    motionPreference.matches = matches;
    for (const fn of motionListeners) fn({ matches });
  };

  return {
    tracks,
    marquee,
    marqueeObserver,
    styleMutations,
    get rafPending() { return rafQueue.size; },
    get rafScheduledCount() { return rafScheduledCount; },
    get rafCanceledCount() { return rafCanceledCount; },
    setScrollY: (y) => { scrollY = y; },
    stepFrame,
    setIntersecting,
    setDocumentHidden,
    clickPauseToggle,
    setReducedMotion
  };
}

// 1. Offscreen on initial load: 0 rAF callbacks and 0 style mutations
{
  const h = createMarqueeHarness();
  assert.ok(h.marqueeObserver, "IntersectionObserver should observe marquee");
  assert.equal(h.marqueeObserver.options.threshold, 0);
  assert.equal(h.marqueeObserver.options.rootMargin, "100px 0px");
  assert.equal(h.rafScheduledCount, 0, "should not schedule rAF while offscreen on initial load");
  assert.equal(h.rafPending, 0);
  assert.equal(h.styleMutations.length, 0, "should not mutate styles while offscreen");

  // Explicitly report non-intersecting from observer
  h.setIntersecting(false);
  assert.equal(h.rafScheduledCount, 0);
  assert.equal(h.styleMutations.length, 0);

  // Enter viewport -> loop starts and mutates both tracks
  h.setIntersecting(true);
  assert.equal(h.rafPending, 1, "should schedule rAF when marquee enters viewport");
  assert.equal(h.stepFrame(16), 1);
  assert.equal(h.styleMutations.length, 2, "should update transform on both tracks when visible");
  assert.match(h.tracks[0].style.transform, /^translate3d\(-[\d.]+px, 0, 0\)$/);
  assert.match(h.tracks[1].style.transform, /^translate3d\(-[\d.]+px, 0, 0\)$/);

  // Leave viewport -> loop cancels and stops mutating
  const mutationsBeforeLeave = h.styleMutations.length;
  h.setIntersecting(false);
  assert.equal(h.rafPending, 0, "should cancel pending rAF when leaving viewport");
  assert.equal(h.stepFrame(16), 0, "no rAF callback should fire after leaving viewport");
  assert.equal(h.styleMutations.length, mutationsBeforeLeave);
}

// 2. No scroll-velocity spike on resume after scrolling while offscreen
{
  const h = createMarqueeHarness();
  h.setIntersecting(true);
  h.stepFrame(16);
  const parseOffset = (transform) => Number(transform.match(/translate3d\((-?[\d.]+)px/)[1]);
  const normalOffset1 = parseOffset(h.tracks[0].style.transform);
  h.stepFrame(16);
  const normalStep = Math.abs(parseOffset(h.tracks[0].style.transform) - normalOffset1);

  // Scroll far while offscreen
  h.setIntersecting(false);
  h.setScrollY(3000);
  h.setIntersecting(true);
  const offsetBeforeResume = parseOffset(h.tracks[0].style.transform);
  h.stepFrame(16);
  const resumeStep = Math.abs(parseOffset(h.tracks[0].style.transform) - offsetBeforeResume);
  assert.ok(
    Math.abs(resumeStep - normalStep) < 0.05,
    `resumed step (${resumeStep}) should match normal step (${normalStep}) without velocity spike`
  );
}

// 3. Document visibilitychange pauses when hidden and resumes only if visible
{
  const h = createMarqueeHarness();
  h.setIntersecting(true);
  assert.equal(h.rafPending, 1);

  h.setDocumentHidden(true);
  assert.equal(h.rafPending, 0, "should stop rAF when document tab becomes hidden");
  const mutationsWhileHidden = h.styleMutations.length;
  assert.equal(h.stepFrame(16), 0);
  assert.equal(h.styleMutations.length, mutationsWhileHidden);

  // Returning to visible tab resumes because marquee is intersecting
  h.setDocumentHidden(false);
  assert.equal(h.rafPending, 1, "should resume rAF when document tab becomes visible and marquee is intersecting");

  // If marquee leaves while tab is hidden, returning to visible tab keeps it stopped
  h.setDocumentHidden(true);
  h.setIntersecting(false);
  h.setDocumentHidden(false);
  assert.equal(h.rafPending, 0, "should remain stopped when tab becomes visible while marquee is offscreen");
}

// 4. User pause toggle and prefers-reduced-motion keep loop stopped on re-entry
{
  const h = createMarqueeHarness();
  h.setIntersecting(true);
  assert.equal(h.rafPending, 1);

  h.clickPauseToggle();
  assert.equal(h.rafPending, 0, "clicking pause toggle should stop rAF");

  // Leaving and re-entering viewport must not restart while paused
  h.setIntersecting(false);
  h.setIntersecting(true);
  h.setDocumentHidden(true);
  h.setDocumentHidden(false);
  assert.equal(h.rafPending, 0, "paused marquee must stay stopped on viewport/tab re-entry");

  // Resuming via toggle restarts when visible
  h.clickPauseToggle();
  assert.equal(h.rafPending, 1, "resuming toggle should restart rAF while visible");

  // Reduced motion stops loop and blocks restart on re-entry
  h.setReducedMotion(true);
  assert.equal(h.rafPending, 0, "enabling reduced motion should stop rAF");
  h.setIntersecting(false);
  h.setIntersecting(true);
  assert.equal(h.rafPending, 0, "reduced motion must keep loop stopped on viewport re-entry");

  // Turning reduced motion off restarts when visible and unpaused
  h.setReducedMotion(false);
  assert.equal(h.rafPending, 1, "disabling reduced motion should restart rAF while visible");
}

// 5. Fallback when IntersectionObserver is unavailable
{
  const h = createMarqueeHarness({ supportsIntersectionObserver: false });
  assert.equal(h.rafPending, 1, "should start rAF immediately when IntersectionObserver is unavailable");
  h.stepFrame(16);
  assert.equal(h.styleMutations.length, 2, "should mutate track transforms in fallback mode");
}

console.log("marquee visibility, pause, reduced-motion and fallback tests passed");
