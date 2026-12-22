// klasseSachsen · Inhalte der Spielwelt (Start, Quest-Karte, Stationen). Jede Sachaussage aus einer Faktensammlung mit Quellen (Kürzel in
// „belege“; nicht im Repo); nichts aus dem Kopf.
// Pinlage der Burg: karte-punkte.json (Blender-Kamera, Anteile der Bildbreite und -höhe, beide Themen gleich).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
export const PUNKTE = JSON.parse(readFileSync(join(HIER, 'karte-punkte.json'), 'utf8'))['karte-tablet'];
/* Überblick: Pins im Raum statt auf dem Dach: der Schacht an der Fassade des Südflügels auf Höhe
   des 3. Stocks (dort ist der Abort), der Wappensaal auf Höhe des 2. Stocks; Lage aus derselben Projektion des Modells */
PUNKTE.ganz = { ...PUNKTE.ganz, grubenschacht: PUNKTE['3og'].grubenschacht, wappensaal: PUNKTE['2og'].wappensaal };
/* Porzellan: im Modell die Große Hofstube im 1. Stock des Ostflügels (hofstube „1. OG“), einer
   der großen Säle, in denen die Manufaktur arbeitete (A33); im Überblick über dem Ostflügel, weil der Pin auf Höhe des 1. Stocks den
   Wappensaal verdeckt */
for (const g of Object.keys(PUNKTE)) PUNKTE[g].porzellan = PUNKTE[g].hofstube;
/* Spielnamen nur aus den Inhalten der Minispiele (app/spiele/inhalte.js, Feld name): ein Name je Spiel überall */
import { DILEMMA, DILEMMA_WEITERE, PUZZLE, SCHAETZFRAGE, SUCHBILD, ZUORDNEN } from '../../app/spiele/inhalte.js';
export const SACHSEN = JSON.parse(readFileSync(join(HIER, 'sachsen-karte.json'), 'utf8'));

/** Weg zum Ziel auf der Burgkarte: Start am Eingang im Schlosshof, Stockwerke wechselt die Gruppe über die große
    Wendeltreppe (treppeName im Dativ für „zum …“) im Mittelbau am Schlosshof (A24). Eingang in Anteilen der Bildbreite und -höhe, im Hof
    vor dem Mittelbau (beide Bilder:
    Überblick und Stockwerke). Im Produkt pflegt die Redaktion Eingang und Wegpunkte je Ort. */
export const WEG = { eingang: [0.66, 0.2], eingangName: 'Eingang am Schlosshof', treppe: 'wendelstein', treppeName: 'Großen Wendelstein' };

/** Gesamtzahl der Quest-Orte im Produkt (Auftrag Stufe 1: Zähler „x von 15 Orten“); gezeigt werden nur die Beispielorte. */
export const ORTE_GESAMT = 15;

/** Geschosse der Burg in der Reihenfolge des Geschossreiters (oben nach unten); „ganz“ = Überblick mit Dach */
export const GESCHOSSE = [
  { id: 'ganz', kurz: 'Alle', lang: 'Überblick' },
  { id: '3og', kurz: '3. Stock', lang: '3. Stock' },
  { id: '2og', kurz: '2. Stock', lang: '2. Stock' },
  { id: '1og', kurz: '1. Stock', lang: '1. Stock' },
  { id: 'eg', kurz: 'Erdgeschoss', lang: 'Erdgeschoss' },
  { id: '1keller', kurz: '1. Keller', lang: '1. Keller' },
  { id: '2keller', kurz: '2. Keller', lang: '2. Keller' },
];

export const ORTE = [
  {
    id: 'albrechtsburg', name: 'Albrechtsburg Meißen', kurz: 'Albrechtsburg',
    satz: 'Hier beginnt Sachsens aufgeschriebene Geschichte. Drei Herren mussten sich den engen Felsen teilen.', belege: 'A01, A03', seite: 'links',
    ebene: 'albrechtsburg.html',
  },
  {
    id: 'stolpen', name: 'Burg Stolpen', kurz: 'Stolpen',
    satz: 'Die Burg steht auf einem alten Vulkan. Ihr Brunnen ist tief in den Basalt gegraben. Kein Basalt-Brunnen auf der Welt ist tiefer.', belege: 'S03, S10', seite: 'rechts',
    station: 'burgbrunnen',
  },
  {
    id: 'pillnitz', name: 'Schloss und Park Pillnitz', kurz: 'Pillnitz',
    satz: 'Dieses Schloss sollte aussehen wie aus fernen Ländern. Im Park steht eine Kamelie. Im Winter fährt ein Haus über sie.', belege: 'P02, P16', seite: 'unten',
    station: 'kamelie',
  },
];

