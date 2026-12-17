// klasseSachsen · Nachlauf „Robustheit“ nach _quelle/bauen.mjs (idempotent, beliebig oft):
//  1. Offline-Kern: schreibt die Liste aller Besucherdateien in app/sw.js (zwischen KERN-ANFANG und KERN-ENDE) und eine Fassung
//     aus dem Inhalt; ändert sich eine Datei, erkennt der Browser eine neue Fassung.
//  2. Jede Seite: <noscript>-Hinweis, Geräteprüfung und Fassungshinweis (stil/geraet.js, stil/robust.css).
// Aufruf: wird am Ende von _quelle/bauen.mjs geladen; allein: node _quelle/robust.mjs
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../app/', import.meta.url));

/* Was Besucher ohne Netz brauchen. Redaktion und Prüfseiten bleiben draußen (Arbeitsbereich, nur mit Netz). */
const NICHT = [/^redaktion/, /^spiele\/probe/, /^stil\/verwaltung/, /^bild\/verwaltung\//, /^stil\/lese-ampel/, /^stil\/lesbarkeit/,
  /\.txt$/, /\.md$/, /^sw\.js$/, /^bildbeitrag\/ton\/liste\.json$/];
const ENDUNGEN = /\.(html|css|js|json|webp|png|svg|woff2|mp3)$/;

function alleDateien(ordner) {
  const aus = [];
  for (const name of readdirSync(ordner)) {
    const pfad = join(ordner, name);
    if (statSync(pfad).isDirectory()) aus.push(...alleDateien(pfad));
    else aus.push(relative(APP, pfad).replace(/\\/g, '/'));
  }
  return aus;
}

function kernSchreiben() {
  const liste = alleDateien(APP).filter((p) => ENDUNGEN.test(p) && !NICHT.some((re) => re.test(p))).sort();
  const hash = createHash('sha256');
  for (const p of liste) hash.update(p).update(readFileSync(join(APP, p)));
  const fassung = hash.digest('hex').slice(0, 10);
  const swPfad = join(APP, 'sw.js');
  const sw = readFileSync(swPfad, 'utf8');
  const zeilen = [];
  for (let i = 0; i < liste.length; i += 4) zeilen.push('  ' + liste.slice(i, i + 4).map((p) => `'${p}'`).join(', ') + ',');
  const block = `// KERN-ANFANG (erzeugt von _quelle/robust.mjs, nicht von Hand ändern)\nvar FASSUNG = '${fassung}';\nvar KERN = [\n  './',\n${zeilen.join('\n')}\n];\n// KERN-ENDE`;
  const neu = sw.replace(/\/\/ KERN-ANFANG[\s\S]*?\/\/ KERN-ENDE/, block);
  if (neu === sw && !sw.includes(block)) throw new Error('sw.js: Marken KERN-ANFANG/KERN-ENDE fehlen');
  writeFileSync(swPfad, neu);
  return { anzahl: liste.length, fassung };
}

const NOSCRIPT = `<noscript><div class="ohne-js" role="note"><p><b>Ohne JavaScript geht das Spiel nicht.</b> Karte, Minispiele und Bild bauen brauchen es.
Schaltet JavaScript in den Einstellungen eures Browsers ein und ladet die Seite neu. Die Texte dieser Seite könnt ihr auch so lesen.</p></div></noscript>`;

function seiteHaerten(datei) {
  const pfad = join(APP, datei);
  let html = readFileSync(pfad, 'utf8');
  html = html.replace(/\n?<noscript><div class="ohne-js"[\s\S]*?<\/noscript>/, '')
    .replace(/\n<link rel="stylesheet" href="stil\/robust\.css">/g, '')
    .replace(/\n<script src="stil\/geraet\.js" defer><\/script>/g, '');
  html = html.replace(/<link rel="stylesheet" href="stil\/rahmen\.css">/, '$&\n<link rel="stylesheet" href="stil/robust.css">');
  html = html.replace(/<\/head>/, '<script src="stil/geraet.js" defer></script>\n</head>');
  html = html.replace(/(<body[^>]*>)/, `$1\n${NOSCRIPT}`);
  writeFileSync(pfad, html);
}

const seiten = readdirSync(APP).filter((d) => d.endsWith('.html'));
for (const d of seiten) seiteHaerten(d);
// Fassung erst nach dem Härten der Seiten festlegen, sonst passt sie nicht zum Inhalt
const kern = kernSchreiben();
console.log(`Robustheit: ${seiten.length} Seiten gehärtet, Offline-Kern ${kern.anzahl} Dateien, Fassung ${kern.fassung}`);
