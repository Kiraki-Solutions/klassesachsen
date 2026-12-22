// klasseSachsen · Erzeuger der HTML-Ansichten des Demonstrators (Stufe P2 Gerüst).
// Aufruf aus der Repo-Wurzel: node _quelle/bauen.mjs
// Schreibt nur die HTML-Dateien in app/. CSS, JS, Bilder und Schriften liegen dort von Hand.
// Inhalte und Navigation: seiten.mjs. Farben, Schriften, Bilder: app/stil/erscheinungsbild.css (zentrale Konfiguration).
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUEHNE, FUSS_NAV, LEHRKRAFT, REDAKTION_NAV, SPIEL_NAV, THEMEN } from './seiten.mjs';
import { spielweltSeiten } from './spielwelt/seiten.mjs';
import { BEISPIEL_GESPIELT, STATIONEN, VERMERK_GEO } from './spielwelt/daten.mjs';
import { CODES as VW_CODES, ORTE as VW_ORTE } from './verwaltung/daten.mjs';

const ZIEL = join(dirname(fileURLToPath(import.meta.url)), '..', 'app');

const SYMBOLE = {
  karte: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  beutel: '<path d="M6 8h12l1 12H5z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  bild: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
  zahnrad: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  hilfe: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.5v.7"/><path d="M12 17.1v.2"/>',
  schloss: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  kind: '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="7" r="2.5"/><path d="M3.5 19c.5-4 2.3-6 4.5-6s4 2 4.5 6M11.5 19c.5-4 2.3-6 4.5-6s4 2 4.5 6"/>',
  haus: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  pfeil: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  zurueck: '<path d="M19 12H6M11 6l-6 6 6 6"/>',
  haken: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.4-1.2-1.6-1.2-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10" cy="7" r="1.1"/><circle cx="14.5" cy="7" r="1.1"/>',
  wlan: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0"/><path d="M12 19.3v.1"/>',
  raster: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  ort: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  hoch: '<path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  treppe: '<path d="M3 20h5v-4h4v-4h4V8h5"/><path d="M14 3h6v6M20 3l-7 7"/>',
  stern: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  puls: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  schild: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  balken: '<path d="M5 20V11M11 20V5M17 20v-7M3 20h18"/>',
  spiel: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><path d="M15.5 11.5v.1M17.5 14v.1"/>',
  einfach: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12.5h5"/>',
};

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (n) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const sprite = () =>
  `<svg class="sr" aria-hidden="true" focusable="false">${Object.entries(SYMBOLE)
    .map(([n, p]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${p}</symbol>`)
    .join('')}</svg>`;

function kopf(titel) {
  return `<!DOCTYPE html>
<html lang="de" data-thema="start" data-kiraki-rueckweg>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(titel)}</title>
<meta name="theme-color" content="#1A171B">
<link rel="icon" href="marke/sbg-bildmarke.svg" type="image/svg+xml">
<link rel="icon" href="marke/sbg-bildmarke-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="marke/sbg-bildmarke-180.png">
<link rel="preload" href="schrift/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="schrift/atkinson-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="schrift/gabarito-800.woff2" as="font" type="font/woff2" crossorigin>
<script src="stil/erscheinungsbild.js"></script>
<script src="bildbeitrag/einstellungen.js"></script>
<script src="spielwelt/finale.js"></script>
<link rel="stylesheet" href="stil/erscheinungsbild.css">
<link rel="stylesheet" href="stil/rahmen.css">
<link rel="stylesheet" href="bildbeitrag/einstellungen.css">
<script src="stil/rahmen.js" defer></script>
<script src="stats.js" defer></script>
<link rel="stylesheet" href="stil/bewegung.css">
<script src="stil/klang.js" defer></script>
<script src="stil/bewegung.js" defer></script>
</head>`;
}

/** Themenwahl als Feldgruppe; gruppe trennt die Radiogruppen von Kopfmenü und Redaktionsseite */
function themenwahl(gruppe, legende, legendeSichtbar) {
  const optionen = THEMEN.map(
    (t) => `<label class="thema-option"><input type="radio" name="thema-${gruppe}" value="${t.id}" data-thema-wahl data-name="${esc(t.name)}"${t.id === 'start' ? ' checked' : ''}>
<span class="thema-muster" data-thema="${t.id}" aria-hidden="true"><span>Aa</span></span>
<span class="name">${esc(t.name)}<span class="art">${esc(t.art)}</span></span><span class="haken" aria-hidden="true">${icon('haken')}</span></label>`,
  ).join('\n');
  return `<fieldset class="themenwahl"><legend${legendeSichtbar ? '' : ' class="sr"'}>${esc(legende)}</legend>
