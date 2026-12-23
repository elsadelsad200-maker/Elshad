const loader = document.getElementById('loading');
let failed = false;
function loadError() {
  failed = true;
  loader.innerHTML =
    'Oyun başlatılamadı. Bağlantını ve WebGL desteğini kontrol et.<br><button onclick="location.reload()">Tekrar dene</button>';
}
window.addEventListener('error', loadError);
async function boot() {
  const files = [
    'vendor/three.min',
    ...[
      'engine',
      'rules',
      'geometry',
      'portrait',
      'locks',
      'outfits',
      'islands',
      'maps',
      'arsenal',
      'fighters',
      'match',
      'audio',
      'effects',
      'spirits',
      'domains',
      'abilities',
      'combat',
      'simulation',
      'camera',
      'controls',
      'multiplayer',
      'transport',
      'social',
      'challenges',
      'ui',
      'main',
    ].map((name) => 'src/' + name),
  ];
  const list = files.map((name) => {
    const tag = document.createElement('script');
    tag.src = './' + name + '.js';
    tag.async = false;
    return tag;
  });
  const bar = loader.querySelector('progress');
  bar.max = list.length;
  await Promise.all(
    list.map(
      (tag) =>
        new Promise((ok, bad) => {
          tag.onload = () => {
            bar.value++;
            ok();
          };
          tag.onerror = bad;
          document.body.append(tag);
        }),
    ),
  );
  if (failed) return;
  window.removeEventListener('error', loadError);
  loader.remove();
}
boot().catch(loadError);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      const notify = () => {
        document.querySelector('footer').textContent = 'Yeni sürüm hazır · Yenile';
      };
      if (reg.waiting) notify();
      reg.onupdatefound = () => {
        const update = reg.installing;
        update.onstatechange = () => {
          if (update.state === 'installed' && navigator.serviceWorker.controller) notify();
        };
      };
    })
    .catch(() => console.warn('Çevrimdışı kayıt kullanılamıyor.'));
}
