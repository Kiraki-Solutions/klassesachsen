// klasseSachsen · Teil D (Bildbeitrag, Sammlung, Einstellungen): Daten.
// Jeder Satz stammt aus einer Faktensammlung mit Quellen (ID in „beleg“; nicht im Repo). Einfache Sprache kürzt nur, fügt nichts hinzu.

// Spielnamen nur aus app/spiele/inhalte.js (ein Name je Spiel überall)
import { DILEMMA, PUZZLE, SCHAETZFRAGE } from '../../app/spiele/inhalte.js';

const s = (normal, einfach) => ({ normal, einfach });

// Leitfrage der Ausstellung (Items zeigen je nach Ort „eine eigene, oft gegensätzliche Facette“).
// Je Ort eine Antwort, auf die alle seine Fundstücke einzahlen: teilen, festhalten, neugierig sein.
// Unser Vorschlag; den Wortlaut legt die SBG fest (Pflegefelder in redaktion-ort-*.html).
export const LEITFRAGE = 'Was ist sächsisch?';
export const ORTE = {
  albrechtsburg: { name: 'Albrechtsburg Meißen', kurz: 'Albrechtsburg', beispiel: false,
    antwort: 'Macht teilen, Neues wagen', zeigt: ['felsen-drei-herren', 'geteilte-karte', ['porzellan', 'europa']], beleg: 'A03–A06, A11, A20, A32',
    warum: s('Drei Herren teilten sich den Felsen, Ernst und Albrecht ihr Land. Später begann hier Europas erste Werkstatt für Hartporzellan.',
             'Drei Herren teilten sich den Felsen. Später war hier Europas erste Werkstatt für hartes Porzellan.') },
  stolpen: { name: 'Burg Stolpen', kurz: 'Stolpen', beispiel: true,
    antwort: 'Macht festhalten', zeigt: ['basaltsaeule', 'bischofsburg', 'coselturm'], beleg: 'S01, S03, S13, S14',
    warum: s('Bischöfe hatten ihre Burg auf einem alten Vulkan. Später war die Gräfin Cosel hier fast 49 Jahre lang gefangen.',
             'Bischöfe hatten eine Burg auf einem Vulkan. Später war hier eine Gräfin gefangen.') },
  pillnitz: { name: 'Schloss und Park Pillnitz', kurz: 'Pillnitz', beispiel: true,
    antwort: 'Neugierig auf die Welt', zeigt: ['geschwungenes-dach', 'riesenschaukel', 'kamelienhaus'], beleg: 'P01, P06, P09, P14',
    warum: s('August der Starke wollte ein Stück ferner Länder an die Elbe holen. Geschwungene Dächer und eine alte Kamelie gibt es bis heute, früher auch Riesenschaukeln.',
             'August der Starke wollte etwas aus fernen Ländern. Früher gab es hier sogar Riesenschaukeln.') },
};

// Sechs Bildfelder und die Mitte für Platz zwei (Minderheitenfeld, Wort für Kinder: „Mitte“).
export const FELDER = [
  { id: 'macht', name: 'Macht', frage: 'Wer bestimmt?' },
  { id: 'raum', name: 'Raum', frage: 'Wie baute man?' },
  { id: 'begegnung', name: 'Begegnung', frage: 'Wer kam hier zusammen?' },
  { id: 'glaube', name: 'Glaube', frage: 'Woran glaubten die Menschen?' },
  { id: 'kultur', name: 'Kultur', frage: 'Was machte Freude?' },
  { id: 'innovation', name: 'Innovation', frage: 'Was war neu?' },
];
export const MINDERHEIT = { id: 'minderheit', name: 'Mitte',
  satz: 'Auch Platz zwei gehört ins Bild.' };

import { BEISPIEL_GESPIELT, STATIONEN } from '../spielwelt/daten.mjs';

