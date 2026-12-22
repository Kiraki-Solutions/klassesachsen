// klasseSachsen · Minispiel Puzzle „Drei Herren auf einem Felsen“ (N1, Albrechtsburg Meißen).
// Plan des Burgbergs aus Geodaten Sachsen (DGM1, LoD2; _quelle/spiele/geodaten.py), drei Herren als Spielsteine.
// Bedienung: ziehen (Maus, Finger) oder erst Stein, dann Teil antippen (die ganze Fläche zählt); Tastatur: Tab zum Stein, Leertaste
// wählt, Pfeile wechseln den Teil, Enter legt ab, Esc bricht ab. Rückmeldung je Stein am Ort, Hilfe gestuft, keine Zeitgrenze, keine Punkte.
// Hinweisliste (20.12.2026): je Herr ein Satz, aus dem die Gruppe mit dem Plan schließt, wer wo wohnte; sie bleibt stehen, bis alle drei
// zu Hause sind. Nach jedem richtigen Zug zeigt der Plan den Namen der Bauten in diesem Teil.
// Der Plan füllt den ganzen Bildschirm: rund um den Burgberg läuft das echte Gelände bis an den Rand (daten/umland.js).
// Stufe „Klasse 4–6“ oder „Klasse 7–8“ (inhalte.js PUZZLE.stufen): aus daten.stufe, sonst aus der Wahl der Lehrkraft
// (localStorage „klassesachsen-stufe“, gesetzt unter Gruppen und Codes), sonst Klasse 4–6: wer ohne Lehrkraft spielt, auch Familien,
// bekommt den leichteren Einstieg. Die Stufe wählt nur die Lehrkraft; im Spiel gibt es
// keinen Umschalter. Für die Jury: Demo-Schublade der Spiele-Seite.
// „Noch mal spielen“ (20.12.2026) geht eine Stufe weiter: mit Beispiel, ohne Beispiel, aus dem Kopf (ohne Hinweisliste; die Gruppe setzt
// alle drei, die Karte fragt „Sind alle einverstanden?“, erst dann wird geprüft), danach wieder die Stufe der Klasse.
// Schnittstelle: start(el, daten) · Ende: CustomEvent "minispiel-fertig" mit detail.item.
import {
  h, s, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, winken, mischen, zwischenstand, fuellen, ton,
} from './gemeinsam.js';
import { PUZZLE } from './inhalte.js';
import { AUFKLEBER, siegelSvg } from './bilder.js';
import { PLAN } from './daten/burgberg.js';
import { UMLAND } from './daten/umland.js';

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

const ruhend = () => ruhig() || document.documentElement.dataset.einstBewegung === 'ruhig';
let gesteGesehen = false; // je Seite einmal
// Schluss auf dem Plan in ms: letztes Siegel sitzt, Teile heben sich, rasten im Takt ein, Burgberg leuchtet; zusammen 1120, nie über 1200
const FEIER = { vor: 220, heben: 120, pause: 60, takt: 130, rasten: 130, leuchten: 330 };

const STUFE_SCHLUESSEL = 'klassesachsen-stufe';
// Satz nach einem Tipp auf den Kreis, bevor ein Herr gewählt ist; steht sichtbar in der Sprechtafel
const ERST_WAEHLEN = 'Wählt zuerst einen Herrn aus.';
// solange auf diesem Gerät keine Lehrkraft gewählt hat (auch Familien): der leichtere Einstieg
const STUFE_OHNE_WAHL = '4-6';
function stufeLesen(daten) {
  if (daten && PUZZLE.stufen[daten.stufe]) return daten.stufe;
  try {
    const s = window.localStorage.getItem(STUFE_SCHLUESSEL);
    if (PUZZLE.stufen[s]) return s;
  } catch (fehler) {
    console.info('Stufe nicht lesbar, nehme Klasse 4–6', fehler.name);
  }
  return STUFE_OHNE_WAHL;
}
/** Diese Runde: { stufe, von (Stufe der Runde davor), klasse (Stufe der Klasse) }. Nach Neuladen geht eine angefangene Runde in ihrer
    Stufe weiter, solange die Lehrkraft seitdem keine andere Klassenstufe gewählt hat. */
function rundeLesen(daten) {
  if (daten.runde) return daten.runde;
  const klasse = stufeLesen(daten);
  const alt = zwischenstand(daten);
  if (alt && alt.runde && alt.runde.klasse === klasse && PUZZLE.stufen[alt.runde.stufe]) return alt.runde;
  return { stufe: klasse, von: null, klasse };
}
const naechsteRunde = ({ stufe, klasse }) => ({ stufe: { '4-6': '7-8', '7-8': 'kopf' }[stufe] || klasse, von: stufe, klasse });

