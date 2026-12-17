// klasseSachsen · Inhaltsplan des Gerüsts: Themen, Navigation und Ansichten.
// Namen und Codes nach SEITENPLAN.md und Prototyp/STRUKTUR-ABGLEICH.md im Arbeitsordner (nicht im Repo). Erzeugt wird mit bauen.mjs.

/** Themen der zentralen Konfiguration (Werte in app/stil/erscheinungsbild.css, Block [data-thema="<id>"]) */
export const THEMEN = [
  { id: 'start', name: 'Burgberg-Welt', art: 'Startthema' },
  { id: 'thema2', name: 'Winter', art: 'Thema 2 · Schnee am Burgberg, andere Farben und Schriften' },
];

/** Spielnavigation der Gruppe: Handy unten, ab 768 px als Schiene links (STRUKTUR-ABGLEICH, Navigation Gruppe) */
export const SPIEL_NAV = [
  { id: 'karte', href: 'karte.html', text: 'Karte', icon: 'karte' },
  { id: 'sammlung', href: 'sammlung.html', text: 'Sammlung', icon: 'beutel' },
  { id: 'bildbeitrag', href: 'collage.html', text: 'Bildbeitrag', icon: 'bild' },
  { id: 'einstellungen', href: 'einstellungen.html', text: 'Einstellungen', icon: 'zahnrad' },
];

/** Seitenleiste der Redaktion R01–R10 (R03 Stations-Editor öffnet aus R02) */
export const REDAKTION_NAV = [
  { id: 'uebersicht', datei: 'redaktion.html', text: 'Übersicht', code: 'R01', icon: 'raster',
    satz: 'Aufgaben zuerst, dann der Stand aller Orte, Minispiele und Bildbeiträge.' },
  { id: 'orte', datei: 'redaktion-orte.html', text: 'Orte und Minispiele', code: 'R02', icon: 'ort',
    satz: 'Quest-Orte und Minispiele nach Zustand. Jede Station öffnet im Editor mit Vorschau neben den Feldern.' },
  { id: 'import', datei: 'redaktion-import.html', text: 'Import', code: 'R04', icon: 'hoch',
    satz: 'Inhaltspaket hochladen, auf Vollständigkeit prüfen und als neue Version übernehmen.' },
  { id: 'items', datei: 'redaktion-items.html', text: 'Items und Vorlagen', code: 'R05', icon: 'stern',
    satz: 'Items je Ort, Vorlagen und Regeln für die Klassencollage.' },
  { id: 'gestaltung', datei: 'redaktion-gestaltung.html', text: 'Gestaltung', code: 'R06', icon: 'palette',
    satz: 'Farben, Schriften, Bildsatz und Markenplatz zentral austauschen. Die Wahl gilt sofort in allen Ansichten.' },
  { id: 'bildbeitraege', datei: 'redaktion-bildbeitraege.html', text: 'Bildbeiträge', code: 'R07', icon: 'bild',
    satz: 'Archiv der freigegebenen Bildbeiträge mit Metadaten, Export und Sperren.' },
  { id: 'betrieb', datei: 'redaktion-betrieb.html', text: 'Betrieb', code: 'R08', icon: 'puls',
    satz: 'Verfügbarkeit, Sicherung und KI-Verbrauch im Blick.' },
  { id: 'rollen', datei: 'redaktion-rollen.html', text: 'Rollen und Daten', code: 'R09', icon: 'schild',
    satz: 'Zugänge und Rechte, Löschfristen und Datenexport.' },
  { id: 'auswertung', datei: 'redaktion-auswertung.html', text: 'Auswertung', code: 'R10', icon: 'balken',
    satz: 'Anonymisierte Nutzung je Ort und Minispiel.' },
];

