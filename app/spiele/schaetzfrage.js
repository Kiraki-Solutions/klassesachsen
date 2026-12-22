// klasseSachsen · Minispiel Schätzfrage (Format „Grubenschacht“, wiederverwendbar je Ort über daten).
// Bedienung: Eimer ziehen, auf die Skala tippen, Plus/Minus oder Tastatur (Pfeile, Bild auf/ab, Pos1, Ende). Die Gruppe einigt sich,
// bestätigt einmal („Seid ihr euch alle einig?“), dann fällt der Eimer zur echten Tiefe; Rückmeldung nach Abstand, ohne Punkte.
// Reihenfolge der Auflösung (20.12.2026): Schätzung der Gruppe, Eimer fällt von oben, erst dann Abstand und Erklärung (Zustand „faellt“).
// „Zahl von jedem merken“ (20.12.2026): höchstens fünf Zahlen der Kinder, ohne Namen, bis zur Frage „Seid ihr euch einig?“ verdeckt, danach
// nebeneinander; sie stehen nur in dieser Funktion und werden nie gespeichert. Wer den Knopf nicht drückt, spielt wie bisher.
// Davor:
// Schritt „Alle schätzen“: jedes Kind denkt sich eine Zahl, auf 3 sagen alle sie zugleich; erst dann setzt die Gruppe ihren Wert.
// Klassenstufe (20.12.2026): 4–6 sieht ein belegtes Maß neben dem Schacht (daten.vergleich), 7–8 bekommt keine Hilfe und begründet die
// Zahl in einem gesprochenen Satz, bevor sich etwas auflöst (daten.warum). „Noch mal spielen“ stellt die zweite Frage (daten.zweite).
// Schnittstelle: start(el, daten) · Ende: CustomEvent "minispiel-fertig" mit detail.item.
import {
  h, s, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, stopVorlesen, fehltZustand, inhalt, mischen, fuellen, freieFlaeche, winken, zwischenstand,
  ton, aufprall,
} from './gemeinsam.js';
import { SCHAETZFRAGE } from './inhalte.js';
import { AUFKLEBER } from './bilder.js';
import { szeneSchacht, szeneBrunnen, szeneKamelie } from './szenen.js';

let laufendeNummer = 0;
const MERK_MAX = 5; // höchstens fünf Zahlen je Gruppe
const HALT = 380; // ms: der Eimer hängt oben und schwingt am Seil, die Schätzung steht, dann fällt er
const FALL = Math.round(DAUER * 2.3); // so lange fällt er: der ganze Weg soll zu sehen sein (Wunsch aus dem Familientest 21.12.2026: „mehr Bewegung“)
const ruhend = () => ruhig() || document.documentElement.dataset.einstBewegung === 'ruhig';
const GESTE_WEG = 0.3; // Anteil der Skala, den die Hand zeigt: deutlich vor jeder Lösung (60 bis 70 %), verrät nichts
let gesteGesehen = false; // je Seite einmal: ganz gezeigt oder schon selbst gezogen

/** Klassenstufe wählt die Lehrkraft (lehrkraft-gruppen.html), gleicher Schlüssel wie puzzle.js. Ohne Wahl gilt überall Klasse 4–6:
    wer ohne Lehrkraft spielt, auch Familien, bekommt den leichteren Einstieg (20.12.2026). */
function stufeLesen(daten, stufen) {
  if (daten && stufen[daten.stufe]) return daten.stufe;
  try {
    const s = window.localStorage.getItem('klassesachsen-stufe');
    if (stufen[s]) return s;
  } catch (fehler) {
    console.info('Stufe nicht lesbar, nehme Klasse 4–6', fehler.name);
  }
  return '4-6';
}
/** Bildrand nach oben, rechts und unten fortsetzen: die äußerste Bildzeile bzw. -spalte wird gestreckt. Sichtbar nur, wo das Bild den
    Schirm nicht ganz deckt (Himmel über der Kamelie am Tablet, 10 px neben der Spalte bei 844 × 390, Basalt unter dem Burgbrunnen bei
    1920 × 1080); statt einer Farbkante. */
function randFortsetzen(svg, R) {
  const bild = svg.querySelector('image');
  if (!bild || !R) return;
  const schmalstes = 0.2; // Meter der Szene, um die sich Bild und Fortsetzung überdecken
  const stueck = (x, y, width, height, sicht) => s('svg', { x, y, width, height, viewBox: sicht.join(' '), preserveAspectRatio: 'none' }, bild.cloneNode());
  bild.before(
    stueck(R.x, R.y - 60, R.b, 60 + schmalstes, [R.x, R.y, R.b, schmalstes]),
    stueck(R.x, R.y + R.h - schmalstes, R.b, 60, [R.x, R.y + R.h - schmalstes, R.b, schmalstes]),
    stueck(R.x + R.b - schmalstes, R.y, 80, R.h, [R.x + R.b - schmalstes, R.y, schmalstes, R.h]),
  );
}
// Team-Figur der Station (Vorlage im Seitenmarkup, spielwelt/figur.js zeichnet Fell und Teile); bleibt beim Neustart erhalten
let figurVorlage = null;

export function start(el, daten = {}) {
  const basis = SCHAETZFRAGE[daten.variante] || SCHAETZFRAGE.grubenschacht;
  const { stufen, zweite, ...grund } = inhalt(basis, daten);
  const stufe = stufen ? stufeLesen(daten, stufen) : null;
  let d = stufen ? mischen(grund, stufen[stufe]) : grund;
  // Runde: aus „Noch mal spielen“, sonst eine angefangene zweite Frage nach dem Neuladen
  const alt = zwischenstand(daten);
  d.runde = zweite && (daten.runde || (alt && alt.runde)) === 2 ? 2 : 1;
  if (d.runde === 2) {
    const { stufen: jeStufe, ...fragen } = zweite;
    d = mischen(mischen(d, fragen), (jeStufe && jeStufe[stufe]) || undefined);
    d.gleichzeitig = { ...d.gleichzeitig, kicker: zweite.kicker };
  }
  d.zweiteKnopf = zweite && d.runde === 1 ? zweite.knopf : '';
  if (!Number.isFinite(d.loesung) || !(d.max > d.min) || d.loesung < d.min || d.loesung > d.max) {
    return fehltZustand(el, 'Schätzfrage');
  }
  laufendeNummer += 1;
  return bauen(el, d, `sf${laufendeNummer}`, daten);
}

/** Zahl deutsch: höchstens zwei Nachkommastellen, Komma (8,94 → „8,94“, 8,5 → „8,5“, 84 → „84“). Nur für den wahren Wert
    am Lineal; gewertet wird in ganzen Metern (abstandText, ziel). */
export function zahlDe(v) {
  const r = Math.round(v * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r).replace('.', ',');
}
/** Abstand in Worten, in der Stufung der Eingabe: ganze Meter („1 Meter“, „2 Meter“), nie Nachkommastellen oder Zentimeter. */
export function abstandText(m) {
  return `${Math.round(m)} Meter`;
}

/** Treffer: näher geht es mit ganzen Metern nicht (84 bei „rund 84“, 9 bei 8,94). Nur dann steht ein Haken, er heißt überall „richtig“. */
const treffer = (v, d) => (d.spanne ? v >= d.spanne[0] && v <= d.spanne[1] : v === Math.round(d.loesung));
/** Lösung, gegen die eine Schätzung zählt, in ganzen Metern wie die Eingabe: der gerundete wahre Wert (8,94 → 9),
    bei einer Spanne („3 bis 4 Meter“) der nächste Wert darin. Das Lineal zeigt weiter den genauen Wert (zeichne(d.loesung)). */
const ziel = (v, d) => (d.spanne ? Math.max(d.spanne[0], Math.min(d.spanne[1], v)) : Math.round(d.loesung));

function rueckmeldung(schaetzung, d, hoch = false) {
  const t = d.rueck;
  const diff = ziel(schaetzung, d) - schaetzung;
  const abstand = Math.round(Math.abs(diff)); // ganze Meter
  const anteil = abstand / (d.max - d.min);
  if (abstand === 0) return { titel: t.genau, satz: '', sym: 'haken', nah: true };
  const weit = diff > 0 ? t.weitTiefer : t.weitFlacher;
  const titel = anteil <= 0.05 ? t.ganzKnapp : anteil <= 0.15 ? t.nah : anteil <= 0.3 ? t.richtung : weit;
  // ältere Vorlagen mit „{abstand} Meter“: die Einheit setzt abstandText (ganze Meter)
  const satz = fuellen((diff > 0 ? t.tiefer : t.flacher).replace('{abstand} Meter', '{abstand}'), { abstand: abstandText(abstand) });
  return { titel, satz, sym: treffer(schaetzung, d) ? 'haken' : (diff > 0) !== hoch ? 'runter' : 'hoch', nah: anteil <= 0.15 };
}

