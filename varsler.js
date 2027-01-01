/* Varsler fra appen selv, klokken 9 og 18.
   Lim inn adressen til varseltjenesten på Cloudflare mellom fnuttene. Se varseltjeneste/OPPSETT.md. */
const VARSEL_URL = 'https://stodig-varsler.thomas-risvik2.workers.dev';

const VARSELLAGER = 'stodig-varsler';
const varselUrl = () => VARSEL_URL.trim().replace(/\/+$/, '');
let vs = { paa: false, sendt: '', nei: false }, varselNokkel = '';
try { vs = { ...vs, ...JSON.parse(localStorage.getItem(VARSELLAGER) || '{}') }; } catch {}
const lagreVs = () => { try { localStorage.setItem(VARSELLAGER, JSON.stringify(vs)); } catch {} };
const kanVarsle = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const erIkon = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

async function tjeneste(sti, kropp) {
  const r = await fetch(varselUrl() + sti, kropp ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(kropp) } : {});
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.feil || r.status), { status: r.status }); return d;
}
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const klarSw = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, f) => setTimeout(() => f(new Error('sw')), 10000))]);
async function abonner() {
  if (!varselNokkel) varselNokkel = (await tjeneste('/nokkel')).nokkel;
  const sw = await klarSw(), ny = bytes(varselNokkel); let abo = await sw.pushManager.getSubscription();
  const gammel = abo?.options?.applicationServerKey;
  if (gammel && String(new Uint8Array(gammel)) !== String(ny)) { await abo.unsubscribe(); abo = null; }
  abo ||= await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ny });
  await tjeneste('/paa', { abo: abo.toJSON() }); return abo;
}
async function slaaPaa() {
  if (await Notification.requestPermission() !== 'granted') { tegn(); meld('iPhone fikk ikke lov til å varsle'); return; } // må komme rett etter trykket
  meld('Slår på varsler …');
  try { await abonner(); vs.paa = true; vs.sendt = ''; lagreVs(); tegn(); await sendStatus(); meld('Varsler er slått på'); }
  catch (e) { console.log(e); tegn(); meld(navigator.onLine ? 'Det gikk ikke å slå på varsler. Prøv igjen om litt' : 'Du må ha nett for å slå på varsler'); }
}
async function slaaAv() {
  vs.paa = false; vs.sendt = ''; lagreVs(); tegn(); meld('Varsler er slått av');
  try { const abo = await (await klarSw()).pushManager.getSubscription(); if (abo) { const endpoint = abo.endpoint; await abo.unsubscribe(); await tjeneste('/av', { endpoint }); } } catch {}
}
async function testVarsel() {
  try { const abo = await abonner(); await tjeneste('/test', { endpoint: abo.endpoint }); meld('Testvarselet er sendt'); }
  catch (e) { meld(e.status === 429 ? 'Vent litt før du sender et nytt' : 'Testvarselet kom ikke fram. Prøv igjen om litt'); }
}

/* Forteller tjenesten om dagens økter er gjort, så den ikke maser */
let statusTid, statusIGang = Promise.resolve();
function statusNaa() {
  const k = iDag(), d = dagen(k), p = planFor(k), hvil = d.form === 'darlig', gjort = l => hvil || l.every(x => d.gjort.includes(x));
  return { dato: k, morgen: gjort(p.morgen), kveld: gjort(p.kveld) };
}
function sendStatus() {
  return statusIGang = statusIGang.then(async () => {
    if (!vs.paa || !varselUrl() || !data.klar) return; const s = statusNaa(), t = JSON.stringify(s); if (t === vs.sendt) return;
    try { const abo = await (await klarSw()).pushManager.getSubscription(); if (!abo) return; await tjeneste('/status', { endpoint: abo.endpoint, ...s }); vs.sendt = t; lagreVs(); } catch {}
  });
}
function statusEndret() { clearTimeout(statusTid); statusTid = setTimeout(sendStatus, 1500); }
document.addEventListener('visibilitychange', () => { if (vs.paa) { clearTimeout(statusTid); sendStatus(); } });
addEventListener('online', () => sendStatus());

/* ---------- Visning ---------- */
const snarveier = () => `<p>Varslene settes opp én gang i Snarveier-appen på iPhone. De fyller ikke kalenderen, og de kommer selv om du hopper over en dag.</p>
    <ol class="steg"><li>Åpne <b>Snarveier</b> og trykk på <b>Automatisering</b> nederst.</li><li>Trykk på <b>+</b> og velg <b>Tidspunkt</b>.</li><li>Sett klokken til 09:00, velg <b>Daglig</b> og <b>Kjør umiddelbart</b>. Trykk <b>Neste</b>.</li><li>Velg en ny, tom automatisering. Søk etter <b>Vis varsling</b> og legg den til.</li><li>Skriv «Tid for morgenøkten» og lagre.</li><li>Gjør det samme for 18:00 med «Tid for kveldsøkten».</li></ol>`;
function varselHtml() {
  if (!varselUrl()) return snarveier();
  if (!kanVarsle() || (/iPhone|iPad/.test(navigator.userAgent) && !erIkon())) return '<p>Legg appen på Hjem-skjermen og åpne den fra ikonet. Da kan du slå på varsler her.</p>';
  if (Notification.permission === 'denied') return '<p>Varsler er sperret på denne telefonen. Åpne <b>Innstillinger</b>, velg <b>Varslinger</b> og <b>Stødig</b>, og slå på <b>Tillat varslinger</b>. Kom så tilbake hit.</p>';
  return vs.paa && Notification.permission === 'granted'
    ? '<p>Varsler er på. Du får beskjed klokken 9 og 18, men ikke når dagens økter er gjort. Lørdager klokken 14 kommer nedtellingen til Hellas.</p><p><button class="knapp lys" data-v="test">Send et testvarsel</button><button class="knapp lys" data-v="av">Slå av varsler</button></p>'
    : '<p>Få beskjed klokken 9 og 18. Er du ferdig for dagen, slipper du.</p><p><button class="knapp" data-v="paa">Slå på varsler</button></p><p class="dempet">Tjenesten lagrer telefonens varslingsadresse og om dagens økter er gjort. Navn og resultater blir på telefonen.</p>';
}
function varselKort() {
  if (!varselUrl() || vs.paa || vs.nei || !kanVarsle() || !erIkon() || Notification.permission !== 'default') return '';
  return '<section class="del"><div class="boks"><h2>Vil du ha en påminnelse?</h2><p>Stødig kan gi beskjed klokken 9 og 18.</p><button class="knapp" data-v="paa">Slå på varsler</button><button class="knapp lys" data-v="nei">Nei takk</button></div></section>';
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return;
  ({ paa: slaaPaa, av: slaaAv, test: testVarsel, nei: () => { vs.nei = true; lagreVs(); tegn(); meld('Du finner varslene under Info'); } })[v]?.();
});
async function startVarsler() {
  if (!varselUrl() || !kanVarsle()) return;
  if (!vs.paa) { if (erIkon()) try { varselNokkel = (await tjeneste('/nokkel')).nokkel; } catch {} return; }
  if (Notification.permission !== 'granted') { vs.paa = false; lagreVs(); tegn(); return; }
  try { await abonner(); } catch {} // holder adressen oppdatert hvis iPhone har byttet den
  sendStatus();
}
