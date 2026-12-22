// klasseSachsen · baut app/willkommen.html (Auswahl nach dem Code) und app/rundgang.html (alle Bildschirme zum Durchscrollen).
// Nur für die Vorführung, nicht Teil des Spiels und nicht im Offline-Kern (_quelle/robust.mjs NUR_JURY).
// Aufruf: aus _quelle/bauen.mjs oder allein: node _quelle/rundgang/bauen.mjs
// Inhalte: daten.mjs, Bilder: aufnahmen.mjs, Gestaltung: app/stil/rundgang.css (Tokens aus erscheinungsbild.css), Bedienung:
// app/stil/rundgang.js.
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEISPIEL_GESPIELT, STATIONEN, VERMERK_GEO } from '../spielwelt/daten.mjs';
import { KAPITEL } from './daten.mjs';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'app');
const BILD = 'bild/rundgang/';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SYMBOLE = {
  pfeil: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  unten: '<path d="M12 5v13M6 12l6 6 6-6"/>',
  zurueck: '<path d="M19 12H6M11 6l-6 6 6 6"/>',
  gross: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
  zu: '<path d="M6 6l12 12M18 6L6 18"/>',
  computer: '<rect x="3" y="5" width="18" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  tablet: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>',
  handy: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
};
const icon = (n) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const sprite = `<svg class="sr" aria-hidden="true" focusable="false">${Object.entries(SYMBOLE).map(([n, p]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${p}</symbol>`).join('')}</svg>`;

/* Bildschirme ohne vollständige Aufnahme bleiben draußen: nichts Leeres auf der Seite, die Zahl stimmt immer */
const fehlend = [];
const vollstaendig = (f) => {
  const da = ['-c.webp', '-c-m.webp', '-t.webp', '-h.webp'].every((e) => existsSync(join(APP, BILD, f.id + e)));
  if (!da) fehlend.push(f.id);
  return da;
};
const kapitel = KAPITEL.map((k) => ({ ...k, folien: k.folien.filter(vollstaendig) })).filter((k) => k.folien.length);
const gesamt = kapitel.reduce((n, k) => n + k.folien.length, 0);

const kopf = (titel, beschreibung, skripte = '') => `<!DOCTYPE html>
<html lang="de" data-thema="start" data-kiraki-rueckweg>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(titel)} · klasseSachsen</title>
<meta name="description" content="${esc(beschreibung)}">
<meta name="theme-color" content="#1A171B">
<link rel="icon" href="marke/sbg-bildmarke.svg" type="image/svg+xml">
<link rel="icon" href="marke/sbg-bildmarke-32.png" sizes="32x32" type="image/png">
<link rel="preload" href="schrift/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="schrift/gabarito-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="stil/erscheinungsbild.css">
<link rel="stylesheet" href="stil/rahmen.css">
<link rel="stylesheet" href="stil/rundgang.css">
${skripte}<script src="stats.js" defer></script>
</head>`;

const ABSENDER = 'Kiraki Solutions';
const IMPRESSUM = '<a href="https://kirakisolutions.com/impressum" target="_blank" rel="noopener">Impressum<span class="sr">: Kiraki Solutions UG, öffnet in neuem Tab</span></a>';
const logo = (tag, klasse = '') => `<${tag} class="logo${klasse}">klasse<b>Sachsen</b></${tag}>`;

/* ---------- Auswahl nach dem Code ---------- */
const vorschau = (id, endung, klasse, masse, extra = '') => `<img class="${klasse}" src="${BILD}${id}-${endung}.webp" width="${masse[0]}" height="${masse[1]}" alt="" decoding="async"${extra}>`;
const C_MASSE = [2160, 1350], M_MASSE = [1080, 675], T_MASSE = [1230, 1770], H_MASSE = [780, 1688];

const willkommen = `${kopf('Willkommen', 'App ausprobieren oder alle Bildschirme ansehen.', '<script src="stil/rundgang.js" defer></script>\n')}
<body class="rg-willkommen" data-auswahl>
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${sprite}
<main id="inhalt" class="wk">
<div class="wk-kopf">
<h1>${logo('span')}<span class="sr">: Willkommen</span></h1>
<p>Wie möchten Sie die <span class="wk-fest">Quest-App</span> kennenlernen?</p>
</div>
<div class="wk-wege">
<a class="wk-weg wk-weg--app" href="index.html" data-hauptaktion>
<span class="wk-bild" aria-hidden="true">${vorschau('burg', 'c-m', 'wk-voll', M_MASSE, ' fetchpriority="high"')}</span>
<span class="wk-text"><strong>App ausprobieren</strong><span>Spielen Sie selbst: Rätsel lösen, Fundstücke sammeln, Bild bauen. Sie starten mit einer Beispielklasse, die schon ${BEISPIEL_GESPIELT.length} von ${STATIONEN.length} Fundstücken hat.</span></span>
<span class="wk-pfeil" aria-hidden="true">${icon('pfeil')}</span>
</a>
<a class="wk-weg wk-weg--rundgang" href="rundgang.html">
<span class="wk-bild wk-faecher" aria-hidden="true">${vorschau('karte', 'c-m', 'wk-f1', M_MASSE)}${vorschau('wasserpalais', 'c-m', 'wk-f2', M_MASSE)}${vorschau('coselturm', 'h', 'wk-f3', H_MASSE)}</span>
<span class="wk-text"><strong>Alle Bildschirme ansehen</strong><span>Scrollen Sie durch alle ${gesamt} Bildschirme des Entwurfs, am Computer und am Handy.</span></span>
<span class="wk-pfeil" aria-hidden="true">${icon('pfeil')}</span>
</a>
</div>
<p class="wk-bereiche">Arbeitsbereiche: <a href="lehrkraft.html">Lehrkraft</a> <a href="redaktion.html">Redaktion</a></p>
</main>
<footer class="wk-fuss"><p>${ABSENDER}</p><p>${esc(VERMERK_GEO)} · ${IMPRESSUM}</p></footer>
</body>
</html>
`;

/* ---------- Alle Bildschirme ---------- */
let nr = 0;
function folie(f, k) {
  nr += 1;
  const ganzer = `${f.titel}${f.ort && !f.titel.includes(f.ort) ? `, ${f.ort}` : ''}`;
  const seitenwechsel = nr % 2 ? '' : ' rg-folie--links';
  return `<section class="rg-folie rg-ton--${f.ton || k.ton}${seitenwechsel}" id="b-${f.id}" data-nr="${nr}" data-id="${f.id}" data-bildschirm="${f.seite}" aria-labelledby="t-${f.id}">
