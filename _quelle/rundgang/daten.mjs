// klasseSachsen · Rundgang „Alle Bildschirme“: Kapitel und Bildschirme in Nutzungsreihenfolge. Eine Quelle für die Seite (bauen.mjs)
// und für die Aufnahmen (aufnahmen.mjs). Titel nach den echten Seiten, je Bildschirm ein Satz in Alltagssprache.
// schritte (nur für die Aufnahme, nach dem Laden der Seite):
//   ['haupt'] Hauptaktion antippen · ['klick', Auswahl] · ['falls', Auswahl] antippen, wenn sichtbar · ['taste', Auswahl, Taste, Anzahl] · ['zeige', Auswahl] dorthin scrollen · ['mitte', Auswahl] seitlich in die Mitte
//   ['warte', Auswahl] · ['pause', ms]
// finale: letzte Station der Albrechtsburg gilt als gespielt (Bildbeitrag offen) · thema: Erscheinungsbild der Aufnahme
import { STATIONEN } from '../spielwelt/daten.mjs';

const ORTSTON = { albrechtsburg: 'sand', stolpen: 'himmel', pillnitz: 'park' };
const ORTSNAME = { albrechtsburg: 'Albrechtsburg Meißen', stolpen: 'Burg Stolpen', pillnitz: 'Schloss und Park Pillnitz' };
const seiteVon = (id) => (id === 'grubenschacht' ? 'station.html' : `station-${id}.html`);

/* Je Station zwei Bildschirme: Einstieg und laufendes Spiel. [Satz zum Einstieg, Titel im Spiel, Satz zum Spiel, Schritte] */
const SPIEL = {
  schlosshof: ['Drei Herren teilten sich den Felsen. Die Gruppe liest die Hinweise und sieht sich den Plan an.',
    'Schlosshof: Wer wohnte wo?', 'Die Gruppe setzt jeden Herrn auf seinen Teil des Felsens. Was stimmt, wird abgehakt.', [['klick', '.pz-stein[data-teil="burggraf"]'], ['klick', '.pz-ziel[data-zone="burggraf"]']]],
  grubenschacht: ['Wie tief ist der Schacht? Jedes Kind überlegt sich zuerst selbst eine Zahl.',
    'Grubenschacht: Der Eimer fährt hinunter', 'Die Gruppe lässt den Eimer so tief hinab, wie sie schätzt, und gibt die Zahl ab.', [['haupt'], ['taste', '[role="slider"]', 'ArrowDown', 14]]],
  wappensaal: ['Ernst und Albrecht regieren Sachsen zusammen. Die Gruppe berät, ob sie das Land teilen sollen.',
    'Wappensaal: Zwei Seiten hören', 'Vor der Entscheidung lesen die Kinder, was für jede Seite spricht.', [['haupt']]],
  wendelstein: ['Das Bild zeigt den Burgberg von der anderen Elbseite. Drei Dinge sind darin zu finden.',
    'Großer Wendelstein: Das erste Rätsel', 'Die Gruppe liest das Rätsel und tippt auf die passende Stelle im Bild.', [['haupt']]],
  porzellan: ['In diesen Sälen begann die Porzellan-Werkstatt. Die Gruppe merkt sich fünf Dinge.',
    'Porzellan: Das fehlende Wort', 'Jedes Wort gehört in einen Satz. Die Uhr zeigt, wie lange die Gruppe braucht.', [['haupt']]],
  burgbrunnen: ['Die Burg steht auf Basalt. Wie tief reicht der Brunnen hinein?',
    'Burgbrunnen: Gemeinsam schätzen', 'Der Eimer sinkt in den Brunnen. Die Gruppe einigt sich auf eine Tiefe.', [['haupt'], ['taste', '[role="slider"]', 'ArrowDown', 40]]],
  coselturm: ['Im Burghof von Stolpen sprechen drei Dinge in Rätseln.',
    'Coselturm: Was bin ich?', 'Das Rätsel erzählt von der Gräfin Cosel. Die Lösung steckt im Bild.', [['haupt']]],
  bischofsburg: ['Die Burg bekommt ein neues Schild. Zwei Geschichten sind wahr, aber nur eine passt darauf.',
    'Bischofsburg: Zwei Geschichten', 'Die Kinder lesen beide Karten und entscheiden danach gemeinsam.', [['haupt']]],
  kamelie: ['Im Winter steht ein Glashaus über der Kamelie. Wie hoch ist der Strauch darin?',
    'Kamelie: Die Blüte wandert nach oben', 'Die Gruppe zieht die Blüte so hoch, wie sie schätzt.', [['haupt'], ['taste', '[role="slider"]', 'ArrowUp', 10]]],
  wasserpalais: ['August der Starke wünschte sich ein Schloss wie aus fernen Ländern. Die Gruppe merkt sich fünf Dinge.',
    'Wasserpalais: Das fehlende Wort', 'Wer aufmerksam gelesen hat, setzt jedes Wort in den richtigen Satz.', [['haupt']]],
  spielplatz: ['Auf diesem Platz im Park gab es Riesenschaukeln. Wer durfte damit spielen?',
    'Platz im Schlosspark: Zwei Hinweise', 'Ein Bild und zwei Wörter geben Hinweise. Danach liest die Gruppe einen Satz aus einer Quelle.', [['haupt']]],
};
const REIHENFOLGE = ['schlosshof', 'grubenschacht', 'wappensaal', 'wendelstein', 'porzellan', 'burgbrunnen', 'coselturm', 'bischofsburg', 'kamelie', 'wasserpalais', 'spielplatz'];
const stationen = REIHENFOLGE.flatMap((id) => {
  const s = STATIONEN.find((x) => x.id === id);
  const [satz, titelSpiel, satzSpiel, schritte] = SPIEL[id];
  const gemeinsam = { seite: seiteVon(id), ton: ORTSTON[s.ort], ort: ORTSNAME[s.ort] };
  return [{ ...gemeinsam, id, titel: s.name, satz }, { ...gemeinsam, id: `${id}-spiel`, titel: titelSpiel, satz: satzSpiel, schritte }];
});

