// klasseSachsen · Inhalte für Lehrkraft-Bereich und Redaktion.
// Fakten nur aus einer Faktensammlung mit Quellen (Kennungen A.., S.., P..; nicht im Repo); Zustände, Zeiten und Zählwerte sind
// Beispielwerte des Pflegebereichs (keine Zusagen).

export const FELDER = [
  { id: 'macht', name: 'Macht' }, { id: 'raum', name: 'Raum' }, { id: 'begegnung', name: 'Begegnung' },
  { id: 'glaube', name: 'Glaube' }, { id: 'kultur', name: 'Kultur' }, { id: 'innovation', name: 'Innovation' },
];

export const ZUSTAENDE = {
  live: { name: 'Live', satz: 'Gruppen spielen diese Fassung.' },
  pruefung: { name: 'In Prüfung', satz: 'Wartet auf die Freigabe der Redaktion.' },
  entwurf: { name: 'Entwurf', satz: 'Ideen zur Wahl, nur in der Redaktion sichtbar.' },
};

/* Die acht Spielarten in Namen und Reihenfolge des Konzepts. app = Name im Spiel
   der Gruppe, wenn er anders lautet; zusatz = Hinweis unter der Auswahl, solange keine Station der Demo die Spielart nutzt. */
export const FORMATE = [
  { name: 'Puzzle' }, { name: 'Schätzfrage' }, { name: 'Dilemma', app: 'Gemeinsam entscheiden' }, { name: 'Suchbild' },
  { name: 'Quellenrätsel' }, { name: 'Zeitleiste', zusatz: 'Im Produkt, hier noch ohne Beispiel.' }, { name: 'Zuordnen mit Uhr' },
  { name: 'Ortsauftrag mit Fotobeweis', zusatz: 'Unser Vorschlag für den Workshop.' },
];
/** Name der Spielart wie im Konzept; unbekannte Namen brechen den Bau ab, damit Liste und Minispiele nie auseinanderlaufen */
const spielart = (name) => {
  const f = FORMATE.find((x) => x.name === name || x.app === name);
  if (!f) throw new Error(`Spielart „${name}“ fehlt in FORMATE (_quelle/verwaltung/daten.mjs)`);
  return f.name;
};

// Orte und live-Minispiele kommen aus der Spielwelt (Teil A, _quelle/spielwelt/daten.mjs): eine Wahrheit für Spiel und Redaktion.
// Dazu Fassungen in Prüfung und Entwürfe, die nur die Redaktion sieht.
import { ORTE as SW_ORTE, STATIONEN, SPIELARTEN, ORTE_GESAMT, ABLAUF_AUSFLUG } from '../spielwelt/daten.mjs';
// Spielnamen nur aus app/spiele/inhalte.js (ein Name je Spiel überall)
import { DILEMMA, PUZZLE, SCHAETZFRAGE } from '../../app/spiele/inhalte.js';
export { ORTE_GESAMT };

const ORT_ZUSATZ = {
  albrechtsburg: { rolle: 'Finale Quest', bild: 'bild/verwaltung/ort-albrechtsburg', alt: 'Gemalte Albrechtsburg mit dem Dom auf dem Felsen über der Elbe',
    einfach: 'Vor fast 1100 Jahren entstand hier eine Burg. Drei Herren wohnten auf dem Felsen.', code: 'ALB-3', lage: '51.1661, 13.4706' },
  stolpen: { rolle: 'Beispielort', bild: 'bild/verwaltung/ort-stolpen', alt: 'Gemalter Burghof von Stolpen mit Türmen, Brunnen und Basaltmauern',
    einfach: 'Die Burg steht auf einem alten Vulkan. Ihr Brunnen ist sehr tief.', code: 'STO-2', lage: '51.0491, 14.0839' },
  pillnitz: { rolle: 'Beispielort', bild: 'bild/verwaltung/ort-pillnitz', alt: 'Gemalter Schlosspark Pillnitz mit dem Kamelienhaus vor dem Schloss',
    einfach: 'Das Schloss sollte aussehen wie aus einem fernen Land. Im Park steht eine sehr alte Pflanze.', code: 'PIL-1', lage: '51.0091, 13.8696' },
};
export const ORTE = SW_ORTE.map((o) => ({ ...o, ...ORT_ZUSATZ[o.id], zustand: 'live', zeit: o.dauer }));

