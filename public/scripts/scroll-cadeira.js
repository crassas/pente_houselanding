/* Scroll da cadeira — simulação (branch scroll-cadeira-simulacao)
   Scrub contínuo e reversível: o progresso do scroll dentro da
   secção conduz o currentTime do vídeo. No fim surge a pergunta
   «Já escolheste?» (HTML, nunca dentro da imagem). Em telemóvel
   serve o encode leve e o scrub é mais folgado para não travar. */
(function () {
  var seccao = document.querySelector(".scroll-cadeira");
  if (!seccao) return;
  var video = seccao.querySelector(".scroll-cadeira-video");
  if (!video) return;

  document.documentElement.classList.add("scroll-cadeira-on");

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var telemovel = window.matchMedia("(max-width: 899px)").matches;

  /* Uma só fonte, escolhida pela largura: telemóvel descarrega
     só o encode leve (540x960), desktop só o atual (720x1280). */
  video.preload = telemovel ? "metadata" : "auto";
  video.src = telemovel ? video.dataset.videoMobile : video.dataset.videoDesktop;

  function letras(progresso) {
    // Último terço: 0 aos 66% do percurso, 1 no fim.
    var t = Math.min(1, Math.max(0, (progresso - 0.66) / 0.34));
    t = t * t * (3 - 2 * t); // smoothstep
    seccao.style.setProperty("--ph-progress", progresso.toFixed(4));
    seccao.style.setProperty("--ph-letras", t.toFixed(4));
  }

  /* «PRÓXIMO»: auto-scroll cinemático pela animação até ao fim
     dela, já a ver a equipa a seguir. Reserva/vagas ficam só
     depois da equipa e da escolha do barbeiro. Para ao primeiro
     toque, scroll, roda ou tecla. À mão, o scrub continua igual. */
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
  var ultimoSeek = 0;
  /* Telemóvel: menos seeks, limiar maior — não engasga. */
  var suavidade = telemovel ? 0.16 : 0.22;
  var limiar = telemovel ? 0.04 : 0.015;
  var intervaloSeek = telemovel ? 50 : 0;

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
      atual += (alvo - atual) * suavidade;
      if (Math.abs(alvo - atual) < 0.01) atual = alvo;
      var agoraSeek = performance.now();
      if (!video.seeking &&
          Math.abs(video.currentTime - atual) > limiar &&
          agoraSeek - ultimoSeek >= intervaloSeek) {
        ultimoSeek = agoraSeek;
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
