// klasseSachsen · Seitenhülle der Arbeitsansichten: nimmt Kopf und Fuß aus der erzeugten app/redaktion.html (bauen.mjs),
// setzt Titel, Bereich, eigene Seitenleiste mit Zählern und den Inhalt. Läuft nach _quelle/bauen.mjs; mehrfach lauffähig.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { esc, icon, spriteVw, zahl } from './bausteine.mjs';

export const APP = fileURLToPath(new URL('../../app/', import.meta.url));
const MARKE_AUF = '<!--vw-->', MARKE_ZU = '<!--/vw-->';

// Die Zahlen bei „Übersicht“ und „Orte und Minispiele“ setzt redaktion-inhalt.mjs aus den Daten (eine Wahrheit mit der Aufgabenliste)
export const NAV = {
  redaktion: {
    titel: 'Redaktion', start: 'redaktion.html',
    punkte: [
      { id: 'uebersicht', datei: 'redaktion.html', text: 'Übersicht', icon: 'raster', zahl: [0, 'offene Aufgaben'] },
      { id: 'orte', datei: 'redaktion-orte.html', text: 'Orte und Minispiele', icon: 'ort', zahl: [0, 'Entwürfe'] },
      { id: 'import', datei: 'redaktion-import.html', text: 'Import', icon: 'hoch', zahl: [2, 'Fehler'] },
      { id: 'items', datei: 'redaktion-items.html', text: 'Items und Vorlagen', icon: 'stern' },
      { id: 'gestaltung', datei: 'redaktion-gestaltung.html', text: 'Gestaltung', icon: 'palette' },
      { id: 'bildbeitraege', datei: 'redaktion-bildbeitraege.html', text: 'Bildbeiträge', icon: 'bild', zahl: [3, 'neu heute'] },
      { id: 'betrieb', datei: 'redaktion-betrieb.html', text: 'Betrieb', icon: 'puls', zahl: [1, 'Hinweis'] },
      { id: 'rollen', datei: 'redaktion-rollen.html', text: 'Rollen und Daten', icon: 'schild' },
      { id: 'auswertung', datei: 'redaktion-auswertung.html', text: 'Auswertung', icon: 'balken' },
    ],
  },
  lehrkraft: {
    titel: 'Für Lehrkräfte', start: 'lehrkraft.html',
    punkte: [
      { id: 'ablauf', datei: 'lehrkraft.html', text: 'Ablauf und Material', icon: 'uhr' },
      { id: 'lernziele', datei: 'lehrkraft-lernziele.html', text: 'Lernziele', icon: 'ziel' },
      { id: 'gruppen', datei: 'lehrkraft-gruppen.html', text: 'Gruppen und Codes', icon: 'qr', zahl: [6, 'Gruppen'] },
      { id: 'freigabe', datei: 'lehrkraft-freigabe.html', text: 'Bildbeiträge', icon: 'bild', zahl: [3, 'freigegeben'] },
    ],
  },
};

let vorlage;
function vorlageLesen() {
  if (vorlage) return vorlage;
  let t = readFileSync(APP + 'redaktion.html', 'utf8');
  t = t.replace(new RegExp(`${MARKE_AUF}[\\s\\S]*?${MARKE_ZU}\\n?`, 'g'), '');
  const i = t.indexOf('<main'), j = t.indexOf('</main>');
  if (i < 0 || j < 0) throw new Error('app/redaktion.html ohne <main>: zuerst _quelle/bauen.mjs laufen lassen');
  const themenwahl = (t.match(/<fieldset class="themenwahl">[\s\S]*?<\/fieldset>/) || [''])[0];
  vorlage = { vor: t.slice(0, i), nach: t.slice(j + '</main>'.length), themenwahl };
  return vorlage;
}

/** Themenwahl wie im Kopfmenü, für die Seite „Gestaltung“ (eigener Name der Gruppe, gleiche Datenattribute) */
export function themenwahl(name, legende) {
  return vorlageLesen().themenwahl.replace(/name="thema-kopf"/g, `name="${name}"`)
    .replace(/<legend class="sr">[^<]*<\/legend>/, `<legend>${esc(legende)}</legend>`).replace('class="themenwahl"', 'class="themenwahl vw-themenwahl"');
}

/* Unter 1024 px klappt die Leiste hinter den Menüknopf im Kopf (20.12.2026, vorher Wischleiste); „Zur Spielansicht“ steht dann im
   Menü statt im Kopf. Ohne Skript bleibt die Liste offen und der Knopf fehlt (verwaltung.css, @media scripting). */
function seitenleiste(bereich, aktiv, zusatz = '') {
  const n = NAV[bereich];
  const li = n.punkte.map((p) => `<li><a href="${p.datei}"${p.id === aktiv ? ' aria-current="page"' : ''}${p.zahl ? ` aria-label="${esc(p.text)}, ${p.zahl[0]} ${esc(p.zahl[1])}"` : ''}>${icon(p.icon)}<span class="vw-nav-text">${esc(p.text)}</span>${p.zahl ? zahl(p.zahl[0]) : ''}</a></li>`).join('\n');
  return `<nav class="seitenleiste vw-seitenleiste" id="vw-menue" aria-label="${esc(n.titel)}"><p class="titel">${esc(n.titel)}</p><ul>\n${li}\n<li class="vw-nur-schmal"><a href="index.html">${icon('spiel')}<span class="vw-nav-text">Zur Spielansicht</span></a></li>\n${AUSWAHL_SCHMAL}\n</ul>${zusatz}</nav>`;
}

/* Weg zurück zur Auswahlseite (willkommen.html: App öffnen oder alle Bildschirme), nur für die Jury (Durchlauf 20.12.2026).
   Ab 1024 px als Demo-Schublade im Kopf wie in den Kinderansichten, darunter im Menü neben „Zur Spielansicht“. */
