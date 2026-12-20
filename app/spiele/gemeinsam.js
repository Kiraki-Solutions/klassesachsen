// klasseSachsen · gemeinsame Bausteine der Minispiele (Rahmen, Knöpfe, Vorlesen, Belohnung, Ende-Meldung).
// Schnittstelle je Spiel: start(el, daten) baut das Spiel in el; am Ende CustomEvent "minispiel-fertig" mit detail.item (bubbles).
// Farben und Schriften nur aus den Variablen in stil/erscheinungsbild.css (über minispiele.css). Bewegung höchstens 300 ms.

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
/** Baut das Gerüst: Spielfeld (randlos), Kopf (Tipp, Wer ist dran), Seite mit Sprechtafel (Ruprecht, Vorlesen) und Leiste, Ansage.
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
  // Figur Ruprecht aus dem Erscheinungsbild (--bild-figur), damit jedes Thema seine eigene Figur zeigen kann
  const figur = h('span', { class: 'ms-figur', 'aria-hidden': 'true' });
  const sprech = h('div', { class: 'ms-sprech' }, h('p', { class: 'ms-kicker', text: kicker }), sprechInhalt);
  const tafel = h('div', { class: 'ms-tafel' }, figur, sprech);
  const leiste = h('div', { class: 'ms-leiste' });
  const seite = h('div', { class: 'ms-seite' }, tafel, leiste);
  const ansage = h('p', { class: 'ms-sr', role: 'status', 'aria-live': 'polite' });
  root.append(feld, kopf, seite, ansage);
  el.append(root);
  const r = { root, feld, kopf, kopfLinks, kopfRechts, seite, tafel, sprech, sprechInhalt, leiste, ansage, wirt: el };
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

export function zustand(r, name) {
  r.root.dataset.zustand = name;
}

export function ansagen(r, text) {
  r.ansage.textContent = '';
  window.setTimeout(() => { r.ansage.textContent = text; }, 40);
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

// ---------- Vorlesen (Gerätestimme im Browser; im Produkt Audiodateien) mit mitleuchtendem Wort ----------
let laufend = null;

export function stopVorlesen() {
  if (laufend) {
    laufend.ende();
    laufend = null;
  }
}

function woerterVorbereiten(container) {
  const woerter = [];
  let text = '';
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const knoten = [];
  while (walker.nextNode()) knoten.push(walker.currentNode);
  for (const k of knoten) {
    if (!k.nodeValue.trim() || k.parentElement.closest('.ms-wort, .ms-sr')) continue;
    const frag = document.createDocumentFragment();
    for (const stueck of k.nodeValue.split(/(\s+)/)) {
      if (!stueck) continue;
      if (/^\s+$/.test(stueck)) { frag.append(stueck); continue; }
      const span = h('span', { class: 'ms-wort', text: stueck });
      frag.append(span);
    }
    k.replaceWith(frag);
  }
  for (const span of container.querySelectorAll('.ms-wort')) {
    if (text && !text.endsWith(' ')) text += ' ';
    woerter.push({ start: text.length, span });
    text += span.textContent;
    if (/[.!?:]$/.test(span.textContent) && !span.nextSibling) text += ' ';
  }
  return { text, woerter };
}

/** Runder Vorlese-Knopf für einen Textbereich (Funktion, die das Element liefert). */
export function vorleseKnopf(holeZiel, label = 'Vorlesen') {
  const k = knopf('rund', '', { symbolName: 'laut', label, 'aria-pressed': 'false', klasse: 'ms-vorlesen' });
  const kannSprechen = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  if (!kannSprechen) {
    k.setAttribute('aria-disabled', 'true');
    k.title = 'Vorlesen ist auf diesem Gerät nicht verfügbar';
  }
  k.addEventListener('click', () => {
    if (!kannSprechen) return;
    const warAn = laufend && laufend.knopf === k;
    stopVorlesen();
    if (warAn) return;
    const ziel = holeZiel();
    if (!ziel) return;
    const { text, woerter } = woerterVorbereiten(ziel);
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    const e = einstellungen();
    u.rate = { langsam: 0.8, normal: 1, schnell: 1.2 }[e ? e.vorlesetempo : 'normal'] || 1;
    let aktiv = null;
    const markiere = (span) => { if (aktiv) aktiv.classList.remove('ms-wort--an'); aktiv = span; if (span) span.classList.add('ms-wort--an'); };
    u.onboundary = (e) => {
      if (e.name && e.name !== 'word') return;
      let treffer = null;
      for (const w of woerter) { if (w.start <= e.charIndex) treffer = w; else break; }
      markiere(treffer && treffer.span);
    };
    const ende = () => { markiere(null); k.setAttribute('aria-pressed', 'false'); k.replaceChildren(symbol('laut')); window.speechSynthesis.cancel(); };
    u.onend = () => { if (laufend && laufend.knopf === k) laufend = null; ende(); };
    u.onerror = u.onend;
    laufend = { knopf: k, ende };
    k.setAttribute('aria-pressed', 'true');
    k.replaceChildren(symbol('stopp'));
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  });
  return k;
}

