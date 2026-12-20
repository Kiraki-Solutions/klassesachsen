// klasseSachsen · Minispiel „Zuordnen gegen die Uhr“ als Lückensatz (Spielart Zuordnen; keine Quest wiederholt eine Spielart).
// Ablauf: Einstieg → Uhr starten → links stehen fünf Wörter, rechts fünf Sätze mit einer Lücke → Wort in die Lücke ziehen oder Wort und Satz
// antippen → passt: das Wort steht im Satz, daneben „Passt!“; passt nicht: das falsche Wort blitzt in der Lücke auf und der schiefe Satz
// steht auf der Tafel, ohne Strafe → alle Sätze fertig, mit der Zeit → Fundstück. Hilfe in Stufen: nach zwei Fehlern mit einem Wort
// bleiben zwei Sätze hell, nach drei leuchtet der richtige. Die Uhr ist nur Anzeige: niemand verliert, keine Rangliste, nichts wird
// gespeichert (Gruppe an einem Gerät); beim Wiederspielen in derselben Sitzung nennt die Tafel die vorige Zeit.
// Bedienung: Ziehen, Antippen oder Tastatur (echte Knöpfe, aria-pressed). Inhalte: inhalte.js ZUORDNEN (Fakten mit Kürzel).
// Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, stopVorlesen, winken,
} from './gemeinsam.js';
import { ZUORDNEN } from './inhalte.js';
import { AUFKLEBER } from './bilder.js';
import { stilNeu, wuerfeln } from './suchbild.js';

const ITEMS = new URL('../bildbeitrag/items/', import.meta.url).href;
const APP = new URL('../', import.meta.url).href;
const ZIEHEN_AB = 8; // px, darunter ist es ein Tipp
const PROBE_MS = 900; // so lange steht das falsche Wort in der Lücke
const ANLEITUNG = ['Zieht das Wort in die Lücke.', 'Oder tippt erst das Wort an, dann den Satz.'];
const foto = (name) => `<img class="dl-foto" src="${ITEMS}${name}.webp" alt="" width="768" height="768" decoding="async">`;
const uhrText = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const sek = (n) => `${n} ${n === 1 ? 'Sekunde' : 'Sekunden'}`;
const uhrSatz = (s) => (s < 60 ? sek(s) : `${Math.floor(s / 60)} ${Math.floor(s / 60) === 1 ? 'Minute' : 'Minuten'} und ${sek(s % 60)}`);

export function start(el, daten = {}) {
  const basis = ZUORDNEN[daten.variante] || ZUORDNEN.porzellan;
  const d = inhalt(basis, daten);
  const n = Array.isArray(d.paare) ? d.paare.length : 0;
  const ok = n >= 3 && n <= 5 && Array.isArray(d.reihe) && d.reihe.length === n && d.item && Array.isArray(d.item.saetze);
  if (!ok) return fehltZustand(el, d.titel || 'Zuordnen');
  stilNeu();
  return bauen(el, d, daten);
}

/** Reihenfolge der Wörter und Sätze: beim ersten Mal fest, danach gewürfelt, nie steht ein Satz neben seinem Wort. */
function reihenfolge(d, neu) {
  const folge = d.paare.map((_, i) => i);
  if (!neu) return { woerter: folge, saetze: d.reihe };
  const woerter = wuerfeln(folge);
  let saetze = wuerfeln(folge);
  while (saetze.some((i, platz) => i === woerter[platz])) saetze = wuerfeln(folge);
  return { woerter, saetze };
}

