// A15 Sammlung: Album je Ort mit Stickern, Silhouetten für Fehlendes, Zähler gesamt und je Ort.
import { BEISPIEL_GESAMMELT, ITEMS, ORTE } from './daten.mjs';
import { albumBild, bb, esc, feld, fassung, icon, ortAntwort, stickerPfad, vorleseKnopf } from './hilfen.mjs';
import { ORTE as KARTEN_ORTE, ORTE_GESAMT } from '../spielwelt/daten.mjs';
import { figurAnpassen } from '../spielwelt/figur.mjs';

/** Lange Wörter in Stickernamen mit weichem Trennstrich: Chromium trennt Deutsch nicht überall selbst, am 320-px-Handy stießen die
   Schilder sonst aneinander. Nur in der Anzeige, nie in Daten oder Vorlese-Schlüsseln. */
const TRENNUNG = { Geschwungenes: 'Geschwun\u00ADgenes', Riesenschaukel: 'Riesen\u00ADschaukel', Kamelienhaus: 'Kamelien\u00ADhaus', Bischofsburg: 'Bischofs\u00ADburg', 'Basaltsäule': 'Basalt\u00ADsäule', Burgfenster: 'Burg\u00ADfenster', Albrechtsburg: 'Albrechts\u00ADburg' };
const trennen = (t) => t.replace(/[A-Za-zÄÖÜäöüß]{11,}/g, (w) => TRENNUNG[w] || w);

/** Kopf der Sammlung, sobald die Gruppe ihr Bild abgegeben hat: Satz (normal, einfach) und Knopf je Stand des Bildes */
const BILDSATZ = {
  wartet: ['Euer Bild ist abgegeben. Jetzt schaut es eure Lehrkraft an.', 'Euer Bild ist abgegeben. Eure Lehrkraft schaut es an.', 'Bild ansehen'],
  familie: ['Euer Bild ist fertig. Gebt es jetzt für die Ausstellung frei.', 'Euer Bild ist fertig. Gebt es jetzt frei.', 'Bild freigeben'],
  zurueck: ['Eure Lehrkraft hat einen Hinweis zu eurem Bild.', 'Eure Lehrkraft hat einen Hinweis für euch.', 'Hinweis lesen'],
  freigegeben: ['Geschafft! Aus euren Fundstücken ist euer Bild von Sachsen geworden.', 'Geschafft! Das ist euer Bild von Sachsen.', 'Bild ansehen'],
};
const gesammelt = new Set(BEISPIEL_GESAMMELT.map(([id]) => id));

function ring(n, von, gross = false) {
  const r = gross ? 34 : 15, u = 2 * Math.PI * r, s = gross ? 8 : 5, d = (r + s) * 2;
  return `<svg class="bb-ring" viewBox="0 0 ${d} ${d}" width="${d}" height="${d}" aria-hidden="true" focusable="false">`
    + `<circle cx="${d / 2}" cy="${d / 2}" r="${r}" class="bb-ring-grund" stroke-width="${s}"/>`
    + `<circle cx="${d / 2}" cy="${d / 2}" r="${r}" class="bb-ring-wert" stroke-width="${s}" stroke-dasharray="${u.toFixed(2)}" `
    + `stroke-dashoffset="${(u * (1 - n / von)).toFixed(2)}" data-ring-umfang="${u.toFixed(2)}" transform="rotate(-90 ${d / 2} ${d / 2})"/></svg>`;
}

function sticker(it) {
  const da = gesammelt.has(it.id), f = feld(it.feld);
  const bild = stickerPfad(albumBild(it));
  return `<li><button type="button" class="bb-sticker" data-item="${it.id}" data-gefunden="${da ? 'ja' : 'nein'}" aria-haspopup="dialog">`
    + `<span class="bb-sticker-bild"><img src="${bild}" width="768" height="768" alt="" loading="lazy" decoding="async"></span>`
    + `<span class="bb-sticker-text"><span class="bb-sticker-name"><span class="bb-wenn-da">${trennen(esc(it.name))}</span><span class="bb-wenn-fehlt">Noch offen</span></span><span class="sr">, </span>`
    + `<span class="bb-sticker-info"><span class="bb-wenn-da">${bb(f.id)}${esc(f.name)}${it.wende ? ` · ${bb('wende')}zwei Seiten` : ''}</span>`
    + `<span class="bb-wenn-fehlt">${esc(it.herkunft)}</span></span></span>`
    + `<span class="sr bb-wenn-da">, gefunden. Details öffnen</span><span class="sr bb-wenn-fehlt">, ${esc(it.name)} ist noch nicht gefunden.</span></button></li>`;
}

function ortAbschnitt(id, i) {
  const erster = i === 0;
  const o = ORTE[id], liste = ITEMS.filter((i) => i.ort === id), n = liste.filter((i) => gesammelt.has(i.id)).length;
  return `<section class="bb-ort" aria-labelledby="ort-${id}" data-ort="${id}" style="--stueck:${liste.length}">
<img class="bb-ort-grund" src="bild/verwaltung/ort-${id}.webp" width="1600" height="1000" alt="" decoding="async"${erster ? '' : ' loading="lazy"'}>
<div class="bb-ort-kopf"><div class="bb-ort-titel"><h2 id="ort-${id}">${icon('ort')}${esc(o.name)}</h2></div>
<p class="bb-ort-zahl">${ring(n, liste.length)}<span><b data-zahl-ort="${id}">${n}</b> von ${liste.length}</span></p></div>
<ul class="bb-sticker-raster" role="list">${liste.map(sticker).join('')}</ul>
${ortAntwort(id, 'ort')}
</section>`;
}

