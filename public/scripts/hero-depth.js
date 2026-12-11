(() => {
  const stage = document.querySelector("[data-depth-stage]");
  const toggle = stage.querySelector("[data-depth-toggle]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  const storageKey = "pentehouse-hero-motion-paused";
  let paused = false;
  try { paused = sessionStorage.getItem(storageKey) === "true"; } catch {}

  let frame = 0;
  let geometry;
  let pointerX = 0;
  let pointerY = 0;
  let inView = true;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function draw() {
    frame = 0;
    const scrollY = window.scrollY;
    if (!geometry) {
      const { top, height } = stage.getBoundingClientRect();
      geometry = { top: top + scrollY, height };
    }

    const progress = clamp((scrollY - geometry.top) / geometry.height, 0, 1);
    stage.style.setProperty("--depth-shift", progress.toFixed(3));
    stage.style.setProperty("--depth-pointer-x", pointerX.toFixed(3));
    stage.style.setProperty("--depth-pointer-y", pointerY.toFixed(3));
  }

  function schedule() {
    if (inView && !paused && !reducedMotion.matches && !frame) {
      frame = requestAnimationFrame(draw);
    }
  }

  function measureAgain() {
    geometry = null;
    schedule();
  }

  function applyPreference() {
    const still = paused || reducedMotion.matches;
    stage.classList.toggle("is-depth-paused", still);
    toggle.setAttribute("aria-pressed", String(still));
    toggle.setAttribute("aria-disabled", String(reducedMotion.matches));

    if (still) {
      cancelAnimationFrame(frame);
      frame = 0;
      pointerX = 0;
      pointerY = 0;
    } else {
      measureAgain();
    }
    stage.dispatchEvent(new Event("hero-motion-change"));
  }

  toggle.addEventListener("click", () => {
    if (reducedMotion.matches) return;
    paused = !paused;
    try { sessionStorage.setItem(storageKey, String(paused)); } catch {}
    applyPreference();
  });
  stage.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || event.pointerType !== "mouse" || paused || reducedMotion.matches) return;
    pointerX = clamp(event.clientX / window.innerWidth * 2 - 1, -1, 1);
    pointerY = clamp(event.clientY / window.innerHeight * 2 - 1, -1, 1);
    schedule();
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    schedule();
  }, { passive: true });

  if ("ResizeObserver" in window) new ResizeObserver(measureAgain).observe(stage);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }).observe(stage);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measureAgain);
  reducedMotion.addEventListener("change", applyPreference);
  toggle.hidden = false;
  applyPreference();
})();