// Einfache Sprache und Auflösung der live-Minispiele (Spielwelt hat dafür kein Feld); Sätze aus der Faktensammlung.
const LIVE_ZUSATZ = {
  schlosshof: { titel: PUZZLE.name, einfach: 'Legt die drei Teile auf den Berg. Wer wohnt wo?',
    aufloesung: 'Im Mittelalter mussten sich drei Herren den engen Felsen teilen: der Markgraf, der Burggraf und der Bischof.' },
  grubenschacht: { titel: SCHAETZFRAGE.grubenschacht.name, einfach: 'Wie tief ist der Schacht? Schätzt zusammen.', skala: '0 bis 50 m', loesung: '32 m',
    aufloesung: 'Der höchste Raum des Schlosses ist zugleich der tiefste: ein Schacht, 32 Meter hoch.' },
  wappensaal: { titel: DILEMMA.name, einfach: 'Sollen die Brüder ihr Land teilen? Hört beide Brüder an. Dann wählt ihr zusammen.',
    aufloesung: 'Ernst wollte teilen, Albrecht wollte es nicht. Geteilt wurde trotzdem.' },
  burgbrunnen: { titel: 'Wie tief ist der Burgbrunnen?', einfach: 'Wie tief ist der Brunnen? Schätzt zusammen.', skala: '0 bis 120 m', loesung: 'rund 84 m',
    aufloesung: 'Bergleute gruben über 20 Jahre lang. Der Brunnen ist rund 84 Meter tief.', zweite: 'Wie tief gruben Bergleute in einem Jahr?',
    // zweite Frage mit eigener Lösung und Auflösung wie im Spiel (app/spiele/inhalte.js, burgbrunnen.zweite: loesungSchild, aufloesung)
    zweiteLoesung: '3 bis 4 m', zweiteAufloesung: 'In einem Jahr kamen sie 3 bis 4 Meter tiefer. Sie arbeiteten mit Hammer, Meißel und Feuer.' },
  kamelie: { titel: 'Wie hoch ist die Kamelie?', einfach: 'Wie hoch ist die Pflanze? Schätzt zusammen.', skala: '0 bis 15 m', loesung: '8,94 m',
    aufloesung: 'Die Kamelie ist 8,94 Meter hoch. Sie blüht von Mitte Februar bis Mitte April.', zweite: 'Wie breit ist die Kamelie?',
    // wie im Spiel (inhalte.js, kamelie.zweite: loesung 11.9 nach P15, aufloesung)
    zweiteLoesung: '11,90 m', zweiteAufloesung: 'Ihre Krone ist fast 12 Meter breit. Die Kamelie ist also breiter als hoch.' },
};
/* Alle Stationen der Spielwelt sind live (eine Wahrheit); Stationen ohne Spielmodul tragen Format und Texte selbst */
const LIVE = STATIONEN.map((s) => ({
  id: s.id, ort: s.ort, station: s.name, format: spielart(SPIELARTEN[s.spiel] || s.format), zustand: 'live', dauer: s.dauer,
  item: s.item.id, aufgabe: s.aufgabe, einfach: s.aufgabeEinfach, aufloesung: s.aufloesung, ...LIVE_ZUSATZ[s.id], titel: s.titel,
}));

const WEITERE = [
  { id: 'weitergraben', ort: 'stolpen', station: 'Burgbrunnen', format: 'Dilemma', titel: 'Weitergraben?', zustand: 'entwurf', dauer: 6, item: null,
    aufgabe: 'Ihr seid Bergleute. Nach vielen Jahren ist im Brunnen immer noch kein Wasser. Weitergraben oder aufhören?',
    einfach: 'Ihr grabt einen Brunnen. Es gibt noch kein Wasser. Weitergraben?',
    aufloesung: 'Sie gruben über 20 Jahre lang. Heute ist der Brunnen rund 84 Meter tief.' },
  { id: 'feuer', ort: 'pillnitz', station: 'Kamelie', format: 'Dilemma', titel: 'Feuer im Winter', zustand: 'entwurf', dauer: 6, item: null,
    aufgabe: 'Das Haus der Kamelie brennt, es ist eiskalt. Mit Wasser löschen, obwohl es gefrieren wird?',
    // absichtlich zu lang: zeigt die Lese-Ampel im Entwurf (einfache Sprache: längster Satz höchstens 10 Wörter)
    einfach: 'Das Haus, in dem die berühmte Kamelie den ganzen Winter über geschützt vor der Kälte steht, brennt mitten in einer eisigen Winternacht lichterloh. Löscht ihr mit Wasser?',
    aufloesung: 'Das Löschwasser gefror um die Pflanze.' },
];
export const MINISPIELE = [...LIVE, ...WEITERE];

