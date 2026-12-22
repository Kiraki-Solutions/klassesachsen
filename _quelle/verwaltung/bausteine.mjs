// klasseSachsen · Bauteile der Arbeitsansichten (Lehrkraft, Redaktion): Seitenhülle, Kopfzeile, Felder, Zustände, Karten.
// Eine Form je Aufgabe: Feld = Beschriftung, Hinweis, Fehlertext, Eingabe (GOV.UK-Reihenfolge, VORBILDER-LEHRKRAFT-REDAKTION § G).
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCHIV, BEITRAEGE, ITEMS, ORTE, ZUSTAENDE } from './daten.mjs';
import { ITEMS as BB_ITEMS } from '../bildbeitrag/daten.mjs';

export const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const icon = (n) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;

// Zusatzsymbole der Arbeitsansichten (24er-Raster, Linie wie die Symbole des Rahmens)
export const SYMBOLE_VW = {
  drucker: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  warnung: '<path d="M12 3l10 18H2z"/><path d="M12 10v4.5M12 17.6v.1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/>',
  stift: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.5 6.5l4 4"/>',
  laut: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  herunter: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 18v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  muell: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  zu: '<path d="M6 6l12 12M18 6L6 18"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  telefon: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  post: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  rueck: '<path d="M4 4v6h6"/><path d="M5 15a8 8 0 1 0 2-8.5L4 10"/>',
  sperre: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3"/>',
  daten: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  ziel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.4 4-7 8-7s7.2 2.6 8 7"/>',
};

export const spriteVw = () =>
  `<svg class="sr" aria-hidden="true" focusable="false">${Object.entries(SYMBOLE_VW)
    .map(([n, p]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${p}</symbol>`).join('')}</svg>`;

export const ort = (id) => ORTE.find((o) => o.id === id);
export const item = (id) => ITEMS.find((i) => i.id === id);

const APP = fileURLToPath(new URL('../../app/', import.meta.url));

// Lese-Ampel: dieselben Dateien wie im Browser (stil/lesbarkeit.js, stil/lese-ampel.js), hier für den ersten Stand ohne Skript
const AMPEL_KTX = vm.createContext({});
AMPEL_KTX.globalThis = AMPEL_KTX;
for (const d of ['stil/lesbarkeit.js', 'stil/lese-ampel.js']) vm.runInContext(readFileSync(join(APP, d), 'utf8'), AMPEL_KTX);
export const AMPEL = AMPEL_KTX.klasseSachsenAmpel;
// Fundstücke mit zwei Seiten zeigen dasselbe Bild wie Sammlung und Ende der Station (Feld album, _quelle/bildbeitrag/daten.mjs)
const ALBUM = new Map(BB_ITEMS.filter((i) => i.album).map((i) => [i.id, i.album]));
const itemDatei = (id) => `bildbeitrag/items/${ALBUM.get(id) || id}.webp`;
export const itemDa = (id) => existsSync(join(APP, itemDatei(id)));

/** Item-Sticker als Bild; fehlt die Datei, ein Umriss mit Namen (wie ein leeres Feld der Collage) */
export function sticker(id, groesse = 96, alt) {
  const i = item(id);
  if (!i) return `<span class="vw-umriss" aria-hidden="true"></span>`;
  const text = alt === undefined ? i.name : alt;
  if (!itemDa(id)) return `<span class="vw-umriss" role="img" aria-label="${esc(text)}"><span>${esc(i.name)}</span></span>`;
  return `<img src="${itemDatei(id)}" width="${groesse}" height="${groesse}" alt="${esc(text)}" loading="lazy" decoding="async">`;
}

export const ortBild = (o, klein = true, alt = o.alt, cls = '') =>
  `<img${cls ? ` class="${cls}"` : ''} src="${o.bild}${klein ? '-klein' : ''}.webp" width="${klein ? 640 : 1600}" height="${klein ? 400 : 1000}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

export const zustand = (z, zusatz = '') =>
  `<span class="vw-zustand" data-zustand="${z}">${esc(ZUSTAENDE[z].name)}${zusatz ? `<span class="sr"> ${esc(zusatz)}</span>` : ''}</span>`;

// Zähler in der Leiste: sichtbar nur die Zahl, der Linkname trägt „…, 2 in Prüfung“ (aria-label in rahmen.mjs)
export const zahl = (n) => `<span class="vw-zahl" aria-hidden="true">${n}</span>`;

/** Bildbeitrag als fertiges Wappen, dasselbe Bild wie bei der Gruppe (gerendert mit app/bildbeitrag/collage-zeichnen.js,
 *  _quelle/bildbeitrag/galerie_bilder.mjs). Aufgerufen mit dem items-Feld eines Eintrags aus BEITRAEGE oder ARCHIV. */
const BILD_ZU = new Map([...BEITRAEGE, ...ARCHIV].map((b) => [b.items, b]));
export function beitragsbild(items, name) {
  const b = BILD_ZU.get(items);
  if (!b) throw new Error(`beitragsbild: kein Bauplan zu ${items}`);
  const liste = items.map((id) => item(id).name).join(', ');
  const mitte = item(b.mitte);
  return `<img class="vw-beitragsbild" src="${b.bild}" width="640" height="640" alt="${esc(name)}: Wappen mit ${esc(liste)}${mitte ? `, in der Mitte ${esc(mitte.name)}` : ''}" loading="lazy" decoding="async">`;
}

