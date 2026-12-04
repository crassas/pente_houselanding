/* Progressive enhancement shared by the Portuguese and English pages. */
(() => {
  "use strict";
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = navigator.connection;
  const previews = [...document.querySelectorAll("video[data-progressive-preview]")];
  const visible = new Set();
  const near = new Set();
  const canAnimate = () => !motion.matches && !connection?.saveData;
  const blocked = () => document.hidden || document.documentElement.classList.contains("lock") ||
    !!document.querySelector("dialog[open], #videoModal.open, #bookingDialog[aria-hidden='false']");
  function hydrate(video) {
    if (!video || video.dataset.mediaLoaded === "true") return;
    const sources = [...video.querySelectorAll("source[data-src]")];
    if (!sources.length) return;
    sources.forEach(source => { source.src = source.dataset.src; });
    video.dataset.mediaLoaded = "true";
    video.load();
  }
  function refresh() {
    const allowed = canAnimate() && !blocked();
    previews.forEach(video => {
      if (allowed && visible.has(video)) {
        hydrate(video);
        if (video.paused) video.play().catch(() => {});
      } else {
        video.pause();
        if (canAnimate() && near.has(video) && !document.hidden &&
            !document.documentElement.classList.contains("lock")) hydrate(video);
      }
    });
  }
  function watchVisibility(element, callback, options = {}) {
    if (!element) return;
    const margin = options.margin || 0;
    const threshold = options.threshold || 0;
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => callback(entry.isIntersecting && entry.intersectionRatio >= threshold));
      }, { rootMargin: margin + "px", threshold });
      observer.observe(element);
      return () => observer.disconnect();
    }
    let pending = false;
    const check = () => {
      pending = false;
      const rect = element.getBoundingClientRect();
      const w = Math.max(0, Math.min(rect.right, window.innerWidth + margin) - Math.max(rect.left, -margin));
      const h = Math.max(0, Math.min(rect.bottom, window.innerHeight + margin) - Math.max(rect.top, -margin));
      const ratio = rect.width * rect.height ? w * h / (rect.width * rect.height) : 0;
      callback(ratio > 0 && ratio >= threshold);
    };
    const schedule = () => {
      if (!pending) { pending = true; window.requestAnimationFrame(check); }
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }
  window.PentehouseProgressive = { hydrate, refresh, watchVisibility };
  previews.forEach(video => {
    watchVisibility(video, isNear => {
      if (isNear) near.add(video); else near.delete(video);
      refresh();
    }, { margin: 280 });
    watchVisibility(video, inView => {
      if (inView) visible.add(video); else visible.delete(video);
      refresh();
    }, { threshold: 0.25 });
  });
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener?.("change", refresh);
  connection?.addEventListener?.("change", refresh);
  if ("MutationObserver" in window) {
    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.querySelectorAll("dialog, #videoModal, #bookingDialog").forEach(modal =>
      observer.observe(modal, { attributes: true, attributeFilter: ["open", "class", "aria-hidden"] })
    );
  }
  // Content stays visible by default. Animate only on first entry, never block reading or keyboard access.
  if (!motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (!motion.matches) entry.target.classList.add("ph-scroll-enter");
      });
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
    document.querySelectorAll("main .reveal").forEach(element => {
      if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element);
    });
  }
})();