// Items: Namen, Felder und Sätze aus der Faktensammlung.
export const ITEMS = [
  { id: 'geteilte-karte', name: 'Die geteilte Karte', ort: 'albrechtsburg', feld: 'macht', herkunft: DILEMMA.name, satz: '1485 teilten Ernst und Albrecht ihr Land. Meißen kam zu Albrecht.' },
  { id: 'felsen-drei-herren', name: 'Felsen der drei Herren', ort: 'albrechtsburg', feld: 'macht', herkunft: PUZZLE.name, satz: 'Im Mittelalter mussten sich drei Herren den engen Felsen teilen: der Markgraf, der Burggraf und der Bischof.' },
  { id: 'eimer', name: 'Eimer', ort: 'albrechtsburg', feld: 'innovation', herkunft: SCHAETZFRAGE.grubenschacht.name, satz: 'Von allen Sitzen fiel alles frei bis zur Sohle. So baute man vor über 500 Jahren.' },
  { id: 'porzellan', name: 'Porzellan', ort: 'albrechtsburg', feld: 'innovation', herkunft: 'Station Porzellan', wende: ['Geheimnis', 'Erste in Europa'], satz: 'Das Rezept war geheim, der Burgberg gut bewacht.' },
  { id: 'burg-oder-schloss', name: 'Burg oder Schloss?', ort: 'albrechtsburg', feld: 'raum', herkunft: 'Start der Quest', wende: ['Burg', 'Schloss'], satz: 'So heißt sie seit 1676, zur Erinnerung an Herzog Albrecht.' },
  { id: 'basaltsaeule', name: 'Basaltsäule', ort: 'stolpen', feld: 'raum', herkunft: 'Puzzle „Basaltsäulen“', satz: 'Der Basalt bildet Säulen, die meist fünf oder sechs Ecken haben.' },
  { id: 'coselturm', name: 'Coselturm', ort: 'stolpen', feld: 'macht', herkunft: 'Station Coselturm', satz: 'Ab 1716 saß die Gräfin Cosel hier fast 49 Jahre gefangen.' },
  { id: 'bischofsburg', name: 'Bischofsburg', ort: 'stolpen', feld: 'glaube', herkunft: 'Station Bischofsburg', satz: 'Bis 1559 gehörte die Burg den Bischöfen von Meißen.' },
  { id: 'geschwungenes-dach', name: 'Geschwungenes Dach', ort: 'pillnitz', feld: 'begegnung', herkunft: 'Puzzle „Geschwungenes Dach“', wende: ['Fremd', 'Sächsisch'], satz: 'Das Schloss sollte „indianisch“ sein, also wie aus fernen Ländern.' },
  { id: 'riesenschaukel', name: 'Riesenschaukel', ort: 'pillnitz', feld: 'kultur', herkunft: 'Station Platz im Schlosspark', satz: 'Zum Vergnügen der Fürsten gab es Brettspiele und Schaukeln.' },
  { id: 'kamelienhaus', name: 'Fahrbares Kamelienhaus', ort: 'pillnitz', feld: 'innovation', herkunft: 'Dilemma „Feuer im Winter“', wende: ['Feuer', 'Eis'], satz: 'Es wiegt 54 Tonnen und fährt im Mai auf Schienen weg und im Oktober zurück.' },
];
/* Herkunft eines Fundstücks: die Station der Spielwelt, die es vergibt (eine Wahrheit mit Karte und Sammlung) */
for (const it of ITEMS) { const st = STATIONEN.find((x) => x.item.id === it.id); if (st) it.herkunft = `Station ${st.name}`; }
/* Nur Fundstücke, die eine Station vergibt (Albrechtsburg 5 Stationen, Station Wandbilder gestrichen) */
for (let i = ITEMS.length - 1; i >= 0; i -= 1) if (!STATIONEN.some((x) => x.item.id === ITEMS[i].id)) ITEMS.splice(i, 1);

