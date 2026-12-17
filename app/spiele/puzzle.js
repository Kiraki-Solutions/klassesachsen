// klasseSachsen · Minispiel Puzzle „Drei Herren auf einem Felsen“ (N1, Albrechtsburg Meißen).
// Plan des Burgbergs aus Geodaten Sachsen (DGM1, LoD2; _quelle/spiele/geodaten.py), drei Herren als Spielsteine.
// Bedienung: ziehen (Maus, Finger) oder erst Stein, dann Teil antippen; Tastatur: Tab zum Stein, Leertaste wählt, Pfeile wechseln
// den Teil, Enter legt ab, Esc bricht ab. Rückmeldung je Stein am Ort, Hilfe gestuft, keine Zeitgrenze, keine Punkte.
// Stufe „Klasse 4–6“ oder „Klasse 7–8“ (inhalte.js PUZZLE.stufen): aus daten.stufe, sonst aus der Wahl der Lehrkraft
// (localStorage „klassesachsen-stufe“, gesetzt unter Gruppen und Codes), sonst die Stufe der Beispielklasse 7b (Klasse 7–8, wie dort
// vorgewählt). Die Stufe wählt nur die Lehrkraft; im Spiel gibt es
// keinen Umschalter. Für die Jury: Demo-Schublade der Spiele-Seite.
// Schnittstelle: start(el, daten) · Ende: CustomEvent "minispiel-fertig" mit detail.item.
import {
  h, s, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, winken, mischen,
} from './gemeinsam.js';
import { PUZZLE } from './inhalte.js';
import { AUFKLEBER, siegelSvg } from './bilder.js';
import { PLAN } from './daten/burgberg.js';

// Beschriftungen außerhalb des Felsens, mit Linie zum Gebäude (Einheiten des Plans, 390 × 270); `nah` gilt im engen Ausschnitt
const BESCHRIFTUNG = [
  { marke: 'albrechtsburg', text: 'Albrechtsburg', x: 150, y: 24, nah: [150, 34] },
  { marke: 'dom', text: 'Dom', x: 292, y: 112, nah: [264, 98] },
  { marke: 'bischofsschloss', text: 'Bischofsschloss', x: 300, y: 236, nah: [226, 250] },
  { marke: 'burgkeller', text: 'Burgkeller', x: 64, y: 246, nah: [62, 250] },
];
// Ausschnitte des Plans [x, y, Breite, Höhe]: ganzer Plan mit Elbe, eng um den Felsen für schmale Spielflächen (Ziele bleiben ≥ 64 px)
const AUSSCHNITT = { voll: [0, 0, 390, 270], nah: [12, 20, 280, 244] };

const STUFE_SCHLUESSEL = 'klassesachsen-stufe';
// Stufe der Beispielklasse 7b, solange auf diesem Gerät keine Lehrkraft gewählt hat (lehrkraft-gruppen.html: „Klasse 7–8“ vorgewählt)
const BEISPIEL_STUFE = '7-8';
function stufeLesen(daten) {
  if (daten && PUZZLE.stufen[daten.stufe]) return daten.stufe;
  try {
    const s = window.localStorage.getItem(STUFE_SCHLUESSEL);
    if (PUZZLE.stufen[s]) return s;
  } catch (fehler) {
    console.info('Stufe nicht lesbar, nehme die Beispielklasse', fehler.name);
  }
  return BEISPIEL_STUFE;
}

export function start(el, daten = {}) {
  const roh = inhalt(PUZZLE, daten);
  const stufe = stufeLesen(daten);
  const { stufen, ...grund } = roh;
  const st = (stufen && stufen[stufe]) || {};
  const d = mischen(grund, st);
  d.stufe = stufe;
  const zonen = PLAN && PLAN.zonen;
  if (!zonen || !Array.isArray(d.teile) || d.teile.length < 2 || d.teile.some((t) => !zonen[t.zone])) return fehltZustand(el, 'Puzzle');
  return bauen(el, d, daten);
}