function bauen(el, d, rohdaten) {
  const vorher = Number(rohdaten.vorher) || 0; // Sekunden der letzten Runde in dieser Sitzung
  const r = rahmen(el, { art: 'zuordnen', titel: d.titel, kicker: d.kicker });
  const buehne = h('div', { class: 'zo-buehne' });
  // Ortsbild in App-Malweise hinter dem Brett; ausschnitt legt den Teil ins Bild, der den Ort der Station zeigt
  const grund = d.bild ? h('img', { src: `${APP}${d.bild}`, alt: '', decoding: 'async' }) : null;
  if (grund) r.feld.append(h('div', { class: 'zo-grund', 'aria-hidden': 'true' }, grund));
  const uhr = h('p', { class: 'zo-uhr', role: 'timer', 'aria-label': 'Eure Zeit', 'aria-live': 'off' },
    h('span', { class: 'zo-uhr-sym', 'aria-hidden': 'true', html: '<svg class="ms-sym" viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg>' }), h('span', { class: 'zo-uhr-zahl', text: '0:00' }));
  const links = h('div', { class: 'zo-spalte zo-spalte--woerter', role: 'group', 'aria-label': 'Wörter' });
  const rechts = h('div', { class: 'zo-spalte zo-spalte--saetze', role: 'group', 'aria-label': 'Sätze mit Lücke' });
  const brett = h('div', { class: 'zo-brett' }, links, rechts);
  // jede Lücke ist so breit wie das längste Wort: sie verrät nichts, und kein Satz bricht beim Füllen um
  brett.style.setProperty('--zo-luecke', String(Math.max(...d.paare.map(([w]) => w.length))));
  buehne.append(uhr, brett);
  r.feld.append(buehne);

  const folge = reihenfolge(d, rohdaten.gemischt);
  const woerter = []; const saetze = []; const luecken = [];
  d.paare.forEach(([wort, satz], i) => {
    woerter[i] = h('button', { type: 'button', class: 'zo-karte zo-karte--wort', 'aria-pressed': 'false', 'data-paar': String(i), disabled: true },
      h('span', { class: 'zo-text', text: wort }));
    luecken[i] = h('span', { class: 'zo-luecke', 'aria-hidden': 'true' });
    saetze[i] = h('button', { type: 'button', class: 'zo-karte zo-karte--satz', 'aria-pressed': 'false', 'data-paar': String(i), disabled: true, 'aria-label': `${satz} … Hier fehlt ein Wort.` },
      h('span', { class: 'zo-text' }, `${satz} `, h('span', { class: 'zo-ende' }, luecken[i])));
  });
  links.append(...folge.woerter.map((i) => woerter[i]));
  rechts.append(...folge.saetze.map((i) => saetze[i]));
  const offen = (k) => !k.classList.contains('zo-karte--fertig');
  const ganzerSatz = (i, j = i) => `${d.paare[i][1]} ${d.paare[j][0]}.`;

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
  sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einstieg, kern: [d.einstieg.length - 2] });

  const tafel = (frage, texte) => sprechtafel(r, { kicker: `${fertig} von ${d.paare.length} Sätzen fertig`, frage, saetze: texte });

  function starten() {
    stopVorlesen();
    zustand(r, 'spielen');
    [...woerter, ...saetze].forEach((k) => { k.disabled = false; });
    knoepfe.hidden = true;
    tafel(d.frage, ANLEITUNG);
    takt = window.setInterval(() => {
      if (pausiert() || document.hidden) return;
      sekunden += 1;
      uhr.querySelector('.zo-uhr-zahl').textContent = uhrText(sekunden);
    }, 1000);
    ansagen(r, `Die Uhr läuft. ${d.paare.length} Sätze, in jedem fehlt ein Wort. Wählt erst ein Wort, dann den passenden Satz.`);
    window.requestAnimationFrame(ordnen);
    links.firstElementChild.focus({ preventScroll: true });
  }

  /** Platz auf der Tafel für die längste Antwort: so bleibt das Brett beim Antippen stehen. */
  let platzFuer = '';
  function platzHalten(W, H) {
    if (r.root.dataset.zustand !== 'spielen' || platzFuer === `${W}x${H}`) return;
    platzFuer = `${W}x${H}`;
    const jetzt = [...r.sprechInhalt.childNodes];
    const laengster = (texte) => texte.reduce((a, b) => (b.length > a.length ? b : a));
    const wort = laengster(d.paare.map(([w]) => w)); const satz = laengster(d.paare.map(([, t]) => t));
    r.sprechInhalt.style.minHeight = '';
    brett.style.minHeight = '';
    const hoehen = [[d.frage, ANLEITUNG], ['Das passt nicht.', [`„${satz} ${wort}.“`, 'Nur noch zwei Sätze kommen infrage.']]].map(([frage, texte]) => {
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
    if (!offen(k) || r.root.dataset.zustand !== 'spielen') return;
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
    gewaehlt = { seite, i };
    k.setAttribute('aria-pressed', 'true');
    brett.dataset.gewaehlt = seite;
    if (seite === 'wort') hilfe(i);
    ansagen(r, seite === 'wort' ? `${d.paare[i][0]} gewählt. Jetzt den passenden Satz.` : 'Satz gewählt. Jetzt das passende Wort.');
    if (mitTaste) { const ziel = (seite === 'wort' ? folge.saetze.map((j) => saetze[j]) : folge.woerter.map((j) => woerter[j])).find(offen); if (ziel) ziel.focus({ preventScroll: true }); }
  }

  /** Wort in die Lücke setzen: passt oder passt nicht, die Antwort steht immer an der Lücke selbst und auf der Tafel. */
  function einsetzen(wort, satz, mitTaste) {
    abwaehlen();
    probeWeg();
    if (wort === satz) { passt(wort, mitTaste); return; }
    fehler[wort] += 1;
    luecken[satz].textContent = d.paare[wort][0];
    luecken[satz].classList.add('zo-luecke--falsch');
    winken(saetze[satz]);
    probeUhr = window.setTimeout(probeWeg, PROBE_MS);
    const tipp = fehler[wort] >= 3 ? 'Der richtige Satz leuchtet jetzt.' : fehler[wort] === 2 ? 'Nur noch zwei Sätze kommen infrage.' : 'Probiert einen anderen Satz.';
    const schief = `„${ganzerSatz(satz, wort).replace(/[„“]/g, '')}“`;
    tafel('Das passt nicht.', [schief, tipp]);
    ansagen(r, `${schief} Das passt nicht. ${tipp}`);
    // das Wort bleibt gewählt: gleich der nächste Versuch
    gewaehlt = { seite: 'wort', i: wort, bleibt: true };
    woerter[wort].setAttribute('aria-pressed', 'true');
    brett.dataset.gewaehlt = 'wort';
    hilfe(wort);
  }

  function passt(i, mitTaste) {
    fertig += 1;
    luecken[i].textContent = d.paare[i][0];
    luecken[i].after('.');
    saetze[i].append(h('span', { class: 'zo-haken', 'aria-hidden': 'true' }, symbol('haken')));
    for (const k of [woerter[i], saetze[i]]) {
      k.classList.add('zo-karte--fertig');
      k.setAttribute('aria-disabled', 'true');
      k.tabIndex = -1;
    }
    woerter[i].setAttribute('aria-label', `${d.paare[i][0]}, eingesetzt`);
    saetze[i].setAttribute('aria-label', `${ganzerSatz(i)} Fertig.`);
    if (fertig === d.paare.length) { endeZeigen(); return; }
    tafel('Passt!', [ganzerSatz(i), `Noch ${d.paare.length - fertig}.`]);
    ansagen(r, `Passt! ${ganzerSatz(i)} Noch ${d.paare.length - fertig}.`);
    const naechstes = folge.woerter.map((j) => woerter[j]).find(offen);
    if (naechstes && (mitTaste || woerter[i].contains(document.activeElement) || saetze[i].contains(document.activeElement))) naechstes.focus({ preventScroll: true });
  }

  // ---------- Ziehen (Maus, Finger, Stift); Antippen und Tastatur gehen genauso ----------
  let zug = null; // { i, x, y, an, ziel }
  let gezogenUm = -1000;
  const zielUnter = (x, y) => { const e = document.elementFromPoint(x, y); const k = e && e.closest && e.closest('.zo-karte--satz'); return k && brett.contains(k) && offen(k) ? k : null; };
  function zugEnde(e, ablegen) {
    if (!zug) return;
    const { i, an, ziel } = zug;
    zug = null;
    const k = woerter[i];
    k.classList.remove('zo-karte--zieht');
    brett.classList.remove('zo-brett--zieht');
    k.style.transform = '';
    if (ziel) ziel.classList.remove('zo-karte--ziel');
    if (!an && !ablegen) return;
    gezogenUm = e.timeStamp;
    // Antippen zählt schon beim Loslassen: direkt nach einem Zug schickt der Browser für den nächsten Tipp keinen Klick
    if (!an) { waehlen(k, 'wort', false); return; }
    if (ablegen && ziel) einsetzen(i, Number(ziel.dataset.paar), false);
  }
  woerter.forEach((k, i) => {
    k.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || zug || !offen(k) || r.root.dataset.zustand !== 'spielen') return;
      zug = { i, x: e.clientX, y: e.clientY, an: false, ziel: null };
    });
    k.addEventListener('pointermove', (e) => {
      if (!zug || zug.i !== i) return;
      const dx = e.clientX - zug.x; const dy = e.clientY - zug.y;
      if (!zug.an) {
        if (Math.hypot(dx, dy) < ZIEHEN_AB) return;
        zug.an = true;
        k.setPointerCapture(e.pointerId);
        abwaehlen();
        probeWeg();
        hilfe(i);
        k.classList.add('zo-karte--zieht');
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
    sprechtafel(r, { kicker: d.titel, frage: d.endeTitel, saetze: [zeit, ...d.ende], kern: [0] });
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    knoepfe.hidden = false;
    ansagen(r, `${d.endeTitel} ${zeit} ${d.ende.join(' ')}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus({ preventScroll: true });
  }

  async function einsammeln() {
    zustand(r, 'geschafft');
    haupt.onclick = null;
    const nochmal = () => start(r.wirt, { ...rohdaten, gemischt: true, vorher: sekunden });
    const { karte: k, bild, wieder, weiter } = geschafftKarte(d.item, d.item.foto ? foto(d.item.foto) : AUFKLEBER.karte, { nochmal, weiter: rohdaten.weiter });
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    await belohnen(bild);
    melden(r.wirt, { ...d.item, spiel: 'zuordnen', sekunden });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  haupt.onclick = () => { if (r.root.dataset.zustand === 'leer') starten(); };

  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    platzHalten(r.root.clientWidth, window.innerHeight);
    const { oben, unten, links: l, rechts: re, W, H } = freieFlaeche(r, 10);
    Object.assign(buehne.style, { left: `${l}px`, top: `${oben}px`, width: `${Math.max(0, re - l)}px`, height: `${Math.max(0, unten - oben)}px` });
    // gefüllte Sätze sind kürzer als offene: das Brett behält die Höhe vom Start, keine Karte rutscht unter dem Finger weg
    if (r.root.dataset.zustand === 'spielen' && !brett.style.minHeight) brett.style.minHeight = `${brett.offsetHeight}px`;
    if (grund && d.ausschnitt) grundLegen(d.ausschnitt, W, H);
  }

  /** Bildteil ab der linken Kante des Bauwerks: deckt immer die ganze Fläche, zeigt das Bauwerk unter der Stationszeile so groß wie möglich. */
  function grundLegen({ b, h: hoehe, links: l, oben: o, bau }, W, H) {
    const mass = Math.max(W / (b * (1 - l / 100)), H / hoehe, Math.min(1, W / bau[0], H / bau[1]));
    const top = Math.min(0, Math.max(H - hoehe * mass, Math.min(96, H * 0.16) - (o / 100) * hoehe * mass));
    Object.assign(grund.style, { position: 'absolute', left: `${-(l / 100) * b * mass}px`, top: `${top}px`, width: `${b * mass}px`, height: `${hoehe * mass}px`, maxWidth: 'none' });
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);
  window.requestAnimationFrame(ordnen);
  if (ruhig()) r.root.classList.add('ms--ruhig');
  r.root.style.setProperty('--ms-dauer', `${DAUER}ms`);
  return { neu: () => start(r.wirt, rohdaten), ende: () => { beobachter.disconnect(); window.clearInterval(takt); window.clearTimeout(probeUhr); } };
}
