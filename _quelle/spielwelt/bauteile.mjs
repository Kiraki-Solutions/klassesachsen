// klasseSachsen · Bauteile der Spielwelt: zusätzliche Symbole, Wahrzeichen der Orte, gezeichnete Sachsen-Karte.
// Farben nur über Variablen aus stil/erscheinungsbild.css (--karte-*, --emblem-*), damit beide Themen greifen.
import { SACHSEN } from './daten.mjs';

const SYMBOLE = {
  laut: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  ganz: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  liste: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  stopp: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M18 14h2M14 18h2v2h4v-3"/>',
  eichel: '<path d="M5 10.5c0-3 3.1-5 7-5s7 2 7 5z"/><path d="M6.5 10.5c0 5 2.5 9 5.5 9s5.5-4 5.5-9z"/><path d="M12 5.5V3"/>',
  geschosse: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
  schacht: '<path d="M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5"/>',
  schule: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l2-4M17 20l-2-4M7 9h6M7 12h4"/>',
};

export const symbole = () =>
  `<svg class="sr" aria-hidden="true" focusable="false">${Object.entries(SYMBOLE)
    .map(([n, p]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${p}</symbol>`).join('')}</svg>`;

/** Wahrzeichen je Ort (viewBox 0 0 120 100), gezeichnet im Stil der Karte: Tintenkontur, flache Flächen */
const EMBLEME = {
  albrechtsburg: `<path class="e-berg" d="M4 96c10-22 26-34 56-36 30 2 46 14 56 36z"/>
<path class="e-wand" d="M30 70V40h46v30z"/><path class="e-dach" d="M27 41l12-14h30l10 14z"/>
<path class="e-wand" d="M76 70V46h14v24z"/><path class="e-dunkel" d="M80 46l3-26 3 26z"/><path class="e-dunkel" d="M86 46l3-22 3 22z"/>
<path class="e-wand" d="M18 70V48h10v22z"/><path class="e-dach2" d="M16 49l7-13 7 13z"/>
<path class="e-fenster" d="M37 50h5v8h-5zM48 50h5v8h-5zM59 50h5v8h-5z"/>`,
  stolpen: `<path class="e-berg" d="M6 96c8-20 24-30 54-32 30 2 46 12 54 32z"/>
<path class="e-basalt" d="M26 96V70l6-3 6 3v26zM38 96V66l6-3 6 3v30zM50 96V63l6-3 6 3v33zM62 96V66l6-3 6 3v30zM74 96V70l6-3 6 3v26z"/>
<path class="e-wand" d="M47 64V30h16v34z"/><path class="e-dach" d="M44 31l11-21 11 21z"/>
<path class="e-fenster" d="M53 38h4v7h-4zM53 50h4v7h-4z"/>`,
  pillnitz: `<path class="e-wasser" d="M0 82c20-5 40 5 60 0s40-5 60 0v18H0z"/>
