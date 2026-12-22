// klasseSachsen · Minispiel „Gemeinsam entscheiden“ (Teilung 1485, Stolpen) und „Quellenrätsel“ (Pillnitz, quellenraetsel.js) an einem Tablet.
// Ablauf: Lage → beide Seiten als große Bildkarten → Brief eines Boten (nachgestellt, so beschriftet) → die Gruppe berät (Klasse 4–6:
// gleich beim Brief, ein Bildschirm weniger) → Hände zählen oder ohne Zählen einigen, bei Gleichstand eine zweite Runde → Folge im Bild
// mit zwei Säulen und einem Satz für die Unterlegenen → Auflösung mit offener Frage.
// Keine Rollen je Kind: niemand bekommt eine Rolle zugewiesen, wer welche Seite vertritt, ergibt sich
// im Gespräch. Darum kein Weitergeben, kein Verdecken, kein Raten; alles darf vorgelesen werden, auch vom Bildschirmleser über den
// Lautsprecher. Gezählt werden nur Hände, offen, ohne Namen; gespeichert wird nichts.
// An die Station geht nur die Entscheidung der Gruppe (mehrheit) und die Gegenseite (minderheit), wie bisher.
// Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, fuellen, freieFlaeche, stopVorlesen, ton, still,
} from './gemeinsam.js';
import { ABSTIMMUNG, DILEMMA, DILEMMA_WEITERE } from './inhalte.js';
import { AUFKLEBER, landkarteSvg, wahlbildSvg, rolleSvg } from './bilder.js';

// Bilder der Fundstücke (bildbeitrag/items/<name>.webp) und Ortsbilder als Bühne für die weiteren Stationen (jede
// Station hat ein Spiel; dieselbe Spielart „Gemeinsam entscheiden“ mit eigenem Inhalt je Station, inhalte.js DILEMMA_WEITERE)
const ITEMS = new URL('../bildbeitrag/items/', import.meta.url).href;
const APP = new URL('../', import.meta.url).href;
const foto = (name, klasse = '') => `<img class="dl-foto ${klasse}" src="${ITEMS}${name}.webp" alt="" width="768" height="768">`;
/** Fundstückbilder gleich beim Start laden, damit die zwei Karten, die Wahl und das Fundstück nie kurz leer sind. */
const fotosVorladen = (d) => [...d.seiten.karten, ...d.wahl, d.item].filter((k) => k.foto).map((k) => Object.assign(new Image(), { src: `${ITEMS}${k.foto}.webp` }));
const zettel = (worte) => `<span class="dl-zettel">${worte.map((w) => `<span>${w}</span>`).join(' ')}</span>`;
/** Grundbild randlos über den ganzen Schirm (jede Station hat ihren eigenen Bildschirm). pfad: Datei unter app/
 * oder { quer, hoch }, wenn die Dinge im Bild am Handy woanders liegen müssen als am Computer. */
function grundBild(pfad, tisch) {
  const { quer, hoch } = typeof pfad === 'string' ? { quer: pfad } : pfad;
  const bild = h('picture', {});
  if (hoch) bild.append(h('source', { media: '(orientation: portrait)', srcset: `${APP}${hoch}` }));
  bild.append(h('img', { src: `${APP}${quer}`, alt: '', decoding: 'async' }));
  return h('div', { class: `dl-grund${tisch ? ' dl-grund--tisch' : ''}`, 'aria-hidden': 'true' }, bild);
}
const bildVon = (k) => (k.foto ? foto(k.foto) : k.bild ? rolleSvg(k.bild) : k.zettel ? zettel(k.zettel) : '');

/** Rollenfigur (20.12.2026): zwei Haltungen liegen deckungsgleich übereinander, a steht, b winkt. Ernst, Albrecht und die Gräfin Cosel
 *  stehen mit dem Rücken zu uns, ihr Aussehen ist nicht belegt; Bischof, Dame, Kind und Bote sind ausgedachte Personen ihrer Zeit. */
const person = (name, haltungen = ['a', 'b']) => `<span class="dl-person" data-person="${name}" aria-hidden="true">${haltungen
  .map((haltung) => `<img class="dl-person-${haltung}" src="${APP}bild/szene/person-${name}-${haltung}.webp" alt="" decoding="sync">`).join('')}</span>`;
/** Person neben dem Bild ihrer Meinung, gemeinsam in einem Rahmen. */
const mitPerson = (name, bild) => (name ? `<span class="dl-paar${bild ? '' : ' dl-paar--allein'}">${person(name)}${bild ? `<span class="dl-paar-bild">${bild}</span>` : ''}</span>` : bild);
const HAENDE_MAX = 30; // eine ganze Klasse
const haende = (n) => (n === 1 ? 'Eine Hand' : `${n} Hände`);
/** Zahl der Kinder, wie beim Bildbeitrag (collage.js, „klassesachsen-kinder“, 2–30), sonst die Beispielgruppe mit 5 (Bewerter 3 Nr. 18). */
const KINDER = 'klassesachsen-kinder';
function kinderLesen() {
  try {
    const n = Math.round(Number(window.localStorage.getItem(KINDER)));
    return n >= 2 && n <= HAENDE_MAX ? n : 5;
  } catch (fehler) {
    console.info('Zahl der Kinder nicht lesbar, nehme 5', fehler.name);
    return 5;
  }
}
function kinderMerken(n) {
  try {
    window.localStorage.setItem(KINDER, String(Math.min(HAENDE_MAX, n)));
  } catch (fehler) {
    console.info('Zahl der Kinder nicht speicherbar, gilt nur in diesem Spiel', fehler.name);
  }
}

/** Klasse 4–6: ein Bildschirm weniger, beraten wird gleich nach dem Brief. Ohne Wahl der Lehrkraft gilt 4–6 wie in puzzle.js (auch Familien). */
function kurzerWeg(daten) {
  if (['4-6', '7-8'].includes(daten.stufe)) return daten.stufe === '4-6';
  try {
    return window.localStorage.getItem('klassesachsen-stufe') !== '7-8';
  } catch (fehler) {
    console.info('Stufe nicht lesbar, nehme Klasse 4–6', fehler.name);
    return true;
  }
}

