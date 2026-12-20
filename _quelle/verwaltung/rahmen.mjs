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

function seitenleiste(bereich, aktiv, zusatz = '') {
  const n = NAV[bereich];
  const li = n.punkte.map((p) => `<li><a href="${p.datei}"${p.id === aktiv ? ' aria-current="page"' : ''}${p.zahl ? ` aria-label="${esc(p.text)}, ${p.zahl[0]} ${esc(p.zahl[1])}"` : ''}>${icon(p.icon)}<span class="vw-nav-text">${esc(p.text)}</span>${p.zahl ? zahl(p.zahl[0]) : ''}</a></li>`).join('\n');
  return `<nav class="seitenleiste vw-seitenleiste" aria-label="${esc(n.titel)}"><p class="titel">${esc(n.titel)}</p><ul>\n${li}\n</ul>${zusatz}</nav>`;
}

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
    .replace('</head>', `${MARKE_AUF}<link rel="stylesheet" href="stil/verwaltung.css">\n<link rel="stylesheet" href="stil/verwaltung-ansichten.css">\n<script src="stil/lesbarkeit.js" defer></script>\n<script src="stil/lese-ampel.js" defer></script>\n<script src="stil/verwaltung.js" defer></script>\n<script src="stil/verwaltung-aktionen.js" defer></script>\n${MARKE_ZU}\n</head>`)
    // Erscheinungsbild stellt die SBG zentral in der Redaktion ein, nicht die Lehrkraft
    .replace(bereich === 'lehrkraft' ? /<details class="menue" id="erscheinungsbild"[\s\S]*?<\/details>\n?/ : /$^/, '')
    .replace('<a class="sprung" href="#inhalt">Zum Inhalt</a>', `<a class="sprung" href="#inhalt">Zum Inhalt</a>\n${MARKE_AUF}${spriteVw()}${MARKE_ZU}`);
  const grund = breite || 'Rahmen nach Breitenregel (1296/1464/1600 px), davon 272 px Seitenleiste neben dem Inhalt; die Messung zählt die Seitenleiste nicht';
  const main = `<main class="arbeit-rahmen mit-seitenleiste vw-rahmen" data-bereich="${bereich}" data-breite="schmal: ${esc(grund)}">
${seitenleiste(bereich, aktiv, bereich === 'lehrkraft' ? LEHRKRAFT_ZUSATZ : '')}
<div id="inhalt" class="arbeit-inhalt vw" tabindex="-1">
${inhalt}
</div>
</main>`;
  writeFileSync(APP + datei, vor + main + v.nach, 'utf8');
  return datei;
}
