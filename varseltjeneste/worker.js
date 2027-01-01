/* Varseltjeneste for Stødig. Kjører på Cloudflare Workers.
   Trenger:
   - en KV-binding som heter LAGER
   - en Cron Trigger: 0 7,8,16,17 * * *   (UTC. Koden sender bare når klokken er 9 eller 18 i Norge.)
   Lagrer bare telefonens varslingsadresse og om dagens økter er gjort. */

const APP = 'https://thomasrisvik.github.io'; // siden som får bruke tjenesten
const REISE = { dato: '2027-06-29', til: 'Hellas' };
const MAKS_TELEFONER = 20;
// Varsler sendes bare til de offisielle varslingstjenestene
const TILLATT = [/^web\.push\.apple\.com$/, /\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];

/* ---------- Tekstene ---------- */
export function tekst(time, dato, status = {}) {
  const ukedag = new Date(dato + 'T12:00:00Z').getUTCDay(); // 0 = søndag
  const igjen = Math.round((Date.parse(REISE.dato) - Date.parse(dato)) / 864e5);
  const reise = igjen > 1 && (ukedag === 0 || ukedag === 3) ? ` ${igjen} dager til ${REISE.til}.` : igjen === 1 ? ` I morgen går turen til ${REISE.til}!` : '';
  if (time < 12) {
    if (ukedag === 0) return { title: 'Rolig søndag', body: 'Bare en tur i dag.' + reise };
    if ([1, 3, 5].includes(ukedag)) return { title: 'Styrkeøkt i dag', body: { 1: 'Ny uke, ny vedstabel. Kom i gang!', 3: 'Midt i uken. Øvelsene venter.', 5: 'Siste styrkeøkt før helgen.' }[ukedag] + reise };
    return { title: 'Tur og balanse i dag', body: 'Ta på skoene, og legg en kubbe i skjulet.' + reise };
  }
  return status.morgen ? { title: 'Kveldsøkt', body: 'Et par minutter balanse, så er dagens ved i hus.' + reise }
    : { title: 'Tid til én øvelse?', body: 'Du rekker fortsatt å legge på en kubbe i dag.' + reise };
}

/* ---------- Småting ---------- */
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fraB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const slaSammen = (...d) => { const u = new Uint8Array(d.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of d) { u.set(x, i); i += x.length; } return u; };
const nokkelFor = async endpoint => 'telefon:' + b64(await crypto.subtle.digest('SHA-256', enc.encode(endpoint)));
export function norskTid(ms) {
  const d = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(ms).map(x => [x.type, x.value]));
  return { dato: `${d.year}-${d.month}-${d.day}`, time: +d.hour };
}

/* ---------- Nøkler (lages av seg selv første gang adressen åpnes) ---------- */
async function lagNokler(env) {
  const finnes = await env.LAGER.get('nokler', 'json'); if (finnes) return finnes;
  const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const n = { offentlig: b64(await crypto.subtle.exportKey('raw', par.publicKey)), privat: await crypto.subtle.exportKey('jwk', par.privateKey) };
  await env.LAGER.put('nokler', JSON.stringify(n)); return n;
}

/* ---------- Kryptering og sending (RFC 8291 og RFC 8292) ---------- */
async function hkdf(salt, ikm, info, lengde) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, lengde * 8));
}
export async function krypter(abo, innhold) {
  const mottaker = fraB64(abo.keys.p256dh), hemmelig = fraB64(abo.keys.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const avsender = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const mottakerNokkel = await crypto.subtle.importKey('raw', mottaker, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const delt = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: mottakerNokkel }, par.privateKey, 256));
  const ikm = await hkdf(hemmelig, delt, slaSammen(enc.encode('WebPush: info\0'), mottaker, avsender), 32);
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ut = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, slaSammen(enc.encode(JSON.stringify(innhold)), new Uint8Array([2]))));
  return slaSammen(salt, new Uint8Array([0, 0, 16, 0, avsender.length]), avsender, ut);
}
async function vapid(endpoint, n) {
  const hode = b64(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const krav = b64(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP })));
  const k = await crypto.subtle.importKey('jwk', n.privat, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sign = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(`${hode}.${krav}`));
  return `vapid t=${hode}.${krav}.${b64(sign)}, k=${n.offentlig}`;
}
async function send(env, navn, post, innhold, n) {
  const r = await fetch(post.abo.endpoint, {
    method: 'POST', body: await krypter(post.abo, innhold),
    headers: { Authorization: await vapid(post.abo.endpoint, n), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '10800', Urgency: 'high' }
  });
  if (r.status === 404 || r.status === 410) await env.LAGER.delete(navn); // varsler er slått av på telefonen
  if (!r.ok) console.log('Varsel ikke levert', r.status, (await r.text()).slice(0, 200));
  return r.status;
}