export const KAPITEL = [
  {
    id: 'ankommen', kurz: 'Ankommen', titel: 'Ankommen und Karte', satz: 'Von der Startansicht bis vor die erste Station.', ton: 'pergament',
    folien: [
      { id: 'start', seite: 'index.html', titel: 'Startansicht', satz: 'Eine Schulklasse oder Familie wählt, wer spielt, und legt los. Hasel, das Eichhörnchen, begleitet sie.' },
      { id: 'einstellungen', seite: 'einstellungen.html', titel: 'So spielt es sich für euch', satz: 'Vorlesen, einfache Sprache, Schriftgröße und Kontrast: Jede Gruppe stellt sich die App passend ein.' },
      { id: 'karte', seite: 'karte.html', titel: 'Sachsen-Karte', satz: 'Hier wählt die Gruppe, welchen Ort sie besucht.' },
      { id: 'karte-stolpen', seite: 'karte.html', titel: 'Sachsen-Karte: Burg Stolpen gewählt', satz: 'Ein Tipp auf den Ort zeigt, was dort wartet. Mit „Wir sind da“ geht es zur Station.', schritte: [['klick', '[data-ort="stolpen"]']] },
      { id: 'burg', seite: 'albrechtsburg.html', titel: 'Quest-Karte der Albrechtsburg', satz: 'Die Karte zeigt die Stationen in der Burg und den Weg zur nächsten.' },
      { id: 'burg-stockwerk', seite: 'albrechtsburg.html', titel: 'Ein Stockwerk von innen', satz: 'Ein Tipp auf das Stockwerk öffnet die Burg und zeigt ihre Räume.', schritte: [['falls', '[data-geschoss-wahl]'], ['klick', '[data-geschoss="2og"]']] },
    ],
  },
  {
    id: 'stationen', kurz: 'Stationen', titel: 'Die elf Stationen', satz: 'Jede Station zuerst beim Ankommen, dann mitten im Spiel.', ton: 'sand',
    bild: 'bild/szene/coselturm.webp', lage: '50% 62%', folien: stationen,
  },
  {
    id: 'bildbeitrag', kurz: 'Bildbeitrag', titel: 'Bildbeitrag und Sammlung', satz: 'Aus den Fundstücken baut die Gruppe ihr Bild von Sachsen.', ton: 'pergament',
    bild: 'bild/szene/porzellanwerkstatt.webp', lage: '50% 58%',
    folien: [
      { id: 'sammlung', seite: 'sammlung.html', titel: 'Eure Sammlung', satz: 'Jedes Spiel bringt ein Fundstück. Hier liegen alle beisammen, nach Orten sortiert.', finale: true },
      { id: 'collage-vorher', seite: 'collage.html', titel: 'Erst die Albrechtsburg schaffen', satz: 'Das Bild öffnet sich nach der letzten Station der Albrechtsburg. Bis dahin steht hier, was noch fehlt.' },
      { id: 'collage', seite: 'collage.html', titel: 'Euer Bild von Sachsen', satz: 'Die Kinder stimmen ab, welches Fundstück in welches Feld kommt.', finale: true },
      { id: 'freigabe', seite: 'freigabe.html', titel: 'Eure Lehrkraft gibt frei', satz: 'Die Lehrkraft sieht das Bild auf dem Gerät der Gruppe an und gibt es mit ihrem Code frei.', finale: true },
      { id: 'galerie', seite: 'freigabe.html', titel: 'So hängt euer Bild in der Ausstellung', satz: 'Nach der Freigabe hängt das Bild neben denen der anderen Gruppen.', finale: true, schritte: [['mitte', '.bb-wand-stueck--unser'], ['zeige', '#galerie-titel']] },
    ],
  },
  {
    id: 'lehrkraft', kurz: 'Lehrkraft', titel: 'Lehrkraft', satz: 'Besuch planen, Gruppen anlegen, Bilder freigeben.', ton: 'himmel',
    bild: 'bild/verwaltung/zeit-klassenzimmer.webp', lage: '50% 70%',
    folien: [
      { id: 'lehrkraft', seite: 'lehrkraft.html', titel: 'Ablauf und Material', satz: 'Die Lehrkraft wählt, wie viel Zeit die Klasse hat. Der Ablauf passt sich an.' },
      { id: 'lernziele', seite: 'lehrkraft-lernziele.html', titel: 'Lernziele', satz: 'Zu jedem Minispiel stehen Lernziel, Fach und Klassenstufe.' },
      { id: 'gruppen', seite: 'lehrkraft-gruppen.html', titel: 'Gruppen und Codes', satz: 'Jede Gruppe bekommt einen Code und einen Teamnamen. Namen von Kindern braucht es nicht.' },
      { id: 'bildbeitraege', seite: 'lehrkraft-freigabe.html', titel: 'Bildbeiträge der Klasse', satz: 'Alle freigegebenen Bilder der Klasse, einzeln ansehen oder löschen.' },
    ],
  },
  {
    id: 'redaktion', kurz: 'Redaktion', titel: 'Redaktion', satz: 'Inhalte pflegen, prüfen und veröffentlichen.', ton: 'nacht',
    bild: 'bild/verwaltung/zeit-projekttag.webp', lage: '50% 40%',
    folien: [
      { id: 'redaktion', seite: 'redaktion.html', titel: 'Übersicht', satz: 'Was heute ansteht, steht oben. Darunter der Stand aller Orte.' },
      { id: 'redaktion-orte', seite: 'redaktion-orte.html', titel: 'Orte und Minispiele', satz: 'Jeder Ort mit seinen Minispielen und seinem QR-Code.' },
      { id: 'redaktion-ort-albrechtsburg', seite: 'redaktion-ort-albrechtsburg.html', titel: 'Albrechtsburg Meißen bearbeiten', satz: 'Links die Felder, rechts sofort die Vorschau am Gerät.' },
      { id: 'redaktion-ort-stolpen', seite: 'redaktion-ort-stolpen.html', titel: 'Burg Stolpen bearbeiten', satz: 'Die App zählt Zeichen und prüft, ob ein Text leicht zu lesen ist.' },
      { id: 'redaktion-ort-pillnitz', seite: 'redaktion-ort-pillnitz.html', titel: 'Schloss und Park Pillnitz bearbeiten', satz: 'Jeder Ort wird auf dieselbe Weise gepflegt, vom Entwurf bis zur Freigabe.' },
      { id: 'redaktion-import', seite: 'redaktion-import.html', titel: 'Import', satz: 'Ein Inhaltspaket wird zuerst geprüft. Fehler stehen einzeln da.' },
      { id: 'redaktion-items', seite: 'redaktion-items.html', titel: 'Items und Vorlagen', satz: 'Die Fundstücke, geordnet nach den sechs Feldern des Bildes.' },
      { id: 'redaktion-gestaltung', seite: 'redaktion-gestaltung.html', titel: 'Gestaltung', satz: 'Farben, Schriften, Logo und Figur werden an einer Stelle getauscht.' },
      { id: 'winter', seite: 'index.html', link: 'index.html?thema=thema2', titel: 'Startansicht im Winter', satz: 'Dieselbe App mit einem zweiten Erscheinungsbild, umgestellt in der Gestaltung.', thema: 'thema2' },
      { id: 'redaktion-bildbeitraege', seite: 'redaktion-bildbeitraege.html', titel: 'Archiv der Bildbeiträge', satz: 'Alle freigegebenen Bilder mit Filter, Einzelheiten und Export.' },
      { id: 'redaktion-betrieb', seite: 'redaktion-betrieb.html', titel: 'Betrieb', satz: 'Verfügbarkeit, Sicherung, Wartung und KI-Verbrauch auf einen Blick.' },
      { id: 'redaktion-rollen', seite: 'redaktion-rollen.html', titel: 'Rollen und Daten', satz: 'Wer was darf und wann welche Daten gelöscht werden.' },
      { id: 'redaktion-auswertung', seite: 'redaktion-auswertung.html', titel: 'Auswertung', satz: 'Wie oft und wie lange gespielt wird, ohne Daten zu Gruppen, Klassen oder Kindern.' },
    ],
  },
  {
    id: 'hilfe', kurz: 'Hilfe', titel: 'Hilfe und Informationen', satz: 'Antworten für Gruppen, Familien und Lehrkräfte.', ton: 'pergament',
    bild: 'bild/szene/schlosspark.webp', lage: '50% 62%',
    folien: [
      { id: 'hilfe', seite: 'hilfe.html', titel: 'Hilfe', satz: 'Kurze Antworten zum Spielen, zum Vorlesen und zum Spiel ohne Netz.' },
      { id: 'barrierefreiheit', seite: 'barrierefreiheit.html', titel: 'Erklärung zur Barrierefreiheit', satz: 'Was die App bietet, wie sie geprüft wird und wohin man sich bei Hürden wendet.' },
      { id: 'ki', seite: 'ki.html', titel: 'Einsatz von KI', satz: 'Wo ein KI-Programm mitgeholfen hat und wo nicht.' },
      { id: 'datenschutz', seite: 'datenschutz.html', titel: 'Datenschutz', satz: 'Was gespeichert wird, wo es liegt und wann es gelöscht wird.' },
      { id: 'nicht-gefunden', seite: '404.html', titel: 'Diese Seite gibt es nicht', satz: 'Stimmt eine Adresse nicht, führt ein Knopf zurück zum Start.' },
    ],
  },
];