export const ITEMS = [
  { id: 'burg-oder-schloss', album: 'burg-oder-schloss-schloss', name: 'Burg oder Schloss?', ort: 'albrechtsburg', feld: 'raum', herkunft: 'Start im Schlosshof',
    beleg: 'A19–A21', frage: 'Burg oder Schloss?',
    satz: s('Sie heißt Burg, ist aber ein Schloss. Welche Seite kommt in euer Bild?',
            'Sie heißt Burg. Sie ist aber ein Schloss. Wählt eine Seite.'),
    wende: [
      { id: 'burg', name: 'Burg', bild: 'burg-oder-schloss',
        satz: s('Den Namen Albrechtsburg bekam sie erst vor 350 Jahren. Er erinnert an Herzog Albrecht.',
                'Erst später bekam sie den Namen Albrechtsburg. Er erinnert an Herzog Albrecht.') },
      { id: 'schloss', name: 'Schloss', bild: 'burg-oder-schloss-schloss',
        satz: s('Sie wurde für Fürsten und ihren Hof gebaut. Sie gilt als erster Schlossbau in Deutschland.',
                'Sie wurde für Fürsten gebaut. Man sagt: Es ist das erste Schloss in Deutschland.') },
    ] },
  { id: 'geteilte-karte', name: 'Die geteilte Karte', ort: 'albrechtsburg', feld: 'macht', herkunft: DILEMMA.name,
    beleg: 'A11–A13', bild: 'geteilte-karte',
    satz: s('Vor über 500 Jahren teilten Ernst und Albrecht ihr Land. Meißen kam zu Albrecht.',
            'Ernst und Albrecht teilten ihr Land. Meißen bekam Albrecht.') },
  { id: 'felsen-drei-herren', name: 'Felsen der drei Herren', ort: 'albrechtsburg', feld: 'macht', herkunft: PUZZLE.name,
    beleg: 'A03–A06', bild: 'felsen-drei-herren',
    satz: s('Drei Herren mussten sich den engen Felsen und die Macht teilen: der Markgraf, der Burggraf und der Bischof.',
            'Drei Herren teilten sich den Felsen und die Macht.') },
  { id: 'eimer', name: 'Eimer', ort: 'albrechtsburg', feld: 'innovation', herkunft: SCHAETZFRAGE.grubenschacht.name,
    beleg: 'A43, A44', bild: 'eimer',
    // Bewerter 3 Nr. 14 (20.12.2026): der erste Satz sagt, warum es ein Eimer ist (Station Grubenschacht: Eimer so weit ziehen, wie ihr schätzt)
    satz: s('Mit dem Eimer habt ihr geschätzt, wie tief der Schacht ist. Er ist 32 Meter tief und war die Grube für acht Toiletten.',
            'Mit dem Eimer habt ihr die Tiefe geschätzt. Der Schacht ist 32 Meter tief. Unten war die Grube für 8 Toiletten.') },
  { id: 'porzellan', album: 'porzellan-europa', name: 'Porzellan', ort: 'albrechtsburg', feld: 'innovation', herkunft: 'Station Porzellan',
    beleg: 'A31–A33', frage: 'Geheimnis oder Erste in Europa?',
    satz: s('In den großen Sälen machte man Porzellan. Welche Seite kommt in euer Bild?',
            'Hier machte man Porzellan. Wählt eine Seite.'),
    wende: [
      { id: 'geheimnis', name: 'Geheimnis', bild: 'porzellan',
        satz: s('Das Rezept für Porzellan war geheim. Den Burgberg konnte man gut bewachen.',
                'Das Rezept war geheim. Der Burgberg war gut zu bewachen.') },
      { id: 'europa', name: 'Erste in Europa', bild: 'porzellan-europa',
        satz: s('Vor über 300 Jahren begann hier Europas erste Werkstatt für Hartporzellan.',
                'Hier war Europas erste Werkstatt für hartes Porzellan.') },
    ] },
  { id: 'basaltsaeule', name: 'Basaltsäule', ort: 'stolpen', feld: 'raum', herkunft: 'Puzzle „Basaltsäulen“',
    beleg: 'S03–S08', bild: 'basaltsaeule',
    satz: s('Die Burg steht auf einem alten Vulkan. Der Stein bildet Säulen. Die meisten haben fünf oder sechs Ecken.',
            'Die Burg steht auf einem Vulkan. Die meisten Steine haben 5 oder 6 Ecken.') },
  { id: 'coselturm', name: 'Coselturm', ort: 'stolpen', feld: 'macht', herkunft: 'Station Coselturm',
    beleg: 'S13–S15', bild: 'coselturm',
    satz: s('Die Gräfin Cosel war auf dieser Burg fast 49 Jahre gefangen. Der Turm erinnert an sie.',
            'Eine Gräfin war hier fast 49 Jahre gefangen. Der Turm erinnert an sie.') },
  { id: 'bischofsburg', name: 'Bischofsburg', ort: 'stolpen', feld: 'glaube', herkunft: 'Station Bischofsburg',
    beleg: 'S01, S02', bild: 'bischofsburg',
    satz: s('Vor über 800 Jahren bekamen die Bischöfe von Meißen diese Burg.',
            'Die Burg gehörte Bischöfen aus Meißen.') },
  { id: 'geschwungenes-dach', name: 'Geschwungenes Dach', ort: 'pillnitz', feld: 'begegnung', herkunft: 'Puzzle „Geschwungenes Dach“',
    beleg: 'P02–P07', frage: 'Fremd oder sächsisch?',
    satz: s('Die Dächer sind geschwungen wie in fernen Ländern. Welche Seite kommt in euer Bild?',
            'Die Dächer sind geschwungen. Wählt eine Seite.'),
    wende: [
      { id: 'fremd', name: 'Fremd', bild: 'geschwungenes-dach',
        satz: s('August der Starke wollte ein Schloss wie aus fernen Ländern.',
                'August der Starke wollte ein fremdes Schloss.') },
      { id: 'saechsisch', name: 'Sächsisch', bild: 'geschwungenes-dach-saechsisch',
        satz: s('Das Schloss steht an der Elbe. Die Gondeln der Fürsten legten direkt am Schloss an.',
                'Das Schloss steht an der Elbe. Boote hielten direkt am Schloss.') },
    ] },
  { id: 'riesenschaukel', name: 'Riesenschaukel', ort: 'pillnitz', feld: 'kultur', herkunft: 'Station Platz im Schlosspark',
    beleg: 'P08, P09', bild: 'riesenschaukel',
    satz: s('Zum Vergnügen der Fürsten gab es Spiele und Schaukeln. Es gab sogar Riesenschaukeln.',
            'Die Fürsten spielten hier gern. Es gab Riesenschaukeln.') },
  { id: 'kamelienhaus', name: 'Fahrbares Kamelienhaus', ort: 'pillnitz', feld: 'innovation', herkunft: 'Dilemma „Feuer im Winter“',
    beleg: 'P16, P17', frage: 'Feuer oder Eis?',
    satz: s('Im Winter steht ein Haus über der Kamelie. Im Mai fährt es auf Schienen weg.',
            'Im Winter steht ein Haus über der Pflanze. Es fährt auf Schienen.'),
    wende: [
      { id: 'feuer', name: 'Feuer', bild: 'kamelienhaus',
        satz: s('Vor über 100 Jahren brannte das alte Holzhaus.', 'Das alte Holzhaus brannte.') },
      { id: 'eis', name: 'Eis', bild: 'kamelienhaus-eis',
        satz: s('Es war so kalt, dass das Löschwasser gefror.', 'Es war sehr kalt. Das Wasser zum Löschen wurde zu Eis.') },
    ] },
];/* Herkunft eines Fundstücks: die Station der Spielwelt, die es vergibt (Sammlung, Karte und Stationen gleich) */
for (const it of ITEMS) { const st = STATIONEN.find((x) => x.item.id === it.id); if (st) it.herkunft = `Station ${st.name}`; }
/* Nur Fundstücke, die eine Station vergibt (Albrechtsburg 5 Stationen, Station Wandbilder gestrichen) */
for (let i = ITEMS.length - 1; i >= 0; i -= 1) if (!STATIONEN.some((x) => x.item.id === ITEMS[i].id)) ITEMS.splice(i, 1);


