// klasseSachsen · Inhalte der drei Minispiele, in zwei Fassungen: Standard (Lese-Ampel „spiel“) und einfache Sprache („einfach“).
// Fakten nur aus Prototyp/docs/INHALTE-FAKTEN-2026-12-16.md: Schätzfrage K2 (A43, A44, A08), Stolpen S04, S07, S10–S12;
// Puzzle N1 (A02–A06); Gemeinsam entscheiden I2 „Teilung 1485“ (A07, A09–A14, SäBi). Schreibregeln: SPRACHE-ZIELGRUPPE-2026-12-16.md (ihr, ein Gedanke
// je Satz, höchstens etwa 40 Wörter je Bildschirm, keine Jahreszahl im Fließtext, Witz nur aus echten Fakten).
// Eine Station übergibt eigene Inhalte als zweites Argument von start(el, daten); fehlende Felder kommen von hier.
// Feld `einfach` überschreibt die Texte, wenn einfache Sprache eingeschaltet ist (gemeinsam.js: inhalt()).

const SCHAETZ_RUECK = {
  genau: 'Genau getroffen!', ganzKnapp: 'Ganz knapp!', nah: 'Nah dran!', richtung: 'Gute Richtung!',
  weitTiefer: 'Ganz schön tief, oder?', weitFlacher: 'Gar nicht so tief, oder?',
  tiefer: 'Es geht noch {abstand} Meter tiefer.', flacher: 'Ihr wart {abstand} Meter zu tief.',
  einigFrage: 'Seid ihr euch einig?', einigSatz: 'Eure Schätzung: {wert} Meter.',
};
const SCHAETZ_RUECK_EINFACH = { einigSatz: 'Ihr schätzt {wert} Meter.', richtung: 'Gut geschätzt!', genau: 'Genau richtig!' };
// Erst schätzen alle gleichzeitig, dann setzt die Gruppe (Grobkonzept 2.1: „alle schätzen gleichzeitig, dann setzen die Gruppen“)
const SCHAETZ_GLEICH = {
  kicker: 'Alle schätzen', setzen: 'Jetzt setzt ihr', knopf: 'Alle haben geschätzt',
  saetze: ['Jeder denkt sich still eine Zahl.', 'Auf 3 sagt ihr eure Zahlen alle gleichzeitig.', 'Dann setzt ihr zusammen eine Schätzung.'],
};
const SCHAETZ_GLEICH_EINFACH = { saetze: ['Jeder denkt sich eine Zahl.', 'Bei 3 sagen alle ihre Zahl.', 'Dann wählt ihr zusammen eine Zahl.'] };

