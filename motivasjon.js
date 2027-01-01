/* Siden «Umotivert»: bare én øvelse, små utfordringer, Hellas-nedtelling, musikk og fakta.
   Vil du endre utfordringer, fakta eller reisedato, gjør du det øverst her. */
const REISE = { dato: '2027-06-29', til: 'Hellas' };
const UTFORDRINGER = [
  'Stå på ett ben mens kaffen trakter. Hold i benken, og bytt ben når du vil.',
  'Sett på en sang du liker, og marsjer på stedet til den er ferdig.',
  'Ta 10 tåhev mens du venter på maten. Hold i benken.',
  'Reis deg og sett deg 5 ganger før du setter på TV-en.',
  'Gå sidelengs langs hele kjøkkenbenken, fram og tilbake. Hold i kanten.',
  'Gå en annen runde enn du pleier med hunden i dag.',
  'Ring noen du liker, og stå eller gå mens dere prater.',
  'Gå ut i fem minutter, bare for lufta.'
];
const FAKTA = [
  ['Blant folk over 60 som trente, var det 23 prosent færre fall enn blant dem som ikke gjorde det. Tallet kommer fra 59 studier.', 'Cochrane 2019', 'https://pubmed.ncbi.nlm.nih.gov/30703272/'],
  ['Balansetrening ser ut til å virke best med tre økter i uken i 11–12 uker. Det er omtrent dette programmet.', 'Lesinski 2015', 'https://link.springer.com/article/10.1007/s40279-015-0375-y'],
  ['Trening kan bakes inn i hverdagen. I en australsk studie hadde gruppen som gjorde det 172 fall på et år, mot 224 i kontrollgruppen.', 'Clemson 2012', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3413733/'],
  ['Musikk gjør trening litt triveligere og litt mindre tung. Effekten er liten, men den går igjen i en gjennomgang av 139 studier.', 'Terry 2020', 'https://doi.org/10.1037/bul0000216'],
  ['Hvor mange ganger du reiser deg på 30 sekunder, henger tett sammen med hvor sterke bena er. Derfor bruker vi den testen her.', 'Jones 1999', 'https://pubmed.ncbi.nlm.nih.gov/10380242/']
];
/* Sanger på nettsiden. Legg filene i mappen musikk, og skriv inn navnene her hvis du vil.
   Filer som ikke finnes, blir hoppet over. Repoet er offentlig, så bruk bare musikk som er fri å dele. */
const NETTSANGER = [
  ['musikk/1.mp3', 'Sang 1'],
  ['musikk/2.mp3', 'Sang 2'],
  ['musikk/3.mp3', 'Sang 3'],
  ['musikk/4.mp3', 'Sang 4'],
  ['musikk/5.mp3', 'Sang 5']
];
const MAKS_UTFORDRINGER = 3; // så mange gir kubbe per dag

/* ---------- Hellas ---------- */
const dagerIgjen = () => mellom(iDag(), REISE.dato);
function reiseTekst() { const n = dagerIgjen(); return n < 0 ? '' : n === 0 ? `I dag går turen til ${REISE.til}!` : n === 1 ? `I morgen går turen til ${REISE.til}!` : `${n} dager til ${REISE.til}.`; }
function styrkeokterIgjen() { let n = 0; for (let k = iDag(); k < REISE.dato; k = pluss(k, 1)) if (dagtype(ukedag(k)) === 'styrke') n++; return n; }

/* ---------- Siden ---------- */
let bareEn = false, trukket = -1, faktaNr = new Date().getDate();
const nesteOvelse = () => { const p = planFor(iDag()), g = dagen(iDag()).gjort; return ['marsj', 'tandem', 'ettben', 'tahev'].concat(p.alle).find(x => p.alle.includes(x) && !g.includes(x)); };
function trekk() { let n; do n = Math.floor(Math.random() * UTFORDRINGER.length); while (n === trukket); trukket = n; }
function langtTekst() {
  const l = [];
  for (const [id, t] of Object.entries(TESTER)) {
    const r = data.tester.filter(x => x.type === id); if (r.length < 2) continue;
    const a = r[0].verdi, b = r.at(-1).verdi;
    l.push(`<li><b>${t.navn}:</b> ${b > a ? `fra ${a} til ${b} ${t.enhet}` : `${b} ${t.enhet} sist, ${a} første gang`}</li>`);
  }
  return `<h3>${totalt() ? `${kubber(totalt())} på ${dagerAktiv()} ${dagerAktiv() === 1 ? 'dag' : 'dager'}` : 'Den første kubben venter'}</h3>${l.length ? `<ul style="padding-left:1.1em;margin-top:8px">${l.join('')}</ul>` : '<p class="dempet" style="margin-top:4px">Ta testene under Framgang to ganger, så ser du forskjellen her.</p>'}`;
}
function sideUmotivert() {
  const d = dagen(iDag()), hvil = d.form === 'darlig', neste = nesteOvelse(), brukt = d.ekstra || 0, n = dagerIgjen(), f = FAKTA[((faktaNr % FAKTA.length) + FAKTA.length) % FAKTA.length];
  let h = `<header class="sidetopp"><h1>Ikke lyst i dag?</h1><p class="dempet">Det går fint. Velg det minste du orker.</p></header>`;
  if (hvil) h += '<section class="del"><div class="boks"><h2>I dag hviler du</h2><p>Du har meldt fra om dårlig form. Da er hvile riktig valg.</p></div></section>';
  else {
    h += `<section class="del"><h2>Bare én</h2><p class="dempet">${neste ? 'Gjør én øvelse, så er det lov å stoppe.' : 'Alt for i dag er gjort. Godt jobbet!'}</p>${neste ? `<p style="margin-top:12px"><button class="knapp" data-m="en">Gjør bare én: ${OVELSER[neste].navn.toLowerCase()}</button></p>` : ''}</section>`;
    h += `<section class="del"><h2>Noe annet enn det vanlige</h2>${brukt >= MAKS_UTFORDRINGER ? `<p class="dempet">Du har tatt ${brukt} utfordringer i dag. Det kommer nye i morgen.</p>`
      : trukket < 0 ? '<p class="dempet">Trekk en liten utfordring. Den gir også en kubbe.</p><p style="margin-top:12px"><button class="knapp lys" data-m="trekk">Trekk en utfordring</button></p>'
      : `<div class="test"><p class="utfordring">${UTFORDRINGER[trukket]}</p><p style="margin-top:16px"><button class="knapp" data-m="klart">Gjort, legg på en kubbe</button><button class="knapp lys" data-m="trekk">Trekk en ny</button></p></div>`}</section>`;
  }
  if (n >= 0) h += `<section class="del"><div class="reise">${n > 1 ? `<p><b>${n}</b> dager til ${REISE.til}</p><p>${styrkeokterIgjen()} styrkeøkter igjen til avreise. Da er bena klare for bakker, trapper og bading.</p>` : `<p>${reiseTekst()}</p><p>God tur!</p>`}</div></section>`;
  h += `<section class="del" id="musikk">${musikkHtml()}</section><section class="del"><h2>Så langt har du kommet</h2><div class="test">${langtTekst()}</div></section>
  <section class="del"><h2>Visste du at</h2><div class="test"><p>${f[0]}</p><p style="margin-top:8px"><a href="${f[2]}" target="_blank" rel="noopener">${f[1]}</a></p><p style="margin-top:14px"><button class="knapp lys" data-m="fakta">Vis en til</button></p></div></section>`;
  return h;
}
function enFerdig() {
  const neste = nesteOvelse();
  visArk(`<div class="arkinnhold" style="padding-top:calc(32px + env(safe-area-inset-top))"><h1>Det var den!</h1><p style="margin:12px 0 24px">Kubben ligger i skjulet. Du kan stoppe her med god samvittighet.</p><button class="knapp" data-lukk="1">Ferdig for nå</button>${neste ? `<button class="knapp lys" data-m="en">Ta én til: ${OVELSER[neste].navn.toLowerCase()}</button>` : ''}</div>`);
}

/* ---------- Musikk ----------
   To kilder: mappen musikk på nettsiden, og sanger valgt på telefonen (lagres bare der, i IndexedDB). */
let sanger = [], sangNr = 0, nettsanger = [];
async function finnNettsanger() {
  if (!location.protocol.startsWith('http')) return;
  const finnes = await Promise.all(NETTSANGER.map(([fil]) => fetch(fil, { method: 'HEAD' }).then(r => r.ok, () => false)));
  nettsanger = NETTSANGER.map(([fil, navn]) => ({ id: fil, navn, url: fil, nett: true })).filter((_, i) => finnes[i]);
  await hentSanger();
} const spiller = new Audio();
const lagerMusikk = () => new Promise((ok, feil) => { const r = indexedDB.open('stodig-musikk', 1); r.onupgradeneeded = () => r.result.createObjectStore('sanger', { keyPath: 'id', autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => feil(r.error); });
async function iLager(modus, fn) { const db = await lagerMusikk(); try { return await new Promise((ok, feil) => { const t = db.transaction('sanger', modus), r = fn(t.objectStore('sanger')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => feil(t.error); }); } finally { db.close(); } }
async function hentSanger() {
  const spilte = sanger[sangNr]?.id, alle = await iLager('readonly', s => s.getAll()).catch(() => []);
  const gamle = new Map(sanger.map(s => [s.id, s]));
  sanger = nettsanger.concat(alle.map(s => gamle.get(s.id) || { id: s.id, navn: s.navn, url: URL.createObjectURL(new Blob([s.lyd], { type: s.type || 'audio/mpeg' })) }));
  sangNr = Math.max(0, sanger.findIndex(s => s.id === spilte)); visMusikk();
}
function musikkHtml() {
  const s = !spiller.paused;
  return `<h2>Musikk</h2>${sanger.length ? `<ul class="liste">${sanger.map((x, i) => `<li><button class="rad" data-m="sang" data-nr="${i}"><b>${esc(x.navn)}</b>${i === sangNr && s ? '<span>Spiller nå</span>' : ''}</button>${x.nett ? '' : `<button class="fjern" data-m="fjern" data-nr="${i}" aria-label="Fjern ${esc(x.navn)}">Fjern</button>`}</li>`).join('')}</ul>
    <div class="spill"><button class="knapp" data-m="spill">${s ? 'Pause' : 'Spill'}</button><button class="knapp lys" data-m="neste">Neste sang</button></div>` : '<p class="dempet">Legg inn noen sanger du liker, og sett dem på når du trener.</p>'}
    <p style="margin-top:12px"><button class="knapp lys" data-m="legg">Legg til sanger</button></p><input type="file" id="lydfil" accept="audio/*,.mp3,.m4a" multiple hidden>`;
}
const musikkKnapp = () => sanger.length ? `<p style="margin-top:12px"><button class="knapp lys" data-m="spill">${spiller.paused ? 'Sett på musikk' : 'Pause musikken'}</button></p>` : '';
function visMusikk() {
  const m = $('#musikk'), k = $('#musikkidag'); if (m) m.innerHTML = musikkHtml(); if (k) k.innerHTML = musikkKnapp();
  try { navigator.mediaSession.playbackState = spiller.paused ? 'paused' : 'playing'; } catch {}
}
function spillSang(nr) {
  if (!sanger.length) return; sangNr = (nr + sanger.length) % sanger.length; spiller.src = sanger[sangNr].url;
  spiller.play().catch(e => { if (e.name !== 'AbortError') meld(navigator.onLine ? 'Denne sangen lar seg ikke spille av' : 'Denne sangen trenger nett'); });
  try { navigator.mediaSession.metadata = new MediaMetadata({ title: sanger[sangNr].navn, artist: 'Stødig' }); navigator.mediaSession.setActionHandler('nexttrack', () => spillSang(sangNr + 1)); navigator.mediaSession.setActionHandler('previoustrack', () => spillSang(sangNr - 1)); } catch {}
}
spiller.addEventListener('ended', () => spillSang(sangNr + 1));
['play', 'pause'].forEach(h => spiller.addEventListener(h, () => visMusikk()));
async function leggTilSanger(filer) {
  let n = 0;
  for (const f of filer) try { const lyd = await f.arrayBuffer(); await iLager('readwrite', s => s.add({ navn: f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' '), type: f.type, lyd })); n++; } catch {}
  await hentSanger().catch(() => {}); try { navigator.storage?.persist?.(); } catch {}
  meld(n === filer.length ? `${n} ${n === 1 ? 'sang' : 'sanger'} lagt til` : n ? `${n} av ${filer.length} sanger ble lagt til` : 'Sangene ble ikke lagret. Prøv igjen, eller frigjør plass på telefonen');
}
async function fjernSang(nr) {
  const s = sanger[nr]; if (!s || s.nett) return;
  if (nr === sangNr) { spiller.pause(); spiller.removeAttribute('src'); }
  await iLager('readwrite', l => l.delete(s.id)); URL.revokeObjectURL(s.url); await hentSanger(); meld('Sangen er fjernet');
}

/* ---------- Trykk ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return; const nr = +b.dataset.nr;
  ({
    en: () => { const id = nesteOvelse(); if (id) { bareEn = true; visDag = iDag(); apne(id); } },
    trekk: () => { trekk(); tegn(); },
    klart: () => { const for_ = totalt(); endreDag(iDag(), d => d.ekstra = (d.ekstra || 0) + 1); trukket = -1; const m = MAAL.find(x => x[0] > for_ && x[0] <= totalt()); tegn(); meld(m ? `${kubber(m[0])}. ${m[1]}!` : 'En kubbe til i skjulet'); },
    fakta: () => { faktaNr++; tegn(); },
    spill: () => { if (!spiller.paused) spiller.pause(); else if (spiller.src) spiller.play().catch(() => spillSang(sangNr)); else spillSang(sangNr); },
    neste: () => spillSang(sangNr + 1), sang: () => spillSang(nr), fjern: () => fjernSang(nr).catch(() => meld('Sangen ble ikke fjernet. Prøv igjen')),
    legg: () => $('#lydfil').click()
  })[b.dataset.m]?.();
});
document.addEventListener('change', e => { if (e.target.id === 'lydfil' && e.target.files.length) { leggTilSanger([...e.target.files]); } });
