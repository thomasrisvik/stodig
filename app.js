'use strict';
/* Alt lagres bare på denne telefonen, under nøkkelen LAGER. */
// Øk tallet for hver ny utgave, ellers får ikke telefonene beskjed. NYTT vises i boksen «Ny versjon er klar».
const VERSJON = 15;
const NYTT = 'Trykk på sangen som spilles, så kan du spole og bytte sang.';
const LAGER = 'stodig-v1', START = '2027-01-01';
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HAKE = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';

const tom = () => ({ navn: '', klar: false, trinn: 1, trinnFra: START, vent: '', dager: {}, tester: [] });
let data = tom(), lagringOk = true;
try { data = { ...tom(), ...JSON.parse(localStorage.getItem(LAGER) || '{}') }; } catch { lagringOk = false; }
function lagre() { try { localStorage.setItem(LAGER, JSON.stringify(data)); } catch { lagringOk = false; } statusEndret(); }

/* ---------- Datoer (lokal tid) ---------- */
const nokkel = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dato = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const pluss = (k, n) => { const d = dato(k); d.setDate(d.getDate() + n); return nokkel(d); };
const iDag = () => nokkel(new Date());
const ukedag = k => dato(k).getDay() || 7;
const mandag = k => pluss(k, 1 - ukedag(k));
const mellom = (a, b) => Math.round((dato(b) - dato(a)) / 864e5);
const langDato = k => dato(k).toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' });
const stor = t => t[0].toUpperCase() + t.slice(1);

/* ---------- Plan og framgang ---------- */
const dagen = k => data.dager[k] || { gjort: [], form: '', folelse: '', trinn: data.trinn };
function endreDag(k, fn) { const d = { ...dagen(k), gjort: [...dagen(k).gjort] }; fn(d); data.dager[k] = d; lagre(); }
function planFor(k) {
  const d = dagen(k), type = dagtype(ukedag(k)), p = PLAN[type], t = d.trinn;
  const med = id => (OVELSER[id].fraTrinn || 1) <= t;
  let morgen = p.morgen.filter(med), kveld = p.kveld.filter(med);
  if (d.form === 'sliten') { morgen = morgen.slice(0, type === 'styrke' ? 3 : 1); kveld = kveld.slice(0, 1); }
  return { type, navn: p.navn, morgen, kveld, trinn: t, alle: [...morgen, ...kveld] };
}
const dose = (id, t, kort) => kort ? { gatur: 'En kort tur, omtrent 10 minutter', marsj: '1 minutt' }[id] || OVELSER[id].dose[0] : OVELSER[id].dose[t - 1];
const sum = d => d.gjort.length + (d.ekstra || 0); // ekstra = kubber fra de gamle utfordringene, beholdes så ingen mister noe
const antall = k => sum(dagen(k));
const totalt = () => Object.values(data.dager).reduce((s, d) => s + sum(d), 0);
const ukesum = k => { const m = mandag(k); let s = 0; for (let i = 0; i < 7; i++) s += antall(pluss(m, i)); return s; };
const dagerAktiv = () => Object.values(data.dager).filter(sum).length;
const kubber = n => `${n} ${n === 1 ? 'kubbe' : 'kubber'}`;

// Styrkeøkter på dette trinnet der minst tre øvelser om morgenen er gjort
function styrkeokter() {
  return Object.keys(data.dager).filter(k => k >= data.trinnFra && data.dager[k].trinn === data.trinn && dagtype(ukedag(k)) === 'styrke' &&
    data.dager[k].form !== 'sliten' && PLAN.styrke.morgen.filter(id => data.dager[k].gjort.includes(id)).length >= 4).sort();
}
function trinnforslag() {
  if (data.vent && iDag() < data.vent) return '';
  const o = styrkeokter(), siste = o.slice(-2).map(k => data.dager[k].folelse);
  if (siste.length === 2 && siste.every(f => f === 'tung') && data.trinn > 1) return 'ned';
  if (data.trinn < 4 && o.length >= 8 && !siste.includes('tung')) return 'opp';
  return '';
}
const MAAL = [[1, 'Første kubbe på plass'], [25, 'Nok til en god peiskveld'], [75, 'En ukes fyring'], [150, 'Skjulet begynner å fylles'], [300, 'En ordentlig vedstabel'], [450, 'Klar for resten av vinteren']];

/* ---------- Vedskjulet ---------- */
function kubbe(x, y, i, ny) {
  const r = 14.2, v = (i * 137) % 360, f = ['#e9c78f', '#e2b97a', '#eed2a2', '#d9ad6e'][i * 7 % 4];
  return `<g class="kubbe${ny ? ' ny' : ''}"><g transform="translate(${x} ${y}) rotate(${v})"><circle r="${r}" fill="#4f3423"/><circle r="${r - 2.6}" fill="${f}"/><circle r="6.6" fill="none" stroke="#b98a55" stroke-width="1.3"/><circle r="2.3" fill="#b98a55"/><path d="M0 0L${r - 4} 2" stroke="#8a5f38" stroke-width="1.6"/></g></g>`;
}
function skjul(n, ny) {
  const plass = []; let rad = 0;
  while (plass.length < 55) { const c = rad % 2 ? 10 : 11; for (let i = 0; i < c; i++) plass.push([34 + (rad % 2 ? 14.6 : 0) + i * 29.2, 148 - rad * 25.2]); rad++; }
  const v = Math.min(n, 55);
  return `<svg class="skjul" viewBox="0 0 360 172" role="img" aria-label="Vedskjul med ${kubber(n)}">
    <rect x="12" y="22" width="336" height="150" fill="#8c2818"/><rect x="18" y="26" width="324" height="138" fill="#2c1712"/>
    ${[72, 126, 180, 234, 288].map(x => `<path d="M${x} 26V163" stroke="#3b211a" stroke-width="2"/>`).join('')}
    ${plass.slice(0, v).map((p, i) => kubbe(p[0], p[1], i, ny && i === v - 1)).join('')}
    <rect x="8" y="163" width="344" height="9" fill="#a8321f"/><rect x="8" y="20" width="10" height="152" fill="#fff"/><rect x="342" y="20" width="10" height="152" fill="#fff"/>
    <path d="M0 26L10 4H350L360 26z" fill="#0c1f1a"/><path d="M9 6Q60-3 120 3T240 2T351 6L354 12Q300 8 250 13T150 11T60 13T6 12z" fill="#fff"/></svg>`;
}

const tilTopps = () => { $('#side').scrollTop = 0; };
/* Setter høyden til plassen appen faktisk har.
   Ikonet på Hjem-skjermen: med «black-translucent» i index.html fyller appen hele skjermen, og #klokkefelt holder klokken fri.
   Er ikonet lagt til med «default», starter appen under klokken, men iPhone oppgir likevel full skjermhøyde. Da trekker vi fra klokkefeltet selv. */