export const SCHAETZFRAGE = {
  grubenschacht: {
    ort: 'Albrechtsburg Meißen',
    name: 'Schätzfrage im Grubenschacht', // ein Name je Spiel überall
    titel: 'Grubenschacht',
    kicker: 'Schätzfrage',
    frage: 'Wie tief ist der Schacht?',
    anleitung: ['Ein Schacht ist ein tiefes Loch, das gerade nach unten geht.', 'Zieht den Eimer so weit nach unten, wie ihr schätzt.',
      'Oder tippt auf eine Zahl am Rand.'],
    tipp: ['Der Schacht ist der höchste Raum der Burg.', 'Und zugleich ihr tiefster.'],
    min: 0, max: 60, start: 0, loesung: 32, einheit: 'Meter', gleichzeitig: SCHAETZ_GLEICH,
    szene: 'schacht',
    rueck: SCHAETZ_RUECK,
    aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war die gemeinsame Grube für 8 Toiletten.', 'Gut, dass bei euch nur ein Eimer fällt.'],
    item: {
      id: 'eimer', name: 'Eimer', feld: 'Innovation', bild: 'eimer', ort: 'Albrechtsburg Meißen',
      saetze: ['Von jedem Sitz fiel alles frei bis ganz nach unten.', 'So baute man vor über 500 Jahren.'],
    },
    quelle: 'Schnitt nicht maßstäblich, nur die Schachthöhe stimmt · Gelände: Geodaten Sachsen, © GeoSN, dl-de/by-2-0',
    einfach: {
      anleitung: ['Ein Schacht ist ein tiefes Loch.', 'Es geht gerade nach unten.', 'Zieht den Eimer nach unten.', 'Oder tippt auf eine Zahl.'],
      tipp: ['Der Schacht ist der höchste Raum der Burg.', 'Er ist auch der tiefste.'],
      rueck: SCHAETZ_RUECK_EINFACH, gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH },
      aufloesung: ['Der Schacht ist 32 Meter tief.', 'Er war eine Grube für 8 Toiletten.', 'Zum Glück fällt bei euch nur ein Eimer.'],
      item: { saetze: ['Von jedem Sitz fiel alles nach unten.', 'Das ist über 500 Jahre her.'] },
    },
  },
  burgbrunnen: {
    ort: 'Burg Stolpen',
    titel: 'Burgbrunnen',
    kicker: 'Schätzfrage',
    frage: 'Wie tief ist der Burgbrunnen?',
    anleitung: ['Ganz unten im Brunnen ist Wasser.', 'Zieht den Eimer so weit nach unten, wie ihr schätzt.', 'Oder tippt auf eine Zahl am Rand.'],
    tipp: ['Das Wasser liegt tiefer als die Mitte der Skala.'],
    min: 0, max: 120, start: 0, loesung: 84, ungefaehr: true, einheit: 'Meter', gleichzeitig: SCHAETZ_GLEICH,
    szene: 'brunnen',
    rueck: SCHAETZ_RUECK,
    aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Er ist der tiefste Basalt-Brunnen ohne Mauern auf der Welt.',
      'Bergleute gruben 24 Jahre lang daran.'],
    item: {
      id: 'basaltsaeule', name: 'Basaltsäule', feld: 'Raum', bild: 'basalt', ort: 'Burg Stolpen',
      saetze: ['Der Basalt bildet hier Säulen mit meist 5 oder 6 Ecken.', 'Vor etwa 25 Millionen Jahren brach hier ein Vulkan aus.'],
    },
    quelle: 'Schnitt vereinfacht',
    einfach: {
      frage: 'Wie tief ist der Brunnen?',
      anleitung: ['Ganz unten ist Wasser.', 'Zieht den Eimer nach unten.', 'Oder tippt auf eine Zahl.'],
      tipp: ['Das Wasser ist unter der Mitte.'],
      rueck: SCHAETZ_RUECK_EINFACH, gleichzeitig: { ...SCHAETZ_GLEICH, ...SCHAETZ_GLEICH_EINFACH },
      aufloesung: ['Der Brunnen ist rund 84 Meter tief.', 'Kein Brunnen dieser Art ist so tief.', 'Bergleute gruben 24 Jahre lang.'],
      item: { saetze: ['Die Säulen haben meist 5 oder 6 Ecken.', 'Hier war vor langer Zeit ein Vulkan.'] },
    },
  },
};

