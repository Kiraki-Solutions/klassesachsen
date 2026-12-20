// klasseSachsen · Bereich „Für Lehrkräfte“: Ablauf und Material (Zeitbaukasten), Gruppen und Codes, Bildbeiträge.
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

/** Ablauf eines Zeitrahmens als Daten: Server zeichnet den gewählten Plan, verwaltung-aktionen.js die übrigen beim Umschalten */
/* Roter Faden oben auf jeder Lehrkraft-Seite. Freigabe durch die Lehrperson am Gerät; kein Dashboard, nur Freigabe; Klassencode, Teamname
   durch die Lehrkraft, keine Konten, keine Namen.
   Anmeldung: Schullogin/SaxSVS als Service Provider Interface. */
const WEG = [
  { id: 'ablauf', titel: 'Zeit wählen', satz: 'Unterrichtsstunde, Projekttag oder Ausflug. Der Ablauf mit Uhrzeiten passt sich an.', link: ['Ablauf ansehen', 'lehrkraft.html'], bild: ['bild/verwaltung/zeit-klassenzimmer-klein.webp', 'Gemalter Gruppentisch im Klassenzimmer mit Tablet und Burgkarte'] },
  { id: 'gruppen', titel: 'Gruppen und Codes drucken', satz: 'Eine Gruppe je Gerät. Jede Gruppe bekommt einen Code mit QR-Code auf einem Streifen.', link: ['Zu den Codes', 'lehrkraft-gruppen.html'], qr: true },
  { id: 'spielen', titel: 'Die Klasse spielt', satz: 'Jede Gruppe öffnet die App und tippt ihren Code ein oder scannt ihn. Dann sieht sie die Karte mit den Orten und spielt die Minispiele.', link: ['So sieht es die Klasse', 'index.html'], bild: ['bild/verwaltung/ort-albrechtsburg-klein.webp', 'Gemalte Albrechtsburg, einer der Orte auf der Karte'] },
  { id: 'freigabe', titel: 'Bilder freigeben', satz: 'Am Ende baut jede Gruppe ihr Bild. Sie geben es am Gerät der Gruppe frei, erst dann geht es in die Ausstellung.', link: ['Zu den Bildbeiträgen', 'lehrkraft-freigabe.html'], bild: ['bildbeitrag/galerie/a.webp', 'Bild einer Gruppe aus sechs Fundstücken'] },
];
let qrBeispiel = '';
function weg(aktiv) {
  const quadrat = (s) => !s.qr && s.bild[0].includes('galerie');
  const bild = (s) => `<span class="lk-bild${s.qr || quadrat(s) ? ' lk-bild--ganz' : ''}">${s.qr ? qrBeispiel
    : `<img src="${s.bild[0]}" width="640" height="${quadrat(s) ? 640 : 400}" alt="${esc(s.bild[1])}" loading="lazy" decoding="async">`}</span>`;
  const li = WEG.map((s, i) => `<li class="lk-schritt"${s.id === aktiv ? ' aria-current="step"' : ''}><span class="lk-nr" aria-hidden="true">${i + 1}</span>
${bild(s)}<div><p class="lk-titel"><span class="sr">Schritt ${i + 1}: </span>${esc(s.titel)}</p><p class="lk-satz">${esc(s.satz)}</p>
${s.id === aktiv ? '<span class="lk-hier">Sie sind hier</span>' : `<a class="lk-link" href="${s.link[1]}">${esc(s.link[0])}</a>`}</div></li>`).join('\n');
  return `<link rel="stylesheet" href="stil/lehrkraft-weg.css">
<section class="lk-weg" aria-labelledby="weg-titel"><div class="lk-weg-kopf"><h2 id="weg-titel" class="vw-h2">So läuft es in vier Schritten</h2>
<p class="vw-leise">Konten oder Namen der Kinder braucht es nicht. In der fertigen App melden Sie sich hier mit Ihrem Zugangscode an; der Schullogin ist vorbereitet. So sehen nur Lehrkräfte diesen Bereich. Diese Vorschau öffnet ihn ohne Anmeldung.</p></div>
<ol class="lk-weg-schritte">
${li}
</ol></section>`;
}