const AUSWAHL_SCHMAL = `<li class="vw-nur-schmal" id="vw-demo-auswahl"><a href="willkommen.html">${icon('raster')}<span class="vw-nav-text">Zur Auswahl</span><span class="marke-demo">nur Demo</span></a></li>`;
const demoSchublade = () => `<details class="menue demo-schublade vw-nur-breit" id="demo-schublade">
<summary class="demo-knopf" aria-label="Für die Jury nur Demo – Hinweise und Wege">${icon('raster')}<span class="lang">Für die Jury</span><span class="marke-demo lang">nur Demo</span><span class="kurz">Demo</span></summary>
<div class="menue-tafel demo-tafel">
<p class="titel">Für die Jury · nur Demo</p>
<a class="neben demo-redaktion" href="willkommen.html">${icon('pfeil')}Zur Auswahl</a>
<a class="neben demo-redaktion" href="rundgang.html">${icon('bild')}Alle Bildschirme ansehen</a>
</div>
</details>`;
const menueKnopf = (aktivText) => `<button type="button" class="vw-menue-knopf" aria-expanded="false" aria-controls="vw-menue" data-menue-knopf><span class="vw-menue-zeichen" aria-hidden="true"></span><span>Menü</span><span class="sr">, Sie sind bei ${esc(aktivText)}</span></button>`;

// Anmeldung mit Zugangscode, der Schullogin ist nur vorbereitet; die Lehrkraft ist angemeldet, die Klasse 7b ist offen
const LEHRKRAFT_ZUSATZ = `<div class="vw-anmeldung">${icon('person')}<p><b>Klasse 7b</b><span>Angemeldet mit Zugangscode</span></p></div>`;

/** Ganze Seite: bereich 'redaktion' | 'lehrkraft', aktiv = Navigationspunkt, titel für <title>, inhalt = Inhalt von #inhalt */
export function seite({ datei, bereich, aktiv, titel, inhalt, breite }) {
  const v = vorlageLesen();
  const bereichName = bereich === 'lehrkraft' ? 'Für Lehrkräfte' : 'Redaktion';
  let vor = v.vor
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(titel)} · ${bereichName} · klasseSachsen</title>`)
    .replace(/<a class="wortmarke" href="[^"]*">([\s\S]*?)<span class="bereich">[^<]*<\/span><\/a>/,
      `<a class="wortmarke" href="${NAV[bereich].start}">$1<span class="bereich">${bereichName}</span></a>`)
    .replace('</head>', `${MARKE_AUF}<link rel="stylesheet" href="stil/verwaltung.css">\n<link rel="stylesheet" href="stil/verwaltung-ansichten.css">\n${bereich === 'redaktion' ? '<link rel="stylesheet" href="stil/verwaltung-pruefung.css">\n' : ''}<script src="stil/lesbarkeit.js" defer></script>\n<script src="stil/lese-ampel.js" defer></script>\n<script src="stil/verwaltung.js" defer></script>\n<script src="stil/verwaltung-aktionen.js" defer></script>\n${MARKE_ZU}\n</head>`)
    // Menüknopf als letztes im Kopf, direkt vor der Leiste; „Zur Spielansicht“ bekommt einen Haken, damit es schmal ins Menü wandert
    // davor die Demo-Schublade für die Jury (nur ab 1024 px, schmal steht „Zur Auswahl“ im Menü)
    .replace(/<a class="neben(?: vw-nur-breit)?"( href="index\.html">[\s\S]*?<\/a>)(\s*<\/div>)/, (_, a, z) => `${MARKE_AUF}${demoSchublade()}${MARKE_ZU}<a class="neben vw-nur-breit"${a}${MARKE_AUF}${menueKnopf(NAV[bereich].punkte.find((p) => p.id === aktiv).text)}${MARKE_ZU}${z}`)
    // Erscheinungsbild stellt die SBG zentral in der Redaktion ein, nicht die Lehrkraft
    .replace(bereich === 'lehrkraft' ? /<details class="menue(?: vw-nur-breit)?" id="erscheinungsbild"[\s\S]*?<\/details>\n?/ : /$^/, '')
    // Redaktion unter 1024 px: kein Symbolknopf ohne Wort im Kopf (J2 20.12.2026), dieselbe Wahl steht im Menü unter „Gestaltung“
    .replace('<details class="menue" id="erscheinungsbild"', '<details class="menue vw-nur-breit" id="erscheinungsbild"')
    .replace('<a class="sprung" href="#inhalt">Zum Inhalt</a>', `<a class="sprung" href="#inhalt">Zum Inhalt</a>\n${MARKE_AUF}${spriteVw()}${MARKE_ZU}`);
  const grund = breite || 'Rahmen nach Breitenregel (1296/1464/1600 px), davon 272 px Seitenleiste neben dem Inhalt; die Messung zählt die Seitenleiste nicht';
  if (!vor.includes('data-menue-knopf')) throw new Error(`${datei}: Menüknopf fehlt, Kopf aus _quelle/bauen.mjs geändert`);
  const main = `<main class="arbeit-rahmen mit-seitenleiste vw-rahmen" data-bereich="${bereich}" data-breite="schmal: ${esc(grund)}">
${seitenleiste(bereich, aktiv, bereich === 'lehrkraft' ? LEHRKRAFT_ZUSATZ : '')}
<div id="inhalt" class="arbeit-inhalt vw" tabindex="-1">
${inhalt}
</div>
</main>`;
  writeFileSync(APP + datei, vor + main + v.nach, 'utf8');
  return datei;
}