${optionen}
</fieldset>`;
}

const menueErscheinungsbild = () => `<details class="menue" id="erscheinungsbild" data-frei="Symbolknopf am Handy: Beschriftung nur für Screenreader, Klappe geschlossen">
<summary>${icon('palette')}<span class="text">Erscheinungsbild</span></summary>
<div class="menue-tafel">
<p class="titel" aria-hidden="true">Erscheinungsbild</p>
<p class="satz">Farben, Schriften und Bilder kommen aus einer zentralen Konfiguration. Der Aufbau bleibt gleich.</p>
${themenwahl('kopf', 'Erscheinungsbild wählen', false)}
<p class="sr" data-thema-meldung role="status" aria-live="polite"></p>
</div>
</details>`;

/* Demo-Schublade der Kinderansichten: Redaktion, Codes vom Schild und Gruppencode für die Jury,
   Erscheinungsbild (stellt im Produkt die SBG zentral ein). Ein Knopf je Bildschirm, nichts davon im Produktbild. */
const demoKnopf = () =>
  `<details class="menue demo-schublade" id="demo-schublade">
<summary class="demo-knopf" aria-label="Redaktion nur Demo – Hinweise für die Jury">${icon('schloss')}<span class="lang">Redaktion</span><span class="marke-demo lang">nur Demo</span><span class="kurz">Demo</span></summary>
<div class="menue-tafel demo-tafel">
<p class="titel">Für die Jury · nur Demo</p>
<a class="neben demo-redaktion" href="redaktion.html">${icon('schloss')}Redaktion öffnen</a>
<a class="neben demo-redaktion" href="rundgang.html">${icon('bild')}Alle Bildschirme ansehen</a>
<a class="neben demo-redaktion" href="willkommen.html">${icon('pfeil')}Zur Auswahl</a>
<p class="demo-zeile"><b>Codes vom Schild am Eingang</b> (bestätigen den Ort, im Produkt auch als QR-Code): ${VW_ORTE.map((o) => `${esc(o.kurz)} <code>${esc(o.code)}</code>`).join(' · ')}</p>
<p class="demo-zeile"><b>Gruppencode</b> (gibt sonst die Lehrkraft aus): <code>${esc(VW_CODES[0])}</code></p>
<p class="demo-zeile">Das Gerät startet mit dem Stand einer Beispielklasse: ${BEISPIEL_GESPIELT.length} von ${STATIONEN.length} Fundstücken, offen: ${STATIONEN.filter((s) => !BEISPIEL_GESPIELT.some(([id]) => id === s.id)).map((s) => esc(s.name)).join(', ')}. Die Klasse spielt heute auf der Albrechtsburg; Orte, an denen sie schon gespielt hat, gelten als bestätigt.</p>
<p class="demo-zeile" data-finale-sperre><b>Bildbeitrag</b> erst nach der finalen Quest (alle Stationen der Albrechtsburg), <span data-finale-rest>noch offen</span>.</p>
<button type="button" class="neben" data-finale-sprung hidden>${icon('haken')}Finale Quest abgeschlossen</button>
${themenwahl('demo', 'Erscheinungsbild (im Produkt zentral bei der SBG)', true)}
<p class="sr" data-thema-meldung role="status" aria-live="polite"></p>
</div>
</details>`;

/* Marke der 5. Sächsischen Landesausstellung als ruhiger Schriftsatz, bis die SBG das Erscheinungsbild liefert (Q1 2027);
   Schrift, Farbe, Grund und ein späteres Bild kommen nur aus Tokens (--la-marke-*, stil/erscheinungsbild.css), nie ein fremdes Logo. */
const laPlatz = () =>
  `<p class="la-marke"><span class="la-nr">5.</span><span class="la-name"><span class="la-land">Sächsische </span><span class="la-zeile">Landes&shy;ausstellung</span></span></p>`;

/* Weg zur einfachen Sprache im ersten Bildschirm: schaltet die Einstellung „sprache“ (A21) um, die Seite lädt in der gewählten Fassung neu */
const einfachKnopf = () =>
  `<button class="einfach-knopf" type="button" data-einfach-schalter aria-pressed="false" aria-label="Einfach – Einfache Sprache">${icon('einfach')}<span class="lang">Einfache Sprache</span><span class="kurz" aria-hidden="true">Einfach</span></button>`;

const hilfeKnopf = () => `<a class="rund" href="hilfe.html" aria-label="Hilfe">${icon('hilfe')}</a>`;

function spielnav(aktiv) {
  const punkte = SPIEL_NAV.map(
    /* Bildbeitrag erst nach der finalen Quest: spielwelt/finale.js setzt data-gesperrt und den Satz für Vorleseprogramme */
    (p) => `<a href="${p.href}"${p.id === aktiv ? ' aria-current="page"' : ''}${p.id === 'bildbeitrag' ? ' data-finale-tor' : ''}>${icon(p.icon)}<span>${esc(p.text)}</span>`
      + `${p.id === 'bildbeitrag' ? `<span class="finale-schloss" aria-hidden="true">${icon('schloss')}</span><span class="sr" data-finale-sr></span>` : ''}</a>`,
  ).join('\n');
  return `<nav class="spielnav" aria-label="Spielnavigation">
