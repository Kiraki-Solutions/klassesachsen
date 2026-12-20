// klasseSachsen · Ansichten der Spielwelt (P3 Stufe 1, Teil A): Start, Quest-Karte in zwei Ebenen (Sachsen, Albrechtsburg),
// Stationen. Aufruf aus _quelle/bauen.mjs: spielweltSeiten(h) mit den Rahmen-Helfern des Gerüsts; liefert { datei: html }.
// Ohne JavaScript zeigt jede Ansicht ihren Inhalt als Liste und Text; Skripte in app/spielwelt/ ergänzen Zoom, Auswahl,
// Vorlesen, Spielstand und Minispiel. Texte für Kinder nach festen Sprachregeln (Lese-Ampel grün).
import { readFileSync } from 'node:fs';
import { emblem, sachsenSvg, symbole } from './bauteile.mjs';
import { figurBild, figurKopf, figurWahl } from './figur.mjs';
import { BEISPIEL_GESPIELT, BEISPIEL_ZEIT, FINALE_ORT, GESCHOSSE, ORTE, ORTE_GESAMT, PUNKTE, SACHSEN, SPIELARTEN, START, STATIONEN, VERMERK_GEO, WEG } from './daten.mjs';
/* Ein Codeschema überall: Gruppencodes der Lehrkraft und Ortscodes der Redaktion aus deren Daten */
import { CODES as GRUPPEN_CODES, ORTE as RED_ORTE, WORTLISTEN } from '../verwaltung/daten.mjs';
const ortCode = (id) => (RED_ORTE.find((o) => o.id === id) || {}).code || '';
/* Ortsprüfung: spielwelt/ortpruefung.js liest Ortsname, Lage (nur auf dem Gerät verglichen)
   und alle Ortscodes, um fremde QR-Inhalte und Codes anderer Orte zu erkennen */
const ortPruefAttr = (id) => {
  const o = RED_ORTE.find((x) => x.id === id) || {};
  const alle = RED_ORTE.map((x) => `${x.code}:${x.name}`).join('|');
  return ` data-ort-name="${o.name || ''}" data-lage="${(o.lage || '').replace(/\s/g, '')}" data-ortcodes="${alle}"`;
};
/* Teamnamen für Familien aus den Wortlisten der Lehrkraft; Schulklassen bekommen den Namen zum Code (vergibt die Lehrkraft) */
const TEAMNAMEN = WORTLISTEN.motive.map((m) => `Team ${m}`);
// Startvorschlag im Feld; „Anderer Vorschlag“ nimmt den nächsten Namen der Liste (spielwelt/start.js)
const TEAMNAME_VORSCHLAG = 'Team Wappenlöwe';
const TEAMNAMEN_START = TEAMNAMEN.includes(TEAMNAME_VORSCHLAG) ? TEAMNAMEN : [...TEAMNAMEN, TEAMNAME_VORSCHLAG];
const ortEinfach = (id) => (RED_ORTE.find((o) => o.id === id) || {}).einfach || '';
/* Fassung in einfacher Sprache: tauscht spielwelt/spielstand.js beim Laden ein, wenn der Schalter an ist */
const einfachAttr = (h, text) => (text ? ` data-einfach="${h.esc(text)}"` : '');

const KARTE_QUELLE = 'Grenze zu Polen und Tschechien vereinfacht nach © BKG 2026, dl-de/by-2-0';
const stationDatei = (s) => (s.id === 'grubenschacht' ? 'station.html' : `station-${s.id}.html`);
const ortDatei = (o) => o.ebene || stationDatei(STATIONEN.find((s) => s.id === o.station));
const spielName = (s) => SPIELARTEN[s.spiel] || s.format;
/* Weitere Orte im Produkt: die übrigen der 15 Quest-Orte gehen mit dem Betrieb am 28. April 2028 auf */
const WEITERE_ORTE = `${ORTE_GESAMT - ORTE.length} weitere Orte ab April 2028`;
const stationenVon = (o) => STATIONEN.filter((s) => s.ort === o.id);
const prozent = (v) => `${(v * 100).toFixed(2)}%`;
/* Burgbild erweitert: das gemalte Bild (2360 × 1640) liegt unverändert
   in der Mitte einer größeren Fläche (burg_erweitern.py, Ränder aus burg-erweiterung.json). PUNKTE bleiben im alten Maß und werden
   hier in Anteile der neuen Fläche umgerechnet */