// Beispielstand einer Gruppe: eine Quelle mit Karte, Burg und Stationen (spielwelt/daten.mjs BEISPIEL_GESPIELT, je Station ein Fundstück).
export const BEISPIEL_GESAMMELT = BEISPIEL_GESPIELT.map(([station, zeit]) => [STATIONEN.find((x) => x.id === station).item.id, zeit]);

// Beispiel-Bauplan der Collage: vier Felder entschieden, „Raum“ ist als Nächstes dran, dort hat noch niemand die Hand gehoben (Kindersicht 22.12.2026).
// Macht: drei Fundstücke stehen zur Wahl (geteilte Karte, Felsen, Coselturm), fünf Hände 3 : 2 : 0; der Felsen verliert knapp und
// kommt in die Mitte (im fertigen Bild gleichauf mit der Basaltsäule 2 : 3 in Raum, Macht ist das erste Feld). Glaube: nur die Bischofsburg.
export const BEISPIEL_BAUPLAN = {
  v: 1, regel: 'item-collage-1', vorlage: 'wappen', anordnung: 'klassisch', groesse: 100, stimmung: 'sandstein',
  felder: {
    macht: { id: 'geteilte-karte', seite: null, stimmen: 3,
      gegen: [{ id: 'felsen-drei-herren', seite: null, stimmen: 2 }, { id: 'coselturm', seite: null, stimmen: 0 }] },
    begegnung: { id: 'geschwungenes-dach', seite: 'fremd', stimmen: 5, gegen: [] },
    glaube: { id: 'bischofsburg', seite: null, stimmen: 5, gegen: [] },
    kultur: { id: 'riesenschaukel', seite: null, stimmen: 5, gegen: [] },
  },
  stimmen: {},
  seiten: { 'burg-oder-schloss': 'schloss', porzellan: 'europa', kamelienhaus: 'eis', 'geschwungenes-dach': 'fremd' },
  aktiv: 'raum',
};

