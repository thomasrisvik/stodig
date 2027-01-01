/* Sier fra når det ligger en nyere versjon på nettet, og laster den inn.
   Sammenligner VERSJON i app.js på nettet med den som kjører. */
const FORSOKT = 'stodig-oppdatert';
let nyVersjon = null, sistSjekket = 0;

async function sjekkVersjon() {
  if (document.hidden || !data.klar || !location.protocol.startsWith('http')) return;
  if (!nyVersjon && Date.now() - sistSjekket > 60000) {
    sistSjekket = Date.now();
    try {
      const r = await fetch('app.js', { cache: 'no-cache' }); if (!r.ok) return;
      const t = await r.text(), v = +t.match(/const VERSJON = (\d+)/)?.[1];
      if (v > VERSJON) nyVersjon = { v, nytt: t.match(/const NYTT = '([^'\n]*)'/)?.[1] || '' };
    } catch { return; }
  }
  visOppdatering();
}
// Hindrer at boksen kommer igjen og igjen hvis nettet fortsatt leverer den gamle filen
function nettoppForsokt(v) { try { const f = JSON.parse(localStorage.getItem(FORSOKT) || '{}'); return f.v === v && Date.now() - f.tid < 600000; } catch { return false; } }
function visOppdatering() {
  const o = $('#oppdater');
  if (!nyVersjon || o.open || document.hidden || $('#ark').open || $('#spillerark').open || klokke || !spiller.paused || nettoppForsokt(nyVersjon.v)) return;
  o.innerHTML = `<h1 id="oppdatertittel">Ny versjon er klar</h1>${nyVersjon.nytt ? `<p>${esc(nyVersjon.nytt)}</p>` : ''}<p class="dempet">Framgangen din blir liggende.</p><button class="knapp" id="oppdaterknapp">Oppdater</button>`;
  o.showModal();
}
function oppdater() {
  const k = $('#oppdaterknapp'); k.disabled = true; k.textContent = 'Oppdaterer …';
  try { localStorage.setItem(FORSOKT, JSON.stringify({ v: nyVersjon.v, tid: Date.now() })); } catch {}
  location.reload(); // sw.js henter alltid de nyeste filene når det er nett
}
function startOppdatering() {
  $('#oppdater').addEventListener('cancel', e => e.preventDefault()); // kan ikke lukkes uten å oppdatere
  $('#oppdater').addEventListener('close', visOppdatering);
  $('#oppdater').addEventListener('click', e => { if (e.target.id === 'oppdaterknapp') oppdater(); });
  $('#ark').addEventListener('close', () => setTimeout(visOppdatering, 400));
  $('#spillerark').addEventListener('close', () => setTimeout(visOppdatering, 400));
  spiller.addEventListener('pause', () => setTimeout(visOppdatering, 1500));
  ['visibilitychange', 'pageshow'].forEach(h => (h === 'pageshow' ? window : document).addEventListener(h, () => sjekkVersjon()));
  window.addEventListener('online', () => sjekkVersjon());
  setTimeout(sjekkVersjon, 800); setInterval(sjekkVersjon, 600000);
}
