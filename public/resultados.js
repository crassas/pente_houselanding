/* Resultados do site (QuasiNorte): conta visitas e cliques de contacto.
   Sem cookies e sem dados de quem visita: só o tipo de ação.
   Para não contar o próprio aparelho: abrir o site com ?contar=nao (e ?contar=sim para voltar). */
(() => {
  const DESTINO = "https://quasinorte-resultados.vercel.app/api/r";
  try {
    const q = new URLSearchParams(location.search).get("contar");
    if (q === "nao") localStorage.setItem("qn-nao-contar", "1");
    if (q === "sim") localStorage.removeItem("qn-nao-contar");
    if (localStorage.getItem("qn-nao-contar")) return;
  } catch {}
  if (navigator.webdriver || !/^https:$/.test(location.protocol)) return;
  const contar = (evento) => {
    try {
      if (!navigator.sendBeacon?.(DESTINO, new Blob([evento], { type: "text/plain" })))
        fetch(DESTINO, { method: "POST", body: evento, mode: "no-cors", keepalive: true }).catch(() => {});
    } catch {}
  };
  window.contarResultado = contar;
  contar("visita");
  const tipo = (h) =>
    /^tel:/i.test(h) ? "telefone" :
    /wa\.me\/|whatsapp\.com\//i.test(h) ? "whatsapp" :
    /^mailto:/i.test(h) ? "email" :
    /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.|maps\.apple\.com/i.test(h) ? "mapa" :
    /instagram\.com\//i.test(h) ? "instagram" :
    /fresha\.com|booksy\.com|treatwell\.|thefork\.|ubereats\.com|bolt\.eu|glovoapp\.com/i.test(h) ? "reserva" : "";
  document.addEventListener("click", (e) => {
    const alvo = e.target instanceof Element ? e.target : null;
    const marcado = alvo?.closest("[data-contar]");
    if (marcado) { contar(marcado.getAttribute("data-contar")); return; }
    const a = alvo?.closest("a[href]");
    const t = a && tipo(a.getAttribute("href") || "");
    if (t) contar(t);
  }, { capture: true, passive: true });
})();
