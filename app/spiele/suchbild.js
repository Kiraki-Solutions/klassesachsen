// klasseSachsen · Minispiel „Suchbild mit Rätsel-Hinweisen“ (Spielart Suchbild; keine Quest wiederholt eine Spielart).
// Ablauf: Einstieg → Rätsel 1 von 3 („Was bin ich?“, nennt nie die Lösung) → die Gruppe tippt auf das Bild → gefunden: Ring und Name im
// Bild, ein Satz dazu → nächstes Rätsel → alle gefunden → Fundstück. Das gemalte Bild füllt die ganze Spielfläche.
// Jeder Tipp antwortet am Tipport mit einem Satz zu dem, was dort gemalt ist, ohne Strafe. Hilfe in Stufen:
// Knopf „Noch ein Hinweis“ oder drei falsche Tipps geben den nächsten Hinweis, als Letztes wird die Gegend im Bild hell.
// Bedienung: Antippen oder Tastatur. Jede Stelle im Bild ist ein echter Knopf, sein Name sagt, was dort gemalt ist, nie den Eigennamen.
// Bilder nur in App-Malweise, für hoch und quer je eines. Inhalte: inhalte.js SUCHBILD (Fakten mit Kürzel).
// Gespeichert wird nichts. Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, stopVorlesen,
} from './gemeinsam.js';
import { SUCHBILD } from './inhalte.js';
import { AUFKLEBER } from './bilder.js';

const ITEMS = new URL('../bildbeitrag/items/', import.meta.url).href;
const APP = new URL('../', import.meta.url).href;
const foto = (name) => `<img class="dl-foto" src="${ITEMS}${name}.webp" alt="" width="768" height="768" decoding="async">`;
const FEHL_BIS_HILFE = 3; // so viele falsche Tipps, dann kommt der nächste Hinweis von selbst
const ANTWORT_MS = 2600; // so lange steht die Antwort am Tipport (derselbe Satz bleibt auf der Tafel)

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
  const d = inhalt(basis, daten);
  const ok = d.bilder && d.bilder.quer && d.bilder.hoch && Array.isArray(d.dinge) && d.dinge.length >= 1
    && d.dinge.every((x) => x.zonen && x.sagt && Array.isArray(x.raetsel) && x.hinweis && x.gegend) && d.item && Array.isArray(d.item.saetze);
  if (!ok) return fehltZustand(el, d.titel || 'Suchbild');
  stilNeu();
  return bauen(el, d, daten);
}

/** Bildausschnitt: das Bild deckt die Fläche, die Suchziele (sicht) liegen in der freien Fläche. Hinter der Aufgabenkarte darf es enden,
 *  wenn sie unten liegt (hoch) oder als Spalte über die ganze Höhe steht (Handy quer); dort liegt die Farbe seines Rands. */
function ausschnitt(bild, f, seite) {
  const spalteVoll = f.lage === 'quer' && seite.left > f.W / 2 && seite.height >= f.H * 0.85;
  const deckB = spalteVoll ? Math.min(f.W, seite.left + 40) : f.W;
  const deckH = f.lage === 'hoch' ? Math.min(f.H, seite.top + 40) : f.H;
  const [l, o, r, u] = bild.sicht.map((x, i) => (x / 100) * (i % 2 ? bild.h : bild.b));
  const b = f.rechts - f.links; const hh = f.unten - f.oben;
  const deckt = Math.max(deckB / bild.b, deckH / bild.h);
  const mass = Math.max(deckt, Math.min(b / (r - l), hh / (u - o)));
  return {
    mass,
    links: grenze(f.links + b / 2 - ((l + r) / 2) * mass, deckB - bild.b * mass, 0),
    oben: grenze(f.oben + hh / 2 - ((o + u) / 2) * mass, deckH - bild.h * mass, 0),
  };
}