function planDaten(z) {
  let t = 0;
  let erklaert = false; // Der Hinweis zum Dilemma steht einmal je Ablauf, beim ersten solchen Spiel
  const schritte = z.ablauf.map((b) => {
    const von = uhr(t);
    if (b.art === 'spiel') {
      const m = spiel(b.id);
      t += m.dauer;
      // Dilemma (im Spiel „Gemeinsam entscheiden“): keine Rollen in der Anwendung; die Lehrkraft sagt vorher kurz, wie es läuft
      const vorher = m.format === 'Dilemma' && !erklaert ? 'Vorher kurz erklären: Alle hören beide Seiten an, dann entscheidet die Gruppe gemeinsam.' : '';
      if (vorher) erklaert = true;
      return { art: 'spiel', zeit: von, titel: m.titel, satz: `${m.format} · ${ortName(m.ort)} · ${m.station}`, vorher, dauer: m.dauer, bild: m.item ? sticker(m.item, 64, '') : icon('spiel') };
    }
    t += b.min;
    return { art: b.art, zeit: von, titel: b.titel, satz: b.satz, dauer: b.min, bild: icon(ART_ICON[b.art] || 'uhr') };
  });
  const spiele = z.ablauf.filter((b) => b.art === 'spiel').map((b) => spiel(b.id).dauer).reduce((a, b) => a + b, 0);
  const rest = z.minuten - t;
  schritte.push({ art: 'rest', zeit: uhr(t), titel: 'Puffer', satz: 'Zeit für Fragen, Wege oder ein Minispiel mehr.', dauer: rest, bild: icon('stern') });
  const w = 1000, bs = Math.round((spiele / z.minuten) * w), br = Math.round((rest / z.minuten) * w);
  return { id: z.id, name: z.name, minuten: z.minuten, spiele, rest, balken: [bs, w - bs - br, br],
    label: `${z.minuten} Minuten: ${spiele} Minuten Minispiele, ${z.minuten - spiele - rest} Minuten Anmelden, Bild und Freigabe, ${rest} Minuten Puffer`, schritte };
}

function planHtml(d) {
  const li = d.schritte.map((x) => `<li class="vw-schritt${x.art === 'spiel' ? ' vw-schritt--spiel' : x.art === 'rest' ? ' vw-schritt--rest' : ''}" data-art="${x.art}"><span class="vw-zeit">${x.zeit}</span>
<span class="vw-schritt-bild${x.bild.startsWith('<img') ? '' : ' vw-schritt-symbol'}">${x.bild}</span>
<div><p class="vw-schritt-titel">${esc(x.titel)}</p><p class="vw-leise">${esc(x.satz)}</p>${x.vorher ? `<p class="vw-leise vw-vorher">${esc(x.vorher)}</p>` : ''}</div><span class="vw-dauer">${x.dauer} Min.</span></li>`).join('\n');
  const [s, u, r] = d.balken;
  return `<div class="vw-plan" data-plan="${d.id}">
<div class="vw-plan-kopf"><h3 id="plan-name">${esc(d.name)} · ${d.minuten} Minuten</h3>
<p class="vw-plan-summe"><span><b>${d.spiele}</b> Min. Minispiele</span><span><b>${d.rest}</b> Min. Puffer</span></p></div>
<div class="vw-zeitbalken" role="img" aria-label="${esc(d.label)}"><span class="t-spiel" style="width:${s / 10}%"></span><span class="t-rest" style="width:${u / 10}%"></span><span class="t-puffer" style="width:${r / 10}%"></span></div>
<ol class="vw-ablauf">${li}</ol></div>`;
}

