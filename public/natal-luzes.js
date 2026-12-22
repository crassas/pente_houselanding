/* Pente House — luzinhas de árvore de Natal a enrolar pelos lados com luz.
   Camada reversível, ativa só entre 22/12/2026 e 06/01/2027. */
(function () {
  var now = Date.now();
  if (now < Date.parse('2026-12-22T00:00:00+00:00') || now >= Date.parse('2027-01-07T00:00:00+00:00')) return;
  var hero = document.querySelector('.hero');
  if (!hero || hero.querySelector('.natal-luzes-pente')) return;

  var style = document.createElement('style');
  style.textContent =
    '.natal-luzes-pente{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}' +
    '.natal-luzes-pente svg{display:block;width:100%;height:100%}' +
    '.natal-luzes-pente .fio{fill:none;stroke:rgba(16,42,28,.75);stroke-width:1.4}' +
    '.natal-luzes-pente .brilho{animation:natal-piscar 2.8s ease-in-out infinite alternate}' +
    '.natal-luzes-pente .estrela{animation:natal-piscar 3.4s ease-in-out infinite alternate}' +
    '@keyframes natal-piscar{from{opacity:.35}to{opacity:1}}' +
    '@media(prefers-reduced-motion:reduce){.natal-luzes-pente .brilho,.natal-luzes-pente .estrela{animation:none}}';
  document.head.appendChild(style);

  var cores = ['#ff5a5a', '#ffd98a', '#7fc79a', '#7cc4ff', '#ff9ecb'];
  var NS = 'http://www.w3.org/2000/svg';
  var wrap = document.createElement('div');
  wrap.className = 'natal-luzes-pente';
  wrap.setAttribute('aria-hidden', 'true');
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('preserveAspectRatio', 'none');
  wrap.appendChild(svg);
  hero.appendChild(wrap);

  function desenhar() {
    var W = hero.clientWidth, H = hero.clientHeight;
    if (!W || !H) return;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var mobile = W < 700;
    /* Dois fios: descem pelos lados com luz, com barriga de fio pendurado. */
    var fios = mobile
      ? ['M-6 ' + H * 0.02 + ' Q ' + W * 0.16 + ' ' + H * 0.20 + ' ' + W * 0.05 + ' ' + H * 0.44,
         'M' + (W + 6) + ' ' + H * 0.02 + ' Q ' + W * 0.84 + ' ' + H * 0.20 + ' ' + W * 0.95 + ' ' + H * 0.44]
      : ['M-6 ' + H * 0.01 + ' Q ' + W * 0.10 + ' ' + H * 0.24 + ' ' + W * 0.035 + ' ' + H * 0.58,
         'M' + (W + 6) + ' ' + H * 0.01 + ' Q ' + W * 0.90 + ' ' + H * 0.24 + ' ' + W * 0.965 + ' ' + H * 0.58];
    fios.forEach(function (d, fi) {
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', 'fio');
      svg.appendChild(path);
      var total = path.getTotalLength(), n = mobile ? 11 : 15;
      for (var i = 1; i < n; i++) {
        var p = path.getPointAtLength(total * i / n);
        var cor = cores[(i + fi * 2) % cores.length];
        var g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'brilho');
        g.style.animationDelay = ((i * 0.37 + fi * 0.9) % 2.8) + 's';
        var halo = document.createElementNS(NS, 'circle');
        halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y + 4);
        halo.setAttribute('r', 7); halo.setAttribute('fill', cor); halo.setAttribute('opacity', '.20');
        var lamp = document.createElementNS(NS, 'circle');
        lamp.setAttribute('cx', p.x); lamp.setAttribute('cy', p.y + 4);
        lamp.setAttribute('r', 2.3); lamp.setAttribute('fill', cor);
        var ponto = document.createElementNS(NS, 'circle');
        ponto.setAttribute('cx', p.x - 0.7); ponto.setAttribute('cy', p.y + 3.2);
        ponto.setAttribute('r', 0.8); ponto.setAttribute('fill', '#fff'); ponto.setAttribute('opacity', '.9');
        g.appendChild(halo); g.appendChild(lamp); g.appendChild(ponto);
        svg.appendChild(g);
      }
    });
    /* Estrelinhas soltas nos cantos escuros, como luz de árvore ao longe. */
    var estrelas = mobile ? 10 : 18;
    for (var s = 0; s < estrelas; s++) {
      var lado = s % 2 === 0;
      var x = lado ? W * (0.02 + Math.random() * 0.20) : W * (0.78 + Math.random() * 0.20);
      var y = H * (0.04 + Math.random() * 0.42);
      var cor2 = cores[s % cores.length], r = 4 + Math.random() * 4;
      var star = document.createElementNS(NS, 'path');
      star.setAttribute('d', 'M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y +
        ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y +
        ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z');
      star.setAttribute('fill', cor2);
      star.setAttribute('class', 'estrela');
      star.style.animationDelay = (Math.random() * 3.4) + 's';
      svg.appendChild(star);
    }
  }
  desenhar();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(desenhar, 180); });
})();