<a class="zeichen" href="index.html" aria-label="kS – klasseSachsen, zum Start">k<b>S</b></a>
${punkte}
</nav>`;
}

function fuss() {
  const links = FUSS_NAV.map((l) =>
    l.extern
      ? `<li><a href="${l.href}" target="_blank" rel="noopener">${esc(l.text)}<span class="sr">, ${esc(l.extern)}, öffnet in neuem Tab</span></a></li>`
      : `<li><a href="${l.href}">${esc(l.text)}</a></li>`,
  ).join('\n');
  return `<footer class="fuss">
<div class="innen">
<div class="betreiber"><img src="marke/sbg-schloesserland-logo.svg" width="183" height="46" alt="Platzhalter für das Logo des Herausgebers">
<p>klasseSachsen, die Quest-App der 5. Sächsischen Landesausstellung für Schulklassen und Familien in ganz Sachsen.</p></div>
<nav aria-label="Fußnavigation"><ul>
${links}
</ul></nav>
</div>
</footer>`;
}

const knopf = (k, art) => `<a class="${art}" href="${k.href}"${art === 'haupt' ? ' data-hauptaktion' : ''}>${art === 'neben' && k.icon ? icon(k.icon) : ''}${esc(k.text)}${art === 'haupt' && k.icon ? ' ' + icon(k.icon) : ''}</a>`;

function spielKopf() {
  return `<header class="kopf">
${laPlatz()}
<span class="plakette" data-verbindung="an" role="status">${icon('wlan')}<span class="text">Verbunden</span></span>
<div class="gruppe">${einfachKnopf()}
${demoKnopf()}
${hilfeKnopf()}</div>
</header>`;
}

function buehneSeite(s) {
  const spalte = s.spalte === 'mitte' ? ' spielspalte--mitte' : s.spalte === 'breit' ? ' spielspalte--breit' : '';
  const text = (s.text || []).map((p) => `<p>${p}</p>`).join('\n');
  const verweise = (s.verweise || []).map((v) => `<a class="neben" href="${v.href}">${esc(v.text)}</a>`).join('\n');
  const knoepfe = [s.neben ? knopf(s.neben, 'neben') : '', s.haupt ? knopf(s.haupt, 'haupt') : ''].filter(Boolean).join('\n');
  const kern = `<p class="kicker">${esc(s.kicker)}</p>
<h1>${esc(s.titel)}</h1>
${s.satz ? `<p class="satz">${esc(s.satz)}</p>` : ''}
${text ? `<div class="text">${text}</div>` : ''}
${s.raum ? '<div class="raum"></div>' : ''}
${verweise ? `<div class="verweise">${verweise}</div>` : ''}
${knoepfe ? `<div class="knoepfe">${knoepfe}</div>` : ''}`;
  const tafel = s.leinwand
    ? `<section class="tafel collage" aria-labelledby="titel"><div>${kern.replace('<h1>', '<h1 id="titel">')}</div>
<div class="leinwand" role="img" aria-label="Leinwand der Klassencollage, quadratisch"></div></section>`
    : `<section class="tafel" aria-labelledby="titel">${kern.replace('<h1>', '<h1 id="titel">')}</section>`;
  // Offline-Vorrat und „Bereit ohne Netz“ auch hier (H c, 20.12.2026); Start, Karte, Burg und Stationen laden offline.js über spielwelt/seiten.mjs
  return `${kopf(`${s.titel} · klasseSachsen`).replace('</head>', '<script src="spielwelt/offline.js" defer></script>\n</head>')}
<body class="buehne-seite${s.nav ? ' mit-leiste' : ''}">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${sprite()}
<div class="buehne">
<div class="welt welt--${s.welt}" aria-hidden="true"></div>
<div class="welt-schatten" aria-hidden="true"></div>
${spielKopf()}
<main id="inhalt" class="spielspalte${spalte}" data-breite="schmal: Spielszene, die gemalte Welt füllt die ganze Breite, die Tafel ist ein HUD-Fenster über der Welt">
${tafel}
</main>
<aside class="vermerk-geo" aria-label="Quellenangabe">${esc(VERMERK_GEO)}</aside>
</div>
${s.nav ? spielnav(s.nav) : ''}
${fuss()}
</body>
</html>
`;
}

// Startansicht, Quest-Karte (Sachsen und Albrechtsburg) und Stationen: _quelle/spielwelt/seiten.mjs

function arbeitKopf(bereich, start) {
  return `<header class="arbeit-kopf"><div class="innen">
