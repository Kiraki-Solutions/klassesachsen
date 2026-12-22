// klasseSachsen · Minispiel „Suchbild mit Rätsel-Hinweisen“ (Spielart Suchbild; keine Quest wiederholt eine Spielart).
// Ablauf: Einstieg → Rätsel 1 von 3 („Was bin ich?“, nennt nie die Lösung) → die Gruppe tippt auf das Bild → gefunden: Ring und Name im
// Bild, ein Satz dazu → nächstes Rätsel → alle gefunden → Fundstück. Das gemalte Bild füllt die ganze Spielfläche.
// Jeder Tipp antwortet am Tipport mit einem Satz zu dem, was dort gemalt ist, ohne Strafe. Hilfe in Stufen:
// Knopf „Noch ein Hinweis“ oder drei falsche Tipps geben den nächsten Hinweis, als Letztes wird die Gegend im Bild hell.
// Klasse 4–6 liest den ersten Hinweis gleich mit dem Rätsel, Klasse 7–8 löst erst das Rätsel (Wahl der Lehrkraft). Vor dem ersten Tipp
// zeigt ein Tippring einmal „Tippt ins Bild“, immer mit Abstand zu allen drei gesuchten Dingen.
// Bedienung: Antippen oder Tastatur. Jede Stelle im Bild ist ein echter Knopf, sein Name sagt, was dort gemalt ist, nie den Eigennamen.
// Nebendinge im Bild (inhalte.js `leben`) antworten mit einer kleinen Bewegung und einem freundlichen Satz, ohne Punkte und ohne als Fehltipp
// zu zählen (nebendinge.js). Jede zweite Runde stellt andere Rätsel, auch zu einer anderen Stelle (inhalte.js `runde2`).
// Bilder nur in App-Malweise, für hoch und quer je eines. Inhalte: inhalte.js SUCHBILD (Fakten mit Kürzel).
// Gespeichert wird nichts. Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, unterSchild, stopVorlesen, stufeLesen, mischen, ton,
} from './gemeinsam.js';
import { SUCHBILD } from './inhalte.js';
import { AUFKLEBER } from './bilder.js';
import { nebending, NEBENDING_MS } from './nebendinge.js';

const ITEMS = new URL('../bildbeitrag/items/', import.meta.url).href;
const APP = new URL('../', import.meta.url).href;
const foto = (name) => `<img class="dl-foto" src="${ITEMS}${name}.webp" alt="" width="768" height="768" decoding="async">`;
const FEHL_BIS_HILFE = 3; // so viele falsche Tipps, dann kommt der nächste Hinweis von selbst
const GESTE_MS = 4200; // so lange zeigt der Tippring am Anfang, dass man ins Bild tippt
const GESTE_TAKT = 480; // Tippring: drücken und loslassen im Wechsel
const GESTE_ABSTAND = 28; // so weit bleibt er von jedem gesuchten Ding weg (Bildpunkte)
const GESTE_ABSTAND_KLEIN = 12; // auf sehr kleinen Bildern: nur der Ring, ohne Wort
const ruhend = () => ruhig() || document.documentElement.dataset.einstBewegung === 'ruhig';
const ANTWORT_MS = NEBENDING_MS; // so lange steht die Antwort am Tipport (derselbe Satz bleibt auf der Tafel)

/** Eigener Stil der neuen Spielarten (Suchbild, Zuordnen), einmal laden. */
export function stilNeu() {
  if (document.querySelector('link[data-spiele-neu-stil]')) return;
  document.head.append(h('link', { rel: 'stylesheet', href: new URL('./suchen-zuordnen.css', import.meta.url).href, 'data-spiele-neu-stil': true }));
}

/** Reihenfolge würfeln (nur beim Wiederspielen). */
export function wuerfeln(liste) {
  const neu = [...liste];
  for (let i = neu.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [neu[i], neu[j]] = [neu[j], neu[i]];
  }
  return neu;
}

/** Wert je Lage: Liste gilt für beide Bilder, sonst { quer, hoch }. */
const jeLage = (wert, lage) => (Array.isArray(wert) ? wert : wert[lage]);
const grenze = (wert, min, max) => Math.min(Math.max(wert, min), Math.max(min, max));

