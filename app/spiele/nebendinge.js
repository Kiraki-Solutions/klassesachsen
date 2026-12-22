// klasseSachsen · Kleine Überraschungen im Suchbild: Nebendinge im gemalten Bild antworten mit einer kurzen Bewegung (Runde H2, 20.12.2026).
// Licht in gemalten Fenstern, Rauch, Vögel, Blätter, Tropfen: kleine Zeichnungen mit der Linie des Bilds, kein eigenes Bild, keine Punkte.
// Sie liegen als Kinder im Suchbild und rechnen in Prozent des Bilds; so wandern sie mit, wenn es sich verschiebt. Bewegung nur über
// transform und opacity (suchen-zuordnen.css, .nb-*); bei ruhiger Bewegung steht die Zeichnung still da.
import { h, s } from './gemeinsam.js';

export const NEBENDING_MS = 2600; // so lange bleibt die Zeichnung, wie die Antwort daneben

const VOGEL = ['M-15 3 L-25 -1 L-23 6 L-14 7 Q-2 14 9 5 Q14 5 19 2 L12 -2 Q8 -8 1 -5 Q-8 -4 -15 3 Z', 'M-8 2 Q-17 -11 -13 -27 Q1 -19 6 -1 Z'];
const BLATT = 'M-13 3 Q-7 -9 13 -6 Q7 9 -13 3 Z M-13 3 L-19 6 M-13 3 Q-2 2 6 -2';
const WOLKE = 'M-10 6 Q-17 4 -13 -3 Q-12 -10 -4 -9 Q2 -15 8 -8 Q16 -7 13 1 Q14 8 6 7 Q-2 11 -10 6 Z';
const TROPFEN = 'M0 -10 Q9 3 5 7 Q0 11 -5 7 Q-9 3 0 -10 Z';

/** Teile je Art: Platz im Feld 100 × 100, Weg (dx, dy), Drehung, Größe, Verzögerung in ms. Steigendes beginnt unten, Tropfen oben. */
const TEILE = {
  voegel: [[44, 80, -20, -58, -8, 1, 0], [58, 86, 26, -70, 6, 0.85, 120]],
  rauch: [[50, 92, 2, -22, 0, 0.62, 0], [51, 92, 9, -46, 8, 0.95, 220], [50, 92, 3, -72, -6, 1.3, 440]],
  blaetter: [[30, 88, -18, -46, -150, 1, 0], [46, 92, -4, -70, 170, 1.1, 60], [58, 90, 12, -52, 220, 0.9, 120], [70, 92, 20, -34, -200, 1, 40], [52, 86, 26, -66, 140, 0.8, 180]],
  tropfen: [[28, 10, 0, 62, 0, 0.8, 0], [50, 8, 0, 76, 0, 1, 160], [70, 12, 0, 58, 0, 0.85, 320]],
};
const teilForm = { rauch: WOLKE, blaetter: BLATT, tropfen: TROPFEN };

function zeichnung(art) {
  const feld = s('svg', { class: `nb-feld nb-${art}`, viewBox: '0 0 100 100', focusable: 'false' });
  TEILE[art].forEach(([x, y, dx, dy, dreh, gross, warten], i) => {
    const form = art === 'voegel'
      ? s('g', { class: i % 2 ? 'nb-form nb-form--gespiegelt' : 'nb-form' }, s('path', { d: VOGEL[0] }), s('path', { class: 'nb-fluegel', d: VOGEL[1] }), s('circle', { class: 'nb-auge', cx: 11, cy: 0, r: 1.5 }))
      : s('path', { class: 'nb-form', d: teilForm[art] });
    const weg = s('g', { class: 'nb-weg' }, form);
    const setze = (name, wert) => weg.style.setProperty(name, wert);
    setze('--dx', `${dx}px`); setze('--dy', `${dy}px`); setze('--dreh', `${dreh}deg`); setze('--gross', String(gross)); setze('--warten', `${warten}ms`);
    feld.append(s('g', { transform: `translate(${x} ${y})` }, weg));
  });
  return feld;
}

/** Element zum Nebending n (art, ort: [Mitte x, Ansatz y, Breite] oder fenster: [[x, y, b, h], …], alles in Prozent des Bilds). */
export function nebending(n, lage, still) {
  const huelle = h('div', { class: `nb${still ? ' nb--still' : ''}`, 'aria-hidden': 'true' });
  if (n.fenster) {
    n.fenster[lage].forEach(([x, y, b, hoch], i) => {
      const licht = h('span', { class: 'nb-licht' });
      Object.assign(licht.style, { left: `${x}%`, top: `${y}%`, width: `${b}%`, height: `${hoch}%` });
      licht.style.setProperty('--warten', `${(i * 90) % 400}ms`);
      huelle.append(licht);
    });
    return huelle;
  }
  const [x, y, breite] = n.ort[lage];
  const kasten = h('div', { class: `nb-kasten${n.art === 'tropfen' ? ' nb-kasten--faellt' : ''}` }, zeichnung(n.art));
  Object.assign(kasten.style, { left: `${x}%`, top: `${y}%`, width: `${breite}%` });
  huelle.append(kasten);
  return huelle;
}
