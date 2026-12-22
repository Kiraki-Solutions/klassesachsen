// klasseSachsen · Teil D: gemeinsame Bausteine der vier Ansichten (Sammlung, Bildbeitrag, Freigabe, Einstellungen).
import { FELDER, ITEMS, LEITFRAGE, ORTE } from './daten.mjs';

export const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Symbol aus dem Sprite des Rahmens (#i-…). */
export const icon = (n) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
/** Symbol aus dem eigenen Sprite (#bb-…). */
export const bb = (n, k = '') => `<svg class="i bb-i${k ? ' ' + k : ''}" aria-hidden="true" focusable="false"><use href="#bb-${n}"/></svg>`;

const PFADE = {
  macht: '<path d="M3.5 18.5h17M4.5 18.5 3 8l5 4 4-7 4 7 5-4-1.5 10.5"/><circle cx="12" cy="4.2" r=".9"/>',
  raum: '<path d="M5 21V9.5h2.6V7h2.2v2.5h4.4V7h2.2v2.5H19V21z"/><path d="M10 21v-4.2a2 2 0 0 1 4 0V21M3 21h18"/>',
  begegnung: '<path d="M3.5 5.5h10.5v7.2H8.2l-3 2.8v-2.8H3.5z"/><path d="M14 9.2h6.5v7h-1.7v2.6l-2.9-2.6H10.5v-3.5"/>',
  glaube: '<path d="M12 2.5v4M10 4.4h4M7.5 21V11l4.5-4.4 4.5 4.4v10M3.5 21h17"/><path d="M10.6 21v-3.6a1.4 1.4 0 0 1 2.8 0V21M12 11.5v2"/>',
  kultur: '<path d="M4.5 4.5h15v6.2a7.5 7.5 0 0 1-15 0z"/><path d="M8.6 9.2h.1M15.3 9.2h.1M9 13.2a3.6 3.6 0 0 0 6 0"/>',
  innovation: '<path d="M9.2 18h5.6M10.2 21h3.6M12 3a6 6 0 0 0-3.6 10.8c.7.5 1 1.3 1 2.2h5.2c0-.9.3-1.7 1-2.2A6 6 0 0 0 12 3z"/>',
  minderheit: '<path d="M8.5 12.5V6a1.5 1.5 0 0 1 3 0v5M11.5 10.5V4.2a1.5 1.5 0 0 1 3 0v6.3M14.5 10.8V6.5a1.5 1.5 0 0 1 3 0v7c0 4.1-2.6 7-6.1 7-2.6 0-4.3-1.4-5.5-3.6l-2.2-4.2a1.5 1.5 0 0 1 2.6-1.5l1.7 2.6"/>',
  hand: '<path d="M8.5 12.5V6a1.5 1.5 0 0 1 3 0v5M11.5 10.5V4.2a1.5 1.5 0 0 1 3 0v6.3M14.5 10.8V6.5a1.5 1.5 0 0 1 3 0v7c0 4.1-2.6 7-6.1 7-2.6 0-4.3-1.4-5.5-3.6l-2.2-4.2a1.5 1.5 0 0 1 2.6-1.5l1.7 2.6"/>',
  rueckgaengig: '<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9.5a5 5 0 0 1 0 10H11"/>',
  wiederholen: '<path d="m15 7 4.5 4.5L15 16"/><path d="M19 11.5H9.5a5 5 0 0 0 0 10H13"/>',
  leeren: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  wende: '<path d="M4 9.5h13.5l-3.5-3.5M20 14.5H6.5l3.5 3.5"/>',
  ton: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
  stopp: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  laden: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4.5 16v3a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-3"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  schliessen: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  schublade: '<path d="M4 8.5h16v11H4z"/><path d="M4 8.5 6.5 4h11L20 8.5M10 13h4"/>',
  lupe: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  schrift: '<path d="M3.5 19 8.2 6h1.6l4.7 13M5.3 14.5h7.4M15 19l2.9-8h1.2L22 19M16 16.5h4.2"/>',
  kontrast: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor" stroke="none"/>',
  auge: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  tempo: '<path d="M4.5 16a7.5 7.5 0 1 1 15 0"/><path d="m12 16 3.5-4.5"/><path d="M3.5 19.5h17"/>',
  buch: '<path d="M4 5.5c2.8-1 5.6-.8 8 .8 2.4-1.6 5.2-1.8 8-.8V19c-2.8-1-5.6-.8-8 .8-2.4-1.6-5.2-1.8-8-.8z"/><path d="M12 6.3v13.5"/>',
  kleiner: '<path d="M20 10h-6V4M14 10l6.5-6.5M4 14h6v6M10 14l-6.5 6.5"/>',
  groesser: '<path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5"/>',
  drehen: '<path d="M19.5 12.5A7.5 7.5 0 1 1 17 6.4L19.5 8.6"/><path d="M19.8 3.8v5h-5"/>',
  schieben: '<path d="M12 3.5v17M3.5 12h17M9.5 6 12 3.5 14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5 3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>',
  gestalten: '<path d="M4 20l4.5-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.5 16z"/><path d="M14 7.5l2.5 2.5"/>',
};
/** Eigener Sprite, einmal je Seite direkt nach dem Sprite des Rahmens. */
export const sprite = () => '<svg class="sr" id="bb-sprite" aria-hidden="true" focusable="false">'
  + Object.entries(PFADE).map(([n, p]) => `<symbol id="bb-${n}" viewBox="0 0 24 24">${p}</symbol>`).join('') + '</svg>';

export const feld = (id) => FELDER.find((f) => f.id === id);
export const item = (id) => ITEMS.find((i) => i.id === id);
export const ort = (id) => ORTE[id];
export const bildVon = (it, seite) => {
  if (!it.wende) return it.bild;
  const w = it.wende.find((x) => x.id === seite) || it.wende[0];
  return w.bild;
};
/** Bild in der Sammlung: bei zwei Seiten dasselbe, das die Kinder am Ende der Station bekommen (app/spiele/inhalte.js item.foto); die Wahl der Seite in der Collage bleibt davon unberührt. */
export const albumBild = (it) => it.album || bildVon(it);
export const stickerPfad = (name) => `bildbeitrag/items/${name}.webp`;

/** Zwei Fassungen eines Satzes (normal / einfache Sprache); ohne Skript gilt „normal“. */
/** Einfache Fassung: jeder Satz in eigener Zeile. */
const zeilen = (t) => t.split(/(?<=[.!?])\s+/).map((z) => `<span class="bb-satzzeile">${esc(z)}</span>`).join(' ');
export const fassung = (s, ziel = '') => `<span data-fassung="normal"${ziel ? ` data-vorlese-ziel="${ziel}-normal"` : ''}>${esc(s.normal)}</span>`
  + `<span data-fassung="einfach"${ziel ? ` data-vorlese-ziel="${ziel}-einfach"` : ''}>${zeilen(s.einfach)}</span>`;

/** Vorlese-Text eines Items, genau wie er gesprochen wird. */
export const vorleseText = (it, f) => [it.satz[f]].concat((it.wende || []).map((w) => `${w.name}: ${w.satz[f]}`)).join(' ');

/** Vorlese-Knopf (Ton aus Datei oder Gerätestimme, ohne Vermerk zur Stimme; die Seite „Einsatz von KI“ nennt sie). */
export const vorleseKnopf = (id, klein = false) => `<button type="button" class="bb-vorlesen${klein ? ' bb-vorlesen--klein' : ''}" data-vorlesen-knopf data-vorlese="${id}" aria-pressed="false">`
  + `${bb('ton', 'bb-ton-an')}${bb('stopp', 'bb-ton-aus')}<span class="bb-vorlesen-text" data-vorlesen-text>Vorlesen</span></button>`;

/** Antwort eines Orts auf die Leitfrage. art „ort“: Band in der Sammlung; art „finale“: Karte mit drei Fundstücken;
 * art „werk“: dieselbe Karte ohne Begründung (Freigabe). data-red-*: Antwort und Begründung aus der Redaktion (spielwelt/spielstand.js).
 * [data-eigene-bilder] und [data-eigen] füllt bildbeitrag/antworten.js aus dem Bild der Gruppe. */
export function ortAntwort(id, art) {
  const o = ORTE[id], red = (f) => ` data-red-ort="${id}" data-red-feld="${f}"`;
  const warum = `<p class="bb-antwort-warum"${red('warum')}>${fassung(o.warum)}</p>`;
  if (art === 'ort') return `<div class="bb-antwort" data-antwort="${id}"><p class="bb-antwort-frage">${esc(LEITFRAGE)}</p>`
    + `<p class="bb-antwort-wort"${red('antwort')}>${esc(o.antwort)}</p>${warum}</div>`;
  return `<li class="bb-antwort-karte" data-antwort="${id}"><div class="bb-antwort-bilder" aria-hidden="true" data-eigene-bilder>${o.zeigt.map((z) => {
    const [i, seite] = [].concat(z);
    return `<img src="${stickerPfad(bildVon(item(i), seite))}" width="768" height="768" alt="" loading="lazy" decoding="async">`;
  }).join('')}</div>`
    + `<p class="bb-antwort-ort">${icon('ort')}${esc(o.kurz)}</p><h3 class="bb-antwort-wort"${red('antwort')}>${esc(o.antwort)}</h3>`
    + `<p class="bb-antwort-eigen" data-eigen hidden></p>${art === 'werk' ? '' : warum}</li>`;
}

/** Abschnitt „Was ist sächsisch?“ mit den drei Antworten, beantwortet aus dem Bild der Gruppe (Werkstatt: art „finale“, Freigabe: art „werk“). */
export function antwortenAbschnitt(art) {
  return `<section class="tafel bb-antworten${art === 'werk' ? ' bb-antworten--werk' : ''}" aria-labelledby="bb-antworten-titel">
<div class="bb-antworten-kopf"><h2 id="bb-antworten-titel">${esc(LEITFRAGE)}</h2>
<p data-antworten-satz>${fassung({ normal: 'Drei Orte, drei Antworten. Welche steckt in eurem Bild?', einfach: 'Drei Orte geben drei Antworten. Welche passt zu eurem Bild?' })}</p></div>
<ul class="bb-antworten-reihe" role="list">${Object.keys(ORTE).map((id) => ortAntwort(id, art)).join('\n')}</ul>
</section>`;
}

export const datumDe = (iso) => {
  const [j, m, t] = iso.slice(0, 10).split('-').map(Number);
  const monate = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  return `${t}. ${monate[m - 1]} ${j}`;
};

/**
 * Sperre bis zum Abschluss der finalen Quest. Steht in Bildbeitrag und Freigabe vor dem Inhalt; sichtbar nur bei <html
 * data-finale="laeuft"> (spielwelt/finale.js,
 * stil/rahmen.css). Weg zur ersten offenen Station, Stationen mit Haken, Bild der Albrechtsburg als Ziel.
 */
export function finaleSperre(kicker) {
  return `<section class="tafel finale-sperre" data-finale-sperre aria-labelledby="finale-titel">
<figure class="finale-bild"><img src="bild/verwaltung/ort-albrechtsburg-klein.webp" width="640" height="400" alt="Die Albrechtsburg in Meißen über der Elbe" decoding="async"></figure>
<div class="finale-text"><p class="kicker">${icon('schloss')}${esc(kicker)}</p>
<h1 id="finale-titel">Erst die Albrechtsburg schaffen</h1>
<p class="satz"><span data-fassung="normal">Hier baut ihr aus euren Fundstücken ein Bild für die Ausstellung. Das kommt zum Schluss, wenn ihr alle Stationen der Albrechtsburg gespielt habt. Es <span data-finale-verb>fehlt</span> <b data-finale-rest>noch 1: Grubenschacht</b>.</span><span data-fassung="einfach"><span class="bb-satzzeile">Hier baut ihr aus euren Fundstücken ein Bild.</span> <span class="bb-satzzeile">Das kommt zum Schluss.</span> <span class="bb-satzzeile">Spielt erst alle Stationen der Albrechtsburg.</span> <span class="bb-satzzeile">Es <span data-finale-verb>fehlt</span> <b data-finale-rest>noch 1: Grubenschacht</b>.</span></span></p>
<p class="finale-zahl"><b data-finale-zahl>4 von 5</b> Stationen gespielt</p>
<ul class="finale-liste" role="list" data-finale-liste></ul>
<div class="finale-knoepfe"><a class="haupt" href="albrechtsburg.html?station=grubenschacht" data-finale-weg data-hauptaktion>${icon('karte')}<span>Zur Station <span data-finale-ziel>Grubenschacht</span></span></a>
<a class="neben" href="sammlung.html">${icon('beutel')}Zur Sammlung</a></div></div>
</section>`;
}