// Lehrkraft: Zeitbaukasten (K1): Minispiele je 5 bis 10 Minuten, vor Ort nur die des Orts.
// Bausteine: spiel = Minispiel-Kennungen (Dauer aus MINISPIELE), sonst feste Blöcke mit Minuten. Puffer = Rest bis zum Rahmen.
export const ZEITBUDGETS = [
  { id: 'stunde', name: 'Unterrichtsstunde', minuten: 45, ort: 'Im Klassenzimmer', bild: 'bild/verwaltung/zeit-klassenzimmer',
    alt: 'Gemalter Gruppentisch im Klassenzimmer mit Tablet und Burgkarte', ablauf: [
      { art: 'start', titel: 'Anmelden', min: 5, satz: 'Jede Gruppe tippt ihren Code ein. Die Teamnamen stehen schon.' },
      { art: 'spiel', id: 'schlosshof' }, { art: 'spiel', id: 'grubenschacht' }, { art: 'spiel', id: 'wappensaal' },
      { art: 'bild', titel: 'Bild für die Ausstellung', min: 10, satz: 'Die Gruppe legt ihre Fundstücke in die sechs Felder.' },
      { art: 'freigabe', titel: 'Freigabe am Gruppengerät', min: 3, satz: 'Mit dem Freigabe-Code geht das Bild ins Archiv.' } ] },
  { id: 'projekttag', name: 'Projekttag', minuten: 180, ort: 'In der Schule, alle Orte', bild: 'bild/verwaltung/zeit-projekttag',
    alt: 'Gemalte Pinnwand mit Collagen aus sechs Feldern über einem Basteltisch', ablauf: [
      { art: 'start', titel: 'Anmelden', min: 10, satz: 'Jede Gruppe tippt ihren Code ein. Die Teamnamen stehen schon.' },
      { art: 'spiel', id: 'schlosshof' }, { art: 'spiel', id: 'grubenschacht' }, { art: 'spiel', id: 'wappensaal' },
      { art: 'pause', titel: 'Pause', min: 20, satz: 'Der Spielstand bleibt auf dem Gerät.' },
      { art: 'spiel', id: 'burgbrunnen' }, { art: 'spiel', id: 'kamelie' },
      { art: 'bild', titel: 'Bild für die Ausstellung', min: 30, satz: 'Die Gruppe legt ihre Fundstücke in die sechs Felder.' },
      { art: 'freigabe', titel: 'Freigabe und gemeinsamer Blick', min: 20, satz: 'Freigeben am Gruppengerät, danach die Bilder der Klasse ansehen.' },
      { art: 'gespraech', titel: 'Gemeinsam besprechen: Was ist sächsisch?', min: 30, satz: 'Jede Gruppe zeigt ihr Bild und erklärt ein Fundstück.' } ] },
  /* Ausflug: alle Minispiele der Albrechtsburg in der Reihenfolge der Burgkarte (eine Liste mit der Burg);
     Ankommen am Schild am Eingang wie auf der Station („Am Eingang der Albrechtsburg hängt ein Schild“) */
  { id: ABLAUF_AUSFLUG.id, name: ABLAUF_AUSFLUG.name, minuten: ABLAUF_AUSFLUG.minuten, ort: 'Vor Ort auf der Albrechtsburg', bild: 'bild/verwaltung/ort-albrechtsburg',
    alt: 'Gemalte Albrechtsburg mit dem Dom auf dem Felsen über der Elbe', ablauf: [
      { art: 'start', titel: 'Ankommen und anmelden', min: 10, satz: 'Am Schild am Eingang: Code eintippen oder QR-Code scannen.' },
      ...STATIONEN.filter((s) => s.ort === 'albrechtsburg').sort((a, b) => a.nr - b.nr).map((s) => ({ art: 'spiel', id: s.id })),
      { art: 'weg', titel: 'Wege und Ausstellung', min: 25, satz: 'Zwischen den Stationen liegt die Ausstellung.' },
      { art: 'bild', titel: 'Bild für die Ausstellung', min: 20, satz: 'Die Gruppe legt ihre Fundstücke in die sechs Felder.' },
      { art: 'freigabe', titel: 'Freigabe am Gruppengerät', min: 10, satz: 'Mit dem Freigabe-Code geht das Bild ins Archiv.' } ] },
];

