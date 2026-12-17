// klasseSachsen · Inhalte der Spielwelt (Start, Quest-Karte, Stationen). Jede Sachaussage aus
// Arbeitsordner (nicht im Repo) Prototyp/docs/INHALTE-FAKTEN-2026-12-16.md (Kürzel in „belege“); nichts aus dem Kopf.
// Pinlage der Burg: karte-punkte.json (Blender-Kamera, Anteile der Bildbreite und -höhe, beide Themen gleich).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
export const PUNKTE = JSON.parse(readFileSync(join(HIER, 'karte-punkte.json'), 'utf8'))['karte-tablet'];
/* Überblick: Pins im Raum statt auf dem Dach: der Schacht an der Fassade des Südflügels auf Höhe
   des 3. Stocks (dort ist der Abort), der Wappensaal auf Höhe des 2. Stocks; Lage aus derselben Projektion des Modells */
PUNKTE.ganz = { ...PUNKTE.ganz, grubenschacht: PUNKTE['3og'].grubenschacht, wappensaal: PUNKTE['2og'].wappensaal };
/* Porzellan: im Modell die Große Hofstube im 1. Stock des Ostflügels (Prototyp/docs/3d/skripte/render.py: hofstube „1. OG“), einer
   der großen Säle, in denen die Manufaktur arbeitete (A33); im Überblick über dem Ostflügel, weil der Pin auf Höhe des 1. Stocks den
   Wappensaal verdeckt */
for (const g of Object.keys(PUNKTE)) PUNKTE[g].porzellan = PUNKTE[g].hofstube;
/* Spielnamen nur aus den Inhalten der Minispiele (app/spiele/inhalte.js, Feld name): ein Name je Spiel überall */
import { DILEMMA, PUZZLE, SCHAETZFRAGE } from '../../app/spiele/inhalte.js';
export const SACHSEN = JSON.parse(readFileSync(join(HIER, 'sachsen-karte.json'), 'utf8'));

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
    satz: 'Hier begann Sachsen. Drei Herren mussten sich den engen Felsen teilen.', belege: 'A01, A03', seite: 'links',
    ebene: 'albrechtsburg.html',
  },
  {
    id: 'stolpen', name: 'Burg Stolpen', kurz: 'Stolpen',
    satz: 'Die Burg steht auf einem alten Vulkan. Ihr Brunnen ist ohne Mauer in den Stein gegraben. Kein solcher Brunnen auf der Welt ist tiefer.', belege: 'S03, S10', seite: 'rechts',
    station: 'burgbrunnen',
  },
  {
    id: 'pillnitz', name: 'Schloss und Park Pillnitz', kurz: 'Pillnitz',
    satz: 'Dieses Schloss sollte aussehen wie aus fernen Ländern. Im Park steht eine Kamelie in einem Haus, das fahren kann.', belege: 'P02, P16', seite: 'unten',
    station: 'kamelie',
  },
];

/** Minispiel-Arten: Name der Moduldatei unter app/spiele/<modul>.js (Schnittstelle start(el, daten), Ereignis „minispiel-fertig“) */
export const SPIELARTEN = {
  schaetzfrage: 'Schätzfrage', puzzle: 'Puzzle', dilemma: 'Gemeinsam entscheiden',
};