/** Minispiel-Arten: Name der Moduldatei unter app/spiele/<modul>.js (Schnittstelle start(el, daten), Ereignis „minispiel-fertig“) */
export const SPIELARTEN = {
  schaetzfrage: 'Schätzfrage', puzzle: 'Puzzle', dilemma: 'Gemeinsam entscheiden', quellenraetsel: 'Quellenrätsel', suchbild: 'Suchbild', zuordnen: 'Zuordnen mit Uhr',
};

/**
 * Stationen. geschosse: auf welchen Ebenen des Geschossreiters der Pin steht (ganz = Überblick).
 * Die Große Hofstube aus dem Blender-Modell bleibt weg: Lage und Inhalt sind nicht belegt.
 * Je Ort höchstens 5 Minispiele: Albrechtsburg mit 5 Stationen. Die Station Wandbilder
 * (Suchbild) ist gestrichen: ohne belegten Raum und Stockwerk, ohne eindeutige Lösung, und ihr Inhalt
 * (Geschichtsbild von 1873) trägt die Leitfrage „Was ist sächsisch?“ am wenigsten.
 * inhalt: wird dem Minispiel als daten übergeben (Format von app/spiele/inhalte.js); fehlt ein Feld, nimmt das Spiel seinen Bestand.
 */
export const STATIONEN = [
  {
    id: 'schlosshof', ort: 'albrechtsburg', nr: 1, name: 'Schlosshof', teil: 'Schlosshof', geschosse: ['ganz', 'eg'], geschossText: 'Erdgeschoss',
    satzEinfach: 'Neben der Burg stehen der Dom und das Schloss vom Bischof. Auch der Bischof hatte hier Macht.',
    satz: 'Neben der Burg stehen der Dom und das Schloss des Bischofs. Auch ein Bischof herrschte hier.', belege: 'A06',
    tipp: 'Hier mussten sich drei Herren einen Felsen teilen!', tippBelege: 'A03',
    spiel: 'puzzle', dauer: 10,
    aufgabe: 'Drei Herren wohnten auf diesem Felsen. Zieht jeden Herrn auf seinen Teil. Einigt euch: Wer wohnte wo?',
    item: { id: 'felsen-drei-herren', name: 'Felsen der drei Herren', feld: 'Macht', text: 'Im Mittelalter teilten sich drei Herren den Felsen und die Macht: der Markgraf, der Burggraf und der Bischof.', belege: 'A03–A06' },
    inhalt: {},
    bild: { art: 'karte', geschoss: 'ganz' },
  },
  {
    id: 'grubenschacht', ort: 'albrechtsburg', nr: 2, name: 'Grubenschacht', teil: 'Südflügel', geschosse: ['ganz', '3og'], geschossText: '3. Stock',
    satzEinfach: 'Der höchste Raum im Schloss ist auch der tiefste.',
    satz: 'Der höchste Raum des Schlosses ist zugleich der tiefste.', belege: 'A43',
    tipp: 'Der höchste Raum des Schlosses ist zugleich der tiefste!', tippBelege: 'A43',
    spiel: 'schaetzfrage', dauer: 5,
    aufgabe: 'Wie tief ist der Schacht im Südflügel? Schätzt gemeinsam!',
    item: { id: 'eimer', name: 'Eimer', feld: 'Innovation', text: 'Mit dem Eimer habt ihr geschätzt, wie tief der Schacht ist. Von jedem Sitz fiel alles bis ganz nach unten. So baute man vor über 500 Jahren.', belege: 'A44, A08' },
    inhalt: {},
    bild: { art: 'schnitt' },
  },
  {
    id: 'wappensaal', ort: 'albrechtsburg', nr: 3, name: 'Wappensaal', teil: 'Nordostbau', geschosse: ['ganz', '2og'], geschossText: '2. Stock',
    satzEinfach: 'Vor über 500 Jahren baute Jakob Heilmann hier die schöne Decke.',
    satz: 'Vor über 500 Jahren wölbte Jakob Heilmann hier die kunstvolle Decke.', belege: 'A28',
    tipp: 'Ernst und Albrecht regierten zu zweit. Wie lange noch?', tippBelege: 'A07',
    spiel: 'dilemma', dauer: 10,
    aufgabe: 'Ernst und Albrecht regieren zusammen. Sollen sie ihr Land teilen? Hört beide Seiten und den Brief eines Boten an. Dann entscheidet ihr gemeinsam.',
    item: { id: 'geteilte-karte', name: 'Die geteilte Karte', feld: 'Macht', text: 'Vor über 500 Jahren teilten Ernst und Albrecht ihr Land. Meißen bekam Albrecht.', belege: 'A11' },
    inhalt: {},
    bild: { art: 'karte', geschoss: '2og' },
  },
  {
    id: 'burgbrunnen', ort: 'stolpen', nr: 1, name: 'Burgbrunnen', teil: 'Burg Stolpen', geschosse: [], geschossText: '',
    satzEinfach: 'Der Brunnen ist tief in den Stein gegraben. Kein Brunnen im Basalt ist so tief.',
    satz: 'Der Brunnen ist tief in den Basalt gegraben. Kein Basalt-Brunnen auf der Welt ist tiefer.', belege: 'S10',
    tipp: 'Die Burg steht auf einem alten Vulkan.', tippBelege: 'S03',
    spiel: 'schaetzfrage', dauer: 5,
    aufgabe: 'Wie tief ist der Brunnen? Schätzt gemeinsam!',
    item: { id: 'basaltsaeule', name: 'Basaltsäule', feld: 'Raum', text: 'Der Stein vom Vulkan bildet Säulen. Die meisten haben 5 oder 6 Ecken.', belege: 'S07' },
    inhalt: {},
    bild: { art: 'nahkarte', emblem: 'stolpen' },
  },
  {
    id: 'kamelie', ort: 'pillnitz', nr: 1, name: 'Kamelie', teil: 'Schlosspark Pillnitz', geschosse: [], geschossText: '',
    satzEinfach: 'Im Winter steht ein Haus über der Kamelie. Im Mai fährt das Haus weg. Im Oktober kommt es zurück.',
    satz: 'Im Winter steht ein Haus über der Kamelie. Es fährt im Mai auf Schienen weg und im Oktober zurück.', belege: 'P16',
    tipp: 'Vor über 200 Jahren pflanzte ein Gärtner diese Kamelie. Sie blüht bis heute.', tippBelege: 'P14',
    spiel: 'schaetzfrage', dauer: 5,
    aufgabe: 'Wie hoch ist die Kamelie? Schätzt gemeinsam!',
    item: { id: 'kamelienhaus', name: 'Fahrbares Kamelienhaus', feld: 'Innovation', text: 'Das Haus ist über 13 Meter hoch und wiegt 54 Tonnen. Im Mai fährt es auf Schienen weg.', belege: 'P16' },
    inhalt: { ort: 'Schloss und Park Pillnitz', name: 'Schätzfrage an der Kamelie', titel: 'Kamelie', frage: 'Wie hoch ist die Kamelie?', min: 0, max: 15, start: 0, loesung: 8.94, einheit: 'Meter', szene: 'kamelie',
      anleitung: ['Die Kamelie ist ein Strauch mit roten Blüten.', 'Zieht die Blüte so hoch, wie ihr schätzt.', 'Oder drückt Plus und Minus.'],
      quelle: 'Kamelie und Kamelienhaus im Maßstab',
      tipp: ['Im Winter passt sie unter ihr Haus. Das Haus ist etwa 13 Meter hoch.'],
      rueck: { genau: 'Genau richtig!', ganzKnapp: 'Ganz knapp!', nah: 'Nah dran!', richtung: 'Gute Richtung!', weitTiefer: 'Ganz schön hoch, oder?',
        weitFlacher: 'Gar nicht so hoch, oder?', tiefer: 'Sie ist noch {abstand} höher.', flacher: 'Ihr wart {abstand} zu hoch.',
        einigFrage: 'Seid ihr euch einig?', einigSatz: 'Eure Schätzung: {wert} Meter.' },
      aufloesung: ['Fast 9 Meter! Ihre Krone ist sogar fast 12 Meter breit.', 'Sie blüht von Mitte Februar bis Mitte April.'],
      item: { id: 'kamelienhaus', name: 'Fahrbares Kamelienhaus', feld: 'Innovation', bild: 'kamelienhaus', ort: 'Schloss und Park Pillnitz', saetze: ['Das Haus ist über 13 Meter hoch und wiegt 54 Tonnen.', 'Im Mai fährt es auf Schienen weg.'] },
      einfach: {
        anleitung: ['Die Kamelie ist ein Strauch.', 'Sie hat rote Blüten.', 'Zieht die Blüte nach oben.', 'Oder drückt Plus und Minus.'],
        tipp: ['Im Winter passt sie unter ihr Haus. Das Haus ist etwa 13 Meter hoch.'],
        aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Sie blüht von Februar bis April.'],
        item: { saetze: ['Das Haus ist sehr schwer. Es wiegt 54 Tonnen.', 'Im Mai fährt es weg.'] },
      } },
    bild: { art: 'nahkarte', emblem: 'pillnitz' },
  },
  /* Weitere Stationen je Ort: jede gezählte
     Station hat ein spielbares Minispiel mit eigenem Inhalt je Station (app/spiele/inhalte.js, Fakten mit Kürzel). Seit 17.12.2026
     wiederholt keine Quest eine Spielart: Wendelstein und Coselturm Suchbild (SUCHBILD), Porzellan und
     Wasserpalais Zuordnen mit Uhr (ZUORDNEN), Bischofsburg Gemeinsam entscheiden (DILEMMA_WEITERE), der Platz im Schlosspark
     Quellenrätsel (quellenraetsel.js). Im Beispielstand hat die Gruppe sie schon gespielt (BEISPIEL_GESPIELT),
     sie lassen sich wieder spielen. Texte für die Redaktion (aufgabe, aufgabeEinfach, aufloesung) passen zum Spiel. */
  {
    id: 'wendelstein', ort: 'albrechtsburg', nr: 4, name: 'Großer Wendelstein', teil: 'Mittelbau', geschosse: ['ganz', 'eg'], geschossText: 'Erdgeschoss',
    satzEinfach: 'Die große Wendeltreppe steht am Schlosshof. Sie ist sehr berühmt.',
    satz: 'Die große Wendeltreppe steht am Schlosshof. Fachleute nennen sie den schönsten Treppenturm der deutschen Gotik.', belege: 'A24, A25',
    tipp: 'Sie heißt Burg. Ist sie auch eine?', tippBelege: 'A19', spiel: 'suchbild', dauer: 6,
    aufgabe: 'Seht euch den ganzen Burgberg an. Drei Hinweise führen euch zu drei Dingen im Bild.', aufgabeEinfach: 'Sucht drei Dinge im Bild.',
    aufloesung: 'Sie heißt Burg, ist aber ein Schloss. Daneben steht der Dom, unten fließt die Elbe. Sie gilt als erster Schlossbau in Deutschland.',
    item: { id: 'burg-oder-schloss', name: 'Burg oder Schloss?', feld: 'Raum', text: 'Sie heißt Burg, ist aber ein Schloss.', belege: 'A19–A21' },
    inhalt: {},
    bild: { art: 'karte', geschoss: 'eg' },
  },
  {
    id: 'porzellan', ort: 'albrechtsburg', nr: 5, name: 'Porzellan', teil: 'Große Hofstube', geschosse: ['ganz', '1og'], geschossText: '1. Stock',
    satzEinfach: 'Hier war Europas erste Werkstatt für hartes Porzellan.',
    satz: 'Vor über 300 Jahren begann hier Europas erste Werkstatt für Hartporzellan.', belege: 'A32',
    tipp: 'Das Rezept für Porzellan war geheim.', tippBelege: 'A33', spiel: 'zuordnen', dauer: 6,
    aufgabe: 'Warum kam die Porzellan-Werkstatt gerade hierher? Setzt in jedem Satz das fehlende Wort ein. Die Uhr läuft mit.', aufgabeEinfach: 'Welches Wort fehlt? Setzt es ein.',
    aufloesung: 'Das Rezept war geheim, und den Burgberg konnte man gut bewachen. Und die großen Säle boten Platz.',
    item: { id: 'porzellan', name: 'Porzellan', feld: 'Innovation', text: 'In den großen Sälen machte man Porzellan.', belege: 'A31–A33' },
    inhalt: {},
    bild: { art: 'karte', geschoss: '1og' },
  },
  {
    id: 'coselturm', ort: 'stolpen', nr: 2, name: 'Coselturm', teil: 'Burg Stolpen', geschosse: [], geschossText: '',
    satzEinfach: 'Eine Gräfin war hier fast 49 Jahre gefangen.',
    satz: 'Die Gräfin Cosel war auf dieser Burg fast 49 Jahre lang gefangen. Der Turm erinnert an sie.', belege: 'S14, S15',
    tipp: '', spiel: 'suchbild', dauer: 6,
    aufgabe: 'Seht euch den Burghof an. Drei Hinweise führen euch zu drei Dingen im Bild.', aufgabeEinfach: 'Sucht drei Dinge im Bild.',
    aufloesung: 'Ab Weihnachten 1716 war die Gräfin Cosel hier gefangen, bis sie 1765 starb. Der Coselturm erinnert an ihr Schicksal.',
    item: { id: 'coselturm', name: 'Coselturm', feld: 'Macht', text: 'Die Gräfin Cosel war auf dieser Burg fast 49 Jahre gefangen.', belege: 'S13–S15' },
    inhalt: {},
    bild: { art: 'nahkarte', emblem: 'stolpen' },
  },
  {
    id: 'bischofsburg', ort: 'stolpen', nr: 3, name: 'Bischofsburg', teil: 'Burg Stolpen', geschosse: [], geschossText: '',
    satzEinfach: 'Die Burg gehörte Bischöfen aus Meißen.',
    satz: 'Vor über 800 Jahren bekamen die Bischöfe von Meißen diese Burg.', belege: 'S02',
    tipp: '', spiel: 'dilemma', dauer: 6,
    aufgabe: 'Was soll auf dem Schild der Burg stehen: Burg der Bischöfe oder Gefängnis der Gräfin Cosel? Lest beide Geschichten. Dann entscheidet ihr gemeinsam.', aufgabeEinfach: 'Was kommt aufs Schild? Entscheidet zusammen.',
    aufloesung: 'Beides ist hier geschehen. Vor über 800 Jahren bekamen die Bischöfe von Meißen diese Burg. Die Gräfin Cosel war hier fast 49 Jahre lang gefangen.',
    item: { id: 'bischofsburg', name: 'Bischofsburg', feld: 'Glaube', text: 'Vor über 800 Jahren bekamen die Bischöfe von Meißen diese Burg.', belege: 'S02' },
    inhalt: {},
    bild: { art: 'nahkarte', emblem: 'stolpen' },
  },
  {
    id: 'wasserpalais', ort: 'pillnitz', nr: 2, name: 'Wasserpalais', teil: 'Schloss Pillnitz', geschosse: [], geschossText: '',
    satzEinfach: 'Die Dächer sind geschwungen.',
    satz: 'Die Dächer sind geschwungen wie in fernen Ländern.', belege: 'P02–P07',
    tipp: '', spiel: 'zuordnen', dauer: 6,
    aufgabe: 'Woher kommt die Form der Dächer? Setzt in jedem Satz das fehlende Wort ein. Die Uhr läuft mit.', aufgabeEinfach: 'Welches Wort fehlt? Setzt es ein.',
    aufloesung: 'Das Schloss sollte aussehen wie aus fernen Ländern. Berühmt sind die geschwungenen Dächer.',
    item: { id: 'geschwungenes-dach', name: 'Geschwungenes Dach', feld: 'Begegnung', text: 'Die Dächer sind geschwungen wie in fernen Ländern.', belege: 'P02–P07' },
    inhalt: {},
    bild: { art: 'nahkarte', emblem: 'pillnitz' },
  },
  {
    id: 'spielplatz', ort: 'pillnitz', nr: 3, name: 'Platz im Schlosspark', teil: 'Schlosspark Pillnitz', geschosse: [], geschossText: '',
    satzEinfach: 'Hier gab es sehr große Schaukeln. Für wen?',
    satz: 'Auf diesem Platz im Park gab es Riesenschaukeln. Für wen wohl?', belege: 'P08, P09',
    tipp: '', spiel: 'quellenraetsel', dauer: 6,
    aufgabe: 'Wer durfte hier früher spielen? Seht euch zwei Hinweise an und lest einen Satz aus einer Quelle. Dann sagt ihr, was ihr vermutet.', aufgabeEinfach: 'Wer durfte hier früher spielen? Was vermutet ihr?',
    aufloesung: 'Zum Vergnügen der Fürsten gab es Brettspiele und Schaukeln. Es gab Spielflächen, Spielhäuser und Riesenschaukeln.',
    item: { id: 'riesenschaukel', name: 'Riesenschaukel', feld: 'Kultur', text: 'Es gab sogar Riesenschaukeln.', belege: 'P08, P09' },
    inhalt: {},
    bild: { art: 'nahkarte', emblem: 'pillnitz' },
  },
];