/** Höhe im Parkbild (schlosspark.webp), auf der der Weg liegt: Anteil von oben. */
const BODEN = 0.84;
/** Platz der Schaukel im Parkbild, in Anteilen des Bilds: Fußpunkt auf dem runden Platz und Höhe (die Hecke ist 0,23 hoch). */
const SCHAUKEL = { x: 0.35, y: 0.79, hoehe: 0.36, seiten: 576 / 863 };
/** Plätze der zwei Personen im Parkbild (Anteile wie bei der Schaukel): am Computer links und rechts der Schaukel, hochkant beide rechts davon. */
const IM_PARK = { quer: [{ x: 0.186, y: 0.75, hoehe: 0.25 }, { x: 0.484, y: 0.785, hoehe: 0.17 }], hoch: [{ x: 0.64, y: 0.775, hoehe: 0.25 }, { x: 0.5, y: 0.815, hoehe: 0.17 }] };
/** Flacher Schatten unter Pfosten und Sitz, in den Maßen des Schaukelbilds (576 × 863): so steht sie auf dem Weg statt davor. */
const SCHAUKEL_SCHATTEN = '<svg class="dl-schaukel-schatten" viewBox="0 0 576 863" focusable="false"><path d="M21 812 112 861 164 849 262 836 214 796 160 790zM430 776 534 812 574 804 672 792 626 752 570 748zM206 806a112 20 0 1 0 224 0 112 20 0 1 0-224 0z"/></svg>';

/** Leerer Platz der Schaukel vor der Entscheidung, in denselben Maßen: ihr Umriss, hell hinterlegt und gestrichelt. */
const SCHAUKEL_FORM = '<path d="M4 62 42 40 125 48Q150 25 195 30 250 35 270 18 310-12 345 22 380 55 430 70 465 65 492 92L568 110 548 158 528 190V590L545 620V680Q565 720 562 775L575 805 530 815 432 780V750Q450 690 442 625L468 590 466 165 130 128 128 590 138 620 140 680Q162 740 158 815L165 850 110 862 22 812 28 740Q45 690 48 625L64 590 60 200 42 170 38 118 22 110z"/><path d="M210 137V664M394 157V654"/><path d="M190 694Q180 665 215 662L360 652Q430 655 424 700V714Q330 718 235 724L185 714z"/>';
const SCHAUKEL_UMRISS = `<svg class="dl-schaukel-umriss" viewBox="0 0 576 863" focusable="false"><g class="dl-umriss-grund">${SCHAUKEL_FORM}</g><g class="dl-umriss-strich">${SCHAUKEL_FORM}</g></svg>`;

/** Sichtfenster der Landkarte eng um das Blatt: die Karte füllt den Tisch, ohne Leerrand in der Zeichnung. */
const LANDKARTE_SICHT = '12 9 376 282';

/** Je Bruder eine Krone auf der Landkarte: nebeneinander auf einem Land oder jede auf ihrem Teil (Folge der Wahl im Bild). */
const KRONE = 'M0 0l9 14 12-20 12 20 9-14v28H0z';
const kronen = () => `<g class="lk-teil lk-teil--west"><g class="lk-krone lk-krone--west"><path class="wb-krone" transform="translate(62 196)" d="${KRONE}"/></g></g>
  <g class="lk-teil lk-teil--ost"><g class="lk-krone"><path class="wb-krone" transform="translate(212 162)" d="${KRONE}"/></g></g>`;

/** Was nach der Wahl im Ortsbild zu sehen ist: Stolpen zwei Schilder, Pillnitz die Riesenschaukel. Vorher steht dort ein Fragezeichen. */
function ortsFolge(d) {
  const dinge = d.wahl.every((w) => w.schild)
    ? [h('span', { class: 'dl-schild dl-schild--frage', text: '?' }), ...d.wahl.map((w) => h('span', { class: 'dl-schild', 'data-ding': w.id, text: w.schild }))]
    : [h('span', { class: 'dl-schaukel', 'data-platz': 'leer', html: `${SCHAUKEL_UMRISS}${SCHAUKEL_SCHATTEN}<img class="dl-schaukel-bild" src="${APP}${d.folgeBild}" alt="" width="576" height="863">` })];
  return h('div', { class: 'dl-ortsfolge', 'aria-hidden': 'true' }, ...dinge);
}

/** Zwei Säulen aus gezählten Händen. */
function saeulen(wahl, stand) {
  const hoch = Math.max(...wahl.map((w) => stand[w.id]), 1);
  const gezaehlt = wahl.map((w) => [w.kurz, haende(stand[w.id])].join(': ')).join(', ');
  return h('div', { class: 'dl-stand', role: 'img', 'aria-label': gezaehlt },
    ...wahl.map((w) => {
      const balken = h('span', { class: 'dl-saeule-balken' });
      balken.style.setProperty('--anteil', String(stand[w.id] / hoch));
      return h('div', { class: `dl-saeule${stand[w.id] === hoch ? ' dl-saeule--mehr' : ''}` },
        h('span', { class: 'dl-saeule-zahl', text: String(stand[w.id]) }), balken, h('span', { class: 'dl-saeule-name', text: w.kurz }));
    }));
}

export function start(el, daten = {}) {
  const basis = (daten.variante && DILEMMA_WEITERE[daten.variante]) || DILEMMA;
  const d = inhalt(basis, daten);
  const ok = Array.isArray(d.wahl) && d.wahl.length === 2 && d.folge && d.wahl.every((w) => d.folge[w.id])
    && d.seiten && Array.isArray(d.seiten.karten) && d.seiten.karten.length === 2 && d.brief && Array.isArray(d.brief.saetze);
  if (!ok) return fehltZustand(el, d.titel || 'Gemeinsam entscheiden');
  return bauen(el, d, daten);
}

/** Große Bildkarte einer Seite: Bild, Name, Kernsatz (3–5 Wörter), Gründe klein darunter. Nur Information: kein Haken, keine
 * gefüllte Fläche, damit sie nicht wie eine schon gewählte Antwort aussieht. */