function ablaufSeite() {
  const karten = ZEITBUDGETS.map((z) => `<label class="vw-wahlkarte vw-wahlkarte--bild">
<input type="radio" name="zeit" value="${z.id}" data-zeitwahl data-plan-daten="${esc(JSON.stringify(planDaten(z)))}"${z.id === 'ausflug' ? ' checked' : ''}>
<img src="${z.bild}-klein.webp" width="640" height="400" alt="${esc(z.alt)}" loading="lazy" decoding="async">
<span class="vw-wahlkarte-text"><span class="vw-wahlkarte-name">${esc(z.name)}</span><span class="vw-leise">${z.minuten} Minuten · ${esc(z.ort)}</span></span>
<span class="vw-wahlkarte-haken" aria-hidden="true">${icon('haken')}</span></label>`).join('\n');

  const plaene = planHtml(planDaten(ZEITBUDGETS.find((z) => z.id === 'ausflug')));

  const material = `<ul class="vw-raster vw-raster--2 vw-material">
<li class="vw-karte" data-offline><div class="vw-karte-kopf"><span class="vw-symbol vw-symbol--gruen">${icon('herunter')}</span><h3>Für den Ausflug laden</h3></div>
<p>Rätsel, Bilder, Vorlese-Ton und Ortsprüfung liegen danach auf diesem Gerät. Ein grünes Häkchen zeigt: alles da, auch ohne Netz.</p>
<p class="vw-speicher" data-speicher data-speicher-mb="38" role="status"><span class="vw-speicher-ampel" aria-hidden="true"></span><span data-speicher-text>Die Quest braucht 38 MB. Freier Platz wird geprüft …</span></p>
<p class="vw-leise vw-speicher-home" data-speicher-home hidden>Tipp: Legt die App auf den Home-Bildschirm, dann bleibt alles sicher gespeichert. <a href="hilfe.html#home">So geht’s</a></p>
<script src="stil/speicher-check.js" defer></script>
<div class="vw-fortschritt" data-offline-stand hidden><span class="vw-balken" aria-hidden="true"><span style="width:0%" data-offline-balken></span></span><p class="vw-leise" data-offline-text role="status" aria-live="polite"></p></div>
${knopf('Auf diesem Gerät laden', 'herunter', 'data-offline-laden')}</li>
<li class="vw-karte"><div class="vw-karte-kopf"><span class="vw-symbol">${icon('haus')}</span><h3>Ersatz ohne Ausflug</h3></div>
<p>Bei Regen oder ohne Bus spielt die Klasse dieselbe Quest im Klassenzimmer, mit allen Minispielen.</p>
${knopf('Klassenzimmer-Ablauf zeigen', 'pfeil', 'data-zeit-setzen="stunde"')}</li>
<li class="vw-karte"><div class="vw-karte-kopf"><span class="vw-symbol">${icon('spiel')}</span><h3>Probe-Quest in 15 Minuten</h3></div>
<p>Einmal selbst durchspielen, bevor die Klasse startet: Karte, ein Minispiel, ein Fundstück.</p>
<a class="vw-knopf" href="karte.html">${icon('spiel')}<span>Probe-Quest starten</span></a></li>
<li class="vw-karte"><div class="vw-karte-kopf"><span class="vw-symbol">${icon('qr')}</span><h3>Codes und Druckblatt</h3></div>
<p>Jede Gruppe bekommt einen Code mit QR-Code. Das Druckblatt passt auf eine Seite.</p>
<a class="vw-knopf" href="lehrkraft-gruppen.html">${icon('drucker')}<span>Zu den Codes</span></a></li></ul>`;

  const inhalt = `${kopfzeile({
    kicker: 'Besuch vorbereiten', titel: 'Ablauf und Material',
    satz: 'Zeitrahmen wählen, der Ablauf passt sich an. Jedes Minispiel dauert 5 bis 10 Minuten; vor Ort spielt die Klasse nur die Minispiele des Orts.',
    aktionen: hauptLink('Gruppen anlegen', 'lehrkraft-gruppen.html', 'pfeil') + neben('Ablauf drucken', 'drucker', 'data-drucken'),
  })}
${weg('ablauf')}
<section class="vw-abschnitt" aria-labelledby="zeit-titel">
<fieldset class="vw-wahl"><legend id="zeit-titel" class="vw-h2">Wie viel Zeit hat die Klasse?</legend>
<div class="vw-raster vw-raster--3 vw-wahlkarten">${karten}</div></fieldset>
</section>
${abschnitt('plan-titel', 'Ablauf', 'Uhrzeiten ab Start. Die Reihenfolge der Orte folgt der Quest-Karte.', `<div class="vw-karte vw-plaene" data-plaene>${plaene}</div>`)}
${abschnitt('material-titel', 'Material', '', material)}`;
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
<label class="vw-option"><input type="radio" name="stufe" value="7-8" data-stufenwahl checked><span><b>Klasse 7–8</b><span class="vw-leise">Alle Teile selbst legen, Plan ohne Gebäudenamen, Hilfe später</span></span></label></div>
<p class="vw-leise">Ansehen: <a href="station-schlosshof.html">Puzzle „Drei Herren auf einem Felsen“ öffnen</a></p></fieldset>
<div class="vw-feld" data-feld><p class="vw-fehlertext" id="einwilligung-fehler">${icon('warnung')}<span></span></p>
<label class="vw-haken"><input type="checkbox" id="einwilligung" name="einwilligung" aria-describedby="einwilligung-hinweis einwilligung-fehler" data-pflicht-haken="Einwilligungen bestätigen, um die Codes zu drucken.">
<span><b>Einwilligungen der Eltern liegen vor</b><span class="vw-leise" id="einwilligung-hinweis">Ihre Bestätigung genügt. Namen von Kindern oder Eltern speichert die App dafür nicht.</span></span></label></div>
</div>
<div class="vw-gruppen-liste"><ol class="vw-gruppen" data-gruppen>${karten}</ol>
<p class="vw-leise vw-gruppen-fuss" data-gruppen-stand role="status" aria-live="polite">${GRUPPEN_ZAHL} Gruppen, ${GRUPPEN_ZAHL} Geräte.</p></div>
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
<p>Klassencode, Teamnamen und Spielstände werden ohne Zutun 12 Wochen nach der letzten Quest gelöscht, spätestens zum Ende des Schuljahrs. Auf Wunsch sofort: <a href="lehrkraft-freigabe.html#loeschen">Daten der Klasse löschen</a>. Freigegebene Bildbeiträge bleiben ohne Namen im Archiv der Ausstellung.</p></div>`)}`;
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
    satz: 'Ein Bild geht erst nach der Freigabe am Gruppengerät in die Ausstellung. Jedes freigegebene Bild lässt sich hier einzeln ansehen und sofort löschen.',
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
${dialog('loeschen-dialog', 'Bildbeitrag löschen?', '<p data-loeschen-satz>Der Bildbeitrag wird sofort gelöscht, auch aus dem Archiv.</p>',
    `<button type="button" class="vw-knopf" data-dialog-zu>${icon('zurueck')}<span>Abbrechen</span></button><button type="button" class="vw-knopf vw-knopf--gefahr" data-loeschen-ja>${icon('muell')}<span>Löschen</span></button>`)}`;
  return seite({ datei: 'lehrkraft-freigabe.html', bereich: 'lehrkraft', aktiv: 'freigabe', titel: 'Bildbeiträge', inhalt });
}

export function lehrkraftBauen(qr) {
  qrBeispiel = qr[CODES[0]] || '';
  return [ablaufSeite(), gruppenSeite(qr), freigabeSeite()];
}