export function start(el, daten = {}) {
  const roh = inhalt(PUZZLE, daten);
  const runde = rundeLesen(daten);
  const { stufen, ...grund } = roh;
  const st = (stufen && stufen[runde.stufe]) || {};
  const d = mischen(st.wie ? mischen(grund, stufen[st.wie]) : grund, st);
  d.stufe = runde.stufe;
  d.runde = runde;
  // zweiter und dritter Durchgang: erst sagen, was jetzt anders ist, dann die Aufgabe
  if (runde.von) d.anleitung = [d.nochmal[`${runde.von}>${runde.stufe}`], d.anleitung[d.anleitung.length - 1]].filter(Boolean);
  const zonen = PLAN && PLAN.zonen;
  if (!zonen || !Array.isArray(d.teile) || d.teile.length < 2 || d.teile.some((t) => !zonen[t.zone])) return fehltZustand(el, 'Puzzle');
  return bauen(el, d, daten);
}

function planSvg() {
  const svg = s('svg', { class: 'pz-svg', viewBox: `0 0 ${PLAN.breite} ${PLAN.hoehe}`, 'aria-hidden': 'true', focusable: 'false' });
  // Gelände, Elbe und Häuser weit über den Plan hinaus (overflow: visible), damit kein Rand und kein Tisch zu sehen ist
  const umland = s('g', { class: 'pz-umland' });
  UMLAND.schichten.forEach((sch, i) => umland.append(s('path', { class: `pz-hoehe pz-h${Math.min(i, 9)}`, d: sch.d, 'fill-rule': 'evenodd' })));
  umland.append(s('path', { class: 'pz-elbe', d: UMLAND.elbe, 'fill-rule': 'evenodd' }), s('path', { class: 'pz-haeuser', d: UMLAND.haeuser, 'fill-rule': 'evenodd' }));
  svg.append(umland);
  const berg = s('g', { class: 'pz-berg' }, s('path', { class: 'pz-fels', d: PLAN.fels, 'fill-rule': 'evenodd' }));
  svg.append(berg);
  const zonen = {};
  for (const [id, z] of Object.entries(PLAN.zonen)) {
    zonen[id] = s('path', { class: `pz-zone pz-zone--${id}`, d: z.d, 'data-zone': id, 'fill-rule': 'evenodd' });
    berg.append(zonen[id]);
  }
  for (const g of PLAN.gebaeude) if (!UMLAND.rand.includes(g.id)) berg.append(s('path', { class: g.rolle ? 'pz-haus pz-haus--wichtig' : 'pz-haus', d: g.d }));
  const punkte = [];
  const leinen = BESCHRIFTUNG.map((b) => {
    const [mx, my] = PLAN.marken[b.marke];
    const leine = s('line', { class: 'pz-leine', x1: mx, y1: my, x2: b.x, y2: b.y, 'vector-effect': 'non-scaling-stroke' });
    const punkt = s('circle', { class: 'pz-punkt', cx: mx, cy: my, r: 2.6 });
    punkte.push(punkt);
    svg.append(leine, punkt);
    return leine;
  });
  return { svg, berg, zonen, leinen, punkte };
}

/** Die drei Teile des Burgbergs als eigene Stücke über dem Plan: je Teil ein Abzug von Fels, Flächen und Häusern, an seiner Grenze
    ausgeschnitten. Nur für den Schluss; danach liegt wieder der Plan selbst da. */
function teileAusschneiden(berg) {
  const schicht = s('g', { class: 'pz-feier' }, s('path', { class: 'pz-feier-grund', d: PLAN.fels, 'fill-rule': 'evenodd' }));
  const stuecke = Object.entries(PLAN.zonen).map(([zone, z]) => {
    const form = s('clipPath', { id: `pz-form-${zone}` }, s('path', { d: z.d }));
    const rand = s('path', { class: 'pz-feier-rand', d: z.d });
    const stueck = s('g', {}, s('path', { class: 'pz-feier-schatten', d: z.d }), s('g', { 'clip-path': `url(#pz-form-${zone})` }, berg.cloneNode(true)), rand);
    schicht.append(form, stueck);
    return { zone, stueck, rand };
  });
  const licht = s('path', { class: 'pz-feier-licht', d: PLAN.fels, 'fill-rule': 'evenodd' });
  schicht.append(licht);
  berg.after(schicht);
  return { schicht, stuecke, licht };
}