<div class="rg-innen">
<header class="rg-text">
<p class="rg-nr"><b>${nr}</b> von ${gesamt}${f.ort ? `<span class="rg-ort">${esc(f.ort)}</span>` : ''}</p>
<h3 id="t-${f.id}">${esc(f.titel)}</h3>
<p class="rg-satz">${esc(f.satz)}</p>
<a class="rg-oeffnen" href="${f.link || f.seite}"${f.finale ? ' data-finale-oeffnen' : ''}><span><span class="rg-diesen">Diesen </span>Bildschirm öffnen</span>${icon('pfeil')}<span class="sr">: ${esc(f.titel)}</span></a>
</header>
<div class="rg-geraete">
<a class="rg-computer" href="${BILD}${f.id}-c.webp" data-gross="c"><img src="${BILD}${f.id}-c-m.webp" srcset="${BILD}${f.id}-c-m.webp 1080w, ${BILD}${f.id}-c.webp 2160w" sizes="(orientation: portrait) 100vw, 75vw" width="${C_MASSE[0]}" height="${C_MASSE[1]}" alt="${esc(ganzer)}, am Computer" loading="lazy" decoding="async"><span class="rg-lupe" aria-hidden="true">${icon('gross')}</span></a>
<a class="rg-handy" href="${BILD}${f.id}-h.webp" data-gross="h"><img src="${BILD}${f.id}-h.webp" width="${H_MASSE[0]}" height="${H_MASSE[1]}" alt="${esc(ganzer)}, am Handy" loading="lazy" decoding="async"></a>
</div>
</div>
</section>`;
}

const zahlwort = (n) => (n === 1 ? 'ein Bildschirm' : `${n} Bildschirme`);
const auftakt = (k) => (k.bild
  ? `<header class="rg-auftakt"><img src="${k.bild}" alt="" loading="lazy" decoding="async" style="object-position:${k.lage}">