/**
 * Stationen. geschosse: auf welchen Ebenen des Geschossreiters der Pin steht (ganz = Überblick).
 * Die Große Hofstube aus dem Blender-Modell bleibt weg: Lage und Inhalt sind in INHALTE-FAKTEN nicht belegt.
 * Je Ort höchstens 5 Minispiele (LV 09.12. Z. 671): Albrechtsburg mit 5 Stationen. Die Station Wandbilder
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
    aufgabe: 'Drei Herren wohnten auf diesem Felsen. Legt die drei Teile auf den Burgberg. Einigt euch: Wer wohnt wo?',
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
    item: { id: 'eimer', name: 'Eimer', feld: 'Innovation', text: 'Von jedem Sitz fiel alles bis ganz nach unten. So baute man vor über 500 Jahren.', belege: 'A44, A08' },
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
    satzEinfach: 'Der Brunnen ist direkt in den Stein gegraben. Kein Brunnen dieser Art ist tiefer.',
    satz: 'Der Brunnen ist ohne Mauer in den Stein gegraben. Kein solcher Brunnen auf der Welt ist tiefer.', belege: 'S10',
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
    item: { id: 'kamelienhaus', name: 'Fahrbares Kamelienhaus', feld: 'Innovation', text: 'Das Haus wiegt 54 Tonnen. Das ist so schwer wie etwa 9 Elefanten. Im Mai fährt es auf Schienen weg.', belege: 'P16' },
    inhalt: { ort: 'Schloss und Park Pillnitz', name: 'Schätzfrage an der Kamelie', titel: 'Kamelie', frage: 'Wie hoch ist die Kamelie?', min: 0, max: 15, start: 0, loesung: 8.94, einheit: 'Meter', szene: 'kamelie',
      anleitung: ['Die Kamelie ist ein Strauch mit roten Blüten.', 'Zieht die Blüte so hoch, wie ihr schätzt.', 'Oder tippt auf eine Zahl am Rand.'],
      quelle: 'Kamelie und Haus im Maßstab · Haus 13,20 m hoch',
      tipp: ['Sie ist höher als ein Haus mit 2 Stockwerken.'],
      rueck: { genau: 'Genau getroffen!', ganzKnapp: 'Ganz knapp!', nah: 'Nah dran!', richtung: 'Gute Richtung!', weitTiefer: 'Ganz schön hoch, oder?',
        weitFlacher: 'Gar nicht so hoch, oder?', tiefer: 'Sie ist noch {abstand} Meter höher.', flacher: 'Ihr wart {abstand} Meter zu hoch.',
        einigFrage: 'Seid ihr euch einig?', einigSatz: 'Eure Schätzung: {wert} Meter.' },
      aufloesung: ['Fast 9 Meter! Das ist etwa so hoch wie ein Haus mit 3 Stockwerken.', 'Sie blüht von Mitte Februar bis Mitte April.'],
      item: { id: 'kamelienhaus', name: 'Fahrbares Kamelienhaus', feld: 'Innovation', bild: 'kamelienhaus', ort: 'Schloss und Park Pillnitz', saetze: ['Das Haus wiegt 54 Tonnen. Das ist so schwer wie etwa 9 Elefanten.', 'Im Mai fährt es auf Schienen weg.'] },
      einfach: {
        anleitung: ['Die Kamelie ist ein Strauch.', 'Sie hat rote Blüten.', 'Zieht die Blüte nach oben.', 'Oder tippt auf eine Zahl.'],
        tipp: ['Sie ist höher als ein Haus mit 2 Stockwerken.'],
        aufloesung: ['Die Kamelie ist fast 9 Meter hoch.', 'Sie blüht von Februar bis April.'],
        item: { saetze: ['Das Haus ist so schwer wie 9 Elefanten.', 'Im Mai fährt es weg.'] },
      } },
    bild: { art: 'nahkarte', emblem: 'pillnitz' },
  },
  /* Weitere Stationen je Ort: im Spiel live wie die übrigen; ihr Minispiel (format) läuft im Produkt, in diesem Stand hat die
     Beispielgruppe sie schon gespielt (BEISPIEL_GESPIELT). spiel: null = kein Spielmodul unter app/spiele/. Texte für die
     Redaktion (aufgabe, aufgabeEinfach, aufloesung) aus INHALTE-FAKTEN wie bei den Minispielen. */
  {
    id: 'wendelstein', ort: 'albrechtsburg', nr: 4, name: 'Großer Wendelstein', teil: 'Mittelbau', geschosse: ['ganz', 'eg'], geschossText: 'Erdgeschoss',
    satzEinfach: 'Die große Wendeltreppe steht am Schlosshof. Sie ist sehr berühmt.',
    satz: 'Die große Wendeltreppe steht am Schlosshof. Fachleute nennen sie den schönsten Treppenturm der deutschen Gotik.', belege: 'A24, A25',
    tipp: '', spiel: null, format: 'Suchbild', titel: 'Burg oder Schloss?', dauer: 6,
    aufgabe: 'Burg oder Schloss? Sucht am Treppenturm drei Hinweise: große Fenster, Schmuck am Stein, Platz für den Hof. Was spricht wofür?', aufgabeEinfach: 'Burg oder Schloss? Sucht drei Hinweise am Turm.',
    aufloesung: 'Sie heißt Burg, ist aber ein Schloss: gebaut für Fürsten und ihren Hof. Sie gilt als erster Schlossbau in Deutschland.',
    item: { id: 'burg-oder-schloss', name: 'Burg oder Schloss?', feld: 'Raum', text: 'Sie heißt Burg, ist aber ein Schloss.', belege: 'A19–A21' },
  },
  {
    id: 'porzellan', ort: 'albrechtsburg', nr: 5, name: 'Porzellan', teil: 'Große Hofstube', geschosse: ['ganz', '1og'], geschossText: '1. Stock',
    satzEinfach: 'Hier war die erste Porzellan-Werkstatt in Europa.',
    satz: 'Vor über 300 Jahren begann hier die erste Porzellan-Werkstatt Europas.', belege: 'A32',
    tipp: '', spiel: null, format: 'Zuordnen', titel: 'Warum gerade hier?', dauer: 8,
    aufgabe: 'Warum machte man das Porzellan auf dem Burgberg? Ordnet die drei Gründe zu.', aufgabeEinfach: 'Warum gerade hier? Ordnet die Gründe zu.',
    aufloesung: 'Den Burgberg konnte man gut bewachen, denn das Rezept war geheim. Und die großen Säle boten Platz.',
    item: { id: 'porzellan', name: 'Porzellan', feld: 'Innovation', text: 'In den großen Sälen machte man Porzellan.', belege: 'A31–A33' },
  },
  {
    id: 'coselturm', ort: 'stolpen', nr: 2, name: 'Coselturm', teil: 'Burg Stolpen', geschosse: [], geschossText: '',
    satzEinfach: 'Eine Gräfin war hier fast 50 Jahre gefangen.',
    satz: 'Die Gräfin Cosel war hier 49 Jahre lang gefangen. Der Turm erinnert an sie.', belege: 'S14, S15',
    tipp: '', spiel: null, format: 'Puzzle', titel: 'Der Coselturm', dauer: 7,
    aufgabe: 'Setzt den Coselturm aus seinen Teilen zusammen.', aufgabeEinfach: 'Baut den Turm.',
    aufloesung: 'Ab Weihnachten 1716 war die Gräfin Cosel hier gefangen, bis sie 1765 starb. Der Coselturm erinnert an ihr Schicksal.',
    item: { id: 'coselturm', name: 'Coselturm', feld: 'Macht', text: 'Die Gräfin Cosel war hier 49 Jahre lang gefangen.', belege: 'S13–S15' },
  },
  {
    id: 'bischofsburg', ort: 'stolpen', nr: 3, name: 'Bischofsburg', teil: 'Burg Stolpen', geschosse: [], geschossText: '',
    satzEinfach: 'Bischöfe aus Meißen bauten hier eine Burg.',
    satz: 'Vor über 800 Jahren bauten die Bischöfe von Meißen hier eine Burg.', belege: 'S01',
    tipp: '', spiel: null, format: 'Zeitleiste', titel: 'Wem gehörte die Burg?', dauer: 6,
    aufgabe: 'Wem gehörte die Burg zuerst? Legt die Bilder in die richtige Reihenfolge.', aufgabeEinfach: 'Wem gehörte die Burg? Legt die Bilder hin.',
    aufloesung: 'Um 1200 bauten die Bischöfe von Meißen hier eine Burg. Bis 1559 gehörte sie den Bischöfen.',
    item: { id: 'bischofsburg', name: 'Bischofsburg', feld: 'Glaube', text: 'Vor über 800 Jahren bauten die Bischöfe von Meißen hier eine Burg.', belege: 'S01, S02' },
  },
  {
    id: 'wasserpalais', ort: 'pillnitz', nr: 2, name: 'Wasserpalais', teil: 'Schloss Pillnitz', geschosse: [], geschossText: '',
    satzEinfach: 'Die Dächer sind geschwungen.',
    satz: 'Die Dächer sind geschwungen wie in fernen Ländern.', belege: 'P02–P07',
    tipp: '', spiel: null, format: 'Puzzle', titel: 'Geschwungenes Dach', dauer: 7,
    aufgabe: 'Setzt die Dachteile auf das Wasserpalais.', aufgabeEinfach: 'Setzt das Dach auf das Schloss.',
    aufloesung: 'Berühmt sind die geschwungenen Dächer, gebaut ab 1721.',
    item: { id: 'geschwungenes-dach', name: 'Geschwungenes Dach', feld: 'Begegnung', text: 'Die Dächer sind geschwungen wie in fernen Ländern.', belege: 'P02–P07' },
  },
  {
    id: 'spielplatz', ort: 'pillnitz', nr: 3, name: 'Spielplatz der Fürsten', teil: 'Schlosspark Pillnitz', geschosse: [], geschossText: '',
    satzEinfach: 'Die Fürsten spielten hier gern. Es gab Riesenschaukeln.',
    satz: 'Zum Vergnügen der Fürsten gab es Spiele und Schaukeln. Es gab sogar Riesenschaukeln.', belege: 'P08, P09',
    tipp: '', spiel: null, format: 'Suchbild', titel: 'Spiele der Fürsten', dauer: 6,
    aufgabe: 'Sucht im Bild alle Spiele der Fürsten.', aufgabeEinfach: 'Sucht die Spiele im Bild.',
    aufloesung: 'Zum Vergnügen der Fürsten gab es Brettspiele und Schaukeln. Es gab Spielflächen, Spielhäuser und Riesenschaukeln.',
    item: { id: 'riesenschaukel', name: 'Riesenschaukel', feld: 'Kultur', text: 'Es gab sogar Riesenschaukeln.', belege: 'P08, P09' },
  },
];

