// klasseSachsen · gezeichnete Bilder der Minispiele (eigene SVG-Zeichnungen, keine KI-Bilder).
// Farben nur über Klassen in minispiele.css (Variablen aus stil/erscheinungsbild.css), Kontur in Tinte.

/** Aufkleber der Fundstücke (Kreis 120 × 120, weißer Schnittrand kommt aus CSS). */
export const AUFKLEBER = {
  eimer: `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle class="ak-grund" cx="60" cy="60" r="56"/>
    <path class="ak-strich" d="M34 46c0-22 52-22 52 0" fill="none"/>
    <path class="ak-holz" d="M32 46h56l-7 50H39z"/>
    <path class="ak-holz-hell" d="M45 46h8l-1 50h-8zM67 46h8l-3 50h-8z"/>
    <path class="ak-band" d="M33.2 56h53.6l-1 7H34.2zM36 82h48l-.9 7H37z"/>
    <ellipse class="ak-dunkel" cx="60" cy="46" rx="28" ry="6"/>
    <path class="ak-kontur" d="M32 46h56l-7 50H39z M34 46c0-22 52-22 52 0" fill="none"/>
  </svg>`,
  bluete: `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle class="ak-grund" cx="60" cy="60" r="56"/>
    <path class="ak-bluete" d="M60 26c10 0 14 12 8 20 10-4 20 4 16 14 10 4 6 18-4 18 2 10-10 16-18 10-6 8-20 4-20-6-10 0-14-12-6-18-8-8-2-20 8-18-2-10 6-20 16-20z"/>
    <circle class="ak-bluete-mitte" cx="60" cy="60" r="10"/>
    <path class="ak-kontur" d="M60 26c10 0 14 12 8 20 10-4 20 4 16 14 10 4 6 18-4 18 2 10-10 16-18 10-6 8-20 4-20-6-10 0-14-12-6-18-8-8-2-20 8-18-2-10 6-20 16-20z" fill="none"/>
  </svg>`,
  kamelienhaus: `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle class="ak-grund" cx="60" cy="60" r="56"/>
    <path class="ak-holz-hell" d="M26 86V48h68v38z"/>
    <path class="ak-dunkel" d="M22 48l38-16 38 16z"/>
    <path class="ak-strich" d="M43 48v38M60 48v38M77 48v38M26 67h68"/>
    <circle class="ak-bluete" cx="52" cy="76" r="5"/><circle class="ak-bluete" cx="68" cy="72" r="5"/>
    <path class="ak-strich" d="M18 92h84M18 98h84"/>
    <path class="ak-kontur" d="M26 86V48h68v38z M22 48l38-16 38 16z" fill="none"/>
  </svg>`,
  felsen: `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle class="ak-grund" cx="60" cy="60" r="56"/>
    <path class="ak-fels" d="M16 92c8-18 14-30 26-36l14-10 16 4 14-6 12 10c6 10 8 22 8 38z"/>
    <path class="ak-fels-hell" d="M42 56l14-10 16 4 14-6 12 10-10 2-12-4-14 6-14-4z"/>
    <path class="ak-kontur" d="M16 92c8-18 14-30 26-36l14-10 16 4 14-6 12 10c6 10 8 22 8 38z" fill="none"/>
    <path class="ak-strich" d="M44 52V24M64 49V18M86 46V26" fill="none"/>
    <path class="ak-fahne-1" d="M44 24h16l-4 6 4 6H44z"/>
    <path class="ak-fahne-2" d="M64 18h16l-4 6 4 6H64z"/>
    <path class="ak-fahne-3" d="M86 26h14l-3 5 3 5H86z"/>
    <path class="ak-kontur" d="M44 24h16l-4 6 4 6H44zM64 18h16l-4 6 4 6H64zM86 26h14l-3 5 3 5H86z" fill="none"/>
  </svg>`,
  karte: `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle class="ak-grund" cx="60" cy="60" r="56"/>
    <g transform="rotate(-6 40 62)"><path class="ak-papier" d="M18 34h40l-4 8 5 7-6 8 5 9-5 8 4 8-4 8H18z"/>
      <path class="ak-fluss" d="M24 80c8-6 14-14 22-16" fill="none"/>
      <path class="ak-kontur" d="M18 34h40l-4 8 5 7-6 8 5 9-5 8 4 8-4 8H18z" fill="none"/></g>
    <g transform="rotate(7 80 60)"><path class="ak-papier" d="M64 30h40v60H64l4-8-4-8 5-8-5-9 6-8-5-7z"/>
      <path class="ak-fluss" d="M66 60c10-2 18 4 24 14 4 6 8 8 12 8" fill="none"/>
      <path class="ak-burg" d="M80 50v-8h3v3h3v-3h3v3h3v-3h3v8z"/>
      <path class="ak-kontur" d="M64 30h40v60H64l4-8-4-8 5-8-5-9 6-8-5-7z" fill="none"/></g>
  </svg>`,
  basalt: `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <circle class="ak-grund" cx="60" cy="60" r="56"/>
    <path class="ak-basalt" d="M30 40l10-6 10 6v54H30zM50 34l10-6 10 6v60H50zM70 42l10-6 10 6v52H70z"/>
    <path class="ak-basalt-hell" d="M30 40l10-6 10 6-10 6zM50 34l10-6 10 6-10 6zM70 42l10-6 10 6-10 6z"/>
    <path class="ak-kontur" d="M30 40l10-6 10 6v54H30zM50 34l10-6 10 6v60H50zM70 42l10-6 10 6v52H70zM30 40l10 6 10-6M50 34l10 6 10-6M70 42l10 6 10-6M40 46v48M60 40v54M80 48v46" fill="none"/>
  </svg>`,
};