<a class="wortmarke" href="${start}"><span class="logo">klasse<b>Sachsen</b></span><span class="sr">, </span><span class="bereich">${esc(bereich)}</span></a>
<div class="gruppe">${menueErscheinungsbild()}
<a class="neben" href="index.html">${icon('spiel')}Zur Spielansicht</a></div>
</div></header>`;
}

function lehrkraftSeite() {
  const l = LEHRKRAFT;
  const abschnitte = l.abschnitte.map((a) => `<h2>${esc(a)}</h2>\n<div class="flaeche flaeche--klein"></div>`).join('\n');
  return `${kopf(`${l.titel} · klasseSachsen`)}
<body class="arbeit-seite">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${sprite()}
${arbeitKopf('Für Lehrkräfte', 'lehrkraft.html')}
<div class="arbeit-rahmen">
<main id="inhalt" class="arbeit-inhalt">
<p class="kicker">${esc(l.kicker)}</p>
<h1>${esc(l.titel)}</h1>
<p class="satz">${esc(l.satz)}</p>
${abschnitte}
</main>
</div>
${fuss()}
</body>
</html>
`;
}

function redaktionSeite(r) {
  const nav = REDAKTION_NAV.map(
    (p) => `<li><a href="${p.datei}"${p.id === r.id ? ' aria-current="page"' : ''}>${icon(p.icon)}${esc(p.text)}</a></li>`,
  ).join('\n');
  const inhalt = r.id === 'gestaltung'
    ? `${themenwahl('seite', 'Thema wählen', true)}
<p class="satz" data-thema-meldung aria-hidden="true"></p>
<div class="flaeche flaeche--klein"></div>`
    : '<div class="flaeche"></div>';
  return `${kopf(`${r.text} · Redaktion · klasseSachsen`)}
<body class="arbeit-seite">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${sprite()}
${arbeitKopf('Redaktion', 'redaktion.html')}
<main class="arbeit-rahmen mit-seitenleiste" data-breite="schmal: Rahmen nach Breitenregel (1296/1464/1600 px), davon 272 px Seitenleiste der Redaktion neben dem Inhalt; die Messung zählt die Seitenleiste nicht">
<nav class="seitenleiste" aria-label="Redaktion"><p class="titel">Redaktion</p><ul>
${nav}
</ul></nav>
<div id="inhalt" class="arbeit-inhalt">
<p class="kicker">Redaktion</p>
<h1>${esc(r.text)}</h1>
<p class="satz">${esc(r.satz)}</p>
${inhalt}
</div>
</main>
${fuss()}
</body>
</html>
`;
}

function seite404() {
  return buehneSeite({
    titel: 'Diese Seite gibt es nicht', kicker: 'Seite nicht gefunden', welt: 'gedimmt', spalte: 'mitte',
    satz: 'Vielleicht hat sich die Adresse geändert. Vom Start aus geht es weiter.',
    haupt: { text: 'Zum Start', href: 'index.html', icon: 'pfeil' },
  });
}

const dateien = { 'lehrkraft.html': lehrkraftSeite(), '404.html': seite404() };
for (const s of BUEHNE) dateien[s.datei] = buehneSeite(s);
Object.assign(dateien, spielweltSeiten({ kopf, sprite, icon, esc, spielKopf, spielnav, fuss, laPlatz, einfachKnopf, demoKnopf, menueErscheinungsbild, hilfeKnopf }));
for (const r of REDAKTION_NAV) dateien[r.datei] = redaktionSeite(r);
for (const [name, html] of Object.entries(dateien)) {
  writeFileSync(join(ZIEL, name), html, 'utf8');
}
console.log(`${Object.keys(dateien).length} Ansichten geschrieben nach ${ZIEL}`);

// Nachläufe der Teile C (Lehrkraft, Redaktion) und D (Sammlung, Bildbeitrag): füllen ihre Seiten im Gerüst (idempotent); ohne sie setzt
// jeder Lauf diese Seiten auf das leere Gerüst zurück.
// hilfe.mjs: Inhalt von Hilfe, KI, Datenschutz, Barrierefreiheit; rundgang/bauen.mjs: willkommen.html und rundgang.html (Vorführung);
// robust.mjs zuletzt: noscript, Geräteprüfung, Offline-Kern in sw.js
for (const teil of ['./verwaltung/bauen.mjs', './bildbeitrag/bauen.mjs', './hilfe.mjs', './rundgang/bauen.mjs', './robust.mjs']) {
  if (existsSync(new URL(teil, import.meta.url))) await import(teil);
}
