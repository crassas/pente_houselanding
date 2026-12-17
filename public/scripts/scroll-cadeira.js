/* Scroll da cadeira + sala da Pente House
   Um só motor para tudo o que mexe com o scroll:
   - entrar pelo caminho (fotogramas WebP, telemóvel e computador);
   - «Bem-vindo» em letras transparentes (HTML, nunca na imagem);
   - profundidade longe / meio / perto;
   - teto da sala a passar por cima;
   - header que surge ao chegar aos serviços.
   Regras de desempenho:
   - as medidas da página são lidas só ao carregar e ao mudar de
     tamanho; em cada fotograma só se lê window.scrollY;
   - só se escreve transform / opacity, e só quando o valor muda;
   - o ciclo para sozinho quando tudo assenta (nada corre parado). */
(function () {
  var raiz = document.documentElement;
  var seccao = document.querySelector(".scroll-cadeira");
  var frameBase = seccao && seccao.querySelector(".scroll-cadeira-frame");
  var tela = seccao && seccao.querySelector(".scroll-cadeira-tela");
  var ctx = tela && tela.getContext ? tela.getContext("2d") : null;
  var letrasEl = seccao && seccao.querySelector(".scroll-cadeira-letras");
  var veuEl = seccao && seccao.querySelector(".scroll-cadeira-veu");
  var fundoEl = seccao && seccao.querySelector(".scroll-cadeira-fundo");
  var dentroEl = seccao && seccao.querySelector(".scroll-cadeira-palco-dentro");
  var temCadeira = !!(seccao && frameBase && ctx);
  var tetoEl = document.querySelector(".sala-teto-faixa");
  var grafitiEl = document.querySelector(".sala-grafiti");
  var vidroEl = document.querySelector(".vidro-ecra");
  /* A faixa de cima surge quando se chega à animação da entrada
     (depois dos quadrados do herói) e fica até ao fim. */
  var servicos = seccao || document.querySelector("#precos");

  if (temCadeira) raiz.classList.add("scroll-cadeira-on");

  var mqReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqTelemovel = window.matchMedia("(max-width: 899px)");
  var reduzido = mqReduzido.matches;

  /* A ordem de leitura, o foco e o destino de «Próximo» acompanham
     a mudança da grelha da equipa para uma coluna. */
  var mqUmaColuna = window.matchMedia("(max-width: 760px)");
  var entrar = document.querySelector("[data-entrar-casa]");
  var equipa = document.getElementById("sobre");
  var precos = document.getElementById("precos");
  var tituloMarcacao = document.querySelector(".booking-head .title");
  var legendaMarcacao = document.querySelector(".booking-caption");
  var depois = equipa;
  function ordenarEquipa() {
    if (!seccao || !equipa || !precos) return;
    var anterior = mqUmaColuna.matches ? precos : seccao;
    if (anterior.nextElementSibling !== equipa) {
      var pai = anterior.parentElement;
      if (pai.moveBefore) pai.moveBefore(equipa, anterior.nextElementSibling);
      else anterior.after(equipa);
    }
    depois = seccao.nextElementSibling;
    if (entrar && depois) entrar.setAttribute("href", "#" + depois.id);
  }
  ordenarEquipa();

  /* Easing de assinatura: cubic-bezier(0.4,0,0.2,1), sem overshoot. */
  function assinatura(x) {
    x = Math.min(1, Math.max(0, x));
    var t = x;
    for (var k = 0; k < 5; k++) {
      var u = 1 - t;
      var cx = 3 * u * u * t * 0.4 + 3 * u * t * t * 0.2 + t * t * t - x;
      var dx = 3 * u * u * 0.4 + 6 * u * t * (0.2 - 0.4) + 3 * t * t * (1 - 0.2);
      if (Math.abs(cx) < 0.0001 || dx === 0) break;
      t -= cx / dx;
    }
    var v = 1 - t;
    return 3 * v * t * t + t * t * t;
  }

  /* Caminho sem cauda lenta: chega aos 92 % e assenta no resto. */
  function caminho(p) {
    var q = Math.min(1, Math.max(0, p / 0.92));
    return 1 - Math.pow(1 - q, 1.3);
  }

  /* Escritas só quando o valor muda (evita trabalho do browser). */
  var cache = new WeakMap();
  function escrever(el, prop, valor) {
    if (!el) return;
    var c = cache.get(el);
    if (!c) { c = {}; cache.set(el, c); }
    if (c[prop] === valor) return;
    c[prop] = valor;
    el.style[prop] = valor;
  }

  /* ---------- medidas (só ao carregar / redimensionar) ---------- */
  var m = { vh: 1, cadTopo: 0, cadPercurso: 1, servicosTopo: Infinity, maxScroll: 1 };
  var camadas = [];
  var amplitudes = { far: 18, mid: 8, close: -12 };

  Array.prototype.forEach.call(document.querySelectorAll("[data-ph-depth]"), function (el) {
    camadas.push({ el: el, tipo: el.dataset.phDepth, topo: 0, altura: 0, atual: 0, reveal: el.classList.contains("reveal") });
  });

  function topoAbsoluto(el, deslocado) {
    return el.getBoundingClientRect().top + window.scrollY - (deslocado || 0);
  }

  function medir() {
    m.vh = window.innerHeight || 1;
    m.maxScroll = Math.max(1, raiz.scrollHeight - m.vh);
    if (temCadeira) {
      m.cadTopo = topoAbsoluto(seccao);
      /* No telemóvel a barra do navegador muda de altura durante o gesto.
         A tela mantém o tamanho do palco em svh. */
      m.cadAltura = mqUmaColuna.matches ? Math.max(1, tela.clientHeight) : m.vh;
      m.cadPercurso = Math.max(1, seccao.offsetHeight - m.cadAltura);
      /* O título pode ocupar uma ou duas linhas, conforme a largura e a língua. */
      if (mqUmaColuna.matches && tituloMarcacao && depois) {
        var meio = tituloMarcacao.offsetTop + tituloMarcacao.offsetHeight / 2;
        if (legendaMarcacao && tituloMarcacao.offsetParent === legendaMarcacao) {
          meio += legendaMarcacao.closest(".booking-head").offsetTop;
        }
        if (meio !== m.meioTitulo) {
          m.meioTitulo = meio;
          depois.style.setProperty("--meio-titulo", meio + "px");
        }
      }
    }
    m.servicosTopo = servicos ? topoAbsoluto(servicos) - m.vh * 0.15 : Infinity;
    if (tela) {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var tw = Math.round(tela.clientWidth * dpr), th = Math.round(tela.clientHeight * dpr);
      if (tw && th && (tela.width !== tw || tela.height !== th)) {
        tela.width = tw; tela.height = th; desenhado = "";
      }
    }
    camadas.forEach(function (c) {
      c.altura = c.el.offsetHeight;
      /* A posição da legenda presa ao ecrã varia com o gesto. Medir a
         posição final para a profundidade não saltar ao redimensionar. */
      c.topo = c.el === tituloMarcacao && mqUmaColuna.matches && depois && m.meioTitulo
        ? topoAbsoluto(depois) + m.meioTitulo - c.altura / 2
        : topoAbsoluto(c.el, c.atual);
    });
  }

  /* ---------- fotogramas da cadeira ----------
     Desenhados numa tela (canvas) a partir de imagens já descodificadas.
     Antes trocava-se o src de duas <img>: entre trocas a imagem ficava
     vazia um instante e via-se o fundo a piscar. A tela nunca fica vazia. */
  var seq = { total: 0, urls: [], imgs: [] };
  var desenhado = "";

  function prepararFotogramas() {
    if (!temCadeira) return;
    var tele = mqTelemovel.matches;
    var pasta = tele ? "/videos/frames-mobile/frame-" : "/videos/frames-desktop/frame-";
    var total = 48;
    if (seq.reduzido === reduzido && seq.total === total && seq.urls[0] && seq.urls[0].indexOf(pasta) === 0) return;
    seq = { reduzido: reduzido, total: total, urls: [], imgs: new Array(total).fill(null), falhas: [], posicao: 0 };
    desenhado = "";
    for (var n = 1; n <= total; n++) seq.urls.push(pasta + (n < 10 ? "0" : "") + n + ".webp");
    var lote = seq;
    lote.iniciar = iniciar;
    /* O botão tem um ritmo próprio. Prepara mais imagens em paralelo
       só após esse pedido, mantendo a carga habitual do gesto manual. */
    lote.antecipar = function () {
      if (reduzido || lote.antecipada || (navigator.connection && navigator.connection.saveData)) return;
      lote.antecipada = true;
      for (var n = 0; n < 4; n++) carregar();
    };
    function iniciar() {
      if (lote.iniciada) return;
      lote.iniciada = true;
      carregar();
      carregar();
    }
    /* Último e primeiro primeiro (reduzido só precisa do último),
       depois a sequência, dois de cada vez. */
    var fila = reduzido ? [total - 1] : [0, total - 1];
    if (!reduzido) for (var i = 1; i < total - 1; i++) fila.push(i);
    function carregar() {
      if (lote !== seq || !fila.length) return;
      var idx = fila.shift();
      var img = new Image();
      img.onload = function () {
        (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
          if (lote !== seq) return;
          lote.imgs[idx] = img;
          if (!aEntrar || idx <= lote.posicao + 2) prontoParaTela(idx);
          carregar();
          acordar();
        });
      };
      img.onerror = function () { lote.falhas[idx] = true; carregar(); };
      img.src = lote.urls[idx];
    }
    if (cargaPedida) iniciar();
  }

  /* A capa serve o primeiro ecrã. Carrega a sequência ao aproximar-se
     da cadeira ou ao carregar em «Próximo», sem um temporizador. */
  var cargaPedida = false;
  function pedirCarga() {
    if (cargaPedida) return;
    cargaPedida = true;
    if (seq.iniciar) seq.iniciar();
  }

  /* Arestas a fundir na sala: a máscara é desenhada UMA vez por tamanho
     de tela (numa tela escondida) e aplicada com uma só cópia. */
  var mascara = null, mascaraChave = "";
  function obterMascara() {
    var cw = tela.width, ch = tela.height, chave = cw + "x" + ch + (mqTelemovel.matches ? "m" : "d");
    if (mascara && mascaraChave === chave) return mascara;
    mascara = document.createElement("canvas");
    mascara.width = cw; mascara.height = ch;
    var c = mascara.getContext("2d"), g;
    g = c.createLinearGradient(0, ch * 0.68, 0, ch);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(0,0,0,.4)"); g.addColorStop(1, "rgba(0,0,0,1)");
    c.fillStyle = g; c.fillRect(0, ch * 0.68, cw, ch * 0.32 + 1);
    if (!mqTelemovel.matches) {
      g = c.createLinearGradient(0, 0, 0, ch * 0.14);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(0, 0, cw, ch * 0.14);
      g = c.createLinearGradient(0, 0, cw, 0);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.2, "rgba(0,0,0,0)");
      g.addColorStop(0.8, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)");
      c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    }
    mascaraChave = chave;
    return mascara;
  }
  function desvanecer() {
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(obterMascara(), 0, 0);
    ctx.globalCompositeOperation = "source-over";
  }

  /* Cada fotograma é redimensionado UMA vez para o tamanho da tela
     (createImageBitmap); depois cada passo é só uma cópia direta. */
  function capa(img) {
    var cw = tela.width, ch = tela.height;
    var k = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    return { w: Math.round(img.naturalWidth * k), h: Math.round(img.naturalHeight * k) };
  }
  function prontoParaTela(idx) {
    var img = seq.imgs[idx];
    if (!img || !window.createImageBitmap || !tela.width) return null;
    seq.bmp = seq.bmp || [];
    var chave = tela.width + "x" + tela.height, e = seq.bmp[idx];
    if (e && e.chave === chave) return e.bmp;
    var d = capa(img), lote = seq;
    seq.bmp[idx] = { chave: chave, bmp: null };
    createImageBitmap(img, { resizeWidth: d.w, resizeHeight: d.h, resizeQuality: "high" }).then(function (bm) {
      if (lote === seq && seq.bmp[idx] && seq.bmp[idx].chave === chave) { seq.bmp[idx].bmp = bm; }
      else if (bm.close) bm.close();
    }).catch(function () {});
    return null;
  }

  function pintar(idx, alpha) {
    var cw = tela.width, ch = tela.height;
    ctx.globalAlpha = alpha;
    var bm = prontoParaTela(idx);
    if (bm) { ctx.drawImage(bm, (cw - bm.width) / 2, (ch - bm.height) / 2); return; }
    var img = seq.imgs[idx], d = capa(img);
    ctx.drawImage(img, (cw - d.w) / 2, (ch - d.h) / 2, d.w, d.h);
  }

  function mostrarFotograma(p) {
    var total = seq.total;
    if (!total || !tela.width) return;
    var pos = p * (total - 1);
    /* Numa ligação lenta o último fotograma pode chegar antes dos
       intermédios. Só no percurso automático, limita a recuperação
       ao que se pode mostrar sem saltar a sequência. */
    if (aEntrar) {
      var limite = seq.posicao + 1.25;
      while (seq.falhas[Math.floor(limite)]) limite++;
      pos = Math.min(pos, limite);
    }
    var i = Math.min(total - 2, Math.floor(pos));
    var frac = Math.min(1, Math.max(0, pos - i));
    if (pos >= total - 1) { i = total - 1; frac = 0; }
    /* Se o fotograma certo ainda não chegou, o carregado mais perto abaixo. */
    var b = i;
    while (b > 0 && !seq.imgs[b]) b--;
    if (!seq.imgs[b]) return;
    var j = Math.min(total - 1, i + 1);
    var mistura = (b === i && frac > 0 && seq.imgs[j]) ? frac : 0;
    seq.posicao = b + mistura;
    var chave = b + ":" + mistura.toFixed(3) + ":" + tela.width;
    if (chave === desenhado) return;
    desenhado = chave;
    /* Durante a entrada, distribuir o redimensionamento pelo percurso
       em vez de disputar os primeiros instantes com os 48 fotogramas. */
    if (aEntrar && b + 2 < total) prontoParaTela(b + 2);
    ctx.clearRect(0, 0, tela.width, tela.height);
    pintar(b, 1);
    if (mistura > 0.004) pintar(j, mistura);
    ctx.globalAlpha = 1;
    desvanecer();
    if (!tela.classList.contains("pronta")) {
      tela.classList.add("pronta");
      /* A capa estática e a foto de fundo deixam de se ver por baixo
         do desvanecer (senão aparecia uma cadeira fantasma). */
      frameBase.style.visibility = "hidden";
    }
  }

  /* A aproximação termina junto do fotograma 39, antes da rotação.
     Revelar a legenda entre os fotogramas 17 e 44, nos dois sentidos.
     O avanço da página garante a leitura mesmo se uma imagem falhar. */
  function revelarMarcacao(p) {
    if (!legendaMarcacao) return;
    var u = Math.max((seq.posicao - 16) / 27, (p - 0.64) / 0.2);
    u = Math.min(1, Math.max(0, u));
    var visivel = u * u * (3 - 2 * u);
    escrever(legendaMarcacao, "opacity", visivel.toFixed(3));
    escrever(legendaMarcacao, "transform", visivel < 1 ? "translate3d(0," + ((1 - visivel) * 28).toFixed(2) + "px,0)" : "");
  }

  /* ---------- motor ---------- */
  var estado = { cad: 0, far: 0 };
  var aCorrer = false;
  var headerVisivel = null;

  function lerp(a, b, k, eps) {
    var n = a + (b - a) * k;
    return Math.abs(b - n) < eps ? b : n;
  }

  function passo() {
    var y = window.scrollY;
    var vh = m.vh;
    var aMover = false;

    /* Header: surge ao chegar aos serviços. */
    var chegou = y + 96 >= m.servicosTopo;
    if (chegou !== headerVisivel) {
      headerVisivel = chegou;
      raiz.classList.toggle("header-visivel", chegou);
    }

    /* Cadeira */
    if (temCadeira) {
      var p = Math.min(1, Math.max(0, (y - m.cadTopo) / m.cadPercurso));
      var perto = y + vh > m.cadTopo - vh && y < m.cadTopo + m.cadPercurso + vh;
      if (!cargaPedida && y < m.cadTopo + m.cadPercurso + vh) {
        var pouparDados = navigator.connection && navigator.connection.saveData;
        var antecipacao = pouparDados ? 1 : 2.5;
        if (y > 0 && y + vh * antecipacao > m.cadTopo) pedirCarga();
      }
      if (reduzido) {
        p = 1;
      }
      estado.cad = reduzido ? 1 : lerp(estado.cad, p, 0.2, 0.0008);
      if (estado.cad !== p) aMover = true;
      if (perto || reduzido) {
        var t = assinatura((estado.cad - 0.66) / 0.34);
        escrever(letrasEl, "opacity", t.toFixed(3));
        escrever(letrasEl, "transform", "translate3d(0," + ((1 - t) * 18).toFixed(1) + "px,0) scale(" + (0.985 + t * 0.015).toFixed(4) + ")");
        escrever(veuEl, "opacity", t.toFixed(3));
        var zoom = mqTelemovel.matches ? 0.04 : 0.12;
        escrever(fundoEl, "transform", "scale(" + (1 + estado.cad * zoom).toFixed(4) + ")");
        mostrarFotograma(reduzido ? 1 : caminho(estado.cad));
        /* No telemóvel só escurecer quando o último fotograma começa a
           subir com o título. A equipa no computador mantém o recuo. */
        var fim = (y - m.cadTopo - m.cadPercurso) / m.cadAltura;
        var progressoSaida = mqUmaColuna.matches ? fim / 0.54 : (fim + 0.45) / 0.7;
        var saida = reduzido ? 0 : Math.min(1, Math.max(0, progressoSaida));
        var sombra = mqUmaColuna.matches ? 0.4 : 1;
        escrever(dentroEl, "opacity", (1 - sombra * assinatura(saida)).toFixed(3));
        escrever(dentroEl, "transform", saida ? "translate3d(0," + (saida * -4).toFixed(1) + "vh,0) scale(" + (1 - saida * 0.06).toFixed(4) + ")" : "");
      }
      if (mqUmaColuna.matches && !reduzido) revelarMarcacao(p);
      else if (legendaMarcacao) {
        escrever(legendaMarcacao, "opacity", "");
        escrever(legendaMarcacao, "transform", "");
      }
    }

    if (!reduzido) {
      var fator = mqTelemovel.matches ? 0.55 : 1;

      /* Longe: grafiti da parede, muito lento. */
      var farAlvo = (Math.min(1, y / m.maxScroll) - 0.5) * 36 * fator;
      estado.far = lerp(estado.far, farAlvo, 0.12, 0.05);
      if (estado.far !== farAlvo) aMover = true;
      escrever(grafitiEl, "transform", "translate3d(0," + estado.far.toFixed(1) + "px,0)");

      /* Teto: calhas de luz a passar por cima, como quem anda na sala.
         Período em px = altura de um painel na faixa (ver CSS). */
      if (tetoEl) {
        var periodo = vh * 0.6;
        var desl = -((y * 0.35) % periodo);
        escrever(tetoEl, "transform", "translate3d(0," + desl.toFixed(1) + "px,0)");
      }

      /* Perto: o reflexo do vidro do ecrã passa mais depressa que tudo. */
      if (vidroEl) {
        var dv = -((y * 0.5) % vh);
        escrever(vidroEl, "transform", "translate3d(0," + dv.toFixed(1) + "px,0)");
      }

      /* Meio / perto: cada camada ao seu ritmo, a partir das medidas guardadas. */
      for (var k = 0; k < camadas.length; k++) {
        var c = camadas[k];
        var topo = c.topo - y;
        var alvo = 0;
        if (topo + c.altura < -80 || topo > vh + 80) {
          alvo = 0;
        } else if (c.reveal && topo > vh * 0.85) {
          alvo = 0;
        } else {
          var centro = (topo + c.altura / 2 - vh / 2) / vh;
          alvo = Math.max(-1, Math.min(1, centro)) * -(amplitudes[c.tipo] || 0) * fator;
        }
        c.atual = lerp(c.atual, alvo, 0.12, 0.05);
        if (c.atual !== alvo) aMover = true;
        escrever(c.el, "transform", c.atual === 0 ? "" : "translate3d(0," + c.atual.toFixed(2) + "px,0)");
      }
    }

    if (aMover) {
      requestAnimationFrame(passo);
    } else {
      aCorrer = false;
    }
  }

  function acordar() {
    if (!aCorrer) { aCorrer = true; requestAnimationFrame(passo); }
  }

  var remedirPendente = false;
  function remedir() {
    if (remedirPendente) return;
    remedirPendente = true;
    requestAnimationFrame(function () {
      remedirPendente = false;
      medir();
      acordar();
    });
  }

  window.addEventListener("scroll", acordar, { passive: true });
  window.addEventListener("resize", remedir);
  window.addEventListener("load", remedir);
  if ("ResizeObserver" in window) new ResizeObserver(remedir).observe(document.body);
  var aoMudarEcra = function () { prepararFotogramas(); remedir(); };
  if (mqUmaColuna.addEventListener) mqUmaColuna.addEventListener("change", function () {
    pararEntrada();
    ordenarEquipa();
    remedir();
  });
  if (mqTelemovel.addEventListener) mqTelemovel.addEventListener("change", aoMudarEcra);
  if (mqReduzido.addEventListener) mqReduzido.addEventListener("change", function () { reduzido = mqReduzido.matches; aoMudarEcra(); });

  prepararFotogramas();
  medir();
  acordar();

  /* Animações em loop (botões, ícones) param fora do ecrã. */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { e.target.classList.toggle("fora-do-ecra", !e.isIntersecting); });
    }, { rootMargin: "120px 0px" });
    Array.prototype.forEach.call(document.querySelectorAll("main > section, main > .hero, .mobile-booking-sticky"), function (s) { io.observe(s); });
  }

  /* Tato: um toque curtinho ao carregar num botão (Android; o iPhone
     não deixa vibrar a partir de páginas). Nada se não quiser movimento. */
  if (navigator.vibrate) {
    document.addEventListener("pointerdown", function (ev) {
      if (reduzido || ev.pointerType === "mouse") return;
      if (ev.target.closest && ev.target.closest(".btn:not(:disabled), .price-item, .instant-contact-link, .mobile-booking-sticky a")) {
        try { navigator.vibrate(9); } catch (e) {}
      }
    }, { passive: true });
  }

  /* O Safari do iPhone só mostra o estado «a carregar» (:active)
     se a página escutar toques; sem isto, os botões não afundavam. */
  document.addEventListener("touchstart", function () {}, { passive: true });

  /* Avaliações do Google: uma de cada vez, a desvanecer. Só rodam
     quando estão à vista; tocar passa à seguinte. */
  (function () {
    var palco = document.querySelector(".avaliacoes-palco");
    if (!palco) return;
    var itens = palco.querySelectorAll(".avaliacao");
    if (!itens.length) return;
    var atual = 0, relogio = 0, visivel = false;
    itens[0].classList.add("ativa");
    function mostrar(n) {
      itens[atual].classList.remove("ativa");
      atual = (n + itens.length) % itens.length;
      itens[atual].classList.add("ativa");
    }
    function parar() { clearInterval(relogio); relogio = 0; }
    function andar() {
      parar();
      if (visivel && !reduzido && !document.hidden) relogio = setInterval(function () { mostrar(atual + 1); }, 5200);
    }
    palco.addEventListener("click", function () { mostrar(atual + 1); andar(); });
    document.addEventListener("visibilitychange", andar);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; andar(); }, { threshold: 0.3 }).observe(palco);
    } else { visivel = true; andar(); }
  })();

  /* «PRÓXIMO»: percorre a animação até à secção seguinte.
     Para ao primeiro toque, scroll, roda ou tecla. */
  var aEntrar = false;
  var entrarRaf = 0;

  function destinoEntrada() {
    if (!depois) return m.cadTopo + m.cadPercurso;
    return depois.getBoundingClientRect().top + window.scrollY - 76;
  }

  /* A seta começa já com algum impulso. Descontar a distância inicial
     evita um salto no toque e conserva a travagem na chegada. */
  var rampa = 0.15;
  var impulso = rampa * 0.3;
  var partida = percursoEntrada(impulso);
  function percursoEntrada(t) {
    var x = Math.min(t, 1 - t);
    var u = x / rampa;
    var d = x < rampa ? rampa * u * u * u * (1 - u / 2) : x - rampa / 2;
    d /= 1 - rampa;
    return t < 0.5 ? d : 1 - d;
  }

  function pararEntrada() {
    if (!aEntrar) return;
    aEntrar = false;
    cancelAnimationFrame(entrarRaf);
    raiz.classList.remove("entrar-a-correr");
    ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"].forEach(function (ev) {
      window.removeEventListener(ev, pararEntrada);
    });
  }

  if (entrar && temCadeira) {
    entrar.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (aEntrar) return;
      pedirCarga();
      var destino = destinoEntrada();
      if (reduzido) {
        window.scrollTo(0, destino);
        if (depois) depois.focus({ preventScroll: true });
        return;
      }
      var inicio = window.scrollY;
      var distancia = destino - inicio;
      if (Math.abs(distancia) < 4) return;
      seq.antecipar();
      var duracao = Math.max(1100, Math.min(5700, 5300 * Math.abs(distancia) / Math.max(1, seccao.offsetHeight)));
      var anterior = performance.now(), decorrido = 0;
      aEntrar = true;
      raiz.classList.add("entrar-a-correr");
      ["wheel", "touchstart", "touchmove", "pointerdown"].forEach(function (ev) {
        window.addEventListener(ev, pararEntrada, { passive: true });
      });
      window.addEventListener("keydown", pararEntrada);
      function passoEntrada(agora) {
        if (!aEntrar) return;
        /* Não compensar uma pausa do navegador com um salto de posição. */
        decorrido += Math.max(0, Math.min(50, agora - anterior));
        anterior = agora;
        var t = Math.min(1, impulso + decorrido / duracao);
        var progresso = (percursoEntrada(t) - partida) / (1 - partida);
        window.scrollTo({ top: inicio + distancia * progresso, behavior: "instant" });
        if (t < 1) {
          entrarRaf = requestAnimationFrame(passoEntrada);
        } else {
          pararEntrada();
          if (depois) depois.focus({ preventScroll: true });
        }
      }
      entrarRaf = requestAnimationFrame(passoEntrada);
    });
  }
})();
