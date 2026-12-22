// klasseSachsen · Nachlauf „Robustheit“ nach _quelle/bauen.mjs (idempotent, beliebig oft):
// 1. Offline-Kern: schreibt die Liste aller Besucherdateien in app/sw.js (zwischen KERN-ANFANG und KERN-ENDE) und eine Fassung
// aus dem Inhalt; ändert sich eine Datei, erkennt der Browser eine neue Fassung.
// 2. Jede Seite: Stil für Handy quer (stil/quer.css), Web-App-Manifest (manifest.webmanifest, installierbar als PWA, 17.12.2026),
// <noscript>-Hinweis, Geräteprüfung und Fassungshinweis (stil/geraet.js, stil/robust.css).
// 3. Vorlese-Ton (21.12.2026): jede Seite mit Vorlesen lädt stil/vorlese-ton.js (Aufnahmen der KI-Stimme für alle drei Vorlese-Wege).
// Die Aufnahmen (ton/<schluessel>.mp3/.json, _quelle/vorlesen/ton_alle.py) stehen NICHT im Offline-Kern: sw.js speichert jede beim
// ersten Abspielen; im Kern steht nur ton/index.json. Die alten Bildbeitrag-Töne (bildbeitrag/ton/) nutzt keine Seite mehr.
// Aufruf: wird am Ende von _quelle/bauen.mjs geladen; allein: node _quelle/robust.mjs
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../app/', import.meta.url));

/* Auswahl und „Alle Bildschirme“ (_quelle/rundgang/): nur für die Vorführung, mit Netz; die Aufnahmen sind zu groß für den Offline-Kern.
   Beide Seiten gehen auch ohne JavaScript und gehören nicht zum Spiel: kein Spielhinweis, keine Geräteprüfung. */
