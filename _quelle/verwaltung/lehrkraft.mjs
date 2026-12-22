// klasseSachsen · Bereich „Für Lehrkräfte“: Ablauf und Material (Zeitbaukasten), Gruppen und Codes, Bildbeiträge.
// Dazu Lernziele und Lehrplan als eigene Seite (20.12.2026).
// Ton: neutral und knapp wie die Vorbilder (Apple Classroom, Kahoot); keine Leistungsdaten je Gruppe.
import {
  esc, icon, kopfzeile, haupt, hauptLink, neben, nebenLink, knopf, feld, fehlerliste, abschnitt, dialog, sticker, beitragsbild, item,
} from './bausteine.mjs';
import { ZEITBUDGETS, MINISPIELE, ORTE, WORTLISTEN, CODES, GRUPPEN_ZAHL, FREIGABE_CODE, BEITRAEGE } from './daten.mjs';
import { seite } from './rahmen.mjs';

const spiel = (id) => MINISPIELE.find((m) => m.id === id);
const ortName = (id) => (ORTE.find((o) => o.id === id) || {}).name || '';
const uhr = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const ART_ICON = { start: 'qr', bild: 'bild', freigabe: 'haken', pause: 'uhr', weg: 'karte', gespraech: 'hilfe' };

/* Roter Faden oben auf jeder Lehrkraft-Seite, seit 20.12.2026 als eine Zeile ohne Bilder (Vorbild Apple Schoolwork), damit die
   Arbeit der Seite sofort darunter steht. Freigabe durch die Lehrperson am Gerät; kein Dashboard, nur Freigabe; Klassencode, Teamname
   durch die Lehrkraft, keine Konten, keine Namen. */
const WEG = [
  { id: 'ablauf', titel: 'Zeit wählen', href: 'lehrkraft.html' },
  { id: 'gruppen', titel: 'Codes drucken', href: 'lehrkraft-gruppen.html' },
  { id: 'spielen', titel: 'Klasse spielt', href: 'index.html' },
  { id: 'freigabe', titel: 'Bilder freigeben', href: 'lehrkraft-freigabe.html' },
];
const STIL = '<link rel="stylesheet" href="stil/lehrkraft-weg.css">';
function weg(aktiv) {
  const li = WEG.map((s, i) => {
    const innen = `<span class="lk-nr" aria-hidden="true">${i + 1}</span><span><span class="sr">Schritt ${i + 1}:</span> ${esc(s.titel)}</span>`;
    // aktueller Schritt ist kein Link: VoiceOver las „Schritt 1:Zeit wählen“ (V2, 21.12.2026), darum Leerzeichen im selben Textknoten
    const jetzt = `<span class="lk-nr" aria-hidden="true">${i + 1}</span><span><span class="sr">Schritt ${i + 1}: ${esc(s.titel)}</span><span aria-hidden="true">${esc(s.titel)}</span></span>`;
    return `<li>${s.id === aktiv ? `<span class="lk-schritt" aria-current="step">${jetzt}</span>` : `<a class="lk-schritt" href="${s.href}">${innen}</a>`}</li>`;
  }).join('');
  return `${STIL}
<nav class="lk-weg" aria-label="So läuft es in vier Schritten"><ol>${li}</ol></nav>`;
}
/* Anmeldung: Schullogin/SaxSVS als Service Provider Interface.
   Ruhige Zeile am Ende jeder Lehrkraft-Seite, bis 20.12.2026 stand sie im Schrittblock oben. */
const zugang = () => `<p class="lk-zugang vw-leise">${icon('schloss')}<span>Kinder brauchen weder Konto noch Namen. In der fertigen App melden Sie sich hier mit Ihrem Zugangscode an, der Schullogin ist vorbereitet. Diese Vorschau öffnet den Bereich ohne Anmeldung.</span></p>`;