<path class="e-wand" d="M22 78V52h76v26z"/><path class="e-dach" d="M16 54c10-2 14-8 18-16h52c4 8 8 14 18 16z"/>
<path class="e-dach2" d="M44 40c4-1 6-4 8-9h16c2 5 4 8 8 9z"/>
<path class="e-fenster" d="M30 60h6v10h-6zM44 60h6v10h-6zM57 60h6v12h-6zM70 60h6v10h-6zM84 60h6v10h-6z"/>
<path class="e-boot" d="M84 90c4 3 18 3 24 0l-3-4H87z"/>`,
};

export const emblem = (id, klasse = 'sw-emblem') =>
  `<svg class="${klasse}" viewBox="0 0 120 100" aria-hidden="true" focusable="false">${EMBLEME[id]}</svg>`;

/** Gebirge, Wälder und Felsen als Schmuck (Kartenpunkte), Nachbarn als leise Beschriftung; vierter Wert: Ersatzlagen im selben Land,
    wenn Hasel davorsteht (karte.js namenKlemmen) */
const BERGE = [[360, 590], [420, 560], [480, 575], [545, 548], [610, 520], [668, 492], [300, 610]];
const WAELDER = [[330, 120], [365, 135], [345, 150], [830, 250], [860, 265], [845, 230], [255, 470], [740, 470]];
/* BAYERN weicht Hasel aus (spielwelt/karte.js namenKlemmen): Ersatzlagen zwischen ihrer Figur und der Grenze zu Tschechien
   (Linie durch 100,681 und 129,794), vom alten Platz nach rechts und unten; nie über die Grenze */
const BAYERN_LAGEN = [735, 750, 765, 780, 795, 805].flatMap((y) => [20, 32, 44, 50, 56, 62, 68, 74].filter((x) => x + 46 <= 100 + (y - 688) * 0.254 - 3).map((x) => [x, y]))
  .sort((a, b) => Math.hypot(a[0] - 20, a[1] - 735) - Math.hypot(b[0] - 20, b[1] - 735)).map((p) => p.join(',')).join(' ');
const NACHBARN = [
  ['BRANDENBURG', 640, 60], ['SACHSEN-ANHALT', 150, 40], ['THÜRINGEN', 70, 420], ['TSCHECHIEN', 560, 740], ['POLEN', 1120, 250], ['BAYERN', 20, 735, BAYERN_LAGEN],
];

/** Leben in der gemalten Welt (Karte, Burg): ein Wolkenschatten, Glitzern auf der Elbe, ein kleiner Vogelschwarm; mehr nie gleichzeitig.
    Lagen im Inhaltsmaß der Ebene [x, y] auf gemaltem Wasser (am Bild gemessen). Bewegung und Ruhe-Schalter: stil/spielwelt-karte.css */
const GLITZER = {
  sachsen: [[365, 95], [425, 180], [453, 211], [537, 300], [617, 352]],
  burg: [[294, 2026], [528, 1880], [1292, 1440], [2262, 1176], [4200, 2290]],
};
export const leben = (art) => `<div class="sw-leben sw-leben--${art}" aria-hidden="true"><span class="sw-wolkenschatten"></span>${GLITZER[art]
  .map(([x, y], i) => `<i class="sw-glitzer" style="left:${x}px;top:${y}px;--nr:${i}"></i>`).join('')}<span class="sw-schwarm"><i></i><i></i><i></i></span></div>`;

/* ausschnitt [x, y, b, h] in Kartenpunkten: Nahansicht eines Orts (Stationsbild), sonst ganze Karte */
export function sachsenSvg(ausschnitt) {
  const s = SACHSEN;
  const berge = BERGE.map(([x, y]) => `<g class="k-berg" transform="translate(${x} ${y})"><path d="M-26 14L0-22 26 14z"/><path class="k-schnee" d="M-8-11L0-22 8-11 3-8 0-12-4-8z"/></g>`).join('');
  const waelder = WAELDER.map(([x, y]) => `<g class="k-wald" transform="translate(${x} ${y})"><circle r="11"/><circle cx="14" cy="5" r="9"/><circle cx="-12" cy="6" r="8"/></g>`).join('');
  const staedte = Object.entries(s.staedte).filter(([n]) => n !== 'Bautzen').map(([n, [x, y]]) => {
    const rechts = ['Görlitz', 'Dresden'].includes(n);
    return `<g class="k-stadt"><circle cx="${x}" cy="${y}" r="6"/><text x="${rechts ? x - 12 : x + 12}" y="${y + 11}"${rechts ? ' text-anchor="end"' : ''}>${n}</text></g>`;
  }).join('');
  const nachbarn = NACHBARN.map(([n, x, y, lagen]) => `<text class="k-nachbar${lagen ? ' k-nachbar--eng' : ''}" x="${x}" y="${y}" text-anchor="middle"${lagen ? ` data-lagen="${lagen}"` : ''}>${n}</text>`).join('');
  const kopf = ausschnitt
    ? `<svg class="sw-sachsen sw-sachsen--nah" viewBox="${ausschnitt.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`
    : `<svg class="sw-sachsen" viewBox="0 0 ${s.breite} ${s.hoehe}" width="${s.breite}" height="${Math.round(s.hoehe)}" aria-hidden="true" focusable="false">`;
  return `${kopf}
<rect class="k-umland" x="-2000" y="-2000" width="5000" height="5000"/>
<image class="k-gemalt k-gemalt--gross" href="bild/karte/sachsen-gemalt.webp" x="-300" y="-210" width="1600" height="1200" preserveAspectRatio="xMidYMid meet"/>
<image class="k-gemalt k-gemalt--klein" href="bild/karte/sachsen-gemalt-2048.webp" x="-300" y="-210" width="1600" height="1200" preserveAspectRatio="xMidYMid meet"/>
${nachbarn}
<path class="k-land" d="${s.land}"/>
<text class="k-flussname" x="392" y="140" transform="rotate(68 392 140)">Elbe</text>
${staedte}
</svg>`;
}
