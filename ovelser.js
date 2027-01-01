/* Øvelser, doser, ukeplan og tegninger.
   Vil du endre en øvelse eller en dose, gjør du det her.
   Hver dose er en liste med fire trinn: [trinn 1, trinn 2, trinn 3, trinn 4].
   sek = sekunder per omgang på nedtellingen, runder = hvor mange omganger. */

const OVELSER = {
  marsj: {
    navn: 'Marsj på stedet',
    hva: 'Oppvarming',
    dose: ['1 minutt', '2 minutter', '2 minutter', '2 minutter'],
    sek: [60, 120, 120, 120], runder: [1, 1, 1, 1],
    steg: ['Stå ved kjøkkenbenken med én hånd på kanten.', 'Løft knærne vekselvis, rolig og jevnt.', 'Se rett fram og pust som vanlig.'],
    passPa: 'Løft bare så høyt som det kjennes greit.',
    hvorfor: 'Gjør muskler og ledd varme før du trener styrke.'
  },
  reise: {
    navn: 'Reis deg og sett deg',
    hva: 'Styrke i lår og sete',
    dose: ['5 ganger, støtt deg med begge hender', '10 ganger, støtt deg med én hånd', '10 ganger uten å bruke hendene', '2 × 10 ganger uten å bruke hendene'],
    steg: ['Sitt langt fram på en stødig stol som står inntil veggen.', 'Sett føttene litt bak knærne og len deg fram.', 'Reis deg helt opp og stå stille et øyeblikk.', 'Sett deg sakte ned igjen. Tell til tre.'],
    passPa: 'Blir du svimmel når du reiser deg, setter du deg ned og venter. Skjer det flere ganger, ring legen.',
    ute: ['Du kan også gjøre den ute', 'Bruk en benk som står støtt.'],
    hvorfor: 'Trener lår og sete, de samme musklene som gjør jobben når du løfter tungt fra bakken.'
  },
  tahev: {
    navn: 'Tåhev',
    hva: 'Styrke i legger og ankler',
    dose: ['10 ganger med støtte', '2 × 10 ganger med støtte', '10 ganger uten støtte', '2 × 10 ganger uten støtte'],
    steg: ['Stå med hoftebreddes avstand mellom føttene.', 'Løft hælene sakte til du står på tærne.', 'Senk hælene rolig ned igjen.'],
    passPa: 'Legg like mye vekt på begge føttene. Gjør det vondt i foten som er operert, løfter du lavere.',
    ute: ['Du kan også gjøre den ute', 'Hold i et gjerde eller et tre.'],
    hvorfor: 'Sterke legger gir kraft i steget og godt feste i bakkene.'
  },
  hofte: {
    navn: 'Benløft til siden',
    hva: 'Styrke i hoftene',
    dose: ['10 ganger med hvert ben', '2 × 10 ganger med hvert ben', '2 × 10 med hvert ben, hold 3 sekunder på toppen', '2 × 10 med hvert ben, gjerne med 1 kg vektmansjett'],
    steg: ['Hold i en stødig stolrygg eller benken.', 'Stå rett opp og løft det ene benet ut til siden.', 'Senk benet sakte. Gjør ferdig det ene benet før du bytter.'],
    passPa: 'Hold overkroppen rett. Et lite løft er nok.',
    ute: ['Du kan også gjøre den ute', 'Hold i et gjerde eller et tre.'],
    hvorfor: 'Sterke hofter gir stødige steg, særlig i skog og ulendt terreng.'
  },
  kneboy: {
    navn: 'Små knebøy',
    hva: 'Styrke og balanse',
    dose: ['10 ganger med støtte', '10 ganger uten støtte', '2 × 10 ganger uten støtte', '3 × 10 ganger uten støtte'],
    steg: ['Stå med hoftebreddes avstand mellom føttene og tærne fram.', 'Bøy knærne litt, som om du skal sette deg.', 'Stopp når hælene så vidt vil løfte seg, og rett deg opp.'],
    passPa: 'Ikke gå dypere enn at det kjennes godt i knærne.',
    ute: ['Du kan også gjøre den ute', 'Hold i et gjerde eller et rekkverk når du trenger støtte.'],
    hvorfor: 'Samme bevegelse som når du plukker opp ved fra bakken.'
  },
  vegg: {
    navn: 'Armhev mot vegg',
    hva: 'Styrke i armer og bryst',
    fraTrinn: 2,
    dose: ['', '8 ganger', '2 × 8 ganger', '2 × 12 ganger'],
    steg: ['Stå en armlengde fra veggen med hendene i skulderhøyde.', 'Bøy armene og før brystet rolig mot veggen.', 'Skyv deg tilbake. Pust ut når du skyver.'],
    passPa: 'Ikke hold pusten. Stopp hvis det drar eller gjør vondt ved operasjonsarret.',
    ute: ['Du kan også gjøre den ute', 'Bruk husveggen eller et solid tre.'],
    hvorfor: 'Bygger opp igjen overkroppen til å bære ved og svinge øksa.'
  },
  trinn: {
    navn: 'Opp på trappetrinn',
    hva: 'Styrke og balanse',
    fraTrinn: 3,
    dose: ['', '', '8 ganger med hvert ben, hold i rekkverket', '2 × 8 ganger med hvert ben, hold i rekkverket'],
    steg: ['Stå foran det nederste trinnet og hold i rekkverket.', 'Sett hele foten på trinnet og gå opp.', 'Gå rolig ned igjen med samme fot først.'],
    passPa: 'Hold i rekkverket hele veien.',
    ute: ['Du kan også gjøre den ute', 'Bruk trappa ute, så lenge den har rekkverk og er tørr.'],
    hvorfor: 'Trener trapper, bakker og ujevn skogsbunn.'
  },
  gatur: {
    navn: 'Gåtur',
    hva: 'Utholdenhet',
    dose: ['Den vanlige turen, omtrent 30 minutter', 'Den vanlige turen, omtrent 30 minutter', '30 minutter med noen slake bakker', '30–45 minutter med bakker eller skogsti'],
    steg: ['Gå i et tempo der du kan prate.', 'Ta gjerne med hunden.', 'Bruk brodder når det er glatt.'],
    passPa: 'Ikke bruk opp alt på turen. Du skal ha litt igjen når du er hjemme.',
    hvorfor: 'Holder utholdenheten ved like. Styrken og balansen trener du med de andre øvelsene.'
  },
  side: {
    navn: 'Gå sidelengs',
    hva: 'Balanse',
    dose: ['10 steg hver vei, med støtte', '2 × 10 steg hver vei, med støtte', '2 × 10 steg hver vei, uten støtte', '3 × 10 steg hver vei, uten støtte'],
    steg: ['Stå vendt mot kjøkkenbenken med hendene på kanten.', 'Ta et steg til siden og samle føttene.', 'Gå langs hele benken og så tilbake.'],
    passPa: 'Sørg for fri bane langs benken.',
    ute: ['Du kan også gjøre den ute', 'Gå langs et gjerde på flatt og tørt underlag.'],
    hvorfor: 'Trener det raske sidesteget du trenger på rot, stein og is.'
  },
  tandem: {
    navn: 'Stå med hæl mot tå',
    hva: 'Balanse',
    dose: ['10 sekunder på hver side, med støtte', '10 sekunder på hver side, uten støtte', '20 sekunder på hver side, uten støtte', '30 sekunder på hver side, uten støtte'],
    sek: [10, 10, 20, 30], runder: [2, 2, 2, 2], bytt: 'Bytt hvilken fot som står foran',
    steg: ['Stå ved benken og sett den ene foten rett foran den andre.', 'Hælen foran skal nesten berøre tærne bak.', 'Se rett fram og stå stille. Bytt så fot.'],
    passPa: 'Stå så nær benken at du kan gripe den med en gang.',
    ute: ['Du kan også gjøre den ute', 'Stå ved et gjerde på flatt og tørt underlag.'],
    hvorfor: 'En smal fotstilling lærer kroppen å holde balansen med små justeringer.'
  },
  ettben: {
    navn: 'Stå på ett ben',
    hva: 'Balanse',
    dose: ['5 sekunder på hvert ben, med støtte', '10 sekunder på hvert ben, med støtte', '10 sekunder på hvert ben, uten støtte', 'Opptil 30 sekunder på hvert ben, uten støtte'],
    sek: [5, 10, 10, 30], runder: [2, 2, 2, 2], bytt: 'Bytt ben',
    steg: ['Stå ved benken og hold i kanten.', 'Løft den ene foten litt fra gulvet.', 'Hold blikket på et fast punkt. Bytt så ben.'],
    passPa: 'Stå nær benken. Vingler du, er det bare å sette foten ned og begynne på nytt.',
    ute: ['Gjør den mens kaffen trakter', 'Da er du ferdig før koppen er full.'],
    hvorfor: 'Trener ankler og hofter til å reagere raskt når underlaget er ujevnt.'
  },
  linje: {
    navn: 'Gå på linje',
    hva: 'Balanse',
    fraTrinn: 3,
    dose: ['', '', '10 steg, med støtte', '2 × 10 steg, uten støtte'],
    steg: ['Stå ved siden av benken med én hånd på kanten.', 'Gå framover og sett hælen rett foran tærne for hvert steg.', 'Snu rolig ved enden og gå tilbake.'],
    passPa: 'Ta tak i benken når du trenger det.',
    ute: ['Du kan også gjøre den ute', 'Gå langs et gjerde på flatt og tørt underlag.'],
    hvorfor: 'Trener balansen mens du er i bevegelse, slik du trenger på smale stier.'
  }
};