/** Ablauf eines Zeitrahmens als Daten: Server zeichnet den gewählten Plan, verwaltung-aktionen.js die übrigen beim Umschalten */
function planDaten(z) {
  let t = 0;
  // Spielt alles an einem Ort, steht der Ort schon in der Zeitwahl und nicht in jeder Zeile
  const orte = new Set(z.ablauf.filter((b) => b.art === 'spiel').map((b) => spiel(b.id).ort));
  let erklaert = false; // Der Hinweis zum Dilemma steht einmal je Ablauf, beim ersten solchen Spiel
  const schritte = z.ablauf.map((b) => {
    const von = uhr(t);
    if (b.art === 'spiel') {
      const m = spiel(b.id);
      t += m.dauer;
      // Dilemma (im Spiel „Gemeinsam entscheiden“): keine Rollen in der Anwendung; die Lehrkraft sagt vorher kurz, wie es läuft
      const vorher = m.format === 'Dilemma' && !erklaert ? 'Vorher kurz erklären: Alle hören beide Seiten an, dann entscheidet die Gruppe gemeinsam.' : '';
      if (vorher) erklaert = true;
      return { art: 'spiel', zeit: von, titel: m.titel, satz: [m.format, orte.size > 1 ? ortName(m.ort) : '', m.station].filter(Boolean).join(' · '), vorher, dauer: m.dauer, bild: m.item ? sticker(m.item, 64, '') : icon('spiel') };
    }
    t += b.min;
    return { art: b.art, zeit: von, titel: b.titel, satz: b.satz, dauer: b.min, bild: icon(ART_ICON[b.art] || 'uhr') };
  });
  const spiele = z.ablauf.filter((b) => b.art === 'spiel').map((b) => spiel(b.id).dauer).reduce((a, b) => a + b, 0);
  const rest = z.minuten - t;
  schritte.push({ art: 'rest', zeit: uhr(t), titel: 'Puffer', satz: 'Zeit für Fragen, Wege oder ein Minispiel mehr.', dauer: rest, bild: icon('stern') });
  const w = 1000, bs = Math.round((spiele / z.minuten) * w), br = Math.round((rest / z.minuten) * w);
  return { id: z.id, name: z.name, minuten: z.minuten, spiele, uebrig: z.minuten - spiele - rest, rest, balken: [bs, w - bs - br, br],
    label: `${z.minuten} Minuten: ${spiele} Minuten Minispiele, ${z.minuten - spiele - rest} Minuten Anmelden, Bild und Freigabe, ${rest} Minuten Puffer`, schritte };
}

function planHtml(d) {
  const li = d.schritte.map((x) => `<li class="vw-schritt${x.art === 'spiel' ? ' vw-schritt--spiel' : x.art === 'rest' ? ' vw-schritt--rest' : ''}" data-art="${x.art}"><span class="vw-zeit">${x.zeit}</span>
<span class="vw-schritt-bild${x.bild.startsWith('<img') ? '' : ' vw-schritt-symbol'}">${x.bild}</span>
<div><p class="vw-schritt-titel">${esc(x.titel)}</p><p class="vw-leise">${esc(x.satz)}</p>${x.vorher ? `<p class="vw-leise vw-vorher">${esc(x.vorher)}</p>` : ''}</div><span class="vw-dauer">${x.dauer} Min.</span></li>`).join('\n');
  const [s, u, r] = d.balken;
  return `<div class="vw-plan" data-plan="${d.id}">
<div class="vw-plan-kopf"><h3 id="plan-name">${esc(d.name)} · ${d.minuten} Minuten</h3>
<p class="vw-plan-summe"><span><i class="t-spiel"></i><b>${d.spiele}</b> Min. Minispiele</span><span><i class="t-rest"></i><b>${d.uebrig}</b> Min. übrige Schritte</span><span><i class="t-puffer"></i><b>${d.rest}</b> Min. Puffer</span></p></div>
<div class="vw-zeitbalken" role="img" aria-label="${esc(d.label)}"><span class="t-spiel" style="width:${s / 10}%"></span><span class="t-rest" style="width:${u / 10}%"></span><span class="t-puffer" style="width:${r / 10}%"></span></div>
<ol class="vw-ablauf">${li}</ol></div>`;
}

/* Lernziel und Lehrplanbezug je Station:
   bezug: je Schulart [Fach, Klasse, Schulart, Bereich im Lehrplan]; stufe: Kompetenzstufe des Lehrplans */