/** Fußnavigation aller Ansichten */
export const FUSS_NAV = [
  { href: 'index.html', text: 'Start' },
  { href: 'lehrkraft.html', text: 'Für Lehrkräfte' },
  { href: 'hilfe.html', text: 'Hilfe' },
  { href: 'ki.html', text: 'Einsatz von KI' },
  { href: 'datenschutz.html', text: 'Datenschutz' },
  { href: 'barrierefreiheit.html', text: 'Barrierefreiheit' },
  { href: 'https://kirakisolutions.com/impressum', text: 'Impressum der Kiraki Solutions UG', extern: 'kirakisolutions.com' },
];

/**
 * Bühnenansichten der Gruppe. welt: Bildsatz (start, karte, station, gedimmt); nav: aktiver Punkt der Spielnavigation;
 * spalte: unten (Standard), mitte (Info-Tafel), breit (Collage). raum: Fläche für den Inhalt der nächsten Stufe.
 */
export const BUEHNE = [
  // Quest-Karte (karte.html, albrechtsburg.html) und Stationen (station*.html): spielwelt/seiten.mjs
  // Teil D: Inhalt (main) von collage, freigabe, sammlung, einstellungen setzt _quelle/bildbeitrag/bauen.mjs nach diesem Lauf.
  { datei: 'collage.html', code: 'A17', titel: 'Euer Bild von Sachsen', kicker: 'Bild für die Ausstellung', welt: 'gedimmt', nav: 'bildbeitrag', spalte: 'breit',
    satz: 'Aus euren Fundstücken baut ihr ein Bild von Sachsen.',
    haupt: { text: 'Bild abgeben', href: 'freigabe.html', icon: 'pfeil' } },
  { datei: 'freigabe.html', code: 'L02', titel: 'Eure Lehrkraft gibt frei', kicker: 'Bild für die Ausstellung', welt: 'gedimmt', nav: 'bildbeitrag',
    spalte: 'mitte', satz: 'Eure Lehrkraft schaut das Bild an und gibt es frei.',
    neben: { text: 'Zurück zum Bild', href: 'collage.html', icon: 'zurueck' } },
  { datei: 'sammlung.html', code: 'A15', titel: 'Eure Sammlung', kicker: 'Unterwegs gefunden', welt: 'gedimmt', nav: 'sammlung', spalte: 'mitte',
    satz: 'Jedes Spiel bringt euch ein Fundstück.' },
  { datei: 'einstellungen.html', code: 'A21', titel: 'So spielt es sich für euch', kicker: 'Eure Einstellungen', welt: 'gedimmt', nav: 'einstellungen', spalte: 'mitte',
    satz: 'Stellt alles so ein, wie es euch gefällt.' },
  // Hilfe, Einsatz von KI, Datenschutz, Barrierefreiheit: den Inhalt (main) setzt _quelle/hilfe.mjs nach diesem Lauf
  // (Fragen mit Vorlesen und einfacher Sprache, Meldeformular, Kontakt).
  { datei: 'hilfe.html', code: 'A23', titel: 'Hilfe', kicker: 'Fragen zum Spiel', welt: 'gedimmt', spalte: 'mitte' },
  { datei: 'ki.html', code: 'A23', titel: 'Einsatz von KI', kicker: 'Hilfe', welt: 'gedimmt', spalte: 'mitte' },
  { datei: 'datenschutz.html', code: '–', titel: 'Datenschutz', kicker: 'Hilfe', welt: 'gedimmt', spalte: 'mitte' },
  { datei: 'barrierefreiheit.html', code: 'A23', titel: 'Erklärung zur Barrierefreiheit', kicker: 'Hilfe', welt: 'gedimmt', spalte: 'mitte' },
];

/** Lehrkraft (L03 mit L01) */
export const LEHRKRAFT = {
  datei: 'lehrkraft.html', titel: 'Für Lehrkräfte', kicker: 'Besuch vorbereiten',
  satz: 'Ablauf für Unterrichtsstunde, Projekttag oder Ausflug wählen und Gruppen mit Codes anlegen.',
  abschnitte: ['Gruppen anlegen', 'Ablauf und Material'],
};