function bildKarte(k, name) {
  const bild = mitPerson(name, bildVon(k));
  return h('article', { class: `dl-seite dl-seite--${k.id}${k.foto ? ' dl-seite--foto' : ''}` },
    ...(bild ? [h('div', { class: 'dl-seite-bild', html: bild })] : []),
    h('div', { class: 'dl-seite-text' },
      h('h3', { class: 'dl-seite-name', text: k.name }),
      h('p', { class: 'dl-seite-kern', text: k.kern }),
      ...k.gruende.map((t) => h('p', { class: 'dl-seite-grund', text: t }))));
}

/** Der Brief als Brief: Papier mit Anrede, Text und Gruß, sichtbar zu lesen. */
/** Brief (Anrede, Sätze, Gruß, Vermerk) oder Satz aus einer Quelle: b.art 'zitat' mit b.quelle statt Anrede und Gruß. */
function briefBlatt(b) {
  const zeile = (art, text) => (text ? [h('p', { class: `dl-brief-${art}`, text })] : []);
  const zitat = b.art === 'zitat';
  return h(zitat ? 'blockquote' : 'article', { class: `dl-brief dl-tafel-lesen${zitat ? ' dl-brief--zitat' : ''}` },
    ...zeile('anrede', b.anrede), ...b.saetze.flatMap((t) => zeile('satz', t)), ...zeile('gruss', b.gruss), ...zeile('vermerk', b.vermerk), ...zeile('vermerk', b.quelle));
}