// 
// Klasse 8 wie in derselben Tabelle: Kunst 8 OS LB 2 in der Zeile Suchbild, Ethik 8 Gym. LB 1 und „Gestalten“ in der Zeile Dilemma
// „Teilung 1485“;
const KUNST8 = ['Kunst', 8, 'Oberschule', 'Lernbereich 2 „Gestalten von Körper und Raum“'];
const BEZUG = {
  puzzle: { bezug: [['Geschichte', 6, 'Gymnasium', 'Lernbereich 2'], ['Geschichte', 7, 'Förderschule', 'Lernbereich 1']], stufe: 'Kennen' },
  schacht: { bezug: [['Sachunterricht', 4, 'Grundschule', 'Lernbereich 5'], ['Geschichte', 6, 'Oberschule', 'Wahlbereich Regionalgeschichte'], ['Geschichte', 7, 'Oberschule', 'Wahlbereich „Industrialisierung in Sachsen“']], stufe: 'Einblick gewinnen (Klasse 4 und 6), Kennen (Klasse 7)' },
  gestein: { bezug: [['Geographie', 5, 'Gymnasium', 'Lernbereich 6, Gestein Basalt']], stufe: 'Einblick gewinnen' },
  schaetzen: { bezug: [['Sachunterricht', 4, 'Grundschule', 'Lernbereich 5'], ['Geschichte', 6, 'Oberschule', 'Wahlbereich Regionalgeschichte']], stufe: 'Einblick gewinnen, Kennen' },
  teilung: { bezug: [['Geschichte', 6, 'Gymnasium', 'Wahlbereich 2'], ['Ethik', 5, 'Gymnasium', 'Wahlbereich 3, demokratischer Entscheidungsprozess'], ['Ethik', 8, 'Gymnasium', 'Lernbereich 1 „Ethisches Argumentieren“']], stufe: 'Kennen, Beurteilen, Gestalten' },
  entscheiden: { bezug: [['Ethik', 5, 'Gymnasium', 'Wahlbereich 3 „Demokratie in der Schule“']], stufe: 'Kennen, Beurteilen' },
  suchen: { bezug: [['Sachunterricht', 4, 'Grundschule', 'Wahlbereich 5 „Schlösser, Burgen und Gärten in Sachsen“'], KUNST8], stufe: 'Einblick gewinnen, Kennen' },
  burghof: { bezug: [['Sachunterricht', 4, 'Grundschule', 'Wahlbereich 5 „Schlösser, Burgen und Gärten in Sachsen“'], ['Geschichte', 7, 'Gymnasium', 'Lernbereich 2, Sachsen unter August dem Starken'], KUNST8], stufe: 'Einblick gewinnen' },
  erfindung: { bezug: [['Geschichte', 7, 'Oberschule', 'Wahlbereich „Erfindungen verändern den Alltag“']], stufe: 'Kennen' },
  zuordnen: { bezug: [['Geschichte', 5, 'Oberschule', 'Wahlbereich Regionalgeschichte']], stufe: 'Kennen, Übertragen' },
  quelle: { bezug: [['Geschichte', 5, 'Oberschule', 'Wahlbereich Regionalgeschichte']], stufe: 'Einblick gewinnen' },
  karte: { bezug: [['Sachunterricht', 4, 'Grundschule', 'Lernbereich 5'], ['Geschichte', 5, 'Oberschule', 'Wahlbereich Regionalgeschichte']], stufe: 'Kennen, Anwenden' },
  bild: { bezug: [['Sachunterricht', 4, 'Grundschule', 'Wahlbereich 5 „Schlösser, Burgen und Gärten in Sachsen“'], ['Ethik', 6, 'Gymnasium', 'Wahlbereich 1']], stufe: 'Gestalten' },
};
const LERNZIELE = {
  schlosshof: ['Wissen, wer auf dem Burgberg wohnte: Markgraf, Burggraf und Bischof teilten sich Platz und Macht.', 'puzzle'],
  grubenschacht: ['Eine Tiefe gemeinsam schätzen und erfahren, wie man vor über 500 Jahren im Schloss baute.', 'schacht'],
  wappensaal: ['Zwei Sichten auf die Teilung von 1485 abwägen und gemeinsam entscheiden.', 'teilung'],
  wendelstein: ['Burg, Dom und Elbe im Bild erkennen und wissen, warum die Burg eigentlich ein Schloss ist.', 'suchen'],
  porzellan: ['Gründe nennen, warum die Porzellan-Werkstatt auf den Burgberg kam.', 'erfindung'],
  burgbrunnen: ['Eine Tiefe gemeinsam schätzen und erfahren, wie Bergleute den Brunnen in den Basalt gruben.', 'gestein'],
  coselturm: ['Den Burghof genau betrachten und das Schicksal der Gräfin Cosel kennenlernen.', 'burghof'],
  bischofsburg: ['Zwei Geschichten eines Ortes vergleichen und gemeinsam entscheiden, welche aufs Schild kommt.', 'entscheiden'],
  kamelie: ['Eine Höhe gemeinsam schätzen und erfahren, wie eine alte Pflanze durch den Winter kommt.', 'schaetzen'],
  wasserpalais: ['Erkennen, warum das Schloss geschwungene Dächer hat: Es sollte aussehen wie aus fernen Ländern.', 'zuordnen'],
  spielplatz: ['Hinweise und einen Satz aus einer Quelle lesen und daraus eine Vermutung bilden.', 'quelle'],
};
const faecherVon = (m) => [...new Set(BEZUG[LERNZIELE[m.id][1]].bezug.map(([fach]) => fach))];
const spielSeite = (id) => (id === 'grubenschacht' ? 'station.html' : `station-${id}.html`);
/** Je Fach eine Zeile: Fach einmal als gefüllte Marke, daneben je Klasse eine Umrissmarke mit dem Bereich im Lehrplan; darunter die Kompetenzstufe */
function bezugHtml(b) {
  const jeFach = new Map();
  for (const [fach, ...rest] of b.bezug) jeFach.set(fach, [...(jeFach.get(fach) || []), rest]);
  const zeilen = [...jeFach].map(([fach, klassen]) => `<li><span class="lk-marke lk-marke--fach">${esc(fach)}</span><span class="lk-klassen">${klassen
    .map(([klasse, schulart, bereich]) => `<span class="lk-klasse"><span class="lk-marke">Klasse ${klasse} ${esc(schulart)}</span> <span class="vw-leise">${esc(bereich)}</span></span>`).join('')}</span></li>`);
  return `<ul class="lk-bezug" aria-label="Fach und Klasse">${zeilen.join('')}</ul>
<p class="vw-leise">Kompetenzstufe: ${esc(b.stufe)}</p>`;
}
/** Ein Minispiel: echtes Spielbild als Link ins Spiel, Lernziel, Fach und Klasse als Marken, darunter der Bereich im Lehrplan */
function lernziel(m) {
  const [ziel, art] = LERNZIELE[m.id], b = BEZUG[art];
  return `<li class="lk-ziel" data-filter-ort="${m.ort}" data-filter-fach="${faecherVon(m).map((f) => f.toLowerCase()).join(' ')}"><a class="lk-spielbild" href="${spielSeite(m.id)}"><img src="bild/verwaltung/spiel-${m.id}.webp" width="480" height="300" alt="" loading="lazy" decoding="async"><span class="lk-spielen">${icon('spiel')}<span>Spiel öffnen<span class="sr">: ${esc(m.titel)}</span></span></span></a>
<div class="lk-ziel-text"><h3>${esc(m.titel)}</h3><p class="vw-leise">${esc(m.format)} · ${esc(m.station)} · ${m.dauer} Minuten</p>
<p class="lk-satz">${esc(ziel)}</p>
${bezugHtml(b)}</div></li>`;
}