export function sammlungInhalt() {
  const n = ITEMS.filter((i) => gesammelt.has(i.id)).length, weitere = ORTE_GESAMT - KARTEN_ORTE.length;
  return `<div class="bb-album-buehne">
<section class="tafel bb-album" aria-labelledby="titel">
<header class="bb-album-kopf">
<a class="bb-album-bild" href="freigabe.html" data-album-bild><canvas width="512" height="512" role="img" aria-label="Euer Bild von Sachsen"></canvas></a>
<div class="bb-album-titel"><p class="kicker">Unterwegs gefunden</p><h1 id="titel">Eure Sammlung</h1>
<p class="satz bb-album-leer">${fassung({ normal: 'Für jedes Rätsel bekommt ihr ein Fundstück. Daraus baut ihr später euer Bild zur Frage: Was ist sächsisch?',
    einfach: 'Für jedes Rätsel gibt es ein Fundstück. Daraus baut ihr später ein Bild. Die Frage ist: Was ist sächsisch?' })}</p>
<p class="satz bb-album-voll">${fassung({ normal: 'Das sind eure Fundstücke aus den Rätseln. Daraus baut ihr euer Bild zur Frage: Was ist sächsisch?',
    einfach: 'Das sind eure Fundstücke aus den Rätseln. Daraus baut ihr ein Bild. Die Frage ist: Was ist sächsisch?' })}</p>
<p class="satz bb-album-bildsatz" data-album-bildsatz data-saetze="${esc(JSON.stringify(BILDSATZ))}"></p>
<div class="bb-album-knoepfe"><a class="haupt" href="collage.html" data-hauptaktion data-finale-zeigen data-album-weg>${bb('gestalten')}${bb('auge')}<span data-album-weg-text>Bild bauen</span></a>
<a class="haupt" href="albrechtsburg.html?station=grubenschacht" data-hauptaktion data-finale-sperre data-finale-weg>${icon('karte')}<span>Zur Station <span data-finale-ziel>Grubenschacht</span></span></a>
<a class="neben" href="karte.html">${icon('karte')}Zur Karte</a></div>
<p class="bb-album-sperre" data-finale-sperre>${icon('schloss')}<span>Das Bild kommt zum Schluss. Spielt erst alle Stationen der Albrechtsburg, <b data-finale-rest>noch 1: Grubenschacht</b>.</span></p></div>
<div class="bb-gesamt" aria-label="${n} von ${ITEMS.length} Fundstücken gefunden">${ring(n, ITEMS.length, true)}
<p><b data-zahl-gesamt>${n}</b><span>von ${ITEMS.length}</span></p><span class="bb-gesamt-text">Fundstücke</span></div>
</header>
${Object.keys(ORTE).map(ortAbschnitt).join('\n')}
<p class="bb-album-fuss">${bb('wende')}<span>${fassung({ normal: 'Manche Fundstücke haben zwei Seiten. Ihr wählt später, welche Seite ins Bild kommt.',
    einfach: 'Manche Fundstücke haben zwei Seiten. Ihr wählt später eine Seite.' })}</span></p>
${figurAnpassen(ITEMS, gesammelt, ORTE)}
<div class="bb-album-weiter"><p>${fassung({ normal: `In Sachsen warten noch mehr Fundstücke: ${weitere} weitere Orte kommen ab April 2028.`,
    einfach: `In Sachsen gibt es noch mehr Fundstücke. Ab April 2028 kommen ${weitere} weitere Orte.` })}</p>
<a class="neben" href="karte.html">${icon('karte')}Zur Karte</a></div>
</section>
</div>
<dialog class="bb-dialog bb-detail" id="bb-detail" aria-labelledby="bb-detail-titel">
<div class="bb-dialog-innen">
<button type="button" class="rund bb-dialog-zu" data-dialog-zu aria-label="Schließen">${bb('schliessen')}</button>
<div class="bb-detail-bild"><img src="${stickerPfad('geteilte-karte')}" width="768" height="768" alt="" data-detail-bild></div>
<div class="bb-detail-text"><p class="kicker" data-detail-ort>Albrechtsburg Meißen</p>
<h2 id="bb-detail-titel" data-detail-name>Die geteilte Karte</h2>
<p class="bb-detail-feld" data-detail-feld>${bb('macht')}Feld Macht</p>
<div class="bb-vorlese" data-vorlese-rahmen><p class="bb-detail-satz" data-detail-satz></p>${vorleseKnopf('item-geteilte-karte')}</div>
<div class="bb-detail-wende" data-detail-wende hidden></div>
<p class="bb-detail-herkunft" data-detail-herkunft></p></div>
</div>
</dialog>`;
}