/* Ukeplan. 1 = mandag ... 7 = søndag. */
const PLAN = {
  styrke: { navn: 'Styrke og balanse', morgen: ['marsj', 'reise', 'tahev', 'kneboy', 'hofte', 'vegg', 'trinn'], kveld: ['tandem', 'ettben'] },
  tur:    { navn: 'Gåtur og balanse', morgen: ['gatur', 'side', 'linje'], kveld: ['tandem', 'ettben'] },
  rolig:  { navn: 'Rolig søndag', morgen: ['gatur'], kveld: ['tandem'] }
};
function dagtype(ukedag) { return ukedag === 7 ? 'rolig' : [1, 3, 5].includes(ukedag) ? 'styrke' : 'tur'; }

/* ---------- Tegninger ---------- */
const F = { genser: '#a8321f', genserM: '#7d2416', bukse: '#16382f', bukseM: '#6f8b81', hud: '#e6b48f', har: '#c9cfcc', sko: '#0c1f1a', ting: '#b98a55', tingM: '#7a5632', gulv: '#9fb4ac' };
const r1 = n => Math.round(n * 10) / 10;
function ledd(a, b, l1, l2, retning) {            // finner kne eller albue mellom to punkter
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const m = Math.min(d, l1 + l2 - .2), x = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  dx /= d; dy /= d;
  return [a[0] + dx * x + dy * h * retning, a[1] + dy * x - dx * h * retning];
}
const strek = (pkt, farge, w) => `<polyline points="${pkt.map(p => p.map(r1).join(',')).join(' ')}" fill="none" stroke="${farge}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rekt = (x, y, w, h, f, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;

function fraSiden(p) {
  const s = p.skulder, h = p.hofte, hode = p.hode || [s[0] + 3, s[1] - 18];
  const ben = (ank, farge, vip = 0) => {
    const k = ledd(h, ank, 30.2, 29.4, 1);
    return strek([h, k, ank], farge, 11) + strek([[ank[0] - 1, ank[1] + 3], [ank[0] + 11, ank[1] + 3 + vip]], F.sko, 7);
  };
  const arm = (hand, farge, r = -1) => { const e = ledd(s, hand, 23, 23, r); return strek([s, e, hand], farge, 8) + `<circle cx="${r1(hand[0])}" cy="${r1(hand[1])}" r="4.4" fill="${F.hud}"/>`; };
  return (p.handB ? arm(p.handB, F.genserM, p.albueB) : '') + ben(p.ankB, F.bukseM, p.vipB) +
    strek([[s[0], s[1] + 3], h], F.genser, 18) + ben(p.ankA, F.bukse, p.vipA) +
    strek([[s[0], s[1] - 2], [hode[0] - 1, hode[1] + 5]], F.hud, 7) +
    `<circle cx="${hode[0]}" cy="${hode[1]}" r="10" fill="${F.hud}"/><path d="M${hode[0] - 10} ${hode[1] + 2}a10 10 0 0 1 16-10q-5 4-10 4q0 5-6 6z" fill="${F.har}"/>` +
    (p.handA ? arm(p.handA, p.armFarge || F.genserM, p.albueA) : '');
}
function forfra(x, o) {
  const ben = (sgn, ank) => strek([[x + sgn * 6, 84], ank], F.bukse, 11) + strek([[ank[0] - 2, ank[1] + 3], [ank[0] + 2, ank[1] + 3]], F.sko, 9);
  const arm = (sgn, hand) => { const s = [x + sgn * 13, 44], e = ledd(s, hand, 22, 22, sgn > 0 ? 1 : -1); return strek([s, e, hand], F.genserM, 8) + `<circle cx="${hand[0]}" cy="${hand[1]}" r="4.4" fill="${F.hud}"/>`; };
  return ben(-1, o.vb || [x - 7, 142]) + ben(1, o.hb || [x + 7, 142]) +
    `<path d="M${x - 15} 46q0-9 9-9h12q9 0 9 9l-3 40h-24z" fill="${F.genser}"/>` + strek([[x, 38], [x, 30]], F.hud, 7) +
    `<circle cx="${x}" cy="22" r="10" fill="${F.hud}"/>${o.bakfra ? `<path d="M${x - 10} 22a10 10 0 0 1 20 0q-1 5-4 6h-12q-3-1-4-6z" fill="${F.har}"/>` : `<path d="M${x - 10} 22a10 10 0 0 1 20 0q-4-5-10-5t-10 5z" fill="${F.har}"/>`}` +
    arm(-1, o.vh || [x - 19, 84]) + arm(1, o.hh || [x + 19, 84]);
}
const benk = (x, w = 36) => rekt(x, 84, w, 5, F.ting) + rekt(x + 4, 89, w - 4, 60, '#dfe8e4', 0) + rekt(x + 8, 96, w - 13, 2, F.gulv);
const stol = x => rekt(x, 66, 5, 84, F.tingM) + rekt(x, 66, 7, 26, F.ting, 3) + rekt(x, 113, 38, 6, F.ting) + rekt(x + 32, 117, 5, 33, F.tingM);
const stolrygg = x => rekt(x, 82, 5, 68, F.tingM) + rekt(x + 23, 82, 5, 68, F.tingM) + rekt(x - 1, 80, 30, 10, F.ting, 3) + rekt(x, 113, 28, 6, F.ting);
const pil = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), q = v => [x2 - 8 * Math.cos(a + v), y2 - 8 * Math.sin(a + v)]; return strek([[x1, y1], [x2, y2]], '#16382f', 3) + strek([q(.6), [x2, y2], q(-.6)], '#16382f', 3); };

const sta = (x, o = {}) => ({ hode: [x + 3, 22], skulder: [x, 42], hofte: [x - 1, 84], ankA: [x + 1, 143], ankB: [x - 5, 143], handA: [x + 24, 82], ...o });
const BILDER = {
  marsj: [benk(80, 34) + fraSiden(sta(56, { ankA: [64, 122], vipA: 2 })), benk(80, 34) + fraSiden(sta(56, { ankB: [64, 122], ankA: [53, 143] }))],
  reise: [stol(18) + fraSiden({ hode: [60, 46], skulder: [54, 65], hofte: [40, 105], ankA: [66, 143], ankB: [60, 143], handA: [72, 101] }),
          stol(10) + fraSiden(sta(66, { ankA: [66, 143], ankB: [60, 143], handA: [72, 86], handB: [60, 86] })) + pil(104, 108, 104, 74)],
  tahev: [benk(80, 34) + fraSiden(sta(56)), benk(80, 34) + fraSiden({ hode: [60, 12], skulder: [57, 32], hofte: [56, 74], ankA: [55, 133], ankB: [49, 133], vipA: 11, vipB: 11, handA: [80, 81] }) + pil(28, 140, 28, 116)],
  kneboy: [benk(80, 34) + fraSiden(sta(56)), benk(84, 32) + fraSiden({ hode: [62, 36], skulder: [56, 55], hofte: [40, 94], ankA: [55, 143], ankB: [49, 143], handA: [86, 82] }) + pil(20, 76, 20, 100)],
  hofte: [stolrygg(82) + forfra(56, { hh: [84, 79] }), stolrygg(82) + forfra(56, { hh: [84, 79], vb: [26, 132] }) + pil(30, 112, 12, 106)],
  vegg: [rekt(102, 8, 12, 142, '#cdd9d4', 0) + fraSiden({ hode: [66, 25], skulder: [62, 45], hofte: [53, 86], ankA: [40, 143], ankB: [35, 143], handA: [99, 50], albueA: -1 }),
         rekt(102, 8, 12, 142, '#cdd9d4', 0) + fraSiden({ hode: [84, 30], skulder: [77, 49], hofte: [60, 88], ankA: [40, 143], ankB: [35, 143], handA: [99, 52], albueA: -1 })],
  trinn: [rekt(64, 134, 56, 16, F.ting, 0) + strek([[88, 150], [88, 80]], F.tingM, 4) + strek([[66, 84], [116, 76]], F.tingM, 5) + fraSiden(sta(48, { ankA: [70, 127], ankB: [44, 143], handA: [76, 82] })),
          rekt(44, 134, 76, 16, F.ting, 0) + strek([[100, 150], [100, 66]], F.tingM, 4) + strek([[60, 72], [116, 62]], F.tingM, 5) + fraSiden({ hode: [75, 8], skulder: [72, 27], hofte: [71, 69], ankA: [73, 127], ankB: [67, 127], handA: [94, 66] }) + pil(24, 140, 24, 110)],
  side: [benk(6, 112) + forfra(44, { bakfra: 1, vh: [24, 82], hh: [64, 82] }), benk(6, 112) + forfra(58, { bakfra: 1, vb: [42, 142], hb: [76, 142], vh: [36, 82], hh: [82, 82] }) + pil(88, 126, 112, 126)],
  tandem: [benk(84, 32) + fraSiden(sta(58, { ankA: [65, 143], ankB: [45, 143], handA: [84, 81] }))],
  ettben: [benk(80, 34) + fraSiden(sta(56, { ankA: [34, 126], vipA: 4, ankB: [54, 143] }))],
  linje: [rekt(6, 149, 108, 3, F.genser, 0) + fraSiden(sta(56, { ankA: [66, 143], ankB: [45, 143], handA: [72, 78], handB: [44, 80] })) + pil(84, 120, 110, 120)],
  gatur: [fraSiden({ hode: [49, 22], skulder: [45, 42], hofte: [44, 84], ankA: [62, 142], vipA: -2, ankB: [24, 140], vipB: 4, handA: [66, 80], handB: [28, 80] }) +
    `<path d="M66 80Q88 104 101 108" fill="none" stroke="${F.tingM}" stroke-width="2"/>` +
    strek([[86, 124], [84, 148]], F.tingM, 5) + strek([[104, 124], [107, 148]], F.tingM, 5) + strek([[80, 119], [102, 118]], F.ting, 14) + strek([[74, 116], [66, 106]], F.ting, 4) +
    strek([[104, 115], [109, 104]], F.ting, 9) + `<path d="M104 96h12l9 6q1 6-6 7h-12z" fill="${F.ting}"/><path d="M103 96l7-1-3 13q-6-1-4-12z" fill="${F.tingM}"/><circle cx="114" cy="100" r="1.4" fill="${F.sko}"/>`]
};
function tegning(id, tittel) {
  const b = BILDER[id], w = b.length * 126;
  return `<svg class="tegning" viewBox="0 -4 ${w} 160" role="img" aria-label="Tegning: ${tittel || OVELSER[id].navn}">` +
    b.map((g, i) => `<g transform="translate(${i * 126 + 1} 0)">${rekt(2, 150, 122, 2.5, F.gulv)}${g}</g>`).join('') + '</svg>';
}
if (typeof module !== 'undefined') module.exports = { OVELSER, PLAN, tegning };
