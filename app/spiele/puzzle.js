// klasseSachsen · Minispiel Puzzle „Drei Herren auf einem Felsen“ (N1, Albrechtsburg Meißen).
// Plan des Burgbergs aus Geodaten Sachsen (DGM1, LoD2; _quelle/spiele/geodaten.py), drei Herren als Spielsteine.
// Bedienung: ziehen (Maus, Finger) oder erst Stein, dann Teil antippen (die ganze Fläche zählt); Tastatur: Tab zum Stein, Leertaste
// wählt, Pfeile wechseln den Teil, Enter legt ab, Esc bricht ab. Rückmeldung je Stein am Ort, Hilfe gestuft, keine Zeitgrenze, keine Punkte.
// Hinweisliste (20.12.2026): je Herr ein Satz, aus dem die Gruppe mit dem Plan schließt, wer wo wohnte; sie bleibt stehen, bis alle drei
// zu Hause sind. Nach jedem richtigen Zug zeigt der Plan den Namen der Bauten in diesem Teil.
// Stufe „Klasse 4–6“ oder „Klasse 7–8“ (inhalte.js PUZZLE.stufen): aus daten.stufe, sonst aus der Wahl der Lehrkraft
// (localStorage „klassesachsen-stufe“, gesetzt unter Gruppen und Codes), sonst die Stufe der Beispielklasse 7b (Klasse 7–8, wie dort
// vorgewählt). Die Stufe wählt nur die Lehrkraft; im Spiel gibt es
// keinen Umschalter. Für die Jury: Demo-Schublade der Spiele-Seite.
// Schnittstelle: start(el, daten) · Ende: CustomEvent "minispiel-fertig" mit detail.item.
import {
  h, s, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, winken, mischen, zwischenstand, fuellen,
} from './gemeinsam.js';
import { PUZZLE } from './inhalte.js';
import { AUFKLEBER, siegelSvg } from './bilder.js';
import { PLAN } from './daten/burgberg.js';

// Beschriftungen außerhalb des Felsens, mit Linie zum Gebäude (Einheiten des Plans, 390 × 270); `nah` gilt im engen Ausschnitt,
// `zone`: in Stufe 7–8 erscheint der Name, sobald der Herr dieses Teils zu Hause ist
const BESCHRIFTUNG = [
  { marke: 'albrechtsburg', zone: 'markgraf', text: 'Albrechtsburg', x: 150, y: 24, nah: [150, 34] },
  { marke: 'dom', zone: 'bischof', text: 'Dom', x: 292, y: 112, nah: [272, 88] },
  { marke: 'bischofsschloss', zone: 'bischof', text: 'Bischofsschloss', x: 300, y: 236, nah: [226, 250] },
  { marke: 'burgkeller', zone: 'burggraf', text: 'Burgkeller', x: 64, y: 246, nah: [62, 250] },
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
  const punkte = [];
  const leinen = BESCHRIFTUNG.map((b) => {
    const [mx, my] = PLAN.marken[b.marke];
    const leine = s('line', { class: 'pz-leine', x1: mx, y1: my, x2: b.x, y2: b.y, 'vector-effect': 'non-scaling-stroke' });
    const punkt = s('circle', { class: 'pz-punkt', cx: mx, cy: my, r: 2.6 });
    punkte.push(punkt);
    svg.append(leine, punkt);
    return leine;
  });
  return { svg, zonen, leinen, punkte };
}

