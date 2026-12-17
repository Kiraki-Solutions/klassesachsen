// klasseSachsen · Abgleich der Lese-Ampel im Browser (app/stil/lesbarkeit.js) gegen das Prüfskript im Arbeitsordner KS_ARBEITSORDNER (nicht im Repo)
// (Prototyp/docs/skripte/lesbarkeit.py). Aufruf aus der Repo-Wurzel: node _quelle/verwaltung/lesbarkeit_abgleich.mjs
// Exit 0: alle Messwerte und Ampeln gleich; Exit 1: Abweichung (Liste); Ergebnis zusätzlich als JSON neben dem Bericht C.
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const V = process.env.KS_ARBEITSORDNER;
if (!V) { console.error('KS_ARBEITSORDNER setzen (Ordner mit Prototyp/docs/skripte/lesbarkeit.py)'); process.exit(2); }
const SKRIPT = `${V}/Prototyp/docs/skripte/lesbarkeit.py`;
const JS = fileURLToPath(new URL('../../app/stil/lesbarkeit.js', import.meta.url));

const TEXTE = [
  'Der höchste Raum des Schlosses ist zugleich der tiefste: 32 Meter. Er war die gemeinsame Grube für acht Toiletten. Von allen Sitzen fiel alles frei bis zur Sohle. So baute man vor über 500 Jahren.',
  'Das Haus, in dem die berühmte Kamelie den ganzen Winter über geschützt vor der Kälte steht, brennt mitten in einer eisigen Winternacht lichterloh. Löscht ihr mit Wasser?',
  'Die Gruppe verifiziert den Quest-Ort mittels QR-Code-Scan, woraufhin die ortsgebundenen Minigames freigeschaltet werden und der Fortschritt mit dem Server synchronisiert wird.',
  'Am 16. Dezember ist z. B. Schule. Wir gehen los! Wer ist dran? 1485 teilten Ernst und Albrecht ihr Land… Meißen kam zu Albrecht.',
];
const FELDER = ['saetze', 'woerter', 'zahlen', 'silben', 'laengster_satz', 'woerter_je_satz', 'anteil_3_silben',
  'anteil_ueber_6_buchstaben', 'anteil_einsilbig', 'silben_je_wort', 'lix', 'wstf1', 'amstad', 'lange_woerter'];

const ctx = { globalThis: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(JS, 'utf8'), ctx);
const L = ctx.klasseSachsenLesbarkeit;

const ergebnis = { stand: new Date().toISOString(), texte: [], abweichungen: [] };
for (const ziel of ['spiel', 'einfach']) {
  const args = ['-I', SKRIPT, '--json', '--ziel', ziel, ...TEXTE.flatMap((t) => ['--text', t])];
  const py = spawnSync('python', args, { encoding: 'utf8' });
  const soll = JSON.parse(py.stdout);
  TEXTE.forEach((t, i) => {
    const s = soll[`text ${i + 1}`];
    const ist = L.messen(t);
    const ampel = L.pruefen(ist, ziel);
    for (const f of FELDER) {
      if (JSON.stringify(s[f]) !== JSON.stringify(ist[f])) ergebnis.abweichungen.push({ text: i + 1, ziel, feld: f, skript: s[f], browser: ist[f] });
    }
    for (const k of Object.keys(s.ampel)) {
      if (s.ampel[k] !== ampel[k]) ergebnis.abweichungen.push({ text: i + 1, ziel, feld: `ampel.${k}`, skript: s.ampel[k], browser: ampel[k] });
    }
    if (ziel === 'spiel') ergebnis.texte.push({ text: t, skript: Object.fromEntries(FELDER.map((f) => [f, s[f]])) });
    const tz = ergebnis.texte[i];
    tz[`ampel_${ziel}`] = { skript: s.ampel, browser: ampel };
  });
}
writeFileSync(`${V}/Prototyp/docs/lesbarkeit-abgleich-verwaltung.json`, JSON.stringify(ergebnis, null, 1), 'utf8');
if (ergebnis.abweichungen.length) {
  console.log(`Abweichungen: ${ergebnis.abweichungen.length}`);
  for (const a of ergebnis.abweichungen) console.log(JSON.stringify(a));
  process.exit(1);
}
console.log(`Abgleich gleich: ${TEXTE.length} Texte × 2 Ziele, ${FELDER.length} Messwerte und 5 Ampeln je Text`);