const SPIELNAMEN = {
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
/* Finale Quest = Albrechtsburg Meißen (Grobkonzept 2.1 Z. 51 „Nach der finalen Quest …“). Ein Bildbeitrag entsteht erst, wenn alle ihre
   Stationen gespielt sind (LV 09.12. Z. 711: „Ein Bildbeitrag kann nur nach Abschluss der finalen Quest erstellt werden“); Sperre in
   app/spielwelt/finale.js, Daten von seiten.mjs dort eingetragen. */
export const FINALE_ORT = 'albrechtsburg';
export const BEISPIEL_ZEIT = { ablauf: ABLAUF_AUSFLUG.name, minuten: ABLAUF_AUSFLUG.minuten, vorbei: 70 };

export const START = {
  blase: 'Psst! Vor über 500 Jahren wollte eine Herzogin Eichhörnchen essen. Ich bin Ruprecht. Kommt mit!', blaseBelege: 'A18',
  blaseKurz: 'Psst! Eine Herzogin wollte Eichhörnchen essen. Ich bin Ruprecht!',
  unter: 'Findet heraus, was sächsisch ist. Spielt vor Ort oder in der Schule.',
  schritte: [
    { icon: 'karte', titel: 'Ort wählen', text: 'Tippt auf der Karte einen Ort an.' },
    { icon: 'spiel', titel: 'Minispiel lösen', text: 'An jeder Station wartet ein Minispiel.' },
    { icon: 'beutel', titel: 'Sammeln', text: 'Für jedes Minispiel bekommt ihr ein Fundstück.' },
  ],
};

export const VERMERK_GEO = '3D-Modell: Geodaten Sachsen · © GeoSN, dl-de/by-2-0';