const SPIELNAMEN = {
  ...Object.fromEntries(Object.entries(DILEMMA_WEITERE).map(([id, d]) => [id, d.name])),
  ...Object.fromEntries(Object.entries(SUCHBILD).map(([id, d]) => [id, d.name])),
  ...Object.fromEntries(Object.entries(ZUORDNEN).map(([id, d]) => [id, d.name])),
  schlosshof: PUZZLE.name, wappensaal: DILEMMA.name, grubenschacht: SCHAETZFRAGE.grubenschacht && SCHAETZFRAGE.grubenschacht.name,
  burgbrunnen: (SCHAETZFRAGE.burgbrunnen && SCHAETZFRAGE.burgbrunnen.name) || 'Schätzfrage am Burgbrunnen', kamelie: 'Schätzfrage an der Kamelie',
};
for (const st of STATIONEN) if (st.spiel) st.titel = SPIELNAMEN[st.id] || `${SPIELARTEN[st.spiel]}: ${st.name}`;

/** Spielbare Stationen (mit Spielmodul unter app/spiele/) */
export const SPIELBAR = STATIONEN.filter((s) => s.spiel);
/** Dauer je Ort: Summe der Stationen */
for (const o of ORTE) o.dauer = STATIONEN.filter((s) => s.ort === o.id).reduce((n, s) => n + s.dauer, 0);