export const PUZZLE = {
  ort: 'Albrechtsburg Meißen',
  name: 'Drei Herren auf einem Felsen',
  titel: 'Drei Herren auf einem Felsen',
  kicker: 'Puzzle',
  frage: 'Wer wohnte wo?',
  anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Zieht jeden Herrn auf seinen Teil.', 'Oder tippt erst den Herrn, dann den Teil.'],
  wer: 'Wer ist dran?',
  teile: [
    {
      id: 'markgraf', name: 'Markgraf', zone: 'markgraf', ort: 'Teil im Norden, an der Spitze, bei der Albrechtsburg',
      richtig: ['Passt! Hier wohnte der Markgraf.', 'Reste seiner Burg stecken im Keller der Albrechtsburg.'],
      tipps: ['Der Markgraf wohnte im Norden, an der Spitze des Bergs.', 'Dort steht heute die Albrechtsburg. Der Teil leuchtet jetzt.'],
    },
    {
      id: 'bischof', name: 'Bischof', zone: 'bischof', ort: 'Teil im Südosten, bei Dom und Bischofsschloss',
      richtig: ['Passt! Hier herrschte der Bischof.', 'Das zeigen der Dom und das Bischofsschloss bis heute.'],
      tipps: ['Ein Bischof gehört zu einer großen Kirche.', 'Sucht den Dom. Der Teil leuchtet jetzt.'],
    },
    {
      id: 'burggraf', name: 'Burggraf', zone: 'burggraf', ort: 'Teil im Südwesten, beim Burgkeller',
      richtig: ['Passt! Hier wohnte der Burggraf.', 'Von seinem Sitz sind nur wenige Reste übrig.'],
      tipps: ['Heute steht dort der Burgkeller.', 'Sucht den Burgkeller. Der Teil leuchtet jetzt.'],
    },
  ],
  falsch: ['Hier wohnte ein anderer Herr.', 'Probiert einen anderen Teil.'],
  aufloesungTitel: 'Alle drei Herren sind zu Hause.',
  aufloesung: ['Drei Herren, ein Felsen: Das war eng!', 'Heute stehen hier die Albrechtsburg, der Dom und das Bischofsschloss.'],
  item: {
    id: 'felsen-drei-herren', name: 'Felsen der drei Herren', feld: 'Macht', bild: 'felsen', ort: 'Albrechtsburg Meißen',
    saetze: ['Schon vor über 1000 Jahren hatte Meißen einen Bischof.', 'Er teilte sich den Felsen mit dem Markgrafen und dem Burggrafen.'],
  },
  quelle: 'Plan vereinfacht · Geodaten Sachsen, © GeoSN, dl-de/by-2-0 · Lage Burgkeller: © OpenStreetMap-Mitwirkende',
  // Zwei Stufen: nur die Lehrkraft wählt sie bei Gruppen und Codes, die Gruppe hat
  // keine Auswahl. 4–6: ein Herr liegt schon als Beispiel, Namen am Plan, Hilfe ab dem ersten Fehler. 7–8: alle drei Herren,
  // Plan ohne Gebäudenamen (nur Elbe und Nordpfeil, Lehrplan GY GE 6 „Methodenbewusstsein: Karten“), Hilfe erst ab dem zweiten
  // Fehler und mit Himmelsrichtung, längere Auflösung (A02).
  // Markgraf „Norden, an der Spitze“: A04 nennt das „nordöstliche Drittel“ des ganzen Burgbergs; Plan (DGM1) und Luftbild (DOP20 GeoSN,
  // Befliegung 2024) zeigen den Felsen als Dreieck mit der Spitze im Norden, die Albrechtsburg auf der Spitze. Kinder lesen „Norden ist
  // oben“, darum nennt der Tipp die Lage so, wie sie auf dem Plan liegt.
  // Fundstück im Feld Macht: drei Herren teilen sich die Herrschaft über den Felsen (R2 Nr. 17).
  stufen: {
    '4-6': {
      name: 'Klasse 4–6', vorgelegt: ['bischof'], namen: true, tippAb: 1, kern: [2],
      anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Der Bischof steht schon an seinem Platz.',
        'Zieht die anderen zwei Herren auf ihren Teil.'],
    },
    '7-8': {
      name: 'Klasse 7–8', vorgelegt: [], namen: false, tippAb: 2, kern: [1, 2],
      anleitung: ['Im Mittelalter teilten sich 3 Herren diesen Felsen.', 'Lest den Plan wie eine Karte: Norden ist oben.',
        'Zieht jeden Herrn auf seinen Teil.'],
      teile: [
        { tipps: ['Der Markgraf hatte den Norden des Bergs mit der Spitze.', 'Dort steht heute die Albrechtsburg. Der Teil leuchtet jetzt.'] },
        { tipps: ['Ein Bischof gehört zu einer großen Kirche, einem Dom.', 'Dom und Bischofsschloss stehen im Südosten. Der Teil leuchtet jetzt.'] },
        { tipps: ['Vom Sitz des Burggrafen ist wenig übrig.', 'Er lag im Südwesten, beim heutigen Burgkeller. Der Teil leuchtet jetzt.'] },
      ],
      aufloesung: ['Drei Herren, ein Felsen: Das war eng!', 'Schon vor über 1000 Jahren hatte Meißen einen Bischof.',
        'Heute stehen hier die Albrechtsburg, der Dom und das Bischofsschloss.'],
    },
  },
  einfach: {
    stufen: {
      '4-6': { anleitung: ['Früher wohnten hier 3 Herren.', 'Der Bischof steht schon an seinem Platz.', 'Zieht die 2 anderen Herren an ihren Platz.'] },
      '7-8': {
        anleitung: ['Früher wohnten hier 3 Herren.', 'Norden ist oben.', 'Zieht jeden Herrn an seinen Platz.'],
        teile: [
          { tipps: ['Der Markgraf wohnte im Norden, an der Spitze.', 'Dort ist heute die Albrechtsburg. Der Platz leuchtet.'] },
          { tipps: ['Ein Bischof gehört zu einem Dom.', 'Der Dom steht im Südosten. Der Platz leuchtet.'] },
          { tipps: ['Der Burggraf wohnte im Südwesten.', 'Dort ist heute der Burgkeller. Der Platz leuchtet.'] },
        ],
        aufloesung: ['3 Herren auf einem Felsen. Das war eng!', 'Schon vor über 1000 Jahren gab es hier einen Bischof.', 'Heute steht hier die Albrechtsburg.'],
      },
    },
    anleitung: ['Früher wohnten hier 3 Herren.', 'Zieht jeden Herrn an seinen Platz.', 'Oder tippt den Herrn, dann den Platz.'],
    teile: [
      { richtig: ['Passt! Hier wohnte der Markgraf.', 'Reste seiner Burg sind im Keller.'],
        tipps: ['Der Markgraf wohnte im Norden, an der Spitze.', 'Dort ist heute die Albrechtsburg. Der Platz leuchtet.'] },
      { richtig: ['Passt! Hier wohnte der Bischof.', 'Hier stehen heute Dom und Schloss.'],
        tipps: ['Ein Bischof gehört zu einer Kirche.', 'Sucht den Dom. Der Platz leuchtet.'] },
      { richtig: ['Passt! Hier wohnte der Burggraf.', 'Von seinem Haus ist wenig übrig.'],
        tipps: ['Heute ist dort der Burgkeller.', 'Sucht den Burgkeller. Der Platz leuchtet.'] },
    ],
    falsch: ['Hier wohnte ein anderer Herr.', 'Probiert einen anderen Platz.'],
    aufloesungTitel: 'Alle 3 Herren sind zu Hause.',
    aufloesung: ['3 Herren auf einem Felsen. Das war eng!', 'Heute steht hier die Albrechtsburg.', 'Daneben stehen der Dom und ein Schloss.'],
    item: { saetze: ['Schon vor über 1000 Jahren gab es hier einen Bischof.', 'Er teilte den Felsen mit 2 Herren.'] },
  },
};

