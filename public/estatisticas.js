// Estatísticas das páginas públicas. A recolha não depende do servidor FAROL.
(() => {
  'use strict';
  if (location.origin !== 'https://pentehouse.pt' || window.top !== window) return;
  const q = new URLSearchParams(location.search);
  if (q.get('contar') === 'nao' || q.get('analytics') === 'exclude' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      window.doNotTrack === '1' || navigator.webdriver ||
      /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i.test(navigator.userAgent)) return;
  try {
    if (localStorage.getItem('qn-nao-contar')) return;
  } catch { /* A preferência da página continua válida. */ }
  if (document.querySelector('script[data-cf-beacon], script[src^="https://static.cloudflareinsights.com/beacon.min.js"]')) return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', '{"token":"06fa7070c4604a35a7dc44a921b8cd56","spa":false}');
  document.head.appendChild(script);
})();