export function start(el, daten = {}) {
  const basis = SUCHBILD[daten.variante] || SUCHBILD.wendelstein;
  const roh = inhalt(basis, daten);
  const d = roh.runde2 && Number(daten.runde) % 2 === 1 ? mischen(roh, roh.runde2) : roh;
  const ok = d.bilder && d.bilder.quer && d.bilder.hoch && Array.isArray(d.dinge) && d.dinge.length >= 1
    && d.dinge.every((x) => x.zonen && x.sagt && Array.isArray(x.raetsel) && x.hinweis && x.gegend) && d.item && Array.isArray(d.item.saetze);
  if (!ok) return fehltZustand(el, d.titel || 'Suchbild');
  stilNeu();
  return bauen(el, d, daten);
}

/** Bildausschnitt: das Bild deckt die Fläche, die Suchziele (sicht) liegen in der freien Fläche. Hinter der Aufgabenkarte darf es enden,
 *  wenn sie unten liegt (hoch) oder als Spalte über die ganze Höhe steht (Handy quer); dort liegt die Farbe seines Rands.
 *  Reicht die Höhe nicht für alle, rückt es nur so weit, dass vom gesuchten Ding ein gut tippbarer Teil frei liegt
 *  (ziel: oben, unten in Prozent); so springt das Bild zwischen den Rätseln nicht. */
function ausschnitt(bild, f, seite, ziel) {
  const spalteVoll = f.lage === 'quer' && seite.left > f.W / 2 && seite.height >= f.H * 0.85;
  const deckB = spalteVoll ? Math.min(f.W, seite.left + 40) : f.W;
  const deckH = f.lage === 'hoch' ? Math.min(f.H, seite.top + 40) : f.H;
  const [l, o, r, u] = bild.sicht.map((x, i) => (x / 100) * (i % 2 ? bild.h : bild.b));
  const b = f.rechts - f.links; const hh = f.unten - f.oben;
  const deckt = Math.max(deckB / bild.b, deckH / bild.h);
  const mass = Math.max(deckt, Math.min(b / (r - l), hh / (u - o)));
  let y = f.oben + hh / 2 - ((o + u) / 2) * mass;
  if ((u - o) * mass > hh) {
    y = f.oben - o * mass; // die Spitzen der Bauwerke bleiben zu sehen, der Vordergrund darf unter die Karte
    const teil = Math.min(120, ((ziel[1] - ziel[0]) / 100) * bild.h * mass);
    y = grenze(y, f.oben + teil - (ziel[1] / 100) * bild.h * mass, f.unten - teil - (ziel[0] / 100) * bild.h * mass);
  }
  return {
    mass,
    links: grenze(f.links + b / 2 - ((l + r) / 2) * mass, deckB - bild.b * mass, 0),
    oben: grenze(y, deckH - bild.h * mass, 0),
  };
}