function bauen(el, d, rohdaten) {
  const r = rahmen(el, { art: 'dilemma', titel: d.titel, kicker: d.kicker });
  const a = inhalt(ABSTIMMUNG, { sprache: d.fassung });
  const kurzWeg = kurzerWeg(rohdaten);
  r.fotos = fotosVorladen(d); // gehalten, solange das Spiel läuft
  if (d.wahl.every((w) => w.schild)) r.fotos.push(...['holztafel-1', 'holztafel-2'].map((n) => Object.assign(new Image(), { src: `${APP}bild/szene/${n}.webp` }))); // Bretter der Schilder nie später als ihre Schrift
  if (d.bote) r.fotos.push(Object.assign(new Image(), { src: `${APP}bild/szene/person-${d.bote}-a.webp` }));
  const buehne = h('div', { class: 'dl-buehne' });
  // Randloses Grundbild: d.buehne = Bild des Orts (Schild oder Schaukel stehen darin), d.buehneGrund = Tisch, auf dem die Landkarte liegt
  const grund = d.buehne || d.buehneGrund;
  if (grund) { r.feld.append(grundBild(grund, !d.buehne)); r.root.classList.add('ms--grund'); }
  const karte = h('figure', { class: `dl-karte${d.buehne ? ' dl-karte--ort' : ''}` },
    h('div', { class: 'dl-karte-bild', html: d.buehne ? '' : landkarteSvg() }));
  if (d.buehne) karte.firstChild.append(ortsFolge(d));
  else {
    const svg = karte.querySelector('svg');
    svg.setAttribute('viewBox', LANDKARTE_SICHT);
    // Fluss und Risslinie enden am Papierrand, nicht auf dem Tisch
    svg.querySelector('defs').insertAdjacentHTML('beforeend', `<clipPath id="lk-blatt"><path d="${svg.querySelector('.lk-papier').getAttribute('d')}"/></clipPath>`);
    for (const linie of svg.querySelectorAll('.lk-fluss, .lk-riss')) linie.setAttribute('clip-path', 'url(#lk-blatt)');
    svg.insertAdjacentHTML('beforeend', kronen());
  }
  buehne.append(karte);
  // Die zwei Personen stehen in der Szene, Reihenfolge wie die zwei Antworten; gehören die Karten der Tafel nicht zu den Antworten (Rätsel), stehen sie dort nicht
  const [erste, zweite] = d.personen || [];
  const leute = erste ? h('div', { class: 'dl-leute', 'aria-hidden': 'true', html: person(erste) + person(zweite) }) : null;
  const anKarten = leute && d.art !== 'quellenraetsel';
  r.feld.append(...(leute && d.buehne ? [leute, buehne] : leute ? [buehne, leute] : [buehne]));
  /** Haltung beider Personen in der Szene; vorn: wessen Meinung gewonnen hat. */
  const haltung = (art, vorn = null) => {
    if (!leute) return;
    [...leute.children].forEach((p, i) => { p.dataset.haltung = art; p.toggleAttribute('data-vorn', Boolean(vorn) && d.wahl[i].id === vorn); });
  };

  let entscheidung = null;
  let stimmen = null; // gezählte Hände je Antwort; null, wenn ohne Zählen entschieden wurde
  const gruppe = { kinder: kinderLesen(), gefragt: false, mehr: false }; // so viele Hände zählt das Spiel ohne Nachfrage

  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));

  // ---------- Leiste: Hauptaktion und Bildzeile der Karte (wie beim Puzzle) ----------
  const haupt = knopf('haupt', d.startKnopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true });
  const knoepfe = h('div', { class: 'ms-knoepfe' }, haupt);
  const quelle = h('p', { class: 'ms-quelle', text: d.quelle });
  r.leiste.append(knoepfe, quelle);

  // Zweite Runde: die erste Wahl der Gruppe steht am Start da und am Ende neben der neuen (rohdaten.erste kommt von „Noch mal spielen“)
  const ersteWahl = d.wahl.find((w) => w.id === rohdaten.erste) || null;
  const zuletzt = ersteWahl ? h('p', { class: 'dl-wort' }, symbol('nochmal'), h('span', { text: fuellen(a.zuletzt, { kurz: ersteWahl.kurz }) })) : null;
  sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einstieg, kern: ersteWahl ? [Math.min(3, d.einstieg.length - 1)] : d.kern, zusatz: zuletzt }); // zweite Runde, kleiner Schirm: nur der Satz mit der Aufgabe

  // ---------- Tafel über dem Spiel (beide Seiten, Brief, Entscheidung); kein Sichtschutz, alle sehen alles ----------
  // Nicht modal: Zurück-Pfeil und Menü der Station bleiben bedienbar, sie stehen hell über dem Fenster
  const tafel = h('div', { class: 'dl-vorhang', role: 'dialog', hidden: true });
  r.root.append(tafel);
  // Alles andere außerhalb des Spiels ist gesperrt, solange das Fenster es verdeckt (A11Y-043)
  let aussen = [];
  const aussenSperren = (an) => {
    if (an) for (let e = r.root; e.parentElement && e !== document.body; e = e.parentElement) for (const s of e.parentElement.children) { if (s !== e && !s.inert && s.tagName !== 'SCRIPT' && !s.matches('.sw-hud--station')) aussen.push(s); }
    for (const t of aussen) t.inert = an;
    if (!an) aussen = [];
  };
  const tafelAuf = (inhaltEl) => {
    tafel.replaceChildren(inhaltEl);
    tafel.setAttribute('aria-labelledby', 'dl-tafel-titel');
    tafel.hidden = false;
    r.root.classList.add('dl--tafel');
    for (const teil of [r.feld, r.kopf, r.seite]) teil.inert = true;
    if (!aussen.length) aussenSperren(true);
    tafel.scrollTop = 0;
  };
  const tafelZu = () => {
    tafel.hidden = true;
    tafel.replaceChildren();
    r.root.classList.remove('dl--tafel');
    for (const teil of [r.feld, r.kopf, r.seite]) teil.inert = false;
    aussenSperren(false);
  };
  // Jeder Schritt sagt in einem Satz, was die Gruppe jetzt tut
  const tafelInhalt = (klasse, titelText, tun, ...teile) => {
    const text = h('div', { class: 'dl-tafel-text' }, h('h2', { class: 'ms-frage', id: 'dl-tafel-titel', text: titelText }),
      ...(tun ? [h('p', { class: 'dl-tun', text: tun })] : []));
    const inhaltEl = h('div', { class: `dl-vorhang-inhalt ${klasse}${d.art ? ` dl-tafel--${d.art}` : ''}` },
      h('p', { class: 'dl-nummer' }, symbol('gruppe'), h('span', { text: 'Alle zusammen' })), text, ...teile);
    inhaltEl.prepend(vorleseKnopf(() => inhaltEl.querySelector('.dl-tafel-lesen') || inhaltEl, 'Alles vorlesen'));
    return inhaltEl;
  };

  // ---------- 1. Beide Seiten ----------
  function seitenZeigen() {
    stopVorlesen();
    zustand(r, 'seiten');
    const karten = d.seiten.karten.map((k, i) => bildKarte(k, anKarten ? d.personen[i] : null));
    karten.forEach((k) => k.addEventListener('click', () => vortreten(k)));
    const weiter = knopf('haupt', d.seiten.knopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true, on: { click: briefZeigen } });
    const inhaltEl = tafelInhalt('dl-tafel--seiten', d.seiten.titel, d.seiten.tun, h('div', { class: 'dl-seiten dl-tafel-lesen' }, ...karten), weiter);
    tafelAuf(inhaltEl);
    ansagen(r, `${d.seiten.titel}. ${d.seiten.tun || ''} ${d.seiten.karten.map((k) => `${k.name}: ${(k.zettel || []).join(', ')} ${k.kern} ${k.gruende.join(' ')}`).join(' ')}`);
    weiter.focus();
    nacheinander(karten);
  }

  // ---------- 2. Brief eines Boten (Geheimwissen als Teil der Aufgabe, alle lesen ihn) ----------
  function briefZeigen() {
    stopVorlesen();
    zustand(r, 'brief');
    const b = d.brief;
    const brief = briefBlatt(b);
    const tun = kurzWeg ? b.tunKurz || a.briefTunKurz : b.tun;
    const weiter = knopf('haupt', kurzWeg ? d.beraten.knopf : b.knopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true, on: { click: kurzWeg ? () => zaehlenZeigen() : beratenZeigen } });
    const post = d.bote ? h('div', { class: 'dl-post' }, h('div', { class: 'dl-bote', html: person(d.bote, ['a']) }), brief) : brief;
    tafelAuf(tafelInhalt('dl-tafel--brief', b.titel, tun, post, weiter));
    ansagen(r, [`${b.titel}.`, tun, b.anrede, ...b.saetze, b.gruss && `${b.gruss}.`, b.vermerk, b.quelle].filter(Boolean).join(' '));
    weiter.focus();
  }

  // ---------- 3. Beraten ----------
  function beratenZeigen() {
    tafelZu();
    stopVorlesen();
    zustand(r, 'beraten');
    haltung('a');
    sprechtafel(r, { kicker: d.titel, frage: d.beraten.frage, saetze: d.beraten.saetze });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.beraten.knopf }), symbol('pfeil'));
    haupt.onclick = () => zaehlenZeigen();
    if (leute) nacheinander([...leute.children]);
    ansagen(r, `${d.beraten.frage} ${d.beraten.saetze.join(' ')}`);
    haupt.focus();
  }

  // ---------- 4. Gemeinsam entscheiden: Hände zählen oder ohne Zählen einigen ----------
  const wahlTeile = (w) => [
    ...(w.foto || w.bild || leute ? [h('span', { class: 'dl-wahl-bild', html: mitPerson((d.personen || [])[d.wahl.indexOf(w)], w.foto ? foto(w.foto) : w.bild ? wahlbildSvg(w.bild) : '') })] : []),
    h('span', { class: 'dl-wahl-kurz', text: w.kurz }),
    h('span', { class: 'dl-wahl-satz', text: w.satz }),
  ];
  /** Fehlt noch etwas, steht es sichtbar in der Arbeitszeile, nicht nur für Bildschirmleser. */
  const erinnern = (text) => {
    const zeile = tafel.querySelector('.dl-tun');
    if (zeile) { zeile.textContent = text; zeile.classList.add('dl-tun--wichtig'); }
    ansagen(r, text);
  };

  /** Hände zählen. gleich: Zahl der Hände je Seite aus der ersten Runde (0 = erste Runde). */
  function zaehlenZeigen(gleich = 0) {
    stopVorlesen();
    zustand(r, gleich ? 'gleichstand' : 'entscheiden');
    const stand = Object.fromEntries(d.wahl.map((w) => [w.id, 0]));
    const fertig = knopf('haupt', a.knopf, { symbolName: 'haken', 'data-hauptaktion': true, 'aria-disabled': 'true' });
    const karten = d.wahl.map((w) => {
      const zahl = h('span', { text: '0' });
      const weniger = knopf('rund', '', { symbolName: 'minus', label: `${w.kurz}: eine Hand weniger`, 'aria-disabled': 'true' });
      const mehr = knopf('rund', '', { symbolName: 'plus', label: `${w.kurz}: eine Hand mehr`, klasse: 'dl-mehr' });
      const setze = (n) => {
        // Mehr Hände als Kinder: einmal freundlich nachfragen; tippt die Gruppe noch einmal, ist sie größer und zählt frei weiter
        if (n > stand[w.id] && d.wahl.reduce((s, x) => s + (x.id === w.id ? n : stand[x.id]), 0) > gruppe.kinder) {
          if (!gruppe.gefragt) { gruppe.gefragt = true; erinnern(fuellen(a.voll, { n: gruppe.kinder })); return; }
          Object.assign(gruppe, { kinder: HAENDE_MAX, mehr: true });
          const zeile = tafel.querySelector('.dl-tun');
          if (zeile) { zeile.textContent = tun; zeile.classList.remove('dl-tun--wichtig'); }
        }
        stand[w.id] = Math.min(HAENDE_MAX, Math.max(0, n));
        zahl.textContent = String(stand[w.id]);
        weniger.setAttribute('aria-disabled', String(stand[w.id] === 0));
        fertig.setAttribute('aria-disabled', String(d.wahl.every((x) => stand[x.id] === 0)));
        // die Seite mit mehr Händen hebt sich, die neue Zahl springt auf
        const meiste = Math.max(...d.wahl.map((x) => stand[x.id]));
        const vorn = d.wahl.filter((x) => stand[x.id] === meiste);
        karten.forEach((c) => c.toggleAttribute('data-fuehrt', vorn.length === 1 && c.dataset.wahl === vorn[0].id));
        if (!still()) zahl.parentElement.animate([{ transform: 'scale(1.5) rotate(-6deg)' }, { transform: 'scale(.94)', offset: 0.6 }, { transform: 'none' }], { duration: DAUER, easing: 'ease-out' });
        ansagen(r, `${w.kurz}: ${haende(stand[w.id])}`);
      };
      const k = h('div', { class: `dl-wahl dl-wahl--${w.id} dl-wahl--zahl`, role: 'group', 'aria-label': w.kurz, 'data-wahl': w.id }, ...wahlTeile(w),
        h('div', { class: 'dl-zaehler' }, weniger, h('p', { class: 'dl-zaehler-zahl' }, symbol('hand'), zahl), mehr));
      // Antippen der Karte zählt auch eine Hand dazu
      k.addEventListener('click', (e) => { const ab = weniger.contains(e.target); setze(stand[w.id] + (ab ? -1 : 1)); if (!ab) vortreten(k); });
      return k;
    });
    fertig.addEventListener('click', () => {
      const [x, y] = d.wahl.map((w) => stand[w.id]);
      if (x + y === 0) { erinnern(a.leer); karten[0].querySelector('.dl-mehr').focus(); return; }
      if (gruppe.mehr && x + y > kinderLesen()) kinderMerken(x + y); // die größere Gruppe gilt auch beim Bildbeitrag
      if (x === y && gleich) { einigenZeigen(true); return; }
      if (x === y) { zaehlenZeigen(x); return; }
      stimmen = stand;
      entscheidung = d.wahl[x > y ? 0 : 1].id;
      folgeZeigen();
    });
    const titel = gleich ? `${a.gleich} ${gleich} zu ${gleich}` : d.wahlFrage;
    const tun = gleich ? a.gleichTun : a.tun;
    const ohne = knopf('neben', a.ohne, { klasse: 'dl-ohne', on: { click: () => einigenZeigen(false) } });
    tafelAuf(tafelInhalt(`dl-vorhang-inhalt--wahl${gleich ? ' dl-tafel--gleich' : ''}`, titel, tun,
      h('div', { class: 'dl-wahlen dl-tafel-lesen' }, ...karten), h('div', { class: 'dl-fuss' }, fertig, ohne)));
    ansagen(r, `${titel}. ${tun} ${d.wahl.map((w) => `${w.kurz}: ${w.satz}`).join(' ')}`);
    karten[0].querySelector('.dl-mehr').focus();
  }

  /** Ohne Zählen: die Gruppe einigt sich und tippt eine Antwort an. nochmal: nach dem zweiten Gleichstand, dann ohne Weg zurück. */
  function einigenZeigen(nochmal) {
    stopVorlesen();
    zustand(r, 'einigen');
    let wahl = null;
    const karten = d.wahl.map((w, i) => h('button', {
      type: 'button', class: `dl-wahl dl-wahl--${w.id}`, role: 'radio', 'aria-checked': 'false', 'data-wahl': w.id, tabindex: i ? '-1' : '0',
    }, ...wahlTeile(w), h('span', { class: 'dl-wahl-haken', 'aria-hidden': 'true' }, symbol('haken'), h('span', { text: 'Gewählt' }))));
    const festlegen = knopf('haupt', d.wahlKnopf, { symbolName: 'haken', 'data-hauptaktion': true, 'aria-disabled': 'true' });
    const setze = (id, fokus = false) => {
      wahl = id;
      karten.forEach((k) => {
        const an = k.dataset.wahl === id;
        k.setAttribute('aria-checked', String(an));
        if (an) vortreten(k);
        k.tabIndex = an ? 0 : -1;
        if (an && fokus) k.focus();
      });
      festlegen.removeAttribute('aria-disabled');
    };
    karten.forEach((k, i) => {
      k.addEventListener('click', () => setze(k.dataset.wahl));
      k.addEventListener('keydown', (e) => {
        if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); setze(karten[(i + 1) % 2].dataset.wahl, true); }
      });
    });
    festlegen.addEventListener('click', () => {
      if (!wahl) { erinnern('Tippt zuerst auf eine Karte.'); karten[0].focus(); return; }
      stimmen = null;
      entscheidung = wahl;
      folgeZeigen();
    });
    const titel = nochmal ? a.nochmal : d.wahlFrage;
    const tun = nochmal ? `${d.nochmalGleich} ${a.nochmalTun}` : d.wahlTun;
    const mit = nochmal ? [] : [knopf('neben', a.mit, { klasse: 'dl-ohne', on: { click: () => zaehlenZeigen() } })];
    tafelAuf(tafelInhalt(`dl-vorhang-inhalt--wahl${nochmal ? ' dl-tafel--gleich' : ''}`, titel, tun,
      h('div', { class: 'dl-wahlen dl-tafel-lesen', role: 'radiogroup', 'aria-labelledby': 'dl-tafel-titel' }, ...karten), h('div', { class: 'dl-fuss' }, festlegen, ...mit)));
    ansagen(r, `${titel}. ${tun} ${d.wahl.map((w) => `${w.kurz}: ${w.satz}`).join(' ')}`);
    karten[0].focus();
  }

  // ---------- 5. Folge im Bild mit dem Wort der Minderheit, dann die Auflösung ----------
  const gegenseite = () => d.wahl.find((w) => w.id !== entscheidung);
  function wortDerMinderheit() {
    if (!stimmen) return a.ohneZahl;
    const g = gegenseite();
    return stimmen[g.id] ? fuellen(a.minderheit, { haende: haende(stimmen[g.id]), kurz: g.kurz }) : d.alle || a.alle;
  }

  /** Bild zur Wahl: Landkarte reißt oder bleibt ganz; Schilder und Schaukel bekommen ihren Platz. */
  function bildSetzen(wirklich) {
    window.requestAnimationFrame(ordnen); // geteilte Landkarte braucht Platz für die Lücke
    if (!d.buehne) { karte.dataset.form = wirklich ? 'geschichte' : entscheidung === 'teilen' ? 'geteilt' : 'ganz'; return; }
    karte.dataset.form = wirklich ? 'geschichte' : 'folge';
    for (const s of karte.querySelectorAll('[data-ding]')) s.dataset.platz = wirklich ? 'beide' : s.dataset.ding === entscheidung ? 'haengt' : 'liegt';
    const schaukel = karte.querySelector('.dl-schaukel');
    if (schaukel) schaukel.dataset.platz = wirklich || entscheidung === d.wahl[0].id ? 'steht' : 'liegt';
  }

  function folgeZeigen() {
    tafelZu();
    // Quellenrätsel: die erste Wahl passt zur Quelle (inhalte.js spielplatz); beim Entscheiden gibt es kein „richtig“ oder „falsch“
    ton(d.art !== 'quellenraetsel' ? 'ablegen' : entscheidung === d.wahl[0].id ? 'richtig' : 'falsch');
    zustand(r, 'folge');
    bildSetzen(false);
    haltung('b', entscheidung); // beide winken, auch die Person der Minderheit
    if (stimmen) buehne.append(saeulen(d.wahl, stimmen));
    const folge = d.folge[entscheidung];
    const minder = wortDerMinderheit();
    sprechtafel(r, { kicker: d.titel, frage: folge[0], saetze: folge.slice(1), zusatz: h('p', { class: 'dl-wort' }, symbol('gruppe'), h('span', { text: minder })) });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.folgeKnopf }), symbol('pfeil'));
    haupt.onclick = wirklichZeigen;
    ansagen(r, `${folge.join(' ')} ${minder}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  function wirklichZeigen() {
    zustand(r, 'wirklich');
    bildSetzen(true);
    haltung('a');
    const stand = buehne.querySelector('.dl-stand');
    if (stand) stand.remove();
    // Am Ende klar, was die Gruppe gewählt hat und wie es wirklich war, zuletzt eine offene Frage statt eines Merksatzes
    const gewaehlt = (d.wahl.find((w) => w.id === entscheidung) || {}).kurz;
    const anders = ersteWahl && ersteWahl.id !== entscheidung;
    const saetze = [anders ? fuellen(a.beideMale, { erst: ersteWahl.kurz, kurz: gewaehlt }) : fuellen(d.gewaehlt, { kurz: gewaehlt }), ...d.wirklich];
    sprechtafel(r, { kicker: d.titel, frage: d.wirklichTitel, saetze, zusatz: h('p', { class: 'dl-wort' }, symbol('gruppe'), h('span', { text: d.offen })) });
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    ansagen(r, `${d.wirklichTitel}. ${saetze.join(' ')} ${d.offen}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  async function einsammeln() {
    zustand(r, 'geschafft');
    haupt.onclick = null;
    const { karte: k, bild, wieder, weiter } = geschafftKarte(d.item, d.item.foto ? foto(d.item.foto) : AUFKLEBER[d.item.bild] || AUFKLEBER.karte, { nochmal: () => start(r.wirt, { ...rohdaten, erste: entscheidung }), weiter: rohdaten.weiter });
    // Anreiz für eine zweite Runde: das Fundstück ist schon gemeldet, die erste Wahl geht mit in die neue Runde. Nach der zweiten Runde genügt der Knopf.
    if (!ersteWahl) k.append(h('p', { class: 'dl-wort dl-anders' }, symbol('nochmal'), h('span', { text: d.anders || a.anders })));
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    const name = (id) => (d.wahl.find((w) => w.id === id) || {}).kurz || null;
    const gegen = gegenseite();
    melden(r.wirt, {
      ...d.item, spiel: d.art || 'dilemma',
      mehrheit: entscheidung ? { id: entscheidung, text: name(entscheidung) } : null,
      minderheit: gegen ? { id: gegen.id, text: gegen.kurz } : null,
    });
    await belohnen(bild);
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  haupt.onclick = () => {
    if (r.root.dataset.zustand !== 'leer') return;
    seitenZeigen();
  };

  // ---------- Personen ----------
  /** Wer gerade dran ist, tritt kurz vor und winkt (nur transform und opacity; bei „ruhig“ ohne Bewegung, minispiele.css). */
  function vortreten(wirt) {
    const p = wirt.matches('.dl-person') ? wirt : wirt.querySelector('.dl-person');
    if (!p) return;
    window.clearTimeout(p.zurueck);
    p.removeAttribute('data-dran');
    void p.offsetWidth;
    p.dataset.dran = 'ja';
    p.zurueck = window.setTimeout(() => p.removeAttribute('data-dran'), 900);
  }

  /** Erst die eine Person, dann die andere: so sieht die Gruppe, dass zwei Meinungen im Raum stehen. Bei „ruhig“ bleibt das Bild still. */
  function nacheinander(wirte) {
    if (ruhig() || document.documentElement.dataset.einstBewegung === 'ruhig') return;
    wirte.forEach((w, i) => window.setTimeout(() => { if (w.isConnected) vortreten(w); }, 350 + i * 1100));
  }

  /** Personen neben das stellen, worum es geht, nie davor: links und rechts der Landkarte oder des Schilds, im Park auf den Weg. Alles in px des Spielfelds. */
  function personenStellen(f) {
    if (!leute) return;
    const R = r.root.getBoundingClientRect();
    const rel = (el) => { const b = el.getBoundingClientRect(); return { l: b.left - R.left, r: b.right - R.left, o: b.top - R.top, u: b.bottom - R.top, b: b.width, h: b.height }; };
    const hoch = f.lage === 'hoch';
    const stand = buehne.querySelector('.dl-stand');
    const st = stand && rel(stand);
    const boden = hoch ? f.unten + 24 : f.H; // unten laufen sie hinter die Aufgabenkarte oder aus dem Bild
    const setze = (i, x, unten, groesse, zeigen = true) => {
      const p = leute.children[i];
      p.toggleAttribute('hidden', !zeigen);
      for (const [name, wert] of [['--x', x], ['--u', unten], ['--h', groesse]]) p.style.setProperty(name, `${wert}px`);
    };
    leute.style.clipPath = '';
    /** Jede Person hinter ihrer Säule: von der oberen Kante der Tafel an abgeschnitten, etwas auseinander, das Kind kleiner. */
    const ueberSaeulen = (sichtbar, groesse, weiter = 0) => {
      leute.style.clipPath = `inset(0 0 ${Math.max(0, R.height - st.o - st.h / 2)}px 0)`;
      [...stand.querySelectorAll('.dl-saeule')].forEach((s, i) => {
        const c = rel(s); const teil = d.personen[i] === 'kind' ? 0.82 : 1;
        setze(i, c.l + c.b / 2 + (i ? weiter : -weiter), st.o + (groesse - sichtbar) * teil, groesse * teil);
      });
    };
    if (karte.querySelector('.dl-schaukel')) {
      const bild = rel(r.feld.querySelector('.dl-grund img'));
      const mass = Math.max(bild.b / 3600, bild.h / 2688); const [bw, bh] = [3600 * mass, 2688 * mass];
      if (hoch && st && f.W < 600) { ueberSaeulen(Math.min(st.o - f.oben, 0.125 * bh), 0.22 * bh, 8); return; }
      const s = rel(karte.querySelector('.dl-schaukel'));
      const plaetze = IM_PARK[hoch ? 'hoch' : 'quer'].map((p) => ({ x: bild.l + (bild.b - bw) / 2 + p.x * bw, y: bild.o + (bild.h - bh) / 2 + p.y * bh, h: p.hoehe * bh }));
      const [dame, kind] = plaetze;
      if (hoch) { // beide rechts der Schaukel, links neben den Säulen
        if (st) { dame.x = Math.min(dame.x, st.l - 0.08 * bh); kind.x = Math.min(kind.x, st.l - 0.22 * bh); }
        kind.x = Math.max(kind.x, s.r + 0.15 * kind.h);
      } else {
        dame.x = Math.min(dame.x, s.l - 0.3 * dame.h);
        kind.x = Math.max(kind.x, s.r + 0.2 * kind.h);
        if (st && kind.x + 0.16 * kind.h > st.l && kind.y > st.o + 6) { // kein Platz mehr neben der Schaukel: hinter die eigene Säule
          const c = rel(stand.lastElementChild); kind.x = c.l + c.b / 2; kind.y = st.o + 0.42 * kind.h;
        }
      }
      plaetze.forEach((p, i) => setze(i, p.x, p.y, p.h));
      return;
    }
    if (!d.buehne) {
      // Ratstisch: beide stehen unten an den Ecken der Landkarte; hochkant mit Säulen links und rechts davon
      const k = rel(karte);
      if (st && buehne.hasAttribute('data-neben')) { // flaches Handy: Säulen neben der Landkarte, beide stehen darunter
        const frei = f.H - Math.max(k.u, st.u) - 8; // das gerissene Land ragt etwas über den Rahmen
        [k.l + k.b / 2, st.l + st.b / 2].forEach((x, i) => setze(i, x, f.H - frei + frei / 0.5, frei / 0.5));
        return;
      }
      const groesse = hoch ? Math.min(0.24 * f.H, (f.unten - k.u) * 2.4, f.W * (st ? 0.42 : 0.6)) : 0.43 * f.H;
      const sicht = groesse * (hoch ? 0.5 : 0.6);
      const rand = groesse * 0.27;
      const [links, rechts] = hoch && st ? [Math.max(rand, st.l / 2), Math.min(f.W - rand, (st.r + f.W) / 2)]
        : hoch ? [k.l + k.b * 0.2, k.r - k.b * 0.2] : [Math.max(groesse * 0.34, k.l - groesse * 0.1), Math.min(f.rechts + 8 - rand, k.r + groesse * 0.1)];
      setze(0, links, (hoch ? f.unten + 10 : boden) - sicht + groesse, groesse);
      setze(1, rechts, (hoch ? f.unten + 10 : boden) - sicht + groesse, groesse);
      return;
    }
    // Burg: links und rechts neben dem Schild; stehen unten am Computer die Säulen, jede Person hinter ihrer Säule
    if (st && !hoch && !buehne.hasAttribute('data-neben')) { ueberSaeulen(0.19 * f.H, 0.32 * f.H, 0.045 * f.H); return; }
    const schilder = [...karte.querySelectorAll('.dl-schild')].map(rel).filter((s) => s.b);
    const l = Math.min(...schilder.map((s) => s.l)); const re = Math.max(...schilder.map((s) => s.r));
    const platz = Math.min(l, (hoch ? f.W : f.rechts) - re);
    const groesse = Math.min((hoch ? 0.34 : 0.46) * f.H, platz / 0.5);
    const unten = (st && hoch && st.l < platz ? st.o + groesse * 0.12 : boden) - groesse * 0.6 + groesse;
    const zeigen = groesse > 120;
    setze(0, l - groesse * 0.25, unten, groesse, zeigen);
    setze(1, re + groesse * 0.2, unten, groesse, zeigen);
  }

  // ---------- Platz für die Karte ----------
  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    const f = freieFlaeche(r, 10);
    const { oben, unten, links, rechts } = f;
    const b = Math.max(0, rechts - links); const hh = Math.max(0, unten - oben);
    Object.assign(buehne.style, { left: `${links}px`, top: `${oben}px`, width: `${b}px`, height: `${hh}px` });
    // Die Schaukel steht auf dem Weg im Bild: hochkant endet das Bild so, dass der Weg knapp über der Aufgabenkarte liegt (sonst stünde sie in der Hecke)
    const schaukel = karte.querySelector('.dl-schaukel');
    if (schaukel) {
      const hoch = r.root.dataset.lage === 'hoch' && unten > 0;
      r.feld.querySelector('.dl-grund').style.setProperty('--dl-grund-h', hoch ? `${Math.max(unten / BODEN, r.root.clientWidth * 0.75)}px` : '100%');
    }
    // Obergrenze wächst ab 1440 px mit der Maßeinheit (--e)
    const e = window.swEinheit ? window.swEinheit() : 1;
    // Säulen unter dem Bild; ist die Bühne flach, stehen sie daneben
    const stand = buehne.querySelector('.dl-stand');
    const luecke = 16 * e;
    buehne.toggleAttribute('data-eng', Boolean(stand) && r.root.dataset.lage === 'hoch' && hh < 330 * e); // kleine Handys: flachere Säulen, mehr Platz fürs Bild
    buehne.toggleAttribute('data-neben', Boolean(stand) && hh - stand.offsetHeight < 260 * e && b > 400 * e);
    const neben = buehne.hasAttribute('data-neben');
    const fuerBildB = stand && neben ? b - stand.offsetWidth - luecke : b;
    const fuerBildH = stand && !neben ? hh - stand.offsetHeight - 2 * luecke : hh;
    // Die zwei Teile der gerissenen Landkarte rücken auseinander und drehen sich: dafür bleibt rundum Platz
    const riss = !d.buehne && ['geteilt', 'geschichte'].includes(karte.dataset.form) ? 0.9 : 1;
    // Neben oder unter der Landkarte bleibt Platz für Ernst und Albrecht
    const amTisch = leute && !d.buehne;
    const quer = f.lage === 'quer';
    const fuss = amTisch && !quer && !stand ? Math.min(0.1 * f.H, 0.24 * hh) : 0;
    buehne.style.paddingBottom = fuss ? `${fuss}px` : '';
    const kb = riss * Math.max(0, Math.min(fuerBildB - (amTisch && quer && !(stand && neben) ? 0.2 * f.H : 0), (fuerBildH - fuss) * 4 / 3, 1080 * e));
    buehne.style.setProperty('--dl-karte-b', `${kb}px`);
    buehne.style.setProperty('--dl-karte-n', `${kb}px`); // neben den Säulen gilt diese Breite auch am Handy quer (quer.css setzt --dl-karte-b fest)
    // Schrift im Bild nie unter 12 px: unter 400 px Kartenbreite wachsen Städte und Meißen im Bild mit (--lk-s = 410 / Breite, etwas
    // Rand über 12 px),
    // erst unter 240 px fallen sie weg; die Namen der Länder erst unter 220 px.
    karte.style.setProperty('--lk-s', String(Math.max(1, 410 / Math.max(kb, 1))));
    karte.toggleAttribute('data-klein', kb < 220);
    karte.toggleAttribute('data-ohne-staedte', kb < 240);
    karte.toggleAttribute('data-ohne-meissen', kb < 240);
    if (schaukel) schaukelStellen(schaukel, stand);
    personenStellen(f);
  }
  /** Schaukel an ihren Platz im Parkbild stellen: Größe und Fußpunkt folgen dem gezeigten Bildausschnitt (object-fit: cover), sie bleibt im Schirm und links neben den Säulen. */
  function schaukelStellen(schaukel, stand) {
    const bild = r.feld.querySelector('.dl-grund img').getBoundingClientRect();
    const halter = schaukel.parentElement.getBoundingClientRect();
    if (!bild.width || !halter.width) return;
    const mass = Math.max(bild.width / 3600, bild.height / 2688); // schlosspark.webp
    const [bw, bh] = [3600 * mass, 2688 * mass];
    const links = Math.max(bild.left, halter.left);
    const rechts = stand ? stand.getBoundingClientRect().left - 12 : halter.right;
    const boden = Math.min(bild.top + (bild.height - bh) / 2 + SCHAUKEL.y * bh, halter.bottom);
    const liegt = schaukel.dataset.platz === 'liegt';
    const frei = Math.max(0, rechts - links);
    const oben = Math.max(0, boden - halter.top);
    const hoch = liegt ? Math.min(SCHAUKEL.hoehe * bh, frei) : Math.min(SCHAUKEL.hoehe * bh, oben, frei / SCHAUKEL.seiten);
    const halb = (liegt ? hoch : hoch * SCHAUKEL.seiten) / 2;
    const mitte = Math.min(Math.max(bild.left + (bild.width - bw) / 2 + SCHAUKEL.x * bw, links + halb), Math.max(links + halb, rechts - halb));
    for (const [name, wert] of [['--dl-s-x', mitte - halter.left], ['--dl-s-y', boden - halter.top], ['--dl-s-h', hoch]]) schaukel.style.setProperty(name, `${wert}px`);
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);
  window.requestAnimationFrame(ordnen);
  if (leute) nacheinander([...leute.children]);
  if (ruhig()) r.root.classList.add('ms--ruhig');
  r.root.style.setProperty('--ms-dauer', `${DAUER}ms`);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