// Teamnamen-Vorschläge (Montage 2-1: Bildmotive dienen als Vorschlag; Wortlisten pflegt die Redaktion).
export const WORTLISTEN = {
  motive: ['Basaltsäule', 'Wendeltreppe', 'Porzellan', 'Gondel', 'Kamelie', 'Burgbrunnen', 'Eichhörnchen', 'Elbe', 'Wappen', 'Coselturm', 'Schaukel', 'Bischofsmütze'],
  farben: ['Gelb', 'Rot', 'Blau', 'Grün', 'Lila', 'Orange', 'Türkis', 'Rosa', 'Braun', 'Grau', 'Weiß', 'Schwarz'],
};

// Zwölf Codeplätze; die Klasse nutzt die ersten sechs (eine Gruppe je Gerät).
// Zufällige Gruppencodes im Startformat (4 Buchstaben, Bindestrich, 4 Ziffern; ohne I, L, O, 0, 1), ohne Klassenbezug (SEC-123).
// Einzige Quelle der Demo-Codeliste: Druckblatt der Lehrkraft und Prüfung auf der Startseite (data-codes, start.js) lesen diese Liste.
export const CODES = ['TZAC-3295', 'JFGN-8635', 'YNXW-8929', 'ZWQB-2299', 'YFTG-8924', 'RDWK-4843', 'GYQR-3876', 'BKWT-6983', 'YGTT-4478', 'QZDT-9796', 'MCAS-5562', 'YAKV-8292'];
export const GRUPPEN_ZAHL = 6;
export const FREIGABE_CODE = '3815';

