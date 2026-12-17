// klasseSachsen · Minispiel Schätzfrage (Format „Grubenschacht“, wiederverwendbar je Ort über daten).
// Bedienung: Eimer ziehen, auf die Skala tippen, Plus/Minus oder Tastatur (Pfeile, Bild auf/ab, Pos1, Ende). Die Gruppe einigt sich,
// bestätigt einmal („Seid ihr euch alle einig?“), dann fällt der Eimer zur echten Tiefe; Rückmeldung nach Abstand, ohne Punkte.
// Davor (Grobkonzept 2.1 „Karte, Orte, Formate“: „alle schätzen gleichzeitig, dann setzen die Gruppen“):
// Schritt „Alle schätzen“: jedes Kind denkt sich eine Zahl, auf 3 sagen alle sie zugleich; erst dann setzt die Gruppe ihren Wert.
// Schnittstelle: start(el, daten) · Ende: CustomEvent "minispiel-fertig" mit detail.item.
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, stopVorlesen, fehltZustand, inhalt, fuellen, freieFlaeche, winken,
} from './gemeinsam.js';
import { SCHAETZFRAGE } from './inhalte.js';
import { AUFKLEBER } from './bilder.js';
import { szeneSchacht, szeneBrunnen, szeneKamelie } from './szenen.js';

let laufendeNummer = 0;

export function start(el, daten = {}) {
  const basis = SCHAETZFRAGE[daten.variante] || SCHAETZFRAGE.grubenschacht;
  const d = inhalt(basis, daten);
  if (!Number.isFinite(d.loesung) || !(d.max > d.min) || d.loesung < d.min || d.loesung > d.max) {
    return fehltZustand(el, 'Schätzfrage');
  }
  laufendeNummer += 1;
  return bauen(el, d, `sf${laufendeNummer}`, daten);
}

function rueckmeldung(schaetzung, d, hoch = false) {
  const t = d.rueck;
  const diff = d.loesung - schaetzung;
  const abstand = Math.abs(diff);
  const anteil = abstand / (d.max - d.min);
  if (abstand === 0) return { titel: t.genau, satz: '', sym: 'haken', nah: true };
  const weit = diff > 0 ? t.weitTiefer : t.weitFlacher;
  const titel = anteil <= 0.05 ? t.ganzKnapp : anteil <= 0.15 ? t.nah : anteil <= 0.3 ? t.richtung : weit;
  const satz = fuellen(diff > 0 ? t.tiefer : t.flacher, { abstand });
  return { titel, satz, sym: anteil <= 0.15 ? 'haken' : (diff > 0) !== hoch ? 'runter' : 'hoch', nah: anteil <= 0.15 };
}