// Fertiges Bild derselben Beispielgruppe (Freigabe ohne eigenes Bild, Galerie, Aufnahmen).
export const BEISPIEL_FERTIG = {
  ...BEISPIEL_BAUPLAN,
  felder: {
    ...BEISPIEL_BAUPLAN.felder,
    raum: { id: 'burg-oder-schloss', seite: 'schloss', stimmen: 3, gegen: [{ id: 'basaltsaeule', seite: null, stimmen: 2 }] },
    innovation: { id: 'porzellan', seite: 'europa', stimmen: 4, gegen: [{ id: 'kamelienhaus', seite: 'eis', stimmen: 1 }] },
  },
  stimmen: { raum: { 'burg-oder-schloss': 3, basaltsaeule: 2 }, innovation: { porzellan: 4, kamelienhaus: 1 } },
  aktiv: 'gestalten',
};

// Fertige Beiträge anderer Gruppen für die Galeriewand (nur Bauplan, kein Name, kein Gruppenbezug).
export const GALERIE = [
  { vorlage: 'teller', anordnung: 'klassisch', stimmung: 'porzellan', groesse: 100, wann: 'gestern',
    felder: { macht: 'coselturm', raum: 'basaltsaeule', begegnung: ['geschwungenes-dach', 'saechsisch'], glaube: 'bischofsburg',
      kultur: 'riesenschaukel', innovation: ['porzellan', 'geheimnis'] }, minderheit: ['kamelienhaus', 'feuer'] },
  { vorlage: 'burgfenster', anordnung: 'gespiegelt', stimmung: 'abendrot', groesse: 105, wann: 'gestern',
    felder: { macht: 'felsen-drei-herren', raum: ['burg-oder-schloss', 'burg'], begegnung: ['geschwungenes-dach', 'fremd'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: 'eimer' }, minderheit: 'geteilte-karte' },
  { vorlage: 'wappen', anordnung: 'gedreht', stimmung: 'elbe', groesse: 95, wann: 'vor 2 Tagen',
    felder: { macht: 'coselturm', raum: ['burg-oder-schloss', 'schloss'], begegnung: ['geschwungenes-dach', 'saechsisch'],
      glaube: 'bischofsburg', kultur: 'riesenschaukel', innovation: ['kamelienhaus', 'eis'] }, minderheit: 'eimer' },
  { vorlage: 'teller', anordnung: 'gedreht', stimmung: 'sandstein', groesse: 110, wann: 'vor 2 Tagen',
    felder: { macht: 'geteilte-karte', raum: 'basaltsaeule', begegnung: ['geschwungenes-dach', 'fremd'], glaube: 'bischofsburg',
      kultur: 'riesenschaukel', innovation: ['porzellan', 'europa'] }, minderheit: ['burg-oder-schloss', 'burg'] },
];

export const VORLAGEN = [
  { id: 'wappen', name: 'Wappen', satz: 'Sechs Felder, in der Mitte ein kleines Schild.' },
  { id: 'burgfenster', name: 'Burgfenster', satz: 'Sechs Scheiben, oben eine Rosette.' },
  { id: 'teller', name: 'Teller', satz: 'Sechs Medaillons, in der Mitte der Spiegel.' },
];
export const ANORDNUNGEN = [
  { id: 'klassisch', name: 'Wie gewählt' }, { id: 'gespiegelt', name: 'Gespiegelt' }, { id: 'gedreht', name: 'Gedreht' },
];
export const STIMMUNGEN = [
  { id: 'sandstein', name: 'Sandstein' }, { id: 'elbe', name: 'Elbe' },
  { id: 'abendrot', name: 'Abendrot' }, { id: 'porzellan', name: 'Porzellan' },
];

// Vorlese-Texte, die nicht an einem Item hängen (Einstellungen, Probe).
export const VORLESE_PROBE = s(
  'Vor über 30 Jahren gründete man hier Sachsen neu. Jetzt bestimmt ihr, was in euer Bild kommt.',
  'Hier gründete man Sachsen neu. Jetzt wählt ihr, was in euer Bild kommt.');

export const FREIGABE_CODE_HINWEIS = 'Ihren Freigabe-Code finden Sie in der Gruppenliste unter „Für Lehrkräfte“.';

// Bedientexte mit Vorlese-Ton (eine Quelle für Seite und Vorlese-Liste)
export const TEXTE = {
  // Mitte: Platz zwei; bei mehreren Abstimmungen der mit den meisten Händen (minderheit() in app/bildbeitrag/collage-zeichnen.js)
  collageAnleitung: s('Wählt für jedes Feld ein Fundstück. So entsteht euer Bildbeitrag: ein Bild für die Ausstellung.',
    'Wählt für jedes Feld ein Fundstück. So entsteht euer Bild. Es kommt in die Ausstellung.'),
  freigabeGruppe: s('Euer Bild ist fertig. Gebt das Tablet jetzt eurer Lehrkraft. Sie schaut das Bild an und gibt es frei.',
    'Euer Bild ist fertig. Gebt das Tablet eurer Lehrkraft. Sie gibt das Bild frei.'),
};