// ---------- Belohnung: Aufkleber fliegt in die Sammlung, danach Meldung an die Station ----------
function sammlungsZiel() {
  const kandidaten = [...document.querySelectorAll('[data-sammlung-ziel], a[href$="sammlung.html"]')];
  return kandidaten.find((k) => {
    const b = k.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < window.innerHeight;
  });
}

export function belohnen(aufkleber) {
  return new Promise((fertig) => {
    const ziel = sammlungsZiel();
    const a = aufkleber.getBoundingClientRect();
    const flug = aufkleber.cloneNode(true);
    flug.classList.add('ms-flug');
    flug.setAttribute('aria-hidden', 'true');
    Object.assign(flug.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(flug);
    let dx = 0; let dy = -a.top - a.height; let skala = 0.3;
    if (ziel) {
      const b = ziel.getBoundingClientRect();
      dx = b.left + b.width / 2 - (a.left + a.width / 2);
      dy = b.top + b.height / 2 - (a.top + a.height / 2);
      skala = Math.max(0.18, Math.min(0.5, b.height / a.height));
    }
    const schritte = ruhig()
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 40}px) scale(${(1 + skala) / 2}) rotate(-8deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${skala}) rotate(-14deg)`, opacity: 0.2 }];
    const anim = flug.animate(schritte, { duration: ruhig() ? 200 : DAUER, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    anim.onfinish = () => {
      flug.remove();
      if (ziel && !ruhig()) ziel.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
      fertig();
    };
  });
}

/** Ende melden. Die Station hängt sich an "minispiel-fertig" (bubbles) und legt das Item in die Sammlung. */
export function melden(wirt, item) {
  wirt.dispatchEvent(new CustomEvent('minispiel-fertig', { bubbles: true, composed: true, detail: { item } }));
}

/** Gemeinsamer Zustand „geschafft“: Aufkleber, Name, Feld, zwei Sätze, Vorlesen, Noch mal spielen. */
/** `weiter` ({ text, href, hinweis }) kommt von der Station (spielwelt/station.js): nächste Station oder Abschluss des Orts
 * als Hauptaktion. */
export function geschafftKarte(item, aufkleberSvg, { nochmal, weiter }) {
  const bild = h('div', { class: 'ms-aufkleber', html: aufkleberSvg });
  const saetze = h('div', { class: 'ms-item-saetze' }, ...item.saetze.map((t) => h('p', { text: t })));
  const titel = h('h3', { class: 'ms-item-name', text: item.name });
  const text = h('div', { class: 'ms-item-text' },
    titel,
    h('p', { class: 'ms-item-tag', text: `Feld ${item.feld}` }),
    saetze);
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
  r.root.dataset.lage = W >= 700 && W / H > 1.05 ? 'quer' : 'hoch';
  return r.root.dataset.lage;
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
  const zuVoll = () => (lage === 'hoch' ? r.seite.scrollHeight > sichtH * 0.5 : r.seite.scrollHeight > r.seite.clientHeight + 1);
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
