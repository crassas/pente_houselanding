/* Pente House — luz de Natal verdadeira na sala.
   Skills Back for Back Farol: brief-da-casa (factos da sala primeiro),
   fonte-unica-design (cores só da sala: néon azul, lâmpadas quentes do
   espelho, vermelho do lado esquerdo), primeiro-ecra-telemovel,
   prova-visual-dispositivos.
   Cada luz responde: de onde sai (filamento), onde cai (parede/chão),
   que cor tem. Sem estrela solta, sem brilho sem fonte.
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
    '.natal-luzes-pente .fio{fill:none;stroke:rgba(10,26,18,.85);stroke-width:1.3}' +
    '.natal-luzes-pente .queda{stroke:rgba(10,26,18,.85);stroke-width:1.1}' +
    '.natal-luzes-pente .luz{animation:natal-respirar 3.6s ease-in-out infinite alternate}' +
    '@keyframes natal-respirar{from{opacity:.82}to{opacity:1}}' +
    '@media(prefers-reduced-motion:reduce){.natal-luzes-pente .luz{animation:none}}';
  document.head.appendChild(style);

  /* Fonte única: cores da sala. Quente do espelho domina;
     vermelho encosta ao néon esquerdo, azul ao néon direito, verde raro. */
  var QUENTE = '#ffc978', VERMELHO = '#ff6a5e', AZUL = '#7cc4ff', VERDE = '#8fd0a4';
  var NS = 'http://www.w3.org/2000/svg';
  var wrap = document.createElement('div');
  wrap.className = 'natal-luzes-pente';
  wrap.setAttribute('aria-hidden', 'true');
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('preserveAspectRatio', 'none');
  wrap.appendChild(svg);
  hero.appendChild(wrap);

  function el(nome, attrs) {
    var n = document.createElementNS(NS, nome);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function desenhar() {
    var W = hero.clientWidth, H = hero.clientHeight;
    if (!W || !H) return;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var mobile = W < 700;

    /* Gradientes de queda de luz: forte junto à lâmpada, some com a distância. */
    var defs = el('defs', {});
    [QUENTE, VERMELHO, AZUL, VERDE].forEach(function (cor) {
      var g = el('radialGradient', { id: 'queda-' + cor.slice(1) });
      g.appendChild(el('stop', { offset: '0%', 'stop-color': cor, 'stop-opacity': '.55' }));
      g.appendChild(el('stop', { offset: '38%', 'stop-color': cor, 'stop-opacity': '.20' }));
      g.appendChild(el('stop', { offset: '100%', 'stop-color': cor, 'stop-opacity': '0' }));
      defs.appendChild(g);
    });
    svg.appendChild(defs);

    /* Dois fios com peso: ancorados nos cantos, descem pelos lados com luz.
       Pontos de ancoragem; entre eles o fio cede (barriga de gravidade). */
    function fio(pontos, cores, escala) {
      var d = 'M' + pontos[0][0] + ' ' + pontos[0][1];
      for (var i = 1; i < pontos.length; i++) {
        var a = pontos[i - 1], b = pontos[i];
        var mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + H * 0.028;
        d += ' Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1];
      }
      svg.appendChild(el('path', { d: d, 'class': 'fio' }));
      pontos.forEach(function (p, i) {
        if (i === 0) return;
        var cor = cores[i % cores.length];
        /* profundidade: perto do canto (topo) maior, a descer afasta e encolhe */
        var prof = escala * (1 - i / (pontos.length + 2));
        var r = Math.max(2.1, 4.6 * prof);
        var queda = r * 9;
        var g = el('g', { 'class': 'luz' });
        g.style.animationDelay = ((i * 0.53) % 3.6) + 's';
        /* onde cai: poça de luz na parede, achatada, atrás da lâmpada */
        g.appendChild(el('ellipse', {
          cx: p[0], cy: p[1] + r * 3.2, rx: queda, ry: queda * 0.78,
          fill: 'url(#queda-' + cor.slice(1) + ')'
        }));
        /* fio de queda da lâmpada, com peso */
        g.appendChild(el('line', { x1: p[0], y1: p[1], x2: p[0], y2: p[1] + r * 1.5, 'class': 'queda' }));
        /* casquilho */
        g.appendChild(el('rect', {
          x: p[0] - r * 0.42, y: p[1] + r * 1.4, width: r * 0.84, height: r * 0.9,
          rx: r * 0.25, fill: '#1d2b22'
        }));
        /* vidro da lâmpada: gota com filamento aceso dentro */
        var cy = p[1] + r * 2.6;
        g.appendChild(el('ellipse', { cx: p[0], cy: cy, rx: r * 0.92, ry: r * 1.18, fill: cor, opacity: '.92' }));
        g.appendChild(el('ellipse', { cx: p[0], cy: cy + r * 0.25, rx: r * 0.38, ry: r * 0.5, fill: '#fff6e0' }));
        g.appendChild(el('circle', { cx: p[0] - r * 0.34, cy: cy - r * 0.52, r: r * 0.2, fill: '#ffffff', opacity: '.85' }));
        svg.appendChild(g);
      });
    }

    if (mobile) {
      fio([[-4, H * 0.01], [W * 0.055, H * 0.075], [W * 0.035, H * 0.17], [W * 0.06, H * 0.27], [W * 0.04, H * 0.38]],
          [QUENTE, VERMELHO, QUENTE, QUENTE, VERDE], 0.95);
      fio([[W + 4, H * 0.01], [W * 0.945, H * 0.075], [W * 0.965, H * 0.17], [W * 0.94, H * 0.27], [W * 0.96, H * 0.38]],
          [QUENTE, AZUL, QUENTE, QUENTE, VERMELHO], 0.95);
    } else {
      fio([[-4, H * 0.008], [W * 0.045, H * 0.07], [W * 0.028, H * 0.16], [W * 0.05, H * 0.26], [W * 0.033, H * 0.37], [W * 0.048, H * 0.48]],
          [QUENTE, VERMELHO, QUENTE, QUENTE, VERDE, QUENTE], 1.15);
      fio([[W + 4, H * 0.008], [W * 0.955, H * 0.07], [W * 0.972, H * 0.16], [W * 0.95, H * 0.26], [W * 0.967, H * 0.37], [W * 0.952, H * 0.48]],
          [QUENTE, AZUL, QUENTE, QUENTE, VERMELHO, QUENTE], 1.15);
    }
  }
  desenhar();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(desenhar, 180); });
})();