function bauen(el, d, rohdaten) {
  const r = rahmen(el, { art: 'puzzle', titel: d.titel, kicker: d.kicker });
  const plan = h('div', { class: 'pz-plan' });
  const { svg, berg, zonen, leinen, punkte } = planSvg();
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
  for (const t of reihenfolge.filter((x) => x.spur && d.hinweise !== false)) {
    const zeileSpur = h('li', { class: 'pz-spur', 'data-teil': t.id }, h('span', { class: 'pz-spur-kasten', 'aria-hidden': 'true' }),
      h('span', { class: 'pz-spur-text' }, h('b', { text: `${t.name}:` }), ' ',
      ...(t.spurKlein && t.spurKlein !== t.spur // gleiche Fassung nur einmal, sonst liest die Stimme sie doppelt vor
        ? [h('span', { class: 'pz-spur-lang', text: t.spur }), h('span', { class: 'pz-spur-klein', text: t.spurKlein })]
        : [h('span', { text: t.spur })])), h('span', { class: 'ms-sr' }));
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
  const pruefen = knopf('haupt', d.einig.knopf, { symbolName: 'haken', klasse: 'pz-pruefen', on: { click: zusammenPruefen } });
  pruefen.hidden = true;
  const knoepfe = h('div', { class: 'ms-knoepfe' }, pruefen, haupt);
  r.root.dataset.stufe = d.stufe;
  if (d.namen === false) r.root.dataset.ohneNamen = 'ja';
  r.leiste.append(ablage, knoepfe, quelle);

  const fehler = Object.fromEntries(d.teile.map((t) => [t.id, 0]));
  const tippStand = Object.fromEntries(d.teile.map((t) => [t.id, -1])); // höchster gezeigter Tipp, gilt für Fehler und Knopf gemeinsam
  const gelegt = new Set();
  const gesetzt = new Map(); // Stufe „aus dem Kopf“: Teil -> Herr, gesetzt und noch nicht geprüft
  let fragtGruppe = false; // die Karte zeigt gerade „Sind alle einverstanden?“; beim Zurücklegen kommt die Aufgabe wieder
  let hilfeSteht = false; // die Karte zeigt gerade Antwort oder Tipp: die Frage an die Gruppe verdrängt sie nicht
  let gewaehlt = null;
  let zuletztFalsch = null;

  const teilVon = (id) => d.teile.find((t) => t.id === id);
  const teilDort = (zone) => d.teile.find((t) => t.zone === zone);
  const offen = () => reihenfolge.filter((t) => !gelegt.has(t.id) && ![...gesetzt.values()].includes(t.id));
  fortschritt();

  // ---------- Platz für den Plan (nie unter Tafel oder Leiste) ----------
  r.querFlach = true; // flach und schmal (200 % Zoom, 640 × 400): Aufgabe neben dem Plan statt darüber
  r.anteilTablet = 0.62; // am Tablet hochkant gleich die große Fassung
  /** Platz auf der Tafel für die längste Antwort, gemessen am Anfang: Karte und Plan bleiben nach einem Fehler stehen. */
  let platzFuer = '';
  function platzHalten() {
    const laeuft = ['leer', 'laeuft'].includes(r.root.dataset.zustand);
    const fuer = laeuft ? `${r.root.clientWidth}x${window.innerHeight}` : '';
    if (fuer === platzFuer) return;
    platzFuer = fuer;
    r.sprechInhalt.style.minHeight = '';
    r.leiste.style.minHeight = '';
    // Handy quer: die Karte steht neben dem Plan und darf wachsen, ohne dass er springt
    if (!laeuft || (window.innerHeight < 500 && window.innerWidth > window.innerHeight)) return;
    freieFlaeche(r, 10, 300); // erst die Enge dieser Größe setzen, dann messen
    const jetzt = [...r.sprechInhalt.childNodes];
    const frei = d.teile.filter((t) => !gelegt.has(t.id));
    const antworten = d.gemeinsam ? [d.einig.keiner, d.einig.einer, [d.einig.satz]] : frei.flatMap((t) => {
      const woanders = (Number(d.tippAb) || 1) > 1 ? d.falsch.map((satz) => fuellen(satz, { herr: t.name })) : [];
      return [...frei.filter((x) => x !== t).flatMap((x) => [[x.nein, t.tipps[0]], [x.nein, ...woanders]]), [t.tipps[t.tipps.length - 1]]];
    });
    const hoehen = antworten.map((texte) => {
      r.sprechInhalt.replaceChildren(h('h2', { class: 'ms-frage', text: d.frage }), ...texte.map((text) => h('p', { class: 'ms-satz', text })));
      return r.sprechInhalt.offsetHeight;
    });
    r.sprechInhalt.replaceChildren(...jetzt);
    r.sprechInhalt.style.minHeight = `${Math.max(r.sprechInhalt.offsetHeight, ...hoehen)}px`;
  }
  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    platzHalten();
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
    // Name im Fluss: rund um den Plan läuft die Elbe weiter bis an den Schirmrand
    elbe.hidden = eng;
    if (!eng) { const [l, t] = px(372, 66); elbe.style.left = `${l}px`; elbe.style.top = `${t}px`; }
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
    markenWeg(true);
    ton('ziehen');
    gewaehlt = id;
    for (const z of ziele.values()) z.classList.remove('pz-ziel--erst');
    steine.get(id).setAttribute('aria-pressed', 'true');
    spurZeigen(id);
    r.root.classList.add('pz--gewaehlt');
    for (const [zone, ziel] of ziele) if (!ziel.classList.contains('pz-ziel--belegt')) ziel.classList.add('pz-ziel--bereit'), ziel.setAttribute('aria-label', `${teilVon(id).name} hierher legen: ${d.teile.find((t) => t.zone === zone).ort}`);
    if (r.root.dataset.zustand === 'leer') zustand(r, 'laeuft');
    // Absprache vor dem Ablegen, solange es noch etwas zu entscheiden gibt (mindestens zwei freie Plätze)
    const absprechen = !d.gemeinsam && !hilfeSteht && freieZiele().length > 1;
    if (absprechen) { fragtGruppe = true; sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einig.vorher, kern: [0, 1] }); }
    ansagen(r, `${teilVon(id).name} gewählt. ${absprechen ? d.einig.vorher[0] : 'Wählt jetzt einen Teil des Felsens.'}`);
  }

  /** Hinweis des gewählten Herrn hervorheben; nach einem falschen Zug bleibt er markiert („Lest seinen Hinweis.“). */
  function spurZeigen(id) {
    for (const [name, zeileSpur] of spurZeile) zeileSpur.classList.toggle('pz-spur--an', name === id);
  }

  const ortText = (zone) => (gesetzt.has(zone) ? `${teilVon(gesetzt.get(zone)).name} steht hier, noch nicht geprüft: ${teilDort(zone).ort}` : teilDort(zone).ort);
  function abwaehlen(fokusZurueck = false) {
    if (!gewaehlt) return;
    const stein = steine.get(gewaehlt);
    stein.setAttribute('aria-pressed', 'false');
    spurZeigen(null);
    r.root.classList.remove('pz--gewaehlt');
    for (const [zone, ziel] of ziele) {
      ziel.classList.remove('pz-ziel--bereit');
      if (!ziel.classList.contains('pz-ziel--belegt')) ziel.setAttribute('aria-label', ortText(zone));
    }
    gewaehlt = null;
    if (fragtGruppe) { fragtGruppe = false; anleitung(); }
    if (fokusZurueck) stein.focus();
  }

  function marke(ziel, text, sym, art) {
    const m = ziel.querySelector('.pz-marke');
    m.replaceChildren(symbol(sym), h('span', { text }));
    m.dataset.art = art;
    ziel.classList.remove('pz-ziel--nein');
    void ziel.offsetWidth;
    if (art === 'nein') {
      ziel.classList.add('pz-ziel--nein'); // bleibt bis zum nächsten Zug (markenWeg)
    }
  }

  /** Marken des vorigen Zugs wegnehmen; beim Wählen nur „Noch nicht“, damit „Passt“ noch zu lesen ist. */
  function markenWeg(nurNein) {
    for (const ziel of ziele.values()) {
      const m = ziel.querySelector('.pz-marke');
      if (nurNein && m.dataset.art !== 'nein') continue;
      delete m.dataset.art;
      m.replaceChildren();
      ziel.classList.remove('pz-ziel--nein');
    }
  }

  function ablegen(id, zone) {
    const t = teilVon(id);
    const ziel = ziele.get(zone);
    if (!t || !ziel || ziel.classList.contains('pz-ziel--belegt')) return;
    if (d.gemeinsam) { setzen(t, zone); return; }
    markenWeg(t.zone !== zone);
    const stein = steine.get(id);
    if (t.zone === zone) {
      const von = (r.root.querySelector('.pz-griff .pz-siegel') || stein.querySelector('.pz-siegel')).getBoundingClientRect();
      ton('richtig');
      abwaehlen();
      spurZeigen(null);
      if (offen().length === 1) ablage.style.minHeight = `${ablage.offsetHeight}px`; // leere Ablage hält ihren Platz: der Plan springt beim Schluss nicht
      platzieren(t);
      einrasten(ziel, von);
      hilfeSteht = false;
      zwischenstand(rohdaten, { gelegt: [...gelegt], runde: d.runde });
      marke(ziel, 'Passt', 'haken', 'ja');
      const weiter = offen().length ? [d.wer] : [];
      sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [...t.richtig, ...weiter], kern: [0, 1] });
      ansagen(r, [...t.richtig, `${gelegt.size} von ${d.teile.length} zu Hause.`, ...weiter].join(' '));
      winken(wer.chip);
      if (!offen().length) { feiern(); return; }
      steine.get(offen()[0].id).focus();
      return;
    }
    ton('falsch');
    fehler[id] += 1;
    hilfeSteht = true;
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

  // ---------- Stufe „aus dem Kopf“: alle drei setzen, sich einigen, zusammen prüfen ----------
  /** Herr steht auf dem Teil, ungeprüft; wer dort stand, geht zurück in die Ablage. */
  function setzen(t, zone) {
    markenWeg(false);
    ton('ablegen');
    abwaehlen();
    if (!r.leiste.style.minHeight) r.leiste.style.minHeight = `${r.leiste.offsetHeight}px`; // Karte und Plan bleiben stehen, wenn die Ablage leer wird
    if (gesetzt.has(zone)) zurueckholen(zone);
    const ziel = ziele.get(zone);
    gesetzt.set(zone, t.id);
    ziel.classList.remove('pz-ziel--zeigen');
    ziel.classList.add('pz-ziel--gesetzt');
    ziel.setAttribute('aria-label', ortText(zone));
    ziel.prepend(h('span', { class: 'pz-siegel pz-siegel--gelegt', 'data-teil': t.id, 'aria-hidden': 'true', html: siegelSvg(t.zeichen || t.id) }),
      h('span', { class: 'pz-ziel-name', 'aria-hidden': 'true', text: t.name }));
    steine.get(t.id).hidden = true;
    ansagen(r, `${t.name} gesetzt.`);
    if (!offen().length) einigen(); else steine.get(offen()[0].id).focus();
  }
  /** Gesetzten Herrn wieder aufnehmen. */
  function zurueckholen(zone) {
    const id = gesetzt.get(zone);
    const ziel = ziele.get(zone);
    gesetzt.delete(zone);
    ziel.classList.remove('pz-ziel--gesetzt');
    ziel.setAttribute('aria-label', ortText(zone));
    for (const e of ziel.querySelectorAll('.pz-siegel, .pz-ziel-name')) e.remove();
    steine.get(id).hidden = false;
    return id;
  }
  /** Alle stehen: die Karte fragt die Gruppe, der Knopf steht an der Stelle der Siegel, ohne dass Karte oder Plan ihre Größe ändern. */
  function einigen() {
    ablage.hidden = true;
    pruefen.hidden = false;
    pruefen.setAttribute('data-hauptaktion', '');
    ablage.removeAttribute('data-hauptaktion');
    sprechtafel(r, { kicker: d.kicker, frage: d.einig.frage, saetze: [d.einig.satz] });
    ansagen(r, `${d.einig.frage} ${d.einig.satz}`);
    pruefen.focus();
  }
  function weiterSetzen(saetze) {
    pruefen.hidden = true;
    pruefen.removeAttribute('data-hauptaktion');
    ablage.hidden = false;
    ablage.setAttribute('data-hauptaktion', '');
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze });
  }
  function zusammenPruefen() {
    const paare = [...gesetzt];
    for (const [zone] of paare) zurueckholen(zone);
    for (const [zone, id] of paare) {
      const t = teilVon(id);
      if (t.zone !== zone) { marke(ziele.get(zone), 'Noch nicht', 'nochmal', 'nein'); fehler[id] += 1; continue; }
      platzieren(t);
      marke(ziele.get(zone), 'Passt', 'haken', 'ja');
    }
    const rest = offen();
    ton(rest.length ? 'falsch' : 'richtig');
    const saetze = !rest.length ? [d.aufloesungTitel] : gelegt.size ? d.einig.einer : d.einig.keiner;
    weiterSetzen(saetze);
    ansagen(r, saetze.join(' '));
    if (!rest.length) { feiern(); return; }
    zwischenstand(rohdaten, gelegt.size ? { gelegt: [...gelegt], runde: d.runde } : null);
    steine.get(rest[0].id).focus();
  }

  /** Das Siegel fliegt von der Ablage oder vom Finger auf seinen Teil des Felsens und rastet mit einem Ring ein. */
  function einrasten(ziel, von) {
    const siegel = ziel.querySelector('.pz-siegel--gelegt');
    const b = siegel.getBoundingClientRect();
    if (ruhend() || !von.width || !b.width) return;
    const weg = `translate(${von.left + von.width / 2 - b.left - b.width / 2}px, ${von.top + von.height / 2 - b.top - b.height / 2}px)`;
    siegel.style.animation = 'none'; // statt pz-setzen
    siegel.animate([{ transform: `${weg} scale(${von.width / b.width})`, easing: 'cubic-bezier(.3,0,.4,1)' }, { transform: 'translate(0, -14%) scale(1.45) rotate(-8deg)', offset: 0.6, easing: 'ease-in' },
      { transform: 'scale(.88)', offset: 0.85 }, { transform: 'none' }], { duration: DAUER * 1.5 });
    const welle = h('span', { class: 'pz-welle', 'aria-hidden': 'true' });
    ziel.append(welle);
    welle.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(.8)', opacity: 1, offset: 0.1 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: DAUER * 1.8, delay: DAUER * 1.2, easing: 'ease-out', fill: 'both' }).onfinish = () => welle.remove();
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
    if (!gewaehlt && gesetzt.has(zone)) { // gesetzten Herrn antippen: er kommt wieder in die Hand
      const id = zurueckholen(zone);
      weiterSetzen(d.anleitung);
      waehlen(id);
      steine.get(id).focus();
      return;
    }
    if (!gewaehlt) {
      for (const t of offen()) winken(steine.get(t.id));
      for (const z of ziele.values()) z.classList.remove('pz-ziel--erst');
      ziel.classList.add('pz-ziel--erst'); // angetipptes Ziel bleibt markiert, bis ein Herr gewählt ist
      sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [ERST_WAEHLEN], kern: [0] });
      ansagen(r, ERST_WAEHLEN);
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
      if (!zug || zug.stein !== stein || zug.weg) return;
      const dx = e.clientX - zug.x; const dy = e.clientY - zug.y;
      if (!zug.aktiv && Math.hypot(dx, dy) > 8) {
        zug.aktiv = true;
        stein.style.cursor = 'grabbing';
        if (gewaehlt !== id) waehlen(id); else ton('ziehen');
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
      if (z.weg) return; // mit Escape abgebrochen: Loslassen legt nichts ab (2.5.2)
      if (e.type === 'pointerup') griffSetzen(z, e);
      const zone = e.type === 'pointerup' ? trefferZone(z.px, z.py) : null;
      if (zone) ablegen(id, zone);
      else { ton('ablegen'); zurueck(stein); abwaehlen(); }
      griffWeg(z, !gelegt.has(id));
    };
    stein.addEventListener('pointerup', ende);
    stein.addEventListener('pointercancel', ende);
  }

  // Escape während des Ziehens bricht den Zug ab: der Herr geht zurück in die Ablage, Loslassen legt nichts ab (2.5.2 Zeigerabbruch)
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !zug || !zug.aktiv || zug.weg || !r.root.isConnected) return;
    zug.weg = true;
    zug.stein.style.cursor = 'grab';
    zurueck(zug.stein); abwaehlen();
    griffWeg(zug, true);
    e.preventDefault(); e.stopPropagation();
  }, true);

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
    if (st === 'aufloesung' || st === 'geschafft' || !pruefen.hidden) return;
    // Tipp zum gewählten Herrn, sonst zu dem, der zuletzt falsch lag, sonst zum ersten offenen
    const t = teilVon(gewaehlt || (zuletztFalsch && !gelegt.has(zuletztFalsch) ? zuletztFalsch : (offen()[0] || {}).id));
    if (!t) return;
    const stufe = Math.min(tippStand[t.id] + 1, t.tipps.length - 1);
    tippStand[t.id] = stufe;
    if (stufe >= t.tipps.length - 1) zeigeZiel(t.zone);
    winken(steine.get(t.id));
    hilfeSteht = true;
    const box = h('p', { class: 'ms-tipp' }, symbol('tipp'), h('span', { text: `${t.name}: ${t.tipps[stufe]}` }));
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [], zusatz: box });
    ansagen(r, `Tipp zum ${t.name}: ${t.tipps[stufe]}`);
  });

  // ---------- Geste am Start: eine Hand zieht ein Siegel auf den Plan ----------
  // Klasse 4–6 zeigt es am Beispiel, das schon liegt (der Bischof kommt an seinen Platz), Klasse 7–8 zieht ein Siegel zum Plan und
  // zurück, während alle Plätze leuchten: so verrät sie keine Lösung. Der erste Tipp oder Tastendruck beendet sie; reduzierte Bewegung:
  // ruhiges Bild, Hand an einem Siegel der Ablage und leuchtende Plätze, bis zum ersten Tipp.
  let geste = null;
  function gesteEnde() {
    if (!geste) return;
    const { bild, stein, anim, abbruch } = geste;
    geste = null;
    gesteGesehen = true;
    abbruch.abort();
    if (anim) anim.cancel();
    bild.remove();
    stein.classList.remove('pz-stein--zieht');
    r.root.classList.remove('pz--geste');
    for (const ziel of ziele.values()) ziel.classList.remove('pz-ziel--kommt');
  }
  function gesteZeigen() {
    const beispiel = teilVon((d.vorgelegt || [])[0]);
    const stein = steine.get((offen().slice(-1)[0] || {}).id);
    if (geste || gesteGesehen || !stein || gewaehlt || zug || !r.root.isConnected) { if (!geste) for (const z of ziele.values()) z.classList.remove('pz-ziel--kommt'); return; }
    const ring = h('span', { class: 'ms-geste-ring' }); const hand = h('span', { class: 'ms-geste-hand' });
    const still = ruhend();
    const bild = h('span', { class: 'ms-geste ms-geste--siegel', 'aria-hidden': 'true', 'data-still': still }, ring, hand);
    const abbruch = new AbortController();
    for (const art of ['pointerdown', 'keydown']) window.addEventListener(art, gesteEnde, { capture: true, signal: abbruch.signal });
    geste = { bild, stein, anim: null, abbruch };
    if (still) { stein.append(bild); r.root.classList.add('pz--geste'); return; }
    const rr = r.root.getBoundingClientRect();
    const mitte = (e) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2 - rr.left - r.root.clientLeft, b.top + b.height / 2 - rr.top - r.root.clientTop]; };
    const siegel = stein.querySelector('.pz-siegel');
    const plaetze = (beispiel ? [ziele.get(beispiel.zone)] : freieZiele()).map(mitte);
    const nach = [0, 1].map((i) => plaetze.reduce((summe, p) => summe + p[i], 0) / plaetze.length);
    const von = mitte(siegel);
    if (beispiel) [von[0]] = mitte(ablage); else stein.classList.add('pz-stein--zieht');
    const form = beispiel ? h('span', { class: 'pz-siegel', 'data-teil': beispiel.id, html: siegelSvg(beispiel.zeichen || beispiel.id) }) : siegel.cloneNode(true);
    if (!beispiel) bild.dataset.teil = stein.dataset.teil;
    bild.prepend(form);
    r.root.append(bild);
    const a = `translate(${von[0]}px, ${von[1]}px)`; const b = `translate(${nach[0]}px, ${nach[1]}px)`;
    const weich = 'cubic-bezier(.45, 0, .3, 1)';
    const takt = DAUER / 280;
    const anim = bild.animate(beispiel
      ? [{ transform: a }, { transform: a, offset: 0.24, easing: weich }, { transform: b, offset: 0.76 }, { transform: b }]
      : [{ transform: a }, { transform: a, offset: 0.2, easing: weich }, { transform: b, offset: 0.58 }, { transform: b, offset: 0.7, easing: weich }, { transform: a }],
    { duration: (beispiel ? 1700 : 2200) * takt, fill: 'forwards' });
    geste.anim = anim;
    window.requestAnimationFrame(() => { bild.dataset.an = ''; });
    const spaeter = (ms, tun) => window.setTimeout(() => { if (geste && geste.bild === bild) tun(); }, ms * takt);
    spaeter(220, () => { bild.dataset.druck = ''; if (!beispiel) r.root.classList.add('pz--geste'); });
    if (beispiel) {
      spaeter(1300, () => { // angekommen: das Siegel liegt auf seinem Platz, die Hand lässt los, die freien Plätze leuchten
        ziele.get(beispiel.zone).classList.remove('pz-ziel--kommt');
        form.remove();
        delete bild.dataset.druck;
        r.root.classList.add('pz--geste');
      });
    }
    spaeter(beispiel ? 1500 : 2000, () => { delete bild.dataset.an; });
    anim.onfinish = beispiel ? () => window.setTimeout(() => { if (geste && geste.bild === bild) gesteEnde(); }, 300) : gesteEnde;
  }

  // ---------- Schluss auf dem Plan ----------
  /** Die drei Teile heben sich, rasten nacheinander ein, dann leuchtet der ganze Burgberg; erst danach kommt die Karte mit dem Lernsatz. */
  function feiern() {
    if (ruhend()) { window.setTimeout(aufloesen, 0); return; }
    const { schicht, stuecke, licht } = teileAusschneiden(berg);
    const k = Number(r.root.style.getPropertyValue('--pz-masstab')) || 1;
    const alle = stuecke.length;
    const mx = stuecke.reduce((n, { zone }) => n + PLAN.zonen[zone].mitte[0], 0) / alle;
    const my = stuecke.reduce((n, { zone }) => n + PLAN.zonen[zone].mitte[1], 0) / alle;
    const { vor, heben, pause, takt, rasten, leuchten } = FEIER;
    const fest = vor + heben + pause + (alle - 1) * takt + rasten; // das letzte Teil sitzt
    schicht.animate([{ opacity: 0 }, { opacity: 0 }], { duration: vor });
    window.setTimeout(() => { r.root.classList.add('pz--feier'); }, vor);
    stuecke.forEach(({ zone, stueck, rand }, i) => {
      const [x, y] = PLAN.zonen[zone].mitte;
      const weg = 9 / Math.hypot(x - mx, y - my);
      const dx = (x - mx) * weg; const dy = (y - my) * weg;
      const los = vor + heben + pause + i * takt; const da = los + rasten;
      const flug = (f, einheit) => [
        { transform: 'none', offset: 0 }, { transform: 'none', offset: vor / fest, easing: 'ease-out' },
        { transform: `translate(${dx * f}px, ${dy * f}px)${einheit}`, offset: (vor + heben) / fest },
        { transform: `translate(${dx * f}px, ${dy * f}px)${einheit}`, offset: los / fest, easing: 'ease-in' },
        { transform: 'none', offset: da / fest }, { transform: 'none', offset: 1 }];
      stueck.animate(flug(1, ''), { duration: fest });
      ziele.get(zone).animate(flug(k, ' scale(1.18)'), { duration: fest }); // das Siegel geht mit und drückt sein Teil fest
      rand.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: da, fill: 'backwards' });
      window.setTimeout(() => { if (r.root.isConnected) ton('ablegen'); }, da);
    });
    licht.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: leuchten, delay: fest, easing: 'ease-out' });
    window.setTimeout(() => { r.root.classList.add('pz--ganz'); }, fest);
    window.setTimeout(() => { schicht.remove(); if (r.root.isConnected) aufloesen(); }, fest + leuchten);
  }

  // ---------- Auflösung, Belohnung ----------
  function aufloesen() {
    zwischenstand(rohdaten, null);
    zustand(r, 'aufloesung');
    r.root.classList.add('pz--ganz', 'pz--fertig');
    spuren.hidden = true;
    r.leiste.style.minHeight = '';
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
    const { karte, bild, wieder, weiter } = geschafftKarte(d.item, AUFKLEBER[d.item.bild] || AUFKLEBER.felsen, { nochmal: () => start(r.wirt, { ...rohdaten, runde: naechsteRunde(d.runde) }), weiter: rohdaten.weiter });
    sprechtafel(r, { kicker: d.runde.von ? 'Schon in eurer Sammlung' : 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: karte });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    window.requestAnimationFrame(ordnen);
    melden(r.wirt, { ...d.item, spiel: 'puzzle' });
    await belohnen(bild);
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  });

  // Stufe 4–6: Beispiel-Herr liegt schon (zählt als gelegt, Marke „Beispiel“)
  for (const id of d.vorgelegt || []) {
    const t = teilVon(id);
    if (!t) continue;
    platzieren(t);
    // ein Schild unter dem Siegel statt zweier: darüber verdeckte „Beispiel“ am Handy den Dom und den Platz im Norden
    ziele.get(t.zone).querySelector('.pz-ziel-name').prepend(h('span', { class: 'pz-beispiel', text: 'Beispiel: ' }));
    ziele.get(t.zone).setAttribute('aria-label', `Beispiel: ${t.name}, ${t.ort}, passt`); // 2.5.3: sichtbarer Text vorn im Namen (B-3c, 21.12.2026)
  }
  const ersterStart = !gesteGesehen;

  // Zwischenstand: schon gelegte Herren liegen wieder; „Neu anfangen“ verwirft ihn
  const alt = zwischenstand(rohdaten);
  const zurueckGelegt = ((alt && alt.gelegt) || []).filter((id) => teilVon(id) && !gelegt.has(id));
  if (zurueckGelegt.length && zurueckGelegt.length < d.teile.length) {
    for (const id of zurueckGelegt) { platzieren(teilVon(id)); marke(ziele.get(teilVon(id).zone), 'Passt', 'haken', 'ja'); }
    zustand(r, 'laeuft');
    const neu = knopf('neben', 'Neu anfangen', { symbolName: 'nochmal', on: { click: () => { zwischenstand(rohdaten, null); start(r.wirt, { ...rohdaten, runde: d.runde }); } } });
    const box = h('div', { class: 'ms-tipp ms-weiter' }, h('span', { text: `Weiter, wo ihr wart: ${zurueckGelegt.length} von ${d.teile.length} liegen.` }), neu);
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: [d.anleitung[d.anleitung.length - 1]], zusatz: box });
    ansagen(r, `Ihr spielt weiter, wo ihr aufgehört habt. ${zurueckGelegt.length} Herren liegen schon.`);
  } else if (ersterStart) {
    if (!ruhend()) for (const id of d.vorgelegt || []) ziele.get(teilVon(id).zone).classList.add('pz-ziel--kommt');
    window.setTimeout(gesteZeigen, 600);
  }

  window.requestAnimationFrame(ordnen);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