// Bildbeiträge als Bauplan in Kurzform (wie die Galerie der Gruppe, _quelle/bildbeitrag/daten.mjs GALERIE): Wappen mit allen
// sechs Feldern (nur so lässt sich ein Bild abgeben) und der Mitte für Platz zwei. Jedes Fundstück steht in seinem eigenen Feld.
// Die Bilder rendert _quelle/bildbeitrag/galerie_bilder.mjs mit derselben Regel wie im Browser nach app/bildbeitrag/galerie/<id>.webp.
const FELD_REIHE = ['macht', 'raum', 'begegnung', 'glaube', 'kultur', 'innovation'];
const PLAENE = {
  // Feld Kultur ohne Wandbild: die Station Wandbilder ist gestrichen, Kultur kommt aus Pillnitz (Riesenschaukel)
  // Gleiches Bild wie „Euer Bild von Sachsen“ der Beispielgruppe (BEISPIEL_FERTIG in _quelle/bildbeitrag/daten.mjs)
  a: { vorlage: 'wappen', anordnung: 'klassisch', stimmung: 'sandstein', groesse: 100,
    felder: { macht: 'geteilte-karte', raum: ['burg-oder-schloss', 'schloss'], begegnung: ['geschwungenes-dach', 'fremd'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: ['porzellan', 'europa'] }, minderheit: 'felsen-drei-herren' },
  b: { vorlage: 'wappen', anordnung: 'klassisch', stimmung: 'elbe', groesse: 100,
    felder: { macht: 'coselturm', raum: 'basaltsaeule', begegnung: ['geschwungenes-dach', 'saechsisch'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: 'eimer' }, minderheit: ['porzellan', 'geheimnis'] },
  c: { vorlage: 'wappen', anordnung: 'gespiegelt', stimmung: 'abendrot', groesse: 100,
    felder: { macht: 'felsen-drei-herren', raum: ['burg-oder-schloss', 'burg'], begegnung: ['geschwungenes-dach', 'fremd'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: ['kamelienhaus', 'feuer'] }, minderheit: 'geteilte-karte' },
  d: { vorlage: 'wappen', anordnung: 'klassisch', stimmung: 'porzellan', groesse: 100,
    felder: { macht: 'coselturm', raum: 'basaltsaeule', begegnung: ['geschwungenes-dach', 'saechsisch'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: ['kamelienhaus', 'eis'] }, minderheit: 'eimer' },
  e: { vorlage: 'wappen', anordnung: 'gedreht', stimmung: 'elbe', groesse: 100,
    felder: { macht: 'geteilte-karte', raum: ['burg-oder-schloss', 'schloss'], begegnung: ['geschwungenes-dach', 'saechsisch'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: ['porzellan', 'geheimnis'] }, minderheit: 'coselturm' },
  f: { vorlage: 'wappen', anordnung: 'klassisch', stimmung: 'abendrot', groesse: 100,
    felder: { macht: 'felsen-drei-herren', raum: 'basaltsaeule', begegnung: ['geschwungenes-dach', 'fremd'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: 'eimer' }, minderheit: 'coselturm' },
};
const mitBild = (b, plan) => ({ ...b, plan, bild: `bildbeitrag/galerie/${plan}.webp`,
  items: FELD_REIHE.map((f) => { const w = PLAENE[plan].felder[f]; return Array.isArray(w) ? w[0] : w; }),
  mitte: Array.isArray(PLAENE[plan].minderheit) ? PLAENE[plan].minderheit[0] : PLAENE[plan].minderheit });
export const BEITRAGS_PLAENE = PLAENE;

// Freigegebene Bildbeiträge der Klasse 7b (nur freigegebene liegen auf dem Server, Montage 2-1).
export const BEITRAEGE = [
  mitBild({ id: 'bb-7b-1', team: 'Basaltsäule', zeit: 'heute, 11:42' }, 'a'),
  mitBild({ id: 'bb-7b-2', team: 'Porzellan', zeit: 'heute, 11:38' }, 'b'),
  mitBild({ id: 'bb-7b-3', team: 'Gondel', zeit: 'heute, 11:31' }, 'c'),
];

// Archiv der Redaktion (R07): Beispielbestand freigegebener Bildbeiträge, Art der Erzeugung.
export const ARCHIV = [
  mitBild({ id: 'KS-0418', ort: 'albrechtsburg', art: 'Item-Collage', zeit: 'heute, 11:42', galerie: true }, 'a'),
  mitBild({ id: 'KS-0417', ort: 'albrechtsburg', art: 'Item-Collage', zeit: 'heute, 11:38', galerie: true }, 'b'),
  mitBild({ id: 'KS-0416', ort: 'stolpen', art: 'Item-Collage', zeit: 'heute, 10:05', galerie: true }, 'd'),
  mitBild({ id: 'KS-0415', ort: 'pillnitz', art: 'Item-Collage', zeit: 'gestern, 14:20', galerie: false }, 'e'),
  mitBild({ id: 'KS-0414', ort: 'albrechtsburg', art: 'Item-Collage', zeit: 'gestern, 13:57', galerie: true }, 'c'),
  mitBild({ id: 'KS-0413', ort: 'stolpen', art: 'Item-Collage', zeit: 'gestern, 11:12', galerie: true }, 'f'),
];

// Auswertung (R10): anonym, je Minispiel, Beispielwerte eines Monats; keine Daten zu Gruppen oder Personen.
// Dauern im Rahmen 5–10 Min.; Teilung 1485 (Wappensaal, geplant 10 Min.) nahe der Obergrenze, nie darüber.
export const AUSWERTUNG = [
  { id: 'schlosshof', gestartet: 412, beendet: 389, dauer: 8.6 }, { id: 'grubenschacht', gestartet: 405, beendet: 401, dauer: 4.8 },
  { id: 'wappensaal', gestartet: 398, beendet: 371, dauer: 9.6 }, { id: 'burgbrunnen', gestartet: 96, beendet: 93, dauer: 4.2 },
  { id: 'kamelie', gestartet: 91, beendet: 88, dauer: 5.1 },
  { id: 'wendelstein', gestartet: 384, beendet: 377, dauer: 5.7 }, { id: 'porzellan', gestartet: 362, beendet: 341, dauer: 8.3 },
  { id: 'coselturm', gestartet: 88, beendet: 81, dauer: 6.9 },
  { id: 'bischofsburg', gestartet: 84, beendet: 80, dauer: 5.8 }, { id: 'wasserpalais', gestartet: 86, beendet: 79, dauer: 7.2 },
  { id: 'spielplatz', gestartet: 83, beendet: 81, dauer: 5.5 },
];
