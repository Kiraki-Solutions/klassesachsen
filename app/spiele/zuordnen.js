// klasseSachsen · Minispiel „Zuordnen gegen die Uhr“ als Lückensatz (Spielart Zuordnen; keine Quest wiederholt eine Spielart).
// Ablauf: Einstieg → Uhr starten → links stehen fünf Wörter, rechts fünf Sätze mit einer Lücke → Wort in die Lücke ziehen oder Wort und Satz
// antippen → passt: das Wort steht im Satz, daneben „Passt!“; passt nicht: das falsche Wort blitzt in der Lücke auf und der schiefe Satz
// steht auf der Tafel, ohne Strafe → alle Sätze fertig, mit der Zeit → Fundstück. Hilfe in Stufen: nach zwei Fehlern mit einem Wort
// bleiben zwei Sätze hell, nach drei leuchtet der richtige. Die Uhr ist nur Anzeige: niemand verliert, keine Rangliste, nichts wird
// gespeichert (Gruppe an einem Gerät); beim Wiederspielen in derselben Sitzung nennt die Tafel die vorige Zeit.
// „Noch mal lesen“ legt die Sätze des Einstiegs über das Brett; solange wartet die Uhr, langsames Lesen kostet nichts.
// Klasse 7–8 (Wahl der Lehrkraft) bekommt ein Wort zu viel: es passt in keinen Satz und gehört in die sechste Zeile „In keinen Satz passt“;
// die Auflösung sagt, warum (inhalte.js `uebrig`). Jede zweite Runde hat andere Sätze (inhalte.js `runde2`), danach wird gewürfelt.
// Bedienung: Ziehen, Antippen oder Tastatur (echte Knöpfe, aria-pressed). Inhalte: inhalte.js ZUORDNEN (Fakten mit Kürzel).
// Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, alarm, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, unterSchild, stopVorlesen, winken, stufeLesen, mischen, ton, still,
} from './gemeinsam.js';
import { ZUORDNEN } from './inhalte.js';
import { AUFKLEBER } from './bilder.js';
import { stilNeu, wuerfeln } from './suchbild.js';

const ITEMS = new URL('../bildbeitrag/items/', import.meta.url).href;
const APP = new URL('../', import.meta.url).href;
const ZIEHEN_AB = 8; // px, darunter ist es ein Tipp
const DOCH = 'Doch! Dieses Wort passt in einen Satz.';
const PROBE_MS = 900; // so lange steht das falsche Wort in der Lücke
const REST = 'In keinen Satz passt'; // Zeile für das Wort zu viel (Klasse 7–8)
const ANLEITUNG = ['Zieht das Wort in die Lücke.', 'Oder tippt erst das Wort an, dann den Satz.'];
const foto = (name) => `<img class="dl-foto" src="${ITEMS}${name}.webp" alt="" width="768" height="768" decoding="async">`;
/** Satz mit Lücke zerlegen: „…“ im Text ist die Lücke, ohne „…“ steht sie am Satzende. Den Schlusspunkt setzt das Spiel, wenn er fehlt. */
function zerlegen(satz) {
  const [vor, nach = ''] = satz.split('…').map((t) => t.trim());
  if (/^[.!?]?$/.test(nach)) return { vor, nach: '', punkt: nach || '.' };
  return { vor, nach: /[.!?]$/.test(nach) ? nach : `${nach}.`, punkt: '' };
}
const uhrText = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const sek = (n) => `${n} ${n === 1 ? 'Sekunde' : 'Sekunden'}`;
const uhrSatz = (s) => (s < 60 ? sek(s) : `${Math.floor(s / 60)} ${Math.floor(s / 60) === 1 ? 'Minute' : 'Minuten'} und ${sek(s % 60)}`);

/** Was zum Nachlesen über dem Brett steht: die Sätze des Einstiegs ohne Spielregel und Uhr (oder eine eigene Liste „merken“). */
const zumNachlesen = (d) => d.merken || d.einstieg
  .map((t) => t.split(/(?<=[.!?])\s+/).filter((satz) => !/\bUhr\b|merkt euch|Lücke|bleibt übrig/i.test(satz)).join(' ')).filter(Boolean);

