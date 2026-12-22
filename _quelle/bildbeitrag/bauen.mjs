// klasseSachsen · Teil D: Erzeuger für Sammlung (A15), Bildbeitrag (A17), Freigabe (L02/A18), Einstellungen (A21).
// Läuft NACH _quelle/bauen.mjs: ersetzt in den vier Seiten nur <main>, hängt eigene Stile und Skripte an den Kopf,
// schreibt app/bildbeitrag/items.js (Katalog; liest den Spielstand von Teil A, meldet „sammlung-geaendert“ bei „spielstand-geaendert“) und die Vorlese-Liste.
// Aufruf: node _quelle/bildbeitrag/bauen.mjs (idempotent, beliebig oft).
import { pathToFileURL } from 'node:url';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as D from './daten.mjs';
import { sprite, vorleseText } from './hilfen.mjs';
import { collageDemoZeile, collageInhalt } from './seite-collage.mjs';
import { einstellungenInhalt } from './seite-einstellungen.mjs';
import { freigabeInhalt } from './seite-freigabe.mjs';
import { sammlungInhalt } from './seite-sammlung.mjs';

const APP = new URL('../../app/', import.meta.url);
// Optional: Zielordner einer Kopie von app/ (nur für Prüfläufe auf einem festen Stand), sonst app/ selbst.
const ZIEL_HTML = process.env.BB_ZIEL ? pathToFileURL(process.env.BB_ZIEL.replace(/[\\/]?$/, '/')) : APP;
const GRUND = 'schmal: Spielszene, die gemalte Welt füllt die ganze Breite, die Tafel ist ein HUD-Fenster über der Welt';

const SEITEN = {
  'sammlung.html': { titel: 'Eure Sammlung', klasse: 'bb-sammlung', skript: 'sammlung', inhalt: sammlungInhalt },
  'collage.html': { titel: 'Euer Bild von Sachsen', klasse: 'bb-collage', skript: 'collage', inhalt: () => collageInhalt(APP), demoZeile: collageDemoZeile },
  'freigabe.html': { titel: 'Eure Lehrkraft gibt frei', klasse: 'bb-freigabe-seite', skript: 'freigabe', inhalt: freigabeInhalt },
  'einstellungen.html': { titel: 'So spielt es sich für euch', klasse: 'bb-einstellungen', skript: 'einstellungen-seite', inhalt: einstellungenInhalt },
};

function ersetzeEinmal(html, muster, neu, was) {
  const treffer = html.match(muster);
  if (!treffer) throw new Error(`${was}: Stelle nicht gefunden`);
  return html.replace(muster, neu);
}