/** Lernziele und Lehrplan: je Ort aufklappbar (am Handy nur der erste Ort offen, verwaltung.js), je Minispiel eine Zeile */
function lernzieleSeite() {
  const orte = ORTE.map((o) => {
    const spiele = MINISPIELE.filter((m) => m.ort === o.id && LERNZIELE[m.id]);
    return `<details class="vw-karte vw-karte--liste lk-ort" open data-schmal-zu data-gruppe-zustand="${o.id}"><summary><img src="${o.bild}-klein.webp" width="640" height="400" alt="" loading="lazy" decoding="async"><h2>${esc(o.name)}</h2><span class="vw-leise" data-gruppe-zahl>${spiele.length} Minispiele</span><span class="vw-spiel-pfeil" aria-hidden="true">${icon('pfeil')}</span></summary>
<ul class="lk-ziele">${spiele.map(lernziel).join('\n')}</ul></details>`;
  }).join('\n');
  const alle = MINISPIELE.filter((m) => LERNZIELE[m.id]);
  const zahlJe = new Map();
  for (const m of alle) for (const f of faecherVon(m)) zahlJe.set(f, (zahlJe.get(f) || 0) + 1);
  const chips = [['alle', 'Alle Fächer', alle.length], ...[...zahlJe].sort((a, b) => b[1] - a[1]).map(([f, n]) => [f.toLowerCase(), f, n])];
  const filter = `<div class="vw-filter" data-filter role="group" aria-label="Lernziele nach Fach">
<div class="vw-chips" role="radiogroup" aria-label="Fach">${chips.map(([w, t, n], i) => `<button type="button" class="vw-chip" role="radio" aria-checked="${i ? 'false' : 'true'}" data-filter-wert="fach:${w}">${esc(t)} <span class="vw-chip-zahl">${n}</span></button>`).join('')}</div>
<p class="sr" data-filter-stand role="status" aria-live="polite">${alle.length} Minispiele</p></div>`;

  const inhalt = `${kopfzeile({
    kicker: 'Besuch vorbereiten', titel: 'Lernziele',
    satz: 'Wählen Sie Ihr Fach. Ein Tipp auf ein Bild öffnet das Spiel zum Ausprobieren.',
    aktionen: haupt('Lernziele drucken', 'drucker', 'data-drucken'),
  })}
${STIL}
<section class="lk-orte" aria-label="Lernziele je Ort">${filter}
<div class="lk-ortliste" data-filter-ziel>${orte}</div></section>
<section class="vw-abschnitt" aria-labelledby="dazu-titel"><div class="vw-abschnitt-kopf"><h2 id="dazu-titel">Unterwegs und zum Schluss</h2></div>
<ul class="vw-karte vw-karte--liste lk-dazu">
<li class="lk-zeile"><span class="vw-symbol">${icon('karte')}</span><div><h3>Quest-Karte und Zeitleiste</h3><p>Orte auf der Karte finden, Zeiten ordnen. Die Zeitleiste hat hier noch kein Beispiel.</p>${bezugHtml(BEZUG.karte)}</div><a class="vw-knopf" href="karte.html">${icon('karte')}<span>Karte öffnen</span></a></li>
<li class="lk-zeile"><span class="vw-symbol">${icon('bild')}</span><div><h3>Bild für die Ausstellung</h3><p>Die Gruppe baut aus ihren Fundstücken ein gemeinsames Bild.</p>${bezugHtml(BEZUG.bild)}</div><a class="vw-knopf" href="collage.html">${icon('bild')}<span>Bild bauen</span></a></li></ul></section>
<p class="lk-zugang lk-vorbehalt vw-leise">${icon('info')}<span>Ein Vorschlag nach den sächsischen Lehrplänen, Fassung 2019; maßgeblich ist der Lehrplan Ihrer Schulart.</span></p>
${zugang()}`;
  return seite({ datei: 'lehrkraft-lernziele.html', bereich: 'lehrkraft', aktiv: 'lernziele', titel: 'Lernziele', inhalt });
}

