// klasseSachsen · Teil D: Bilder der Galeriewand und des Beispielbeitrags aus den Bauplänen rendern (dieselbe Regel wie im Browser).
// Ergebnis: app/bildbeitrag/galerie/galerie-1..4.webp (640 px), beitrag.webp (1024 px), statische Fassung ohne JavaScript,
// und <plan>.webp (640 px) für Lehrkraft und Redaktion (BEITRAGS_PLAENE in _quelle/verwaltung/daten.mjs).
// Aufruf (Repo-Wurzel, laufender statischer Server auf prototypen/klassesachsen):
//   node _quelle/bildbeitrag/galerie_bilder.mjs http://localhost:3377/app
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { BEITRAGS_PLAENE } from '../verwaltung/daten.mjs';

const basis = process.argv[2] || 'http://localhost:3377/app';
const ziel = new URL('../../app/bildbeitrag/galerie/', import.meta.url);
mkdirSync(ziel, { recursive: true });
const CHROMIUM = process.env.CHROMIUM_PFAD || undefined;
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
try {
  const seite = await browser.newPage();
  await seite.goto(`${basis}/freigabe.html`, { waitUntil: 'networkidle' });
  await seite.waitForFunction(() => window.klasseSachsenCollage && window.klasseSachsenItems);
  const bilder = await seite.evaluate(async (plaene) => {
    const C = window.klasseSachsenCollage, I = window.klasseSachsenItems;
    async function render(plan, S) {
      const b = await C.bilderLaden(plan);
      const c = document.createElement('canvas'); c.width = S; c.height = S;
      C.zeichnen(c.getContext('2d'), S, plan, b, { editor: false });
      return c.toDataURL('image/webp', 0.86).split(',')[1];
    }
    const aus = [];
    for (const g of I.galerie) aus.push(await render(C.ausKurzform(g), 640));
    aus.push(await render(I.beispielFertig, 1024));
    for (const k of Object.keys(plaene)) aus.push(await render(C.ausKurzform(plaene[k]), 640));
    return aus;
  }, BEITRAGS_PLAENE);
  const namen = [...Array(bilder.length - 1 - Object.keys(BEITRAGS_PLAENE).length).keys()].map((i) => `galerie-${i + 1}.webp`)
    .concat(['beitrag.webp'], Object.keys(BEITRAGS_PLAENE).map((k) => `${k}.webp`));
  bilder.forEach((b64, i) => {
    const name = namen[i];
    writeFileSync(new URL(name, ziel), Buffer.from(b64, 'base64'));
    console.log('Bild', name);
  });
} finally {
  await browser.close();
}