function maalHoyde() {
  let h = Math.min(window.innerHeight, document.documentElement.clientHeight);
  const ikon = navigator.standalone === true, staaende = window.innerHeight > window.innerWidth;
  if (ikon && staaende && $('#klokkefelt').offsetHeight === 0 && h > screen.height - 20) h -= screen.height >= 800 ? 62 : 20;
  if (h > 200) document.documentElement.style.setProperty('--hoyde', h + 'px');
}
maalHoyde();
// Bunnen tones ut så lenge det er mer å lese. Den lille pilen vises bare til man begynner å rulle
function oppdaterMer() {
  for (const [boks, pil] of [[$('#side'), $('#mer')], [$('#ark'), $('#ark .mer')]]) if (pil) {
    const vis = boks.scrollHeight - boks.clientHeight - boks.scrollTop > 12;
    pil.parentElement.classList.toggle('harmer', vis);
    pil.parentElement.classList.toggle('pek', vis && boks.scrollTop < 24);
  }
}
['#side', '#ark'].forEach(b => $(b).addEventListener('scroll', oppdaterMer, { passive: true }));
new ResizeObserver(oppdaterMer).observe($('#side'));
document.fonts?.ready.then(oppdaterMer);
document.addEventListener('change', () => requestAnimationFrame(oppdaterMer));
document.addEventListener('click', e => {
  const p = e.target.closest('.mer'); if (!p) return; const b = p.closest('#ark') || $('#side');
  b.scrollBy({ top: b.clientHeight * .7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
// Retter opp visningen hvis iPhone har forskjøvet den (delingsmeny, tastatur)
function rettOpp() { maalHoyde(); if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && (window.scrollX || window.scrollY)) window.scrollTo(0, 0); }
['focus', 'pageshow', 'resize', 'orientationchange'].forEach(h => window.addEventListener(h, () => setTimeout(rettOpp, 60)));
document.addEventListener('visibilitychange', () => setTimeout(rettOpp, 60));
document.addEventListener('focusout', () => setTimeout(rettOpp, 120));

/* ---------- Sider ---------- */
let fane = 'idag', visDag = iDag(), nyKubbe = false, sistIdag = iDag();
const IKON = {
  idag: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M9 20v-5h6v5"/>', framgang: '<path d="M5 20v-6M12 20V9M19 20V4"/>',
  ovelser: '<circle cx="13" cy="4.5" r="2"/><path d="M8 21l3-7 3 3v4M7 11l4-3 3 1 3 3M11 8l0 6"/>', umotivert: '<path d="M12 3q1 4 4 6.500a6.500 6.500 0 1 1-9.500 1q1 1.500 2.500 1.500Q8 7 12 3z"/>', hjelp: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>'
};
const FANER = { idag: 'I dag', framgang: 'Framgang', ovelser: 'Øvelser', umotivert: 'Umotivert', hjelp: 'Info' };

function tegnMeny() {
  $('#meny').hidden = !data.klar; $('#meny').style.display = data.klar ? '' : 'none';
  $('#meny').innerHTML = Object.entries(FANER).map(([id, n]) => `<button data-fane="${id}" ${fane === id ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[id]}</svg>${n}</button>`).join('');
}
function tegn() {
  tegnMeny();
  $('#side').innerHTML = !data.klar ? sideStart() : { idag: sideIdag, framgang: sideFramgang, ovelser: sideOvelser, umotivert: sideUmotivert, hjelp: sideHjelp }[fane]();
  nyKubbe = false; oppdaterMer();
}
const STOPP = `<ul><li><b>Brystsmerter, plutselig tung pust eller besvimelse:</b> ring <a href="tel:113">113</a>.</li>
  <li><b>Svimmel eller uvel under øvelsene:</b> stopp, sett deg og ring legen samme dag.</li>
  <li><b>Hoven, øm eller varm legg på én side:</b> ring legen eller legevakten på <a href="tel:116117">116 117</a> med en gang.</li>
  <li><b>Feber, blod i urinen, eller økende smerte ved et arr eller i foten:</b> ring legen eller legevakten.</li>
  <li><b>Har du falt, eller blir balansen dårligere:</b> ta det opp med legen.</li></ul>`;

function sideStart() {
  return `<header class="topp"><h1>Velkommen til Stødig</h1><p>Bygg opp igjen styrken og balansen, økt for økt.</p>${skjul(18)}</header>
  <p class="stabeltekst">Hver øvelse du gjør, blir en vedkubbe i skjulet.</p>
  <form class="del" id="startskjema">
    <label for="navn"><h2>Hva heter du?</h2></label><input class="felt" id="navn" autocomplete="given-name" placeholder="Fornavn" maxlength="30">
    <h2 style="margin-top:28px">Har du hatt noe av dette siden operasjonene?</h2><p class="dempet">Kryss av for det som passer.</p>
    ${['Jeg har falt eller holdt på å falle', 'Jeg blir svimmel når jeg reiser meg', 'Jeg får brystsmerter eller blir uvanlig tungpustet', 'Det gjør vondt ved et operasjonsarr'].map(t => `<label class="hake"><input type="checkbox" name="plage"><span>${t}</span></label>`).join('')}
    <div id="legeboks" class="boks stopp" hidden><h3>Snakk med legen før du begynner</h3><p>Det kan finnes en årsak som bør sjekkes først. Har du brystsmerter nå, ring <a href="tel:113">113</a>.</p>
      <label class="hake"><input type="checkbox" id="legeok"><span>Jeg har snakket med legen om dette og fått klarsignal</span></label></div>
    <h2 style="margin-top:28px">Hvor skal du begynne?</h2><p class="dempet">Prøv disse to ved kjøkkenbenken. Kryss av for det du klarer lett og uten smerter. Klarer du begge, begynner du på trinn 2.</p>
    ${['Reise meg fra en stol 10 ganger uten å bruke hendene', 'Stå med hæl mot tå i 10 sekunder på hver side uten støtte'].map(t => `<label class="hake"><input type="checkbox" name="klarer"><span>${t}</span></label>`).join('')}
    <div class="boks"><h3>Før du setter i gang</h3><ul><li>Stå ved kjøkkenbenken eller en stødig stol.</li><li>Bruk sko som sitter godt.</li><li>Det skal kjennes. Gjør det vondt, stopper du.</li></ul></div>
    <p style="margin:22px 0"><button type="button" class="knapp" id="startknapp" data-start="1">Begynn</button></p></form>`;
}

function liste(k, ids, kort) {
  const d = dagen(k);
  return `<ul class="liste">${ids.map(id => { const g = d.gjort.includes(id); return `<li class="${g ? 'gjort' : ''}"><button class="rad" data-apne="${id}"><b>${OVELSER[id].navn}</b><span>${dose(id, d.trinn, kort)}</span></button>
    <button class="kryss" data-kryss="${id}" aria-pressed="${g}" aria-label="${OVELSER[id].navn}: gjort"><i>${HAKE}</i></button></li>`; }).join('')}</ul>`;
}
// Hilsenen følger klokken på telefonen. Tallet er timen hilsenen gjelder fra.
const HILSENER = [[0, 'Hei'], [5, 'God morgen'], [10, 'God formiddag'], [12, 'God ettermiddag'], [18, 'God kveld']];
const hilsen = (t = new Date().getHours()) => HILSENER.filter(([fra]) => t >= fra).pop()[1];
function sideIdag() {
  const k = visDag, erIdag = k === iDag(), d = dagen(k), p = planFor(k), t = new Date().getHours();
  const hils = hilsen(t) + (data.navn ? ', ' + esc(data.navn) : '');
  const uke = ukesum(k), morgenFerdig = p.morgen.every(i => d.gjort.includes(i)), alt = p.alle.every(i => d.gjort.includes(i));
  const kort = d.form === 'sliten', forslag = erIdag && trinnforslag();
  const ikveld = erIdag && t >= 15;
  const igaar = pluss(iDag(), -1), pause = erIdag && antall(k) === 0 && totalt() > 0 && antall(igaar) === 0;
  let h = `<header class="topp">${erIdag ? '' : '<button class="tilbake" data-dag="idag">Tilbake til i dag</button>'}<h1>${erIdag ? hils : stor(langDato(k))}</h1><p>${erIdag ? stor(langDato(k)) + '. ' : ''}${p.navn}, trinn&nbsp;${p.trinn}.</p>${erIdag && reiseTekst() ? `<p>${reiseTekst()}</p>` : ''}${skjul(uke, nyKubbe)}</header>
  <p class="stabeltekst">${uke ? `${kubber(uke)} i skjulet ${erIdag ? 'denne uken' : 'den uken'}.` : pause ? 'Ny stabel, nye muligheter. Én øvelse er nok til å komme i gang igjen.' : 'Gjør en øvelse, så ligger den første kubben her.'}</p>`;
  if (!lagringOk) h += '<div class="del"><div class="boks stopp"><h3>Framgangen blir ikke lagret</h3><p>Skru av privat surfing, eller åpne appen fra ikonet på Hjem-skjermen.</p></div></div>';
  if (erIdag) h += varselKort() + `<section class="del"><h2>Hvordan er formen i dag?</h2><div class="valg">${[['bra', 'Bra'], ['sliten', 'Litt sliten'], ['darlig', 'Dårlig']].map(([v, n]) => `<button data-form="${v}" aria-pressed="${d.form === v}">${n}</button>`).join('')}</div>
    ${kort ? '<div class="boks"><p>Kort økt i dag. Den teller like mye.</p></div>' : ''}</section>`;
  if (d.form === 'darlig') {
    const flere = dagen(pluss(k, -1)).form === 'darlig';
    h += `<section class="del"><div class="boks ${flere ? 'stopp' : ''}"><h2>${flere ? 'Dårlig form flere dager på rad' : 'Hvil i dag'}</h2><p>${flere ? 'Ring legen og fortell om det, særlig så kort tid etter en operasjon.' : 'Hvile er en del av treningen. Ny økt i morgen.'}</p></div>
      <div class="boks stopp"><h3>Når du skal ringe</h3>${STOPP}</div></section>`;
    return h;
  }
  if (forslag === 'opp') h += `<section class="del"><div class="boks"><h2>Klar for trinn ${data.trinn + 1}?</h2><p>Du har gjort ${styrkeokter().length} styrkeøkter på trinn ${data.trinn}. Trinntesten viser om du er klar. Den tar et par minutter.</p><button class="knapp" data-trinntest="1">Ta trinntesten</button><button class="knapp lys" data-vent="1">Ikke ennå</button></div></section>`;
  if (forslag === 'ned') h += `<section class="del"><div class="boks"><h2>Vil du gå et trinn ned?</h2><p>De to siste styrkeøktene kjentes tunge. Et roligere trinn en stund gir ofte bedre framgang.</p><button class="knapp" data-trinn="${data.trinn - 1}">Gå til trinn ${data.trinn - 1}</button><button class="knapp lys" data-vent="1">Fortsett som nå</button></div></section>`;
  const mo = `<section class="del"><h2>Morgenøkt</h2><p class="dempet">${{ styrke: kort ? 'Omtrent 5 minutter' : 'Omtrent 10–20 minutter. Ta pauser når du vil', tur: 'Ta turen når det passer deg', rolig: 'En fin dag for bare en liten tur' }[p.type]}. Trykk på en øvelse for å se hvordan.</p><div id="musikkidag">${musikkKnapp()}</div>${liste(k, p.morgen, kort)}
    ${p.type === 'styrke' && morgenFerdig ? `<h3 style="margin-top:18px">Hvordan kjentes økten?</h3><div class="valg">${[['lett', 'Lett'], ['passe', 'Passe'], ['tung', 'Tung']].map(([v, n]) => `<button data-folelse="${v}" aria-pressed="${d.folelse === v}">${n}</button>`).join('')}</div>` : ''}</section>`;
  const kv = `<section class="del"><h2>Kveldsøkt</h2><p class="dempet">Et par minutter ved kjøkkenbenken.</p>${liste(k, p.kveld, kort)}</section>`;
  h += ikveld && morgenFerdig ? kv + mo : mo + kv;
  if (erIdag && data.trinn < 4 && forslag !== 'opp') h += `<section class="del"><h2>For lett?</h2><p class="dempet">Da kan du ta trinntesten. Består du, går du rett til trinn ${data.trinn + 1}.</p><p style="margin-top:12px"><button class="knapp lys" data-trinntest="1">Ta trinntesten</button></p></section>`;
  if (alt) h += `<section class="del"><div class="boks"><h2>Dagens ved er i hus</h2><p>${erIdag ? 'Godt jobbet. Resten av dagen er din.' : 'Alt er gjort denne dagen.'}</p></div></section>`;
  return h;
}

function kalender() {
  const idag = iDag(), m0 = mandag(START), uker = Math.max(12, Math.floor(mellom(m0, idag) / 7) + 1);
  const fra = Math.max(0, uker - 12);
  let h = '<div class="kal"><span>Uke</span>' + ['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'].map(x => `<span>${x}</span>`).join('');
  for (let u = fra; u < uker; u++) {
    h += `<span>${u + 1}</span>`;
    for (let i = 0; i < 7; i++) {
      const k = pluss(m0, u * 7 + i), d = dagen(k), ferdig = d.gjort.length && planFor(k).alle.every(x => d.gjort.includes(x));
      const st = ferdig ? 'alt' : sum(d) ? 'noe' : d.form === 'darlig' ? 'hvil' : '';
      h += k < START ? '<span></span>' : `<button class="${st} ${k === idag ? 'idag' : ''}" data-dag="${k}" ${k > idag ? 'disabled' : ''} aria-label="${langDato(k)}${st ? ', ' + { alt: 'alt gjort', noe: 'noe gjort', hvil: 'hviledag' }[st] : ''}">${dato(k).getDate()}</button>`;
    }
  }
  return h + '</div><div class="tegnfork"><span style="--c:#245a4b">Alt gjort</span><span style="--c:#f0d9b2;--k:#a87843">Noe gjort</span><span style="--c:#fff;--k:#9fb8ae">Hvilte</span></div>';
}
const TESTER = {
  stol: { navn: 'Reis deg på 30 sekunder', enhet: 'ganger', hva: 'Hvor mange ganger klarer du å reise deg helt opp fra stolen på 30 sekunder?', steg: ['Sett stolen inntil veggen.', 'Kryss armene over brystet. Trenger du hendene, bruker du dem, men gjør det likt hver gang.', 'Trykk start og tell hver gang du står helt oppreist.'] },
  ben: { navn: 'Stå på ett ben', enhet: 'sekunder', hva: 'Hvor lenge klarer du å stå på ett ben uten å støtte deg?', steg: ['Stå helt inntil kjøkkenbenken.', 'Trykk start og løft den ene foten.', 'Trykk stopp når du setter foten ned eller tar tak. 30 sekunder er nok.'] }
};
function stolper(type) {
  const t = data.tester.filter(x => x.type === type).slice(-6), maks = Math.max(1, ...t.map(x => x.verdi));
  return t.length ? `<div class="stolper">${t.map(x => `<div><b>${x.verdi}</b><i style="height:${Math.max(4, x.verdi / maks * 90)}px"></i>${dato(x.dato).getDate()}.${dato(x.dato).getMonth() + 1}.</div>`).join('')}</div>` : '';
}
function sideFramgang() {
  const n = totalt();
  return `<header class="sidetopp"><h1>${n ? `${kubber(n)} stablet på ${dagerAktiv()} ${dagerAktiv() === 1 ? 'dag' : 'dager'}` : 'Her ser du framgangen din'}</h1><p class="dempet">Hopper du over en dag, mister du ingenting.</p></header>
  <section class="del"><h2>Dagene dine</h2><p class="dempet">Trykk på en dag for å krysse av i etterkant.</p>${kalender()}</section>
  <section class="del"><h2>Test deg selv</h2><p class="dempet">Gjør testene når du er uthvilt, og gjenta dem annenhver uke.</p>
  ${Object.entries(TESTER).map(([id, t]) => `<div class="test"><h3>${t.navn}</h3><p class="dempet">${t.hva}</p>${stolper(id)}<p style="margin-top:14px"><button class="knapp lys" data-test="${id}">Ta testen</button></p></div>`).join('')}</section>
  <section class="del"><h2>Vedstabelen</h2><ul class="maal">${MAAL.map(([g, t]) => `<li class="${n >= g ? 'naadd' : ''}"><b>${kubber(g)}:</b> ${t}${n >= g ? ' <span class="dempet">(nådd)</span>' : ''}</li>`).join('')}</ul></section>
  <section class="del"><button class="knapp" data-del="1">Del framgangen</button></section>`;
}
let visTrinn = data.trinn;
const trinnvalg = valgt => `<div class="valg fire">${[1, 2, 3, 4].map(t => `<button data-vistrinn="${t}" aria-pressed="${valgt === t}">Trinn ${t}</button>`).join('')}</div>`;
function sideOvelser() {
  const v = visTrinn, g = [['Styrke og balanse', PLAN.styrke.morgen, 'Mandag, onsdag og fredag'], ['Ut og gå', PLAN.tur.morgen, 'Tirsdag, torsdag og lørdag. Søndag er det bare turen'], ['Balanse om kvelden', PLAN.styrke.kveld, 'Et par minutter hver kveld']];
  let om;
  if (v === data.trinn) om = v < 4 ? `<h2>Du er på trinn ${v}</h2><p>Er øvelsene for lette? Ta trinntesten for å gå videre.</p><button class="knapp" data-trinntest="1">Ta trinntesten</button>`
    : '<h2>Du er på trinn 4, det øverste</h2><p>Blir det for lett, tar du en omgang til av styrkeøvelsene eller bruker litt tyngre vektmansjetter. Fortsett tre ganger i uken, så holder du på det du har bygd opp.</p>';
  else if (v === data.trinn + 1) om = `<h2>Trinn ${v} er det neste for deg</h2><p>Her ser du hva som venter. Består du trinntesten, kan du begynne med en gang.</p><button class="knapp" data-trinntest="1">Ta trinntesten</button>`;
  else if (v > data.trinn) om = `<h2>Trinn ${v} kommer senere</h2><p>Her ser du hva som venter. Først tar du testen til trinn ${data.trinn + 1}.</p><button class="knapp" data-trinntest="1">Ta trinntesten til trinn ${data.trinn + 1}</button>`;
  else om = `<h2>Trinn ${v} er roligere</h2><p>Du er på trinn ${data.trinn}. Du kan gå tilbake når du vil.</p><button class="knapp lys" data-trinn="${v}">Gå tilbake til trinn ${v}</button>`;
  return `<header class="sidetopp"><h1>Øvelsene</h1><p class="dempet">Trykk på et trinn for å se øvelsene.</p>${trinnvalg(v)}</header><section class="del"><div class="boks">${om}</div></section>` +
    g.map(([n, ids, nar]) => `<section class="del"><h2>${n}</h2><p class="dempet">${nar}.</p><ul class="liste">${ids.filter(id => (OVELSER[id].fraTrinn || 1) <= v).map(id => `<li><button class="rad" data-apne="${id}" data-se="1"><b>${OVELSER[id].navn}</b><span>${(OVELSER[id].fraTrinn || 1) === v && v > 1 ? 'Ny på dette trinnet: ' : ''}${dose(id, v)}</span></button></li>`).join('')}</ul></section>`).join('');
}
function sideHjelp() {
  return `<header class="sidetopp"><h1>Informasjon</h1></header>
  <section class="del tekst"><h2>Trinnene</h2><p>Programmet har fire trinn. Regn med omtrent tre uker på hvert, men ta den tiden du trenger. Er det for lett, kan du ta trinntesten når som helst.</p>
    ${trinnvalg(data.trinn)}
    <h3>Trinntesten</h3><p>Testen har to deler, og begge brukes av helsepersonell til å måle styrke og balanse:</p>
    <ul>${[2, 3, 4].map(t => `<li><b>Til trinn ${t}:</b> reise deg ${KRAV[t].stol} ganger på 30 sekunder, og stå ${KRAV[t].stilling} i ${KRAV[t].sek} sekunder på hver side.</li>`).join('')}</ul>
    <p class="dempet">I det amerikanske programmet STEADI regnes færre enn 12 ganger som under gjennomsnittet for menn på 70–74 år (11 ved 75–79). Å ikke klare hæl mot tå i 10 sekunder er et tegn på økt risiko for fall. Testene er godt prøvd ut, men at akkurat disse grensene åpner neste trinn, er valgt for denne appen.</p></section>
  <section class="del tekst"><h2>Veien tilbake til vedhoggingen</h2><ul><li><b>Trinn 1:</b> den vanlige turen med hunden.</li><li><b>Trinn 2:</b> bære inn ved.</li><li><b>Trinn 3:</b> stable ved.</li><li><b>Trinn 4:</b> kløyve ved, ti minutter av gangen til å begynne med.</li></ul><p>Avklar kløyvingen med legen først.</p></section>
  <section class="del tekst"><h2>Påminnelser klokken 9 og 18</h2>${varselHtml()}</section>
  <section class="del tekst"><h2>Hvorfor dette virker</h2>
    <p>De fleste øvelsene kommer fra Otago-programmet, et treningsprogram fra New Zealand som er laget for å trene opp styrke og balanse hos folk over 65. Armhev mot vegg er lagt til for å styrke overkroppen.</p>
    <p>En stor gjennomgang fra Cochrane, med 59 studier og nesten 13 000 deltakere, fant 23 prosent færre fall blant dem over 60 som trente. Øvelser for balanse og funksjon var blant det som virket best dokumentert.</p>
    <p>Balansetrening ser ut til å gi størst effekt med tre økter i uken i 11–12 uker. Det passer med oppsettet her.</p>
    <ul><li><a href="https://pubmed.ncbi.nlm.nih.gov/30703272/" target="_blank" rel="noopener">Cochrane 2019: trening og fall</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3413733/" target="_blank" rel="noopener">Clemson 2012: trening i hverdagen</a></li><li><a href="https://link.springer.com/article/10.1007/s40279-015-0375-y" target="_blank" rel="noopener">Lesinski 2015: hvor mye balansetrening</a></li><li><a href="https://www.med.unc.edu/aging/cgwep/files/2018/09/OtagoExercises.pdf" target="_blank" rel="noopener">Øvelsesheftet til Otago-programmet</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/10380242/" target="_blank" rel="noopener">Jones 1999: reise seg på 30 sekunder</a></li><li><a href="https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-4Stage-508.pdf" target="_blank" rel="noopener">CDC: balansetesten med fire stillinger</a></li><li><a href="https://www.helsedirektoratet.no/faglige-rad/fallforebygging-hos-eldre" target="_blank" rel="noopener">Helsedirektoratet: fallforebygging hos eldre</a></li></ul>
    <p class="dempet">Studiene gjelder folk over 60 generelt, ikke folk som nettopp er operert. Appen erstatter ikke råd fra lege eller fysioterapeut.</p></section>
  <section class="del tekst"><h2>Sikkerhetskopi</h2><p>Framgangen ligger bare på denne telefonen. Ta en kopi av og til.</p><button class="knapp lys" data-kopi="1">Lagre en kopi</button><button class="knapp lys" data-hent="1">Hent inn en kopi</button><input type="file" id="fil" accept=".json,application/json" hidden><p class="dempet" style="margin-top:28px">Versjon ${VERSJON}</p></section>`;
}

/* ---------- Øvelsesark og nedtelling ---------- */
let klokke = null, aapen = null, lyd = null, vaaken = null;
function pip(hz = 880, s = .18) { try { const o = lyd.createOscillator(), g = lyd.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(.25, lyd.currentTime); g.gain.exponentialRampToValueAtTime(.001, lyd.currentTime + s); o.connect(g).connect(lyd.destination); o.start(); o.stop(lyd.currentTime + s); } catch {} }
function klargjor() { try { lyd = lyd || new (window.AudioContext || window.webkitAudioContext)(); lyd.resume(); } catch {} try { navigator.wakeLock?.request('screen').then(w => vaaken = w).catch(() => {}); } catch {} }
function stoppKlokke() { clearInterval(klokke); klokke = null; try { vaaken?.release(); } catch {} vaaken = null; }
function tell(sek, vis, ferdig) { const slutt = Date.now() + sek * 1000; let sist = sek; vis(sek); clearInterval(klokke); klokke = setInterval(() => { const n = Math.max(0, Math.ceil((slutt - Date.now()) / 1000)); if (n !== sist) { sist = n; vis(n); } if (n <= 0) { clearInterval(klokke); klokke = null; ferdig(); } }, 100); }
const tid = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);

function visArk(html) { stoppKlokke(); const a = $('#ark'); a.innerHTML = html; $('#ark .arktopp > button')?.insertAdjacentHTML('beforebegin', `<span class="arkmusikk">${arkMusikk()}</span>`); $('#ark .arkbunn')?.prepend(Object.assign($('#mer').cloneNode(true), { id: '' })); if (!a.open) a.showModal(); a.scrollTop = 0; oppdaterMer(); }
function lukkArk() { stoppKlokke(); $('#ark').close(); }
$('#ark').addEventListener('close', () => { stoppKlokke(); aapen = null; bareEn = false; tegn(); });

function apne(id, bareSe) {
  const o = OVELSER[id], k = visDag, d = dagen(k), kort = !bareSe && d.form === 'sliten', t = bareSe ? Math.max(visTrinn, o.fraTrinn || 1) : d.trinn, g = d.gjort.includes(id);
  const sek = o.sek && o.sek[kort ? 0 : t - 1];
  aapen = { id, sek, runder: o.runder?.[t - 1], runde: 1 };
  visArk(`<div class="arktopp"><span class="dempet">${o.hva}</span><button data-lukk="1">Lukk</button></div><div class="arkinnhold"><h1>${o.navn}</h1><p class="dose" style="margin-top:6px">${dose(id, t, kort)}</p>${tegning(id)}
    ${sek ? `<div class="klokke"><p id="klokketekst">${aapen.runder > 1 ? 'Første side' : 'Nedtelling'}</p><output id="tall">${tid(sek)}</output><button class="knapp" data-klokke="1">Start</button></div>` : ''}
    <ol class="steg">${o.steg.map(s => `<li>${s}</li>`).join('')}</ol>${o.ute ? `<div class="boks ute"><h3>${o.ute[0]}</h3><p>${o.ute[1]}</p></div>` : ''}<div class="boks"><h3>Pass på</h3><p>${o.passPa}</p></div><p class="hvorfor dempet">${o.hvorfor}</p>
    ${bareSe ? `<h3 style="margin-top:22px">De fire trinnene</h3><ul class="maal" style="margin:4px 0 0">${o.dose.map((x, i) => x ? `<li class="${i < data.trinn ? 'naadd' : ''}"><b>Trinn ${i + 1}:</b> ${x}</li>` : '').join('')}</ul>` : ''}</div>
    ${bareSe ? '' : `<div class="arkbunn"><button class="knapp ${g ? 'lys' : ''}" data-ferdig="${id}">${g ? 'Angre avkryssing' : 'Ferdig, legg på en kubbe'}</button></div>`}`);
}
function startKlokke(knapp) {
  const a = aapen, tx = $('#klokketekst'), tall = $('#tall');
  if (klokke) { stoppKlokke(); tall.textContent = tid(a.sek); tx.textContent = 'Stoppet'; knapp.textContent = 'Start på nytt'; return; }
  klargjor(); knapp.textContent = 'Stopp'; tx.textContent = 'Gjør deg klar';
  tell(3, n => { tall.textContent = n; if (n) pip(500, .1); }, () => {
    pip(); tx.textContent = a.runder > 1 ? (a.runde === 1 ? 'Første side' : 'Andre side') : 'Hold på';
    tell(a.sek, n => tall.textContent = tid(n), () => {
      pip(1100, .5); stoppKlokke();
      if (a.runde < a.runder) { a.runde++; tx.textContent = OVELSER[a.id].bytt; tall.textContent = tid(a.sek); knapp.textContent = 'Start andre side'; }
      else { a.runde = 1; tx.textContent = 'Bra!'; knapp.textContent = 'Ta en gang til'; }
    });
  });
}
function kryss(id) {
  const k = visDag, for_ = totalt(); let la;
  endreDag(k, d => { const i = d.gjort.indexOf(id); la = i < 0; la ? d.gjort.push(id) : d.gjort.splice(i, 1); });
  nyKubbe = la;
  if (la) { const n = totalt(), m = MAAL.find(x => x[0] > for_ && x[0] <= n), p = planFor(k); meld(m ? `${kubber(m[0])}. ${m[1]}!` : p.alle.every(x => dagen(k).gjort.includes(x)) ? 'Alt er gjort. Godt jobbet!' : 'En kubbe til i skjulet'); }
  return la;
}
let meldTid; function meld(t) { const m = $('#melding'); m.textContent = t; m.classList.add('vis'); clearTimeout(meldTid); meldTid = setTimeout(() => m.classList.remove('vis'), 2600); }

/* ---------- Tester ---------- */
let maaling = null;
function apneTest(id) {
  const t = TESTER[id], siste = data.tester.filter(x => x.type === id).pop();
  maaling = { id, verdi: siste ? siste.verdi : id === 'stol' ? 8 : 5, start: 0 };
  visArk(`<div class="arktopp"><span class="dempet">Test</span><button data-lukk="1">Lukk</button></div><div class="arkinnhold"><h1>${t.navn}</h1><ol class="steg">${t.steg.map(s => `<li>${s}</li>`).join('')}</ol>
    <div class="boks"><p>Ikke ta testen hvis du er svimmel, sliten eller har vondt i dag.</p></div>
    <div class="klokke"><p id="klokketekst">${id === 'stol' ? '30 sekunder' : 'Stoppeklokke'}</p><output id="tall">${id === 'stol' ? 30 : 0}</output><button class="knapp" data-testklokke="1">Start</button></div>
    <h2>Resultatet ditt</h2><p class="dempet">Rett på tallet om det trengs.</p><div class="teller"><button data-tell="-1" aria-label="En mindre">−</button><output id="verdi">${maaling.verdi}</output><button data-tell="1" aria-label="En mer">+</button></div><p class="dempet" style="text-align:center">${t.enhet}</p></div>
    <div class="arkbunn"><button class="knapp" data-lagretest="1">Lagre resultatet</button></div>`);
}
function testKlokke(knapp) {
  const tx = $('#klokketekst'), tall = $('#tall'), m = maaling, sett = v => { m.verdi = v; $('#verdi').textContent = v; };
  if (klokke) {
    const gikk = m.id === 'ben' && m.start ? Math.min(30, Math.floor((Date.now() - m.start) / 1000)) : null;
    stoppKlokke(); m.start = 0; knapp.textContent = 'Start på nytt'; tx.textContent = 'Stoppet';
    if (gikk !== null) { sett(gikk); tall.textContent = gikk; } return;
  }
  klargjor(); m.start = 0; knapp.textContent = 'Stopp'; tx.textContent = 'Gjør deg klar';
  tell(3, n => { tall.textContent = n; if (n) pip(500, .1); }, () => {
    pip(); m.start = Date.now(); tx.textContent = m.id === 'stol' ? 'Reis deg!' : 'Løft foten!';
    tell(30, n => tall.textContent = m.id === 'stol' ? n : 30 - n, () => { pip(1100, .5); stoppKlokke(); m.start = 0; knapp.textContent = 'Start på nytt'; tx.textContent = m.id === 'stol' ? 'Tiden er ute. Hvor mange ble det?' : '30 sekunder. Strålende!'; if (m.id === 'ben') sett(30); });
  });
}

/* ---------- Trinntest ----------
   Del 1: 30 sekunders reisetest (Jones 1999). Del 2: stillinger fra CDCs balansetest. */
const KRAV = { 2: { stol: 8, sek: 10, stilling: 'med hæl mot tå', bilde: 'tandem' }, 3: { stol: 12, sek: 5, stilling: 'på ett ben', bilde: 'ettben' }, 4: { stol: 15, sek: 10, stilling: 'på ett ben', bilde: 'ettben' } };
let tt = null;
const ttTopp = t => `<div class="arktopp"><span class="dempet">${t}</span><button data-lukk="1">Lukk</button></div>`;
function trinntest() {
  if (data.trinn >= 4) return;
  const til = data.trinn + 1, k = KRAV[til]; tt = { til, stol: 0, side: 1, klart: [false, false] }; maaling = { id: 'stol', verdi: 0, start: 0 };
  visArk(`${ttTopp('Trinntest, del 1 av 2')}<div class="arkinnhold"><h1>Reis deg på 30 sekunder</h1><p class="dose" style="margin-top:6px">Mål: ${k.stol} ganger</p>${tegning('reise')}
    <div class="boks stopp"><p>Ikke ta testen hvis du er svimmel, uvanlig sliten eller har vondt i dag.</p></div>
    <ol class="steg"><li>Bruk en vanlig spisestol uten hjul, inntil veggen.</li><li>Sitt midt på setet med armene i kryss over brystet.</li><li>Trykk start. Reis deg helt opp og sett deg ned igjen, og tell hver gang du står.</li><li>Må du bruke hendene, stopper du. Da er det litt mer styrke som skal til før neste trinn.</li></ol>
    <div class="klokke"><p id="klokketekst">30 sekunder</p><output id="tall">30</output><button class="knapp" data-testklokke="1">Start</button></div>
    <h2>Hvor mange ganger ble det?</h2><div class="teller"><button data-tell="-1" aria-label="En mindre">−</button><output id="verdi">0</output><button data-tell="1" aria-label="En mer">+</button></div></div>
    <div class="arkbunn"><button class="knapp" data-ttneste="1">Videre</button></div>`);
}
function trinntest2() {
  const k = KRAV[tt.til];
  visArk(`${ttTopp('Trinntest, del 2 av 2')}<div class="arkinnhold"><h1>Stå ${k.stilling}</h1><p class="dose" style="margin-top:6px">Mål: ${k.sek} sekunder på hver side, uten støtte</p>${tegning(k.bilde)}
    <ol class="steg"><li>Stå helt inntil kjøkkenbenken, så du kan gripe den.</li><li>${k.bilde === 'tandem' ? 'Sett den ene foten rett foran den andre, med hæl mot tå.' : 'Løft den ene foten når nedtellingen er ferdig.'}</li><li>Slipp benken. Trykk stopp hvis du må ta tak eller flytte foten.</li></ol>
    <div class="klokke"><p id="klokketekst">Første side</p><output id="tall">${k.sek}</output><button class="knapp" data-ttklokke="1">Start</button></div></div>
    <div class="arkbunn"><button class="knapp lys" data-ttferdig="1">Jeg klarte det ikke i dag</button></div>`);
}
function ttKlokke(knapp) {
  const k = KRAV[tt.til], tx = $('#klokketekst'), tall = $('#tall');
  if (klokke) { stoppKlokke(); tall.textContent = k.sek; tx.textContent = 'Stoppet. Du kan prøve igjen.'; knapp.textContent = 'Prøv igjen'; return; }
  klargjor(); knapp.textContent = 'Stopp'; tx.textContent = 'Gjør deg klar';
  tell(3, n => { tall.textContent = n; if (n) pip(500, .1); }, () => {
    pip(); tx.textContent = 'Slipp benken og stå stille';
    tell(k.sek, n => tall.textContent = n, () => {
      pip(1100, .5); stoppKlokke(); tt.klart[tt.side - 1] = true;
      if (tt.side === 1) { tt.side = 2; tall.textContent = k.sek; tx.textContent = `Bra! ${k.bilde === 'tandem' ? 'Bytt hvilken fot som står foran' : 'Bytt ben'}`; knapp.textContent = 'Start andre side'; }
      else trinnresultat();
    });
  });
}
function trinnresultat() {
  const k = KRAV[tt.til], stolOk = tt.stol >= k.stol, balOk = tt.klart.every(Boolean), ok = stolOk && balOk;
  const linjer = `<ul class="maal"><li class="${stolOk ? 'naadd' : ''}"><b>Reise deg:</b> ${tt.stol} ganger, målet var ${k.stol}</li><li class="${balOk ? 'naadd' : ''}"><b>Stå ${k.stilling}:</b> ${balOk ? 'klarte begge sider' : stolOk ? 'ikke helt i mål' : 'tar vi neste gang'}</li></ul>`;
  visArk(`${ttTopp('Trinntest')}<div class="arkinnhold"><h1>${ok ? `Bestått. Du er klar for trinn ${tt.til}!` : 'Ikke helt ennå'}</h1>${linjer}
    <p>${ok ? 'Litt støl de første dagene er vanlig. Blir det for tungt, kan du gå tilbake når som helst.' : `Fortsett på trinn ${data.trinn}, og prøv igjen om en uke eller to. ${stolOk ? 'Styrken er på plass, så det er balansen du skal øve på.' : balOk ? 'Balansen er på plass, så det er styrken i bena du skal øve på.' : 'Hver økt tar deg litt nærmere.'}`}</p></div>
    <div class="arkbunn">${ok ? `<button class="knapp" data-trinn="${tt.til}">Begynn på trinn ${tt.til}</button>` : '<button class="knapp" data-lukk="1">Greit</button>'}</div>`);
}
/* Spørsmål i appen. Nettleserens egne bokser blir sperret i noen visninger. */
let jaFn = null;
function spor(tittel, tekst, ja, fn) { jaFn = fn; visArk(`<div class="arkinnhold" style="padding-top:calc(32px + env(safe-area-inset-top))"><h1>${tittel}</h1><p style="margin:12px 0 24px">${tekst}</p><button class="knapp" data-ja="1">${ja}</button><button class="knapp lys" data-lukk="1">Avbryt</button></div>`); }

/* ---------- Deling og kopi ---------- */
async function del() {
  const n = totalt(), linjer = [`Jeg har stablet ${kubber(n)} på ${dagerAktiv()} ${dagerAktiv() === 1 ? 'treningsdag' : 'treningsdager'}, og er på trinn ${data.trinn} av 4.`];
  for (const [id, t] of Object.entries(TESTER)) { const r = data.tester.filter(x => x.type === id); if (r.length) linjer.push(`${t.navn}: ${r.at(-1).verdi} ${t.enhet}${r.length > 1 ? ` (første gang: ${r[0].verdi})` : ''}.`); }
  const text = linjer.join('\n');
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); meld('Teksten er kopiert'); } } catch (e) { if (e.name !== 'AbortError') meld('Det gikk ikke å dele akkurat nå'); }
}
async function kopi() {
  const f = new File([JSON.stringify(data)], `stodig-kopi-${iDag()}.json`, { type: 'application/json' });
  try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
}
async function hent(fil) {
  try {
    const d = JSON.parse(await fil.text()), D = /^\d{4}-\d\d-\d\d$/;
    if (!d || typeof d.dager !== 'object' || !d.dager || ![1, 2, 3, 4].includes(d.trinn) || !Array.isArray(d.tester)) throw 0;
    const dager = {}; for (const [k, v] of Object.entries(d.dager)) if (D.test(k)) dager[k] = { gjort: [...new Set(v.gjort)].filter(x => Object.hasOwn(OVELSER, x)), form: ['bra', 'sliten', 'darlig'].includes(v.form) ? v.form : '', folelse: ['lett', 'passe', 'tung'].includes(v.folelse) ? v.folelse : '', trinn: [1, 2, 3, 4].includes(v.trinn) ? v.trinn : 1, ekstra: Number.isInteger(v.ekstra) ? Math.min(3, Math.max(0, v.ekstra)) : 0 };
    const ny = { ...tom(), navn: String(d.navn || '').slice(0, 30), klar: true, trinn: d.trinn, trinnFra: D.test(d.trinnFra) ? d.trinnFra : START, dager, tester: d.tester.filter(x => Object.hasOwn(TESTER, x.type) && D.test(x.dato) && Number.isFinite(x.verdi)).map(x => ({ type: x.type, dato: x.dato, verdi: x.verdi })) };
    spor('Hente inn kopien?', 'Kopien erstatter framgangen som ligger på telefonen nå.', 'Ja, hent inn', () => { data = ny; visTrinn = data.trinn; lagre(); lukkArk(); meld('Kopien er hentet inn'); });
  } catch { meld('Denne filen er ikke en kopi fra appen'); }
}
function settTrinn(t) {
  const opp = t > data.trinn; data.trinn = visTrinn = t; data.trinnFra = iDag(); data.vent = '';
  const d = data.dager[iDag()]; if (d && !d.gjort.length) d.trinn = t;
  lagre(); tegn(); meld(d && d.gjort.length ? `Trinn ${t} gjelder fra i morgen` : opp ? `Velkommen til trinn ${t}` : `Du er på trinn ${t}`);
}