function bauen(el, d, rohdaten) {
  const runde = Number(rohdaten.runde) || 0;
  const reihe = runde ? wuerfeln(d.dinge.map((_, i) => i)) : d.dinge.map((_, i) => i);
  const r = rahmen(el, { art: 'suchbild', titel: d.titel, kicker: d.kicker });
  const img = h('img', { alt: '', decoding: 'async', draggable: 'false' });
  const gegend = h('div', { class: 'sb-gegend', 'aria-hidden': 'true', hidden: true });
  const ring = h('div', { class: 'sb-ring', 'aria-hidden': 'true', hidden: true });
  const bild = h('div', { class: 'sb-bild' }, img, ring);
  const dunkel = h('div', { class: 'sb-dunkel', 'aria-hidden': 'true' }, gegend);
  const ebene = h('div', { class: 'sb-ebene', 'aria-hidden': 'true' });
  r.feld.append(bild, dunkel, ebene);

  // Stellen: je Ding ein Knopf, dazu alles andere im Bild. Weitere Teilflächen derselben Stelle nur für Maus und Finger.
  const stellen = [...d.dinge.map((x, i) => ({ ...x, ding: i })), ...d.andere.map((x) => ({ ...x, ding: -1 }))];
  for (const st of stellen) {
    const anzahl = Math.max(jeLage(st.zonen, 'quer').length, jeLage(st.zonen, 'hoch').length);
    st.teile = Array.from({ length: anzahl }, (_, i) => h('button', {
      type: 'button', class: 'sb-stelle', tabindex: '-1', 'aria-label': i ? null : st.sagt, 'aria-hidden': i ? 'true' : null,
      'data-ding': st.ding >= 0 ? String(st.ding) : null, on: { click: (e) => { e.stopPropagation(); tippen(st, punktVon(e)); } },
    }));
    st.knopf = st.teile[0];
  }
  const mitteY = (st) => { const z = jeLage(st.zonen, 'quer')[0]; return Math.round((z[1] + z[3]) / 12) * 1000 + z[0]; };
  bild.append(...[...stellen].sort((a, b) => mitteY(a) - mitteY(b)).flatMap((st) => st.teile));
  bild.addEventListener('click', (e) => tippen(null, punktVon(e)));

  let platz = 0; // Platz in der Reihe der Rätsel
  let stufe = 0; // 0 Rätsel, 1 Hinweis, 2 Gegend hell
  let fehl = 0;
  const gefunden = [];
  const schilder = [];
  const jetzt = () => d.dinge[reihe[platz]];
  const sucht = () => r.root.dataset.zustand === 'suchen';

  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));

  const haupt = knopf('haupt', d.startKnopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true });
  const knoepfe = h('div', { class: 'ms-knoepfe' }, haupt);
  const stand = h('p', { class: 'sb-stand', 'aria-hidden': 'true' });
  const hilfe = knopf('neben', 'Noch ein Hinweis', { symbolName: 'tipp', klasse: 'sb-hilfe', on: { click: () => naechsteHilfe() } });
  const zeile = h('div', { class: 'sb-zeile' }, stand, hilfe);
  r.leiste.append(zeile, knoepfe, h('p', { class: 'ms-quelle', text: d.quelle }));
  sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einstieg, kern: [d.einstieg.length - 1] });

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
    stufe = 0;
    fehl = 0;
    ring.hidden = true;
    gegend.hidden = true;
    knoepfe.hidden = true;
    stellen.forEach((st) => { st.knopf.tabIndex = 0; });
    standSetzen();
    raetselTafel(d.anleitung);
    ansagen(r, `Rätsel ${platz + 1} von ${reihe.length}. ${jetzt().raetsel.join(' ')} ${d.raetselFrage} ${d.anleitung}`);
    const erste = stellen.map((st) => st.knopf).find((k) => !k.hidden && k.getAttribute('aria-disabled') !== 'true');
    if (erste && rohdaten.fokusBild !== false) erste.focus({ preventScroll: true });
  }

  function naechsteHilfe(vorher = '') {
    if (!sucht() || stufe > 1) return;
    stufe += 1;
    fehl = 0;
    const x = jetzt();
    const neu = stufe === 1 ? x.hinweis : x.tipp;
    gegend.hidden = stufe < 2;
    raetselTafel(vorher || d.anleitung);
    ansagen(r, `${vorher} Noch ein Hinweis: ${neu}`.trim());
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
    ebene.querySelectorAll('.sb-antwort, .sb-tipp').forEach((x) => x.remove());
  }

  /** Antwort direkt am Tipport: Ring an der Stelle, darüber ein Satz. Immer neu gebaut, damit auch der zweite gleiche Tipp sichtbar ist. */
  function antworten([x, y], text) {
    antwortWeg();
    const blase = h('p', { class: 'sb-antwort', text });
    ebene.append(h('span', { class: 'sb-tipp', style: `left:${x}px;top:${y}px` }), blase);
    const f = freieFlaeche(r, 8);
    const b = blase.offsetWidth; const hh = blase.offsetHeight;
    const abstand = 26;
    const unten = y - abstand - hh < f.oben;
    blase.style.left = `${grenze(x - b / 2, f.links, f.rechts - b)}px`;
    blase.style.top = `${grenze(unten ? y + abstand : y - abstand - hh, f.oben, f.unten - hh)}px`;
    antwortUhr = window.setTimeout(antwortWeg, ANTWORT_MS);
  }

  function tippen(st, punkt) {
    if (r.root.dataset.zustand === 'geschafft') return;
    const schon = st && st.ding >= 0 && gefunden.includes(st.ding);
    const text = schon ? `Das habt ihr schon: ${st.name}.` : st ? st.sagt : d.falsch;
    if (!sucht()) { antworten(punkt, text); return; }
    if (st && st.ding === reihe[platz]) { treffer(st); return; }
    antworten(punkt, text);
    if (schon) { raetselTafel(text); ansagen(r, text); return; }
    fehl += 1;
    const satz = `${text} ${d.daneben}`;
    if (fehl >= FEHL_BIS_HILFE && stufe < 2) { naechsteHilfe(satz); return; }
    raetselTafel(satz);
    ansagen(r, satz);
  }

  function treffer(st) {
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
    sprechtafel(r, { kicker: d.titel, frage: d.endeTitel, saetze: d.ende });
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    ansagen(r, `${d.endeTitel} ${d.ende.join(' ')}`);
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
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    await belohnen(aufkleber);
    melden(r.wirt, { ...d.item, spiel: 'suchbild', gefunden: gefunden.length });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  haupt.onclick = () => {
    if (r.root.dataset.zustand !== 'leer') return;
    raetselZeigen();
  };

  // ---------- Bild randlos in die Spielfläche legen ----------
  let gesetzt = null; // { lage, W, H, mass, links, oben, rest }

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
    const f = freieFlaeche(r, 10);
    const b = d.bilder[f.lage];
    const g = r.root.getBoundingClientRect(); const s = r.seite.getBoundingClientRect();
    const seite = { left: s.left - g.left, top: s.top - g.top, height: s.height };
    const gleich = gesetzt && gesetzt.lage === f.lage && gesetzt.W === f.W && gesetzt.H === f.H;
    // Das Bild bleibt stehen, solange die Suchziele frei liegen; es wandert nur, wenn die Aufgabenkarte sie verdeckt oder das Bildende freigibt
    const passt = gleich && (r.root.dataset.zustand === 'geschafft' || (ausserhalb(gesetzt, b, f) <= gesetzt.rest + 12
      && (f.lage !== 'hoch' || gesetzt.oben + b.h * gesetzt.mass > seite.top + 16)));
    if (!passt) {
      bildWechseln(f.lage);
      const a = ausschnitt(b, f, seite);
      gesetzt = { ...a, lage: f.lage, W: f.W, H: f.H, rest: ausserhalb(a, b, f) };
    }
    const { mass, links, oben } = gesetzt;
    const bb = b.b * mass; const bh = b.h * mass;
    Object.assign(bild.style, { left: `${links}px`, top: `${oben}px`, width: `${bb}px`, height: `${bh}px` });

    // Stellen auf den sichtbaren Teil des Bilds begrenzen: nie unter Kopf oder Karte, der Fokusrahmen bleibt ganz im Bild
    const rechts = f.lage === 'quer' ? f.rechts : f.W - 6; const unten = f.lage === 'hoch' ? f.unten : f.H - 6;
    const imBild = ([l, o, re, u]) => {
      const x0 = Math.max(6, links + (l / 100) * bb); const x1 = Math.min(rechts, links + (re / 100) * bb);
      const y0 = Math.max(6, oben + (o / 100) * bh); const y1 = Math.min(unten, oben + (u / 100) * bh);
      return x1 - x0 < 20 || y1 - y0 < 20 ? null : [x0 - links, y0 - oben, x1 - links, y1 - oben];
    };
    const legen = (e, [x0, y0, x1, y1], zugabe = 0) => Object.assign(e.style, { left: `${x0 - zugabe}px`, top: `${y0 - zugabe}px`, width: `${x1 - x0 + 2 * zugabe}px`, height: `${y1 - y0 + 2 * zugabe}px` });
    for (const st of stellen) {
      const zonen = jeLage(st.zonen, f.lage);
      st.teile.forEach((k, i) => {
        const z = zonen[i] && imBild(zonen[i]);
        k.hidden = !z;
        if (z) legen(k, z);
      });
    }
    if (!ring.hidden) { const z = imBild(jeLage(d.dinge[Number(ring.dataset.ding)].ring, f.lage)); if (z) legen(ring, z); }
    if (!gegend.hidden) { const z = imBild(jeLage(jetzt().gegend, f.lage)); if (z) { legen(gegend, [z[0] + links, z[1] + oben, z[2] + links, z[3] + oben]); gegend.classList.toggle('sb-gegend--band', z[2] - z[0] > 2.2 * (z[3] - z[1])); } }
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
  if (ruhig()) r.root.classList.add('ms--ruhig');
  r.root.style.setProperty('--ms-dauer', `${DAUER}ms`);
  return { neu: () => start(r.wirt, rohdaten), ende: () => { beobachter.disconnect(); window.clearTimeout(antwortUhr); } };
}