function bauen(el, d, rohdaten) {
  const r = rahmen(el, { art: 'puzzle', titel: d.titel, kicker: d.kicker });
  const plan = h('div', { class: 'pz-plan' });
  const { svg, zonen, leinen, punkte } = planSvg();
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
  // Legende: erklärt Ablageplätze, Grenzen und
  // Bauten, ohne zu verraten, welcher Herr wohin gehört (Stufe 7–8 liest den Plan ohne Gebäudenamen)
  const eintrag = (art, text, rest = '') => h('li', {}, h('span', { class: `pz-legende-zeichen pz-legende-zeichen--${art}`, 'aria-hidden': 'true' }),
    h('span', {}, text, rest ? h('span', { class: 'pz-legende-lang', text: rest }) : null));
  const legende = h('ul', { class: 'pz-legende', 'aria-label': 'Legende' },
    eintrag('ziel', 'Platz', ' für einen Herrn'), eintrag('grenze', 'Grenze', ' der drei Teile'), eintrag('bau', 'Große Bauten'));
  ebene.append(elbe, nord, legende);

  // ---------- Kopf, Tafel ----------
  const tipp = knopf('rund', '', { symbolName: 'tipp', label: 'Tipp anzeigen' });
  r.kopfLinks.append(tipp);
  // Fortschritt statt fester Aufschrift „Wer ist dran?“; in der Station steht der Tipp daneben auf der Karte (dort liegt der Spielkopf im Menü)
  const wer = werIstDran(r);
  const fortschritt = () => wer.setze(`${gelegt.size} von ${d.teile.length} zu Hause`);
  const zeile = h('div', { class: 'pz-zeile' });
  if (r.seite.contains(wer.chip)) {
    r.seite.prepend(zeile);
    zeile.append(wer.chip, knopf('neben', 'Tipp', { symbolName: 'tipp', klasse: 'pz-tipp', on: { click: () => tipp.click() } }));
  }
  r.sprech.prepend(vorleseKnopf(() => (spuren.hidden ? r.sprechInhalt : r.tafel), 'Text vorlesen'));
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
  // Hinweisliste: ein Kästchen je Herr, abgehakt, sobald er zu Hause ist. Auf sehr kleinem Plan (ohne Namen) gilt die Fassung mit Richtung.
  const spuren = h('ul', { class: 'pz-spuren', 'aria-label': 'Hinweise zu den Herren' });
  const spurZeile = new Map();
  for (const t of reihenfolge.filter((x) => x.spur)) {
    const zeileSpur = h('li', { class: 'pz-spur', 'data-teil': t.id }, h('span', { class: 'pz-spur-kasten', 'aria-hidden': 'true' }),
      h('span', { class: 'pz-spur-text' }, h('b', { text: `${t.name}:` }), ' ',
      h('span', { class: 'pz-spur-lang', text: t.spur }), h('span', { class: 'pz-spur-klein', text: t.spurKlein || t.spur })), h('span', { class: 'ms-sr' }));
    spuren.append(zeileSpur);
    spurZeile.set(t.id, zeileSpur);
  }
  spuren.hidden = !spurZeile.size;
  r.tafel.append(spuren);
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
  const tippStand = Object.fromEntries(d.teile.map((t) => [t.id, -1])); // höchster gezeigter Tipp, gilt für Fehler und Knopf gemeinsam
  const gelegt = new Set();
  let gewaehlt = null;
  let zuletztFalsch = null;

  const teilVon = (id) => d.teile.find((t) => t.id === id);
  const teilDort = (zone) => d.teile.find((t) => t.zone === zone);
  const offen = () => reihenfolge.filter((t) => !gelegt.has(t.id));
  fortschritt();

  // ---------- Platz für den Plan (nie unter Tafel oder Leiste) ----------
  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    const flaeche = freieFlaeche(r, 10, 300);
    const { oben, links, rechts } = flaeche;
    let { unten } = flaeche;
    // Ganzer Plan, solange er breit genug ist; sonst eng um den Felsen, damit die Ziele groß und getrennt bleiben
    const passt = (a) => { const v = a[2] / a[3]; let b = rechts - links; let hh = b / v; if (hh > unten - oben) { hh = Math.max(0, unten - oben); b = hh * v; } return { b, hh }; };
    let a = AUSSCHNITT.voll; let m = passt(a);
    const eng = m.b < 560;
    r.root.dataset.ausschnitt = eng ? 'nah' : 'voll';
    delete r.root.dataset.planKlein;
    if (eng) {
      // Enger Ausschnitt: die Legende liegt als Zeile unter dem Plan und verdeckt keinen Namen; ihr Platz geht zuerst ab
      a = AUSSCHNITT.nah;
      plan.style.width = `${rechts - links}px`;
      if (legende.offsetHeight) unten -= legende.offsetHeight + 8;
      m = passt(a);
      if (m.b < 240) { r.root.dataset.planKlein = 'ja'; unten = flaeche.unten; m = passt(a); }
    }
    const { b, hh } = m;
    svg.setAttribute('viewBox', a.join(' '));
    const frei = Math.max(0, unten - oben - hh);
    Object.assign(plan.style, { width: `${b}px`, left: `${links + (rechts - links - b) / 2}px`, top: `${oben + frei / 2}px`, height: `${hh}px` });
    const k = b / a[2];
    r.root.style.setProperty('--pz-masstab', String(k));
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
    for (const z of ziele.values()) z.classList.remove('pz-ziel--erst');
    steine.get(id).setAttribute('aria-pressed', 'true');
    spurZeigen(id);
    r.root.classList.add('pz--gewaehlt');
    for (const [zone, ziel] of ziele) if (!ziel.classList.contains('pz-ziel--belegt')) ziel.classList.add('pz-ziel--bereit'), ziel.setAttribute('aria-label', `${teilVon(id).name} hierher legen: ${d.teile.find((t) => t.zone === zone).ort}`);
    if (r.root.dataset.zustand === 'leer') zustand(r, 'laeuft');
    ansagen(r, `${teilVon(id).name} gewählt. Wählt jetzt einen Teil des Felsens.`);
  }

  /** Hinweis des gewählten Herrn hervorheben; nach einem falschen Zug bleibt er markiert („Lest seinen Hinweis.“). */
  function spurZeigen(id) {
    for (const [name, zeileSpur] of spurZeile) zeileSpur.classList.toggle('pz-spur--an', name === id);
  }

  function abwaehlen(fokusZurueck = false) {
    if (!gewaehlt) return;
    const stein = steine.get(gewaehlt);
    stein.setAttribute('aria-pressed', 'false');
    spurZeigen(null);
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
      spurZeigen(null);
      platzieren(t);
      zwischenstand(rohdaten, { gelegt: [...gelegt] });
      marke(ziel, 'Passt', 'haken', 'ja');
      const weiter = offen().length ? [d.wer] : [];
      sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [...t.richtig, ...weiter], kern: [0, 1] });
      ansagen(r, [...t.richtig, `${gelegt.size} von ${d.teile.length} zu Hause.`, ...weiter].join(' '));
      winken(wer.chip);
      if (!offen().length) { window.setTimeout(aufloesen, ruhig() ? 0 : DAUER); return; }
      steine.get(offen()[0].id).focus();
      return;
    }
    fehler[id] += 1;
    zuletztFalsch = id;
    const n = fehler[id];
    // Hilfe gestuft: erst sagen, was an der falschen Stelle steht; ab tippAb Fehlern der erste Tipp, einen Fehler später der zweite
    // mit leuchtendem Teil. Ein schon gezeigter Tipp springt nie auf den vorigen zurück.
    const ab = Math.max(1, Number(d.tippAb) || 1);
    const dort = teilDort(zone).nein;
    const woanders = d.falsch.map((satz) => fuellen(satz, { herr: t.name }));
    if (n >= ab) tippStand[id] = Math.min(t.tipps.length - 1, Math.max(tippStand[id], n - ab));
    const letzter = tippStand[id] >= t.tipps.length - 1;
    const saetze = n < ab ? [dort, ...woanders] : letzter ? [t.tipps[t.tipps.length - 1]] : [dort, t.tipps[tippStand[id]]];
    if (n >= ab && letzter) zeigeZiel(t.zone);
    marke(ziel, 'Noch nicht', 'nochmal', 'nein');
    zurueck(stein);
    abwaehlen();
    spurZeigen(id);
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
    const spur = spurZeile.get(t.id);
    if (spur) {
      spur.classList.add('pz-spur--zuhause');
      spur.querySelector('.pz-spur-kasten').replaceChildren(symbol('haken'));
      spur.querySelector('.ms-sr').textContent = ' Zu Hause.';
    }
    // Namen der Bauten in diesem Teil zeigen (Stufe 7–8: vorher ohne Namen); Platz braucht eine neue Messung
    BESCHRIFTUNG.forEach((b, i) => { if (b.zone === t.zone) for (const teil of [namen[i], leinen[i], punkte[i]]) teil.classList.add('pz-offen'); });
    fortschritt();
    window.requestAnimationFrame(ordnen);
  }

  function zeigeZiel(zone) {
    for (const z of ziele.values()) z.classList.remove('pz-ziel--zeigen'); // es leuchtet immer nur ein Teil
    const ziel = ziele.get(zone);
    if (ziel && !ziel.classList.contains('pz-ziel--belegt')) ziel.classList.add('pz-ziel--zeigen');
  }

  function zurueck(stein) {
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
  // Platz oder die ganze Fläche des Teils antippen (wie beim Ziehen)
  function teilTippen(zone) {
    const ziel = ziele.get(zone);
    if (ziel.classList.contains('pz-ziel--belegt')) return;
    if (!gewaehlt) {
      winken(steine.get(offen()[0].id));
      for (const z of ziele.values()) z.classList.remove('pz-ziel--erst');
      ziel.classList.add('pz-ziel--erst'); // angetipptes Ziel bleibt markiert, bis ein Herr gewählt ist
      ansagen(r, 'Wählt zuerst einen Herrn.');
      return;
    }
    ablegen(gewaehlt, zone);
  }
  for (const zone of ziele.keys()) zonen[zone].addEventListener('click', () => teilTippen(zone));
  for (const [zone, ziel] of ziele) {
    ziel.addEventListener('click', () => teilTippen(zone));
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

  // Ziehen (Maus, Finger, Stift); Fangbereich: ganzer Teil des Felsens oder 70 px um das Ziel. Gezogen wird ein Abbild des Steins über
  // Karte und Plan: die Karte rollt auf kleinen Handys und schnitt den Stein vorher an ihrem Rand ab.
  let zug = null;
  let zugBeendet = false;
  function griffSetzen(z, e) {
    const b = r.root.getBoundingClientRect();
    z.px = e.clientX;
    z.py = e.clientY - (e.pointerType === 'touch' ? 30 : 0); // über dem Finger, damit man den Stein sieht
    z.griff.style.left = `${z.px - b.left - r.root.clientLeft}px`;
    z.griff.style.top = `${z.py - b.top - r.root.clientTop}px`;
    ueberZone(trefferZone(z.px, z.py));
  }
  function ueberZone(zone) {
    for (const [name, pfad] of Object.entries(zonen)) pfad.classList.toggle('pz-zone--ueber', name === zone);
  }
  /** Abbild wegnehmen: nach einem falschen Zug fliegt es zum Stein zurück. */
  function griffWeg(z, zurueckfliegen) {
    ueberZone(null);
    z.stein.classList.remove('pz-stein--zieht');
    const { griff } = z;
    if (!griff) return;
    const ziel = z.stein.querySelector('.pz-siegel').getBoundingClientRect();
    if (!zurueckfliegen || ruhig() || !ziel.width) { griff.remove(); return; }
    const weg = `translate(${ziel.left + ziel.width / 2 - z.px}px, ${ziel.top + ziel.height / 2 - z.py}px)`;
    griff.animate([{ transform: 'none' }, { transform: weg }], { duration: Math.min(DAUER, 240), easing: 'ease-out' }).onfinish = () => griff.remove();
  }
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
        stein.style.cursor = 'grabbing';
        if (gewaehlt !== id) waehlen(id);
        zug.griff = h('span', { class: 'pz-griff', 'data-teil': id, 'aria-hidden': 'true' }, stein.querySelector('.pz-siegel').cloneNode(true));
        r.root.append(zug.griff);
        stein.classList.add('pz-stein--zieht');
      }
      if (zug.aktiv) griffSetzen(zug, e);
    });
    const ende = (e) => {
      if (!zug || zug.stein !== stein) return;
      const z = zug; zug = null;
      if (!z.aktiv) return;
      zugBeendet = true;
      window.setTimeout(() => { zugBeendet = false; }, 0);
      stein.style.cursor = 'grab';
      if (e.type === 'pointerup') griffSetzen(z, e);
      const zone = e.type === 'pointerup' ? trefferZone(z.px, z.py) : null;
      if (zone) ablegen(id, zone);
      else { zurueck(stein); abwaehlen(); }
      griffWeg(z, !gelegt.has(id));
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
    // Tipp zum gewählten Herrn, sonst zu dem, der zuletzt falsch lag, sonst zum ersten offenen
    const t = teilVon(gewaehlt || (zuletztFalsch && !gelegt.has(zuletztFalsch) ? zuletztFalsch : (offen()[0] || {}).id));
    if (!t) return;
    const stufe = Math.min(tippStand[t.id] + 1, t.tipps.length - 1);
    tippStand[t.id] = stufe;
    if (stufe >= t.tipps.length - 1) zeigeZiel(t.zone);
    winken(steine.get(t.id));
    const box = h('p', { class: 'ms-tipp' }, symbol('tipp'), h('span', { text: `${t.name}: ${t.tipps[stufe]}` }));
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [], zusatz: box });
    ansagen(r, `Tipp zum ${t.name}: ${t.tipps[stufe]}`);
  });

  // ---------- Auflösung, Belohnung ----------
  function aufloesen() {
    zwischenstand(rohdaten, null);
    zustand(r, 'aufloesung');
    r.root.classList.add('pz--fertig');
    spuren.hidden = true;
    (zeile.isConnected ? zeile : wer.chip).hidden = true; // „Alle drei Herren sind zu Hause.“ steht jetzt als Überschrift da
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
    const { karte, bild, wieder, weiter } = geschafftKarte(d.item, AUFKLEBER[d.item.bild] || AUFKLEBER.felsen, { nochmal: () => start(r.wirt, rohdaten), weiter: rohdaten.weiter });
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: karte });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    window.requestAnimationFrame(ordnen);
    await belohnen(bild);
    melden(r.wirt, { ...d.item, spiel: 'puzzle' });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  });

  // Stufe 4–6: Beispiel-Herr liegt schon (zählt als gelegt, Marke „Beispiel“)
  for (const id of d.vorgelegt || []) {
    const t = teilVon(id);
    if (!t) continue;
    platzieren(t);
    marke(ziele.get(t.zone), 'Beispiel', 'haken', 'ja');
  }

  // Zwischenstand: schon gelegte Herren liegen wieder; „Neu anfangen“ verwirft ihn
  const alt = zwischenstand(rohdaten);
  const zurueckGelegt = ((alt && alt.gelegt) || []).filter((id) => teilVon(id) && !gelegt.has(id));
  if (zurueckGelegt.length && zurueckGelegt.length < d.teile.length) {
    for (const id of zurueckGelegt) { platzieren(teilVon(id)); marke(ziele.get(teilVon(id).zone), 'Passt', 'haken', 'ja'); }
    zustand(r, 'laeuft');
    const neu = knopf('neben', 'Neu anfangen', { symbolName: 'nochmal', on: { click: () => { zwischenstand(rohdaten, null); start(r.wirt, rohdaten); } } });
    const box = h('div', { class: 'ms-tipp ms-weiter' }, h('span', { text: `Weiter, wo ihr wart: ${zurueckGelegt.length} von ${d.teile.length} liegen.` }), neu);
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [d.anleitung[d.anleitung.length - 1]], zusatz: box });
    ansagen(r, `Ihr spielt weiter, wo ihr aufgehört habt. ${zurueckGelegt.length} Herren liegen schon.`);
  }

  window.requestAnimationFrame(ordnen);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
