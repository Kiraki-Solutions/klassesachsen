// klasseSachsen · gemeinsame Bausteine der Minispiele (Rahmen, Knöpfe, Vorlesen, Belohnung, Ende-Meldung).
// Schnittstelle je Spiel: start(el, daten) baut das Spiel in el; am Ende CustomEvent "minispiel-fertig" mit detail.item (bubbles).
// Farben und Schriften nur aus den Variablen in stil/erscheinungsbild.css (über minispiele.css). Bewegung höchstens 300 ms.

import { FUNDSTUECK_BILD } from './inhalte.js';
import { stopVorlesen, vorleseKnopf } from './vorlesen.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** HTML-Element bauen. attrs: class, text, html (nur feste eigene Zeichnungen), on:{event:fn}, sonst Attribute. */
export function h(tag, attrs = {}, ...kinder) {
  const el = document.createElement(tag);
  setzeAttribute(el, attrs);
  el.append(...kinder.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return el;
}

/** SVG-Element bauen (gleiche attrs wie h). */
export function s(tag, attrs = {}, ...kinder) {
  const el = document.createElementNS(SVG_NS, tag);
  setzeAttribute(el, attrs);
  el.append(...kinder.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return el;
}

function setzeAttribute(el, attrs) {
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
}

export const ruhig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Einstellungen der Gruppe (A21) aus bildbeitrag/einstellungen.js, Schlüssel „klassesachsen-einstellungen“
const einstellungen = () => (window.klasseSachsenEinstellungen ? window.klasseSachsenEinstellungen.lesen() : null);
// ms, im Grundtempo nie über 300; Spieltempo ruhig 1,5, flott 0,75 (Einstellung „tempo“)
export const DAUER = Math.round(280 * (window.klasseSachsenEinstellungen ? window.klasseSachsenEinstellungen.tempoFaktor() : 1));

/** „Weniger Bewegung“: Einstellung des Geräts oder der App (bildbeitrag/einstellungen.js). */
export const still = () => ruhig() || document.documentElement.dataset.einstBewegung === 'ruhig';
/** Geräusch zum Spiel (stil/klang.js): 'ziehen' beim Aufnehmen, 'ablegen' beim Loslassen, 'richtig', 'falsch', 'fund'; 'fertig' löst die Station aus. */
export const ton = (name) => { if (window.klasseSachsenKlang) window.klasseSachsenKlang.ton(name); };
const naechstesBild = () => new Promise((weiter) => { window.requestAnimationFrame(() => window.requestAnimationFrame(weiter)); });

/** Stil der Minispiele einmal laden (Stationen müssen ihn nicht selbst einbinden). */
export function stilLaden() {
  if (document.querySelector('link[data-minispiele-stil]')) return;
  document.head.append(h('link', { rel: 'stylesheet', href: new URL('./minispiele.css', import.meta.url).href, 'data-minispiele-stil': true }));
}

// ---------- Symbole (24er-Raster, Strich) ----------
const SYMBOLE = {
  laut: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2"/>',
  stopp: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.2"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  tipp: '<path d="M9.2 17.5h5.6M10.2 20.5h3.6"/><path d="M12 3.2a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.2h5.2c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3.2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pfeil: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  runter: '<path d="M12 5v13M6 13l6 6 6-6"/>',
  hoch: '<path d="M12 19V6M6 11l6-6 6 6"/>',
  nochmal: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
  gruppe: '<circle cx="8" cy="7.5" r="2.6"/><circle cx="16" cy="7.5" r="2.6"/><path d="M3.5 19c.5-4 2.3-6 4.5-6s4 2 4.5 6M11.5 19c.5-4 2.3-6 4.5-6s4 2 4.5 6"/>',
  kind: '<circle cx="12" cy="7" r="3"/><path d="M6.5 20c.6-4.6 2.7-7 5.5-7s4.9 2.4 5.5 7"/>',
  augezu: '<path d="M3 10.5c2.6 3.4 5.6 5 9 5s6.4-1.6 9-5"/><path d="M6.6 14 5 16.8M12 15.5v3.2M17.4 14l1.6 2.8"/>',
  beutel: '<path d="M6 8h12l1 12H5z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  buch: '<path d="M12 6.6C9.8 5.1 6.9 4.6 3.5 5v13.4c3.4-.4 6.3.1 8.5 1.6 2.2-1.5 5.1-2 8.5-1.6V5c-3.4-.4-6.3.1-8.5 1.6z"/><path d="M12 6.6V20"/>',
  hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 3.6-2.4 6.5-6 6.5-2.4 0-3.8-1-5-3l-2.2-3.7a1.4 1.4 0 0 1 2.3-1.5L8 13.5"/>',
};

export function symbol(name, klasse = 'ms-sym') {
  return s('svg', { class: klasse, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false', html: SYMBOLE[name] || '' });
}

/** Knopf. art: haupt | neben | rund. */
export function knopf(art, text, { symbolName, symbolRechts, label, on, klasse = '', ...rest } = {}) {
  const k = h('button', { type: 'button', class: `ms-${art} ${klasse}`.trim(), 'aria-label': label, on, ...rest });
  if (symbolName && !symbolRechts) k.append(symbol(symbolName));
  if (text) k.append(h('span', { class: 'ms-knopf-text', text }));
  if (symbolName && symbolRechts) k.append(symbol(symbolName));
  return k;
}

// ---------- Rahmen eines Spiels ----------
/** Baut das Gerüst: Spielfeld (randlos), Kopf (Tipp, Wer ist dran), Seite mit Sprechtafel (Hasel, Vorlesen) und Leiste, Ansage.
 *  Lage „quer“ (Tablet quer, Computer): Seite als Spalte links, Spielfeld rechts. Lage „hoch“: Tafel oben, Leiste unten. */
export function rahmen(el, { art, titel, kicker }) {
  stilLaden();
  stopVorlesen();
  el.replaceChildren();
  const root = h('section', { class: `ms ms--${art}`, 'aria-label': `Minispiel ${titel}`, 'data-zustand': 'leer' });
  const feld = h('div', { class: 'ms-feld' });
  const kopfLinks = h('div', { class: 'ms-kopf-gruppe' });
  const kopfRechts = h('div', { class: 'ms-kopf-gruppe ms-kopf-gruppe--rechts' });
  const kopf = h('div', { class: 'ms-kopf' }, kopfLinks, kopfRechts);
  const sprechInhalt = h('div', { class: 'ms-sprech-inhalt' });
  // Figur Hasel aus dem Erscheinungsbild (--bild-figur), damit jedes Thema seine eigene Figur zeigen kann
  const figur = h('span', { class: 'ms-figur', 'aria-hidden': 'true' });
  const sprech = h('div', { class: 'ms-sprech' }, h('p', { class: 'ms-kicker', text: kicker }), sprechInhalt);
  const tafel = h('div', { class: 'ms-tafel' }, figur, sprech);
  const leiste = h('div', { class: 'ms-leiste' });
  const seite = h('div', { class: 'ms-seite' }, tafel, leiste);
  const ansage = h('p', { class: 'ms-sr', role: 'status', 'aria-live': 'polite' });
  // eigene Region für Fehlversuche: VoiceOver ließ die höfliche Meldung fallen, wenn sie nach dem Antippen kam (V1, 21.12.2026)
  const alarmFeld = h('div', { class: 'ms-sr', role: 'alert' });
  root.append(feld, kopf, seite, ansage, alarmFeld);
  el.append(root);
  const r = { root, feld, kopf, kopfLinks, kopfRechts, seite, tafel, sprech, sprechInhalt, leiste, ansage, alarmFeld, wirt: el };
  doppeltippSperre(r);
  pauseKnopf(r);
  return r;
}

// ---------- Pause: Spiel ruht, Ausflugszeit steht still (spielstand.js zeitPause), Esc oder Knopf geht weiter ----------
function pauseKnopf(r) {
  const k = knopf('rund', '', { symbolName: 'pause', label: 'Pause', klasse: 'ms-pause-knopf' });
  const weiter = knopf('haupt', 'Weiter spielen', { symbolName: 'pfeil', symbolRechts: true });
  const tafel = h('div', { class: 'ms-pause', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Pause', hidden: true },
    h('div', { class: 'ms-pause-karte' }, h('h2', { class: 'ms-frage', text: 'Pause' }), h('p', { class: 'ms-satz', text: 'Das Spiel wartet auf euch. Die Zeit läuft nicht weiter.' }), weiter));
  const zeit = (an) => { const st = window.klasseSachsenSpielstand; if (st && st.zeitPause) st.zeitPause(an); };
  // Modal heißt: alles außer der Pause-Tafel ist gesperrt, auch Stationszeile, Menü und Fuß (A11Y-043); was schon gesperrt war, bleibt es
  let gesperrt = [];
  const sperren = (an) => {
    if (an) for (let e = tafel; e.parentElement && e !== document.body; e = e.parentElement) for (const s of e.parentElement.children) { if (s !== e && !s.inert && s.tagName !== 'SCRIPT') gesperrt.push(s); }
    for (const teil of gesperrt) teil.inert = an;
    if (!an) gesperrt = [];
  };
  // Escape schließt, auch wenn der Fokus nach einem Klick auf den Grund nirgends steht; Tab bleibt auf dem einzigen Knopf der Tafel
  const tasten = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setze(false); }
    if (e.key === 'Tab') { e.preventDefault(); weiter.focus(); }
  };
  const setze = (an) => {
    if (an === !tafel.hidden) return;
    tafel.hidden = !an;
    sperren(an);
    if (an) document.addEventListener('keydown', tasten, true); else document.removeEventListener('keydown', tasten, true);
    zeit(an);
    // Station (Spielbühne): der Pause-Knopf steht im Menü, der Fokus geht dann an den Menüknopf zurück
    if (an) { stopVorlesen(); weiter.focus(); } else if (k.offsetParent) k.focus(); else (document.querySelector('.sw-menue-knopf') || k).focus();
  };
  k.addEventListener('click', () => setze(true));
  weiter.addEventListener('click', () => setze(false));
  window.addEventListener('pagehide', () => { if (!tafel.hidden) zeit(false); });
  r.kopfLinks.append(k);
  r.root.append(tafel);
}

// ---------- Zwischenstand je Station im Spielstand: angefangenes Spiel bleibt beim Verlassen erhalten ----------
export function zwischenstand(daten, wert) {
  const st = window.klasseSachsenSpielstand;
  if (!st || !st.zwischen || !daten || !daten.station) return null;
  return st.zwischen(`${daten.ort || ''}/${daten.station}`, wert);
}

// ---------- Klassenstufe ----------
/** Stufe der Klasse: aus daten.stufe, sonst aus der Wahl der Lehrkraft (Gruppen und Codes), sonst 4–6 als leichterer Einstieg. */
export function stufeLesen(daten) {
  const gueltig = (s) => s === '4-6' || s === '7-8';
  if (daten && gueltig(daten.stufe)) return daten.stufe;
  try {
    const s = window.localStorage.getItem('klassesachsen-stufe');
    if (gueltig(s)) return s;
  } catch (fehler) {
    console.info('Stufe nicht lesbar, nehme Klasse 4–6', fehler.name);
  }
  return '4-6';
}

export function zustand(r, name) {
  if (r.root.dataset.zustand !== name) sichtNeu(r);
  r.root.dataset.zustand = name;
}

// ---------- Doppeltipp ----------
/** So lange, nachdem die neue Ansicht gezeichnet steht, gilt ein weiterer Tastendruck als doppelt; Belohnung: so lange bleiben die Knöpfe gesperrt. */
export const DOPPELTIPP_MS = 700;
const BLICK_MS = 300; // schneller kann niemand auf die neue Ansicht reagieren
const NAH_PX = 60; // so dicht beieinander ist es dieselbe Stelle
// Zweiter Tipp eines Doppeltipps: höchstens so lange nach dem ersten (Doppelklickzeit der Betriebssysteme 300–500 ms). Ein Tipp an derselben
// Stelle danach ist gewollt, sobald die neue Ansicht BLICK_MS zu sehen war (Durchlauf 20.12.2026: „Weiter zum Brief“ 0,5–0,7 s nach
// „Beide Seiten ansehen“ blieb ohne Wirkung, weil der neue Knopf an derselben Stelle steht und die Sperre bis 0,75 s alles schluckte).
const DOPPEL_PAUSE_MS = 450;

let letzterTipp = null; // { t, x, y } oder { t, taste }
window.addEventListener('pointerup', (e) => { letzterTipp = { t: e.timeStamp, x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
window.addEventListener('click', (e) => { if (e.detail === 0 && e.isTrusted) letzterTipp = { t: e.timeStamp, taste: true }; }, { capture: true, passive: true });

/** Neue Ansicht: merkt den Tipp, der sie ausgelöst hat, und ab wann sie gezeichnet steht. */
function sichtNeu(r) {
  const sicht = { wechsel: letzterTipp, imBild: Infinity, gezeichnet: Infinity, vorgemerkt: null };
  r.sicht = sicht;
  const steht = () => {
    if (sicht.gezeichnet < Infinity) return;
    sicht.gezeichnet = performance.now();
    window.setTimeout(() => { sicht.frei = true; if (r.sicht === sicht) einloesen(sicht); }, BLICK_MS);
  };
  window.requestAnimationFrame(() => { sicht.imBild = performance.now(); window.requestAnimationFrame(steht); });
  window.setTimeout(steht, 2000); // nie dauerhaft gesperrt, auch wenn der Browser das Zeichnen aussetzt
}

function einloesen(sicht) {
  const { k, x, y, taste } = sicht.vorgemerkt || {};
  sicht.vorgemerkt = null;
  if (!k || !k.isConnected || k.disabled || k.getAttribute('aria-disabled') === 'true') return;
  letzterTipp = { t: performance.now(), x, y, taste }; // der zweite Tipp danach gilt auch hier als Doppeltipp
  k.click();
}

/** Ein Doppeltipp löst nie den Knopf aus, der gerade an dieselbe Stelle gerückt ist (Bewerter 2, 20.12.2026). Ein einzelner früher Tipp auf
 *  einen Knopf an anderer Stelle geht nie verloren: er wird vorgemerkt und ausgeführt, sobald die Ansicht frei ist (Befund Coselturm,
 *  „Nächstes Rätsel“). Gezählt wird der Zeitpunkt des Tipps, nicht seiner Verarbeitung: auf langsamen Geräten kommt er verspätet an. */
function doppeltippSperre(r) {
  sichtNeu(r);
  r.root.addEventListener('click', (e) => {
    const k = e.target.closest('.ms-haupt, .ms-neben, .dl-wahl');
    if (!k) return;
    const { wechsel, imBild, gezeichnet, frei } = r.sicht;
    const gleich = Boolean(wechsel) && (e.detail === 0 ? Boolean(wechsel.taste) : Math.hypot(e.clientX - wechsel.x, e.clientY - wechsel.y) < NAH_PX);
    // Taste: wie bisher 700 ms ab stehender Ansicht (gehaltene Eingabetaste wiederholt nach rund 500 ms). Tipp: nur der zweite Tipp im
    // Takt eines Doppeltipps oder vor dem ersten Blick auf die neue Ansicht.
    const doppelt = gleich && (e.detail === 0 ? e.timeStamp < gezeichnet + DOPPELTIPP_MS
      : e.timeStamp < gezeichnet + BLICK_MS || e.timeStamp - wechsel.t < DOPPEL_PAUSE_MS);
    const zuFrueh = !frei || e.timeStamp < gezeichnet;
    const merken = !gleich && e.timeStamp >= imBild;
    if (!doppelt && (gleich || !zuFrueh || (merken && frei))) return; // die Ansicht ist frei, auch wenn der Tipp verspätet ankommt
    e.preventDefault();
    e.stopImmediatePropagation();
    if (merken) r.sicht.vorgemerkt = { k, x: e.clientX, y: e.clientY, taste: e.detail === 0 };
  }, true);
}

export function ansagen(r, text) {
  window.clearTimeout(r.ansageUhr);
  if (r.alarmFeld) r.alarmFeld.replaceChildren();
  r.ansage.textContent = '';
  r.ansageUhr = window.setTimeout(() => { r.ansage.textContent = text; }, 40);
}

/** Sofortmeldung (role="alert") ohne Verzögerung, z. B. „Das passt nicht“: vor jeder Änderung am fokussierten Knopf aufrufen.
 *  Eine noch wartende höfliche Meldung fällt weg, damit nichts doppelt gesprochen wird; ein neuer Knoten je Meldung,
 *  damit auch derselbe Text jedes Mal angesagt wird (V1, 21.12.2026). */
export function alarm(r, text) {
  window.clearTimeout(r.ansageUhr);
  r.ansage.textContent = '';
  r.alarmFeld.replaceChildren(h('p', { text }));
}

/** Text der Sprechtafel setzen: Überschrift (Frage) und Sätze. */
/** `kern`: Nummern der Sätze, die auch auf kleinen Bildschirmen stehen; die übrigen blendet „knapp“ aus (vorgelesen wird alles). */
export function sprechtafel(r, { frage, saetze = [], kicker, zusatz, kern }) {
  if (kicker) r.sprech.querySelector('.ms-kicker').textContent = kicker;
  const teile = [];
  if (frage) teile.push(h('h2', { class: 'ms-frage', text: frage }));
  saetze.forEach((satz, i) => {
    if (satz) teile.push(h('p', { class: kern && !kern.includes(i) ? 'ms-satz ms-satz--neben' : 'ms-satz', text: satz }));
  });
  if (zusatz) teile.push(zusatz);
  r.sprechInhalt.replaceChildren(...teile);
  stopVorlesen();
}

// ---------- Wer ist dran? ----------
export function werIstDran(r) {
  const text = h('span', { class: 'ms-wer-text' });
  const chip = h('p', { class: 'ms-wer' }, symbol('gruppe'), text);
  // in der Station ist der Spielkopf ins Menü gefaltet: dort steht „Wer ist dran?“ oben auf der Tafel
  if (r.wirt.closest && r.wirt.closest('.sw-station')) r.seite.prepend(chip); else r.kopfRechts.append(chip);
  return { setze: (t) => { text.textContent = t; }, chip };
}

export function kinderzahl(daten) {
  const n = Number(daten && daten.kinder);
  if (n >= 2 && n <= 4) return n;
  try {
    const gespeichert = Number(window.localStorage.getItem('klassesachsen-kinder'));
    if (gespeichert >= 2 && gespeichert <= 4) return gespeichert;
  } catch (fehler) {
    console.info('Gruppengröße nicht lesbar, nehme 3', fehler.name);
  }
  return 3;
}

// ---------- Vorlesen: spiele/vorlesen.js (Aufnahmen der KI-Stimme, sonst Gerätestimme), hier weitergereicht ----------
export { stopVorlesen, vorleseKnopf };

// ---------- Belohnung: erst die Meldung an die Station (melden), dann fliegt der Aufkleber in die Sammlung (belohnen) ----------
function sammlungsZiel() {
  const kandidaten = [...document.querySelectorAll('[data-sammlung-ziel], a[href$="sammlung.html"]')];
  return kandidaten.find((k) => {
    const b = k.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < window.innerHeight;
  });
}

/** Gemaltes Fundstück, dasselbe Bild wie in der Sammlung; leer, wenn das Spiel sein Bild selbst mitbringt. */
const gemaltesBild = (item) => (item && FUNDSTUECK_BILD[item.id] ? new URL(`../bildbeitrag/items/${FUNDSTUECK_BILD[item.id]}.webp`, import.meta.url).href : '');

/** Fertig ist die Belohnung, wenn das Fundstück auf seiner Karte gelandet ist. Die Knöpfe der Karte sind die ganze Zeit bedienbar
 *  (.ms-flug fängt nichts ab); bei ruhiger Bewegung liegt es sofort da. */
export function belohnen(aufkleber) {
  ton('fund');
  const frei = new Promise((weiter) => { window.setTimeout(weiter, DOPPELTIPP_MS); });
  return Promise.all([still() ? null : fundFlug(aufkleber), frei]);
}

/** Großer Platz über dem Spielbild, neben oder über der Karte: Mitte und Kantenlänge in Bildpunkten des Fensters. */
function fundPlatz(karte) {
  const B = window.innerWidth; const H = window.innerHeight;
  const k = karte ? karte.getBoundingClientRect() : { left: 0, right: B, top: H, width: B };
  if (k.width > B * 0.7 || k.top > H * 0.45) {
    const hoehe = Math.max(k.top, H * 0.4); // Karte unten (Handy): die Fläche darüber
    return { x: B / 2, y: hoehe / 2 + 16, a: Math.min(hoehe * 0.62, B * 0.62, 420) };
  }
  const [l, re] = k.left > B - k.right ? [0, k.left] : [k.right, B];
  return { x: (l + re) / 2, y: H / 2, a: Math.min(H * 0.5, (re - l) * 0.6, 420) };
}

/** Das gewonnene Fundstück springt groß ins Bild, steht kurz da und landet auf seinem Platz auf der Karte. */
async function fundFlug(aufkleber) {
  aufkleber.style.visibility = 'hidden';
  const bild = aufkleber.cloneNode(true);
  bild.style.visibility = '';
  const licht = h('span', { class: 'ms-fund-licht' });
  const flug = h('div', { class: 'ms-flug ms-fund', 'aria-hidden': 'true' }, licht, bild);
  try {
    await naechstesBild(); // die Karte steht erst nach dem Ordnen an ihrem Platz
    const { x, y, a } = fundPlatz(aufkleber.closest('.ms-seite'));
    Object.assign(flug.style, { left: `${x - a / 2}px`, top: `${y - a / 2}px`, width: `${a}px`, height: `${a}px` });
    document.body.append(flug);
    licht.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1) rotate(16deg)' }], { duration: DAUER * 1.3, easing: 'ease-out', fill: 'forwards' });
    await bild.animate([{ transform: 'scale(.15) rotate(-18deg)', opacity: 0 }, { transform: 'scale(1.14) rotate(4deg)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }],
      { duration: DAUER * 1.2, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished;
    await new Promise((weiter) => { window.setTimeout(weiter, DAUER * 1.1); });
    const z = aufkleber.getBoundingClientRect();
    if (!z.width) return; // schon weitergespielt
    licht.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DAUER * 0.5, fill: 'forwards' });
    await flug.animate([{ transform: 'none' }, { transform: `translate(${z.left + z.width / 2 - x}px, ${z.top + z.height / 2 - y}px) scale(${z.width / a})` }],
      { duration: DAUER, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).finished;
    aufkleber.animate([{ transform: 'scale(1.22)' }, { transform: 'scale(.93)', offset: 0.55 }, { transform: 'none' }], { duration: DAUER, easing: 'ease-out' });
    const ziel = sammlungsZiel();
    if (ziel) ziel.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  } finally {
    aufkleber.style.visibility = '';
    flug.remove();
  }
}

/** Kurzer Aufprall im Spielbild an (x, y): Tropfen, Staub oder Blütenblätter fliegen auseinander (minispiele.css .ms-aufprall). */
export function aufprall(r, [x, y], art) {
  if (still()) return;
  const teile = Array.from({ length: 11 }, (_, i) => {
    const w = Math.PI * (0.08 + (0.84 * i) / 10); // Fächer nach oben, links nach rechts
    const weit = i % 2 ? 58 : 38;
    return h('i', { style: `--x:${Math.round(-Math.cos(w) * weit)}px;--y:${Math.round(-Math.sin(w) * weit * 1.1)}px;--g:${7 + (i % 3) * 3}px` });
  });
  const bild = h('div', { class: 'ms-aufprall', 'data-art': art, 'aria-hidden': 'true', style: `left:${x}px;top:${y}px` }, h('b'), ...teile);
  r.root.append(bild);
  window.setTimeout(() => bild.remove(), DAUER * 3);
}

/** Ende melden. Die Station hängt sich an "minispiel-fertig" (bubbles) und legt das Item in die Sammlung. */
export function melden(wirt, item) {
  wirt.dispatchEvent(new CustomEvent('minispiel-fertig', { bubbles: true, composed: true, detail: { item } }));
}

// Ein Satz je Bildfeld, sichtbar und genau so vorgelesen (dann nur „Feld Innovation“). Hier hat noch kein Kind ein Feld
// gesehen, darum zuerst das Bild; danach die Frage der Collage (_quelle/bildbeitrag/daten.mjs FELDER). Ausgeschrieben, damit
// vorlesen/texte.py sie findet.
const FELD_SATZ = {
  Macht: 'Euer Bild hat sechs Felder. Dieses Fundstück passt in das Feld Macht. Dort geht es darum, wer bestimmt.',
  Raum: 'Euer Bild hat sechs Felder. Dieses Fundstück passt in das Feld Raum. Dort geht es darum, wie man baute.',
  Begegnung: 'Euer Bild hat sechs Felder. Dieses Fundstück passt in das Feld Begegnung. Dort geht es darum, wer hier zusammenkam.',
  Glaube: 'Euer Bild hat sechs Felder. Dieses Fundstück passt in das Feld Glaube. Dort geht es darum, woran die Menschen glaubten.',
  Kultur: 'Euer Bild hat sechs Felder. Dieses Fundstück passt in das Feld Kultur. Dort geht es darum, was Freude machte.',
  Innovation: 'Euer Bild hat sechs Felder. Dieses Fundstück passt in das Feld Innovation. Dort geht es darum, was neu war.',
};

/** Gemeinsamer Zustand „geschafft“: Aufkleber, Name, Feld, zwei Sätze, Vorlesen, Noch mal spielen. */
/** `weiter` ({ text, href, hinweis }) kommt von der Station (spielwelt/station.js): nächste Station oder Abschluss des Orts
 * als Hauptaktion. */
export function geschafftKarte(item, aufkleberSvg, { nochmal, weiter }) {
  const gemalt = gemaltesBild(item);
  const bild = h('div', { class: 'ms-aufkleber', html: gemalt ? `<img class="dl-foto" src="${gemalt}" alt="" width="768" height="768">` : aufkleberSvg });
  const saetze = h('div', { class: 'ms-item-saetze' }, ...item.saetze.map((t) => h('p', { text: t })));
  const titel = h('h3', { class: 'ms-item-name', text: item.name });
  const text = h('div', { class: 'ms-item-text' },
    titel,
    saetze,
    FELD_SATZ[item.feld] && h('p', { class: 'ms-item-tag', text: FELD_SATZ[item.feld] }));
  const karte = h('div', { class: 'ms-item' }, bild, text);
  text.prepend(vorleseKnopf(() => text, 'Text zum Fundstück vorlesen'));
  const wieder = knopf('neben', 'Noch mal spielen', { symbolName: 'nochmal', on: { click: nochmal } });
  let weiterKnopf = null;
  if (weiter && weiter.href && weiter.text) {
    weiterKnopf = h('a', { class: 'ms-haupt', href: weiter.href, 'data-hauptaktion': true },
      h('span', { class: 'ms-knopf-text', text: weiter.text }), symbol('pfeil'));
    if (weiter.hinweis) text.append(h('p', { class: 'ms-item-weiter', text: weiter.hinweis }));
  }
  return { karte, bild, wieder, weiter: weiterKnopf };
}

// ---------- Sprache: Standard oder einfache Sprache ----------
/** „einfach“, wenn die Station es übergibt, die Seite es setzt (html data-sprache) oder die Einstellung es speichert. */
export function sprache(daten) {
  if (daten && (daten.sprache === 'einfach' || daten.einfach === true)) return 'einfach';
  if (daten && daten.sprache === 'standard') return 'standard';
  if (document.documentElement.dataset.sprache === 'einfach') return 'einfach';
  const e = einstellungen();
  if (e && e.sprache === 'einfach') return 'einfach';
  return 'standard';
}

export function mischen(basis, ueber) {
  if (ueber === undefined) return basis;
  if (Array.isArray(basis) && Array.isArray(ueber) && basis.length && typeof basis[0] === 'object' && !Array.isArray(basis[0])) {
    return basis.map((b, i) => mischen(b, ueber[i]));
  }
  if (basis && ueber && typeof basis === 'object' && typeof ueber === 'object' && !Array.isArray(basis) && !Array.isArray(ueber)) {
    const neu = { ...basis };
    for (const [k, v] of Object.entries(ueber)) neu[k] = mischen(basis[k], v);
    return neu;
  }
  return ueber;
}

/** Inhalt des Spiels: Grundinhalt, bei einfacher Sprache dessen Feld `einfach`, dann die Daten der Station. */
export function inhalt(basis, daten = {}) {
  const fassung = sprache(daten);
  const { einfach: _einfach, ...grund } = basis;
  let d = fassung === 'einfach' && basis.einfach ? mischen(grund, basis.einfach) : grund;
  const { einfach: stationEinfach, ...station } = daten;
  d = mischen(d, station);
  if (fassung === 'einfach' && stationEinfach && typeof stationEinfach === 'object') d = mischen(d, stationEinfach);
  d.fassung = fassung;
  // das Bild zum Fundstück schon beim Start holen, damit die Belohnung nie mit leerem Platz erscheint
  const bild = gemaltesBild(d.item) || (d.item && d.item.foto ? new URL(`../bildbeitrag/items/${d.item.foto}.webp`, import.meta.url).href : '');
  if (bild) Object.assign(new Image(), { src: bild });
  return d;
}

/** Platzhalter {name} in Texten ersetzen. */
export const fuellen = (text, werte) => String(text).replace(/\{(\w+)\}/g, (_, k) => (k in werte ? String(werte[k]) : `{${k}}`));

/** Gestalteter Zustand, wenn ein Spiel ohne gültige Inhalte gestartet wird (nie leer, nie Fehlertext ohne Ausweg). */
export function fehltZustand(el, titel) {
  stilLaden();
  const neu = knopf('haupt', 'Neu laden', { symbolName: 'nochmal', 'data-hauptaktion': true, on: { click: () => window.location.reload() } });
  el.replaceChildren(h('section', { class: 'ms ms--fehlt', 'aria-label': `Minispiel ${titel}`, 'data-zustand': 'fehlt' },
    h('div', { class: 'ms-fehlt' },
      h('h2', { class: 'ms-frage', text: 'Das Minispiel startet gerade nicht.' }),
      h('p', { class: 'ms-satz', text: 'Ladet die Seite neu.' }),
      neu)));
  console.warn(`Minispiel ${titel}: Inhalte fehlen oder passen nicht.`);
  return null;
}

/** Einfache Zahl in Worten für Ansagen: „1 Stimme“, „2 Stimmen“. */
export const stimmen = (n) => `${n} ${n === 1 ? 'Stimme' : 'Stimmen'}`;

/** Lage des Spiels nach seiner eigenen Größe (nicht nach dem Fenster): „quer“ ab 700 px Breite und Breite > Höhe, sonst „hoch“. */
export function lageSetzen(r) {
  const W = r.root.clientWidth; const H = r.root.clientHeight;
  // r.querFlach: das Spiel nimmt „quer“ schon ab 560 px, wenn es flach ist (200 % Zoom am Computer: 640 × 400), sonst bliebe
  // unter der Aufgabe hochkant kaum Platz für das Spielfeld (Barrierefreiheit B13, 1.4.4)
  r.root.dataset.lage = (W >= 700 && W / H > 1.05) || (r.querFlach && W >= 560 && W / H > 1.4) ? 'quer' : 'hoch';
  return r.root.dataset.lage;
}

/** Freie Fläche unter dem Stationsschild: auf sehr schmalen Handys ist es dreizeilig und höher als die Stationszeile. */
export function unterSchild(r, f, rand = 10) {
  const schild = r.root.closest('.sw-station')?.querySelector('.sw-hud--station');
  if (!schild || f.lage !== 'hoch') return f;
  return { ...f, oben: Math.max(f.oben, schild.getBoundingClientRect().bottom - r.root.getBoundingClientRect().top + rand) };
}

/** Freie Spielfläche in px relativ zum Spiel, nie unter Kopf, Tafel oder Leiste. Quer: rechts neben der Seite.
 *  Hoch: zwischen Kopf und der Seite, die als Karte unten liegt. */
export function freieFlaeche(r, rand = 12, minFeld = 260) {
  // Hoch (Handy): das Spielfeld bekommt mindestens minFeld px; reicht die Höhe nicht, wächst das Spiel und die Station rollt
  // (Plan 54 px, Ziele übereinander). Die Höhe wird jedes Mal ganz neu gerechnet (Kopf + Feld + Karte),
  // nie aufaddiert: so bleibt nichts von einer Messung ohne geladenen Stil oder vor dem Drehen stehen.
  const lage = lageSetzen(r);
  const rr = r.root.getBoundingClientRect();
  // Zu voll (hoch: Seite über gut die Hälfte; quer: Spalte müsste rollen) → erst enger setzen („eng“), dann nur Kernsätze („ja“).
  // Gemessen wird immer von vorn, damit nichts pendelt.
  // Hoch zählt die sichtbare Höhe (Fenster ohne Seitenkopf und Spielleiste), nicht die gewachsene Spielhöhe
  const sichtH = Math.min(rr.height, Math.max(320, window.innerHeight - 190));
  const anteil = rr.width >= 700 ? r.anteilTablet || 0.5 : 0.5; // ein Spiel darf am Tablet hochkant mehr Höhe für die große Fassung nehmen
  const zuVoll = () => (lage === 'hoch' ? r.seite.scrollHeight > sichtH * anteil : r.seite.scrollHeight > r.seite.clientHeight + 1);
  delete r.root.dataset.knapp;
  if (zuVoll()) {
    r.root.dataset.knapp = 'eng';
    if (zuVoll()) r.root.dataset.knapp = 'ja';
  }
  const seite = r.seite.getBoundingClientRect();
  const kopf = r.kopf.getBoundingClientRect();
  let oben = (kopf.height ? kopf.bottom - rr.top : 0) + rand;
  // Station (Bühne): auch die Stationszeile oben liegt über der Szene, nichts darf darunter rutschen
  // (--ms-kopf-top: Höhe der Stationszeile; gilt auch, wenn die Spielknöpfe darunter ausgeblendet sind, z. B. beim Fundstück)
  // gemessen statt gelesen: der Wert ist calc(… * var(--e)) und wächst ab 1440 px mit dem Fenster
  const kopfProbe = document.createElement('div');
  kopfProbe.style.cssText = 'position:absolute;visibility:hidden;width:0;height:var(--ms-kopf-top, 0px)';
  r.root.appendChild(kopfProbe);
  const kopfTop = kopfProbe.getBoundingClientRect().height || 0;
  kopfProbe.remove();
  if (kopfTop) oben = Math.max(oben, kopfTop + rand);
  // Quer steht die Seite rechts (Spielfeld links groß, Aufgabe rechts); steht sie links, liegt die Fläche rechts daneben
  if (lage === 'quer' && r.root.style.minHeight) { r.root.style.minHeight = ''; r.wirt.style.minHeight = ''; }
  // Quer mit Bodenleiste (Schätzfrage): Leiste unten über fast die ganze Breite, die Fläche liegt darüber
  // Auch auf sehr breiten Schirmen (2560 px), wo die Leiste schmaler als die halbe Breite ist: liegt sie in der unteren Hälfte, ist es
  // eine Bodenleiste, nie eine Spalte (Schacht am rechten Rand)
  if (lage === 'quer' && (seite.width > rr.width * 0.55 || seite.top - rr.top > rr.height * 0.5)) return { lage, oben, unten: seite.top - rr.top - rand, links: rand, rechts: rr.width - rand, W: rr.width, H: rr.height, boden: true };
  if (lage === 'quer' && seite.left - rr.left > rr.width / 2) return { lage, oben, unten: rr.height - rand, links: rand, rechts: seite.left - rr.left - rand - 4, W: rr.width, H: rr.height };
  if (lage === 'quer') return { lage, oben, unten: rr.height - rand, links: seite.right - rr.left + rand + 4, rechts: rr.width - rand, W: rr.width, H: rr.height };
  // Bühne der Station: das Spiel füllt genau die Fläche zwischen Kopf und Leiste und wächst nie darüber hinaus,
  // sonst rollte die Station und Stationszeile oder Hauptknopf lägen außerhalb
  if (minFeld && r.wirt.closest && r.wirt.closest('.sw-station')) minFeld = 0;
  if (minFeld) {
    // Passt alles in die sichtbare Höhe (Fenster ohne Seitenkopf, Ortszeile, Spielleiste ≈ 230 px), sonst bis 220 px herunter
    const karte = rr.bottom - seite.top;
    const passend = Math.max(320, window.innerHeight - 230) - oben - rand - karte;
    const feldMin = Math.max(Math.min(minFeld, passend), Math.min(minFeld, 220));
    const noetig = `${Math.ceil(oben + feldMin + rand + karte)}px`;
    if (r.root.style.minHeight !== noetig) {
      r.root.style.minHeight = noetig; r.wirt.style.minHeight = noetig;
      return freieFlaeche(r, rand, 0);
    }
  }
  return { lage, oben, unten: seite.top - rr.top - rand, links: rand, rechts: rr.width - rand, W: rr.width, H: rr.height };
}

/** Kurzer Hinweis am Ding selbst (Wackeln, ≤ 280 ms; bei reduzierter Bewegung ein Rahmen statt Bewegung). */
export function winken(el) {
  el.classList.remove('ms-winken');
  void el.offsetWidth;
  el.classList.add('ms-winken');
  window.setTimeout(() => el.classList.remove('ms-winken'), 700);
}
