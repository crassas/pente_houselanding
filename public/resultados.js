// FAROL v2. Só envia uma palavra por sinal. A agenda e os pagamentos têm fontes próprias.
(() => {
  'use strict';
  const dominios = {
    'pentehouse.pt':'PH', 'tunnelbarberclub.pt':'TN', 'bestpizzaandkebab.pt':'BP',
    'restaurantedoisirmaos.pt':'DI', 'engomadoriabeatriz.pt':'EB',
    'grupo-elite-limpeza.vercel.app':'GE', 'valerias-porto.vercel.app':'VA',
    'fragil-bar.vercel.app':'FR', 'casakiwi-nine.vercel.app':'CK'
  };
  const host = location.hostname.replace(/^www\.(?=.*\.pt$)/, '');
  if (location.protocol !== 'https:' || !Object.hasOwn(dominios,host) || window.__farolV2) return;
  window.__farolV2 = true;
  const q = new URLSearchParams(location.search);
  const excluir = q.get('contar') === 'nao' || q.get('analytics') === 'exclude';
  try {
    if (excluir) localStorage.setItem('qn-nao-contar','1');
    else if (q.get('contar') === 'sim') localStorage.removeItem('qn-nao-contar');
    if (localStorage.getItem('qn-nao-contar')) return;
  } catch { /* A preferência da página continua a contar mesmo com o armazenamento bloqueado. */ }
  if (excluir || navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      window.doNotTrack === '1' || navigator.webdriver ||
      /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i.test(navigator.userAgent || '')) return;
  const destino = 'https://quasinorte-resultados.vercel.app/api/v2';
  const casa = dominios[host];
  const elite = casa === 'EB' && /^\/grupo-elite-limpeza(?:\/|$)/.test(location.pathname);
  const vistos = new Set();
  const visivel = () => !document.visibilityState || document.visibilityState === 'visible';
  const emitir = tipo => {
    if (vistos.has(tipo)) return;
    vistos.add(tipo);
    try {
      if (typeof fetch === 'function')
        fetch(destino,{method:'POST',body:tipo,keepalive:true,mode:'cors',
          credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
      else navigator.sendBeacon?.(destino,new Blob([tipo],{type:'text/plain'}));
    } catch { /* Nunca bloquear um pedido. */ }
  };
  function visita() {
    if (!visivel()) return;
    emitir('visita');
    if (q.get('utm_campaign') === 'ficha') emitir('visita-ficha');
  }
  const contactos = new Set(['whatsapp','telefone','mapa','email','instagram','externo','pedido']);
  function acao(tipo) {
    if (!vistos.has('visita')) visita();
    if (!vistos.has('visita')) return;
    if (tipo === 'reserva' && casa === 'TN') return emitir(tipo);
    if (!contactos.has(tipo)) return;
    if (elite && (tipo === 'whatsapp' || tipo === 'pedido')) tipo += '-elite';
    emitir(tipo);
  }
  window.contarResultado = acao;
  document.addEventListener('visibilitychange', visita);
  visita();
  function classificar(link) {
    if (link.protocol === 'tel:') return 'telefone';
    if (link.protocol === 'mailto:') return 'email';
    if (link.protocol !== 'https:' && link.protocol !== 'http:') return '';
    const h = link.hostname.toLowerCase(), p=link.pathname;
    if (/^(wa\.me|(?:www\.|api\.|web\.)?whatsapp\.com)$/.test(h)) return 'whatsapp';
    if (/^(maps\.app\.goo\.gl|maps\.apple\.com|maps\.google\.(com|pt))$/.test(h) ||
        /^(?:(?:www\.)?google\.(?:com|pt|es|co\.uk)|goo\.gl)$/.test(h) && /^\/maps(?:\/|$)/.test(p)) return 'mapa';
    if (/(^|\.)instagram\.com$/.test(h)) return 'instagram';
    if (/(^|\.)(fresha\.com|booksy\.com|treatwell\.(pt|com)|thefork\.(pt|com)|ubereats\.com|bolt\.eu|glovoapp\.com)$/.test(h)) return 'externo';
    return '';
  }
  // Código de um pedido, sem ligação ao visitante. Não viaja no contador. A Pente já tem o seu.
  function referencia(a, url) {
    if (casa === 'PH' || url.hostname !== 'wa.me' || url.protocol !== 'https:' ||
        !/^\/\d+\/?$/.test(url.pathname) || !url.searchParams.has('text')) return;
    const texto=url.searchParams.get('text');
    if (!texto || /\b[A-Z]{2}-[0-9A-F]{12,16}\b/.test(texto)) return;
    const bytes=crypto.getRandomValues(new Uint8Array(6));
    const ref=(elite?'GE':casa)+'-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
    url.searchParams.set('text',texto+'\n\nRef. '+ref);
    a.href=url.href;
  }
  function clique(ev) {
    if (!ev.isTrusted || !visivel() || (ev.type==='auxclick' && ev.button!==1)) return;
    const el=ev.target instanceof Element ? ev.target : null;
    const a=el?.closest('a[href]');
    const marca=el?.closest('[data-contar]')?.getAttribute('data-contar');
    let tipo='';
    try {
      if (a) {
        const url=new URL(a.href,location.href);
        tipo=classificar(url);
        if (tipo==='whatsapp') referencia(a,url);
      }
    } catch { /* O contacto original continua disponível. */ }
    if (marca==='reserva') return acao('externo');
    if (contactos.has(marca)) return acao(marca);
    if (tipo==='whatsapp' && casa==='BP') {
      // A loja assinala a encomenda no mesmo clique. Não somar dois sinais para esse gesto.
      const antes=pedidos;
      setTimeout(()=>{if (pedidos===antes) acao(tipo);},0);
    } else acao(tipo);
  }
  let pedidos=0;
  document.addEventListener('click',clique,true);
  document.addEventListener('auxclick',clique,true);
  addEventListener('app_analytics',e=>{
    if (casa==='BP' && e.detail?.event==='order_send_whatsapp') { pedidos++; acao('pedido'); }
  });
  addEventListener('elite:pedido',e=>{
    if ((casa==='GE'||elite) && ['abertura_bilhete','abertura_texto'].includes(e.detail?.stage)) acao('pedido');
  });
})();