const BURG_ALT = { w: 2360, h: 1640 };
const BURG_RAND = JSON.parse(readFileSync(new URL('./burg-erweiterung.json', import.meta.url), 'utf8'));
const BURG = { w: BURG_ALT.w + BURG_RAND.links + BURG_RAND.rechts, h: BURG_ALT.h + BURG_RAND.oben + BURG_RAND.unten };
const burgLage = (p) => (p ? [(p[0] * BURG_ALT.w + BURG_RAND.links) / BURG.w, (p[1] * BURG_ALT.h + BURG_RAND.oben) / BURG.h] : p);
const minuten = (n) => `etwa ${n} Minuten`;
/* Listenzeile je Ort: Spielzahl und Dauer (der Satz zum Ort steht nur auf der Ortstafel, jede Aussage einmal je Ansicht) */
/* Felder, die „Veröffentlichen“ im Orts-Editor der Redaktion ändert (localStorage „klassesachsen-redaktion“, spielstand.js) */
const red = (ort, feld) => ` data-red-ort="${ort}" data-red-feld="${feld}"`;
const listenZeile = (o) => { const st = stationenVon(o); return `${st.map((s) => s.name).join(', ')} · <span${red(o.id, 'zeit')}>${minuten(o.dauer)}</span>`; };
const json = (wert) => JSON.stringify(wert).replace(/'/g, '&#39;');

function kopfMit(h, titel, skript) {
  const karteCss = skript === 'start' ? '' : '\n<link rel="stylesheet" href="stil/spielwelt-karte.css">\n<link rel="stylesheet" href="stil/ortpruefung.css">';
  /* Stil der Minispiele (Teil B) gleich im Kopf, sonst springt die Spielfläche beim Nachladen (CLS) */
  const spielCss = skript === 'station' ? '\n<link rel="stylesheet" href="spiele/minispiele.css" data-minispiele-stil>' : '';
  return h.kopf(titel).replace('</head>', `<link rel="stylesheet" href="stil/spielwelt.css">${karteCss}${spielCss}
<script src="spielwelt/kopfmass.js" defer></script>
<script src="spielwelt/spielstand.js" defer></script>
<script src="spielwelt/vorlesen.js" defer></script>
<script src="spielwelt/offline.js" defer></script>
<script src="spielwelt/${skript}.js" defer></script>${skript === 'start' ? '' : '\n<script src="spielwelt/ortpruefung.js" defer></script>'}${skript === 'karte' ? '\n<script src="spielwelt/karte-auswahl.js" defer></script>' : ''}
</head>`);
}

const vorlesen = (h, ziel, name) =>
  `<button type="button" class="rund sw-vorlesen" data-vorlesen="${ziel}" aria-label="${h.esc(name)} vorlesen">${h.icon('laut')}</button>`;
/* Quellenvermerk (Lizenzpflicht): am Computer als leise Zeile in der Ecke, am Handy als „i“-Knopf, der den Vermerk aufklappt */
const vermerk = (text) => `<aside class="sw-vermerk" aria-label="Quellenangabe"><p class="sw-vermerk-text">${text}</p><details class="sw-vermerk-i"><summary aria-label="Quelle der Karte und Bilder">i</summary><p>${text}</p></details></aside>`;
/* kurz: kürzere Fassung, die am Handy sichtbar steht (Burg und Ruprecht bleiben frei); vorgelesen wird immer der ganze Satz */
const figur = (art, id, text, h, kurz = '') => `<div class="sw-figur sw-figur--${art}" aria-hidden="true"></div>
<div class="sw-blase sw-blase--${art}${kurz ? ' sw-blase--kurz' : ''}"><p id="${id}"${kurz ? ' class="sw-blase-lang"' : ''}${art === 'burg' ? ' data-tipp' : ''}${art === 'karte' ? ` data-finale-blase="${h.esc(BLASE_FINALE)}"` : ''}>${h.esc(text)}</p>${kurz ? `<p class="sw-blase-kurz" aria-hidden="true">${h.esc(kurz)}</p>` : ''}${vorlesen(h, id, 'Ruprechts Satz')}</div>`;

/* ---------------------------------------------------------------- Start */
/* Ruprechts Satz auf der Sachsen-Karte, sobald alle Stationen der Albrechtsburg gespielt sind (spielwelt/finale.js) */
const BLASE_FINALE = 'Ihr habt die Albrechtsburg geschafft. Jetzt baut ihr euer Bild!';

function startSeite(h) {
  const schritte = START.schritte.map((s, i) => `<li><span class="sw-schritt-bild" aria-hidden="true">${h.icon(s.icon)}<b>${i + 1}</b></span>
<span class="sw-schritt-titel">${h.esc(s.titel)}</span><span class="sw-schritt-text">${h.esc(s.text)}</span></li>`).join('\n');
  return `${kopfMit(h, 'klasseSachsen', 'start')}
<body class="buehne-seite sw-start" data-schritt="start">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${h.sprite()}${symbole()}
<div class="buehne sw-buehne">
<div class="sw-welt" role="img" aria-label="Der Burgberg in Meißen von der Elbe aus: die Albrechtsburg mit roten Dächern und weißen Giebeln, daneben die Türme des Doms, davor Häuser und Wiese."></div>
<header class="kopf">
${h.laPlatz()}
<div class="gruppe"><a class="neben nur-gross" href="lehrkraft.html">${h.icon('kind')}Für Lehrkräfte</a>
${h.einfachKnopf()}
${h.demoKnopf()}
${h.hilfeKnopf()}</div>
</header>
<main id="inhalt" class="sw-start-main" data-breite="schmal: Spielszene, die Welt füllt die ganze Breite, Titel und Knöpfe liegen als HUD darüber">
<div class="sw-titelblock"><h1 class="logo sw-logo">klasse<b>Sachsen</b></h1>
<p class="sw-unter">${h.esc(START.unter)}</p></div>
${figur('start', 'blase-start', START.blase, h, START.blaseKurz)}
<div class="sw-start-unten">
<div class="wahl sw-wahl" role="group" aria-label="Wer spielt?" data-wahl data-gruppen-art><button type="button" aria-pressed="true" data-art="schulklasse">${h.icon('kind')}Schulklasse</button><button type="button" aria-pressed="false" data-art="familie">${h.icon('haus')}Familie</button></div>
<a class="haupt sw-los sw-los--neu" href="#los" data-hauptaktion data-los>Losspielen ${h.icon('pfeil')}</a>
<a class="haupt sw-los sw-los--weiter" href="karte.html" data-weiterspielen-knopf><span class="sw-los-text">Weiterspielen<span class="sw-los-gruppe" data-weiter-gruppe></span></span>${h.icon('pfeil')}</a>
<a class="neben sw-los-andere" href="#los" data-los>Andere Gruppe</a>
<a class="sw-lehrkraft-link nur-klein" href="lehrkraft.html">${h.icon('kind')}Für Lehrkräfte: Ablauf und Gruppencodes</a>
</div>
<section class="tafel sw-los-tafel" id="los" aria-labelledby="los-titel" data-los-tafel tabindex="-1">
<p class="kicker" data-los-kicker>Schulklasse</p>
<h2 id="los-titel">Los geht’s!</h2>
<div class="sw-wer"><p class="sw-wer-frage" id="wer-frage">Wer spielt?</p>
<div class="wahl sw-wahl-tafel" role="group" aria-labelledby="wer-frage"><button type="button" aria-pressed="true" data-art="schulklasse">${h.icon('kind')}Schulklasse</button><button type="button" aria-pressed="false" data-art="familie">${h.icon('haus')}Familie</button></div>
<p class="sw-code-hilfe" id="wer-hinweis">Ihr könnt hier jederzeit wechseln. Eure gesammelten Fundstücke bleiben auf diesem Gerät.</p></div>
<form class="sw-code" data-code-form data-codes="${GRUPPEN_CODES.join(' ')}" action="karte.html" novalidate>
<label for="gruppen-code">Euer Code</label>
<p class="sw-code-hilfe" id="code-hilfe">Den Code bekommt ihr von eurer Lehrkraft. Ihr braucht kein Konto.</p>
<p class="sw-code-hilfe sw-code-geraet" id="code-geraet">Euer Spielstand bleibt hier auf diesem Gerät. Im Produkt spielt ihr mit demselben Code auf jedem Gerät weiter.</p>
<div class="sw-code-zeile"><input id="gruppen-code" name="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="XXXX-0000" aria-describedby="code-hilfe code-geraet code-meldung">
<button type="submit" class="neben sw-code-knopf">Code prüfen</button></div>
<p class="sw-code-meldung" id="code-meldung" role="status" aria-live="polite"></p>
</form>
<div class="sw-familie" data-familie hidden><p>Ihr spielt als Familie. Ihr braucht keinen Code.</p>
<fieldset class="sw-name" data-namen="${h.esc(TEAMNAMEN_START.join('|'))}"><legend class="sr">Euer Teamname</legend>
<label for="team-name">Euer Teamname</label>
<p class="sw-code-hilfe" id="name-hilfe">Wir haben euch einen Namen ausgesucht. Ihr könnt ihn ändern. Bitte keine echten Namen, damit niemand erkennt, wer ihr seid.</p>
<div class="sw-code-zeile sw-name-zeile"><input id="team-name" name="teamname" type="text" value="${h.esc(TEAMNAME_VORSCHLAG)}" required autocomplete="off" maxlength="20" aria-describedby="name-hilfe name-meldung">
<button type="button" class="neben" data-name-mehr>${h.icon('pfeil')}Anderer Vorschlag</button></div>
<p class="sw-code-meldung" id="name-meldung" role="status" aria-live="polite"></p></fieldset></div>
${figurWahl()}
<h3 class="sw-so-titel">So geht’s</h3>
<ol class="sw-schritte">
${schritte}
</ol>
<div class="sw-los-knoepfe"><a class="haupt sw-los-weiter" href="karte.html" data-los-weiter aria-disabled="true">Zur Karte ${h.icon('pfeil')}</a></div>
</section>
</main>
${vermerk(VERMERK_GEO)}
</div>
${h.fuss()}
</body>
</html>
`;
}

/* ---------------------------------------------------------------- Karte, gemeinsame Teile */
function hud(h, titel, zaehler, extra = '', zurueck = null, ortId = null) {
  const back = zurueck ? `<a class="rund sw-zurueck" href="${zurueck.href}" aria-label="${h.esc(zurueck.text)}">${h.icon('zurueck')}</a>` : '';
  return `<div class="sw-hud">${back}<h1 class="plakette sw-titel">${h.icon('karte')}<span${ortId ? red(ortId, 'name') : ''}>${h.esc(titel)}</span></h1>
<p class="plakette sw-zaehler" data-zaehler>${zaehler}</p>${funde(h)}${extra}</div>`;
}
/* Zahl der Fundstücke im Kopf der Karte; spielwelt/karte-auswahl.js setzt die Zahl aus dem Spielstand,
   die Plakette führt in die Sammlung. Am Handy steht nur Symbol und Zahl. */
const funde = (h) => `<a class="plakette sw-funde" href="sammlung.html" data-funde>${h.icon('beutel')}<span data-funde-zahl>0</span><span class="sw-funde-wort" data-funde-wort>&nbsp;Fundstücke</span><span class="sr" data-funde-sr> Fundstücke, zur Sammlung</span></a>`;

function steuerung(h, ganz) {
  return `<div class="sw-steuer" role="group" aria-label="Karte bedienen">
<button type="button" class="rund" data-zoom="rein" aria-label="Näher heran">${h.icon('plus')}</button>
<button type="button" class="rund" data-zoom="raus" aria-label="Weiter weg">${h.icon('minus')}</button>
<button type="button" class="rund" data-zoom="ganz" aria-label="${h.esc(ganz)}">${h.icon('ganz')}</button>
</div>
<div class="sw-umschalter" role="group" aria-label="Ansicht"><button type="button" aria-pressed="true" data-ansicht="karte">${h.icon('karte')}<span class="sw-umschalter-text">Karte</span></button><button type="button" aria-pressed="false" data-ansicht="liste">${h.icon('liste')}<span class="sw-umschalter-text">Liste</span></button></div>`;
}

/* Ersatzvariante ohne Ort: Schulklasse „Im Klassenzimmer“, Familie „Von zuhause“; spielwelt/karte-auswahl.js
   tauscht Text, Symbol und Adresse nach der Gruppe im Spielstand */
const ersatzKnopf = (h, ziel, klasse = 'neben') => `<a class="${klasse}" href="${ziel}?von=klassenzimmer" data-ersatz="${ziel}"><span data-ersatz-symbol>${h.icon('schule')}</span><span data-ersatz-text>Im Klassenzimmer</span><span class="sw-lang" data-ersatz-lang>&nbsp;spielen</span></a>`;
const knoepfeOrt = (h, ziel, erste) => `<div class="sw-knoepfe"><a class="haupt" href="${ziel}"${erste ? ' data-hauptaktion' : ''} data-vor-ort>${h.icon('haken')} Wir sind da</a>${ersatzKnopf(h, ziel)}</div>`;
/* Station der Burg: jede Station bleibt spielbar; ungespielt „Station spielen“, gespielt „Noch mal spielen“ (karte-auswahl.js schaltet
   nach dem Spielstand um). Die Ortsprüfung (Code vom Schild) bleibt davor. */
const spielText = (h) => `${h.icon('spiel')}<span data-text-offen>Station spielen</span><span data-text-gespielt hidden>Noch mal spielen</span>`;
const knoepfeStation = (h, ziel, erste) => `<div class="sw-knoepfe"><a class="haupt" href="${ziel}"${erste ? ' data-hauptaktion' : ''} data-vor-ort>${spielText(h)}</a>${ersatzKnopf(h, ziel)}</div>`;
/* Alle Stationen geschafft: Bildbeitrag als eigener Knopf zusätzlich zur Station, nie statt ihr */
const finaleTafel = (h, n) => `<div class="sw-finale-auf sw-finale-tafel" data-finale-tafel hidden><p><b>Alle ${n} Stationen geschafft!</b><span class="sw-finale-lang"> Jetzt baut ihr euer Bild für die Ausstellung.</span></p><a class="neben sw-finale-knopf" href="collage.html">${h.icon('bild')}Bildbeitrag gestalten</a></div>`;
/* Station ohne Spielmodul: im Beispielstand schon gespielt, die Tafel führt zum Fundstück */
const knoepfeFertig = (h, s) => `<div class="sw-knoepfe"><a class="haupt" href="sammlung.html">${h.icon('beutel')} Fundstück ansehen</a></div>`;

/* „Wir sind da“ fragt nach dem Code vom Schild am Eingang; das Feld steht aufklappbar in der Tafel */
/* QR-Scanner, Kamera-Hinweis und Standort-Schalter setzt spielwelt/ortpruefung.js in das Formular (nur mit JavaScript bedienbar);
   maxlength 80: ein eingetippter fremder QR-Inhalt wird nicht abgeschnitten, sondern erkannt */
const codeFeld = (h, id, ziel, code, ort = id) => `<details class="sw-qr"><summary>${h.icon('qr')}QR-Code scannen oder Code eintippen</summary>
<form class="sw-qr-form" data-qr-form data-code="${code}" data-ort-id="${id}"${ortPruefAttr(ort)} action="${ziel}" novalidate><label for="qr-${id}">Am Eingang hängt ein Schild mit QR-Code und Code. Scannt den QR-Code oder tippt den Code ein.</label>
<div class="sw-code-zeile"><input id="qr-${id}" name="ortcode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="80" placeholder="XXX-0" aria-describedby="qr-meldung-${id}"><button type="submit" class="neben">Code prüfen</button></div>
<p class="sw-code-meldung" id="qr-meldung-${id}" role="status" aria-live="polite"></p></form></details>`;

/* Bild in Orts- und Stationstafel: Ort mit seinem gemalten Ortsbild, Station mit ihrem Fundstück.
   Computer: Bildstreifen oben in der Tafel; Handy: kleines Bild neben dem Titel, damit die Karte frei bleibt. */
const ortBild = (h, o) => {
  const alt = (RED_ORTE.find((r) => r.id === o.id) || {}).alt || o.name;
  return `<img class="sw-tafel-bild" src="bild/verwaltung/ort-${o.id}-klein.webp" srcset="bild/verwaltung/ort-${o.id}-klein.webp 640w, bild/verwaltung/ort-${o.id}.webp 1600w" sizes="(min-width: 768px) 420px, 88px" alt="${h.esc(alt)}" width="640" height="400" loading="lazy" decoding="async">`;
};
const fundBild = (h, s) => `<img class="sw-tafel-bild sw-tafel-bild--fund" src="bildbeitrag/items/${s.item.id}.webp" alt="Fundstück ${h.esc(s.item.name)}" width="768" height="768" loading="lazy" decoding="async">`;

/* Figur der Gruppe auf der Karte: steht neben dem gewählten Ort bzw. der gewählten Station und läuft mit,
   wenn die Gruppe einen anderen wählt (karte-auswahl.js setzt die Lage); am Start ist das der Ort, an dem die Gruppe gerade spielt */
/* Spielfigur der Gruppe (dieselbe wie auf Los-Tafel und in der Sammlung, mit angelegter Ausrüstung; figur.mjs) */
const wir = () => `${figurKopf()}
<span class="sw-wir" data-wir hidden>${figurBild()}<span class="sw-wir-schild">Ihr</span></span>`;

function ortKarte(h, o, i) {
  const n = stationenVon(o).length;
  return `<section class="tafel sw-karte-tafel" data-ortkarte="${o.id}" aria-labelledby="ort-titel-${o.id}"${i ? ' hidden' : ''}>
${ortBild(h, o)}<div class="sw-tafel-kopf"><p class="kicker">Quest-Ort</p><p class="sw-zustand" data-zustand-text>offen</p><button type="button" class="sw-mehr" data-mehr aria-expanded="false">Mehr</button></div>
<h2 id="ort-titel-${o.id}"${red(o.id, 'name')}>${h.esc(o.name)}</h2>
<div class="sw-satz-zeile"><p class="sw-satz" id="satz-${o.id}"${red(o.id, 'satz')}${einfachAttr(h, ortEinfach(o.id))}>${h.esc(o.satz)}</p>${vorlesen(h, `satz-${o.id}`, 'Satz zum Ort')}</div>
<ul class="sw-meta"><li>${h.icon('spiel')}${n} ${n === 1 ? 'Minispiel' : 'Minispiele'}</li><li>${h.icon('uhr')}<span${red(o.id, 'zeit')}>${minuten(o.dauer)}</span></li></ul>
${n < 5 && !o.ebene ? `<p class="sw-ausbau">Im Produkt bis zu 5 Minispiele je Ort. In der Vorschau ist die Albrechtsburg voll ausgebaut.</p>` : ''}
${knoepfeOrt(h, ortDatei(o), i === 0)}
${o.ebene ? '' : codeFeld(h, o.id, ortDatei(o), ortCode(o.id))}
</section>`;
}

/* ---------------------------------------------------------------- Ebene 1: Sachsen */
function sachsenSeite(h) {
  const orte = ORTE.map((o) => {
    const [x, y] = SACHSEN.orte[o.id];
    const ids = stationenVon(o).map((s) => s.id).join(' ');
    return `<button type="button" class="sw-ort" data-ort="${o.id}" data-seite="${o.seite}" data-seite-grund="${o.seite}" data-stationen="${ids}" data-zustand="offen" style="left:${prozent(x / SACHSEN.breite)};top:${prozent(y / SACHSEN.hoehe)}" aria-label="${h.esc(o.name)}: offen" aria-pressed="false">
<span class="sw-medaille">${emblem(o.id)}<span class="sw-haken" aria-hidden="true">${h.icon('haken')}</span></span><span class="sw-schild">${h.esc(o.kurz)}</span></button>`;
  }).join('\n');
  const liste = ORTE.map((o) => `<li id="liste-${o.id}" data-listen-ort="${o.id}">${emblem(o.id, 'sw-emblem sw-emblem--liste')}
<div><h3${red(o.id, 'name')}>${h.esc(o.name)}</h3><p>${listenZeile(o)}</p><p class="sw-zustand" data-zustand-text>offen</p></div>
<div class="sw-listen-knoepfe"><a class="neben" href="${ortDatei(o)}" data-vor-ort>${h.icon('haken')}Wir sind da</a>${ersatzKnopf(h, ortDatei(o))}</div></li>`).join('\n');
  const zaehler = `<span data-zaehler-text>0 von ${ORTE_GESAMT} Orten besucht</span>`;
  const weitere = `<p class="plakette sw-weitere">${h.icon('uhr')}<span>${WEITERE_ORTE}</span></p>`;
  return `${kopfMit(h, 'Quest-Karte · klasseSachsen', 'karte')}
<body class="buehne-seite mit-leiste sw-karte sw-karte--sachsen" data-ebene="sachsen" data-orte-gesamt="${ORTE_GESAMT}">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${h.sprite()}${symbole()}
<div class="buehne sw-buehne">
${h.spielKopf()}
<main id="inhalt" class="sw-main" data-breite="schmal: Spielszene, die Karte füllt die ganze Breite, Tafeln liegen als HUD darüber">
${hud(h, 'Sachsen-Karte', zaehler, weitere)}
<div class="sw-flaeche" data-flaeche data-breite-inhalt="${SACHSEN.breite}" data-hoehe-inhalt="${Math.round(SACHSEN.hoehe)}" tabindex="0" role="region" aria-roledescription="Karte" aria-label="Sachsen-Karte mit den Quest-Orten. Pfeiltasten verschieben die Karte, Plus und Minus zoomen.">
<div class="sw-ebene" data-ebene-inhalt style="--w:${SACHSEN.breite};--h:${Math.round(SACHSEN.hoehe)}">
${sachsenSvg()}
${orte}
${wir()}
</div>
</div>
${steuerung(h, 'Ganz Sachsen zeigen')}
<div class="sw-seite" data-seite>
${ORTE.map((o, i) => ortKarte(h, o, i)).join('\n')}
<section class="tafel sw-liste" data-liste aria-labelledby="liste-titel"><h2 id="liste-titel">Alle Orte</h2><p class="sw-liste-satz">In ganz Sachsen warten ${ORTE_GESAMT} Orte. ${ORTE.length} sind schon offen, ${WEITERE_ORTE.replace(' Orte ', ' kommen ')}.</p><ul>
${liste}
</ul></section>
</div>
<p class="sr" data-ansage role="status" aria-live="polite"></p>
</main>
${figur('karte', 'blase-karte', 'Wohin zuerst? Tippt einen Ort an!', h)}
${vermerk(KARTE_QUELLE)}
</div>
${h.spielnav('karte')}
${h.fuss()}
</body>
</html>
`;
}

/* ---------------------------------------------------------------- Ebene 2: Albrechtsburg */
/* Weg zum Ziel: Stockwerk der Station und Schritte vom Eingang, nur in der Stationskarte; auf dem Burgbild steht
   nur die gewählte Station */
const stockVon = (s) => s.geschosse.find((g) => g !== 'ganz') || 'eg';
const stockName = (g) => (GESCHOSSE.find((x) => x.id === g) || {}).lang || '';
function wegSchritte(s) {
  const stock = stockVon(s);
  const schritte = [{ art: 'start', text: WEG.eingangName }];
  if (s.id !== 'schlosshof') schritte.push({ art: s.id === WEG.treppe ? 'ziel' : 'weg', text: s.id === WEG.treppe ? `Station ${s.nr} · ${s.name}` : `Über den Hof zum ${WEG.treppeName}` });
  if (stock !== 'eg') schritte.push({ art: 'wechsel', text: `Wendeltreppe hinauf in den ${stockName(stock)}` });
  if (s.id !== WEG.treppe) schritte.push({ art: 'ziel', text: `Station ${s.nr} · ${s.name}${s.id === 'schlosshof' ? ', gleich hier im Hof' : ''}` });
  return schritte;
}
function wegListe(h, s) {
  const symbol = { start: 'ort', weg: 'pfeil', wechsel: 'treppe', ziel: 'stern' };
  return `<div class="sw-weg" data-weg-liste><h3 class="sw-weg-titel" id="weg-${s.id}">Weg zum Ziel</h3><ol aria-labelledby="weg-${s.id}">${wegSchritte(s).map((w) =>
    `<li data-art="${w.art}">${h.icon(symbol[w.art])}<span>${h.esc(w.text)}</span></li>`).join('')}</ol></div>`;
}
/* Station wechseln ohne Stockwerk */
function blaettern(h, s, i, st) {
  const vor = st[(i - 1 + st.length) % st.length], nach = st[(i + 1) % st.length];
  return `<div class="sw-blaettern" role="group" aria-label="Station wechseln"><button type="button" class="rund" data-blaettern="${vor.id}" aria-label="Vorherige Station: ${h.esc(vor.name)}">${h.icon('zurueck')}</button><span class="sw-blaettern-zahl">${s.nr} von ${st.length}</span><button type="button" class="rund sw-blaettern-vor" data-blaettern="${nach.id}" aria-label="Nächste Station: ${h.esc(nach.name)}">${h.icon('zurueck')}</button></div>`;
}
function stationsKarte(h, s, i, st) {
  return `<section class="tafel sw-karte-tafel" data-stationskarte="${s.id}" aria-labelledby="st-titel-${s.id}"${i ? ' hidden' : ''}>
<div class="sw-tafel-kopf"><p class="kicker">Station ${s.nr}${s.teil !== s.name ? `<span class="sw-kicker-teil"> · ${h.esc(s.teil)}</span>` : ''}</p><p class="sw-lohn">${h.icon('stern')}<span><span class="sr">Fundstück: </span>${h.esc(s.item.name)}</span></p><button type="button" class="sw-mehr" data-mehr aria-expanded="false">Mehr</button></div>
${fundBild(h, s)}<h2 id="st-titel-${s.id}">${h.esc(s.name)}</h2>
<div class="sw-satz-zeile"><p class="sw-satz" id="satz-${s.id}"${einfachAttr(h, s.satzEinfach)}>${h.esc(s.satz)}</p>${vorlesen(h, `satz-${s.id}`, 'Satz zur Station')}</div>
<ul class="sw-meta"><li>${h.icon('spiel')}${h.esc(spielName(s))}</li><li>${h.icon('uhr')}${minuten(s.dauer)}</li>${s.geschossText ? `<li>${h.icon('geschosse')}${h.esc(s.geschossText)}</li>` : ''}</ul>
${wegListe(h, s)}
${s.spiel ? `${knoepfeStation(h, stationDatei(s), i === 0)}
${codeFeld(h, s.id, stationDatei(s), ortCode(s.ort), s.ort)}` : knoepfeFertig(h, s)}
${finaleTafel(h, st.length)}
${blaettern(h, s, i, st)}
</section>`;
}

function burgSeite(h) {
  const ort = ORTE[0];
  const st = stationenVon(ort);
  const pins = st.map((s) => {
    const [x, y] = burgLage(PUNKTE.ganz[s.id]);
    const lagen = Object.fromEntries(GESCHOSSE.map((g) => [g.id, burgLage(PUNKTE[g.id][s.id])]));
    return `<button type="button" class="sw-pin" data-station="${s.id}" data-zustand="offen" data-geschosse="${s.geschosse.join(' ')}" data-stock="${stockVon(s)}" data-lagen='${json(lagen)}' style="left:${prozent(x)};top:${prozent(y)}" aria-label="Station ${s.nr}, ${h.esc(s.name)}: offen" aria-pressed="false">
<span class="sw-medaille sw-medaille--nr"></span><span class="sw-schild">${h.esc(s.name)}</span></button>`;
  }).join('\n');
  /* Nur Stockwerke mit Stationen; die Zahlen der Stockwerke ergeben zusammen „Alle“ */
  const reiter = GESCHOSSE.filter((g) => g.id === 'ganz' || st.some((s) => s.geschosse.includes(g.id))).map((g) => {
    const n = st.filter((s) => s.geschosse.includes(g.id)).length;
    return `<button type="button" data-geschoss="${g.id}" aria-pressed="${g.id === 'ganz'}" aria-label="${g.lang}, ${n} ${n === 1 ? 'Station' : 'Stationen'}">${g.kurz}<span class="sw-anzahl" aria-hidden="true">${n}</span></button>`;
  }).join('');
  const liste = st.map((s) => `<li id="liste-${s.id}" data-listen-station="${s.id}"><span class="sw-listen-nr" aria-hidden="true">${s.nr}</span>
<div><h3>${h.esc(s.name)}</h3><p>${[s.geschossText, spielName(s), minuten(s.dauer)].filter(Boolean).map(h.esc).join(' · ')}</p><p class="sw-zustand" data-zustand-text>offen</p></div>
<div class="sw-listen-knoepfe">${s.spiel ? `<a class="neben" href="${stationDatei(s)}" data-vor-ort>${spielText(h)}</a>${ersatzKnopf(h, stationDatei(s))}` : `<a class="neben" href="sammlung.html">${h.icon('beutel')}Fundstück ansehen</a>`}</div></li>`).join('\n');
  const eicheln = st.map(() => `<svg class="i sw-eichel" aria-hidden="true" focusable="false"><use href="#i-eichel"/></svg>`).join('');
  const zaehler = `<span class="sw-eicheln" aria-hidden="true">${eicheln}</span><span data-zaehler-text>0/${st.length} Stationen</span>`;
  /* Besuchszeit aus dem Ablauf, den die Lehrkraft gewählt hat (Lehrkraft › Ablauf „Ausflug“, 120 Min.): Name und Rahmen stehen
     sichtbar dabei; Familien haben keinen Ablauf, dort blendet karte-auswahl.js sie aus */
  const rest = BEISPIEL_ZEIT.minuten - BEISPIEL_ZEIT.vorbei;
  const zeit = `<p class="plakette sw-zeit" data-zeit title="Ablauf eurer Lehrkraft: ${BEISPIEL_ZEIT.ablauf}, ${BEISPIEL_ZEIT.minuten} Minuten geplant, ${BEISPIEL_ZEIT.vorbei} Minuten vorbei">${h.icon('uhr')}<span data-zeit-text><span class="sw-zeit-lang">${BEISPIEL_ZEIT.ablauf}: </span>noch ${rest}<span class="sw-zeit-lang"> von ${BEISPIEL_ZEIT.minuten}</span> Min.</span></p>`;
  const tipps = Object.fromEntries(st.map((s) => [s.id, s.tipp]));
  return `${kopfMit(h, 'Albrechtsburg Meißen · Quest-Karte · klasseSachsen', 'karte')}
<body class="buehne-seite mit-leiste sw-karte sw-karte--burg" data-ebene="burg" data-ort="albrechtsburg" data-stationen="${st.length}">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${h.sprite()}${symbole()}
<div class="buehne sw-buehne">
${h.spielKopf()}
<main id="inhalt" class="sw-main" data-breite="schmal: Spielszene, das Burgmodell füllt die ganze Breite, Tafeln liegen als HUD darüber">
${hud(h, 'Albrechtsburg Meißen', zaehler, zeit, { href: 'karte.html', text: 'Zurück zur Sachsen-Karte' }, 'albrechtsburg')}
<div class="sw-flaeche sw-flaeche--burg" data-flaeche data-breite-inhalt="${BURG.w}" data-hoehe-inhalt="${BURG.h}" data-burg-rand="${BURG_RAND.links} ${BURG_RAND.oben}" tabindex="0" role="region" aria-roledescription="Karte" aria-label="Die Albrechtsburg schräg von oben. Pfeiltasten verschieben das Bild, Plus und Minus zoomen.">
<div class="sw-ebene" data-ebene-inhalt style="--w:${BURG.w};--h:${BURG.h}">
<div class="sw-burgbild" data-burgbild="ganz" role="img" aria-label="Die Albrechtsburg mit Dach, dahinter der Dom und der Schlosshof"></div>
${pins}
${wir()}
</div>
</div>
<button type="button" class="sw-geschoss-wahl" data-geschoss-wahl aria-expanded="false" aria-controls="geschosse">Stockwerk: <span data-geschoss-wahl-text>Alle</span>${h.icon('pfeil')}</button>
<div class="sw-geschosse" id="geschosse" role="group" aria-label="Stockwerk wählen"><p class="sw-geschosse-titel" aria-hidden="true">Stockwerk</p>${reiter}</div>
${steuerung(h, 'Ganze Burg zeigen')}
<div class="sw-seite" data-seite data-tipps='${json(tipps)}'>
${st.map((s, i) => stationsKarte(h, s, i, st)).join('\n')}
<section class="tafel sw-liste" data-liste aria-labelledby="liste-titel"><h2 id="liste-titel">Stationen in der Albrechtsburg</h2><ul>
${liste}
</ul></section>
</div>
<p class="sr" data-ansage role="status" aria-live="polite"></p>
</main>
${vermerk(VERMERK_GEO)}
</div>
${h.spielnav('karte')}
${h.fuss()}
</body>
</html>
`;
}

/* ---------------------------------------------------------------- Station */
function stationSeite(h, s) {
  const ort = ORTE.find((o) => o.id === s.ort);
  const anzahl = stationenVon(ort).length;
  const zurueck = ort.ebene ? { href: `${ort.ebene}?station=${s.id}`, text: 'Zurück zur Burg' } : { href: `karte.html?ort=${ort.id}`, text: 'Zurück zur Sachsen-Karte' };
  /* Nach dem Fundstück zur nächsten offenen Station, nie zurück zur gerade gespielten (karte-auswahl.js liest ?nach=) */
  const weiter = ort.ebene ? `${ort.ebene}?nach=${s.id}` : zurueck.href;
  const daten = { station: s.id, variante: s.id, ort: s.ort, ...s.inhalt };
  const ortName = (RED_ORTE.find((o) => o.id === s.ort) || ort).name;
  const ortAlt = (RED_ORTE.find((o) => o.id === s.ort) || {}).alt || ortName;
  return `${kopfMit(h, `${s.name} · ${ort.name} · klasseSachsen`, 'station').replace('</head>', `${figurKopf()}\n</head>`)}
<body class="buehne-seite sw-station sw-station--${s.bild.art}" data-station="${s.id}" data-ort="${s.ort}" data-ortcode="${ortCode(s.ort)}">
<a class="sprung" href="#inhalt">Zum Inhalt</a>
${h.sprite()}${symbole()}
<div class="buehne sw-buehne">
<main id="inhalt" class="sw-station-main" data-breite="randlos: die gemalte Szene ist die ganze Spielfläche, Stationszeile und Aufgabe liegen knapp darüber">
<section class="sw-aufgabe" aria-labelledby="titel">
<div class="sw-hud sw-hud--station"><a class="rund sw-zurueck" href="${zurueck.href}" aria-label="${h.esc(zurueck.text)}">${h.icon('zurueck')}</a>
${stationsMenue(h, s, ort)}
<p class="plakette sw-titel">${h.icon('karte')}<span${red(ort.id, 'name')}>${h.esc(ort.name)}</span></p>
<div class="tafel sw-aufgabe-kopf">
<div class="sw-aufgabe-titel"><p class="kicker">Station ${s.nr} von ${anzahl} · ${h.esc(s.teil)}</p><h1 id="titel">${h.esc(s.name)}</h1></div>
<p class="sw-modus" data-modus>${h.icon('ort')}<span data-modus-text>Ihr seid vor Ort</span></p>
<div class="sw-satz-zeile"><p class="sw-satz sw-satz--aufgabe" id="aufgabe">${h.esc(s.aufgabe)}</p>${vorlesen(h, 'aufgabe', 'Aufgabe')}</div>
</div>
</div>
<section class="tafel sw-ortpruefung" data-ortpruefung aria-labelledby="ortpruefung-titel" hidden>
<figure class="sw-ortpruefung-bild"><img src="bild/verwaltung/ort-${s.ort}.webp" srcset="bild/verwaltung/ort-${s.ort}-klein.webp 640w, bild/verwaltung/ort-${s.ort}.webp 1600w" sizes="(min-width: 768px) 55vw, 100vw" alt="${h.esc(ortAlt)}" width="1600" height="1000" decoding="async"></figure>
<div class="sw-ortpruefung-inhalt">
<p class="kicker">${h.icon('qr')}Ort bestätigen</p>
<h2 id="ortpruefung-titel">Seid ihr am Schild?</h2>
<p class="sw-ortpruefung-satz">Am Eingang ${ort.id === 'albrechtsburg' ? 'der Albrechtsburg' : `von ${h.esc(ortName)}`} hängt ein Schild. Scannt den QR-Code mit dem Tablet oder tippt den Code ein. Dann startet das Spiel.</p>
<form class="sw-code" data-ortpruefung-form data-code="${ortCode(s.ort)}" data-ort-id="${s.ort}"${ortPruefAttr(s.ort)} novalidate>
<label for="ortcode">Code vom Schild</label>
<div class="sw-code-zeile"><input id="ortcode" name="ortcode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="80" inputmode="text" aria-describedby="ortcode-meldung">
<button type="submit" class="haupt" data-hauptaktion>${h.icon('haken')} Code prüfen</button></div>
<p class="sw-code-meldung" id="ortcode-meldung" role="status" aria-live="polite"></p>
</form>
<p class="sw-ortpruefung-ersatz">Ihr seid nicht dort? ${ersatzKnopf(h, stationDatei(s), 'sw-textlink')}</p>
</div>
</section>
<div class="sw-spiel" data-minispiel="${s.spiel}" data-daten='${json(daten)}'>
<p class="sw-spiel-art">${h.icon('spiel')}${SPIELARTEN[s.spiel]} · ${minuten(s.dauer)}</p>
<div class="sw-spiel-flaeche" data-spiel-flaeche></div>
<div class="sw-szenenfigur" data-szenenfigur hidden>${figurBild()}<span class="sw-funkeln" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
<p class="sw-spiel-meldung" data-spiel-meldung role="status" aria-live="polite"></p>
<noscript><p class="sw-ohne-skript">Das Spiel startet hier nicht. Fragt eure Lehrkraft. Sie hilft euch.</p></noscript>
</div>
<section class="sw-belohnung" data-belohnung hidden aria-labelledby="belohnung-titel" tabindex="-1">
<p class="kicker">Neues Fundstück</p><h2 id="belohnung-titel" data-belohnung-name>${h.esc(s.item.name)}</h2>
<p data-belohnung-text>${h.esc(s.item.text)}</p>
${s.ort === FINALE_ORT ? `<div class="sw-finale-auf" data-finale-zeigen><p><b>Die ${h.esc(ort.kurz)} ist geschafft!</b> Jetzt baut ihr euer Bild für die Ausstellung.</p>
<a class="haupt" href="collage.html">${h.icon('bild')} Bild bauen</a></div>
<p class="sw-finale-rest" data-finale-sperre>Bild für die Ausstellung: erst alle Stationen der ${h.esc(ort.kurz)} spielen, <span data-finale-rest>noch offen</span>.</p>
` : ''}<div class="sw-knoepfe"><a class="haupt" href="${weiter}"${s.ort === FINALE_ORT ? ' data-finale-neben' : ''}>${h.icon('karte')} Zur Karte</a><a class="neben" href="sammlung.html">${h.icon('beutel')}Zur Sammlung</a></div>
</section>
</section>
</main>
</div>
${h.fuss()}
</body>
</html>
`;
}

/* Spielbühne: während der Station liegen über der Welt nur Zurück und dieses Menü. Kopfleiste
   (Einfache Sprache, Redaktion, Hilfe), Spielnavigation, Ortsbild und die Spielknöpfe Tipp und Pause stehen darin; details/summary
   öffnet es auch ohne Skript und per Tastatur, spielwelt/station.js schließt es mit Escape und Klick daneben. */
const MENUE_SYMBOL = '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
function stationsMenue(h, s, ort) {
  const ortAlt = (RED_ORTE.find((o) => o.id === s.ort) || {}).alt || ort.name;
  return `<details class="sw-menue" data-sw-menue>
<summary class="rund sw-menue-knopf" aria-label="Menü: Hilfe, Einfache Sprache, Karte und mehr">${MENUE_SYMBOL}<span class="sw-menue-wort">Menü</span></summary>
<div class="sw-menue-tafel" role="group" aria-label="Menü">
<p class="sw-menue-titel">${h.esc(s.name)} · ${h.esc(ort.kurz || ort.name)}</p>
<div class="sw-menue-spiel"><button type="button" class="neben" data-menue-tipp hidden><svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M9.2 17.5h5.6M10.2 20.5h3.6"/><path d="M12 3.2a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.2h5.2c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3.2z"/></svg>Tipp</button><button type="button" class="neben" data-menue-pause hidden><svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>Pause</button></div>
${h.spielKopf()}
<details class="sw-ersatz" data-ersatz-bild hidden><summary aria-label="Ortsbild ansehen"><img src="bild/verwaltung/ort-${s.ort}-klein.webp" alt="" width="640" height="400" loading="lazy" decoding="async"><span class="sw-ersatz-chip" data-ersatz-titel>Ihr spielt im Klassenzimmer</span></summary>
<figure class="tafel sw-ersatz-tafel"><img src="bild/verwaltung/ort-${s.ort}-klein.webp" alt="${h.esc(ortAlt)}" width="640" height="400" loading="lazy" decoding="async">
<figcaption><b>So sieht der Ort aus</b><span>Seht euch den Ort auf dem Bild an. Das Spiel ist gleich, nur ohne Code.</span></figcaption></figure></details>
${h.spielnav('karte')}
</div>
</details>`;
}

/* Beispielstand (daten.mjs) in spielwelt/spielstand.js eintragen: eine Quelle für alle Ansichten, die den Spielstand lesen */
function spielstandMitBeispiel() {
  const pfad = new URL('../../app/spielwelt/spielstand.js', import.meta.url);
  const alt = readFileSync(pfad, 'utf8');
  const gespielt = BEISPIEL_GESPIELT.map(([id, zeit]) => {
    const s = STATIONEN.find((x) => x.id === id);
    return { ort: s.ort, station: s.id, zeit, item: { id: s.item.id, name: s.item.name, feld: s.item.feld, text: s.item.text } };
  });
  const beispiel = { gruppe: { art: 'schulklasse', code: GRUPPEN_CODES[0] }, zeit: BEISPIEL_ZEIT, gespielt };
  const neu = alt.replace(/\/\*BEISPIEL\*\/[\s\S]*?\/\*ENDE\*\//, `/*BEISPIEL*/${JSON.stringify(beispiel)}/*ENDE*/`);
  if (neu === alt && !alt.includes('/*BEISPIEL*/')) throw new Error('spielstand.js: Marke /*BEISPIEL*/ fehlt');
  return neu;
}

/* Finale Quest in spielwelt/finale.js eintragen: Stationen der Albrechtsburg mit Fundstück, Beispielstand */
function finaleMitDaten() {
  const pfad = new URL('../../app/spielwelt/finale.js', import.meta.url);
  const alt = readFileSync(pfad, 'utf8');
  const ort = ORTE.find((o) => o.id === FINALE_ORT);
  const stationen = STATIONEN.filter((s) => s.ort === FINALE_ORT)
    .map((s) => ({ id: s.id, name: s.name, item: { id: s.item.id, name: s.item.name, feld: s.item.feld, text: s.item.text } }));
  const beispiel = BEISPIEL_GESPIELT.map(([id]) => STATIONEN.find((x) => x.id === id)).map((s) => `${s.ort}/${s.id}`);
  const daten = { ort: ort.id, name: ort.kurz, ebene: ort.ebene, stationen, beispiel };
  if (!alt.includes('/*FINALE*/')) throw new Error('finale.js: Marke /*FINALE*/ fehlt');
  return alt.replace(/\/\*FINALE\*\/[\s\S]*?\/\*ENDE\*\//, `/*FINALE*/${JSON.stringify(daten)}/*ENDE*/`);
}

export function spielweltSeiten(h) {
  const dateien = { 'index.html': startSeite(h), 'karte.html': sachsenSeite(h), 'albrechtsburg.html': burgSeite(h) };
  for (const s of STATIONEN.filter((x) => x.spiel)) dateien[stationDatei(s)] = stationSeite(h, s);
  dateien['spielwelt/spielstand.js'] = spielstandMitBeispiel();
  dateien['spielwelt/finale.js'] = finaleMitDaten();
  return dateien;
}