function ablaufSeite() {
  const karten = ZEITBUDGETS.map((z) => `<label class="vw-wahlkarte vw-wahlkarte--bild">
<input type="radio" name="zeit" value="${z.id}" data-zeitwahl data-plan-daten="${esc(JSON.stringify(planDaten(z)))}"${z.id === 'ausflug' ? ' checked' : ''}>
<img src="${z.bild}-klein.webp" width="640" height="400" alt="" loading="lazy" decoding="async">
<span class="vw-wahlkarte-text"><span class="vw-wahlkarte-name">${esc(z.name).replace(/^(Unterrichts)(stunde)$/, '$1&shy;$2')}</span><span class="sr">, </span><span class="lk-dauer"><b>${z.minuten}</b> Min.</span><span class="sr">, </span><span class="vw-leise">${esc(z.ort)}</span></span>
<span class="vw-wahlkarte-haken" aria-hidden="true">${icon('haken')}</span></label>`).join('\n');

  const plaene = planHtml(planDaten(ZEITBUDGETS.find((z) => z.id === 'ausflug')));

  const material = `<ul class="vw-karte vw-karte--liste vw-material">
<li class="lk-zeile" data-offline><span class="vw-symbol vw-symbol--gruen">${icon('herunter')}</span><div><h3>Für den Ausflug laden</h3>
<p>Rätsel, Bilder, Vorlese-Ton und Ortsprüfung liegen danach auf diesem Gerät. Ein grünes Häkchen zeigt: alles da, auch ohne Netz.</p>
<p class="vw-speicher" data-speicher data-speicher-mb="38" role="status"><span class="vw-speicher-ampel" aria-hidden="true"></span><span data-speicher-text>Die Quest braucht 38 MB. Freier Platz wird geprüft …</span></p>
<p class="vw-leise vw-speicher-home" data-speicher-home hidden>Tipp: Legt die App auf den Home-Bildschirm, dann bleibt alles sicher gespeichert. <a href="hilfe.html#home">So geht’s</a></p>
<script src="stil/speicher-check.js" defer></script>
<div class="vw-fortschritt" data-offline-stand hidden><span class="vw-balken" aria-hidden="true"><span style="width:0%" data-offline-balken></span></span><p class="vw-leise" data-offline-text role="status" aria-live="polite"></p></div></div>
${knopf('Auf diesem Gerät laden', 'herunter', 'data-offline-laden')}</li>
<li class="lk-zeile"><span class="vw-symbol">${icon('haus')}</span><div><h3>Ersatz ohne Ausflug</h3>
<p>Bei Regen oder ohne Bus spielt die Klasse dieselbe Quest im Klassenzimmer, mit allen Minispielen.</p></div>
${knopf('Klassenzimmer-Ablauf', 'pfeil', 'data-zeit-setzen="stunde"')}</li>
<li class="lk-zeile"><span class="vw-symbol">${icon('spiel')}</span><div><h3>Probe-Quest in 15 Minuten</h3>
<p>Einmal selbst durchspielen, bevor die Klasse startet: Karte, ein Minispiel, ein Fundstück.</p></div>
<a class="vw-knopf" href="karte.html">${icon('spiel')}<span>Probe-Quest starten</span></a></li>
<li class="lk-zeile"><span class="vw-symbol">${icon('ziel')}</span><div><h3>Lernziele und Lehrplan</h3>
<p>Je Minispiel ein Lernziel, dazu Fach, Klasse und Kompetenzstufe.</p></div>
<a class="vw-knopf" href="lehrkraft-lernziele.html">${icon('ziel')}<span>Zu den Lernzielen</span></a></li></ul>`;

  const inhalt = `${kopfzeile({
    kicker: 'Besuch vorbereiten', titel: 'Ablauf und Material',
    satz: 'Wählen Sie, wie viel Zeit die Klasse hat. Der Ablauf passt sich an.',
  })}
${weg('ablauf')}
<section class="lk-zeit" aria-labelledby="zeit-titel">
<fieldset class="vw-wahl"><legend id="zeit-titel" class="vw-h2">Wie viel Zeit hat die Klasse?</legend>
<div class="vw-raster vw-raster--3 vw-wahlkarten">${karten}</div></fieldset>
<div class="vw-aktionen lk-weiter">${hauptLink('Weiter: Codes drucken', 'lehrkraft-gruppen.html', 'pfeil')}${neben('Ablauf drucken', 'drucker', 'data-drucken')}</div>
</section>
${abschnitt('plan-titel', 'Ablauf', 'Uhrzeiten ab Start. Jedes Minispiel dauert 5 bis 10 Minuten, vor Ort spielt die Klasse nur die des Orts.', `<div class="vw-karte vw-plaene" data-plaene>${plaene}</div>`)}
${abschnitt('material-titel', 'Material', '', material)}
${zugang()}`;
  return seite({ datei: 'lehrkraft.html', bereich: 'lehrkraft', aktiv: 'ablauf', titel: 'Ablauf und Material', inhalt });
}