/* ---------- Klokken 9 og 18 ---------- */
export async function sendDagens(env, ms) {
  const { dato, time } = norskTid(ms); if (time !== 9 && time !== 18) return 0;
  const n = await env.LAGER.get('nokler', 'json'); if (!n) return 0;
  const { keys } = await env.LAGER.list({ prefix: 'telefon:' });
  const svar = await Promise.allSettled(keys.map(async ({ name }) => {
    const post = await env.LAGER.get(name, 'json'); if (!post) return 0;
    const status = post.dato === dato ? post : {};
    if (time === 9 ? status.morgen : status.kveld && status.morgen) return 0; // alt er gjort, ikke mas
    await send(env, name, post, { ...tekst(time, dato, status), tag: time === 9 ? 'morgen' : 'kveld' }, n); return 1;
  }));
  return svar.reduce((s, x) => s + (x.value || 0), 0);
}

/* ---------- Spørsmål fra appen ---------- */
const gyldigAbo = a => { try { const u = new URL(a.endpoint); return u.protocol === 'https:' && !u.port && a.endpoint.length < 1000 && TILLATT.some(t => t.test(u.hostname)) && fraB64(a.keys.p256dh).length === 65 && fraB64(a.keys.auth).length === 16; } catch { return false; } };
export async function svar(req, env) {
  const url = new URL(req.url), app = env.APP || APP, cors = { 'Access-Control-Allow-Origin': app, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  const json = (d, status = 200) => Response.json(d, { status, headers: cors });
  if (!env.LAGER) return new Response('Nesten klar. KV-bindingen LAGER mangler.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method === 'GET' && url.pathname === '/') { await lagNokler(env); return new Response('Varseltjenesten for Stødig er klar.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  if (req.method === 'GET' && url.pathname === '/nokkel') { const n = await env.LAGER.get('nokler', 'json'); return n ? json({ nokkel: n.offentlig }) : json({ feil: 'Åpne tjenestens adresse i nettleseren først' }, 503); }
  if (req.method !== 'POST') return json({ feil: 'Finnes ikke' }, 404);
  if (req.headers.get('Origin') !== app) return json({ feil: 'Ikke tillatt' }, 403);
  let d; try { const t = await req.text(); if (t.length > 4000) throw 0; d = JSON.parse(t); } catch { return json({ feil: 'Ugyldig' }, 400); }
  if (url.pathname === '/paa') {
    if (!gyldigAbo(d?.abo)) return json({ feil: 'Ugyldig' }, 400);
    const navn = await nokkelFor(d.abo.endpoint), for_ = await env.LAGER.get(navn, 'json');
    if (!for_ && (await env.LAGER.list({ prefix: 'telefon:', limit: MAKS_TELEFONER })).keys.length >= MAKS_TELEFONER) return json({ feil: 'Fullt' }, 403);
    await env.LAGER.put(navn, JSON.stringify({ ...for_, abo: { endpoint: d.abo.endpoint, keys: { p256dh: d.abo.keys.p256dh, auth: d.abo.keys.auth } } }));
    return json({ ok: true });
  }
  if (typeof d?.endpoint !== 'string') return json({ feil: 'Ugyldig' }, 400);
  const navn = await nokkelFor(d.endpoint), post = await env.LAGER.get(navn, 'json');
  if (url.pathname === '/av') { await env.LAGER.delete(navn); return json({ ok: true }); }
  if (!post) return json({ feil: 'Ukjent telefon' }, 404);
  if (url.pathname === '/status') {
    if (!/^\d{4}-\d\d-\d\d$/.test(d.dato)) return json({ feil: 'Ugyldig' }, 400);
    await env.LAGER.put(navn, JSON.stringify({ ...post, dato: d.dato, morgen: !!d.morgen, kveld: !!d.kveld })); return json({ ok: true });
  }
  if (url.pathname === '/test') {
    if (Date.now() - (post.test || 0) < 10000) return json({ feil: 'Vent litt' }, 429);
    await env.LAGER.put(navn, JSON.stringify({ ...post, test: Date.now() }));
    const n = await env.LAGER.get('nokler', 'json'), s = await send(env, navn, post, { title: 'Varslene virker', body: 'Du får beskjed klokken 9 og 18.', tag: 'test' }, n);
    return s >= 200 && s < 300 ? json({ ok: true }) : json({ feil: 'Ikke levert', status: s }, 502);
  }
  return json({ feil: 'Finnes ikke' }, 404);
}
export default {
  fetch: (req, env) => svar(req, env).catch(e => { console.log(e.stack || e); return new Response('Noe gikk galt', { status: 500, headers: { 'Access-Control-Allow-Origin': env.APP || APP } }); }),
  scheduled: (ev, env, ctx) => ctx.waitUntil(sendDagens(env, ev.scheduledTime))
};