<div class="rg-tafel"><h2 id="h-${k.id}">${esc(k.titel)}</h2><p>${esc(k.satz)}</p><p class="rg-zahl">${zahlwort(k.folien.length)}</p></div></header>`
  : `<h2 class="sr" id="h-${k.id}">${esc(k.titel)}</h2>`);
const abschnitt = (k) => `<section class="rg-kapitel" id="k-${k.id}" data-kapitel="${k.id}" aria-labelledby="h-${k.id}">
${auftakt(k)}
${k.folien.map((f) => folie(f, k)).join('\n')}
</section>`;

const grossDialog = `<dialog class="rg-gross" aria-labelledby="rg-gross-titel">
<div class="rg-gross-kopf"><p><span class="rg-gross-nr" data-gross-nr></span><b id="rg-gross-titel"></b></p>
<div class="rg-wahl" role="group" aria-label="Gerät">
<button type="button" data-geraet="c" aria-pressed="true">${icon('computer')}<span>Computer</span></button><button type="button" data-geraet="t" aria-pressed="false">${icon('tablet')}<span>Tablet</span></button><button type="button" data-geraet="h" aria-pressed="false">${icon('handy')}<span>Handy</span></button>
</div>
<button type="button" class="rund" data-zu aria-label="Große Ansicht schließen">${icon('zu')}</button></div>
<div class="rg-gross-bild"><button type="button" class="rund" data-blaettern="-1" aria-label="Voriger Bildschirm">${icon('zurueck')}</button>
<img data-gross-bild alt="" width="${C_MASSE[0]}" height="${C_MASSE[1]}">
<button type="button" class="rund" data-blaettern="1" aria-label="Nächster Bildschirm">${icon('pfeil')}</button></div>
<p class="sr" role="status" data-ansage></p>
</dialog>`;

const skripte = '<script src="spielwelt/finale.js" defer></script>\n<script src="spielwelt/spielstand.js" defer></script>\n<script src="stil/rundgang.js" defer></script>\n';
const folienHtml = kapitel.map(abschnitt).join('\n');
const rundgang = `${kopf('Alle Bildschirme', `${gesamt} Bildschirme der App klasseSachsen in der Reihenfolge der Nutzung.`, skripte)}
<body class="rg-seite" data-rundgang>
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${sprite}
<header class="rg-held">
<img src="bild/szene/burgberg-elbe-quer.webp" alt="" width="3840" height="2143" fetchpriority="high">
<div class="rg-held-text">
<a class="rg-zurueck" href="willkommen.html">${icon('zurueck')}Zur Auswahl</a>
<h1>Alle Bildschirme</h1>
<p>So sieht die App im Entwurf zum Angebot aus: ${gesamt} Bildschirme vom ersten Tipp bis zur Auswertung, jeder am Computer und am Handy. Die fertige App entsteht ab 2027 gemeinsam mit Ihnen und den Fokusgruppen.</p>
<div class="rg-held-knoepfe"><a class="haupt" href="#k-${kapitel[0].id}" data-sprung data-hauptaktion>Zu den Bildschirmen ${icon('unten')}</a>
<a class="rg-selbst" href="index.html">Selbst ausprobieren ${icon('pfeil')}</a></div>
</div>
<p class="rg-weiter" aria-hidden="true">${icon('unten')}Nach unten scrollen</p>
</header>
<div class="rg-leiste">
<nav aria-label="Kapitel"><ul role="list">
${kapitel.map((k) => `<li><a href="#k-${k.id}" data-zu-kapitel="${k.id}" data-sprung><span class="sr">${esc(k.titel)}</span><span aria-hidden="true">${esc(k.kurz)}</span><i class="rg-fortschritt" aria-hidden="true"></i></a></li>`).join('\n')}
</ul></nav>
<div class="rg-blaettern" hidden><button type="button" data-weiter="-1" aria-label="Voriger Bildschirm">${icon('zurueck')}</button><p data-stand>1 von ${gesamt}</p><button type="button" data-weiter="1" aria-label="Nächster Bildschirm">${icon('pfeil')}</button></div>
</div>
<p class="sr" role="status" data-ansage></p>
<main id="inhalt" tabindex="-1">
${folienHtml}
</main>
<section class="rg-schluss" aria-labelledby="schluss">
<img src="bild/3d/start-quer-v7.webp" alt="" width="2560" height="1600" loading="lazy" decoding="async">
<div class="rg-tafel"><h2 id="schluss">Jetzt selbst spielen</h2><p>Alles, was Sie gesehen haben, lässt sich in der App anklicken.</p>
<a class="haupt" href="index.html">App ausprobieren ${icon('pfeil')}</a></div>
</section>
<footer class="rg-fuss"><p>${ABSENDER}</p><p>${esc(VERMERK_GEO)}</p><p><a href="willkommen.html">Zur Auswahl</a> <a href="datenschutz.html">Datenschutz</a> <a href="barrierefreiheit.html">Barrierefreiheit</a> ${IMPRESSUM}</p></footer>
${grossDialog}
</body>
</html>
`;

writeFileSync(join(APP, 'willkommen.html'), willkommen, 'utf8');
writeFileSync(join(APP, 'rundgang.html'), rundgang, 'utf8');
console.log(`Rundgang: ${gesamt} Bildschirme in ${kapitel.length} Kapiteln${fehlend.length ? `, ohne Aufnahme und deshalb nicht gezeigt: ${fehlend.join(', ')}` : ''}`);
