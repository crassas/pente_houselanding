/* Neve de Natal — camada reversível, ativa só entre 22/12/2026 e 06/01/2027.
   Apagar este ficheiro e a linha que o chama tira a neve sem tocar no resto. */
(function () {
  var now = Date.now();
  if (now < Date.parse('2026-12-22T00:00:00+00:00') || now >= Date.parse('2027-01-07T00:00:00+00:00')) return;
  if (document.querySelector('.neve-natal')) return;
  var cv = document.createElement('canvas');
  cv.className = 'neve-natal';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, flocos = [], raf = 0;
  function dimensionar() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 700 ? 55 : 110;
    flocos = [];
    for (var i = 0; i < n; i++) {
      var perto = Math.random() < 0.18;
      flocos.push({ x: Math.random() * W, y: Math.random() * H,
        r: perto ? 2.4 + Math.random() * 1.8 : 0.7 + Math.random() * 1.5,
        v: perto ? 26 + Math.random() * 16 : 13 + Math.random() * 14,
        fase: Math.random() * Math.PI * 2, balanco: 8 + Math.random() * 14,
        alfa: perto ? 0.35 + Math.random() * 0.25 : 0.45 + Math.random() * 0.45 });
    }
  }
  var ultimo = 0;
  function quadro(t) {
    raf = requestAnimationFrame(quadro);
    var dt = Math.min((t - ultimo) / 1000 || 0.016, 0.05); ultimo = t;
    ctx.clearRect(0, 0, W, H);
    ctx.shadowColor = 'rgba(90,105,120,.55)'; ctx.shadowBlur = 2;
    for (var i = 0; i < flocos.length; i++) {
      var f = flocos[i];
      f.y += f.v * dt; f.fase += dt * 0.7;
      if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
      var x = f.x + Math.sin(f.fase) * f.balanco * 0.35;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,252,246,' + f.alfa + ')'; ctx.fill();
    }
  }
  function ligado() {
    return !document.hidden &&
      !document.documentElement.classList.contains('motion-paused') &&
      !document.documentElement.classList.contains('calmo') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function sincronizar() {
    if (ligado() && !raf) { ultimo = 0; raf = requestAnimationFrame(quadro); }
    if (!ligado() && raf) { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  }
  dimensionar(); sincronizar();
  window.addEventListener('resize', dimensionar);
  document.addEventListener('visibilitychange', sincronizar);
  new MutationObserver(sincronizar).observe(document.documentElement,
    { attributes: true, attributeFilter: ['class'] });
})();
