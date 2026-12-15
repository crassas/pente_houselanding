/* Scroll da cadeira — simulação (branch scroll-cadeira-simulacao)
   Scrub contínuo e reversível: o progresso do scroll dentro da
   secção conduz o currentTime do vídeo. As letras PENTE HOUSE
   (HTML, nunca dentro da imagem) surgem no último terço. */
(function () {
  var seccao = document.querySelector(".scroll-cadeira");
  if (!seccao) return;
  var video = seccao.querySelector(".scroll-cadeira-video");
  if (!video) return;

  document.documentElement.classList.add("scroll-cadeira-on");

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function letras(progresso) {
    // Último terço: 0 aos 66% do percurso, 1 no fim.
    var t = Math.min(1, Math.max(0, (progresso - 0.66) / 0.34));
    t = t * t * (3 - 2 * t); // smoothstep
    seccao.style.setProperty("--ph-progress", progresso.toFixed(4));
    seccao.style.setProperty("--ph-letras", t.toFixed(4));
  }

  /* «Entrar na Pente House»: auto-scroll cinemático pela animação
     até aos botões de reserva/vagas. Para ao primeiro toque,
     scroll, roda ou tecla. À mão, o scrub continua igual. */
  var entrar = document.querySelector("[data-entrar-casa]");
  var depois = document.querySelector(".depois-cadeira");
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
      /* 7s desde o hero; se já estiver a meio, proporcional. */
      var percurso = seccao.offsetHeight;
      var duracao = Math.max(1800, Math.min(7000, 7000 * Math.abs(distancia) / Math.max(1, percurso)));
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
        var e = t * t * t * (t * (t * 6 - 15) + 10); // smootherstep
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

  if (reduzido) {
    // Estado final parado: poster/último fotograma + letras visíveis.
    letras(1);
    video.addEventListener("loadedmetadata", function () {
      try { video.currentTime = Math.max(0, video.duration - 0.05); } catch (e) {}
    });
    return;
  }

  var alvo = 0;      // tempo pedido pelo scroll
  var atual = 0;     // tempo aplicado (suavizado)
  var aCorrer = false;
  var pronto = false;

  video.addEventListener("loadedmetadata", function () { pronto = true; });
  video.addEventListener("error", function () { letras(1); }, true);

  function progresso() {
    var r = seccao.getBoundingClientRect();
    var percurso = r.height - window.innerHeight;
    if (percurso <= 0) return 0;
    return Math.min(1, Math.max(0, -r.top / percurso));
  }

  function passo() {
    var p = progresso();
    letras(p);
    if (pronto && video.duration) {
      alvo = p * Math.max(0, video.duration - 0.05);
      atual += (alvo - atual) * 0.22;
      if (Math.abs(alvo - atual) < 0.01) atual = alvo;
      if (Math.abs(video.currentTime - atual) > 0.015) {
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