function bauen(el, d, id, rohdaten) {
  const r = rahmen(el, { art: 'schaetzfrage', titel: d.titel, kicker: d.kicker });
  r.feld.style.overflow = 'clip'; // die Szene ragt über den Rand: ohne Schnitt rollt das Spiel seitlich weg, sobald ein Knopf den Fokus bekommt
  const szene = ({ brunnen: szeneBrunnen, kamelie: szeneKamelie }[d.szene] || szeneSchacht)(id, d.bildMax || d.max);
  // Höhe statt Tiefe (Kamelie): Wert w liegt in der Szene bei y = max − w, nach oben wächst der Wert
  const hoch = d.richtung === 'hoch' || d.szene === 'kamelie';
  // Tiefe gestaucht (Burgbrunnen, Burghof groß, Schacht darunter verkürzt gemalt): 1 m Tiefe = tiefeFaktor m Szene;
  // Lineal, Eimer und Zahlen bleiben in echten Metern
  // zweite Frage am Burgbrunnen: gleiches Bild, kürzere Skala (bildMax 120 m, max 20 m)
  const c = (szene.tiefeFaktor || 1) * (d.bildMax ? d.bildMax / d.max : 1);
  const vy = (t) => (hoch ? d.max - t : t * c);
  const ebene = h('div', { class: 'ms-ebene' });
  randFortsetzen(szene.svg, szene.rahmen);
  r.feld.append(szene.svg, ebene);
  if (d.szene) r.root.dataset.szene = d.szene;
  if (d.offen) r.root.dataset.sicht = 'offen'; // Glas klar: Höhe und Breite der Kamelie sind zu sehen
  if (d.verdeckt) { r.root.dataset.sicht = 'verdeckt'; szene.loesungText = ''; } // Schacht bleibt dunkel, kein Wasser auf falscher Tiefe
  // Team-Figur in der Szene: steht am Brunnenrand bzw. neben dem Glashaus, jubelt bei der Auflösung
  if (!figurVorlage) figurVorlage = document.querySelector('[data-szenenfigur]');
  const figur = d.szene && szene.figur && figurVorlage && el.closest('.sw-station') ? figurVorlage : null;
  if (figur) { figur.removeAttribute('data-jubel'); figur.hidden = false; ebene.prepend(figur); }

  let wert = d.start ?? d.min;
  let phase = d.gleichzeitig ? 'schaetzen' : 'leer';
  let ansicht = null; // Abbildung Meter -> Pixel
  let mitteY = Infinity; // Mitte der freien Fläche: darunter steht die Wertpille (hoch) über dem Eimer
  let pilleX = null; // quer: Wertpille rechts neben den Zahlen der Skala, nie über ihnen
  let linealX = null; // linke Kante der Skala in px (eng: rechts neben dem Eimer statt an der Meter-Stelle)
  let schmal = false; // hoch oder quer mit Spalte rechts (844 × 390): wenig Breite, Lösung am Eimer statt in eigener Spalte
  let lauf = null; // Tiefe des Eimers, solange er fällt (Zustand „faellt“), sonst null
  let geste = null; // zeigende Hand: { el, stand (gezeigter Wert), ende }, sonst null
  const gemerkt = []; // Zahlen der Gruppe, nur hier im Arbeitsspeicher
  let punkte = []; // ihre Marken am Schacht, von der Frage „Seid ihr euch einig?“ bis der Eimer an ihnen vorbeigefallen ist
  let eng = false; // hoch und Skala gestaucht (Brunnen am Handy): kleiner Eimer, Beschriftungen in px statt Metern versetzt

  // ---------- Kopf und Tafel ----------
  const tipp = knopf('rund', '', { symbolName: 'tipp', label: 'Tipp anzeigen', on: { click: tippZeigen } });
  r.kopfLinks.append(tipp);
  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));
  const zuerst = hoch ? 'Zieht zuerst die Blüte nach oben.' : 'Zieht zuerst den Eimer nach unten.';
  let neuerWert = false; // seit dem letzten Merken bewegt
  const auftragsTexte = () => d.auftrag || d.anleitung;
  const aufgabe = () => (d.auftrag ? d.auftrag[d.auftrag.length - 1] : d.anleitung[d.anleitung.length - 2] || d.anleitung[0]);
  const kern = d.auftrag ? [0, 1] : [d.anleitung.length - 2];
  if (phase === 'schaetzen') {
    const g = d.gleichzeitig;
    const vorab = d.vorab || []; // was ist ein Schacht, was ist eine Kamelie: vor dem Schätzen, auch am Handy
    sprechtafel(r, { kicker: g.kicker, frage: d.frage, saetze: [...vorab, ...g.saetze], kern: [0, vorab.length] });
  } else sprechtafel(r, { frage: d.frage, saetze: auftragsTexte(), kern });

  // ---------- Spielfeld: Marken, Skala, Eimer ----------
  // Vergleichshilfe (Klasse 4–6): Maß vom Anfang der Skala bis zu einer belegten Höhe, dazu ein Schild mit Bild; bei der Kamelie trägt das
  // Schild am Haus selbst die Zahl
  const vg = d.vergleich;
  const marken = szene.marken.filter((m) => !d.verdeckt || m.wann !== 'aufloesung').map((m) => {
    const text = vg && m.text === vg.marke ? vg.text : m.text;
    const e = h('p', { class: `ms-marke ms-marke--${m.art || 'geschoss'} ms-marke--${m.seite}`, 'data-wann': m.wann, text });
    ebene.append(e);
    return { m, e };
  });
  const mass = vg && h('div', { class: 'sf-mass', 'aria-hidden': 'true' });
  const massSchild = vg && !vg.marke && h('p', { class: 'sf-mass-schild' }, h('img', { src: new URL(`../bildbeitrag/items/${vg.bild}.webp`, import.meta.url).href, alt: '' }),
    h('span', {}, h('span', { text: 'Zum Vergleich: ' }), h('b', { text: `${vg.name}, ` }), h('span', { class: 'sf-mass-wert' }, vg.text.replace(/ hoch$/, ''), h('span', { class: 'sf-mass-hoch', text: / hoch$/.test(vg.text) ? ' hoch' : '' }))));
  if (vg) ebene.append(...[mass, massSchild].filter(Boolean));
  const skalaTexte = [];
  // Hauptstriche beschriftet: bis 20 m alle 5 m (Kamelie 0, 5, 10, 15 m), sonst 10 bzw. 20 m
  const zahlTakt = d.max - d.min > 80 ? 20 : d.max - d.min > 20 ? 10 : 5;
  for (let t = d.min; t <= d.max; t += zahlTakt) {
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
    tabindex: '0', class: 'ms-eimer', role: 'slider', 'aria-label': `${hoch ? 'Blüte' : 'Eimer'}: ${d.frage}`, 'aria-orientation': 'vertical',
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
  const neben = knopf('neben', 'Noch ändern', { symbolName: 'nochmal', klasse: 'ms-nur-frage sf-aendern', on: { click: zurueck } });
  const merken = h('button', { type: 'button', class: 'ms-neben sf-merken', hidden: true, on: { click: zahlMerken } },
    h('span', { text: 'Zahl von' }), h('span', { text: 'jedem merken' })); // am Handy zwei Zeilen; wie viele schon gemerkt sind, sagt die Tafel
  const regler = h('div', { class: 'ms-regler' }, minus, anzeige, plus, merken);
  const knoepfe = h('div', { class: 'ms-knoepfe' }, neben, haupt);
  r.leiste.append(regler, knoepfe, quelle);

  wiederholen(minus, -1);
  wiederholen(plus, +1);
  haupt.addEventListener('click', hauptaktion);

  // ---------- Werte setzen ----------
  function setze(neu, { ansage = false } = {}) {
    if (phase === 'schaetzen' || phase === 'frage' || phase === 'grund' || phase === 'aufloesung' || phase === 'geschafft') return;
    gesteGesehen = true;
    const alt = wert;
    wert = Math.max(d.min, Math.min(d.max, Math.round(neu)));
    // kein Wechsel der Ansicht, kein Knopf rückt an eine andere Stelle: ohne Doppeltipp-Sperre, sonst ginge der erste Tipp auf
    // „Zahl von jedem merken“ oder „Schätzung abgeben“ kurz nach dem Ziehen ins Leere (laufende Sperren bleiben)
    if (phase === 'leer' || phase === 'laeuft') r.root.dataset.zustand = phase = wert === d.min ? 'leer' : 'laeuft';
    zeichne(wert);
    knopfStand();
    if (alt !== wert && !neuerWert) { neuerWert = true; knopfStand(); }
    if (alt !== wert) zwischenstand(rohdaten, phase === 'laeuft' ? { wert, runde: d.runde } : null);
    if (ansage && alt !== wert) ansagen(r, `${wert} ${d.einheit}`);
  }

  function knopfStand() {
    // Beim stillen Denken stehen weder Zahl noch Regler da, und der Eimer lässt sich nicht greifen: jede gezeigte Zahl zöge die
    // Schätzung zu sich. Danach sind Eimer, Plus und Minus sofort bedienbar.
    const denken = phase === 'schaetzen';
    r.root.toggleAttribute('data-denken', denken);
    regler.hidden = denken;
    eimer.inert = denken;
    const text = r.root.querySelector('.ms-wert');
    text.replaceChildren(h('b', { text: String(wert) }), h('span', { text: ' m' }));
    text.toggleAttribute('data-dreistellig', wert >= 100);
    merken.hidden = !d.merken || (phase !== 'leer' && phase !== 'laeuft');
    merken.setAttribute('aria-disabled', String(phase !== 'laeuft' || gemerkt.length >= MERK_MAX || !neuerWert));
    merken.setAttribute('aria-label', `Zahl von jedem merken, ${gemerkt.length} von ${MERK_MAX} gemerkt`);
    eimer.setAttribute('aria-valuenow', String(wert));
    eimer.setAttribute('aria-valuetext', `${wert} ${d.einheit}`);
    minus.disabled = wert <= d.min || phase === 'frage' || phase === 'grund' || phase === 'aufloesung' || phase === 'geschafft';
    plus.disabled = wert >= d.max || phase === 'frage' || phase === 'grund' || phase === 'aufloesung' || phase === 'geschafft';
    eimer.setAttribute('aria-disabled', String(denken));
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

  /** Gesperrter Knopf angetippt: sichtbar auf der Tafel sagen, was zuerst zu tun ist (Probespiel 21.12.2026: „das Spiel hängt“). */
  const griff = hoch ? 'die Blüte' : 'den Eimer';
  let hinweis = null; // { box, vorher }: der gezeigte Hinweis und was davor auf der Tafel stand
  function hinweisZeigen(text) {
    const vorher = hinweis && hinweis.box.isConnected ? hinweis.vorher : [...r.sprechInhalt.childNodes];
    hinweis = { vorher, box: h('p', { class: 'ms-tipp', 'data-nicht-vorlesen': true }, symbol('hand'), h('span', { text })) };
    sprechtafel(r, { frage: d.frage, saetze: [], zusatz: hinweis.box });
    winken(eimer);
    eimer.focus();
    window.requestAnimationFrame(ordnen);
  }

  /** Gezogen: der Hinweis ist erledigt, die Tafel zeigt wieder die Aufgabe. Erst nach dem Loslassen, sonst rückte das Bild unter dem Finger. */
  function hinweisWeg() {
    if (!hinweis || zug || skalaZug || phase !== 'laeuft' || !neuerWert) return;
    if (hinweis.box.isConnected) { stopVorlesen(); r.sprechInhalt.replaceChildren(...hinweis.vorher); window.requestAnimationFrame(ordnen); }
    hinweis = null;
  }

  // ---------- Zahlen der Gruppe ----------
  // Nach dem Merken bleibt der Eimer stehen, und die Tafel nennt die Zahl: sprang er auf 0 m zurück, sah es aus, als hinge das Spiel, und
  // „Schätzung abgeben“ war gesperrt (Probespiel 21.12.2026). Dieselbe Zahl zählt erst wieder, wenn der Eimer dazwischen bewegt wurde.
  function zahlMerken() {
    if (gemerkt.length >= MERK_MAX) { hinweisZeigen(d.merken.voll.join(' ')); return; }
    if (phase !== 'laeuft' || !neuerWert) { const satz = neuerWert || !gemerkt.length ? zuerst : `Zieht ${griff} für die nächste Zahl.`; hinweisZeigen(satz); ansagen(r, satz); return; }
    gemerkt.push(wert);
    neuerWert = false;
    const t = d.merken;
    const kicker = fuellen(gemerkt.length === 1 ? t.eine : t.mehrere, { zahl: gemerkt.length });
    const voll = gemerkt.length >= MERK_MAX;
    const saetze = ['Eure Zahl ist gemerkt.', ...(voll ? t.voll : t.weiter)]; // Ansage für Vorleseprogramme
    const sicht = [`Zahl gemerkt: ${wert} m.${voll ? '' : ` Zieht ${griff} für die nächste Zahl.`}`, ...(voll ? t.voll : t.weiter.slice(1))];
    sprechtafel(r, { kicker, frage: d.frage, saetze: sicht, kern: sicht.map((_, i) => i) });
    // die Zahl aus dem Spiel hat keine Aufnahme: „Vorlesen“ spricht stattdessen den aufgenommenen Satz („Stellt die nächste Zahl ein.“)
    const zahlSatz = r.sprechInhalt.querySelector('.ms-satz');
    zahlSatz.setAttribute('data-nicht-vorlesen', '');
    if (!voll) zahlSatz.after(h('p', { class: 'ms-nur-ton', 'aria-hidden': 'true', text: t.weiter[0] }));
    knopfStand();
    ansagen(r, [kicker, ...saetze].join('. '));
    eimer.focus();
    window.requestAnimationFrame(ordnen);
  }
  /** Alle Zahlen nebeneinander, von klein nach groß, dazu die gemeinsame Schätzung; null, wenn keine gemerkt ist.
      `geloest`: die nächste Zahl wird hervorgehoben und darunter genannt, erst in der Auflösung, vorher verriete sie die Lösung. */
  function zahlenReihe(geloest = false) {
    if (!gemerkt.length) return null;
    const alle = [...gemerkt.map((v) => ({ v })), { v: wert, wir: true }].sort((a, b) => a.v - b.v || (a.wir ? 1 : -1));
    const naechste = Math.min(...alle.map(({ v }) => Math.abs(v - ziel(v, d))));
    const nah = ({ v }) => geloest && Math.abs(v - ziel(v, d)) === naechste; // ganze Meter: 8 und 10 bei 9 sind gleich nah
    const text = ({ v, wir }) => `${wir ? 'zusammen ' : ''}${v} m`;
    const schilder = alle.map((z) => h('li', { class: z.wir ? 'sf-wir' : '', 'data-nah': nah(z) }, text(z), nah(z) && treffer(z.v, d) ? symbol('haken') : null));
    const reihe = h('ul', { class: 'sf-zahlen', 'aria-label': 'Eure Zahlen' }, ...schilder);
    if (geloest) {
      const beste = alle.filter(nah);
      const wort = beste.some((z) => treffer(z.v, d)) ? 'Getroffen' : 'Am nächsten';
      const werte = [...new Set(beste.map(({ v }) => `${v} m`))].join(' und ');
      reihe.append(h('li', { class: 'sf-naechste' }, `${wort}: ${werte}`));
    }
    return reihe;
  }
  function punkteBauen() {
    for (const { e } of punkte) e.remove();
    punkte = [...new Set(gemerkt)].map((v) => ({ v, e: h('span', { class: 'sf-punkt', 'aria-hidden': 'true' }) }));
    pille.before(...punkte.map(({ e }) => e));
  }

  function zeichne(tiefe) {
    if (szene.seilZu) szene.seilZu(vy(tiefe));
    else szene.seil.setAttribute('y2', String(Math.max(szene.seilOben, vy(tiefe) - (szene.seilLuecke ?? 1))));
    if (!ansicht) return;
    const [x, y] = ansicht.px(szene.schachtX, tiefe);
    eimer.style.transform = `translate(${x}px, ${y}px)`;
    if (geste) geste.el.style.transform = eimer.style.transform;
    // Beim Schätzen steht die Zahl direkt am Eimer bzw. an der Blüte, erst die Auflösung rückt sie an die Skala
    const amObjekt = lauf !== null || (phase !== 'aufloesung' && phase !== 'geschafft');
    pille.style.transform = `translate(${pilleX === null || amObjekt ? x : pilleX}px, ${y}px)`;
    pille.classList.toggle('ms-wertpille--drueber', y > mitteY);
    pille.querySelector('.ms-wertpille-zahl').textContent = `${Math.round(tiefe)} m`;
    // Ortsschilder (z. B. „Basalt“) treten zurück, solange die Wertpille über ihnen steht
    // auch in der Auflösung („32 m“ lag bei 320 px auf „Toilette“)
    {
      const pr = pille.getBoundingClientRect();
      for (const { m, e } of marken) {
        if (m.wann === 'aufloesung') continue; // alle Schilder treten unter der Wertpille zurück
        e.classList.remove('ms-marke--verdeckt');
        const mr = e.getBoundingClientRect();
        e.classList.toggle('ms-marke--verdeckt', mr.left < pr.right + 4 && mr.right > pr.left - 4 && mr.top < pr.bottom + 2 && mr.bottom > pr.top - 2);
      }
    }
  }

  // ---------- Abbildung und Platz (Tafel und Leiste nie über der Skala) ----------
  function ordnen() {
    const W = r.root.clientWidth; const H = r.root.clientHeight;
    if (!W || !H) return;
    const f = freieFlaeche(r);
    // rechts Platz für die Zahlen der Skala, unten für die Beschriftung der Grube
    // oben Platz für den halben Eimer bei 0 m
    // 844 × 390: Tafel als Spalte rechts (stil/quer.css), die Szene steht ganz in der Fläche links davon (20.12.2026: Brunnenwasser,
    // Kamelie und Lösung lagen hinter der Spalte). sichtB/sichtH: so weit muss das Bild reichen, dahinter deckt die Tafel.
    const spalte = f.lage === 'quer' && !f.boden;
    schmal = f.lage === 'hoch' || spalte;
    r.root.toggleAttribute('data-spalte', spalte);
    const randR = spalte ? f.rechts + 8 : W;
    const sichtB = spalte ? f.rechts + 44 : W;
    const sichtH = f.lage === 'hoch' ? Math.min(H, f.unten + 40) : H;
    // Computer: eigener Ausschnitt der Szene, wenn sie einen hat (szene.quer). obenFrei: über der Bildmitte liegt kein Kopf (Stationszeile
    // steht links), die Szene darf bis 12 px
    // an den Rand; mitteBild: der Schacht steht in der Mitte des Bildschirms statt in der Mitte links der Zahlen.
    const S = !schmal && szene.quer ? { ...szene, ...szene.quer } : szene;
    const oben = (S.obenFrei ? 12 : f.oben) + 30; const unten = f.unten - (f.lage === 'quer' ? 16 : 4);
    if (unten - oben < 36) return; // kleine Handys (360 × 740): lieber kleine Szene als keine
    mitteY = (oben + unten) / 2;
    const links = f.links + (f.lage === 'quer' ? 12 : 0);
    const rechts = f.rechts - (!schmal ? Math.min(200 * (window.swEinheit ? window.swEinheit() : 1), W * 0.14) : 52);
    let k = (unten - oben) / (S.keyBottom - S.keyTop);
    k = Math.min(k, (rechts - links) / (S.rechts - S.links));
    let vbX = 0;
    // Kamelie am Handy (szene.hochFuellen): Lineal und Zahlen
    // stehen knapper neben der Blüte, damit das ganze Haus größer ins Bild passt
    const knapp = schmal && f.lage === 'hoch' && szene.hochFuellen;
    // hoch: Lineal samt Zahlen ganz im Bild, sonst rückt die Szene nach links;
    // das Hauptmotiv (szene.sichtLinks) bleibt dabei ganz sichtbar, sonst wird die Szene etwas kleiner (Sichtprüfung 17.12.2026c, 390 px)
    for (let runde = 0; runde < 8; runde++) {
      vbX = S.mitteBild ? szene.schachtX - W / 2 / k : S.mitteX - (links + rechts) / 2 / k;
      if (!schmal) break;
      const bedarf = Math.max((szene.lineal.x0 - vbX) * k, (szene.schachtX - vbX) * k + eimer.offsetWidth / 2 + 90) - 14 + Math.max(56, (szene.lineal.x1 - szene.lineal.x0) * k + 28) + 6 + 46;
      if (bedarf > randR - 6) vbX += (bedarf - (randR - 6)) / k;
      if (szene.sichtLinks === undefined || (szene.sichtLinks - vbX) * k >= 4) break;
      k *= 0.93;
    }
    // hoch deckt das Bild mindestens den Teil über der Aufgabentafel, ohne einfarbigen Streifen (Kamelie 390 px): dafür wird die
    // Szene größer, das Lineal rückt näher an die Blüte. Sichtbar ist das Bild bis knapp unter die runden Ecken der Tafel.
    const zahlB = Math.max(knapp ? 24 : 40, ...skalaTexte.map(({ e }) => e.offsetWidth));
    const linealB = (kk) => Math.max(knapp ? 44 : 56, (szene.lineal.x1 - szene.lineal.x0) * kk + (knapp ? 16 : 28));
    const linealGrenze = (kk) => (schmal ? randR - 4 - zahlB - 6 - linealB(kk) + 14 : Infinity);
    const platz = (kk) => linealGrenze(kk) - eimer.offsetWidth / 2 - 16; // äußerste Stelle des Eimers, bei der Lineal und Zahlen noch passen
    // Hauptmotiv ganz im Bild: sein linker Rand (sichtLinks) mindestens 4 px vom Bildrand (vorher bis 8 px darüber hinaus, das Glashaus war angeschnitten)
    const hausPasst = (kk) => (szene.schachtX - szene.sichtLinks) * kk + 4 <= platz(kk);
    if (f.lage === 'hoch' && szene.rahmen && szene.sichtLinks !== undefined && (knapp || k < sichtH / szene.rahmen.h)) {
      // knapp: so groß, wie Haus, Blüte, Lineal und Zahlen nebeneinander passen und die Szene über der Tafel Platz hat; gleicher
      // Maßstab beim Schätzen und im Spiel (die Breite entscheidet, nicht die Höhe der Tafel)
      const kZiel = knapp ? (unten - oben) / (szene.keyBottom - szene.keyTop) : (sichtH / szene.rahmen.h) * 1.002;
      if (knapp) while (k > 4 && !hausPasst(k)) k *= 0.99;
      while (k < kZiel && hausPasst(k * 1.01)) k *= 1.01;
      vbX = szene.schachtX - platz(k) / k;
    }
    const hoehe = (S.keyBottom - S.keyTop) * k;
    // knapp: die Szene steht unten auf der Tafel (Schienen knapp darüber), der Himmel darüber ist im Bild einfarbig
    const top = oben + Math.max(0, (unten - oben - hoehe) / (knapp ? 1 : 2));
    let vbY = S.keyTop - top / k;
    // Bild füllt immer den ganzen Bildschirm, ohne Kopie und ohne Leerstreifen: Maßstab mindestens so
    // groß, dass das Bild Breite und Höhe deckt; die Mitte der Skala bleibt an ihrer Stelle, dann wird der Ausschnitt ins Bild geschoben
    const R = szene.rahmen;
    if (R) {
      // hochkant (Handy, Tablet hoch) deckt das Bild nur die Breite: sonst würde die Szene so groß, dass Motiv, Figur und Skala
      // unter der Aufgabentafel verschwinden; über und unter dem Bild läuft dann Himmel- bzw. Bodenfarbe aus dem Bildrand weiter
      const kMin = (f.lage === 'quer' || W >= H ? Math.max(sichtB / R.b, H / R.h) : W / R.b) * 1.001;
      if (k < kMin) {
        const mY = (S.keyTop + S.keyBottom) / 2;
        const ax = (S.mitteX - vbX) * k; const ay = (mY - vbY) * k;
        k = kMin; vbX = S.mitteX - ax / k; vbY = mY - ay / k;
      }
      // Computer: das untere Ende der Skala bleibt über der Tafel (Burgbrunnen 1920 px: bei 115 m hing der Eimer dahinter), dafür rückt
      // die Szene höchstens 6 % der Höhe nach oben. Endet das Bild dann zu früh, läuft der Basalt weiter (randFortsetzen).
      if (!schmal) vbY = Math.max(vbY, Math.min(S.keyBottom - unten / k, vbY + H * 0.06 / k));
      const noetig = schmal ? szene.schachtX - platz(k) / k : -Infinity;
      vbX = Math.max(R.x, Math.min(Math.max(vbX, noetig), Math.max(R.x + R.b - W / k, Math.min(R.x + R.b - sichtB / k, noetig))));
      // quer deckt das Bild die ganze Höhe. Hoch geht vor, dass die Skala über der Tafel bleibt (Auflösung im Grubenschacht am Handy,
      // 20.12.2026: Eimer und „32 m“ lagen hinter der Tafel); darunter darf das Bild enden, sobald die Tafel es verdeckt.
      const tiefste = f.lage === 'hoch' ? Math.max(R.y + R.h - H / k, Math.min(R.y + R.h - sichtH / k, S.keyBottom - unten / k))
        : R.y + R.h - H / k + Math.max(0, Math.min(H * 0.06 / k, S.keyBottom - unten / k - (R.y + R.h - H / k)));
      // knapp (Kamelie hoch): über dem Bild darf der Himmel weiterlaufen, der obere Bildrand ist dort einfarbig wie die Himmelsfläche
      // (gemessen 20.12.2026: Bildpunkt 119/188/253, Fläche #77bdfc), so steht die Szene auf der Tafel statt auf leerer Wiese
      if (sichtH / k <= R.h) vbY = Math.max(Math.min(vbY, tiefste), knapp && szene.himmelFrei ? -Infinity : R.y);
    }
    szene.svg.setAttribute('viewBox', `${vbX} ${vbY} ${W / k} ${H / k}`);
    const pxS = (x, y) => [(x - vbX) * k, (y - vbY) * k];
    ansicht = { k, pxS, px: (x, t) => pxS(x, vy(t)), tiefe: (py) => (hoch ? d.max - (py / k + vbY) : (py / k + vbY) / c) };
    r.root.style.setProperty('--ms-m', `${k}px`);
    // Sichtprüfung 17.12. (Brunnen 390 px): 20 m sind unter 40 px. Dann stehen Eimer, Skala und Schilder in Bildpunkten
    // nebeneinander statt an ihrer Meter-Stelle, sonst liegen sie übereinander.
    eng = schmal && k * c * 20 < 40;
    if (eng) r.root.dataset.skalaEng = ''; else delete r.root.dataset.skalaEng;
    // Eimer bzw. Blüte im Maßstab der Szene: Eimer etwa 10 m (Brunnenrand im Bild rund 21 m), Blüte etwa 1,6 m (Krone rund 9 m)
    // (Zeichnung füllt rund 62 % ihres Aufklebers, darum / 0.62)
    // Eimer schmaler als der gemalte Schacht (60 % seiner Breite), Blüte in Blütengröße (rund 0,5 m)
    // beides doppelt so groß gezeichnet, damit Kinder sehen, was sie ziehen; Tiefe und Skala unverändert. Der
    // Eimer bleibt schmaler als der gemalte Brunnenrand. Blüte am Handy rund 25 px und Eimer im Grubenschacht am Computer rund 20 px zu
    // klein; Blüte jetzt 34 bis 40 px
    // (im Ring von 42 px), der Eimer am Computer füllt den Schacht zu 94 % (S.eimerAnteil), bleibt also schmaler als er.
    const bildPx = 2 * (szene.schachtB ? Math.max(10, Math.min(34, (S.eimerAnteil || 0.43) * szene.schachtB * k)) : hoch ? Math.max(17, Math.min(20, 0.5 * k)) : Math.max(18, Math.min(28, 10 * k)));
    r.root.style.setProperty('--ms-eimer-bild', `${Math.round(bildPx / 0.62)}px`);
    // Hinweise links des Schachts (Toilette, Grube) enden vor Eimer und Schacht, auch auf schmalen Geräten (Bewerter 3, 390 px)
    const schachtLinks = ansicht.pxS(szene.schachtX, 0)[0] - eimer.offsetWidth / 2 - 14;
    const fb = figur ? figurSetzen(f, W, k) : null;
    for (const { m, e } of marken) {
      let [x, y] = ansicht.pxS(m.x, m.d);
      // Schilder links, die auf der Figur lägen, rücken links neben sie (passt das nicht, darüber)
      if (fb && m.seite === 'links' && y > fb.top - 12 && y < fb.bottom + 12 && x > fb.left - 6) {
        if (fb.left - 6 - e.offsetWidth - 8 > 6) x = fb.left - 6; else y = fb.top - 18;
      }
      // am linken Rand nie abgeschnitten: lieber etwas näher an den Eimer als ausgeblendet
      if (m.seite === 'links' && (m.art === 'hinweis' || eng)) x = Math.max(Math.min(x, schachtLinks + 8), e.offsetWidth + 14);
      e.style.transform = `translate(${x}px, ${y}px)`;
      // Marken außerhalb des sichtbaren Ausschnitts (z. B. Elbe auf schmalen Geräten) ausblenden
      const w = e.offsetWidth;
      const li = e.classList.contains('ms-marke--links') ? x - w - 8 : e.classList.contains('ms-marke--mitte') ? x - w / 2 : x;
      e.classList.toggle('ms-marke--aus', li < 6 || li + w > randR - 6 || y < f.oben || y > f.unten);
    }
    let [sx0, syA] = ansicht.px(szene.lineal.x0, d.min);
    // Skala nie über Eimer und Seil: rechts daneben, quer mit Platz für die Abstandszahl dazwischen
    // … und hoch nie so weit rechts, dass Lineal oder Zahlen abgeschnitten werden (Kamelie 390 px)
    const amEimer = ansicht.pxS(szene.schachtX, 0)[0] + eimer.offsetWidth / 2;
    sx0 = Math.max(Math.min(Math.max(sx0, amEimer + (eng ? 22 : 90)), linealGrenze(k)), amEimer + 16);
    linealX = sx0;
    const [, syB] = ansicht.px(szene.lineal.x1, d.max);
    const breite = linealB(k);
    const sy0 = Math.min(syA, syB); const sy1 = Math.max(syA, syB);
    Object.assign(skalaFlaeche.style, { left: `${sx0 - 14}px`, top: `${sy0 - 10}px`, width: `${breite}px`, height: `${sy1 - sy0 + 20}px` });
    striche.style.setProperty('--ms-meter', `${k * c}px`);
    striche.style.top = '10px';
    striche.style.height = `${sy1 - sy0}px`;
    const skalaRechts = sx0 - 14 + breite;
    const zahlSchritt = zahlTakt * k * c < 26 ? 2 : 1; // eng: nur jede zweite Zahl, sonst berühren sie sich
    // reicht das Lineal unter die Tafel (Burgbrunnen 1920 px), bleibt nur die Zahl weg, die sie halb verdecken würde
    skalaTexte.forEach(({ t, e }, i) => {
      const [, y] = ansicht.px(szene.lineal.x1, t);
      e.style.transform = `translate(${skalaRechts + 6}px, ${y}px)`;
      e.classList.toggle('ms-skala-zahl--aus', i % zahlSchritt !== 0 || y + e.offsetHeight / 2 > f.unten + 12);
    });
    pilleX = !schmal ? skalaRechts + 6 + zahlB + 12 : null;
    if (vg) massLegen();
    const wandX = Math.max(bildPx / 2, ((szene.schachtB || 0) / 2) * k); // Striche außen an der Schachtwand, nicht halb auf dem dunklen Schacht
    for (const { v, e } of punkte) {
      const [x, y] = ansicht.px(szene.schachtX, v);
      e.style.transform = `translate(${x - wandX - 12}px, ${y}px)`;
      e.hidden = y > f.unten - 6; // unter der Tafel nicht sichtbar, die Zahl steht in der Reihe
    }
    if (lauf !== null) { zeichne(lauf); linieLegen(); } else if (phase === 'aufloesung' || phase === 'geschafft') zeigeAbstand(); else zeichne(geste ? geste.stand : wert);
    if (geste) gesteWeg();
  }
  /* Maß links neben Schacht bzw. Blüte, im Maßstab der Skala; das Schild steht an seinem Ende, quer nie über den linken Rand */
  function massLegen() {
    const eh = window.swEinheit ? window.swEinheit() : 1;
    const [mx, y0] = ansicht.px(szene.schachtX, d.min); const [, y1] = ansicht.px(szene.schachtX, vg.wert);
    const halb = szene.schachtB ? Math.max(1.5, szene.schachtB * 0.72) * ansicht.k + 10 * eh : 20 * eh;
    const x = mx - halb;
    Object.assign(mass.style, { left: `${x}px`, top: `${Math.min(y0, y1)}px`, height: `${Math.abs(y1 - y0)}px` });
    if (!massSchild) return;
    // am Handy steht das Bild über dem Text, damit das Maß daneben frei bleibt; das Schild bleibt unter dem Nullstrich (Brunnenrand)
    // sehr schmale Handys (320, 360 px): nur Bild und Zahl, sonst deckt das Schild den Schacht zu (Durchsicht 21.12.2026 Nr. 4)
    massSchild.classList.toggle('sf-mass-schild--klein', r.root.clientWidth < 380);
    massSchild.classList.remove('sf-mass-schild--hoch');
    massSchild.classList.toggle('sf-mass-schild--hoch', massSchild.offsetWidth + 8 > x - 10 * eh);
    const y = Math.max(y1, y0 + massSchild.offsetHeight / 2 + 4);
    massSchild.style.transform = `translate(${Math.max(massSchild.offsetWidth + 6, x - 10 * eh)}px, ${y}px)`;
    if (phase === 'aufloesung' || phase === 'geschafft') return;
    const s = massSchild.getBoundingClientRect();
    for (const { e } of marken) { // „Basalt“ am Handy: tritt zurück, solange das Maß dort steht
      const m = e.getBoundingClientRect();
      if (m.left < s.right + 4 && m.right > s.left - 4 && m.top < s.bottom + 2 && m.bottom > s.top - 2) e.classList.add('ms-marke--aus');
    }
  }
  /* Schätzung der Gruppe, bevor der Eimer fällt: Linie am Schacht, quer mit Schild in der Spalte der Lösung, hoch nennt sie die Tafel */
  function linieLegen() {
    const [lx, ly] = ansicht.px(szene.schachtX, Number(schaetzLinie.dataset.tiefe));
    schaetzLinie.style.transform = `translate(${lx}px, ${ly}px)`;
    schaetzLinie.classList.toggle('ms-schaetzlinie--still', pilleX === null);
    if (pilleX === null) return;
    Object.assign(schaetzLinie.firstChild.style, { right: 'auto', left: `${pilleX - (lx - 46)}px`, top: '0', translate: '0 -50%' });
  }
  /* Figur: Füße auf dem Boden der Szene (szene.figur: x = Kante, an der sie steht, y = Boden, seite = links/rechts davon),
     Größe nach Maßstab, nie über den Rand; gibt ihr Rechteck zurück */
  function figurSetzen(f, W, k) {
    const sf = szene.figur;
    const eh = (window.swEinheit ? window.swEinheit() : 1); // Maßeinheit ab 1440 px
    const hoehe = Math.round(Math.max((schmal ? 64 : 96) * eh, Math.min((schmal ? 104 : 170) * eh, sf.hoehe * k)));
    const breite = Math.round(hoehe * 765 / 1113);
    const [gx, gy] = ansicht.pxS(sf.x, sf.y);
    let x = sf.seite === 'links' ? gx - breite - 4 : gx + 4;
    x = Math.max(4, Math.min(W - breite - 4, x));
    const y = gy - hoehe + Math.round(hoehe * 0.03);
    Object.assign(figur.style, { left: `${x}px`, top: `${y}px` });
    figur.style.setProperty('--fig-b', `${breite}px`);
    figur.style.setProperty('--fig-h', `${hoehe}px`);
    figur.toggleAttribute('data-spiegel', sf.seite === 'rechts');
    return { left: x, right: x + breite, top: y, bottom: y + hoehe };
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);

  // ---------- Ziehen am Eimer und an der Skala ----------
  let zug = null;
  eimer.addEventListener('pointerdown', (e) => {
    if (phase === 'frage' || phase === 'grund' || phase === 'aufloesung' || phase === 'geschafft' || !ansicht) return;
    const rr = r.root.getBoundingClientRect();
    const [, y] = ansicht.px(szene.schachtX, wert);
    zug = { versatz: e.clientY - rr.top - y, start: wert };
    eimer.setPointerCapture(e.pointerId);
    eimer.classList.add('ms-eimer--gezogen');
    eimer.style.cursor = 'grabbing';
    ton('ziehen');
  });
  eimer.addEventListener('pointermove', (e) => {
    if (!zug) return;
    const rr = r.root.getBoundingClientRect();
    setze(ansicht.tiefe(e.clientY - rr.top - zug.versatz));
  });
  const loslassen = () => { if (zug) { zug = null; eimer.classList.remove('ms-eimer--gezogen'); eimer.style.cursor = 'grab'; ton('ablegen'); pendeln(); ansagen(r, `${wert} ${d.einheit}`); hinweisWeg(); } };
  eimer.addEventListener('pointerup', loslassen);
  eimer.addEventListener('pointercancel', loslassen);
  eimer.addEventListener('keydown', (e) => {
    const v = hoch ? -1 : 1; // hoch: Pfeil nach oben macht den Wert größer
    const schritte = { ArrowDown: v, ArrowRight: 1, ArrowUp: -v, ArrowLeft: -1, PageDown: 5 * v, PageUp: -5 * v };
    if (e.key in schritte) { setze(wert + schritte[e.key], { ansage: false }); e.preventDefault(); }
    else if (e.key === 'Home') { setze(d.min); e.preventDefault(); }
    else if (e.key === 'End') { setze(d.max); e.preventDefault(); }
    hinweisWeg();
  });
  let skalaZug = false; let skalaStart = wert;
  // Escape während des Ziehens (Eimer oder Skala): der Wert springt auf den Stand vor dem Drücken zurück (2.5.2 Zeigerabbruch)
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || (!zug && !skalaZug) || !r.root.isConnected) return;
    const zurueckAuf = zug ? zug.start : skalaStart;
    if (zug) { zug = null; eimer.classList.remove('ms-eimer--gezogen'); eimer.style.cursor = 'grab'; }
    skalaZug = false;
    setze(zurueckAuf);
    ansagen(r, `${wert} ${d.einheit}`);
    e.preventDefault(); e.stopPropagation();
  }, true);
  skalaFlaeche.addEventListener('pointerdown', (e) => {
    if (phase === 'frage' || phase === 'grund' || phase === 'aufloesung' || phase === 'geschafft' || !ansicht) return;
    skalaStart = wert;
    skalaZug = true;
    skalaFlaeche.setPointerCapture(e.pointerId);
    ton('ziehen');
    setze(ansicht.tiefe(e.clientY - r.root.getBoundingClientRect().top));
  });
  skalaFlaeche.addEventListener('pointermove', (e) => { if (skalaZug) setze(ansicht.tiefe(e.clientY - r.root.getBoundingClientRect().top)); });
  skalaFlaeche.addEventListener('pointerup', () => { if (skalaZug) { skalaZug = false; ton('ablegen'); pendeln(); ansagen(r, `${wert} ${d.einheit}`); hinweisWeg(); } });

  // Seil und Eimer schwingen nach dem Loslassen aus, wenige Bildpunkte weit, damit der Eimer im Schacht bleibt; Wert und Zahl stehen still
  let pendelNr = 0;
  function pendeln() {
    if (ruhend() || hoch || !ansicht || szene.seilZu) return;
    const nr = ++pendelNr; const t0 = performance.now(); const dauer = DAUER * 3.2;
    const zeichnung = eimer.querySelector('svg');
    const jeEinheit = ansicht.pxS(szene.schachtX + 1, 0)[0] - ansicht.pxS(szene.schachtX, 0)[0];
    const schritt = (jetzt) => {
      if (nr !== pendelNr) return;
      const t = Math.min(1, Math.max(0, (jetzt - t0) / dauer));
      const px = 5 * Math.sin(t * Math.PI * 5) * (1 - t) ** 1.4;
      szene.seil.setAttribute('x2', String(szene.schachtX + px / jeEinheit));
      zeichnung.style.transformOrigin = '50% 8%';
      zeichnung.style.transform = t < 1 ? `translateX(${px}px) rotate(${-px * 3.2}deg)` : '';
      if (t < 1 && r.root.isConnected) window.requestAnimationFrame(schritt);
    };
    window.requestAnimationFrame(schritt);
  }

  function wiederholen(k, schritt) {
    let warte = null; let takt = null;
    const stopp = () => { window.clearTimeout(warte); window.clearInterval(takt); };
    k.addEventListener('pointerdown', (e) => {
      if (k.disabled) return;
      e.preventDefault();
      setze(wert + schritt);
      warte = window.setTimeout(() => { takt = window.setInterval(() => setze(wert + schritt), 90); }, 420);
    });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) k.addEventListener(ev, () => { if (warte) { stopp(); warte = null; ansagen(r, `${wert} ${d.einheit}`); hinweisWeg(); } });
    k.addEventListener('click', (e) => { if (e.detail === 0) { setze(wert + schritt, { ansage: true }); hinweisWeg(); } });
  }

  // ---------- Geste: zeigt ohne Lesen, was zu tun ist, sobald die Gruppe gemeinsam setzt (nie beim stillen Denken) ----------
  // Eine Hand fasst Eimer bzw. Blüte, zieht sie einmal ein Stück und bringt sie zurück; Seil und Zahl laufen mit. Der erste Tipp oder
  // Tastendruck beendet sie. Reduzierte Bewegung: ruhiges Bild mit Ring, Weg und Hand bis zum ersten Tipp. Am Wert ändert sich nichts.
  const gesteWert = (anteil) => d.min + (d.max - d.min) * GESTE_WEG * anteil;
  function gesteWeg() {
    const weg = ansicht.px(szene.schachtX, gesteWert(1))[1] - ansicht.px(szene.schachtX, d.min)[1];
    geste.el.style.setProperty('--geste-weg', `${Math.round(weg)}px`);
  }
  function gesteZeigen() {
    if (gesteGesehen || geste || !ansicht || zug || wert !== d.min || !r.root.isConnected || phase !== 'leer') return;
    const teile = ['bahn', 'ring', 'hand'].map((art) => h('span', { class: `ms-geste-${art}` }));
    const bild = h('div', { class: 'ms-geste', 'aria-hidden': 'true', 'data-hoch': hoch, 'data-still': ruhend() }, teile);
    const abbruch = new AbortController();
    const ende = (e) => {
      const { stand } = geste;
      geste = null;
      abbruch.abort();
      bild.remove();
      // wer den Eimer mitten in der Bewegung greift, behält ihn in der Hand
      if (e && e.type === 'pointerdown' && eimer.contains(e.target) && stand > d.min) setze(stand); else zeichne(wert);
    };
    geste = { el: bild, stand: d.min, ende };
    r.root.append(bild);
    for (const art of ['pointerdown', 'keydown']) window.addEventListener(art, ende, { capture: true, signal: abbruch.signal });
    gesteWeg();
    zeichne(d.min);
    if (ruhend()) return;
    const sanft = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
    let t = 0; // ms im Grundtempo: fassen, ziehen, halten, zurück
    const t0 = performance.now();
    let zuletzt = t0;
    const schritt = (jetzt) => {
      if (!geste || geste.el !== bild || !r.root.isConnected) return;
      t += Math.min(100, Math.max(0, jetzt - zuletzt)) * (280 / DAUER); // höchstens 100 ms je Bild: auf langsamen Geräten springt die Hand nicht
      zuletzt = jetzt;
      bild.toggleAttribute('data-an', t > 20 && t < 2050);
      bild.toggleAttribute('data-druck', t > 260 && t < 1980);
      const anteil = t < 460 ? 0 : t < 1260 ? sanft((t - 460) / 800) : t < 1460 ? 1 : t < 1960 ? 1 - sanft((t - 1460) / 500) : 0;
      geste.stand = gesteWert(anteil);
      zeichne(geste.stand);
      if (t < 2230 && jetzt - t0 < 4500) { window.requestAnimationFrame(schritt); return; }
      gesteGesehen = true;
      ende();
    };
    window.requestAnimationFrame(schritt);
  }

  // ---------- Ablauf ----------
  function tippZeigen() {
    if (phase === 'grund' || phase === 'aufloesung' || phase === 'geschafft') return;
    const box = h('p', { class: 'ms-tipp' }, symbol('tipp'), h('span', { text: d.tipp.join(' ') }));
    sprechtafel(r, { frage: phase === 'frage' ? d.rueck.einigFrage : d.frage, saetze: phase === 'frage' ? [fuellen(d.rueck.einigSatz, { wert })] : [phase === 'schaetzen' ? d.gleichzeitig.saetze[0] : aufgabe()], zusatz: box });
    tipp.setAttribute('aria-pressed', 'true');
    ansagen(r, `Tipp: ${d.tipp.join(' ')}`);
    window.requestAnimationFrame(ordnen);
  }

  function hauptaktion() {
    if (haupt.getAttribute('aria-disabled') === 'true') {
      if (phase === 'grund') { const wege = [...r.sprechInhalt.querySelectorAll('.sf-weg')]; wege.forEach(winken); wege[0].focus(); return; } // jeder Knopf für sich: die ganze Zeile schwenkte unter dem Finger weg
      if (phase === 'leer') { hinweisZeigen(`${zuerst} Dann könnt ihr abgeben.`); ansagen(r, aufgabe()); }
      return;
    }
    if (phase === 'schaetzen') return setzen();
    if (phase === 'laeuft') return fragen();
    if (phase === 'frage') return d.warum ? begruenden() : aufloesen();
    if (phase === 'grund') return aufloesen();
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
    window.setTimeout(gesteZeigen, 350);
  }

  /** Karte so hoch lassen wie vor dem Tippen: Bild und Eimer springen zwischen Schätzen, Einigen und Begründen nicht. */
  function hoeheHalten(vorher) {
    r.sprechInhalt.style.minHeight = '';
    const fehlt = vorher - r.seite.offsetHeight;
    if (fehlt > 0) r.sprechInhalt.style.minHeight = `${r.sprechInhalt.offsetHeight + fehlt}px`;
  }

  function fragen() {
    const vorher = r.seite.offsetHeight;
    phase = 'frage';
    zustand(r, 'frage');
    const reihe = zahlenReihe();
    punkteBauen();
    sprechtafel(r, { kicker: d.kicker, frage: d.rueck.einigFrage, saetze: reihe ? [] : [fuellen(d.rueck.einigSatz, { wert })] }); // mit Reihe steht „zusammen 25 m“ dort
    if (reihe) r.sprechInhalt.firstElementChild.after(reihe);
    haupt.replaceChildren(symbol('haken'), h('span', { class: 'ms-knopf-text', text: 'Ja, abgeben' }));
    knopfStand();
    hoeheHalten(vorher);
    ansagen(r, [d.rueck.einigFrage, fuellen(d.rueck.einigSatz, { wert }), reihe ? `Eure Zahlen: ${[...gemerkt].sort((a, b) => a - b).join(', ')}.` : ''].join(' '));
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  // Klasse 7–8: Begründung in einem gesprochenen Satz; erst wenn die Gruppe ihren Weg angetippt hat, geht es zur Auflösung
  let weg = '';
  function begruenden() {
    const vorher = r.seite.offsetHeight;
    phase = 'grund';
    weg = '';
    r.root.dataset.grund = '';
    const t = d.warum;
    const wege = t.wege.map((w) => h('button', { type: 'button', class: 'sf-weg', 'aria-pressed': 'false', text: w, on: { click: () => {
      weg = w;
      for (const k of wege) k.setAttribute('aria-pressed', String(k.textContent === w));
      haupt.removeAttribute('aria-disabled');
      ansagen(r, fuellen(t.danach, { weg: w }));
    } } }));
    const frage = fuellen(t.frage, { wert }); const satz = fuellen(t.satz, { wert });
    sprechtafel(r, { kicker: d.kicker, frage, saetze: [satz], zusatz: h('div', { class: 'sf-wege', role: 'group', 'aria-label': t.wir }, ...wege) });
    knopfStand();
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: t.knopf }), symbol('pfeil'));
    haupt.setAttribute('aria-disabled', 'true');
    ansagen(r, `${frage} ${satz}`);
    hoeheHalten(vorher);
    window.requestAnimationFrame(ordnen);
    wege[0].focus();
  }

  function zurueck() {
    delete r.root.dataset.grund;
    r.sprechInhalt.style.minHeight = '';
    haupt.removeAttribute('aria-disabled');
    phase = wert === d.min ? 'leer' : 'laeuft';
    zustand(r, phase);
    sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: auftragsTexte(), kern });
    knopfStand();
    window.requestAnimationFrame(ordnen);
    eimer.focus();
  }

  // Auflösung in drei Schritten: 1. Schätzung der Gruppe steht, 2. der Eimer fällt von oben an ihr vorbei oder bleibt darüber,
  // 3. Abstand und Erklärung. Die Tafel hat von Anfang an ihre endgültige Größe (sf-spaet ist nur unsichtbar), damit nichts springt.
  function aufloesen() {
    zwischenstand(rohdaten, null);
    delete r.root.dataset.grund;
    r.sprechInhalt.style.minHeight = '';
    phase = 'aufloesung';
    stopVorlesen();
    const schaetzung = wert;
    const rm = rueckmeldung(schaetzung, d, hoch);
    const reihe = zahlenReihe(true);
    const eure = schmal && !reihe ? `Eure Schätzung: ${zahlDe(schaetzung)} ${d.einheit}.` : '';
    const auflSaetze = [eure, rm.satz, ...d.aufloesung].filter(Boolean);
    // knapp (kleine Handys): die ersten drei Sätze bleiben, vorgelesen wird alles
    sprechtafel(r, { kicker: weg ? fuellen(d.warum.danach, { weg }) : d.titel, frage: '', saetze: auflSaetze, kern: [0, 1, 2] });
    for (const satz of r.sprechInhalt.children) satz.classList.toggle('sf-spaet', satz.textContent !== eure);
    const faellt = h('span', { class: 'sf-faellt', text: hoch ? d.rueck.steigt : d.rueck.faellt });
    r.sprechInhalt.prepend(h('h2', { class: 'ms-frage sf-titel' }, h('span', { class: 'ms-rueck sf-spaet' }, symbol(rm.sym), h('span', { text: rm.titel })), faellt), ...(reihe ? [reihe] : []));
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.setAttribute('aria-disabled', 'true');
    eimer.setAttribute('aria-disabled', 'true');
    eimer.tabIndex = -1;
    // Nach der Auflösung zählt die Schätzung nicht mehr: Plus und Minus gesperrt statt ohne Wirkung (Freigabe-Tor 17.12.2026)
    minus.disabled = true;
    plus.disabled = true;
    schaetzLinie.querySelector('.ms-schaetzlinie-text').textContent = `Eure Schätzung: ${schaetzung} m`;
    schaetzLinie.dataset.tiefe = String(schaetzung);
    zustand(r, 'faellt');
    lauf = schaetzung;
    haupt.focus();
    window.requestAnimationFrame(() => { ordnen(); fallen(enthuellen); });

    function enthuellen() {
      lauf = null;
      ton(rm.nah ? 'richtig' : 'ablegen'); // eine Schätzung ist nie falsch: weit daneben hört man nur den Aufprall
      if (ansicht) aufprall(r, ansicht.px(szene.schachtX, d.loesung), hoch ? 'bluete' : r.root.dataset.szene === 'brunnen' ? 'wasser' : 'staub');
      if (!ruhend() && !hoch) {
        r.feld.animate([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: DAUER, easing: 'ease-out' });
        eimer.querySelector('svg').animate([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(-12deg)', easing: 'ease-in' }, { transform: 'none' }, { transform: 'translateY(-10%) rotate(5deg)', easing: 'ease-in' }, { transform: 'none' }], { duration: DAUER * 2, easing: 'ease-out' });
      }
      faellt.remove();
      zustand(r, 'aufloesung');
      r.root.dataset.nah = rm.nah ? 'ja' : 'nein';
      haupt.removeAttribute('aria-disabled');
      pille.classList.add('ms-wertpille--loesung');
      ordnen();
      const zeile = reihe ? reihe.querySelector('.sf-naechste').textContent : '';
      const naechste = zeile && `${zeile}.`;
      ansagen(r, `${rm.titel} ${rm.satz} ${d.aufloesung.join(' ')} ${naechste}`);
    }
  }

  // Eimer hochziehen, kurz halten (er schwingt am Seil), dann fällt er die ganze Tiefe hinunter; die Blüte steigt und wird oben langsamer
  function fallen(fertig) {
    if (ruhend()) { fertig(); return; }
    const bewege = (von, bis, form, dauer, dann) => {
      const t0 = performance.now();
      const schritt = (jetzt) => {
        if (!r.root.isConnected) return;
        const t = Math.min(1, Math.max(0, (jetzt - t0) / dauer));
        lauf = von + (bis - von) * form(t);
        zeichne(lauf);
        if (t < 1) window.requestAnimationFrame(schritt); else dann();
      };
      window.requestAnimationFrame(schritt);
    };
    bewege(lauf, d.min, (t) => 1 - (1 - t) ** 2, DAUER, () => {
      pendeln();
      window.setTimeout(() => bewege(d.min, d.loesung, hoch ? (t) => 1 - (1 - t) ** 2 : (t) => t * t, FALL, fertig), HALT);
    });
  }

  function zeigeAbstand() {
    if (!ansicht) return;
    if (figur) figur.setAttribute('data-jubel', '');
    const schaetzung = Number(schaetzLinie.dataset.tiefe);
    zeichne(d.loesung);
    pille.querySelector('.ms-wertpille-zahl').textContent = d.loesungSchild || `${d.ungefaehr ? 'rund ' : ''}${zahlDe(d.loesung)} m`;
    // eng (Brunnen am Handy): das Schild am Ziel („Wasser“) steht in der Lösungspille, sonst fände es keinen Platz
    pille.dataset.ziel = eng && szene.loesungText ? szene.loesungText : '';
    for (const { m, e } of marken) if (m.text === szene.loesungText) e.classList.toggle('ms-marke--aus', eng);
    const [lx, ly] = ansicht.px(szene.schachtX, schaetzung);
    schaetzLinie.style.transform = `translate(${lx}px, ${ly}px)`;
    // Beschriftung links der Linie; reicht der Platz nicht, darunter
    const textBreite = schaetzLinie.firstChild.offsetWidth;
    schaetzLinie.classList.remove('ms-schaetzlinie--still');
    const knapp = !eng && lx - 46 - 6 - textBreite < 8;
    // eng: über die Linie, wenn der Eimer darunter hängt, sonst darunter (nie unter dem Eimer)
    const [, loesungY] = ansicht.px(szene.schachtX, d.loesung);
    schaetzLinie.classList.toggle('ms-schaetzlinie--oben', knapp && ly <= loesungY);
    schaetzLinie.classList.toggle('ms-schaetzlinie--unten', knapp && ly > loesungY);
    // eng: Beschriftung links, von der Lösung weg (darüber oder darunter); die Lösung steht links neben dem Eimer
    schaetzLinie.classList.toggle('ms-schaetzlinie--links-oben', eng && ly <= loesungY);
    schaetzLinie.classList.toggle('ms-schaetzlinie--links-unten', eng && ly > loesungY);
    const links = eng || (Boolean(d.verdeckt) && pilleX === null); // zweite Frage am Brunnen: neben dem Eimer, nie über dem Brunnen
    pille.classList.toggle('ms-wertpille--links', links);
    // schmale Handys: die Lösungspille nie über den linken Rand (Sichtprüfung 17.12.2026c, 360 px)
    pille.style.marginLeft = '';
    if (links) { const pl = pille.getBoundingClientRect().left - r.root.getBoundingClientRect().left; if (pl < 6) pille.style.marginLeft = `${Math.ceil(6 - pl)}px`; }
    // eng: Beschriftung der Schätzung nie über den linken Rand hinaus (sie steht über bzw. unter der Linie, nicht am Eimer)
    const text = schaetzLinie.firstChild;
    text.style.left = ''; text.style.right = ''; text.style.top = ''; text.style.translate = '';
    if (eng) { text.style.right = 'auto'; text.style.left = `${Math.max(-(textBreite + 6), 8 - (lx - 46))}px`; }
    abstandBand.classList.toggle('ms-abstand--still', eng);
    // Die Beschriftung lag quer über Dach, Krone bzw. Schacht. Quer steht sie in der Spalte der Lösung (darüber
    // oder darunter, von der Lösung weg), hoch entfällt sie: die Tafel nennt die Schätzung, die Linie bleibt.
    if (pilleX !== null) {
      schaetzLinie.classList.remove('ms-schaetzlinie--oben', 'ms-schaetzlinie--unten');
      text.style.right = 'auto';
      text.style.left = `${pilleX - (lx - 46)}px`;
      // tiefe Schätzung (Burgbrunnen 115 m): das Schild bleibt über der Tafel, nie näher als 30 px an der Lösung
      const bisTafel = freieFlaeche(r).unten - 8 - text.offsetHeight - ly;
      text.style.top = ly <= loesungY ? `${Math.min(0, loesungY - ly - 30)}px` : `${Math.max(loesungY - ly + 30, Math.min(0, bisTafel))}px`;
      text.style.translate = ly <= loesungY ? '0 -100%' : '0 0';
    } else schaetzLinie.classList.add('ms-schaetzlinie--still');
    // schmal: Lösungspille auf die Seite des Eimers, auf der die Linie der Schätzung nicht liegt, außer unten ist kein Platz bis zur Tafel
    // Höhe (Kamelie): die Lösung steht auf ihrer Höhe neben der Skala, links an der Blüte, sonst läse man sie bei 12 m ab
    pille.classList.toggle('ms-wertpille--hoehe', hoch && pilleX === null);
    if (pilleX === null && !links && !hoch) {
      const passtUnten = loesungY + 28 + pille.offsetHeight + 4 < freieFlaeche(r).unten;
      pille.classList.toggle('ms-wertpille--drueber', ly > loesungY || !passtUnten);
    }
    const ax = linealX ?? ansicht.px(szene.lineal.x0, d.loesung)[0];
    const a0 = Math.min(ly, loesungY); const a1 = Math.max(ly, loesungY);
    Object.assign(abstandBand.style, { left: `${ax - 6}px`, top: `${a0}px`, height: `${Math.max(2, a1 - a0)}px` });
    const abstandM = Math.round(Math.abs(ziel(schaetzung, d) - schaetzung)); // ganze Meter wie die Tafel
    abstandBand.querySelector('.ms-abstand-zahl').textContent = abstandM === 0 ? 'genau' : `${abstandText(abstandM).replace(' ', '\u00a0')} daneben`; // „1 m“ neben „32 m“ las sich wie eine zweite Tiefe
    abstandBand.hidden = false;
    // kein Platz zwischen Blüte und Lineal (Kamelie am Handy): die Zahl entfällt, die Tafel nennt den Abstand
    const platz = ax - 12 - lx - 18;
    abstandBand.classList.toggle('ms-abstand--still', eng || abstandBand.firstChild.offsetWidth > platz);
    // Geschoss-Schilder, die unter der Beschriftung der Schätzung lägen, treten in der Auflösung zurück
    const tr = schaetzLinie.firstChild.getBoundingClientRect();
    const darueber = d.verdeckt ? [tr, pille.getBoundingClientRect()] : [tr];
    for (const { e: m } of marken) {
      m.classList.remove('ms-marke--verdeckt');
      const mr = m.getBoundingClientRect();
      const ueber = darueber.some((b) => mr.left < b.right + 4 && mr.right > b.left - 4 && mr.top < b.bottom + 2 && mr.bottom > b.top - 2);
      m.classList.toggle('ms-marke--verdeckt', ueber);
    }
    if (eng) engeSchilder(tr);
    else if (schmal) schildRuecken();
  }
  // schmal: ein Schild über dem Motiv („Haus 13,2 m“), das die Lösung berührt, rückt nach links neben sie
  function schildRuecken() {
    const rr = r.root.getBoundingClientRect(); const pr = pille.getBoundingClientRect();
    for (const { e: m } of marken) {
      const mr = m.getBoundingClientRect();
      if (!m.classList.contains('ms-marke--mitte') || getComputedStyle(m).visibility === 'hidden') continue;
      if (mr.right < pr.left - 4 || mr.left > pr.right + 4 || mr.bottom < pr.top - 2 || mr.top > pr.bottom + 2) continue;
      const links = Math.max(6, pr.left - rr.left - 6 - mr.width);
      m.style.transform = `translate(${links + mr.width / 2}px, ${mr.top - rr.top + mr.height / 2}px)`;
    }
  }

  // eng: Schilder links (z. B. „Wasser“), die unter der Lösung oder der Schätzung lägen, rücken unter die Lösung; passt das
  // nicht bis zur Tafel, treten sie zurück (die Tafel nennt die Zahl)
  function engeSchilder(tr) {
    const rr = r.root.getBoundingClientRect();
    const pr = pille.getBoundingClientRect();
    const unten = freieFlaeche(r).unten + rr.top;
    const trifft = (a, b) => a.left < b.right + 4 && a.right > b.left - 4 && a.top < b.bottom + 2 && a.bottom > b.top - 2;
    for (const { e: m } of marken) {
      if (getComputedStyle(m).visibility === 'hidden') continue;
      const mr = m.getBoundingClientRect();
      if (!trifft(mr, pr) && !trifft(mr, tr)) continue;
      const verschiebe = (mitte) => {
        const t = new DOMMatrixReadOnly(getComputedStyle(m).transform);
        m.style.transform = `translate(${t.m41}px, ${mitte - rr.top}px)`;
      };
      const hoehe = mr.height;
      const darunter = Math.max(pr.bottom, tr.bottom) + 6 + hoehe / 2;
      // nur darunter: ein Schild wie „Wasser“ über der Schätzung stünde an der falschen Tiefe
      if (darunter + hoehe / 2 <= unten) verschiebe(darunter);
      else m.classList.add('ms-marke--verdeckt');
    }
  }

  async function einsammeln() {
    phase = 'geschafft';
    zustand(r, 'geschafft');
    haupt.setAttribute('aria-disabled', 'true');
    const { karte, bild, wieder, weiter } = geschafftKarte(d.item, AUFKLEBER[d.item.bild] || AUFKLEBER.eimer, { nochmal: () => start(r.wirt, { ...rohdaten, runde: d.zweiteKnopf ? 2 : 1, nochmal: true }), weiter: rohdaten.weiter });
    if (d.zweiteKnopf) wieder.querySelector('.ms-knopf-text').textContent = d.zweiteKnopf;
    sprechtafel(r, { kicker: rohdaten.nochmal || d.runde === 2 ? 'Schon in eurer Sammlung' : 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: karte });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    regler.hidden = true;
    window.requestAnimationFrame(ordnen);
    melden(r.wirt, { ...d.item, spiel: 'schaetzfrage', schaetzung: Number(schaetzLinie.dataset.tiefe), loesung: d.loesung });
    await belohnen(bild);
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  abstandBand.hidden = true;
  // Zwischenstand: angefangene Schätzung steht wieder da
  const alt = zwischenstand(rohdaten);
  if (alt && Number.isFinite(alt.wert)) { if (phase === 'schaetzen') { phase = 'leer'; sprechtafel(r, { frage: d.frage, saetze: auftragsTexte(), kern }); } setze(alt.wert); }
  knopfStand();
  zeichne(wert);
  window.requestAnimationFrame(ordnen);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