function planSvg() {
  const svg = s('svg', { class: 'pz-svg', viewBox: `0 0 ${PLAN.breite} ${PLAN.hoehe}`, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(s('rect', { class: 'pz-papier', x: 0, y: 0, width: PLAN.breite, height: PLAN.hoehe }));
  PLAN.schichten.forEach((sch, i) => svg.append(s('path', { class: `pz-hoehe pz-h${i}`, d: sch.d, 'fill-rule': 'evenodd' })));
  svg.append(s('path', { class: 'pz-elbe', d: PLAN.elbe, 'fill-rule': 'evenodd' }));
  svg.append(s('path', { class: 'pz-fels', d: PLAN.fels, 'fill-rule': 'evenodd' }));
  const zonen = {};
  for (const [id, z] of Object.entries(PLAN.zonen)) {
    zonen[id] = s('path', { class: `pz-zone pz-zone--${id}`, d: z.d, 'data-zone': id, 'fill-rule': 'evenodd' });
    svg.append(zonen[id]);
  }
  for (const g of PLAN.gebaeude) svg.append(s('path', { class: g.rolle ? 'pz-haus pz-haus--wichtig' : 'pz-haus', d: g.d }));
  const leinen = BESCHRIFTUNG.map((b) => {
    const [mx, my] = PLAN.marken[b.marke];
    const leine = s('line', { class: 'pz-leine', x1: mx, y1: my, x2: b.x, y2: b.y, 'vector-effect': 'non-scaling-stroke' });
    svg.append(leine, s('circle', { class: 'pz-punkt', cx: mx, cy: my, r: 2.6 }));
    return leine;
  });
  return { svg, zonen, leinen };
}

function bauen(el, d, rohdaten) {
  const r = rahmen(el, { art: 'puzzle', titel: d.titel, kicker: d.kicker });
  const plan = h('div', { class: 'pz-plan' });
  const { svg, zonen, leinen } = planSvg();
  const ebene = h('div', { class: 'pz-ebene' });
  plan.append(svg, ebene);
  r.feld.append(plan);
  const namen = BESCHRIFTUNG.map((b) => {
    const e = h('p', { class: 'pz-name', 'aria-hidden': 'true', text: b.text });
    ebene.append(e);
    return e;
  });
  const elbe = h('p', { class: 'pz-name pz-name--wasser', 'aria-hidden': 'true', text: 'Elbe' });
  const nord = h('p', { class: 'pz-nord', 'aria-hidden': 'true' }, symbol('hoch'), h('span', { text: 'N' }));
  ebene.append(elbe, nord);

  // ---------- Kopf, Tafel ----------
  const tipp = knopf('rund', '', { symbolName: 'tipp', label: 'Tipp anzeigen' });
  r.kopfLinks.append(tipp);
  const wer = werIstDran(r);
  wer.setze(d.wer);
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));
  const anleitung = () => sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.anleitung, kern: d.kern || [1] });
  anleitung();

  // ---------- Ziele und Steine ----------
  const ziele = new Map();
  for (const t of d.teile) {
    const z = PLAN.zonen[t.zone];
    const ziel = h('button', { type: 'button', class: 'pz-ziel', 'data-zone': t.zone, 'aria-label': t.ort },
      h('span', { class: 'pz-ziel-loch', 'aria-hidden': 'true' }), h('span', { class: 'pz-marke', 'aria-hidden': 'true' }));
    ziel.dataset.x = String(z.mitte[0]);
    ziel.dataset.y = String(z.mitte[1]);
    ebene.append(ziel);
    ziele.set(t.zone, ziel);
  }
  // Hauptaktion, solange gelegt wird: die Steine der drei Herren; danach „Fundstück einsammeln“
  const ablage = h('div', { class: 'pz-ablage', role: 'group', 'aria-label': 'Die drei Herren', 'data-hauptaktion': '' });
  const steine = new Map();
  const reihenfolge = [...d.teile].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  for (const t of reihenfolge) {
    const stein = h('button', { type: 'button', class: 'pz-stein', 'data-teil': t.id, 'aria-pressed': 'false', 'aria-label': `${t.name}: wählen und auf seinen Teil legen` },
      h('span', { class: 'pz-siegel', html: siegelSvg(t.zeichen || t.id) }), h('span', { class: 'pz-stein-name', text: t.name }));
    ablage.append(stein);
    steine.set(t.id, stein);
    stein.style.cursor = 'grab'; // Zeiger zum Ziehen dort, wo das Ziehen verdrahtet ist (unten: pointerdown/pointermove)
  }
  const quelle = h('p', { class: 'ms-quelle', text: d.quelle });
  const haupt = knopf('haupt', 'Fundstück einsammeln', { symbolName: 'beutel', 'data-hauptaktion': true, klasse: 'pz-einsammeln' });
  haupt.hidden = true;
  const knoepfe = h('div', { class: 'ms-knoepfe' }, haupt);
  r.root.dataset.stufe = d.stufe;
  if (d.namen === false) r.root.dataset.ohneNamen = 'ja';
  r.leiste.append(ablage, knoepfe, quelle);

  const fehler = Object.fromEntries(d.teile.map((t) => [t.id, 0]));
  const tippStufe = Object.fromEntries(d.teile.map((t) => [t.id, 0]));
  const gelegt = new Set();
  let gewaehlt = null;

  const teilVon = (id) => d.teile.find((t) => t.id === id);
  const offen = () => d.teile.filter((t) => !gelegt.has(t.id));

  // ---------- Platz für den Plan (nie unter Tafel oder Leiste) ----------
  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    const { oben, unten, links, rechts } = freieFlaeche(r, 10);
    // Ganzer Plan, solange er breit genug ist; sonst eng um den Felsen, damit die Ziele groß und getrennt bleiben
    const passt = (a) => { const v = a[2] / a[3]; let b = rechts - links; let hh = b / v; if (hh > unten - oben) { hh = Math.max(0, unten - oben); b = hh * v; } return { b, hh }; };
    let a = AUSSCHNITT.voll; let m = passt(a);
    const eng = m.b < 560;
    if (eng) { a = AUSSCHNITT.nah; m = passt(a); }
    const { b, hh } = m;
    r.root.dataset.ausschnitt = eng ? 'nah' : 'voll';
    svg.setAttribute('viewBox', a.join(' '));
    Object.assign(plan.style, { left: `${links + (rechts - links - b) / 2}px`, top: `${oben + (unten - oben - hh) / 2}px`, width: `${b}px`, height: `${hh}px` });
    const k = b / a[2];
    r.root.style.setProperty('--pz-masstab', String(k));
    if (b < 240) r.root.dataset.planKlein = 'ja'; else delete r.root.dataset.planKlein;
    const px = (x, y) => [(x - a[0]) * k, (y - a[1]) * k];
    const setze = (el, x, y) => {
      const [l, t] = px(x, y);
      const halb = el.offsetWidth / 2;
      el.style.left = `${Math.max(halb + 4, Math.min(b - halb - 4, l))}px`;
      el.style.top = `${t}px`;
    };
    BESCHRIFTUNG.forEach((bes, i) => {
      const [x, y] = eng ? bes.nah : [bes.x, bes.y];
      setze(namen[i], x, y);
      leinen[i].setAttribute('x2', x); leinen[i].setAttribute('y2', y);
    });
    elbe.hidden = eng;
    if (!eng) setze(elbe, 352, 70);
    for (const ziel of ziele.values()) {
      const [l, t] = px(Number(ziel.dataset.x), Number(ziel.dataset.y));
      ziel.style.left = `${l}px`; ziel.style.top = `${t}px`;
    }
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);

  // ---------- Wählen, Ablegen ----------
  function waehlen(id) {
    if (gelegt.has(id) || r.root.dataset.zustand === 'aufloesung' || r.root.dataset.zustand === 'geschafft') return;
    if (gewaehlt === id) { abwaehlen(); return; }
    abwaehlen(false);
    gewaehlt = id;
    steine.get(id).setAttribute('aria-pressed', 'true');
    r.root.classList.add('pz--gewaehlt');
    for (const [zone, ziel] of ziele) if (!ziel.classList.contains('pz-ziel--belegt')) ziel.classList.add('pz-ziel--bereit'), ziel.setAttribute('aria-label', `${teilVon(id).name} hierher legen: ${d.teile.find((t) => t.zone === zone).ort}`);
    if (r.root.dataset.zustand === 'leer') zustand(r, 'laeuft');
    ansagen(r, `${teilVon(id).name} gewählt. Wählt jetzt einen Teil des Felsens.`);
  }

  function abwaehlen(fokusZurueck = false) {
    if (!gewaehlt) return;
    const stein = steine.get(gewaehlt);
    stein.setAttribute('aria-pressed', 'false');
    r.root.classList.remove('pz--gewaehlt');
    for (const [zone, ziel] of ziele) {
      ziel.classList.remove('pz-ziel--bereit');
      if (!ziel.classList.contains('pz-ziel--belegt')) ziel.setAttribute('aria-label', d.teile.find((t) => t.zone === zone).ort);
    }
    gewaehlt = null;
    if (fokusZurueck) stein.focus();
  }

  function marke(ziel, text, sym, art) {
    const m = ziel.querySelector('.pz-marke');
    m.replaceChildren(symbol(sym), h('span', { text }));
    m.dataset.art = art;
    ziel.classList.remove('pz-ziel--nein');
    void ziel.offsetWidth;
    if (art === 'nein') {
      ziel.classList.add('pz-ziel--nein');
      window.setTimeout(() => ziel.classList.remove('pz-ziel--nein'), 1600);
    }
  }

  function ablegen(id, zone) {
    const t = teilVon(id);
    const ziel = ziele.get(zone);
    if (!t || !ziel || ziel.classList.contains('pz-ziel--belegt')) return;
    const stein = steine.get(id);
    if (t.zone === zone) {
      abwaehlen();
      platzieren(t);
      marke(ziel, 'Passt', 'haken', 'ja');
      sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: t.richtig });
      ansagen(r, t.richtig.join(' '));
      winken(wer.chip);
      if (!offen().length) { window.setTimeout(aufloesen, ruhig() ? 0 : DAUER); return; }
      const naechster = steine.get(offen().sort((a, b) => a.name.localeCompare(b.name, 'de'))[0].id);
      naechster.focus();
      return;
    }
    fehler[id] += 1;
    const n = fehler[id];
    // Hilfe gestuft: ab tippAb Fehlern der erste Tipp, einen Fehler später der zweite mit leuchtendem Teil
    const ab = Math.max(1, Number(d.tippAb) || 1);
    const saetze = n < ab ? d.falsch : n === ab ? [d.falsch[0], t.tipps[0]] : [t.tipps[1]];
    if (n > ab) zeigeZiel(t.zone);
    marke(ziel, 'Noch nicht', 'nochmal', 'nein');
    zurueck(stein);
    abwaehlen();
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze });
    ansagen(r, saetze.join(' '));
    stein.focus();
  }

  function platzieren(t) {
    const ziel = ziele.get(t.zone);
    gelegt.add(t.id);
    ziel.classList.add('pz-ziel--belegt');
    ziel.classList.remove('pz-ziel--zeigen');
    ziel.setAttribute('aria-disabled', 'true');
    ziel.setAttribute('aria-label', `${t.ort}: ${t.name}, passt`);
    ziel.prepend(h('span', { class: 'pz-siegel pz-siegel--gelegt', 'aria-hidden': 'true', html: siegelSvg(t.zeichen || t.id) }),
      h('span', { class: 'pz-ziel-name', 'aria-hidden': 'true', text: t.name }));
    zonen[t.zone].classList.add('pz-zone--gelegt');
    steine.get(t.id).hidden = true;
  }

  function zeigeZiel(zone) {
    const ziel = ziele.get(zone);
    if (ziel && !ziel.classList.contains('pz-ziel--belegt')) ziel.classList.add('pz-ziel--zeigen');
  }

  function zurueck(stein) {
    stein.style.transform = '';
    stein.classList.remove('pz-stein--zieht');
    stein.style.cursor = 'grab';
    if (!ruhig()) winken(stein);
  }

  // Tippen: Stein, dann Ziel
  for (const [id, stein] of steine) {
    stein.addEventListener('click', (e) => { if (zugBeendet) { zugBeendet = false; e.preventDefault(); return; } waehlen(id); });
    stein.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { abwaehlen(true); e.preventDefault(); }
      if ((e.key === 'Enter' || e.key === ' ') && gewaehlt !== id) {
        e.preventDefault();
        waehlen(id);
        const erstes = [...ziele.values()].find((z) => !z.classList.contains('pz-ziel--belegt'));
        if (erstes) erstes.focus();
      }
    });
  }
  const freieZiele = () => [...ziele.values()].filter((z) => !z.classList.contains('pz-ziel--belegt'));
  for (const [zone, ziel] of ziele) {
    ziel.addEventListener('click', () => {
      if (ziel.classList.contains('pz-ziel--belegt')) return;
      if (!gewaehlt) {
        const erster = steine.get(offen()[0].id);
        winken(erster);
        ansagen(r, 'Wählt zuerst einen Herrn.');
        return;
      }
      ablegen(gewaehlt, zone);
    });
    ziel.addEventListener('keydown', (e) => {
      const liste = freieZiele();
      const i = liste.indexOf(ziel);
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key) && liste.length) {
        const schritt = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        liste[(i + schritt + liste.length) % liste.length].focus();
        e.preventDefault();
      }
      if (e.key === 'Escape') { abwaehlen(true); e.preventDefault(); }
    });
  }
  r.root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && gewaehlt) abwaehlen(true); });

  // Ziehen (Maus, Finger, Stift); Fangbereich: ganzer Teil des Felsens oder 70 px um das Ziel
  let zug = null;
  let zugBeendet = false;
  for (const [id, stein] of steine) {
    stein.addEventListener('pointerdown', (e) => {
      if (gelegt.has(id) || e.button > 0) return;
      zug = { id, stein, x: e.clientX, y: e.clientY, aktiv: false, pid: e.pointerId };
      // sofort fangen, damit schnelle Bewegungen den Stein nicht verlieren
      try { stein.setPointerCapture(e.pointerId); } catch (fehler) { console.info('Zeiger nicht gefangen', fehler.name); }
    });
    stein.addEventListener('pointermove', (e) => {
      if (!zug || zug.stein !== stein) return;
      const dx = e.clientX - zug.x; const dy = e.clientY - zug.y;
      if (!zug.aktiv && Math.hypot(dx, dy) > 8) {
        zug.aktiv = true;
        stein.classList.add('pz-stein--zieht');
        stein.style.cursor = 'grabbing';
        if (gewaehlt !== id) waehlen(id);
      }
      if (zug.aktiv) stein.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
    });
    const ende = (e) => {
      if (!zug || zug.stein !== stein) return;
      const z = zug; zug = null;
      if (!z.aktiv) return;
      zugBeendet = true;
      window.setTimeout(() => { zugBeendet = false; }, 0);
      stein.classList.remove('pz-stein--zieht');
      stein.style.cursor = 'grab';
      const zone = trefferZone(e.clientX, e.clientY);
      stein.style.transform = '';
      if (zone && e.type === 'pointerup') ablegen(id, zone);
      else { zurueck(stein); abwaehlen(); }
    };
    stein.addEventListener('pointerup', ende);
    stein.addEventListener('pointercancel', ende);
  }

  function trefferZone(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      const z = el.getAttribute && el.getAttribute('data-zone');
      if (z && ziele.has(z) && !ziele.get(z).classList.contains('pz-ziel--belegt')) return z;
    }
    let best = null; let abstand = 70;
    for (const [zone, ziel] of ziele) {
      if (ziel.classList.contains('pz-ziel--belegt')) continue;
      const b = ziel.getBoundingClientRect();
      const a = Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y);
      if (a < abstand) { abstand = a; best = zone; }
    }
    return best;
  }

  // ---------- Hilfe gestuft ----------
  tipp.addEventListener('click', () => {
    const st = r.root.dataset.zustand;
    if (st === 'aufloesung' || st === 'geschafft') return;
    const t = gewaehlt ? teilVon(gewaehlt) : offen()[0];
    if (!t) return;
    const stufe = Math.min(tippStufe[t.id], t.tipps.length - 1);
    tippStufe[t.id] += 1;
    if (stufe >= t.tipps.length - 1) zeigeZiel(t.zone);
    const box = h('p', { class: 'ms-tipp' }, symbol('tipp'), h('span', { text: `${t.name}: ${t.tipps[stufe]}` }));
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [], zusatz: box });
    ansagen(r, `Tipp zum ${t.name}: ${t.tipps[stufe]}`);
  });

  // ---------- Auflösung, Belohnung ----------
  function aufloesen() {
    zustand(r, 'aufloesung');
    r.root.classList.add('pz--fertig');
    sprechtafel(r, { kicker: d.titel, frage: d.aufloesungTitel, saetze: d.aufloesung });
    ablage.hidden = true;
    ablage.removeAttribute('data-hauptaktion');
    haupt.hidden = false;
    tipp.setAttribute('aria-disabled', 'true');
    ansagen(r, `${d.aufloesungTitel} ${d.aufloesung.join(' ')}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  haupt.addEventListener('click', async () => {
    if (r.root.dataset.zustand !== 'aufloesung') return;
    zustand(r, 'geschafft');
    const { karte, bild, wieder } = geschafftKarte(d.item, AUFKLEBER[d.item.bild] || AUFKLEBER.felsen, { nochmal: () => start(r.wirt, rohdaten) });
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: karte });
    knoepfe.replaceChildren(wieder);
    window.requestAnimationFrame(ordnen);
    await belohnen(bild);
    melden(r.wirt, { ...d.item, spiel: 'puzzle' });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.`);
    wieder.focus();
  });

  // Stufe 4–6: Beispiel-Herr liegt schon (zählt als gelegt, Marke „Beispiel“)
  for (const id of d.vorgelegt || []) {
    const t = teilVon(id);
    if (!t) continue;
    platzieren(t);
    marke(ziele.get(t.zone), 'Beispiel', 'haken', 'ja');
  }

  window.requestAnimationFrame(ordnen);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
