// Pocket Ledger Candidate 20 – read-only browser smoke test.
// Paste into DevTools Console after opening the deployed GitHub Pages app.
(async () => {
  const checks = [];
  const add = (name, ok, detail='') => checks.push({check:name, result:ok?'PASS':'CHECK', detail});
  add('Document loaded', document.readyState === 'complete', document.readyState);
  add('App navigation exists', !!document.querySelector('.tab[data-page], [data-page]'));
  add('Battle navigation exists', !!document.querySelector('[data-page="battle"]'));
  add('Weekly Boss text/code exists', /Weekly Boss Hunt|weeklyBoss/i.test(document.body.innerText + document.documentElement.innerHTML));
  add('Manifest linked', !!document.querySelector('link[rel="manifest"]'));
  add('Service worker supported', 'serviceWorker' in navigator);
  if ('serviceWorker' in navigator) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      add('Service worker registered', regs.length > 0, `${regs.length} registration(s)`);
      add('Candidate 20 cache present', (await caches.keys()).some(k => k.includes('candidate-20')), (await caches.keys()).join(', '));
    } catch (e) { add('Service worker/cache inspection', false, String(e)); }
  }
  add('No horizontal overflow at current viewport', document.documentElement.scrollWidth <= window.innerWidth, `${document.documentElement.scrollWidth}px content / ${window.innerWidth}px viewport`);
  console.table(checks);
  return checks;
})();
