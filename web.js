// Vacío = apagado. Cómo activarlos: marketing/09-medir-y-enlazar/README.md (repo gatetes).
const UMAMI_ID = '';        // identificador público del sitio en Umami
const LISTA_URL = '';       // enlace público del formulario de Brevo con doble confirmación

const params = new URLSearchParams(location.search);
const limpio = t => (t || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);

// La Store solo entiende cid: se forma con los utm de la visita, canal_pieza_aaaamm.
if (limpio(params.get('utm_source'))) {
  const cid = ['utm_source', 'utm_content', 'utm_campaign'].map(k => limpio(params.get(k)) || 'web').join('_');
  document.querySelectorAll('a[href*="apps.microsoft.com"]').forEach(a => {
    const u = new URL(a.href); u.searchParams.set('cid', cid); a.href = u;
  });
}

if (UMAMI_ID) {
  const s = document.createElement('script');
  s.src = 'https://cloud.umami.is/script.js'; s.defer = true;
  Object.assign(s.dataset, { websiteId: UMAMI_ID, domains: 'ineaki.github.io', doNotTrack: 'true' });
  document.head.append(s);
}
document.querySelectorAll('[data-si]').forEach(e => { e.hidden = !{ umami: UMAMI_ID, lista: LISTA_URL }[e.dataset.si]; });
document.querySelectorAll('a[data-lista]').forEach(a => { if (LISTA_URL) a.href = LISTA_URL; });

document.querySelectorAll('[data-enviar]').forEach(b => b.addEventListener('click', async () => {
  const url = location.origin + location.pathname + '?utm_source=recomendar&utm_medium=boton';
  try {
    if (navigator.share) await navigator.share({ title: document.title, url });
    else { await navigator.clipboard.writeText(url); b.textContent = b.dataset.copiado; }
  } catch (e) { if (e.name !== 'AbortError') prompt(b.dataset.enviar, url); }
}));

// 5 s y sin bucle; un clic lo repite. Con movimiento reducido solo se ve si se pulsa reproducir.
document.querySelectorAll('video').forEach(v => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.autoplay = false; v.pause(); v.controls = true; }
  else v.addEventListener('click', () => { v.currentTime = 0; v.play(); });
});

const gato = document.getElementById('gato');
if (gato) {
  const amor = document.getElementById('amor'), ocultar = document.getElementById('ocultar');
  const FILA = { anda: 0, sienta: 1, come: 2, duerme: 3 }, FOTOS = { anda: 12, sienta: 8, come: 8, duerme: 8 };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let modo = 'anda', foto = 0, resta = 0, x = 24, meta = innerWidth * .45, lado = 1;
  const pon = (m, pasos) => { modo = m; resta = pasos; foto = 0; amor.hidden = m !== 'come'; };
  if (quieto.matches) pon('sienta', 0);
  const pinta = () => {
    gato.style.backgroundPosition = `${-128 * foto}px ${-84 * FILA[modo]}px`;
    gato.style.transform = `translateX(${x}px) scaleX(${lado})`;
    amor.style.left = `${x + 52}px`;
  };
  const tope = () => Math.max(0, innerWidth - 128);
  setInterval(() => {
    if (gato.hidden || (quieto.matches && modo !== 'come')) return;
    x = Math.min(x, tope());
    foto = (foto + 1) % FOTOS[modo];
    if (modo === 'anda') {
      meta = Math.min(meta, tope());
      if (Math.abs(meta - x) < 5) pon(Math.random() < .35 ? 'duerme' : 'sienta', 50 + Math.random() * 60);
      else { lado = meta > x ? 1 : -1; x += 4 * lado; }
    } else if (--resta <= 0) {
      if (quieto.matches) pon('sienta', 0);
      else { pon('anda', 0); meta = Math.random() * tope(); }
    }
    pinta();
  }, 90);
  gato.addEventListener('click', () => { pon('come', 32); pinta(); });
  ocultar.addEventListener('click', () => {
    gato.hidden = !gato.hidden; amor.hidden = true;
    ocultar.textContent = gato.hidden ? ocultar.dataset.mostrar : ocultar.dataset.ocultar;
  });
  pinta(); gato.hidden = false; ocultar.hidden = false;
}