function gruppenSeite(qr) {
  const motive = WORTLISTEN.motive, farben = WORTLISTEN.farben;
  const karten = CODES.map((c, i) => `<li class="vw-gruppe" data-gruppe="${i}" data-farbe="${i % 6}"${i >= GRUPPEN_ZAHL ? ' hidden' : ''}>
<div class="vw-gruppe-kopf"><span class="vw-fahne" aria-hidden="true"></span><span class="vw-gruppe-nr">Gruppe ${i + 1}</span></div>
${feld({ id: `team-${i}`, label: `Teamname Gruppe ${i + 1}`, wert: motive[i], attrs: `maxlength="24" autocomplete="off" data-teamname data-motiv="${esc(motive[i])}" data-farbname="${esc(farben[i])}" data-pflicht="Teamname fehlt." data-eindeutig="Dieser Teamname ist schon vergeben."`, breite: 'voll' })}
<div class="vw-code-zeile"><div><p class="vw-leise">Code</p><p class="vw-code">${c}</p></div>${qr[c]}</div>
<p class="vw-druck-satz">App öffnen, Code ${c} eingeben oder QR-Code scannen.</p></li>`).join('\n');

  const inhalt = `${kopfzeile({
    kicker: 'Klasse 7b', titel: 'Gruppen und Codes',
    satz: 'Eine Gruppe je Gerät. Jede Gruppe meldet sich mit ihrem Code an, Namen von Kindern braucht es nicht.',
    aktionen: `<button type="submit" form="gruppen-form" class="haupt vw-haupt" data-hauptaktion>${icon('drucker')}Codes drucken</button>`,
  })}
${weg('gruppen')}
<form id="gruppen-form" class="vw-formular" novalidate data-pruefen data-aktion="drucken" data-erfolg="Druckblatt geöffnet. Jede Gruppe bekommt einen Streifen mit Code und QR-Code.">
${fehlerliste('gruppen-fehler')}
<section class="vw-abschnitt" aria-labelledby="gruppen-titel">
<div class="vw-gruppen-rahmen">
<div class="vw-karte vw-einstellungen">
<h2 id="gruppen-titel" class="vw-h3">Einstellungen</h2>
${feld({ id: 'klasse', label: 'Klasse', hinweis: 'Steht auf dem Druckblatt, nicht in der App.', wert: '7b', attrs: 'maxlength="12" autocomplete="off" data-pflicht="Klasse fehlt."', breite: 'kurz' })}
<div class="vw-feld" data-feld><label for="anzahl">Zahl der Gruppen</label><p class="vw-hinweis" id="anzahl-hinweis">Eine Gruppe je Gerät, 2 bis 12 Gruppen.</p>
<p class="vw-fehlertext" id="anzahl-fehler">${icon('warnung')}<span></span></p>
<div class="vw-stepper"><button type="button" class="vw-rund" data-schritt="-1" aria-label="Eine Gruppe weniger">${icon('minus')}</button>
<input id="anzahl" name="anzahl" type="text" inputmode="numeric" value="${GRUPPEN_ZAHL}" aria-describedby="anzahl-hinweis anzahl-fehler" data-anzahl data-min="2" data-max="12" data-pflicht="Zahl der Gruppen fehlt." data-bereich="Bitte eine Zahl von 2 bis 12.">
<button type="button" class="vw-rund" data-schritt="1" aria-label="Eine Gruppe mehr">${icon('plus')}</button></div></div>
<fieldset class="vw-feld vw-wahl" data-feld><legend>Teamnamen aus</legend><p class="vw-hinweis">Vorschläge aus der Wortliste der Redaktion. Jeder Name lässt sich ändern.</p>
<div class="vw-optionen">
<label class="vw-option"><input type="radio" name="namen" value="motive" data-namensquelle checked><span><b>Bildmotive</b><span class="vw-leise">${esc(motive.slice(0, 3).join(', '))} …</span></span></label>
<label class="vw-option"><input type="radio" name="namen" value="farben" data-namensquelle><span><b>Farben</b><span class="vw-leise">${esc(farben.slice(0, 3).join(', '))} …</span></span></label></div></fieldset>
<fieldset class="vw-feld vw-wahl" data-feld><legend>Stufe der Minispiele</legend><p class="vw-hinweis">Gilt für alle Gruppen dieser Klasse. Nur Sie stellen die Stufe ein; die Kinder sehen im Spiel keine Auswahl.</p>
<div class="vw-optionen">
<label class="vw-option"><input type="radio" name="stufe" value="4-6" data-stufenwahl><span><b>Klasse 4–6</b><span class="vw-leise">Kürzere Texte, Hilfe früher, im Puzzle liegt ein Herr schon als Beispiel</span></span></label>
<label class="vw-option"><input type="radio" name="stufe" value="7-8" data-stufenwahl checked><span><b>Klasse 7–8</b><span class="vw-leise">Alle Teile selbst legen, Plan ohne Gebäudenamen, beim Zuordnen ein Wort zu viel, Hilfe später</span></span></label></div>
<p class="vw-leise">Ansehen: <a href="station-schlosshof.html">Puzzle „Drei Herren auf einem Felsen“ öffnen</a></p></fieldset>
</div>
<div class="vw-gruppen-liste"><ol class="vw-gruppen" data-gruppen>${karten}</ol>
<p class="vw-leise vw-gruppen-fuss" data-gruppen-stand role="status" aria-live="polite">${GRUPPEN_ZAHL} Gruppen, ${GRUPPEN_ZAHL} Geräte.</p>
<div class="vw-karte lk-bestaetigen"><h2 class="vw-h3">Vor dem Drucken</h2>
<div class="vw-feld" data-feld><p class="vw-fehlertext" id="einwilligung-fehler">${icon('warnung')}<span></span></p>
<label class="vw-haken"><input type="checkbox" id="einwilligung" name="einwilligung" aria-describedby="einwilligung-hinweis einwilligung-fehler" data-pflicht-haken="Einwilligungen bestätigen, um die Codes zu drucken.">
<span><b>Einwilligungen der Eltern liegen vor</b><span class="vw-leise" id="einwilligung-hinweis">Ihre Bestätigung genügt. Namen von Kindern oder Eltern speichert die App dafür nicht.</span></span></label></div>
<button type="submit" class="vw-knopf">${icon('drucker')}<span>Codes drucken</span></button></div></div>
</div>
</section>
</form>
${abschnitt('code-titel', 'Freigabe-Code', 'Gilt für alle Gruppen dieser Klasse. Nur für Lehrkräfte.', `<div class="vw-karte vw-freigabecode">
<span class="vw-symbol vw-symbol--gross">${icon('schloss')}</span>
<div><p class="vw-leise">Freigabe-Code</p><p class="vw-code vw-code--gross" data-geheim="${FREIGABE_CODE}">${FREIGABE_CODE}</p></div>
<p>Am Gruppengerät eingeben, damit ein Bild für die Ausstellung ins Archiv geht.</p>
${knopf('Code zeigen', 'auge', 'data-geheim-zeigen aria-pressed="false"')}</div>`)}
${abschnitt('daten-titel', 'Was gespeichert wird', '', `<div class="vw-karte vw-datenliste"><ul class="vw-punkte">
<li>${icon('haken')}<span>Klassencode und Teamname</span></li><li>${icon('haken')}<span>Spielstand jeder Gruppe</span></li>
<li>${icon('haken')}<span>Freigegebene Bildbeiträge, ohne Namen</span></li><li>${icon('haken')}<span>Gespeichert auf Servern in Deutschland, ersatzweise Finnland</span></li></ul>
<p>Klassencode, Teamnamen und Spielstände werden ohne Zutun 12 Wochen nach der letzten Quest gelöscht, spätestens zum Ende des Schuljahrs. Auf Wunsch sofort: <a href="lehrkraft-freigabe.html#loeschen">Daten der Klasse löschen</a>. Freigegebene Bildbeiträge bleiben ohne Namen im Archiv der Ausstellung.</p></div>`)}
${zugang()}`;
  return seite({ datei: 'lehrkraft-gruppen.html', bereich: 'lehrkraft', aktiv: 'gruppen', titel: 'Gruppen und Codes', inhalt });
}

