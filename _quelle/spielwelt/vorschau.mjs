// klasseSachsen · Ladezustand der Stationen.
// Gemessen 20.12.2026 (CPU 4× gedrosselt, 1,6 Mbit/s): die Station zeigte 2 bis 4 s nach dem ersten Bild nur die beige Bühne, weil das
// Minispiel erst nach station.js als Modulkette nachlädt und sein Szenenbild (bis 666 KB) erst danach anfordert.
// Darum (1) ab dem ersten Bild eine Ladeschicht mit der winzigen, unscharfen ersten Ansicht der Station (vorschau.json aus
// vorschau.py) und einem ruhigen Hinweis, bis Spiel und Szenenbild da sind (spielwelt/station.js blendet sie aus);
// (2) Modulkette und Szenenbilder gleich im Kopf vorladen, damit beides parallel statt nacheinander kommt.
import { existsSync, readFileSync } from 'node:fs';

const VORSCHAU = JSON.parse(readFileSync(new URL('./vorschau.json', import.meta.url), 'utf8'));
const SPIELE = new URL('../../app/spiele/', import.meta.url);

/* Szenenbilder je Station, die das Spiel als erstes Bild braucht (Netzprotokoll 20.12.2026); [Datei, media] */
const HOCH = '(orientation: portrait)';
const QUER = '(orientation: landscape)';
const SZENEN = {
  wasserpalais: [['wasserpalais']], kamelie: [['kamelienhaus'], ['kamelienhaus-beschlagen']], grubenschacht: [['grubenschacht']],
  burgbrunnen: [['burgbrunnen']], coselturm: [['coselturm', QUER], ['coselturm-hoch', HOCH]], bischofsburg: [['bischofsburg']],
  spielplatz: [['schlosspark']], schlosshof: [['burgberg-gelaende']], wappensaal: [['ratstisch', QUER], ['ratstisch-hoch', HOCH]],
  wendelstein: [['burgberg-elbe-quer', QUER], ['burgberg-elbe-quer-rechts', QUER], ['burgberg-elbe-hoch', HOCH]],
  porzellan: [['porzellanwerkstatt']],
};

/* Statische Importe und Weitergaben eines Minispiel-Moduls samt aller Folgemodule (nur ./… im Ordner spiele, auch daten/) */
function modulKette(start) {
  const fertig = [];
  const offen = [`${start}.js`];
  while (offen.length) {
    const datei = offen.shift();
    if (fertig.includes(datei) || !existsSync(new URL(datei, SPIELE))) continue;
    fertig.push(datei);
    const text = readFileSync(new URL(datei, SPIELE), 'utf8');
    for (const m of text.matchAll(/\b(?:from|import)\s+['"]\.\/([\w./-]+\.js)['"]/g)) offen.push(m[1]);
  }
  return fertig;
}

/** Kopfzeilen: Modulkette und Szenenbilder vorladen (hohe Priorität). */
export function ladenKopf(s) {
  const module = modulKette(s.spiel).map((d) => `<link rel="modulepreload" href="spiele/${d}">`);
  const bilder = (SZENEN[s.id] || []).map(([n, media]) => `<link rel="preload" as="image" href="bild/szene/${n}.webp" fetchpriority="high"${media ? ` media="${media}"` : ''}>`);
  return [...module, ...bilder].join('\n');
}

/** Ladeschicht über der Bühne: unscharfe erste Ansicht (quer, hoch, Tablet hoch) und ein Hinweis; ohne Skript nicht sichtbar. */
export function ladenSchicht(s) {
  const v = VORSCHAU.stationen[s.id] || {};
  const stil = [['quer', v.quer], ['hoch', v.hoch], ['tablet', v.tablet || v.hoch]].filter(([, u]) => u).map(([k, u]) => `--laden-${k}: url(${u})`).join('; ');
  return `<div class="sw-laden" data-station-laden style="${stil}"><span class="sw-laden-bild" aria-hidden="true"></span>
<p class="sw-laden-hinweis" role="status"><span class="sw-laden-punkte" aria-hidden="true"><i></i><i></i><i></i></span>Die Station lädt</p></div>`;
}

/** Hintergrund der Ortsprüfung: das Ortsbild winzig, bis das große geladen ist. */
export const ortBildStil = (ort) => (VORSCHAU.orte[ort] ? ` style="background-image: url(${VORSCHAU.orte[ort]})"` : '');