/** Seitenkopf: Pfad und Kicker (optional), Titel mit Zustand, Satz, Aktionen rechts (Hauptaktion zuletzt) */
export function kopfzeile({ pfad, kicker, titel, satz, aktionen = '', cls = '' }) {
  const p = pfad ? `<nav class="vw-pfad" aria-label="Pfad"><ol>${pfad.map((x) => x.href ? `<li><a href="${x.href}">${esc(x.text)}</a></li>` : `<li aria-current="page">${esc(x.text)}</li>`).join('')}</ol></nav>` : '';
  return `${p}<div class="vw-kopf${cls ? ' ' + cls : ''}">
<div class="vw-titel">${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
<h1 id="seitentitel">${esc(titel)}</h1>
${satz ? `<p class="satz">${satz}</p>` : ''}</div>
${aktionen ? `<div class="vw-aktionen">${aktionen}</div>` : ''}
</div>
<div class="vw-meldung" data-meldung role="status" aria-live="polite"></div>`;
}

export const haupt = (text, sym, attrs = '') => `<button type="button" class="haupt vw-haupt" data-hauptaktion ${attrs}>${sym ? icon(sym) : ''}${esc(text)}</button>`;
export const hauptLink = (text, href, sym) => `<a class="haupt vw-haupt" data-hauptaktion href="${href}">${esc(text)}${sym ? icon(sym) : ''}</a>`;
export const neben = (text, sym, attrs = '') => `<button type="button" class="neben vw-neben" ${attrs}>${sym ? icon(sym) : ''}${esc(text)}</button>`;
export const nebenLink = (text, href, sym) => `<a class="neben vw-neben" href="${href}">${sym ? icon(sym) : ''}${esc(text)}</a>`;
export const knopf = (text, sym, attrs = '', art = '') => `<button type="button" class="vw-knopf${art ? ' vw-knopf--' + art : ''}" ${attrs}>${sym ? icon(sym) : ''}<span>${esc(text)}</span></button>`;

/** Formularfeld nach GOV.UK: Beschriftung, Hinweis, Fehlertext, Eingabe */
export function feld({ id, label, hinweis, optional, typ = 'text', wert = '', attrs = '', breite, zeilen, zaehler, ampel, optionen }) {
  const beschr = [hinweis ? `${id}-hinweis` : '', `${id}-fehler`, zaehler ? `${id}-zaehler` : '', ampel ? `${id}-ampel` : ''].filter(Boolean).join(' ');
  let eingabe;
  if (zeilen) eingabe = `<textarea id="${id}" name="${id}" rows="${zeilen}" aria-describedby="${beschr}"${zaehler ? ` data-zaehler="${zaehler}"` : ''}${ampel ? ` data-ampel="${ampel}"` : ''} ${attrs}>${esc(wert)}</textarea>`;
  else if (optionen) eingabe = `<select id="${id}" name="${id}" aria-describedby="${beschr}" ${attrs}>${optionen.map((o) => `<option value="${esc(o.wert ?? o)}"${(o.wert ?? o) === wert ? ' selected' : ''}>${esc(o.text ?? o)}</option>`).join('')}</select>`;
  else eingabe = `<input id="${id}" name="${id}" type="${typ}" value="${esc(wert)}" aria-describedby="${beschr}"${zaehler ? ` data-zaehler="${zaehler}"` : ''} ${attrs}>`;
  return `<div class="vw-feld${breite ? ' vw-feld--' + breite : ''}" data-feld>
<label for="${id}">${esc(label)}${optional ? ' <span class="vw-optional">(optional)</span>' : ''}</label>
${hinweis ? `<p class="vw-hinweis" id="${id}-hinweis">${hinweis}</p>` : ''}
<p class="vw-fehlertext" id="${id}-fehler">${icon('warnung')}<span></span></p>
${eingabe}
${zaehler ? `<p class="vw-zaehler" id="${id}-zaehler" aria-live="polite" data-zaehler-text></p>` : ''}
${ampel ? `<div class="vw-ampel" id="${id}-ampel" data-ampel-ausgabe data-stufe="${AMPEL.stufe(wert, ampel)}">${AMPEL.html(wert, ampel)}</div>` : ''}
</div>`;
}

/** Fehlerübersicht über dem Formular; wird per Skript gefüllt (Sprunglinks zu den Feldern) */
export const fehlerliste = (id) => `<div class="vw-fehlerliste" id="${id}" tabindex="-1" hidden>
<h2>${icon('warnung')}<span data-fehler-titel>Bitte prüfen Sie Ihre Angaben</span></h2><ul data-fehler-punkte></ul></div>`;

export function abschnitt(id, titel, satz, inhalt, { aktionen = '', cls = '' } = {}) {
  return `<section class="vw-abschnitt${cls ? ' ' + cls : ''}" aria-labelledby="${id}">
<div class="vw-abschnitt-kopf"><div><h2 id="${id}">${esc(titel)}</h2>${satz ? `<p class="vw-leise">${satz}</p>` : ''}</div>${aktionen ? `<div class="vw-abschnitt-aktionen">${aktionen}</div>` : ''}</div>
${inhalt}
</section>`;
}

export function dialog(id, titel, inhalt, fuss) {
  return `<dialog class="vw-dialog" id="${id}" aria-labelledby="${id}-titel">
<div class="vw-dialog-kopf"><h2 id="${id}-titel">${esc(titel)}</h2><button type="button" class="vw-rund" data-dialog-zu aria-label="Schließen">${icon('zu')}</button></div>
<div class="vw-dialog-inhalt" tabindex="0" role="region" aria-labelledby="${id}-titel">${inhalt}</div>
${fuss ? `<div class="vw-dialog-fuss">${fuss}</div>` : ''}
</dialog>`;
}
