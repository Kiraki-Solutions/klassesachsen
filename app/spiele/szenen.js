// klasseSachsen · Szenen der Schätzfrage (Meter: x nach Osten, y = Tiefe unter dem Startpunkt der Skala). Alle drei Szenen sind
// gemalte Bilder in Malweise v7 (flach, Konturen, wie Startbild und Karte), im Maßstab in
// Metern platziert (bild/szene/). Grubenschacht: Belegt und gezeigt sind Schacht 32 m, höchster und zugleich tiefster Raum, Grube
// für acht Toiletten (A44); Burg und Ebenen sind gemalt, nicht maßstäblich.
import { s } from './gemeinsam.js';

function grundDefs(id) {
  return s('defs', {},
    s('linearGradient', { id: `${id}-himmel`, x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', class: 'sz-himmel-oben' }), s('stop', { offset: '1', class: 'sz-himmel-unten' })),
    s('linearGradient', { id: `${id}-dunkel`, x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', class: 'sz-dunkel-0' }), s('stop', { offset: '0.12', class: 'sz-dunkel-1' }), s('stop', { offset: '1', class: 'sz-dunkel-1' })),
    // Tiefe ins Dunkle: unter
    // der Oberfläche läuft alles in Dunkel über und endet erst weit unter der Lösung weich, damit kein Boden die Tiefe verrät
    s('linearGradient', { id: `${id}-tiefe`, x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', class: 'sz-dunkel-0' }), s('stop', { offset: '0.14', class: 'sz-dunkel-voll' }),
      s('stop', { offset: '0.8', class: 'sz-dunkel-voll' }), s('stop', { offset: '1', class: 'sz-dunkel-0' })),
    s('linearGradient', { id: `${id}-schacht`, x1: 0, y1: 0, x2: 1, y2: 0 },
      s('stop', { offset: '0', class: 'sz-schacht-rand' }), s('stop', { offset: '0.5', class: 'sz-schacht-mitte' }), s('stop', { offset: '1', class: 'sz-schacht-rand' })),
    s('pattern', { id: `${id}-quader`, width: 3, height: 1.4, patternUnits: 'userSpaceOnUse' },
      s('path', { class: 'sz-fuge', d: 'M0 0H3M0 .7H3M1.5 0V.7M0 .7V1.4M3 .7V1.4', 'vector-effect': 'non-scaling-stroke' })),
    s('pattern', { id: `${id}-ziegel`, width: 2, height: 1.1, patternUnits: 'userSpaceOnUse' },
      s('path', { class: 'sz-fuge-dach', d: 'M0 1.1H2M1 0V1.1', 'vector-effect': 'non-scaling-stroke' })),
  );
}

/** Gemaltes Szenenbild (Bildqualität auf das Niveau der gemalten Karte und Ortsbilder).
 * Bild in Metern platziert (x, y, b, h), Breitbild; der Ausschnitt bleibt immer im Bild (cover), dahinter nur Himmel- und Bodenfarbe
 * aus dem Bildrand als Sicherheitsfläche. Die Farben sind der gemessene Mittelwert der obersten und untersten Bildzeilen: am Handy
 * hoch läuft das Bild ohne sichtbare Kante in sie aus (20.12.2026). KI-Bild, Herkunft im XMP. */
const SZENE_ORDNER = new URL('../bild/szene/', import.meta.url).href;
function gemalt(datei, { x, y, b, h, himmel, boden, horizont }) {
  const g = s('g', { class: 'sz-gemalt' });
  g.append(s('rect', { x: -400, y: y - 400, width: 1000, height: horizont - y + 400, fill: himmel }));
  g.append(s('rect', { x: -400, y: horizont, width: 1000, height: 600, fill: boden }));
  const bild = (extra = {}) => s('image', { href: SZENE_ORDNER + datei, x, y, width: b, height: h, preserveAspectRatio: 'none', ...extra });
  // Keine gespiegelten oder wiederholten Kopien mehr. Das Spiel füllt den Bildschirm mit genau diesem
  // einen Bild (schaetzfrage.js ordnen(): Ausschnitt nie größer als das Bild, wie CSS cover).
  g.append(bild());
  return { g, bild, rahmen: { x, y, b, h } };
}

/** Gezeichneter Schacht über dem gemalten: Steinfutter in Schachtbreite, darin die Röhre, nach unten immer dunkler bis fast
 * Schwarz, ohne Boden; oben eine Mauerkante. art „erde“: dahinter ein Schnitt durch die Erde (Erdbraun → fast Schwarz) in der
 * Breite des Schnittfensters, damit die gemalte Grube nicht durchscheint. Alles mit harten Kanten in der Malweise der Szene
 * (Kontur in Tinte). Gruppe mit Klasse sz-dunkelfeld: in der Auflösung blendet sie aus. Maße in Szene-Metern. */
function schachtDeckel(id, { futterX, futterB, roehreX, roehreB, oben, schachtOben = oben, unten, art, erde }) {
  const hoehe = unten - oben;
  const linie = { 'vector-effect': 'non-scaling-stroke' };
  const verlauf = (name, stopps) => s('linearGradient', { id: `${id}-${name}`, x1: 0, y1: 0, x2: 0, y2: 1 },
    ...stopps.map(([o, c]) => s('stop', { offset: String(o), 'stop-color': c })));
  const g = s('g', { class: 'sz-dunkelfeld sz-schachtdeckel' },
    s('defs', {},
      verlauf('erde', [[0, '#c08a57'], [0.3, '#8a5a34'], [0.7, '#3b2716'], [1, '#160f0a']]),
      verlauf('futter', art === 'basalt' ? [[0, '#a39a8e'], [0.4, '#5f5a55'], [1, '#1d1c1d']] : [[0, '#efe2c4'], [0.4, '#a5957a'], [1, '#2a241c']]),
      verlauf('roehre', [[0, '#3a4257'], [0.3, '#1c2130'], [1, '#07080b']])));
  if (erde) {
    g.append(s('rect', { class: 'sz-erde', x: erde.x, y: oben, width: erde.b, height: hoehe, fill: `url(#${id}-erde)` }));
    // zwei Erdschichten als feine Linien, weit weg von der Lösung (nur Bildsprache, keine Tiefenmarke)
    for (const t of [oben + hoehe * 0.2, oben + hoehe * 0.62]) g.append(s('path', { class: 'sz-schicht', d: `M${erde.x} ${t}H${erde.x + erde.b}`, ...linie }));
    // Mauerkante: Fundament der Burg über dem Schnitt
    g.append(s('rect', { class: 'sz-mauerkante', x: erde.x, y: oben - 0.35, width: erde.b, height: 0.7, ...linie }));
  }
  g.append(s('rect', { class: 'sz-futter', x: futterX, y: schachtOben, width: futterB, height: unten - schachtOben, fill: `url(#${id}-futter)`, ...linie }));
  g.append(s('rect', { class: 'sz-roehre', x: roehreX, y: schachtOben, width: roehreB, height: unten - schachtOben, fill: `url(#${id}-roehre)`, ...linie }));
  // Rand oben am Schacht (Mauerkante des Schachts)
  g.append(s('rect', { class: 'sz-mauerkante', x: futterX - 0.15, y: schachtOben - 0.2, width: futterB + 0.3, height: 0.4, ...linie }));
  return g;
}

/** Kamelie Pillnitz (Höhe statt Tiefe): Boden bei y = max (Wert 0), Wert w liegt bei y = max − w. Krone 8,94 m hoch (P15); im
 * Winter steht das Kamelienhaus auf Schienen über ihr, 13,20 m hoch (P16). Szenenbild in Malweise v7 (17.12.2026c), 4096 × 1738, 68,9
 * Bildpunkte je Meter: Hausboden (Fuß des Stamms) bei Bildpunkt y 1312 = B, Krone y 692 (9,0 m),
 * First y 408 (13,1 m), Haus x 1450–2633. Beim Schätzen ist das Glas beschlagen (nichts ablesen), in der
 * Auflösung wird es klar (Klasse sz-dunkelfeld). */
export function szeneKamelie(id, max) {
  const B = max; // Boden
  const svg = s('svg', { class: 'sz sz--gemalt', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  const m = 68.9; // Bildpunkte je Meter
  const lage = { x: -623.2 / m, y: B - (1312 + 900) / m, b: 4096 / m, h: 3238 / m }; // oben 900, unten 600 Bildpunkte Himmel bzw. Wiese angesetzt
  const { g, rahmen } = gemalt('kamelienhaus.webp', { ...lage, himmel: '#77bdfc', boden: '#729039', horizont: B + 1.6 });
  svg.append(g);
  // Beschlagenes Glas über Wänden und Giebel: bild/szene/kamelienhaus-beschlagen.webp ist der Ausschnitt ab Bildpunkt 1384,5 × 268
  // (Maßstab 2,067), nur auf dem Glas
  const glas = `12,${B} 12,${B - 9.65} 13.46,${B - 13.12} 27.86,${B - 13.12} 29.17,${B - 9.65} 29.17,${B}`;
  svg.append(s('defs', {}, s('clipPath', { id: `${id}-glas` }, s('polygon', { points: glas }))));
  const haus = s('g', { class: 'sz-dunkelfeld sz-glas', 'clip-path': `url(#${id}-glas)` });
  haus.append(s('image', { href: SZENE_ORDNER + 'kamelienhaus-beschlagen.webp', x: lage.x + 1384.5 / m, y: lage.y + (268 + 900) / m, width: 1322.7 / m, height: 1260.9 / m, preserveAspectRatio: 'none' }));
  // Schleier: durch das beschlagene Glas ist auch der Umriss der Krone nicht abzulesen
  haus.append(s('polygon', { class: 'sz-glas-schleier', points: glas }));
  svg.append(haus);
  // Maßband von der Wiese bis zur Marke
  const seil = s('line', { class: 'sz-massband', x1: 30.4, y1: B, x2: 30.4, y2: B, 'vector-effect': 'non-scaling-stroke' });
  svg.append(seil);
  return {
    svg, seil, dunkel: haus, rahmen,
    seilZu: (y) => seil.setAttribute('y2', String(Math.min(B, y))),
    schachtX: 30.4, seilOben: 0, mitteX: 25, links: 8, rechts: 41, sichtLinks: 11.6, keyTop: -1.5, keyBottom: B + 2.5,
    // Handy hochkant: so groß wie die Breite zulässt, unten auf
    // der Tafel; der Himmel über dem Bild ist einfarbig wie dessen oberer Rand (schaetzfrage.js ordnen)
    hochFuellen: true, himmelFrei: true,
    figur: { x: 12, y: B + 1.2, seite: 'links', hoehe: 3.6 }, // Team-Figur links neben dem Glashaus auf der Wiese
    lineal: { x0: 32.6, x1: 35.8 },
    marken: [
      // Höhe des Hauses erst in der Auflösung (keine Zahl, aus der man die Antwort abliest)
      { text: 'Kamelienhaus', x: 20.6, d: B - 14.2, seite: 'mitte', art: 'hinweis', wann: 'vorher' },
      { text: 'Haus 13,2 m', x: 20.6, d: B - 14.2, seite: 'mitte', art: 'hinweis', wann: 'aufloesung' },
      { text: 'Schienen', x: 20.6, d: B + 2.4, seite: 'mitte', art: 'hinweis', wann: 'immer' },
    ],
  };
}

/** Burgbrunnen Stolpen nach dem echten Ort in Malweise v7: oben groß der vierte Burghof mit Seigerturm, Coselturm und Basaltmauern, in der Mitte
 * der Brunnen mit Haspel, darunter der Schnitt durch den Basalt. Bild 5120 × 2172, 100 Bildpunkte je Meter, Burghof bei y = 0
 * (Bildpunkt 1370), Schacht bei x = 20 (Bildpunkt 2560). Die Tiefe ist im Bild verkürzt: 1 m Tiefe = 0,076 m Szene
 * (tiefeFaktor), Wasser bei Bildpunkt 2008; Lineal, Eimer und Zahlen bleiben in echten Metern. Tiefe rund 84 m (S11); Schacht
 * und Wasser bleiben beim Schätzen dunkel (Klasse sz-dunkelfeld). */
export function szeneBrunnen(id, max) {
  const c = 0.076;
  const svg = s('svg', { class: 'sz sz--gemalt', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  svg.append(grundDefs(id));
  const { g, rahmen } = gemalt('burgbrunnen.webp', { x: -5.6, y: -19.7, b: 51.2, h: 36.72, // oben 600 und unten 900 Bildpunkte Himmel bzw. Basalt angesetzt
    himmel: '#8cc7fc', boden: '#45495a', horizont: 0 });
  svg.append(g);
  // Beim Schätzen kein Wasser und kein Schachtende: über dem gemalten Schacht liegt ein sauber gezeichneter Schacht in
  // gleicher Breite (Steinfutter Bildpunkte 2420–2710, Röhre 2500–2620; Bild 100 Bildpunkte je Meter, Burghof bei Bildpunkt 1970),
  // harte Kanten, nach unten dunkler, ohne Boden bis zum Bildende (17 Szene-Meter, weit unter dem Skalenende 120 m = 9,1).
  // Er deckt auch das breitere Wasserbecken; in der Auflösung blendet er aus (Klasse sz-dunkelfeld). Steuernder Chat 17.12.2026:
  // vorher „verschwommener schwarzer Klecks“.
  const dunkel = schachtDeckel(id, { futterX: 18.6, futterB: 2.9, roehreX: 19.4, roehreB: 1.2, oben: -0.25, unten: 17, art: 'basalt' });
  svg.append(dunkel);
  // Seil vom Ende des gemalten Seils an der Haspel (Bildpunkt 2600 × 1142) bis zum Eimer, über dem Schacht
  const seil = s('line', { class: 'sz-seil', x1: 20.4, y1: -2.28, x2: 20, y2: 0, 'vector-effect': 'non-scaling-stroke' });
  svg.append(seil);
  return {
    svg, seil, dunkel, rahmen, tiefeFaktor: c, seilLuecke: 0.4,
    figur: { x: 17.7, y: -0.35, seite: 'links', hoehe: 2.6 },
    loesungText: 'Wasser', schachtX: 20, schachtB: 1.2, seilOben: -2.28, mitteX: 21, links: 12, rechts: 30, keyTop: -13.3, keyBottom: max * c + 0.8,
    lineal: { x0: 23, x1: 26.4 },
    // d in Szene-Metern (Burghof 0, Wasser 6,42)
    marken: [
      { text: 'Brunnenrand', x: 17.7, d: -2.2, seite: 'links', art: 'hinweis', wann: 'immer' },
      { text: 'Basalt', x: 14, d: 3, seite: 'links', art: 'hinweis', wann: 'immer' },
      { text: 'Wasser', x: 18.6, d: 6.42, seite: 'links', art: 'hinweis', wann: 'aufloesung' },
    ],
  };
}

/** Grubenschacht im Südflügel der Albrechtsburg: die ganze Burg mit Dom im v7-Stil, der Südflügel im Schnitt (Bild 4096 × 1738,
 * 14,28 Bildpunkte je Meter: Schacht innen x 1755–1785, oben y 740 = 0 m, Grube y 1197 = 32 m). Das Spiel zeigt nur den Ausschnitt
 * um das Schnittfenster (x 1610–1920), ein heller Rand hebt es hervor. Beim Schätzen liegt alles unter der Burg im Dunkel. */
export function szeneSchacht(id, max) {
  const m = 14.28; const x0 = 1227.4; const y0 = 740;
  const px = (x) => (x - x0) / m; const py = (y) => (y - y0) / m;
  const svg = s('svg', { class: 'sz sz--gemalt', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  svg.append(grundDefs(id));
  const { g, rahmen } = gemalt('grubenschacht.webp', { x: px(0), y: py(0), b: 4096 / m, h: 1738 / m, himmel: '#8ec5ee', boden: '#5f9de0', horizont: py(1560) });
  svg.append(g);
  // Kein Rahmen um das Schnittfenster; den Schnitt zeigen Erde, Mauerkante und Schacht selbst.
  // Beim Schätzen weder Grube noch Ende des Schnitts. Unter dem Fundament (Bildpunkt 1063 = 22,6 m) liegt im Schnittfenster gezeichnete
  // Erde mit Mauerkante, der
  // Schacht läuft in gleicher Breite wie gemalt (Bildpunkte 1750–1790, Röhre 1757–1783) ohne Boden bis ans Ende des Fensters (53,5 m,
  // unter dem Skalenende 50 m). Harte Kanten, kein Weichzeichner (steuernder Chat 17.12.2026: vorher „verschwommener schwarzer
  // Klecks“). In der Auflösung blendet alles aus, dann sieht man Grube und Boden bei 32 m.
  const fuss = py(1063);
  // Schachtbreite 20.12.2026 (Gefäß nie größer als der Schacht): Röhre 3,2 m statt 1,8 m, von der Toilette bis unten gleich
  // breit gezeichnet, damit der Eimer samt Rand hineinpasst. Mitte bleibt Bildpunkt 1770 = 38 m.
  const dunkel = schachtDeckel(id, { futterX: 38 - 2.15, futterB: 4.3, roehreX: 38 - 1.6, roehreB: 3.2, oben: fuss, schachtOben: 0.6, unten: 53.5, art: 'erde',
    erde: { x: px(1610) + 0.15, b: (1920 - 1610) / m - 0.3 } });
  svg.append(dunkel);
  const seil = s('line', { class: 'sz-seil', x1: 38, y1: -0.6, x2: 38, y2: 0, 'vector-effect': 'non-scaling-stroke' });
  svg.append(seil);
  return {
    svg, seil, dunkel, rahmen,
    schachtX: 38, schachtB: 3.2, seilOben: -0.6, seilLuecke: 0.8, mitteX: 37, links: 24, rechts: 52, keyTop: -3, keyBottom: max + 1,
    // Computer: der Schacht steht
    // in der Bildmitte und reicht von knapp unter den Rand bis über die Tafel; mehr Maßstab lässt die Höhe nicht zu, weil 0 bis 50 m
    // beim Schätzen ganz sichtbar bleiben müssen. Der Ausschnitt beginnt unter den Dächern, Türme und Domspitzen liegen darüber.
    quer: { keyTop: -1.2, obenFrei: true, mitteBild: true, eimerAnteil: 0.47 },
    lineal: { x0: 45.2, x1: 48.4 },
    marken: [
      { text: 'Toilette', x: 31.2, d: 3.6, seite: 'links', art: 'hinweis', wann: 'immer' },
      { text: 'Grube', x: 33.8, d: 32, seite: 'links', art: 'hinweis', wann: 'aufloesung' },
      { text: 'Elbe', x: 70, d: py(1620), seite: 'mitte', art: 'ort', wann: 'immer' },
    ],
  };
}