export function start(el, daten = {}) {
  const basis = ZUORDNEN[daten.variante] || ZUORDNEN.porzellan;
  const roh = inhalt(basis, daten);
  const d = roh.runde2 && Number(daten.runde) % 2 === 1 ? mischen(roh, roh.runde2) : roh;
  const n = Array.isArray(d.paare) ? d.paare.length : 0;
  const ok = n >= 3 && n <= 5 && Array.isArray(d.reihe) && d.reihe.length === n && d.item && Array.isArray(d.item.saetze);
  if (!ok) return fehltZustand(el, d.titel || 'Zuordnen');
  stilNeu();
  return bauen(el, stufeLesen(daten) === '7-8' && d.uebrig ? mitUebrigem(d) : d, daten);
}

/** Klasse 7–8: ein Wort mehr als Sätze. Es ist das letzte Paar und gehört in die Zeile „In keinen Satz passt“. */
function mitUebrigem(d) {
  const rest = d.paare.length;
  return { ...d, rest, paare: [...d.paare, [d.uebrig.wort, REST]], reihe: [...d.reihe, rest], einstieg: [`${d.einstieg[0]} Ein Wort bleibt übrig.`, ...d.einstieg.slice(1)] };
}

/** Reihenfolge der Wörter und Sätze: in den ersten zwei Runden fest, danach gewürfelt, nie steht ein Satz neben seinem Wort.
 *  Das Wort zu viel steht mitten unter den anderen, seine Zeile immer unten. */
function reihenfolge(d, neu) {
  const folge = d.paare.map((_, i) => i).filter((i) => i !== d.rest);
  const unten = d.rest === undefined ? [] : [d.rest];
  const daneben = ({ woerter, saetze }) => saetze.some((i, platz) => i === woerter[platz]);
  const mitRest = (woerter, platz) => (unten.length ? [...woerter.slice(0, platz), d.rest, ...woerter.slice(platz)] : woerter);
  if (!neu) return [3, 2, 4, 1, 0].map((platz) => ({ woerter: mitRest(folge, platz), saetze: d.reihe })).find((x) => !daneben(x)) || { woerter: mitRest(folge, 0), saetze: d.reihe };
  const wurf = () => ({ woerter: mitRest(wuerfeln(folge), Math.floor(Math.random() * folge.length)), saetze: [...wuerfeln(folge), ...unten] });
  let x = wurf();
  while (daneben(x)) x = wurf();
  return x;
}