/** Ablauf „Ausflug“ der Lehrkraft (verwaltung ZEITBUDGETS liest Name und Minuten von hier): eine Wahrheit für Lehrkraft und Burg */
export const ABLAUF_AUSFLUG = { id: 'ausflug', name: 'Ausflug', minuten: 120 };

/**
 * Beispielstand einer Schulklasse: eine Wahrheit für Karte, Burg, Stationen, Sammlung, Bildbeitrag (spielwelt/spielstand.js,
 * bildbeitrag BEISPIEL_GESAMMELT). Stolpen im Oktober und Pillnitz im November ganz gespielt, heute die Albrechtsburg: 4 von 5,
 * offen ist der Grubenschacht. Ankunft am Schild 9:00, letztes Spiel 10:08, jetzt 10:10: 70 von 120 Minuten des Ablaufs vorbei.
 */
export const BEISPIEL_GESPIELT = [
  ['burgbrunnen', '2026-10-08T10:40:00'], ['coselturm', '2026-10-08T11:15:00'], ['bischofsburg', '2026-10-08T11:40:00'],
  ['wasserpalais', '2026-11-12T09:55:00'], ['kamelie', '2026-11-12T10:30:00'], ['spielplatz', '2026-11-12T11:05:00'],
  ['schlosshof', '2026-12-16T09:20:00'], ['wappensaal', '2026-12-16T09:40:00'], ['wendelstein', '2026-12-16T09:55:00'],
  ['porzellan', '2026-12-16T10:08:00'],
];
/* Finale Quest = Albrechtsburg Meißen. Ein Bildbeitrag entsteht erst, wenn alle ihre
   Stationen gespielt sind; Sperre in
   app/spielwelt/finale.js, Daten von seiten.mjs dort eingetragen. */
export const FINALE_ORT = 'albrechtsburg';
export const BEISPIEL_ZEIT = { ablauf: ABLAUF_AUSFLUG.name, minuten: ABLAUF_AUSFLUG.minuten, vorbei: 70 };

export const START = {
  blase: 'Psst! Vor über 500 Jahren wollte eine Herzogin Eichhörnchen essen. Ich bin Hasel. Kommt mit!', blaseBelege: 'A18',
  blaseKurz: 'Psst! Eine Herzogin wollte Eichhörnchen essen. Ich bin Hasel!',
  unter: 'Findet heraus, was sächsisch ist. Spielt vor Ort oder in der Schule.',
  schritte: [
    { icon: 'karte', titel: 'Ort wählen', text: 'Tippt auf der Karte einen Ort an.' },
    { icon: 'spiel', titel: 'Minispiel lösen', text: 'An jeder Station wartet ein Minispiel.' },
    { icon: 'beutel', titel: 'Sammeln', text: 'Für jedes Minispiel bekommt ihr ein Fundstück.' },
  ],
};

export const VERMERK_GEO = '3D-Modell: Geodaten Sachsen · © GeoSN, dl-de/by-2-0';
