// klasseSachsen · Die elf kleinen Spielbilder der Seite „Lernziele“ (bild/verwaltung/spiel-<station>.webp, 480 × 300).
// Nimmt jede Station aus app/ im Browser auf (1440 × 900, eigener kleiner Server, kein Dev-Server nötig) und schneidet das Bild zu.
// Nach jeder Änderung an einer Station neu laufen lassen, danach _quelle/robust.mjs.
// Aufruf (Repo-Wurzel):
//   node _quelle/verwaltung/spielbilder.mjs
// Schalter: --nur porzellan,kamelie (nur diese) · --ziel <ordner> (Probe, app/ bleibt unberührt) · --voll <ordner> (ganze Ansichten als JPG dazu)
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '../../app');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ZIEL = arg('--ziel') || join(APP, 'bild/verwaltung'), VOLL = arg('--voll'), NUR = arg('--nur');
const CHROMIUM = process.env.CHROMIUM_PFAD || undefined;

// Ausschnitt in px der Ansicht 1440 × 900: links, oben, Breite (Höhe = Breite × 5/8).
// gemaelde: true zeigt nur das gemalte Bild; das Brett mit den Sätzen wäre in der kleinen Kachel nicht lesbar.
const AUSSCHNITTE = {
  schlosshof: { x: 60, y: 232, b: 940 }, grubenschacht: { x: 430, y: 80, b: 800 }, wappensaal: { x: 30, y: 130, b: 960 },
  wendelstein: { x: 180, y: 96, b: 820 }, porzellan: { x: 0, y: 0, b: 1440, gemaelde: true },
  burgbrunnen: { x: 420, y: 60, b: 800 }, coselturm: { x: 110, y: 92, b: 900 }, bischofsburg: { x: 290, y: 94, b: 730 },
  kamelie: { x: 120, y: 130, b: 960 }, wasserpalais: { x: 0, y: 0, b: 1440, gemaelde: true }, spielplatz: { x: 150, y: 320, b: 800 },
};
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

const server = createServer((frage, antwort) => {
  const datei = join(APP, decodeURIComponent(new URL(frage.url, 'http://x').pathname));
  if (!datei.startsWith(APP) || !existsSync(datei) || statSync(datei).isDirectory()) { antwort.writeHead(404); antwort.end(); return; }
  antwort.writeHead(200, { 'Content-Type': MIME[extname(datei)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  antwort.end(readFileSync(datei));
});
await new Promise((fertig) => server.listen(0, '127.0.0.1', fertig));
const BASIS = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

/** PNG der Ansicht im Browser zuschneiden und als WebP zurückgeben (kein Zusatzpaket) */
const alsWebp = (seite, png, breite, hoehe) => seite.evaluate(async ([daten, b, h]) => {
  const bild = new Image(); bild.src = `data:image/png;base64,${daten}`; await bild.decode();
  const flaeche = Object.assign(document.createElement('canvas'), { width: b, height: h });
  const stift = flaeche.getContext('2d'); stift.imageSmoothingQuality = 'high'; stift.drawImage(bild, 0, 0, b, h);
  return flaeche.toDataURL('image/webp', 0.84).split(',')[1];
}, [png.toString('base64'), breite, hoehe]);

async function aufnehmen(id, a) {
  const kontext = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  try {
    const seite = await kontext.newPage();
    const datei = id === 'grubenschacht' ? 'station.html' : `station-${id}.html`;
    const antwort = await seite.goto(`${BASIS}${datei}?von=klassenzimmer`, { waitUntil: 'networkidle', timeout: 45000 });
    if (!antwort || antwort.status() !== 200) throw new Error(`${datei}: HTTP ${antwort && antwort.status()}`);
    await seite.evaluate(() => document.fonts.ready);
    if (a.gemaelde) await seite.addStyleTag({ content: 'body * { visibility: hidden !important; } .zo-grund, .zo-grund img { visibility: visible !important; }' });
    await seite.waitForTimeout(700);
    if (VOLL) await seite.screenshot({ path: join(VOLL, `${id}.jpg`), type: 'jpeg', quality: 80 });
    const png = await seite.screenshot({ clip: { x: a.x, y: a.y, width: a.b, height: a.b * 0.625 } });
    const webp = Buffer.from(await alsWebp(seite, png, 480, 300), 'base64');
    if (webp.length < 5000) throw new Error(`${id}: Bild fast leer (${webp.length} Byte)`);
    writeFileSync(join(ZIEL, `spiel-${id}.webp`), webp);
    console.log(`spiel-${id}.webp  ${(webp.length / 1024).toFixed(1)} KB`);
  } finally { await kontext.close(); }
}

for (const ordner of [ZIEL, VOLL]) if (ordner) mkdirSync(ordner, { recursive: true });
const liste = Object.entries(AUSSCHNITTE).filter(([id]) => !NUR || NUR.split(',').includes(id));
const fehler = [];
for (const [id, a] of liste) { try { await aufnehmen(id, a); } catch (f) { fehler.push(`${id}: ${f.message}`); } }
await browser.close(); server.close();
console.log(`${liste.length - fehler.length} von ${liste.length} Spielbildern geschrieben nach ${ZIEL}`);
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