/** Siegel-Zeichen der drei Herren (im 64er-Raster, Prägung auf dem Wachs). */
const ZEICHEN = {
  markgraf: '<path d="M20 44V26l4-3v-4h4v3h4v-3h4v3h4v-3h4v4l4 3v18z"/><path d="M28 44v-8a4 4 0 0 1 8 0v8"/><path d="M32 19v-8l8 3-8 3"/>',
  bischof: '<path d="M22 44c0-12 2-22 10-28 8 6 10 16 10 28z"/><path d="M32 16v28M25 30h14"/><path d="M46 46V18a4 4 0 1 0-4-4"/>',
  burggraf: '<circle cx="24" cy="30" r="8"/><circle cx="24" cy="30" r="3"/><path d="M32 30h16M42 30v6M47 30v5"/>',
};

export function siegelSvg(id) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path class="sg-wachs" d="M32 3l5 3.5 6-1 3.4 5 5.8 1.7.4 6 4.4 4.2-2 5.7 2 5.7-4.4 4.2-.4 6-5.8 1.7-3.4 5-6-1L32 61l-5-3.5-6 1-3.4-5-5.8-1.7-.4-6-4.4-4.2 2-5.7-2-5.7 4.4-4.2.4-6 5.8-1.7 3.4-5 6 1z"/>
    <circle class="sg-ring" cx="32" cy="32" r="21"/>
    <g class="sg-zeichen" fill="none">${ZEICHEN[id] || ''}</g>
  </svg>`;
}

// ---------- Karte der Leipziger Teilung 1485 (vereinfacht, eigene Zeichnung im Stil der App) ----------
// Lage: Städte und Flüsse nach geografischen Koordinaten (x = (Länge − 10°) · 80, y = 22 + (52,2° − Breite) · 127; Ausschnitt etwa
// 10–15° Ost, 50,2–52,2° Nord). Wittenberg 51,87/12,65 · Leipzig 51,34/12,37 · Meißen 51,16/13,47 · Dresden 51,05/13,74 · Gotha 50,95/10,70 ·
// Coburg 50,26/10,96; Elbe über Pirna, Dresden, Meißen, Riesa, Torgau, Wittenberg, Magdeburg; Saale über Jena, Naumburg, Halle bis Barby.
// Zuordnung (Belege, Abruf 17.12.2026):
//   Ernst: Kurfürstentum mit den Landen um Wittenberg und Gebiete im Süden Thüringens („Ernest kept the Saxon electoral title“,
//     „the Electoral lands around Wittenberg“, „several domains in southern parts of Thuringia“, en.wikipedia.org/wiki/Treaty_of_Leipzig);
//   Albrecht: alte Mark Meißen mit Meißen und Dresden, Gebiete im Norden Thüringens („rule over the old Margraviate of Meissen together
//     with various domains in northern parts of Thuringia“, ebd.; SäBi: „den östlichen Landesteil mit den Kerngebieten der alten Mark
//     Meißen“), Leipzig („fiel Leipzig zusammen mit den östlichen wettinischen Besitzungen der albertinischen Linie zu“,
//     de.wikipedia.org/wiki/Geschichte_der_Stadt_Leipzig).
// Vereinfacht: Die echten Grenzen waren zerstückelt (Streubesitz, gemeinsame Bergwerke); hier nur die drei großen Teile, Grenzlinien
// geglättet. Grenzverlauf eigene Annäherung, keine Vorlage abgezeichnet. Quellen auch in der Demo-Schublade von spiele/probe.html.
// Der Riss folgt den Grenzlinien: Ernsts zwei Teile (Norden um Wittenberg, Süden in Thüringen) lösen sich von Albrechts Teil.
const LK_GRENZE_SUED = 'M0 146L34 150 52 147 70 156 92 160 104 166 118 176 132 184 150 202 166 214 184 232 190 252 196 272 200 300';
const LK_GRENZE_NORD = 'M150 0L156 30 160 58 166 90 176 80 188 92 200 100 224 98 248 104 260 92 272 80 278 40 284 0';
const LK_LAND = {
  ernstSued: 'M34 150L52 147 70 156 92 160 104 166 118 176 132 184 150 202 166 214 184 232 190 252 196 272 40 272 30 220z',
  ernstNord: 'M166 90L176 80 188 92 200 100 224 98 248 104 260 92 272 80 268 52 244 38 214 34 186 40 164 52z',
  albrecht: 'M70 118L96 98 130 92 166 90 176 80 188 92 200 100 224 98 248 104 260 92 272 80 290 90 304 104 324 120 340 142 352 166 350 186 330 204 296 216 240 226 210 230 184 232 166 214 150 202 132 184 118 176 104 166 92 160 76 140z',
};
// Beschriftung liegt über den Teilen und wandert mit ihrem Teil (sonst zerschneidet der Riss die Namen)
const LK_OST_SCHRIFT = `
        <text class="lk-schrift lk-fluss-name" x="336" y="214">Elbe</text>
        <g class="lk-stadt"><circle cx="190" cy="131" r="4"/><circle cx="299" cy="168" r="4"/></g>
        <text class="lk-schrift lk-stadt-name" x="184" y="135" text-anchor="end">Leipzig</text>
        <text class="lk-schrift lk-stadt-name" x="305" y="183">Dresden</text>
        <g class="lk-ort"><path d="M264 154v-14h4v4h4v-4h4v4h4v-4h4v14z"/><path class="lk-ort-dach" d="M264 140l10-10 10 10"/></g>
        <text class="lk-schrift lk-meissen" x="290" y="150">Meißen</text>
        <g class="lk-rose" transform="translate(64 62)"><path d="M0-22 5 0 0 22-5 0z"/><path class="lk-rose-n" d="M0-22 5 0H-5z"/><text class="lk-schrift lk-klein" x="-6" y="-28">N</text></g>`;
const LK_WEST_SCHRIFT = `
        <g class="lk-stadt"><circle cx="212" cy="64" r="4"/></g>
        <text class="lk-schrift lk-stadt-name" x="212" y="56" text-anchor="middle">Wittenberg</text>`;
const LK_BLATT = `
        <path class="lk-papier" d="M24 26c60-10 130-6 176-8s110 2 176 10c6 70 8 160 0 246-70 8-140 6-196 6s-110 2-156-6c-8-80-8-168 0-248z"/>
        <path class="lk-rahmen" d="M35 37c58-8 124-6 166-7s102 2 160 9c5 64 7 150 0 226-64 7-132 5-186 5s-102 2-142-5c-7-74-7-156 2-228z"/>
        <path class="lk-land lk-land--ernst" d="${LK_LAND.ernstSued}"/>
        <path class="lk-land lk-land--ernst" d="${LK_LAND.ernstNord}"/>
        <path class="lk-land lk-land--albrecht" d="${LK_LAND.albrecht}"/>
        <path class="lk-huegel" d="M40 206l12-14 12 14M58 224l12-14 12 14M80 240l10-12 10 12M214 250l12-14 12 14M244 246l12-14 12 14M274 240l12-14 12 14M304 230l10-12 10 12"/>
        <path class="lk-fluss" d="M366 236C346 214 338 198 326 186S306 174 298 168 280 156 270 144 248 116 240 103 220 70 212 64 180 66 152 50 116 28 96 14"/>
        <path class="lk-fluss lk-fluss--klein" d="M152 266C142 238 130 210 128 184S142 162 145 155 156 128 158 113 150 70 150 50"/>`;

/** Karte der Leipziger Teilung 1485, vereinfacht (Belege oben): Ernsts Teile im Norden und Süden reißen von Albrechts Teil ab. */
export function landkarteSvg() {
  return `<svg class="lk" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="lk-west"><path d="${LK_GRENZE_SUED}L0 300z"/><path d="${LK_GRENZE_NORD}z"/></clipPath>
      <clipPath id="lk-ost" clip-rule="evenodd"><path clip-rule="evenodd" d="M0 0H400V300H0z${LK_GRENZE_SUED}L0 300z${LK_GRENZE_NORD}z"/></clipPath>
    </defs>
    <g class="lk-schatten">${LK_BLATT}</g>
    <g class="lk-teil lk-teil--west" clip-path="url(#lk-west)">${LK_BLATT}</g>
    <g class="lk-teil lk-teil--ost" clip-path="url(#lk-ost)">${LK_BLATT}</g>
    <g class="lk-teil lk-teil--west">${LK_WEST_SCHRIFT}</g>
    <g class="lk-teil lk-teil--ost">${LK_OST_SCHRIFT}</g>
    <path class="lk-riss" d="${LK_GRENZE_SUED}"/><path class="lk-riss" d="${LK_GRENZE_NORD}"/>
    <g class="lk-namen"><g class="lk-teil lk-teil--west"><text class="lk-schrift lk-name" x="52" y="252">Ernst</text><text class="lk-schrift lk-name lk-name--klein" x="232" y="92" text-anchor="middle">Ernst</text></g>
      <g class="lk-teil lk-teil--ost"><text class="lk-schrift lk-name" x="176" y="214">Albrecht</text></g></g>
  </svg>`;
}

/** Kleine Bildkarte der Wahl: geteilt oder ganz. */
export function wahlbildSvg(art) {
  const geteilt = art === 'geteilt';
  return `<svg class="wb" viewBox="0 0 200 130" aria-hidden="true" focusable="false">
    ${geteilt
    ? `<g transform="rotate(-5 56 66)"><path class="wb-papier" d="M16 18h80l-6 14 8 14-8 16 8 16-8 16 6 18H16z"/><path class="wb-kontur" d="M16 18h80l-6 14 8 14-8 16 8 16-8 16 6 18H16z"/></g>
       <g transform="rotate(5 146 64)"><path class="wb-papier" d="M108 16h80v96h-80l6-18-8-16 8-16-8-16 8-14z"/><path class="wb-kontur" d="M108 16h80v96h-80l6-18-8-16 8-16-8-16 8-14z"/></g>
       <path class="wb-krone" d="M38 62l6 10 8-14 8 14 6-10v18H38z"/><path class="wb-krone" d="M134 60l6 10 8-14 8 14 6-10v18h-28z"/>`
    : `<path class="wb-papier" d="M24 16h152v98H24z"/><path class="wb-kontur" d="M24 16h152v98H24z"/>
       <path class="wb-fluss" d="M150 112c-10-20-20-26-26-44s-20-30-24-52"/>
       <path class="wb-krone" d="M62 58l6 10 8-14 8 14 6-10v18H62z"/><path class="wb-krone" d="M110 58l6 10 8-14 8 14 6-10v18h-28z"/>
       <path class="wb-band" d="M58 84h84v10H58z"/>`}
  </svg>`;
}

/** Bildkarten der beiden Seiten und des Boten (200 × 130), klar verschieden:
 *  Rat von Ernst „Land teilen“: Blatt in zwei Stücke gerissen, je Stück eine Krone, Lücke dazwischen.
 *  Rat von Albrecht „Land bleibt ganz“: ein ganzes Blatt mit Elbe, zwei Kronen nebeneinander, ein Band darunter (wie Wahlkarte „Nicht teilen“).
 *  Bote: Brief mit Siegel. Nur Formen, keine Schrift im Bild. */
export function rolleSvg(art) {
  const inhalt = {
    ernst: `<g transform="rotate(-8 52 66)"><path class="wb-papier" d="M14 22h70l-7 14 9 14-9 16 9 16-9 16 7 14H14z"/>
      <path class="wb-kontur" d="M14 22h70l-7 14 9 14-9 16 9 16-9 16 7 14H14z"/>
      <path class="wb-krone" d="M30 56l6 11 9-15 9 15 6-11v20H30z"/></g>
      <g transform="rotate(8 148 64)"><path class="wb-papier" d="M116 20h70v92h-70l7-14-9-16 9-16-9-16 9-16z"/>
      <path class="wb-kontur" d="M116 20h70v92h-70l7-14-9-16 9-16-9-16 9-16z"/>
      <path class="wb-krone" d="M138 54l6 11 9-15 9 15 6-11v20h-30z"/></g>
      <path class="wb-riss" d="M100 12v8M100 30v8M100 48v8M100 66v8M100 84v8M100 102v8M100 120v6"/>`,
    albrecht: `<path class="wb-papier" d="M20 14h160v102H20z"/><path class="wb-kontur" d="M20 14h160v102H20z"/>
      <path class="wb-fluss" d="M160 114c-10-20-20-26-26-44s-18-32-22-54"/>
      <path class="wb-krone" d="M48 50l7 12 10-17 10 17 7-12v24H48z"/><path class="wb-krone" d="M96 50l7 12 10-17 10 17 7-12v24H96z"/>
      <path class="wb-band" d="M44 84h90v12H44z"/>`,
    bote: `<path class="wb-papier" d="M36 30h128v76H36z"/><path class="wb-kontur" d="M36 30h128v76H36z"/>
      <path class="wb-kontur" d="M36 30l64 44 64-44M36 106l46-36M164 106l-46-36"/>
      <circle class="wb-siegel" cx="100" cy="74" r="15"/><path class="wb-siegel-zeichen" d="M93 74h14M100 67v14"/>`,
  }[art] || '';
  return `<svg class="wb" viewBox="0 0 200 130" aria-hidden="true" focusable="false">${inhalt}</svg>`;
}