function freigabeSeite() {
  const karten = BEITRAEGE.map((b, i) => `<li class="vw-karte vw-beitrag" data-beitrag="${b.id}">
${beitragsbild(b.items, `Bildbeitrag der Gruppe ${b.team}`)}
<div class="vw-beitrag-text"><p class="vw-beitrag-titel">Gruppe ${esc(b.team)}</p><p class="vw-leise">Freigegeben ${esc(b.zeit)} · ${b.items.filter(Boolean).length} von 6 Feldern</p></div>
<div class="vw-beitrag-aktionen">${knopf('Ansehen', 'auge', `data-dialog-auf="ansehen-${i}"`)}${knopf('Löschen', 'muell', `data-loeschen-auf="${b.id}" data-name="Gruppe ${esc(b.team)}"`, 'gefahr')}</div>
${dialog(`ansehen-${i}`, `Bildbeitrag der Gruppe ${b.team}`, `${beitragsbild(b.items, `Bildbeitrag der Gruppe ${b.team}`)}
<ul class="vw-feldliste">${b.items.map((id, k) => `<li><span class="vw-leise">${['Macht', 'Raum', 'Begegnung', 'Glaube', 'Kultur', 'Innovation'][k]}</span><b>${id ? esc(item(id).name) : 'leer'}</b></li>`).join('')}</ul>`)}
</li>`).join('\n');

  const leer = `<div class="vw-leer" data-leer hidden>${sticker('eimer', 120, '')}<p class="vw-leer-titel">Keine freigegebenen Bildbeiträge</p>
<p class="vw-leise">Neue Bilder erscheinen hier, sobald eine Gruppe sie am Gerät freigibt.</p></div>`;

  const inhalt = `${kopfzeile({
    kicker: 'Klasse 7b', titel: 'Bildbeiträge',
    satz: 'Ein Bild geht erst nach Ihrer Freigabe am Gruppengerät in die Ausstellung. Hier sehen und löschen Sie jedes einzeln.',
    aktionen: hauptLink('Freigabe am Gruppengerät', 'freigabe.html', 'pfeil'),
  })}
${weg('freigabe')}
<section class="vw-abschnitt" aria-labelledby="frei-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="frei-titel">Freigegeben <span class="vw-anzahl"><span data-beitrag-zahl>${BEITRAEGE.length}</span> Bilder</span></h2>
<p class="vw-leise">Gespeichert ohne Namen, als Bild mit Bauplan.</p></div></div>
<ul class="vw-raster vw-raster--3 vw-beitraege" data-beitraege>${karten}</ul>${leer}
</section>
${abschnitt('wie-titel', 'So läuft die Freigabe', '', `<ol class="vw-raster vw-raster--3 vw-schritte3">
<li class="vw-karte"><span class="vw-nr">1</span><h3>Gruppe tippt „Bild freigeben“</h3><p>Am Ende der Quest, auf dem Gerät der Gruppe.</p></li>
<li class="vw-karte"><span class="vw-nr">2</span><h3>Lehrkraft gibt den Code ein</h3><p>Freigabe-Code der Klasse, zu finden unter <a href="lehrkraft-gruppen.html">Gruppen und Codes</a>.</p></li>
<li class="vw-karte"><span class="vw-nr">3</span><h3>Bild geht ins Archiv</h3><p>Ohne Freigabe bleibt das Bild nur auf dem Gerät.</p></li></ol>`)}
<section class="vw-abschnitt" id="loeschen" aria-labelledby="loeschen-titel" tabindex="-1">
<div class="vw-abschnitt-kopf"><div><h2 id="loeschen-titel">Daten der Klasse löschen</h2><p class="vw-leise">Ohne Zutun 12 Wochen nach der letzten Quest, spätestens zum Ende des Schuljahrs. Freigegebene Bildbeiträge bleiben im Archiv.</p></div></div>
<form class="vw-karte vw-gefahrzone vw-formular" novalidate data-pruefen data-aktion="klasse-loeschen" data-erfolg="Gelöscht: Gruppen, Codes und Spielstände der Klasse 7b. Die freigegebenen Bildbeiträge bleiben im Archiv.">
${fehlerliste('loeschen-fehler')}
<p>Löscht sofort Gruppen, Klassen- und Freigabe-Codes, Teamnamen und Spielstände der Klasse, auch Bilder, die noch auf Freigabe warten. Das lässt sich nicht rückgängig machen.</p>
<p class="vw-leise">Freigegebene Bildbeiträge bleiben ohne Namen und ohne Bezug zur Klasse im Archiv der Ausstellung. Einzeln löschen Sie sie oben unter „Freigegeben“.</p>
${feld({ id: 'bestaetigung', label: 'Zur Bestätigung die Klasse eintippen', hinweis: 'Klasse: 7b', attrs: 'autocomplete="off" data-pflicht="Zur Bestätigung die Klasse eintippen." data-gleich="7b" data-gleich-fehler="Die Eingabe passt nicht zur Klasse 7b."', breite: 'kurz' })}
<button type="submit" class="vw-knopf vw-knopf--gefahr">${icon('muell')}<span>Klassendaten löschen</span></button>
</form>
</section>
${zugang()}
${dialog('loeschen-dialog', 'Bildbeitrag löschen?', '<p data-loeschen-satz>Der Bildbeitrag wird sofort gelöscht, auch aus dem Archiv.</p>',
    `<button type="button" class="vw-knopf" data-dialog-zu>${icon('zurueck')}<span>Abbrechen</span></button><button type="button" class="vw-knopf vw-knopf--gefahr" data-loeschen-ja>${icon('muell')}<span>Löschen</span></button>`)}`;
  return seite({ datei: 'lehrkraft-freigabe.html', bereich: 'lehrkraft', aktiv: 'freigabe', titel: 'Bildbeiträge', inhalt });
}

export function lehrkraftBauen(qr) {
  return [ablaufSeite(), lernzieleSeite(), gruppenSeite(qr), freigabeSeite()];
}