const NUR_JURY = [/^rundgang\.html$/, /^willkommen\.html$/, /^stil\/rundgang\./, /^bild\/rundgang\//];
/* Was Besucher ohne Netz brauchen. Redaktion und Prüfseiten bleiben draußen (Arbeitsbereich, nur mit Netz). */
const NICHT = [...NUR_JURY, /^redaktion/, /^spiele\/probe/, /^stil\/verwaltung/, /^bild\/verwaltung\//, /^stil\/lese-ampel/, /^stil\/lesbarkeit/,
  /\.txt$/, /\.md$/, /^sw\.js$/, /^bildbeitrag\/ton\//, /^ton\/(?!index\.json$)/];
const ENDUNGEN = /\.(html|css|js|json|webp|png|svg|woff2|mp3|webmanifest)$/;

function alleDateien(ordner) {
  const aus = [];
  for (const name of readdirSync(ordner)) {
    const pfad = join(ordner, name);
    if (statSync(pfad).isDirectory()) aus.push(...alleDateien(pfad));
    else aus.push(relative(APP, pfad).replace(/\\/g, '/'));
  }
  return aus;
}

/* Die Lehrkraft-Seiten gehören zum Besucherweg (Projekttag ohne Netz): alles, was sie laden, bleibt im Kern,
   auch wenn es unter NICHT fällt (z. B. stil/verwaltung*.css/js). */
function lehrkraftBedarf() {
  const bedarf = new Set();
  for (const d of readdirSync(APP).filter((n) => /^lehrkraft.*\.html$/.test(n))) {
    const html = readFileSync(join(APP, d), 'utf8');
    for (const m of html.matchAll(/(?:src|href)="([^"#?:]+)/g)) bedarf.add(m[1]);
  }
  return bedarf;
}

/* Jedes Bild, das eine Besucherseite, ihr Stil oder ihr Skript nennt (src, srcset, url(), Pfad in Anführungszeichen), gehört in den
   Offline-Kern, auch wenn sein Ordner unter NICHT fällt: die Ortsbilder der Spielbühnen liegen in bild/verwaltung/ und stehen in
   spiele/inhalte.js (20.12.2026: ohne Netz fehlte in 5 von 11 Stationen das Spielbild). Karte Bild → Dateien, die es nennen. */
const ARBEITSBEREICH = [...NUR_JURY, /^redaktion/, /^spiele\/probe/, /^stil\/verwaltung/, /^sw\.js$/];
function bildBedarf(dateien) {
  const bedarf = new Map();
  for (const d of dateien.filter((p) => /\.(html|css|js)$/.test(p) && !ARBEITSBEREICH.some((re) => re.test(p)))) {
    const text = readFileSync(join(APP, d), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const m of text.matchAll(/(?:\.\.?\/)*bild\/[\w./-]+\.(?:webp|png|svg|jpe?g)/g)) {
      const bild = m[0].replace(/^(?:\.\.?\/)+/, '');
      if (!bedarf.has(bild)) bedarf.set(bild, new Set());
      bedarf.get(bild).add(d);
    }
  }
  return bedarf;
}

/* Sperre: der Bau bricht ab, wenn ein von einer Besucherseite gebrauchtes Bild nicht im geschriebenen Offline-Kern steht oder fehlt. */
function kernPruefen(bilder) {
  const sw = readFileSync(join(APP, 'sw.js'), 'utf8');
  const block = /\/\/ KERN-ANFANG[\s\S]*?\/\/ KERN-ENDE/.exec(sw);
  const kern = new Set([...(block ? block[0] : '').matchAll(/'([^']+)'/g)].map((m) => m[1]));
  const fehler = [...bilder].filter(([bild]) => !kern.has(bild))
    .map(([bild, von]) => `  ${bild}${existsSync(join(APP, bild)) ? '' : ' (Datei gibt es nicht)'} – gebraucht von ${[...von].slice(0, 4).join(', ')}`);
  if (fehler.length) throw new Error(`Offline-Kern unvollständig, ohne Netz fehlen ${fehler.length} Bilder:\n${fehler.join('\n')}`);
  return bilder.size;
}

function kernSchreiben() {
  const bedarf = lehrkraftBedarf();
  const dateien = alleDateien(APP);
  const bilder = bildBedarf(dateien);
  for (const bild of bilder.keys()) bedarf.add(bild);
  const liste = dateien
    .filter((p) => ENDUNGEN.test(p) && (bedarf.has(p) || !NICHT.some((re) => re.test(p))) && p !== 'sw.js').sort();
  const hash = createHash('sha256');
  for (const p of liste) hash.update(p).update(readFileSync(join(APP, p)));
  const fassung = hash.digest('hex').slice(0, 10);
  /* Stand der Vorlese-Aufnahmen (ton_alle.py): ändert er sich, legt sw.js einen neuen Tonspeicher an und löscht den alten */
  const ton = JSON.parse(readFileSync(join(APP, 'ton', 'index.json'), 'utf8')).fassung || 'alt';
  const swPfad = join(APP, 'sw.js');
  const sw = readFileSync(swPfad, 'utf8');
  const zeilen = [];
  for (let i = 0; i < liste.length; i += 4) zeilen.push('  ' + liste.slice(i, i + 4).map((p) => `'${p}'`).join(', ') + ',');
  const block = `// KERN-ANFANG (erzeugt von _quelle/robust.mjs, nicht von Hand ändern)\nvar FASSUNG = '${fassung}';\nvar TON_FASSUNG = '${ton}';\nvar KERN = [\n  './',\n${zeilen.join('\n')}\n];\n// KERN-ENDE`;
  const neu = sw.replace(/\/\/ KERN-ANFANG[\s\S]*?\/\/ KERN-ENDE/, block);
  if (neu === sw && !sw.includes(block)) throw new Error('sw.js: Marken KERN-ANFANG/KERN-ENDE fehlen');
  writeFileSync(swPfad, neu);
  return { anzahl: liste.length, fassung, bilder: kernPruefen(bilder) };
}

/* Gleiche Bedingung in spielwelt/karte.js, karte-auswahl.js und station.js (window.swFlach) */
const FLACH = '(orientation: landscape) and (max-height: 500px)';

const NOSCRIPT = `<noscript><div class="ohne-js" role="note"><p><b>Ohne JavaScript geht das Spiel nicht.</b> Karte, Minispiele und Bild bauen brauchen es.
Schaltet JavaScript in den Einstellungen eures Browsers ein und ladet die Seite neu. Die Texte dieser Seite könnt ihr auch so lesen.</p></div></noscript>`;

function seiteHaerten(datei) {
  const pfad = join(APP, datei);
  let html = readFileSync(pfad, 'utf8');
  html = html.replace(/\n?<noscript><div class="ohne-js"[\s\S]*?<\/noscript>/, '')
    .replace(/\n<link rel="stylesheet" href="stil\/robust\.css">/g, '')
    .replace(/\n<script src="stil\/geraet\.js" defer><\/script>/g, '')
    .replace(/\n<link rel="stylesheet" href="stil\/quer\.css"[^>]*>/g, '')
    .replace(/\n<link rel="manifest" href="manifest\.webmanifest">/g, '')
    .replace(/\n<script src="stil\/vorlese-ton\.js" defer><\/script>/g, '');
  /* Vorlese-Ton (3.): vor dem ersten Vorlese-Skript der Seite (Minispiele laufen nur auf Stationsseiten, die spielwelt/vorlesen.js laden) */
  html = html.replace(/\n(<script src="(?:spielwelt|bildbeitrag)\/vorlesen\.js" defer><\/script>)/, '\n<script src="stil/vorlese-ton.js" defer></script>\n$1');
  html = /<link rel="apple-touch-icon"[^>]*>/.test(html)
    ? html.replace(/<link rel="apple-touch-icon"[^>]*>/, '$&\n<link rel="manifest" href="manifest.webmanifest">')
    : html.replace(/<\/head>/, '<link rel="manifest" href="manifest.webmanifest">\n</head>');
  html = html.replace(/<link rel="stylesheet" href="stil\/rahmen\.css">/, '$&\n<link rel="stylesheet" href="stil/robust.css">');
  html = html.replace(/<\/head>/, '<script src="stil/geraet.js" defer></script>\n</head>');
  /* Handy quer und flache Fenster: eigener Aufbau, zuletzt geladen, damit er bei gleicher Spezifität gewinnt */
  html = html.replace(/<\/head>/, `<link rel="stylesheet" href="stil/quer.css" media="${FLACH}">\n</head>`);
  html = html.replace(/(<body[^>]*>)/, `$1\n${NOSCRIPT}`);
  writeFileSync(pfad, html);
}

const seiten = readdirSync(APP).filter((d) => d.endsWith('.html') && !NUR_JURY.some((re) => re.test(d)));
for (const d of seiten) seiteHaerten(d);
// Fassung erst nach dem Härten der Seiten festlegen, sonst passt sie nicht zum Inhalt
const kern = kernSchreiben();
console.log(`Robustheit: ${seiten.length} Seiten gehärtet, Offline-Kern ${kern.anzahl} Dateien mit allen ${kern.bilder} gebrauchten Bildern, Fassung ${kern.fassung}`);