function bauen(el, d, id, rohdaten) {
  const r = rahmen(el, { art: 'schaetzfrage', titel: d.titel, kicker: d.kicker });
  const szene = ({ brunnen: szeneBrunnen, kamelie: szeneKamelie }[d.szene] || szeneSchacht)(id, d.max);
  // Höhe statt Tiefe (Kamelie): Wert w liegt in der Szene bei y = max − w, nach oben wächst der Wert
  const hoch = d.richtung === 'hoch' || d.szene === 'kamelie';
  const vy = (t) => (hoch ? d.max - t : t);
  const ebene = h('div', { class: 'ms-ebene' });
  r.feld.append(szene.svg, ebene);

  let wert = d.start ?? d.min;
  let phase = d.gleichzeitig ? 'schaetzen' : 'leer';
  let ansicht = null; // Abbildung Meter -> Pixel
  let mitteY = Infinity; // Mitte der freien Fläche: darunter steht die Wertpille (hoch) über dem Eimer
  let pilleX = null; // quer: Wertpille rechts neben den Zahlen der Skala, nie über ihnen

  // ---------- Kopf und Tafel ----------
  const tipp = knopf('rund', '', { symbolName: 'tipp', label: 'Tipp anzeigen', on: { click: tippZeigen } });
  r.kopfLinks.append(tipp);
  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));
  const auftragsTexte = () => d.anleitung;
  const kern = [d.anleitung.length - 2];
  if (phase === 'schaetzen') {
    const g = d.gleichzeitig;
    sprechtafel(r, { kicker: g.kicker, frage: d.frage, saetze: g.saetze, kern: [1] });
  } else sprechtafel(r, { frage: d.frage, saetze: auftragsTexte(), kern });

  // ---------- Spielfeld: Marken, Skala, Eimer ----------
  const marken = szene.marken.map((m) => {
    const e = h('p', { class: `ms-marke ms-marke--${m.art || 'geschoss'} ms-marke--${m.seite}`, 'data-wann': m.wann, text: m.text });
    ebene.append(e);
    return { m, e };
  });
  const skalaTexte = [];
  for (let t = d.min; t <= d.max; t += (d.max - d.min > 80 ? 20 : 10)) {
    const e = h('span', { class: 'ms-skala-zahl', 'aria-hidden': 'true', text: `${t} m` });
    ebene.append(e);
    skalaTexte.push({ t, e });
  }
  const skalaFlaeche = h('div', { class: 'ms-skala', 'aria-hidden': 'true' });
  const striche = h('div', { class: 'ms-skala-striche' });
  skalaFlaeche.append(striche);
  ebene.append(skalaFlaeche);
  const abstandBand = h('div', { class: 'ms-abstand', 'aria-hidden': 'true' }, h('span', { class: 'ms-abstand-zahl' }));
  const schaetzLinie = h('div', { class: 'ms-schaetzlinie', 'aria-hidden': 'true' }, h('span', { class: 'ms-schaetzlinie-text' }));
  ebene.append(abstandBand, schaetzLinie);

  const eimer = h('div', { // div statt button: role=slider ist auf button nicht erlaubt (A11Y-043)
    tabindex: '0', class: 'ms-eimer', role: 'slider', 'aria-label': `Eimer: ${d.frage}`, 'aria-orientation': 'vertical',
    'aria-valuemin': d.min, 'aria-valuemax': d.max, html: AUFKLEBER[hoch ? 'bluete' : 'eimer'],
  });
  eimer.style.cursor = 'grab'; // Zeiger zum Ziehen dort, wo das Ziehen verdrahtet ist (unten: pointerdown/pointermove)
  const pille = h('p', { class: 'ms-wertpille', 'aria-hidden': 'true' }, symbol(hoch ? 'hoch' : 'runter'), h('span', { class: 'ms-wertpille-zahl' }));
  ebene.append(pille, eimer);

  // ---------- Leiste ----------
  const quelle = h('p', { class: 'ms-quelle', text: d.quelle });
  const minus = knopf('rund', '', { symbolName: 'minus', label: hoch ? '1 Meter niedriger' : '1 Meter weniger tief', klasse: 'ms-rund--gross' });
  const plus = knopf('rund', '', { symbolName: 'plus', label: hoch ? '1 Meter höher' : '1 Meter tiefer', klasse: 'ms-rund--gross' });
  const anzeige = h('output', { class: 'ms-wert', 'aria-hidden': 'true' });
  const haupt = knopf('haupt', '', { 'data-hauptaktion': true });
  const neben = knopf('neben', 'Noch ändern', { symbolName: 'nochmal', klasse: 'ms-nur-frage', on: { click: zurueck } });
  const regler = h('div', { class: 'ms-regler' }, minus, anzeige, plus);
  const knoepfe = h('div', { class: 'ms-knoepfe' }, neben, haupt);
  r.leiste.append(regler, knoepfe, quelle);

  wiederholen(minus, -1);
  wiederholen(plus, +1);
  haupt.addEventListener('click', hauptaktion);

  // ---------- Werte setzen ----------
  function setze(neu, { ansage = false } = {}) {
    if (phase === 'schaetzen' || phase === 'frage' || phase === 'aufloesung' || phase === 'geschafft') return;
    const alt = wert;
    wert = Math.max(d.min, Math.min(d.max, Math.round(neu)));
    if (wert !== d.min && phase === 'leer') { phase = 'laeuft'; zustand(r, 'laeuft'); }
    if (wert === d.min && phase === 'laeuft') { phase = 'leer'; zustand(r, 'leer'); }
    zeichne(wert);
    knopfStand();
    if (ansage && alt !== wert) ansagen(r, `${wert} ${d.einheit}`);
  }

  function knopfStand() {
    const text = r.root.querySelector('.ms-wert');
    text.replaceChildren(h('b', { text: String(wert) }), h('span', { text: ' m' }));
    eimer.setAttribute('aria-valuenow', String(wert));
    eimer.setAttribute('aria-valuetext', `${wert} ${d.einheit}`);
    minus.disabled = wert <= d.min || phase === 'frage' || phase === 'schaetzen';
    plus.disabled = wert >= d.max || phase === 'frage' || phase === 'schaetzen';
    eimer.setAttribute('aria-disabled', String(phase === 'schaetzen'));
    if (phase === 'schaetzen') {
      haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.gleichzeitig.knopf }), symbol('pfeil'));
      haupt.removeAttribute('aria-disabled');
    } else if (phase === 'leer') {
      haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: 'Schätzung abgeben' }), symbol('pfeil'));
      haupt.setAttribute('aria-disabled', 'true');
    } else if (phase === 'laeuft') {
      haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: 'Schätzung abgeben' }), symbol('pfeil'));
      haupt.removeAttribute('aria-disabled');
    }
  }

  function zeichne(tiefe) {
    if (szene.seilZu) szene.seilZu(vy(tiefe));
    else szene.seil.setAttribute('y2', String(Math.max(szene.seilOben, tiefe - 1)));
    if (!ansicht) return;
    const [x, y] = ansicht.px(szene.schachtX, tiefe);
    eimer.style.transform = `translate(${x}px, ${y}px)`;
    pille.style.transform = `translate(${pilleX === null ? x : pilleX}px, ${y}px)`;
    pille.classList.toggle('ms-wertpille--drueber', y > mitteY);
    pille.querySelector('.ms-wertpille-zahl').textContent = `${Math.round(tiefe)} m`;
  }

  // ---------- Abbildung und Platz (Tafel und Leiste nie über der Skala) ----------
  function ordnen() {
    const W = r.root.clientWidth; const H = r.root.clientHeight;
    if (!W || !H) return;
    const f = freieFlaeche(r);
    // rechts Platz für die Zahlen der Skala, unten für die Beschriftung der Grube
    // oben Platz für den halben Eimer bei 0 m
    const oben = f.oben + 30; const unten = f.unten - (f.lage === 'quer' ? 16 : 4);
    if (unten - oben < 60) return;
    mitteY = (oben + unten) / 2;
    const links = f.links + (f.lage === 'quer' ? 12 : 0);
    const rechts = f.rechts - (f.lage === 'quer' ? Math.min(200, W * 0.14) : 52);
    let k = (unten - oben) / (szene.keyBottom - szene.keyTop);
    k = Math.min(k, (rechts - links) / (szene.rechts - szene.links));
    const hoehe = (szene.keyBottom - szene.keyTop) * k;
    const top = oben + Math.max(0, (unten - oben - hoehe) / 2);
    const vbX = szene.mitteX - (links + rechts) / 2 / k;
    const vbY = szene.keyTop - top / k;
    szene.svg.setAttribute('viewBox', `${vbX} ${vbY} ${W / k} ${H / k}`);
    const pxS = (x, y) => [(x - vbX) * k, (y - vbY) * k];
    ansicht = { k, pxS, px: (x, t) => pxS(x, vy(t)), tiefe: (py) => (hoch ? d.max - (py / k + vbY) : py / k + vbY) };
    r.root.style.setProperty('--ms-m', `${k}px`);
    // Hinweise links des Schachts (Toilette, Grube) enden vor Eimer und Schacht, auch auf schmalen Geräten (auch bei 390 px)
    const schachtLinks = ansicht.pxS(szene.schachtX, 0)[0] - eimer.offsetWidth / 2 - 14;
    for (const { m, e } of marken) {
      let [x, y] = ansicht.pxS(m.x, m.d);
      // am linken Rand nie abgeschnitten: lieber etwas näher an den Eimer als ausgeblendet
      if (m.art === 'hinweis' && m.seite === 'links') x = Math.max(Math.min(x, schachtLinks + 8), e.offsetWidth + 14);
      e.style.transform = `translate(${x}px, ${y}px)`;
      // Marken außerhalb des sichtbaren Ausschnitts (z. B. Elbe auf schmalen Geräten) ausblenden
      const w = e.offsetWidth;
      const li = e.classList.contains('ms-marke--links') ? x - w - 8 : e.classList.contains('ms-marke--mitte') ? x - w / 2 : x;
      e.classList.toggle('ms-marke--aus', li < 6 || li + w > W - 6 || y < f.oben || y > f.unten);
    }
    const [sx0, syA] = ansicht.px(szene.lineal.x0, d.min);
    const [sx1, syB] = ansicht.px(szene.lineal.x1, d.max);
    const sy0 = Math.min(syA, syB); const sy1 = Math.max(syA, syB);
    Object.assign(skalaFlaeche.style, { left: `${sx0 - 14}px`, top: `${sy0 - 10}px`, width: `${Math.max(56, sx1 - sx0 + 28)}px`, height: `${sy1 - sy0 + 20}px` });
    striche.style.setProperty('--ms-meter', `${k}px`);
    striche.style.top = '10px';
    striche.style.height = `${sy1 - sy0}px`;
    const skalaRechts = sx0 - 14 + Math.max(56, sx1 - sx0 + 28);
    for (const { t, e } of skalaTexte) {
      const [, y] = ansicht.px(szene.lineal.x1, t);
      e.style.transform = `translate(${skalaRechts + 6}px, ${y}px)`;
    }
    const zahlBreite = Math.max(0, ...skalaTexte.map(({ e }) => e.offsetWidth));
    pilleX = f.lage === 'quer' ? skalaRechts + 6 + zahlBreite + 12 : null;
    if (phase === 'aufloesung' || phase === 'geschafft') zeigeAbstand(); else zeichne(wert);
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);

  // ---------- Ziehen am Eimer und an der Skala ----------
  let zug = null;
  eimer.addEventListener('pointerdown', (e) => {
    if (phase === 'schaetzen' || phase === 'frage' || phase === 'aufloesung' || phase === 'geschafft' || !ansicht) return;
    const rr = r.root.getBoundingClientRect();
    const [, y] = ansicht.px(szene.schachtX, wert);
    zug = { versatz: e.clientY - rr.top - y };
    eimer.setPointerCapture(e.pointerId);
    eimer.classList.add('ms-eimer--gezogen');
    eimer.style.cursor = 'grabbing';
  });
  eimer.addEventListener('pointermove', (e) => {
    if (!zug) return;
    const rr = r.root.getBoundingClientRect();
    setze(ansicht.tiefe(e.clientY - rr.top - zug.versatz));
  });
  const loslassen = () => { if (zug) { zug = null; eimer.classList.remove('ms-eimer--gezogen'); eimer.style.cursor = 'grab'; ansagen(r, `${wert} ${d.einheit}`); } };
  eimer.addEventListener('pointerup', loslassen);
  eimer.addEventListener('pointercancel', loslassen);
  eimer.addEventListener('keydown', (e) => {
    const v = hoch ? -1 : 1; // hoch: Pfeil nach oben macht den Wert größer
    const schritte = { ArrowDown: v, ArrowRight: 1, ArrowUp: -v, ArrowLeft: -1, PageDown: 5 * v, PageUp: -5 * v };
    if (e.key in schritte) { setze(wert + schritte[e.key], { ansage: false }); e.preventDefault(); }
    else if (e.key === 'Home') { setze(d.min); e.preventDefault(); }
    else if (e.key === 'End') { setze(d.max); e.preventDefault(); }
  });
  let skalaZug = false;
  skalaFlaeche.addEventListener('pointerdown', (e) => {
    if (phase === 'schaetzen' || phase === 'frage' || phase === 'aufloesung' || phase === 'geschafft' || !ansicht) return;
    skalaZug = true;
    skalaFlaeche.setPointerCapture(e.pointerId);
    setze(ansicht.tiefe(e.clientY - r.root.getBoundingClientRect().top));
  });
  skalaFlaeche.addEventListener('pointermove', (e) => { if (skalaZug) setze(ansicht.tiefe(e.clientY - r.root.getBoundingClientRect().top)); });
  skalaFlaeche.addEventListener('pointerup', () => { if (skalaZug) { skalaZug = false; ansagen(r, `${wert} ${d.einheit}`); } });

  function wiederholen(k, schritt) {
    let warte = null; let takt = null;
    const stopp = () => { window.clearTimeout(warte); window.clearInterval(takt); };
    k.addEventListener('pointerdown', (e) => {
      if (k.disabled) return;
      e.preventDefault();
      setze(wert + schritt);
      warte = window.setTimeout(() => { takt = window.setInterval(() => setze(wert + schritt), 90); }, 420);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) k.addEventListener(ev, () => { if (warte) { stopp(); warte = null; ansagen(r, `${wert} ${d.einheit}`); } });
    k.addEventListener('click', (e) => { if (e.detail === 0) setze(wert + schritt, { ansage: true }); });
  }

  // ---------- Ablauf ----------
  function tippZeigen() {
    if (phase === 'aufloesung' || phase === 'geschafft') return;
    const box = h('p', { class: 'ms-tipp' }, symbol('tipp'), h('span', { text: d.tipp.join(' ') }));
    sprechtafel(r, { frage: phase === 'frage' ? d.rueck.einigFrage : d.frage, saetze: phase === 'frage' ? [fuellen(d.rueck.einigSatz, { wert })] : [d.anleitung[d.anleitung.length - 2] || d.anleitung[0]], zusatz: box });
    tipp.setAttribute('aria-pressed', 'true');
    ansagen(r, `Tipp: ${d.tipp.join(' ')}`);
    window.requestAnimationFrame(ordnen);
  }

  function hauptaktion() {
    if (haupt.getAttribute('aria-disabled') === 'true') {
      if (phase === 'leer') { winken(eimer); eimer.focus(); ansagen(r, d.anleitung[d.anleitung.length - 2] || d.anleitung[0]); }
      return;
    }
    if (phase === 'schaetzen') return setzen();
    if (phase === 'laeuft') return fragen();
    if (phase === 'frage') return aufloesen();
    if (phase === 'aufloesung') return einsammeln();
  }

  // Alle haben gleichzeitig geschätzt: jetzt setzt die Gruppe ihren gemeinsamen Wert
  function setzen() {
    phase = 'leer';
    zustand(r, 'leer');
    sprechtafel(r, { kicker: d.gleichzeitig.setzen, frage: d.frage, saetze: auftragsTexte(), kern });
    knopfStand();
    ansagen(r, [d.gleichzeitig.setzen, ...auftragsTexte()].join(' '));
    window.requestAnimationFrame(ordnen);
    eimer.focus();
  }

  function fragen() {
    phase = 'frage';
    zustand(r, 'frage');
    sprechtafel(r, { kicker: d.kicker, frage: d.rueck.einigFrage, saetze: [fuellen(d.rueck.einigSatz, { wert })] });
    haupt.replaceChildren(symbol('haken'), h('span', { class: 'ms-knopf-text', text: 'Ja, abgeben' }));
    knopfStand();
    ansagen(r, [d.rueck.einigFrage, fuellen(d.rueck.einigSatz, { wert })].join(' '));
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  function zurueck() {
    phase = wert === d.min ? 'leer' : 'laeuft';
    zustand(r, phase);
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: auftragsTexte(), kern });
    knopfStand();
    window.requestAnimationFrame(ordnen);
    eimer.focus();
  }

  function aufloesen() {
    phase = 'aufloesung';
    zustand(r, 'aufloesung');
    stopVorlesen();
    const schaetzung = wert;
    const rm = rueckmeldung(schaetzung, d, hoch);
    r.root.dataset.nah = rm.nah ? 'ja' : 'nein';
    const titel = h('span', { class: 'ms-rueck' }, symbol(rm.sym), h('span', { text: rm.titel }));
    sprechtafel(r, { kicker: d.titel, frage: '', saetze: [rm.satz, ...d.aufloesung] });
    r.sprechInhalt.prepend(h('h2', { class: 'ms-frage' }, titel));
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.removeAttribute('aria-disabled');
    eimer.setAttribute('aria-disabled', 'true');
    eimer.tabIndex = -1;
    schaetzLinie.querySelector('.ms-schaetzlinie-text').textContent = `Eure Schätzung: ${schaetzung} m`;
    schaetzLinie.dataset.tiefe = String(schaetzung);
    ansagen(r, `${rm.titel} ${rm.satz} ${d.aufloesung.join(' ')}`);
    window.requestAnimationFrame(() => {
      ordnen();
      fallen(schaetzung, d.loesung);
    });
    haupt.focus();
  }

  function fallen(von, bis) {
    if (ruhig() || von === bis) { zeichne(bis); pille.classList.add('ms-wertpille--loesung'); zeigeAbstand(); return; }
    const t0 = performance.now();
    const schritt = (jetzt) => {
      const t = Math.min(1, (jetzt - t0) / DAUER);
      zeichne(von + (bis - von) * t * t);
      if (t < 1) window.requestAnimationFrame(schritt);
      else { pille.classList.add('ms-wertpille--loesung'); zeigeAbstand(); }
    };
    window.requestAnimationFrame(schritt);
  }

  function zeigeAbstand() {
    if (!ansicht) return;
    const schaetzung = Number(schaetzLinie.dataset.tiefe);
    zeichne(d.loesung);
    pille.querySelector('.ms-wertpille-zahl').textContent = `${d.ungefaehr ? 'rund ' : ''}${d.loesung} m`;
    const [lx, ly] = ansicht.px(szene.schachtX, schaetzung);
    schaetzLinie.style.transform = `translate(${lx}px, ${ly}px)`;
    // Beschriftung links der Linie; reicht der Platz nicht, darunter
    const textBreite = schaetzLinie.firstChild.offsetWidth;
    const eng = lx - 46 - 6 - textBreite < 8;
    // eng: über die Linie, wenn der Eimer darunter hängt, sonst darunter (nie unter dem Eimer)
    const [, loesungY] = ansicht.px(szene.schachtX, d.loesung);
    schaetzLinie.classList.toggle('ms-schaetzlinie--oben', eng && ly <= loesungY);
    schaetzLinie.classList.toggle('ms-schaetzlinie--unten', eng && ly > loesungY);
    // hoch: Lösungspille auf die Seite des Eimers, auf der die Beschriftung der Schätzung nicht steht
    if (pilleX === null && eng) pille.classList.toggle('ms-wertpille--drueber', ly > loesungY);
    const [ax] = ansicht.px(szene.lineal.x0, d.loesung);
    const a0 = Math.min(ly, loesungY); const a1 = Math.max(ly, loesungY);
    Object.assign(abstandBand.style, { left: `${ax - 6}px`, top: `${a0}px`, height: `${Math.max(2, a1 - a0)}px` });
    abstandBand.querySelector('.ms-abstand-zahl').textContent = schaetzung === d.loesung ? 'genau' : `${Math.abs(d.loesung - schaetzung)} m`;
    abstandBand.hidden = false;
    // Geschoss-Schilder, die unter der Beschriftung der Schätzung lägen, treten in der Auflösung zurück
    const tr = schaetzLinie.firstChild.getBoundingClientRect();
    for (const { e: m } of marken) {
      m.classList.remove('ms-marke--verdeckt');
      const mr = m.getBoundingClientRect();
      const ueber = mr.left < tr.right + 4 && mr.right > tr.left - 4 && mr.top < tr.bottom + 2 && mr.bottom > tr.top - 2;
      m.classList.toggle('ms-marke--verdeckt', ueber);
    }
  }

  async function einsammeln() {
    phase = 'geschafft';
    zustand(r, 'geschafft');
    haupt.setAttribute('aria-disabled', 'true');
    const { karte, bild, wieder } = geschafftKarte(d.item, AUFKLEBER[d.item.bild] || AUFKLEBER.eimer, { nochmal: () => start(r.wirt, rohdaten) });
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: karte });
    knoepfe.replaceChildren(wieder);
    regler.hidden = true;
    window.requestAnimationFrame(ordnen);
    await belohnen(bild);
    melden(r.wirt, { ...d.item, spiel: 'schaetzfrage', schaetzung: Number(schaetzLinie.dataset.tiefe), loesung: d.loesung });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.`);
    wieder.focus();
  }

  abstandBand.hidden = true;
  knopfStand();
  zeichne(wert);
  window.requestAnimationFrame(ordnen);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
