// klasseSachsen · Schnittbilder der Schätzfrage als SVG (Meter: x nach Osten, y = Tiefe unter dem Startpunkt der Skala).
// Schacht Albrechtsburg: abstrakter Schnitt ohne Geschossnamen und ohne Dachform (Satteldach mit Gauben
// und „1./2. Keller“ waren nicht belegt). Belegt und gezeigt: Schacht 32 m, höchster und zugleich tiefster Raum, Grube für acht Toiletten
// (INHALTE-FAKTEN A43, A44); Ebenen und Wände schematisch. Gelände West–Ost aus dem DGM1 (Geodaten Sachsen). Brunnen Stolpen: schematisch, Tiefe rund 84 m (S11).
import { s } from './gemeinsam.js';
import { PROFIL } from './daten/burgberg.js';

const NULL_NHN = 164.3; // 3. OG, Fußboden

function grundDefs(id) {
  return s('defs', {},
    s('linearGradient', { id: `${id}-himmel`, x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', class: 'sz-himmel-oben' }), s('stop', { offset: '1', class: 'sz-himmel-unten' })),
    s('linearGradient', { id: `${id}-dunkel`, x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0', class: 'sz-dunkel-0' }), s('stop', { offset: '0.12', class: 'sz-dunkel-1' }), s('stop', { offset: '1', class: 'sz-dunkel-1' })),
    s('linearGradient', { id: `${id}-schacht`, x1: 0, y1: 0, x2: 1, y2: 0 },
      s('stop', { offset: '0', class: 'sz-schacht-rand' }), s('stop', { offset: '0.5', class: 'sz-schacht-mitte' }), s('stop', { offset: '1', class: 'sz-schacht-rand' })),
    s('pattern', { id: `${id}-quader`, width: 3, height: 1.4, patternUnits: 'userSpaceOnUse' },
      s('path', { class: 'sz-fuge', d: 'M0 0H3M0 .7H3M1.5 0V.7M0 .7V1.4M3 .7V1.4', 'vector-effect': 'non-scaling-stroke' })),
    s('pattern', { id: `${id}-ziegel`, width: 2, height: 1.1, patternUnits: 'userSpaceOnUse' },
      s('path', { class: 'sz-fuge-dach', d: 'M0 1.1H2M1 0V1.1', 'vector-effect': 'non-scaling-stroke' })),
  );
}

function wolke(x, y, k) {
  return s('path', { class: 'sz-wolke', 'vector-effect': 'non-scaling-stroke',
    d: `M${x} ${y}h${12 * k}a${2.6 * k} ${2.6 * k} 0 0 0-${3 * k}-${3.4 * k}a${3.4 * k} ${3.4 * k} 0 0 0-${6 * k}-${1.4 * k}a${2.6 * k} ${2.6 * k} 0 0 0-${4.4 * k} ${2.2 * k}a${2.2 * k} ${2.2 * k} 0 0 0 ${1.4 * k} ${2.6 * k}z` });
}

function linie(cls, d) {
  return s('path', { class: cls, d, 'vector-effect': 'non-scaling-stroke' });
}

/** Grubenschacht im Südflügel der Albrechtsburg. */
export function szeneSchacht(id, max) {
  const F = [-6, 0, 6, 12, 18, 25, 32];
  const X = { w0: 16, w1: 18.4, t0: 31.6, t1: 32.4, n1: 36.6, sch1: 39.4, o1: 44 };
  const svg = s('svg', { class: 'sz', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  svg.append(grundDefs(id));
  svg.append(s('rect', { x: -300, y: -120, width: 800, height: 300, fill: `url(#${id}-himmel)` }));
  svg.append(wolke(58, -16, 1.4), wolke(-18, -10, 1), wolke(110, -4, 1.2));

  // Gelände aus dem DGM-Profil (y = 60 m, West–Ost)
  const pkt = PROFIL.z.map((z, i) => [PROFIL.x0 + i * PROFIL.schritt, +(NULL_NHN - z).toFixed(2)]);
  const boden = `M${pkt[0][0]} 200L${pkt.map(([x, d]) => `${x} ${d}`).join('L')}L${pkt[pkt.length - 1][0]} 200Z`;
  svg.append(s('path', { class: 'sz-erde', d: boden }));
  for (const tiefer of [6, 13, 22, 34]) {
    svg.append(linie('sz-schicht', `M${pkt.filter(([x]) => x < X.w0 - 2 || x > X.o1 + 2).map(([x, d]) => `${x} ${d + tiefer + Math.sin(x / 9) * 0.8}`).join('L')}`));
  }
  // Steine im Fels: nur Bild, keine Aussage zur Gesteinsart; Lage in Metern unter dem Gelände
  const bodenBei = (x) => pkt.reduce((a, p) => (Math.abs(p[0] - x) < Math.abs(a[0] - x) ? p : a))[1];
  for (const [x, t, k] of [[-30, 7, 1.2], [-20, 17, 0.9], [-4, 12, 1], [8, 6, 0.8], [-36, 30, 1.4], [-12, 28, 1.1], [2, 36, 0.9], [-26, 44, 1], [-6, 50, 1.3], [12, 46, 1], [52, 8, 0.9], [62, 18, 1.2], [74, 9, 1], [58, 30, 1], [70, 38, 1.3], [80, 26, 0.9], [54, 48, 1.1], [76, 52, 1]]) {
    svg.append(s('ellipse', { class: 'sz-stein', cx: x, cy: bodenBei(x) + t, rx: 1.9 * k, ry: 1.2 * k, 'vector-effect': 'non-scaling-stroke' }));
  }
  const elbeD = NULL_NHN - 96.7;
  svg.append(s('rect', { class: 'sz-wasser', x: 210, y: elbeD, width: 200, height: 60 }));
  svg.append(linie('sz-gras', `M${pkt.filter(([x]) => x < X.w0 || x > X.o1).map(([x, d]) => `${x} ${d}`).join('L')}`));

  // Gebäude: Mauerwerk, Dach mit Zwerchhäusern, Räume mit Gewölbe, Aborte, Schacht
  const g = s('g', { class: 'sz-bau' });
  g.append(s('rect', { class: 'sz-mauer', x: X.w0 - 0.6, y: 32, width: X.o1 - X.w0 + 1.2, height: 2.6 }));
  g.append(s('rect', { class: 'sz-mauer', x: X.w0, y: F[0] - 0.4, width: X.o1 - X.w0, height: 32.4 + 0.4 - F[0] }));
  g.append(s('rect', { x: X.w0, y: F[0] - 0.4, width: X.o1 - X.w0, height: 39, fill: `url(#${id}-quader)`, opacity: 0.55 }));
  // oben nur eine Mauerkrone, keine Dachform (nicht belegt)
  g.append(s('rect', { class: 'sz-mauer', x: X.w0 - 0.6, y: F[0] - 1.6, width: X.o1 - X.w0 + 1.2, height: 1.4 }));
  g.append(linie('sz-kontur', `M${X.w0 - 0.6} ${F[0] - 0.2}V${F[0] - 1.6}H${X.o1 + 0.6}V${F[0] - 0.2}`));
  for (let i = 0; i < 6; i += 1) {
    const oben = F[i] + 0.8; const unten = F[i + 1];
    const keller = i >= 4;
    raum(g, X.w1, X.t0, oben, unten, keller ? 3.2 : 2.2);
    if (!keller) {
      g.append(s('rect', { class: 'sz-fenster', x: X.w0 + 0.3, y: oben + 1.2, width: 1.8, height: 2.6, rx: 0.9 }));
    }
  }
  // Abortkammern am Schacht (EG bis 3. OG, je ein Sitz im Schnitt sichtbar) und Schacht
  for (const fl of [0, 6, 12, 18]) {
    raum(g, X.t1, X.n1, fl - 3.4, fl, 1.2);
    g.append(s('rect', { class: 'sz-sitz', x: X.t1 + 0.6, y: fl - 1.25, width: X.n1 - X.t1 - 0.6, height: 0.5 }));
    g.append(s('rect', { class: 'sz-sitz-dunkel', x: X.t1 + 0.9, y: fl - 0.75, width: X.n1 - X.t1 - 0.9, height: 0.75 }));
    g.append(s('ellipse', { class: 'sz-loch', cx: X.n1 - 0.9, cy: fl - 1.0, rx: 0.6, ry: 0.18 }));
  }
  g.append(s('rect', { x: X.n1, y: F[0] + 0.8, width: X.sch1 - X.n1, height: 32 - F[0] - 0.8, fill: `url(#${id}-schacht)` }));
  g.append(s('rect', { class: 'sz-grube', x: X.t1, y: 29.2, width: X.sch1 - X.t1, height: 2.8 }));
  g.append(linie('sz-kontur', `M${X.w0} ${F[0]}V32.4H${X.o1}V${F[0]}`));
  svg.append(g);

  // Seil mit Rolle
  const seil = s('line', { class: 'sz-seil', x1: 38, y1: -4.4, x2: 38, y2: 0, 'vector-effect': 'non-scaling-stroke' });
  svg.append(s('circle', { class: 'sz-rolle', cx: 38, cy: -4.6, r: 0.8, 'vector-effect': 'non-scaling-stroke' }), seil);

  // Dunkel unter dem Hof, solange geschätzt wird
  const dunkel = s('rect', { class: 'sz-dunkelfeld', x: X.w0 - 2.5, y: 18.6, width: X.o1 - X.w0 + 4.2, height: max + 30, fill: `url(#${id}-dunkel)` });
  svg.append(dunkel);

  return {
    svg, seil, dunkel,
    schachtX: 38, seilOben: -4.4, mitteX: 27.5, links: 2, rechts: 54, keyTop: -3, keyBottom: max + 2,
    lineal: { x0: 45.2, x1: 48.4 },
    marken: [
      { text: 'Toilette', x: X.t0 - 1.4, d: -1.7, seite: 'links', art: 'hinweis', wann: 'immer' },
      { text: 'Grube', x: X.t1 - 0.2, d: 30.4, seite: 'links', art: 'hinweis', wann: 'aufloesung' },
      { text: 'Elbe', x: 226, d: elbeD - 2.2, seite: 'mitte', art: 'ort', wann: 'immer' },
      { text: 'Schlosshof', x: 3, d: 21, seite: 'mitte', art: 'ort', wann: 'immer' },
    ],
  };
}

function raum(g, x0, x1, oben, unten, wolbung) {
  const m = (x0 + x1) / 2;
  g.append(s('rect', { class: 'sz-raum', x: x0, y: oben, width: x1 - x0, height: unten - oben }));
  g.append(s('path', { class: 'sz-mauer', d: `M${x0} ${oben}V${oben + wolbung}Q${m} ${oben - wolbung * 0.35} ${x1} ${oben + wolbung}V${oben}Z` }));
  g.append(s('path', { class: 'sz-gewoelbe', d: `M${x0} ${oben + wolbung}Q${m} ${oben - wolbung * 0.35} ${x1} ${oben + wolbung}`, 'vector-effect': 'non-scaling-stroke' }));
  g.append(s('rect', { class: 'sz-boden', x: x0, y: unten - 0.35, width: x1 - x0, height: 0.35 }));
}

/** Kamelie Pillnitz (Höhe statt Tiefe): Boden bei y = max (Wert 0), Wert w liegt bei y = max − w. Krone 11,9 m breit,
 *  8,94 m hoch (P15); im Winter steht ein Haus auf Schienen über ihr, 13,20 m hoch (P16). Haus und Kamelie im selben Maßstab
 *  („Kamelie im Haus zeichnen, Höhe gegen Haus im Maßstab“): Die Kinder sehen die Pflanze durch das
 *  Glas und schätzen sie am Haus; das Glas blendet in der Auflösung aus (Klasse sz-dunkelfeld). */
export function szeneKamelie(id, max) {
  const B = max; // Boden
  const svg = s('svg', { class: 'sz', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  svg.append(grundDefs(id));
  svg.append(s('rect', { x: -300, y: -120, width: 800, height: B + 120, fill: `url(#${id}-himmel)` }));
  svg.append(wolke(44, 2, 1.1), wolke(-8, 5, 0.8), wolke(18, 0.5, 0.9));
  // Hintergrund, blass: Elbhang mit Weinbergen, Schloss mit geschwungenem Dach, Parkbäume (kein leerer Himmel)
  const fern = s('g', { class: 'sz-fern' });
  fern.append(s('path', { class: 'sz-fern-hang', d: `M-300 ${B - 6}C-40 ${B - 15} 10 ${B - 19} 40 ${B - 13}S90 ${B - 9} 500 ${B - 12}V${B}H-300Z` }));
  fern.append(s('rect', { class: 'sz-fern-bau', x: 36, y: B - 7.5, width: 22, height: 7.5 }));
  fern.append(s('path', { class: 'sz-fern-dach', d: `M34 ${B - 7.5}Q40 ${B - 8.4} 42 ${B - 11.5}Q47 ${B - 13} 52 ${B - 11.5}Q54 ${B - 8.4} 60 ${B - 7.5}Z` }));
  for (let x = 39; x < 57; x += 3) fern.append(s('rect', { class: 'sz-fern-fenster', x, y: B - 5.6, width: 1.2, height: 2.4 }));
  [[-4, 3.2], [3, 2.6], [30, 2.8], [62, 3.4], [68, 2.6]].forEach(([x, r]) => fern.append(s('circle', { class: 'sz-fern-baum', cx: x, cy: B - r * 1.2, r })));
  svg.append(fern);
  svg.append(s('rect', { class: 'sz-wiese', x: -300, y: B, width: 800, height: 60 }));
  svg.append(linie('sz-gras', `M-300 ${B}H500`));
  // Schienen, auf denen das Haus im Mai wegfährt
  svg.append(linie('sz-schiene', `M-6 ${B + 0.5}H52M-6 ${B + 1.3}H52`));
  for (let x = -5; x < 52; x += 2.4) svg.append(s('rect', { class: 'sz-schwelle', x, y: B + 0.2, width: 0.9, height: 1.4 }));
  // Kamelie: Stamm und Krone (11,9 m breit, 8,94 m hoch), rote Blüten
  const g = s('g', { class: 'sz-bau' });
  g.append(s('path', { class: 'sz-stamm', d: `M19 ${B}L19.4 ${B - 3.4}L18.2 ${B - 5.2}M20.4 ${B}L20.6 ${B - 3}L22.4 ${B - 4.8}`, 'vector-effect': 'non-scaling-stroke' }));
  const krone = `M14.05 ${B - 4.4}C13.6 ${B - 7.6} 17 ${B - 8.94} 20 ${B - 8.94}C23 ${B - 8.94} 26.4 ${B - 7.6} 25.95 ${B - 4.4}C25.7 ${B - 2.4} 22.6 ${B - 2.2} 20 ${B - 2.4}C17.4 ${B - 2.2} 14.3 ${B - 2.4} 14.05 ${B - 4.4}Z`;
  g.append(s('path', { class: 'sz-krone', d: krone }));
  g.append(linie('sz-kontur', krone));
  for (const [x, y] of [[16, 4.6], [18, 7.2], [20.6, 8], [23.4, 6.8], [24.8, 4.4], [17.2, 3.4], [21.6, 5.2], [19, 5.8], [22.8, 3.2], [15.4, 6.2]]) {
    g.append(s('circle', { class: 'sz-bluete', cx: x, cy: B - y, r: 0.42, 'vector-effect': 'non-scaling-stroke' }));
  }
  svg.append(g);
  // Haus über der Kamelie (schematisch): verdeckt sie beim Schätzen
  const haus = s('g', { class: 'sz-dunkelfeld sz-haus' });
  // Haus 13,20 m hoch bis zum First (P16): Wand bis 11,2 m, Dach bis 13,2 m
  const W = B - 11.2; const FIRST = B - 13.2;
  haus.append(s('rect', { class: 'sz-haus-wand', x: 12.4, y: W, width: 15.2, height: 11.2 }));
  haus.append(s('path', { class: 'sz-haus-dach', d: `M11.6 ${W}L20 ${FIRST}L28.4 ${W}Z` }));
  const sprossen = [];
  for (let x = 14.9; x < 27.6; x += 2.5) sprossen.push(`M${x} ${W}V${B}`);
  for (let y = W + 2.8; y < B; y += 2.8) sprossen.push(`M12.4 ${y}H27.6`);
  haus.append(linie('sz-haus-sprosse', sprossen.join('')));
  haus.append(linie('sz-kontur', `M12.4 ${B}V${W}H27.6V${B}M11.6 ${W}L20 ${FIRST}L28.4 ${W}`));
  svg.append(haus);
  // Maßband von der Wiese bis zur Marke
  const seil = s('line', { class: 'sz-massband', x1: 29.2, y1: B, x2: 29.2, y2: B, 'vector-effect': 'non-scaling-stroke' });
  svg.append(seil);
  return {
    svg, seil, dunkel: haus,
    seilZu: (y) => seil.setAttribute('y2', String(Math.min(B, y))),
    schachtX: 29.2, seilOben: 0, mitteX: 24, links: 8, rechts: 40, keyTop: -1.5, keyBottom: B + 2.5,
    lineal: { x0: 31.4, x1: 34.6 },
    marken: [
      { text: 'Haus 13,2 m', x: 20, d: B - 14.4, seite: 'mitte', art: 'hinweis', wann: 'immer' },
      { text: 'Schienen', x: 20, d: B + 2.2, seite: 'mitte', art: 'ort', wann: 'immer' },
      { text: 'Kamelie', x: 20, d: B - 1.2, seite: 'mitte', art: 'hinweis', wann: 'immer' },
    ],
  };
}

/** Burgbrunnen Stolpen: Brunnenhaus, Schacht durch Basaltsäulen, Wasser unten. */
export function szeneBrunnen(id, max) {
  const svg = s('svg', { class: 'sz', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'none' });
  svg.append(grundDefs(id));
  svg.append(s('rect', { x: -300, y: -160, width: 800, height: 170, fill: `url(#${id}-himmel)` }));
  svg.append(wolke(40, -14, 1.6), wolke(-14, -8, 1.1));
  svg.append(s('rect', { class: 'sz-basalt', x: -300, y: 0, width: 800, height: max + 80 }));
  const saeulen = [];
  for (let x = -60; x < 120; x += 2.2) {
    saeulen.push(`M${x} 0.6V${max + 80}`);
    for (let y = 4 + ((x * 7) % 9 + 9) % 9; y < max + 70; y += 9 + ((x * 3) % 5 + 5) % 5) saeulen.push(`M${x} ${y}h2.2`);
  }
  svg.append(linie('sz-saeule', saeulen.join('')));
  svg.append(linie('sz-gras', 'M-300 0H500'));
  const g = s('g', { class: 'sz-bau' });
  g.append(s('rect', { class: 'sz-mauer', x: 14.5, y: -1.4, width: 11, height: 1.4 }));
  g.append(s('rect', { class: 'sz-holz', x: 15.4, y: -7.4, width: 0.8, height: 6 }), s('rect', { class: 'sz-holz', x: 23.8, y: -7.4, width: 0.8, height: 6 }));
  g.append(s('path', { class: 'sz-dach', d: 'M13 -7.2L20 -11.8L27 -7.2Z' }));
  g.append(linie('sz-kontur', 'M13 -7.2L20 -11.8L27 -7.2Z M14.5 0V-1.4H25.5V0'));
  g.append(s('rect', { x: 18.5, y: 0, width: 3, height: 84, fill: `url(#${id}-schacht)` }));
  g.append(s('rect', { class: 'sz-wasser', x: 18.5, y: 81.6, width: 3, height: 2.4 }));
  svg.append(g);
  const seil = s('line', { class: 'sz-seil', x1: 20, y1: -5.2, x2: 20, y2: 0, 'vector-effect': 'non-scaling-stroke' });
  svg.append(s('circle', { class: 'sz-rolle', cx: 20, cy: -5.4, r: 1, 'vector-effect': 'non-scaling-stroke' }), seil);
  const dunkel = s('rect', { class: 'sz-dunkelfeld', x: 15, y: 8, width: 10, height: max + 40, fill: `url(#${id}-dunkel)` });
  svg.append(dunkel);
  return {
    svg, seil, dunkel,
    schachtX: 20, seilOben: -5.2, mitteX: 24, links: 6, rechts: 40, keyTop: -3, keyBottom: max + 2,
    lineal: { x0: 27, x1: 30.4 },
    marken: [
      { text: 'Brunnenrand', x: 14, d: -0.6, seite: 'links', art: 'hinweis', wann: 'immer' },
      { text: 'Basalt', x: 8, d: 14, seite: 'links', art: 'ort', wann: 'immer' },
      { text: 'Wasser', x: 18, d: 83, seite: 'links', art: 'hinweis', wann: 'aufloesung' },
    ],
  };
}