function bauen(el, d, rohdaten) {
  const runde = Number(rohdaten.runde) || 0;
  const ersteHilfe = stufeLesen(rohdaten) === '4-6' ? 1 : 0;
  // welche drei Dinge gesucht sind: erste und zweite Runde in fester Folge, danach gewürfelt
  const auswahl = d.auswahl || d.dinge.map((_, i) => i);
  const reihe = runde > 1 ? wuerfeln(auswahl) : auswahl;
  const r = rahmen(el, { art: 'suchbild', titel: d.titel, kicker: d.kicker });
  const img = h('img', { alt: '', decoding: 'async', draggable: 'false' });
  const gegend = h('div', { class: 'sb-gegend', 'aria-hidden': 'true', hidden: true });
  const ring = h('div', { class: 'sb-ring', 'aria-hidden': 'true', hidden: true });
  const bild = h('div', { class: 'sb-bild' }, img, ring);
  const dunkel = h('div', { class: 'sb-dunkel', 'aria-hidden': 'true' }, gegend);
  const ebene = h('div', { class: 'sb-ebene', 'aria-hidden': 'true' });
  r.feld.append(bild, dunkel, ebene);

  // Stellen: je Ding ein Knopf, dazu alles andere im Bild. Weitere Teilflächen derselben Stelle nur für Maus und Finger.
  const stellen = [...d.dinge.map((x, i) => ({ ...x, ding: i })), ...d.andere.map((x) => ({ ...x, ding: -1 })), ...(d.leben || []).map((x) => ({ ...x, ding: -1, extra: true }))];
  for (const st of stellen) {
    const anzahl = Math.max(jeLage(st.zonen, 'quer').length, jeLage(st.zonen, 'hoch').length) + 1; // die letzte: Teil 0 noch einmal ganz, auch unter der Karte
    st.teile = Array.from({ length: anzahl }, (_, i) => h('button', {
      type: 'button', class: 'sb-stelle', tabindex: '-1', 'aria-label': i ? null : st.sagt, 'aria-hidden': i ? 'true' : null,
      'data-ding': st.ding >= 0 ? String(st.ding) : null, 'data-extra': st.extra ? st.art : null, on: { click: (e) => { e.stopPropagation(); tippen(st, punktVon(e)); } },
    }));
    st.knopf = st.teile[0];
  }
  const mitteY = (st) => { const z = jeLage(st.zonen, 'quer')[0]; return Math.round((z[1] + z[3]) / 12) * 1000 + z[0]; };
  bild.append(...[...stellen].sort((a, b) => mitteY(a) - mitteY(b)).flatMap((st) => [...st.teile].reverse()));
  bild.addEventListener('click', (e) => tippen(null, punktVon(e)));

  let platz = 0; // Platz in der Reihe der Rätsel
  let stufe = 0; // 0 Rätsel, 1 Hinweis, 2 Gegend hell
  let fehl = 0;
  const gefunden = [];
  const entdeckt = new Set(); // angetippte Nebendinge (Überraschungen)
  // Nebendinge, die in diesem Ausschnitt zu sehen sind (am Handy liegt manches außerhalb); schon entdeckte zählen immer
  const lebenDa = () => stellen.filter((st) => st.extra && (entdeckt.has(st) || st.teile.some((k) => !k.hidden)));
  const schilder = [];
  const jetzt = () => d.dinge[reihe[platz]];
  const sucht = () => r.root.dataset.zustand === 'suchen';

  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));

  const haupt = knopf('haupt', d.startKnopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true });
  const knoepfe = h('div', { class: 'ms-knoepfe' }, haupt);
  const stand = h('p', { class: 'sb-stand', 'aria-hidden': 'true' });
  const hilfe = knopf('neben', 'Noch ein Hinweis', { symbolName: 'tipp', klasse: 'sb-hilfe', on: { click: () => { antwortWeg(); naechsteHilfe(); } } });
  const zeile = h('div', { class: 'sb-zeile' }, stand, hilfe);
  r.leiste.append(zeile, knoepfe, h('p', { class: 'ms-quelle', text: d.quelle }));
  sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einstieg, kern: d.kern || [d.einstieg.length - 1] });

  const standSetzen = () => {
    stand.replaceChildren(...reihe.map((ding, i) => h('span', { class: `sb-punkt${gefunden.includes(ding) ? ' sb-punkt--ja' : ''}${i === platz && sucht() ? ' sb-punkt--jetzt' : ''}` },
      gefunden.includes(ding) ? symbol('haken') : h('span', { text: String(i + 1) }))));
  };

  /** Tafel beim Suchen: Rätsel, offene Hinweise und immer genau eine Zeile Antwort, damit die Karte beim Tippen nicht springt. */
  function raetselTafel(antwort) {
    const x = jetzt();
    const saetze = [...x.raetsel, ...(stufe > 0 ? [x.hinweis] : []), ...(stufe > 1 ? [x.tipp] : []), antwort];
    const kern = saetze.map((_, i) => i).filter((i) => stufe < 2 || i === 0 || i >= x.raetsel.length);
    sprechtafel(r, { kicker: `Rätsel ${platz + 1} von ${reihe.length}`, frage: d.raetselFrage, saetze, kern });
    r.sprechInhalt.lastElementChild.classList.add('sb-zeile-antwort');
    hilfe.classList.toggle('sb-hilfe--leer', stufe > 1);
    hilfe.disabled = stufe > 1;
    window.requestAnimationFrame(() => ordnen());
  }

  function raetselZeigen() {
    stopVorlesen();
    antwortWeg();
    zustand(r, 'suchen');
    stufe = ersteHilfe;
    fehl = 0;
    ring.hidden = true;
    gegend.hidden = true;
    knoepfe.hidden = true;
    stellen.forEach((st) => { st.knopf.tabIndex = 0; });
    standSetzen();
    raetselTafel(d.anleitung);
    if (platz === 0 && runde === 0) gesteZeigen();
    ansagen(r, `Rätsel ${platz + 1} von ${reihe.length}. ${[...jetzt().raetsel, ...(stufe ? [jetzt().hinweis] : [])].join(' ')} ${d.raetselFrage} ${d.anleitung}`);
    // der erste Halt der Tastatur ist nie das gesuchte Ding, sonst verrät der Rahmen die Lösung
    const erste = stellen.filter((st) => st.ding !== reihe[platz]).map((st) => st.knopf).find((k) => !k.hidden && !k.hasAttribute('data-aussen') && k.getAttribute('aria-disabled') !== 'true');
    if (erste && rohdaten.fokusBild !== false) erste.focus({ preventScroll: true });
  }

  function naechsteHilfe(vorher = '') {
    if (!sucht() || stufe > 1) return;
    gesteWeg();
    stufe += 1;
    fehl = 0;
    const x = jetzt();
    const neu = stufe === 1 ? x.hinweis : x.tipp;
    gegend.hidden = stufe < 2;
    const hatteFokus = document.activeElement === hilfe;
    raetselTafel(vorher || d.anleitung);
    ansagen(r, `${vorher} Noch ein Hinweis: ${neu}`.trim());
    // Handprüfung 21.12.2026 B3 (2.4.3): ist der Knopf danach gesperrt, fiele der Fokus auf die Seite; er bleibt im Spiel
    if (hatteFokus) window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body && document.activeElement !== hilfe) return;
      const ziel = hilfe.isConnected && !hilfe.disabled && !hilfe.closest('[hidden]') ? hilfe : stellen.filter((st) => st.ding !== reihe[platz]).map((st) => st.knopf).find((k) => !k.hidden && k.tabIndex >= 0); // nie die Lösung
      if (ziel) ziel.focus({ preventScroll: true });
    }));
  }

  // ---------- Geste am Anfang ----------
  let geste = null;
  let gesteUhr = 0;
  let gesteTakt = 0;
  function gesteWeg() {
    window.clearTimeout(gesteUhr);
    window.clearInterval(gesteTakt);
    if (geste) geste.remove();
    geste = null;
  }
  function gesteZeigen() {
    gesteWeg();
    const druck = h('span', { class: 'sb-geste-ring' });
    geste = h('div', { class: 'sb-geste' }, druck, h('span', { class: 'sb-geste-text', text: 'Tippt ins Bild' }));
    ebene.append(geste);
    if (!ruhend()) gesteTakt = window.setInterval(() => druck.classList.toggle('sb-geste-ring--druck'), GESTE_TAKT);
    gesteUhr = window.setTimeout(gesteWeg, GESTE_MS);
  }
  /** Der Tippring steht möglichst mitten im freien Bild, aber nie auf oder dicht an einem der gesuchten Dinge. Wo das Wort nicht
   *  hinpasst, steht nur der Ring (die Anleitung steht auf der Karte). */
  function gesteLegen(f, links, oben, bb, bh) {
    const zonen = reihe.flatMap((i) => jeLage(d.dinge[i].zonen, f.lage)).map(([l, o, re, u]) => [links + (l / 100) * bb, oben + (o / 100) * bh, links + (re / 100) * bb, oben + (u / 100) * bh]);
    geste.classList.remove('sb-geste--klein');
    let beste = gestePlatz(f, zonen, GESTE_ABSTAND);
    if (!beste) {
      geste.classList.add('sb-geste--klein');
      beste = gestePlatz(f, zonen, GESTE_ABSTAND_KLEIN);
    }
    if (!beste) { gesteWeg(); return; }
    Object.assign(geste.style, { left: `${beste.x}px`, top: `${beste.y}px` });
  }
  /** Freier Platz am nächsten zur Mitte, der von allen Zonen mindestens abstand Bildpunkte entfernt ist. */
  function gestePlatz(f, zonen, abstand) {
    const b = geste.offsetWidth; const hh = geste.offsetHeight;
    const [mx, my] = [(f.links + f.rechts - b) / 2, (f.oben + f.unten - hh) / 2];
    let beste = null;
    for (let y = f.oben; y <= f.unten - hh; y += 12) {
      for (let x = f.links; x <= f.rechts - b; x += 12) {
        const frei = zonen.every(([l, o, re, u]) => Math.hypot(Math.max(0, l - x - b, x - re), Math.max(0, o - y - hh, y - u)) >= abstand);
        const weg = Math.hypot(x - mx, y - my);
        if (frei && (!beste || weg < beste.weg)) beste = { x, y, weg };
      }
    }
    return beste;
  }

  // ---------- Tippen ----------
  /** Tipport in Bildpunkten des Spiels; mit der Tastatur die Mitte der Stelle. */
  function punktVon(e) {
    const g = r.root.getBoundingClientRect();
    if (e.detail === 0 && e.currentTarget !== bild) {
      const k = e.currentTarget.getBoundingClientRect();
      return [k.left + k.width / 2 - g.left, k.top + k.height / 2 - g.top];
    }
    return [e.clientX - g.left, e.clientY - g.top];
  }

  let antwortUhr = 0;
  function antwortWeg() {
    window.clearTimeout(antwortUhr);
    r.feld.querySelectorAll('.sb-antwort, .sb-tipp, .nb').forEach((x) => x.remove());
  }

  /** Antwort direkt am Tipport: Ring an der Stelle, darüber ein Satz. Immer neu gebaut, damit auch der zweite gleiche Tipp sichtbar ist.
   *  zusatz: kleine zweite Zeile (Zähler der Überraschungen). */
  function antworten([x, y], text, darunter = false, zusatz = '') {
    antwortWeg();
    const blase = h('p', { class: 'sb-antwort' }, h('span', { text }), zusatz ? h('span', { class: 'sb-antwort-zahl', text: zusatz }) : null);
    if (!darunter) ebene.append(h('span', { class: 'sb-tipp', style: `left:${x}px;top:${y}px` }));
    ebene.append(blase);
    const f = unterSchild(r, freieFlaeche(r, 8), 8);
    const b = blase.offsetWidth; const hh = blase.offsetHeight;
    const abstand = darunter ? 6 : 26;
    const unten = darunter || y - abstand - hh < f.oben;
    blase.style.left = `${grenze(x - b / 2, f.links, f.rechts - b)}px`;
    blase.style.top = `${grenze(unten ? y + abstand : y - abstand - hh, f.oben, f.unten - hh)}px`;
    antwortUhr = window.setTimeout(antwortWeg, ANTWORT_MS);
  }

  /** Nebending: kleine Bewegung im Bild, der Satz steht darunter, damit er sie nicht verdeckt. Zählt nicht als Fehltipp.
   *  Der Zähler „Überraschung 2 von 5“ macht aus den Nebendingen kleine Nebenziele (Spielvergleich 20.12.2026: Zahl und Dichte der Ziele). */
  function ueberraschen(st) {
    const g = r.root.getBoundingClientRect();
    const k = st.knopf.getBoundingClientRect();
    const faellt = st.art === 'tropfen' ? (jeLage(st.ort, r.root.dataset.lage)[2] / 100) * bild.offsetWidth * 0.75 : 0;
    entdeckt.add(st);
    const zaehler = `Überraschung ${entdeckt.size} von ${lebenDa().length}`;
    antworten([k.left + k.width / 2 - g.left, k.bottom - g.top + faellt], st.antwort, true, zaehler);
    bild.append(nebending(st, r.root.dataset.lage, ruhend()));
    // die Tafel behält ihre eine Antwortzeile (sie springt nicht); der Zähler steht in der Blase und wird mit angesagt
    const satz = sucht() ? `${st.antwort} ${d.suchtWeiter}` : st.antwort;
    if (sucht()) raetselTafel(satz);
    const weiter = sucht() ? [d.suchtWeiter] : [];
    ansagen(r, [st.antwort, zaehler + '.', ...weiter].join(' '));
  }

  function tippen(st, punkt) {
    if (r.root.dataset.zustand === 'geschafft') return;
    gesteWeg();
    if (st && st.extra) { ueberraschen(st); return; }
    const schon = st && st.ding >= 0 && gefunden.includes(st.ding);
    const text = schon ? `Das habt ihr schon: ${st.name}.` : st ? st.sagt : d.falsch;
    if (!sucht()) { antworten(punkt, text); return; }
    if (st && st.ding === reihe[platz]) { treffer(st); return; }
    antworten(punkt, text);
    if (schon) { raetselTafel(text); ansagen(r, text); return; }
    ton('falsch');
    fehl += 1;
    const satz = `${text} ${d.daneben}`;
    if (fehl >= FEHL_BIS_HILFE && stufe < 2) { naechsteHilfe(satz); return; }
    raetselTafel(satz);
    ansagen(r, satz);
  }

  function treffer(st) {
    ton('richtig');
    gefunden.push(st.ding);
    antwortWeg();
    st.knopf.setAttribute('aria-disabled', 'true');
    st.knopf.setAttribute('aria-label', `${st.name}, gefunden`);
    stellen.forEach((x) => { x.knopf.tabIndex = -1; });
    gegend.hidden = true;
    ring.hidden = false;
    ring.dataset.ding = String(st.ding);
    schilder.forEach(({ e }) => e.classList.remove('sb-marke--neu'));
    const schild = h('p', { class: 'sb-marke sb-marke--neu' }, symbol('haken'), h('span', { text: st.name }));
    schilder.push({ e: schild, ort: st.schild });
    ebene.append(schild);
    zustand(r, 'gefunden');
    standSetzen();
    const letzter = gefunden.length === reihe.length;
    sprechtafel(r, { kicker: `Rätsel ${platz + 1} von ${reihe.length}`, frage: st.name, saetze: [st.gefunden] });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: letzter ? 'Weiter' : 'Nächstes Rätsel' }), symbol('pfeil'));
    haupt.onclick = letzter ? endeZeigen : () => { platz += 1; raetselZeigen(); };
    knoepfe.hidden = false;
    ansagen(r, st.gefunden);
    window.requestAnimationFrame(() => ordnen());
    haupt.focus({ preventScroll: true });
  }

  function endeZeigen() {
    antwortWeg();
    zustand(r, 'aufloesung');
    ring.hidden = true;
    // offene Überraschungen laden zum Weitersuchen ein, bevor die Gruppe einsammelt
    const da = lebenDa();
    const offen = da.filter((st) => !entdeckt.has(st)).length;
    const noch = offen > 0 ? [offen === 1 ? 'Eine Überraschung steckt noch im Bild.' : `${offen} Überraschungen stecken noch im Bild.`] : da.length ? ['Ihr habt alle Überraschungen entdeckt!'] : [];
    sprechtafel(r, { kicker: d.titel, frage: d.endeTitel, saetze: [...d.ende, ...noch] });
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    ansagen(r, `${d.endeTitel} ${[...d.ende, ...noch].join(' ')}`);
    window.requestAnimationFrame(() => ordnen());
    haupt.focus({ preventScroll: true });
  }

  async function einsammeln() {
    antwortWeg();
    zustand(r, 'geschafft');
    haupt.onclick = null;
    zeile.hidden = true;
    const nochmal = () => start(r.wirt, { ...rohdaten, runde: runde + 1 });
    const { karte: k, bild: aufkleber, wieder, weiter } = geschafftKarte(d.item, d.item.foto ? foto(d.item.foto) : AUFKLEBER.karte, { nochmal, weiter: rohdaten.weiter });
    if (!runde && d.anreiz) k.append(h('p', { class: 'dl-wort dl-anders sb-anreiz' }, symbol('nochmal'), h('span', { text: d.anreiz })));
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    melden(r.wirt, { ...d.item, spiel: 'suchbild', gefunden: gefunden.length });
    await belohnen(aufkleber);
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  haupt.onclick = () => {
    if (r.root.dataset.zustand !== 'leer') return;
    raetselZeigen();
  };

  // ---------- Bild randlos in die Spielfläche legen ----------
  let gesetzt = null; // { lage, W, H, mass, links, oben, rest, ding }

  function bildWechseln(lage) {
    const b = d.bilder[lage];
    const src = `${APP}${b.src}`;
    if (img.getAttribute('src') !== src) img.src = src;
    r.feld.style.background = b.grund;
  }

  /** Wie viele Bildpunkte der Suchziele außerhalb der freien Fläche liegen. */
  const ausserhalb = (a, bild_, f) => {
    const [l, o, re, u] = bild_.sicht.map((x, i) => (i % 2 ? a.oben + (x / 100) * bild_.h * a.mass : a.links + (x / 100) * bild_.b * a.mass));
    return Math.max(0, f.links - l) + Math.max(0, f.oben - o) + Math.max(0, re - f.rechts) + Math.max(0, u - f.unten);
  };

  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    const f = unterSchild(r, freieFlaeche(r, 10));
    const b = d.bilder[f.lage];
    const g = r.root.getBoundingClientRect(); const s = r.seite.getBoundingClientRect();
    const seite = { left: s.left - g.left, top: s.top - g.top, height: s.height };
    const ding = r.root.dataset.zustand === 'aufloesung' ? 'alle' : jetzt().id;
    const gleich = gesetzt && gesetzt.lage === f.lage && gesetzt.W === f.W && gesetzt.H === f.H && (gesetzt.rest < 1 || gesetzt.ding === ding);
    // Das Bild bleibt stehen, solange die Suchziele frei liegen; es wandert nur, wenn die Aufgabenkarte sie verdeckt oder das Bildende freigibt
    const passt = gleich && (r.root.dataset.zustand === 'geschafft' || (ausserhalb(gesetzt, b, f) <= gesetzt.rest + 12
      && (f.lage !== 'hoch' || gesetzt.oben + b.h * gesetzt.mass > seite.top + 16)));
    if (!passt) {
      bildWechseln(f.lage);
      const zonen = jeLage(jetzt().zonen, f.lage);
      // am Ende sollen alle drei Namen im Bild stehen: das unterste Ding schaut noch über die Karte
      const unterste = Math.max(...reihe.map((i) => jeLage(d.dinge[i].zonen, f.lage)[0][1]));
      const a = ausschnitt(b, f, seite, ding === 'alle' ? [unterste, unterste + 8] : [Math.min(...zonen.map((z) => z[1])), Math.max(...zonen.map((z) => z[3]))]);
      gesetzt = { ...a, lage: f.lage, W: f.W, H: f.H, rest: ausserhalb(a, b, f), ding };
    }
    const { mass, links, oben } = gesetzt;
    const bb = b.b * mass; const bh = b.h * mass;
    Object.assign(bild.style, { left: `${links}px`, top: `${oben}px`, width: `${bb}px`, height: `${bh}px` });

    // Stellen auf den sichtbaren Teil des Bilds begrenzen: nie unter Kopf oder Karte, der Fokusrahmen bleibt ganz im Bild
    // Quer verdeckt die Karte nur ihr eigenes Rechteck: daneben, darüber und darunter bleibt das Bild tippbar
    const rechts = f.lage === 'quer' ? f.rechts : f.W - 6; const unten = f.lage === 'hoch' ? f.unten : f.H - 6;
    const kopf = f.lage === 'hoch' ? f.oben - 8 : 6;
    const schnitt = ([l, o, re, u], [bisX, abY, bisY]) => {
      const x0 = Math.max(6, links + (l / 100) * bb); const x1 = Math.min(bisX, links + (re / 100) * bb);
      const y0 = Math.max(abY, oben + (o / 100) * bh); const y1 = Math.min(bisY, oben + (u / 100) * bh);
      return x1 - x0 < 20 || y1 - y0 < 20 ? null : [x0 - links, y0 - oben, x1 - links, y1 - oben];
    };
    const ganz = [f.W - 6, kopf, unten];
    const freiflaechen = f.lage === 'quer' ? [[rechts, kopf, unten], [f.W - 6, seite.top + seite.height + 10, unten], [f.W - 6, kopf, seite.top - 10]] : [ganz];
    const inhalt = (z) => (z ? (z[2] - z[0]) * (z[3] - z[1]) : 0);
    const imBild = (zone) => freiflaechen.map((fl) => schnitt(zone, fl)).reduce((a, z) => (inhalt(z) > inhalt(a) ? z : a), null);
    const legen = (e, [x0, y0, x1, y1], zugabe = 0) => Object.assign(e.style, { left: `${x0 - zugabe}px`, top: `${y0 - zugabe}px`, width: `${x1 - x0 + 2 * zugabe}px`, height: `${y1 - y0 + 2 * zugabe}px` });
    // ein Suchziel ist nie kleiner als 44 px, es wächst ins Bild hinein und nie unter die Karte
    const gross = ([x0, y0, x1, y1]) => {
      const b44 = Math.max(44, x1 - x0); const h44 = Math.max(44, y1 - y0);
      const r44 = Math.min((x0 + x1 + b44) / 2, (x1 + links > rechts + 1 ? f.W - 6 : rechts) - links); const u44 = Math.min((y0 + y1 + h44) / 2, unten - oben);
      return [r44 - b44, u44 - h44, r44, u44];
    };
    const ziele = [];
    for (const st of stellen) {
      const zonen = jeLage(st.zonen, f.lage);
      st.teile.forEach((k, i) => {
        // Teil 0 bekommt Fokus und Rahmen und liegt ganz frei; die übrigen reichen unter die Karte, die sie selbst abdeckt
        const letzter = i === st.teile.length - 1;
        const z = letzter ? f.lage === 'quer' && schnitt(zonen[0], ganz) : zonen[i] && (i ? schnitt(zonen[i], ganz) : imBild(zonen[i]));
        k.hidden = !z;
        if (!z) return;
        if (st.ding < 0) { legen(k, z); return; }
        ziele.push({ k, ding: st.ding, z: i ? z : gross(z) });
      });
    }
    // zwei Suchziele überlappen nie: das obere bzw. linke gibt den schmalen Streifen ab
    ziele.forEach((a, n) => ziele.slice(n + 1).forEach((b2) => {
      const breit = Math.min(a.z[2], b2.z[2]) - Math.max(a.z[0], b2.z[0]); const hoch = Math.min(a.z[3], b2.z[3]) - Math.max(a.z[1], b2.z[1]);
      if (a.ding === b2.ding || breit <= 0 || hoch <= 0) return;
      const achse = breit < hoch ? 0 : 1; const [eins, zwei] = a.z[achse] <= b2.z[achse] ? [a, b2] : [b2, a];
      eins.z[achse + 2] = zwei.z[achse];
    }));
    ziele.forEach(({ k, z }) => legen(k, z));
    // Handprüfung 21.12.2026 B4 (2.4.7): eine Stelle ganz außerhalb des sichtbaren Bildausschnitts ist kein Tab-Halt
    const sicht = r.feld.getBoundingClientRect();
    for (const st of stellen) {
      const k = st.knopf;
      if (k.hidden) continue;
      const b = k.getBoundingClientRect();
      const aussen = b.right <= sicht.left + 8 || b.left >= sicht.right - 8 || b.bottom <= sicht.top + 8 || b.top >= sicht.bottom - 8;
      if (aussen) { k.setAttribute('data-aussen', ''); k.tabIndex = -1; k.setAttribute('aria-hidden', 'true'); }
      else if (k.hasAttribute('data-aussen')) { k.removeAttribute('data-aussen'); k.removeAttribute('aria-hidden'); k.tabIndex = sucht() ? 0 : -1; }
    }
    if (!ring.hidden) { const z = imBild(jeLage(d.dinge[Number(ring.dataset.ding)].ring, f.lage)); if (z) legen(ring, z); }
    if (!gegend.hidden) { const z = imBild(jeLage(jetzt().gegend, f.lage)); if (z) { legen(gegend, [z[0] + links, z[1] + oben, z[2] + links, z[3] + oben]); gegend.classList.toggle('sb-gegend--band', z[2] - z[0] > 2.2 * (z[3] - z[1])); } }
    if (geste) gesteLegen(f, links, oben, bb, bh);
    for (const { e, ort } of schilder) {
      const [x, y] = jeLage(ort, f.lage);
      e.style.left = `${grenze(links + (x / 100) * bb - e.offsetWidth / 2, f.links, f.rechts - e.offsetWidth)}px`;
      e.style.top = `${grenze(oben + (y / 100) * bh - e.offsetHeight / 2, f.oben, (f.lage === 'hoch' ? f.unten : f.H - 10) - e.offsetHeight)}px`;
    }
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);
  window.requestAnimationFrame(() => { ordnen(); window.requestAnimationFrame(() => r.root.classList.add('sb-bereit')); });
  if (ruhend()) r.root.classList.add('ms--ruhig');
  r.root.style.setProperty('--ms-dauer', `${DAUER}ms`);
  return { neu: () => start(r.wirt, rohdaten), ende: () => { beobachter.disconnect(); window.clearTimeout(antwortUhr); window.clearTimeout(gesteUhr); } };
}