/* ---------- Trykk ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (s.start) begynn();
  else if (s.fane) { fane = s.fane; visDag = iDag(); visTrinn = data.trinn; tegn(); tilTopps(); }
  else if (s.kryss) { kryss(s.kryss); tegn(); document.querySelector(`[data-kryss="${s.kryss}"]`)?.focus({ preventScroll: true }); }
  else if (s.apne) { bareEn = false; apne(s.apne, !!s.se); }
  else if (s.lukk) lukkArk();
  else if (s.ferdig) { const la = kryss(s.ferdig); if (bareEn && la) { enFerdig(); return; } const p = planFor(visDag), liste = p.morgen.includes(s.ferdig) ? p.morgen : p.kveld, neste = liste.slice(liste.indexOf(s.ferdig) + 1).find(x => !dagen(visDag).gjort.includes(x)); if (la && neste) apne(neste); else { lukkArk(); tilTopps(); } }
  else if (s.klokke) startKlokke(b);
  else if (s.form) { endreDag(visDag, d => d.form = d.form === s.form ? '' : s.form); tegn(); }
  else if (s.folelse) { endreDag(visDag, d => d.folelse = s.folelse); tegn(); meld('Notert'); }
  else if (s.dag) { visDag = s.dag === 'idag' ? iDag() : s.dag; fane = 'idag'; tegn(); tilTopps(); }
  else if (s.trinn) { if ($('#ark').open) lukkArk(); fane = 'idag'; settTrinn(+s.trinn); tilTopps(); }
  else if (s.vistrinn) { visTrinn = +s.vistrinn; fane = 'ovelser'; tegn(); tilTopps(); }
  else if (s.trinntest) trinntest();
  else if (s.ttneste) { if (!maaling.verdi && !tt.sett) { tt.sett = true; meld('Skriv inn hvor mange ganger det ble. Trykk Videre igjen hvis det ble null.'); return; } tt.stol = maaling.verdi; data.tester = data.tester.filter(x => !(x.type === 'stol' && x.dato === iDag())); data.tester.push({ type: 'stol', dato: iDag(), verdi: tt.stol }); lagre(); tt.stol >= KRAV[tt.til].stol ? trinntest2() : trinnresultat(); }
  else if (s.ttklokke) ttKlokke(b);
  else if (s.ttferdig) trinnresultat();
  else if (s.ja) { const f = jaFn; jaFn = null; f?.(); }
  else if (s.vent) { data.vent = pluss(iDag(), 7); lagre(); tegn(); }
  else if (s.test) apneTest(s.test);
  else if (s.testklokke) testKlokke(b);
  else if (s.tell) { maaling.verdi = Math.min(60, Math.max(0, maaling.verdi + +s.tell)); $('#verdi').textContent = maaling.verdi; }
  else if (s.lagretest) { data.tester = data.tester.filter(x => !(x.type === maaling.id && x.dato === iDag())); data.tester.push({ type: maaling.id, dato: iDag(), verdi: maaling.verdi }); lagre(); lukkArk(); meld('Resultatet er lagret'); }
  else if (s.del) del().finally(() => setTimeout(rettOpp, 60));
  else if (s.kopi) kopi();
  else if (s.hent) $('#fil').click();
});
document.addEventListener('change', e => {
  if (e.target.id === 'fil' && e.target.files[0]) hent(e.target.files[0]);
  if (e.target.name === 'plage') $('#legeboks').hidden = !document.querySelector('[name=plage]:checked');
});
document.addEventListener('submit', e => { e.preventDefault(); begynn(); });
function begynn() {
  if (document.querySelector('[name=plage]:checked') && !$('#legeok').checked) { $('#legeboks').scrollIntoView({ block: 'center' }); meld('Snakk med legen først, og kryss av når det er gjort'); return; }
  data.navn = $('#navn').value.trim(); data.klar = true; data.trinn = !document.querySelector('[name=plage]:checked') && document.querySelectorAll('[name=klarer]:checked').length === 2 ? 2 : 1; visTrinn = data.trinn; lagre(); try { navigator.storage?.persist?.(); } catch {} tegn(); tilTopps();
}
// Ny dag eller ny hilsen mens appen står åpen
let sistHilsen = hilsen();
function sjekkTid() {
  if (document.hidden || !data.klar || $('#ark').open) return;
  const nyDag = sistIdag !== iDag(), nyHilsen = sistHilsen !== hilsen();
  if (nyDag) { sistIdag = iDag(); visDag = iDag(); }
  sistHilsen = hilsen();
  if (nyDag || (nyHilsen && fane === 'idag')) tegn();
}
document.addEventListener('visibilitychange', sjekkTid);
setInterval(sjekkTid, 30000);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
tegn();
hentSanger().catch(() => {});
finnNettsanger().catch(() => {});
startOppdatering();
startVarsler();
