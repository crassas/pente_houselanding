const cuts = document.getElementById("heroCuts");
const toggle = document.querySelector(".hero-cuts-toggle");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function syncMotion() {
  toggle.hidden = reducedMotion.matches;
  cuts.classList.toggle("is-rotating", !reducedMotion.matches);
}

toggle.addEventListener("click", () => {
  const paused = cuts.classList.toggle("is-paused");
  toggle.textContent = paused ? toggle.dataset.play : toggle.dataset.pause;
});
reducedMotion.addEventListener("change", syncMotion);
syncMotion();
