/* Scroll da cadeira — simulação (branch scroll-cadeira-simulacao)
   Entrar pelo caminho, a cadeira roda no sítio e surge
   «Bem-vindo» em letras transparentes (HTML, nunca na imagem).
   Desktop: scrub de vídeo. Telemóvel: sequência de 24
   fotogramas WebP — o scrub de vídeo travava no aparelho dele.
   Header escondido durante hero/animação; surge de cima
   quando chega à secção dos serviços. */
(function () {
  var seccao = document.querySelector(".scroll-cadeira");
  if (!seccao) return;
  var video = seccao.querySelector(".scroll-cadeira-video");
  var frameBase = seccao.querySelector(".scroll-cadeira-frame");
  var frameSeguinte = seccao.querySelector(".scroll-cadeira-frame-seguinte");
  if (!video || !frameBase || !frameSeguinte) return;

  document.documentElement.classList.add("scroll-cadeira-on");

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var telemovel = window.matchMedia("(max-width: 899px)").matches;

  /* Easing de assinatura premium: cubic-bezier(0.4,0,0.2,1),
     sem overshoot. Uma só curva para letras, profundidade e
     entrada — craft coerente, nada de truque de prateleira. */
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

  function letras(progresso) {
    // Último terço: reveal premium com a easing de assinatura.
    var t = Math.min(1, Math.max(0, (progresso - 0.66) / 0.34));
    t = assinatura(t);
    seccao.style.setProperty("--ph-progress", progresso.toFixed(4));
    seccao.style.setProperty("--ph-letras", t.toFixed(4));
  }

  function progresso() {
    var r = seccao.getBoundingClientRect();
    var percurso = r.height - window.innerHeight;
    if (percurso <= 0) return 0;
    return Math.min(1, Math.max(0, -r.top / percurso));
  }

  /* Caminho sem cauda lenta: o momento da cadeira virada
     chega aos 92% do percurso e assenta nos últimos 8%,
     em vez de arrastar devagar até ao fim. Curva suave de
     saída (expoente 1.3) para a aproximação ser contínua
     e a chegada decidida, reversível ao subir. */
  function caminho(p) {
    var q = Math.min(1, Math.max(0, p / 0.92));
    return 1 - Math.pow(1 - q, 1.3);
  }

  /* Header: surge de cima ao chegar aos serviços (#precos),
     recolhe ao voltar acima deles. Sem saltos: é fixed e só
     muda transform. Foco de teclado mostra-o via CSS. */
  var servicos = document.querySelector("#precos");
  function header() {
    if (!servicos) return;
    var chegou = servicos.getBoundingClientRect().top <= 96;
    document.documentElement.classList.toggle("header-visivel", chegou);
  }
  window.addEventListener("scroll", header, { passive: true });
  window.addEventListener("resize", header);
  header();

  /* Profundidade far / mid / close: camadas a ritmos
     diferentes no scroll, reversível ao subir. Só transform
     em rAF, sem blur novo; telemóvel com amplitudes menores.
     far lento (fundo), mid intermédio, close mais depressa
     em sentido contrário. Reduced-motion: sem parallax. */
  if (!reduzido) {
    var fatorDepth = telemovel ? 0.55 : 1;
    var amplitudes = { far: 18, mid: 8, close: -12 };
    var camadas = Array.prototype.map.call(
      document.querySelectorAll("[data-ph-depth]"),
      function (el) {
        return {
          el: el,
          amp: (amplitudes[el.dataset.phDepth] || 0) * fatorDepth,
          atual: 0,
          alvo: 0
        };
      }
    );
    var farAtual = 0;
    var depthACorrer = false;

    function passoDepth() {
      var vh = window.innerHeight || 1;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      var farAlvo = (Math.min(1, Math.max(0, window.scrollY / maxScroll)) - 0.5) * 36 * fatorDepth;
      farAtual += (farAlvo - farAtual) * 0.07;
      if (Math.abs(farAlvo - farAtual) < 0.05) farAtual = farAlvo;
      document.documentElement.style.setProperty("--ph-far-y", farAtual.toFixed(2) + "px");

      var aMover = Math.abs(farAlvo - farAtual) > 0.05;
      camadas.forEach(function (c) {
        var r = c.el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) {
          c.alvo = 0;
        } else if (c.el.classList.contains("reveal") && r.top > vh * 0.85) {
          /* Não lutar com a entrada reveal: só depois de entrar. */
          c.alvo = 0;
        } else {
          var centro = (r.top + r.height / 2 - vh / 2) / vh;
          c.alvo = Math.max(-1, Math.min(1, centro)) * -c.amp;
        }
        c.atual += (c.alvo - c.atual) * 0.07;
        if (Math.abs(c.alvo - c.atual) < 0.05) c.atual = c.alvo;
        if (Math.abs(c.alvo - c.atual) > 0.05) aMover = true;
        c.el.style.transform = "translate3d(0," + c.atual.toFixed(2) + "px,0)";
      });

      if (aMover) {
        requestAnimationFrame(passoDepth);
      } else {
        depthACorrer = false;
      }
    }

    function acordarDepth() {
      if (!depthACorrer) { depthACorrer = true; requestAnimationFrame(passoDepth); }
    }

    window.addEventListener("scroll", acordarDepth, { passive: true });
    window.addEventListener("resize", acordarDepth);
    acordarDepth();
  }

  /* «PRÓXIMO»: auto-scroll cinemático pela animação até ao fim
     dela, já a ver a equipa a seguir. Para ao primeiro toque,
     scroll, roda ou tecla. À mão, o scrub continua igual. */
  var entrar = document.querySelector("[data-entrar-casa]");
  var depois = document.querySelector(".about");
  var aEntrar = false;
  var entrarRaf = 0;

  function destinoEntrada() {
    if (!depois) return seccao.offsetTop + seccao.offsetHeight - window.innerHeight;
    return depois.getBoundingClientRect().top + window.scrollY - 76;
  }

  function pararEntrada() {
    if (!aEntrar) return;
    aEntrar = false;
    cancelAnimationFrame(entrarRaf);
    document.documentElement.classList.remove("entrar-a-correr");
    window.removeEventListener("wheel", pararEntrada);
    window.removeEventListener("touchstart", pararEntrada);
    window.removeEventListener("touchmove", pararEntrada);
    window.removeEventListener("pointerdown", pararEntrada);
    window.removeEventListener("keydown", pararEntrada);
  }

  if (entrar) {
    entrar.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (aEntrar) return;
      var destino = destinoEntrada();
      if (reduzido) {
        window.scrollTo(0, destino);
        if (depois) depois.focus({ preventScroll: true });
        return;
      }
      var inicio = window.scrollY;
      var distancia = destino - inicio;
      if (Math.abs(distancia) < 4) return;
      /* 6s desde o hero; se já estiver a meio, proporcional. */
      var percurso = seccao.offsetHeight;
      var duracao = Math.max(1600, Math.min(6000, 6000 * Math.abs(distancia) / Math.max(1, percurso)));
      var t0 = null;
      aEntrar = true;
      document.documentElement.classList.add("entrar-a-correr");
      window.addEventListener("wheel", pararEntrada, { passive: true });
      window.addEventListener("touchstart", pararEntrada, { passive: true });
      window.addEventListener("touchmove", pararEntrada, { passive: true });
      window.addEventListener("pointerdown", pararEntrada, { passive: true });
      window.addEventListener("keydown", pararEntrada);
      function passoEntrada(agora) {
        if (!aEntrar) return;
        if (t0 === null) t0 = agora;
        var t = Math.min(1, (agora - t0) / duracao);
        /* Assinatura premium misturada com linear: arranque
           e chegada suaves, meio decidido, sem cauda lenta. */
        var e = t * 0.55 + assinatura(t) * 0.45;
        window.scrollTo(0, inicio + distancia * e);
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

  /* ---- Telemóvel: 24 fotogramas WebP, sem vídeo ---- */
  if (telemovel) {
    var TOTAL = 24;
    var urls = [];
    for (var n = 1; n <= TOTAL; n++) {
      urls.push("/videos/frames-mobile/frame-" + (n < 10 ? "0" : "") + n + ".webp");
    }
    var carregados = new Array(TOTAL).fill(false);

    if (reduzido) {
      // Estado final parado: último fotograma + letras visíveis.
      // Se ainda não tiver entrado, fica o poster (fallback).
      letras(1);
      var final = new Image();
      final.onload = function () { frameBase.src = urls[TOTAL - 1]; };
      final.src = urls[TOTAL - 1];
      return;
    }

    /* Pré-carregar progressivamente, um a um, sem bloquear:
       primeiro e último primeiro, depois a sequência. */
    var fila = [0, TOTAL - 1];
    for (var i = 1; i < TOTAL - 1; i++) fila.push(i);
    (function carregar() {
      if (!fila.length) return;
      var idx = fila.shift();
      var img = new Image();
      img.decoding = "async";
      img.onload = function () { carregados[idx] = true; carregar(); };
      img.onerror = function () { carregar(); };
      img.src = urls[idx];
    })();

    var pAtual = 0;
    var baseAtual = -1;
    var seguinteAtual = -1;
    var aCorrerFrames = false;

    function mostrar(p) {
      var pos = p * (TOTAL - 1);
      var i = Math.min(TOTAL - 2, Math.floor(pos));
      var frac = Math.min(1, Math.max(0, pos - i));
      if (p >= 1) { i = TOTAL - 1; frac = 0; }
      if (carregados[i] && baseAtual !== i) {
        frameBase.src = urls[i];
        baseAtual = i;
      }
      var j = Math.min(TOTAL - 1, i + 1);
      if (frac > 0 && carregados[j]) {
        if (seguinteAtual !== j) {
          frameSeguinte.src = urls[j];
          seguinteAtual = j;
        }
        frameSeguinte.style.opacity = assinatura(frac).toFixed(3);
      } else {
        frameSeguinte.style.opacity = "0";
      }
    }

    function passoFrames() {
      var p = progresso();
      letras(p);
      pAtual += (p - pAtual) * 0.32;
      if (Math.abs(p - pAtual) < 0.002) pAtual = p;
      mostrar(caminho(pAtual));
      if (Math.abs(p - pAtual) > 0.001 || (p > 0 && p < 1)) {
        requestAnimationFrame(passoFrames);
      } else {
        aCorrerFrames = false;
      }
    }

    function acordarFrames() {
      if (!aCorrerFrames) { aCorrerFrames = true; requestAnimationFrame(passoFrames); }
    }

    window.addEventListener("scroll", acordarFrames, { passive: true });
    window.addEventListener("resize", acordarFrames);
    acordarFrames();
    return;
  }

  /* ---- Desktop: scrub de vídeo como estava ---- */
  video.preload = "auto";
  video.src = video.dataset.videoDesktop;

  if (reduzido) {
    letras(1);
    video.addEventListener("loadedmetadata", function () {
      try { video.currentTime = Math.max(0, video.duration - 0.05); } catch (e) {}
    });
    return;
  }

  var alvo = 0;
  var atual = 0;
  var aCorrer = false;
  var pronto = false;

  video.addEventListener("loadedmetadata", function () { pronto = true; });
  video.addEventListener("error", function () { letras(1); }, true);

  function passo() {
    var p = progresso();
    letras(p);
    if (pronto && video.duration) {
      alvo = caminho(p) * Math.max(0, video.duration - 0.05);
      atual += (alvo - atual) * 0.34;
      if (Math.abs(alvo - atual) < 0.01) atual = alvo;
      if (!video.seeking && Math.abs(video.currentTime - atual) > 0.01) {
        try { video.currentTime = atual; } catch (e) {}
      }
    }
    if (Math.abs(alvo - atual) > 0.01 || (p > 0 && p < 1)) {
      requestAnimationFrame(passo);
    } else {
      aCorrer = false;
    }
  }

  function acordar() {
    if (!aCorrer) { aCorrer = true; requestAnimationFrame(passo); }
  }

  window.addEventListener("scroll", acordar, { passive: true });
  window.addEventListener("resize", acordar);
  acordar();
})();