function seiteBauen(datei, s) {
  const pfad = new URL(datei, ZIEL_HTML);
  let html = readFileSync(pfad, 'utf8');
  // frühere Einfügungen entfernen (idempotent)
  html = html.replace(/\n<script src="bildbeitrag\/einstellungen\.js"><\/script>/g, '')
    .replace(/\n<link rel="stylesheet" href="(?:bildbeitrag\/(?:einstellungen|collage)|stil\/bildbeitrag)\.css">/g, '')
    .replace(/\n<script src="bildbeitrag\/[\w-]+\.js" defer><\/script>/g, '')
    .replace(/\n<script src="spielwelt\/spielstand\.js" defer><\/script>(?=\n<script src="bildbeitrag)/g, '')
    .replace(/<svg class="sr" id="bb-sprite"[\s\S]*?<\/svg>\n/, '')
    .replace(/\n<div class="demo-zeile bb-demo-beispiel"[\s\S]*?<\/div><!-- bb-demo-beispiel -->/, '');
  // Hinweis auf den Beispielstand der Collage nur in der Demo-Schublade
  if (s.demoZeile) html = ersetzeEinmal(html, /(<p class="demo-zeile">Das Gerät startet mit dem Stand einer Beispielklasse[^\n]*<\/p>)/,
    `$1\n${s.demoZeile()}`, 'Demo-Schublade');
  html = ersetzeEinmal(html, /<script src="stil\/erscheinungsbild\.js"><\/script>/,
    '<script src="stil/erscheinungsbild.js"></script>\n<script src="bildbeitrag/einstellungen.js"></script>', 'Kopf');
  const stile = '<link rel="stylesheet" href="bildbeitrag/einstellungen.css">\n<link rel="stylesheet" href="stil/bildbeitrag.css">'
    + (datei === 'collage.html' ? '\n<link rel="stylesheet" href="bildbeitrag/collage.css">' : '');
  const eigene = ['items', 'vorlesen', ...(datei === 'einstellungen.html' ? [] : ['collage-zeichnen']), ...(datei === 'collage.html' || datei === 'freigabe.html' ? ['antworten'] : []), ...(datei === 'collage.html' ? ['collage-ziehen', 'collage-teile'] : []), s.skript]
    .map((n) => `<script src="bildbeitrag/${n}.js" defer></script>`);
  const spielstand = html.includes('src="spielwelt/spielstand.js"') ? [] : ['<script src="spielwelt/spielstand.js" defer></script>'];
  const skripte = [...spielstand, ...eigene].join('\n');
  html = ersetzeEinmal(html, /<link rel="stylesheet" href="stil\/rahmen\.css">/, `<link rel="stylesheet" href="stil/rahmen.css">\n${stile}`, 'Stile');
  html = ersetzeEinmal(html, /<\/head>/, `${skripte}\n</head>`, 'Skripte');
  html = ersetzeEinmal(html, /<body class="buehne-seite mit-leiste[^"]*">/, `<body class="buehne-seite mit-leiste bb-seite ${s.klasse}">`, 'Body');
  html = ersetzeEinmal(html, /(<\/symbol><\/svg>\n)(<div class="buehne">)/, `$1${sprite()}\n$2`, 'Sprite');
  html = ersetzeEinmal(html, /<title>[^<]*<\/title>/, `<title>${s.titel} · klasseSachsen</title>`, 'Titel');
  html = ersetzeEinmal(html, /<main id="inhalt"[\s\S]*?<\/main>/,
    `<main id="inhalt" class="bb-haupt" data-breite="${GRUND}">\n${s.inhalt()}\n</main>`, 'Main');
  writeFileSync(pfad, html);
}

function itemsSkript() {
  const daten = { orte: D.ORTE, felder: D.FELDER, minderheit: D.MINDERHEIT, katalog: D.ITEMS, beispiel: D.BEISPIEL_GESAMMELT,
    bauplan: D.BEISPIEL_BAUPLAN, fertig: D.BEISPIEL_FERTIG, galerie: D.GALERIE, vorlagen: D.VORLAGEN, anordnungen: D.ANORDNUNGEN, stimmungen: D.STIMMUNGEN };
  return `/* klasseSachsen · Fundstücke (Items): Katalog mit Stickern, Texten, Wendeseiten; Sammlung der Gruppe.
   ERZEUGT von _quelle/bildbeitrag/bauen.mjs aus daten.mjs, nicht von Hand ändern.
   Gespeichert wird nur im Spielstand von Teil A (spielwelt/spielstand.js, „klassesachsen-spielstand“). Die Sammlung zeigt
   den Beispielstand einer Gruppe plus alles, was die Gruppe selbst gespielt hat. */
(function () {
  'use strict';
  var D = ${JSON.stringify(daten)};
  function item(id) { for (var i = 0; i < D.katalog.length; i++) if (D.katalog[i].id === id) return D.katalog[i]; return null; }
  function spielstand() { return window.klasseSachsenSpielstand || null; }
  /** Fundstücke der Gruppe: [{ id, zeit, seite, selbst }] (selbst = in diesem Spiel gewonnen). */
  function gesammelt() {
    var st = spielstand(), eigene = st ? st.items() : [], ohne = !!(st && st.neuBegonnen && st.neuBegonnen()); // „Ganz neu anfangen“: keine Beispielstücke
    var liste = ohne ? [] : D.beispiel.map(function (e) { return { id: e[0], zeit: e[1], seite: null, selbst: false }; });
    eigene.forEach(function (e) {
      if (!item(e.id)) return;
      var da = liste.filter(function (x) { return x.id === e.id; })[0];
      if (da) { da.selbst = true; da.zeit = e.zeit ? new Date(e.zeit).toISOString() : da.zeit; }
      else liste.push({ id: e.id, zeit: e.zeit ? new Date(e.zeit).toISOString() : new Date().toISOString(), seite: e.seite || null, selbst: true });
    });
    return liste;
  }
  function hat(id) { return gesammelt().some(function (e) { return e.id === id; }); }
  document.addEventListener('spielstand-geaendert', function () { window.dispatchEvent(new CustomEvent('sammlung-geaendert')); });
  window.klasseSachsenItems = { orte: D.orte, felder: D.felder, minderheit: D.minderheit, katalog: D.katalog, beispielBauplan: D.bauplan, beispielFertig: D.fertig,
    galerie: D.galerie, vorlagen: D.vorlagen, anordnungen: D.anordnungen, stimmungen: D.stimmungen,
    item: item, gesammelt: gesammelt, hat: hat };
})();
`;
}

function vorleseListe() {
  const l = {};
  for (const f of ['normal', 'einfach']) {
    for (const it of D.ITEMS) l[`item-${it.id}-${f}`] = vorleseText(it, f);
    l[`probe-${f}`] = D.VORLESE_PROBE[f];
    l[`collage-anleitung-${f}`] = D.TEXTE.collageAnleitung[f];
    l[`freigabe-gruppe-${f}`] = D.TEXTE.freigabeGruppe[f];
  }
  return l;
}

mkdirSync(new URL('bildbeitrag/ton/', APP), { recursive: true });
writeFileSync(new URL('bildbeitrag/items.js', APP), itemsSkript());
writeFileSync(new URL('bildbeitrag/ton/liste.json', APP), JSON.stringify(vorleseListe(), null, 1) + '\n');
for (const [datei, s] of Object.entries(SEITEN)) seiteBauen(datei, s);
console.log('Teil D gebaut:', Object.keys(SEITEN).join(', '));