// Gemeinsam beraten (I2): Die ganze Gruppe sieht und hört dieselbe Lage, beide Seiten und den Brief eines Boten, berät und entscheidet
// zusammen. Keine Rollen je Kind: LV 09.12. Z. 677–679 „Rollen innerhalb einer Gruppe werden in der Anwendung nicht
// festgelegt, eingegeben oder einzelnen Personen zugewiesen. Sie ergeben sich im Spiel allein aus der jeweiligen Aufgabenstellung.“
// Darum kein Weitergeben, kein Verdecken, kein Raten; Vorlesen überall erlaubt (auch mit Bildschirmleser am geteilten Tablet).
// Belege der Sätze:
// Seite Ernst: SäBi (Thieme, Sächsische Biografie, Abruf 17.12.2026): Ernst „entschied sich … nach 20-jährigem gemeinsamen Regiment für
//   eine Teilung“, „Angesichts der hieraus folgenden herrschaftlichen Schwierigkeiten“, „mit Blick auf die zahlreichen männlichen
//   Nachkommen beider Brüder“. Seite Albrecht: A12 (gegen Albrechts Willen), A09 (Schloss für zwei Hofhaltungen).
// Brief des Boten: A12/A13 (Ernst setzt sich durch, Albrecht wählt den Osten mit Meißen). Auflösung: A11–A14; Silber: SäBi „Von der
//   Separation ausgeschlossen blieben … die Einkünfte aus dem westerzgebirgischen Silberbergbau“, dazu A10 (Bau mit Silber aus dem Erzgebirge bezahlt).
export const DILEMMA = {
  ort: 'Albrechtsburg Meißen',
  name: 'Teilung 1485',
  titel: 'Teilung 1485',
  kicker: 'Gemeinsam entscheiden',
  frage: 'Teilen oder nicht?',
  einstieg: ['Ernst und Albrecht regieren Sachsen zusammen.', 'Ernst will das Land teilen. Albrecht nicht.', 'Ihr seid der Rat der Brüder.',
    'Hört beide Seiten an. Dann entscheidet ihr gemeinsam.', 'Eine Runde dauert höchstens 10 Minuten.'],
  kern: [1, 2, 3], // Sätze, die auf kleinen Bildschirmen stehen bleiben
  startKnopf: 'Beide Seiten ansehen',
  // Bildzeile unter der Karte wie beim Puzzle (R2 Nr. 20); Belege der Grenzen in bilder.js über landkarteSvg
  quelle: 'Karte vereinfacht, eigene Zeichnung · Quellen: Sächsische Biografie, Wikipedia',
  // Beide Seiten als große Bildkarten mit 3–5 Wörtern (Bild und Kernsatz tragen, der Grund steht klein darunter)
  seiten: {
    titel: 'Zwei Seiten',
    knopf: 'Brief lesen',
    karten: [
      { id: 'ernst', name: 'Rat von Ernst', bild: 'ernst', kern: 'Ernst will: Land teilen.',
        gruende: ['Zu zweit regieren ist schwierig geworden.', 'Und beide Brüder haben viele Söhne.'] },
      { id: 'albrecht', name: 'Rat von Albrecht', bild: 'albrecht', kern: 'Albrecht will: Land bleibt ganz.',
        gruende: ['Albrecht will nicht teilen.', 'Gerade bauen beide ein Schloss für zwei Hofhaltungen.'] },
    ],
  },
  brief: {
    titel: 'Brief eines Boten', name: 'Ein Bote bringt euch einen Brief', bild: 'bote', kern: 'Der Bote weiß mehr.',
    saetze: ['Ernst setzt sich am Ende durch.', 'Albrecht darf sich dann seinen Teil aussuchen.'],
    knopf: 'Jetzt beraten',
  },
  beraten: {
    frage: 'Beratet euch!',
    saetze: ['Was spricht fürs Teilen? Was dagegen?', 'Jeder sagt einen Grund.', 'Was ändert der Brief des Boten?', 'Nehmt euch ein paar Minuten.'],
    knopf: 'Wir entscheiden',
  },
  wahlFrage: 'Was rät euer Rat den Brüdern?',
  wahlKnopf: 'Entscheidung festlegen',
  wahl: [
    { id: 'teilen', kurz: 'Teilen', satz: 'Jeder regiert sein eigenes Land.', bild: 'geteilt' },
    { id: 'zusammen', kurz: 'Nicht teilen', satz: 'Ein Land, zwei Brüder.', bild: 'ganz' },
  ],
  folge: {
    teilen: ['Euer Rat sagt: teilen.', 'Die Karte reißt in zwei Länder.'],
    zusammen: ['Euer Rat sagt: nicht teilen.', 'Die Karte bleibt ganz.'],
  },
  folgeKnopf: 'So war es wirklich',
  wirklichTitel: 'So war es wirklich',
  wirklich: ['Ernst wollte teilen, Albrecht nicht.', 'Ernst setzte sich durch.', 'Albrecht suchte sich den Osten mit Meißen aus.',
    'Das Silber aus dem Erzgebirge teilten sie nicht.', 'Man nennt das die Leipziger Teilung.'],
  item: {
    id: 'geteilte-karte', name: 'Die geteilte Karte', feld: 'Macht', bild: 'karte', ort: 'Albrechtsburg Meißen',
    saetze: ['Vor über 500 Jahren teilten Ernst und Albrecht ihr Land.', 'Meißen kam zu Albrecht.'],
  },
  einfach: {
    einstieg: ['Ernst und Albrecht sind Brüder.', 'Sie regieren Sachsen zusammen.', 'Ernst will das Land teilen.',
      'Ihr seid ihr Rat. Ihr entscheidet zusammen.', 'Das Spiel dauert bis 10 Minuten.'],
    kern: [0, 2, 3],
    seiten: {
      karten: [
        { kern: 'Ernst will: Land teilen.', gruende: ['Zu zweit regieren ist schwer.', 'Beide Brüder haben viele Söhne.'] },
        { kern: 'Albrecht will: Land bleibt ganz.', gruende: ['Albrecht will nicht teilen.', 'Die Brüder bauen gerade zusammen ein Schloss.'] },
      ],
    },
    brief: { saetze: ['Ernst gewinnt am Ende.', 'Dann darf Albrecht seinen Teil wählen.'] },
    beraten: { saetze: ['Was spricht fürs Teilen?', 'Was spricht dagegen?', 'Jeder sagt einen Grund.', 'Denkt an den Brief.'] },
    wahlFrage: 'Was sollen die Brüder tun?',
    wahl: [
      { satz: 'Jeder hat sein eigenes Land.' },
      { satz: 'Ein Land für beide.' },
    ],
    wirklich: ['Ernst wollte teilen.', 'Albrecht wollte das nicht.', 'Ernst setzte sich durch.', 'Albrecht durfte seinen Teil wählen.',
      'Er nahm den Osten mit Meißen.'],
    item: { saetze: ['Ernst und Albrecht teilten ihr Land.', 'Meißen kam zu Albrecht.'] },
  },
};