function bauen(el, d, rohdaten) {
  const runde = Number(rohdaten.runde) || 0;
  const vorher = Number(rohdaten.vorher) || 0; // Sekunden der letzten Runde in dieser Sitzung
  const r = rahmen(el, { art: 'zuordnen', titel: d.titel, kicker: d.kicker });
  const buehne = h('div', { class: 'zo-buehne' });
  // Ortsbild in App-Malweise hinter dem Brett; blick sagt, welcher Teil über dem Brett zu sehen bleibt
  const grund = d.bild ? h('img', { src: `${APP}${d.bild}`, alt: '', decoding: 'sync', fetchpriority: 'high' }) : null;
  if (grund) r.feld.append(h('div', { class: 'zo-grund', 'aria-hidden': 'true' }, grund));
  const uhr = h('p', { class: 'zo-uhr', role: 'timer', 'aria-label': 'Eure Zeit', 'aria-live': 'off' },
    h('span', { class: 'zo-uhr-sym', 'aria-hidden': 'true', html: '<svg class="ms-sym" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg>' }), h('span', { class: 'zo-uhr-zahl', text: '0:00' }));
  const links = h('div', { class: 'zo-spalte zo-spalte--woerter', role: 'group', 'aria-label': 'Wörter' });
  const rechts = h('div', { class: 'zo-spalte zo-spalte--saetze', role: 'group', 'aria-label': 'Sätze mit Lücke' });
  const brett = h('div', { class: 'zo-brett' }, links, rechts);
  // jede Lücke ist so breit wie das längste Wort: sie verrät nichts, und kein Satz bricht beim Füllen um
  brett.style.setProperty('--zo-luecke', String(Math.max(...d.paare.map(([w]) => w.length))));
  brett.style.setProperty('--zo-zeilen', String(d.paare.length));
  const nachlesen = knopf('neben', 'Noch mal lesen', { symbolName: 'buch', klasse: 'zo-nachlesen', 'aria-haspopup': 'dialog', on: { click: () => zettelAuf() } });
  const zettelText = h('ul', { class: 'zo-zettel-text' }, ...zumNachlesen(d).map((text) => h('li', { text })));
  const zettel = h('div', { class: 'zo-zettel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Noch mal lesen', tabindex: '-1', hidden: true },
    h('div', { class: 'zo-zettel-kopf' }, h('h3', { class: 'zo-zettel-titel', text: 'Noch mal lesen' }), vorleseKnopf(() => zettelText, 'Text vorlesen')),
    zettelText,
    h('div', { class: 'zo-zettel-fuss' }, h('p', { class: 'zo-zettel-uhr', text: 'Die Uhr wartet so lange.' }),
      knopf('haupt', 'Weiter spielen', { symbolName: 'pfeil', symbolRechts: true, klasse: 'zo-zettel-zu', on: { click: () => zettelZu() } })));
  const mehr = h('span', { class: 'zo-mehr', 'aria-hidden': 'true', hidden: true }, symbol('runter')); // nur wo das Brett rollen muss
  brett.addEventListener('scroll', () => mehrZeigen(), { passive: true });
  buehne.append(h('div', { class: 'zo-zeile' }, uhr, nachlesen), brett, mehr, zettel);
  r.feld.append(buehne);

  if (d.rest !== undefined) brett.dataset.rest = '';
  const folge = reihenfolge(d, runde > 1);
  const woerter = []; const saetze = []; const luecken = [];
  const teile = d.paare.map(([, satz]) => zerlegen(satz));
  // Wort j in der Lücke von Satz i: am Satzanfang groß, vor einem Satzzeichen ohne Leerzeichen
  const inLuecke = (i, j) => { const w = d.paare[j][0]; return teile[i].vor ? w : w.charAt(0).toUpperCase() + w.slice(1); };
  const danach = ({ nach }) => (nach && !/^[,;:]/.test(nach) ? ` ${nach}` : nach);
  const ganzerSatz = (i, j = i) => `${teile[i].vor} ${inLuecke(i, j)}${danach(teile[i])}${teile[i].punkt}`.trim();
  const lueckenSatz = (i) => (teile[i].nach ? `${teile[i].vor} Lücke${danach(teile[i])}`.trim() : `${teile[i].vor} …`);
  d.paare.forEach(([wort], i) => {
    woerter[i] = h('button', { type: 'button', class: 'zo-karte zo-karte--wort', 'aria-pressed': 'false', 'data-paar': String(i), disabled: true },
      h('span', { class: 'zo-text', text: wort }));
    luecken[i] = h('span', { class: 'zo-luecke', 'aria-hidden': 'true' });
    saetze[i] = h('button', { type: 'button', class: 'zo-karte zo-karte--satz', 'aria-pressed': 'false', 'data-paar': String(i), disabled: true, 'aria-label': i === d.rest ? `${REST} … Hier gehört das Wort zu viel hin.` : `${lueckenSatz(i)} Hier fehlt ein Wort.` },
      h('span', { class: 'zo-text' }, `${teile[i].vor} `, h('span', { class: 'zo-ende' }, luecken[i]), danach(teile[i])));
  });
  links.append(...folge.woerter.map((i) => woerter[i]));
  rechts.append(...folge.saetze.map((i) => saetze[i]));
  if (d.rest !== undefined) saetze[d.rest].classList.add('zo-karte--rest');
  const offen = (k) => !k.classList.contains('zo-karte--fertig');

  let gewaehlt = null; // { seite, i }
  let fertig = 0;
  let sekunden = 0;
  let takt = null;
  let probeUhr = 0;
  const fehler = d.paare.map(() => 0); // je Wort
  const pausiert = () => { const p = r.root.querySelector('.ms-pause'); return p && !p.hidden; };

  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));
  const haupt = knopf('haupt', d.startKnopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true });
  const knoepfe = h('div', { class: 'ms-knoepfe' }, haupt);
  r.leiste.append(knoepfe, h('p', { class: 'ms-quelle', text: d.quelle }));
  // alle Sätze des Einstiegs stehen auf jedem Gerät da: aus ihnen folgen die Antworten (Bewerter 3, 20.12.2026)
  sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einstieg });
  const uhrHinweis = d.einstieg.find((t) => /\bUhr\b/.test(t)) || 'Die Uhr zeigt nur, wie lange ihr braucht.';
  const anleitung = [...ANLEITUNG, uhrHinweis];

  const tafel = (frage, texte) => sprechtafel(r, { kicker: `${fertig} von ${d.paare.length} ${d.rest === undefined ? 'Sätzen fertig' : 'Wörtern'}`, frage, saetze: texte });

  function starten() {
    stopVorlesen();
    zustand(r, 'spielen');
    [...woerter, ...saetze].forEach((k) => { k.disabled = false; });
    woerter.forEach((k) => { k.style.cursor = 'grab'; });
    knoepfe.hidden = true;
    tafel(d.frage, anleitung);
    takt = window.setInterval(() => {
      if (pausiert() || document.hidden || !zettel.hidden) return;
      sekunden += 1;
      uhr.querySelector('.zo-uhr-zahl').textContent = uhrText(sekunden);
    }, 1000);
    ansagen(r, `Die Uhr läuft. ${uhrHinweis} ${d.rest ?? d.paare.length} Sätze, in jedem fehlt ein Wort.${d.rest === undefined ? '' : ' Ein Wort bleibt übrig.'} Wählt erst ein Wort, dann den passenden Satz.`);
    window.requestAnimationFrame(ordnen);
    links.firstElementChild.focus({ preventScroll: true });
  }

  // ---------- Noch mal lesen ----------
  let brettAb = 0; // der zweite Tipp eines Doppeltipps auf „Weiter spielen“ trifft kein Wort darunter
  function zettelAuf() {
    if (r.root.dataset.zustand !== 'spielen') return;
    stopVorlesen();
    zettel.hidden = false;
    brett.inert = true;
    nachlesen.inert = true;
    zettelLegen();
    zettel.focus({ preventScroll: true });
    ansagen(r, 'Die Uhr wartet, solange ihr lest.');
  }
  function zettelZu() {
    stopVorlesen();
    zettel.hidden = true;
    zettelLegen();
    brett.inert = false;
    nachlesen.inert = false;
    brettAb = performance.now() + 600;
    nachlesen.focus({ preventScroll: true });
    ansagen(r, 'Die Uhr läuft weiter.');
  }
  zettel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); zettelZu(); } });
  // Handprüfung 21.12.2026 B9 (2.4.3): solange der Zettel offen ist, bleibt Tab in ihm, und Escape schließt ihn auch, wenn der Fokus außerhalb steht
  document.addEventListener('keydown', (e) => {
    if (zettel.hidden || !zettel.isConnected) return;
    if (e.key === 'Escape' && !zettel.contains(document.activeElement)) { e.preventDefault(); zettelZu(); return; }
    if (e.key !== 'Tab') return;
    const ziele = [...zettel.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')].filter((k) => !k.disabled && !k.closest('[hidden]'));
    if (!ziele.length) return;
    const i = ziele.indexOf(document.activeElement);
    const naechstes = e.shiftKey ? (i <= 0 ? ziele[ziele.length - 1] : null) : (i < 0 || i === ziele.length - 1 ? ziele[0] : null);
    if (naechstes) { e.preventDefault(); naechstes.focus(); }
  });
  /** Der Zettel deckt das Brett genau zu; braucht der Text mehr Höhe, wächst er nach oben, auf sehr kleinen Geräten auch über die Tafel. */
  function zettelLegen() {
    r.root.classList.remove('zo-liest');
    if (zettel.hidden) return;
    const legen = (unten) => Object.assign(zettel.style, { left: `${brett.offsetLeft}px`, width: `${brett.offsetWidth}px`, bottom: `${buehne.clientHeight - unten}px`, minHeight: `${brett.offsetHeight}px`, maxHeight: `${unten}px` });
    legen(brett.offsetTop + brett.offsetHeight);
    if (zettel.scrollHeight <= zettel.clientHeight + 1) return;
    r.root.classList.add('zo-liest');
    const ganzUnten = r.root.clientHeight - buehne.offsetTop - 10;
    legen(ganzUnten);
    zettel.style.minHeight = `${ganzUnten - brett.offsetTop}px`;
  }

  /** Passt das Brett auf einem sehr kleinen Gerät nicht ganz hin, zeigt unten ein Pfeil auf hellem Verlauf, dass es weitergeht. */
  function mehrZeigen() {
    mehr.hidden = brett.scrollTop + brett.clientHeight >= brett.scrollHeight - 6;
    if (mehr.hidden) return;
    const unten = brett.offsetTop + brett.offsetHeight;
    Object.assign(mehr.style, { left: `${brett.offsetLeft + brett.clientLeft}px`, width: `${brett.clientWidth}px`, bottom: `${buehne.clientHeight - unten + brett.clientTop}px` });
  }

  /** Platz auf der Tafel für die längste Antwort: so bleibt das Brett beim Antippen stehen. */
  let platzFuer = '';
  function platzHalten(W, H) {
    if (r.root.dataset.zustand !== 'spielen' || platzFuer === `${W}x${H}`) return;
    platzFuer = `${W}x${H}`;
    freieFlaeche(r, 10); // erst die Enge dieses Zustands setzen, sonst wird mit der Schriftgröße vom Start gemessen
    const jetzt = [...r.sprechInhalt.childNodes];
    const laengster = (texte) => texte.reduce((a, b) => (b.length > a.length ? b : a));
    const schief = laengster(d.paare.flatMap((_, i) => d.paare.map((__, j) => ganzerSatz(i, j))));
    r.sprechInhalt.style.minHeight = '';
    brett.style.minHeight = '';
    const restSatz = d.rest === undefined ? '' : laengster(d.paare.map((_, j) => ganzerSatz(d.rest, j)));
    const hoehen = [[d.frage, anleitung], ['Das passt nicht.', [`„${schief}“`, 'Nur noch zwei Sätze kommen infrage.']],
      ...(d.rest === undefined ? [] : [['Das passt nicht.', [`„${restSatz}“`, DOCH]], ['Stimmt!', [d.uebrig.warum, 'Noch 5.']]])].map(([frage, texte]) => {
      r.sprechInhalt.replaceChildren(h('h2', { class: 'ms-frage', text: frage }), ...texte.map((t) => h('p', { class: 'ms-satz', text: t })));
      return r.sprechInhalt.offsetHeight;
    });
    r.sprechInhalt.replaceChildren(...jetzt);
    r.sprechInhalt.style.minHeight = `${Math.max(...hoehen)}px`;
  }

  // ---------- Wählen ----------
  function probeWeg() {
    window.clearTimeout(probeUhr);
    luecken.forEach((l, i) => { if (offen(saetze[i])) { l.textContent = ''; l.classList.remove('zo-luecke--falsch'); } });
  }

  /** Hilfe in Stufen zum gewählten Wort: zwei Sätze bleiben hell, dann leuchtet der richtige. */
  function hilfe(i) {
    const stufe = i === null ? 0 : fehler[i];
    const andere = stufe >= 2 ? folge.saetze.find((j) => j !== i && offen(saetze[j])) : undefined;
    saetze.forEach((k, j) => {
      k.classList.toggle('zo-karte--blass', stufe >= 2 && offen(k) && j !== i && j !== andere);
      k.classList.toggle('zo-karte--leuchtet', stufe >= 3 && j === i);
    });
  }

  function abwaehlen() {
    [...woerter, ...saetze].forEach((k) => k.setAttribute('aria-pressed', 'false'));
    delete brett.dataset.gewaehlt;
    gewaehlt = null;
    hilfe(null);
  }

  function waehlen(k, seite, mitTaste) {
    if (!offen(k) || r.root.dataset.zustand !== 'spielen' || performance.now() < brettAb) return;
    const i = Number(k.dataset.paar);
    if (gewaehlt && gewaehlt.seite !== seite) {
      const [wort, satz] = seite === 'satz' ? [gewaehlt.i, i] : [i, gewaehlt.i];
      einsetzen(wort, satz, mitTaste);
      return;
    }
    // nach einem Fehlversuch ist das Wort noch gewählt: noch einmal antippen lässt es gewählt, sonst hebt es die Wahl auf
    const nochmal = gewaehlt && gewaehlt.i === i && !gewaehlt.bleibt;
    abwaehlen();
    probeWeg();
    if (nochmal) return;
    ton('ziehen');
    gewaehlt = { seite, i };
    k.setAttribute('aria-pressed', 'true');
    brett.dataset.gewaehlt = seite;
    if (seite === 'wort') hilfe(i);
    ansagen(r, seite === 'wort' ? `${d.paare[i][0]} gewählt. Jetzt den passenden Satz.` : 'Satz gewählt. Jetzt das passende Wort.');
    if (mitTaste) { const ziel = (seite === 'wort' ? folge.saetze.map((j) => saetze[j]) : folge.woerter.map((j) => woerter[j])).find(offen); if (ziel) ziel.focus({ preventScroll: true }); }
  }

  /** Wort in die Lücke setzen: passt oder passt nicht, die Antwort steht immer an der Lücke selbst und auf der Tafel. */
  function einsetzen(wort, satz, mitTaste) {
    if (wort !== satz) {
      // Fehlversuch: Meldung zuerst und sofort, vor dem Aufblitzen und vor jeder Änderung an Knöpfen (V1, 21.12.2026)
      ton('falsch');
      fehler[wort] += 1;
      const tipp = fehler[wort] >= 3 ? 'Der richtige Satz leuchtet jetzt.' : fehler[wort] === 2 ? 'Nur noch zwei Sätze kommen infrage.' : satz === d.rest ? DOCH : 'Probiert einen anderen Satz.';
      const schief = `„${ganzerSatz(satz, wort).replace(/[„“]/g, '')}“`;
      alarm(r, `${schief} Das passt nicht. ${tipp}`);
      abwaehlen();
      probeWeg();
      luecken[satz].textContent = inLuecke(satz, wort);
      luecken[satz].classList.add('zo-luecke--falsch');
      winken(saetze[satz]);
      probeUhr = window.setTimeout(probeWeg, PROBE_MS);
      tafel('Das passt nicht.', [schief, tipp]);
    } else {
      abwaehlen();
      probeWeg();
      passt(wort, mitTaste);
      return;
    }
    // das Wort bleibt gewählt: gleich der nächste Versuch
    gewaehlt = { seite: 'wort', i: wort, bleibt: true };
    woerter[wort].setAttribute('aria-pressed', 'true');
    brett.dataset.gewaehlt = 'wort';
    hilfe(wort);
  }

  /** Das Wort springt von der Karte oder vom Finger in seine Lücke; die Lücke füllt sich, wenn es ankommt (.zo-luecke--landet). */
  let flugVon = null; // Lage der gezogenen Karte beim Loslassen
  function wortFliegt(i, von) {
    const flug = h('span', { class: 'zo-flug', 'aria-hidden': 'true', text: d.paare[i][0], style: `left:${von.left}px;top:${von.top}px;width:${von.width}px;height:${von.height}px` });
    document.body.append(flug);
    luecken[i].classList.add('zo-luecke--landet');
    requestAnimationFrame(() => { // erst jetzt steht der gefüllte Satz an seinem Platz
      const z = luecken[i].getBoundingClientRect();
      const weg = z.width ? `translate(${z.left + z.width / 2 - von.left - von.width / 2}px, ${z.top + z.height / 2 - von.top - von.height / 2}px)` : 'none';
      flug.animate([{ transform: 'none' }, { transform: `${weg} translateY(-26px) scale(1.12) rotate(-3deg)`, offset: 0.65, easing: 'ease-in' }, { transform: `${weg} scale(.8)` }],
        { duration: DAUER * 1.3, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }).onfinish = () => { flug.remove(); luecken[i].classList.replace('zo-luecke--landet', 'zo-luecke--da'); };
    });
  }

  function passt(i, mitTaste) {
    ton('richtig');
    if (!still()) wortFliegt(i, flugVon || woerter[i].getBoundingClientRect());
    fertig += 1;
    luecken[i].textContent = inLuecke(i, i);
    luecken[i].after(teile[i].punkt);
    saetze[i].append(h('span', { class: 'zo-haken', 'aria-hidden': 'true' }, symbol('haken')));
    for (const k of [woerter[i], saetze[i]]) {
      k.classList.add('zo-karte--fertig');
      k.setAttribute('aria-disabled', 'true');
      k.tabIndex = -1;
    }
    woerter[i].setAttribute('aria-label', `${d.paare[i][0]}, eingesetzt`);
    woerter[i].style.cursor = '';
    saetze[i].setAttribute('aria-label', `${ganzerSatz(i)} Fertig.`);
    if (fertig === d.paare.length) { endeZeigen(); return; }
    const [lob, satz] = i === d.rest ? ['Stimmt!', d.uebrig.warum] : ['Passt!', ganzerSatz(i)];
    tafel(lob, [satz, `Noch ${d.paare.length - fertig}.`]);
    ansagen(r, `${lob} ${satz} Noch ${d.paare.length - fertig}.`);
    const naechstes = folge.woerter.map((j) => woerter[j]).find(offen);
    if (naechstes && (mitTaste || woerter[i].contains(document.activeElement) || saetze[i].contains(document.activeElement))) requestAnimationFrame(() => naechstes.focus({ preventScroll: true })); // NVDA: Fokus erst nach dem Namenswechsel (21.12.2026)
  }

  // ---------- Ziehen (Maus, Finger, Stift); Antippen und Tastatur gehen genauso ----------
  let zug = null; // { i, x, y, an, ziel }
  let gezogenUm = -1000;
  const zielUnter = (x, y) => { const e = document.elementFromPoint(x, y); const k = e && e.closest && e.closest('.zo-karte--satz'); return k && brett.contains(k) && offen(k) ? k : null; };
  function zugEnde(e, ablegen) {
    if (!zug) return;
    if (zug.weg) { zug = null; gezogenUm = e.timeStamp; return; } // mit Escape abgebrochen: Loslassen setzt nichts ein (2.5.2)
    const { i, an, ziel } = zug;
    zug = null;
    const k = woerter[i];
    const los = k.style.transform; const lage = an ? k.getBoundingClientRect() : null;
    k.classList.remove('zo-karte--zieht');
    k.style.cursor = 'grab';
    brett.classList.remove('zo-brett--zieht');
    k.style.transform = '';
    if (ziel) ziel.classList.remove('zo-karte--ziel');
    if (!an && !ablegen) return;
    gezogenUm = e.timeStamp;
    // Antippen zählt schon beim Loslassen: direkt nach einem Zug schickt der Browser für den nächsten Tipp keinen Klick
    if (!an) { waehlen(k, 'wort', false); return; }
    flugVon = lage;
    if (ablegen && ziel) einsetzen(i, Number(ziel.dataset.paar), false); else ton('ablegen');
    flugVon = null;
    if (offen(k) && !still()) k.animate([{ transform: los }, { transform: 'none' }], { duration: Math.min(DAUER, 240), easing: 'ease-out' }); // zurück auf den Platz
  }
  // Escape während des Ziehens: Karte springt zurück, Loslassen setzt nichts ein (2.5.2 Zeigerabbruch)
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !zug || !zug.an || zug.weg || !r.root.isConnected) return;
    const k = woerter[zug.i];
    zug.weg = true;
    k.classList.remove('zo-karte--zieht'); k.style.cursor = 'grab'; k.style.transform = '';
    brett.classList.remove('zo-brett--zieht');
    if (zug.ziel) zug.ziel.classList.remove('zo-karte--ziel');
    e.preventDefault(); e.stopPropagation();
  }, true);
  woerter.forEach((k, i) => {
    k.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || zug || !offen(k) || r.root.dataset.zustand !== 'spielen') return;
      zug = { i, x: e.clientX, y: e.clientY, an: false, ziel: null };
      k.setPointerCapture(e.pointerId); // sofort: ein schneller Zug verlässt die flache Karte schon mit der ersten Bewegung
    });
    k.addEventListener('pointermove', (e) => {
      if (!zug || zug.i !== i || zug.weg) return;
      const dx = e.clientX - zug.x; const dy = e.clientY - zug.y;
      if (!zug.an) {
        if (Math.hypot(dx, dy) < ZIEHEN_AB) return;
        zug.an = true;
        ton('ziehen');
        abwaehlen();
        probeWeg();
        hilfe(i);
        k.classList.add('zo-karte--zieht');
        k.style.cursor = 'grabbing';
        brett.classList.add('zo-brett--zieht');
      }
      k.style.transform = `translate(${dx}px, ${dy}px)`;
      const ziel = zielUnter(e.clientX, e.clientY);
      if (ziel !== zug.ziel) {
        if (zug.ziel) zug.ziel.classList.remove('zo-karte--ziel');
        if (ziel) ziel.classList.add('zo-karte--ziel');
        zug.ziel = ziel;
      }
    });
    k.addEventListener('pointerup', (e) => zugEnde(e, true));
    k.addEventListener('pointercancel', (e) => zugEnde(e, false));
    // der Klick nach dem Loslassen ist schon beantwortet; Tastatur und Vorleseprogramm schicken nur den Klick
    k.addEventListener('click', (e) => { if (e.detail === 0 || e.timeStamp - gezogenUm > 120) waehlen(k, 'wort', e.detail === 0); });
  });
  saetze.forEach((k) => k.addEventListener('click', (e) => waehlen(k, 'satz', e.detail === 0)));

  // ---------- Ende ----------
  function endeZeigen() {
    window.clearInterval(takt);
    takt = null;
    r.sprechInhalt.style.minHeight = '';
    brett.style.minHeight = '';
    zustand(r, 'aufloesung');
    const zeit = vorher ? `Diesmal habt ihr ${uhrSatz(sekunden)} gebraucht, davor ${uhrSatz(vorher)}.` : `Ihr habt ${uhrSatz(sekunden)} gebraucht.`;
    // Lernsatz zuerst, dann warum das übrige Wort nicht dazugehört; auf kleinen Bildschirmen treten die Zeit und der zweite Lernsatz zurück
    const lernen = d.rest === undefined ? d.ende : [d.ende[0], d.uebrig.warum, ...d.ende.slice(1)];
    sprechtafel(r, { kicker: d.titel, frage: d.endeTitel, saetze: [...lernen, zeit], kern: d.rest === undefined ? d.ende.map((_, i) => i) : [0, 1] });
    // der Zeitsatz wechselt jedes Spiel und hat keine Aufnahme: nicht vorlesen (angesagt wird er unten trotzdem)
    r.sprechInhalt.lastElementChild.setAttribute('data-nicht-vorlesen', '');
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    knoepfe.hidden = false;
    ansagen(r, `${d.endeTitel} ${lernen.join(' ')} ${zeit}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus({ preventScroll: true });
  }

  async function einsammeln() {
    zustand(r, 'geschafft');
    haupt.onclick = null;
    const nochmal = () => start(r.wirt, { ...rohdaten, runde: runde + 1, vorher: sekunden });
    const { karte: k, bild, wieder, weiter } = geschafftKarte(d.item, d.item.foto ? foto(d.item.foto) : AUFKLEBER.karte, { nochmal, weiter: rohdaten.weiter });
    if (!runde && d.anreiz) k.append(h('p', { class: 'dl-wort dl-anders sb-anreiz' }, symbol('nochmal'), h('span', { text: d.anreiz })));
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    melden(r.wirt, { ...d.item, spiel: 'zuordnen', sekunden });
    await belohnen(bild);
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  haupt.onclick = () => { if (r.root.dataset.zustand === 'leer') starten(); };

  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    platzHalten(r.root.clientWidth, window.innerHeight);
    const frei = freieFlaeche(r, 10);
    // beim Spielen steht „Noch mal lesen“ auf schmalen Geräten unter dem Stationsschild, sonst passt die Zeile daneben
    const { oben, unten, links: l, rechts: re, W, H } = r.root.dataset.zustand === 'spielen' && r.root.clientWidth >= 350 ? frei : unterSchild(r, frei);
    Object.assign(buehne.style, { left: `${l}px`, top: `${oben}px`, width: `${Math.max(0, re - l)}px`, height: `${Math.max(0, unten - oben)}px` });
    // gefüllte Sätze sind kürzer als offene: das Brett behält die Höhe vom Start, keine Karte rutscht unter dem Finger weg
    if (r.root.dataset.zustand === 'spielen' && !brett.style.minHeight) brett.style.minHeight = `${brett.offsetHeight}px`;
    zettelLegen();
    mehrZeigen();
    if (grund) grundLegen(oben, (l + re) / 2, W, H);
  }

  /** Ortsbild: deckt die ganze Fläche, das Wahrzeichen (blick: Oberkante und linker, rechter Rand in Prozent) beginnt gleich unter der
   *  Stationszeile und steht damit über dem Brett. Die Lage hängt nicht an der Aufgabenkarte: beim Start der Uhr springt nichts. */
  function grundLegen(oben, mitte, W, H) {
    const [b, hoehe] = [grund.naturalWidth, grund.naturalHeight];
    if (!b) return;
    const { oben: o = 0, links: l = 38, rechts: re = 62 } = d.blick || {};
    const deckt = Math.max(W / b, H / hoehe);
    const mass = Math.max(deckt, Math.min((H - oben) / (1 - o / 100) / hoehe, W / (((re - l) / 100) * b)));
    const top = Math.min(0, Math.max(H - hoehe * mass, oben - (o / 100) * hoehe * mass));
    const left = Math.min(0, Math.max(W - b * mass, mitte - ((l + re) / 200) * b * mass));
    Object.assign(grund.style, { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${b * mass}px`, height: `${hoehe * mass}px`, maxWidth: 'none' });
  }
  if (grund) grund.addEventListener('load', () => ordnen());
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);
  window.requestAnimationFrame(ordnen);
  if (ruhig()) r.root.classList.add('ms--ruhig');
  r.root.style.setProperty('--ms-dauer', `${DAUER}ms`);
  return { neu: () => start(r.wirt, rohdaten), ende: () => { beobachter.disconnect(); window.clearInterval(takt); window.clearTimeout(probeUhr); } };
}
