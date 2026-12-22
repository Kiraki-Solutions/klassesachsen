// klasseSachsen · Redaktion: R07 Bildbeiträge (Archiv, Sperren, Export), R08 Betrieb, R09 Rollen und Daten, R10 Auswertung.
// Löschfristen wörtlich; Zählwerte sind Beispielwerte des Pflegebereichs.
import { esc, icon, kopfzeile, haupt, knopf, feld, fehlerliste, abschnitt, dialog, sticker, beitragsbild, item, zustand } from './bausteine.mjs';
import { ARCHIV, ORTE, MINISPIELE, AUSWERTUNG, FELDER, CODES, WORTLISTEN, GRUPPEN_ZAHL } from './daten.mjs';
import { seite } from './rahmen.mjs';

const ortVon = (id) => ORTE.find((o) => o.id === id);
const knoepfe = (...k) => `<div class="vw-zeile-aktionen">${k.join('')}</div>`;
const abbrechen = `<button type="button" class="vw-knopf" data-dialog-zu>${icon('zurueck')}<span>Abbrechen</span></button>`;

/* ---------- R07 Bildbeiträge ---------- */

function bildbeitraegeSeite() {
  const karten = ARCHIV.map((b) => {
    const o = ortVon(b.ort), n = b.items.filter(Boolean).length;
    return `<li class="vw-karte vw-beitrag" data-filter-ort="${b.ort}" data-filter-galerie="${b.galerie ? 'ja' : 'nein'}" data-archiv="${b.id}">
${beitragsbild(b.items, `Bildbeitrag ${b.id}`)}
<div class="vw-beitrag-text"><p class="vw-beitrag-titel"><span class="vw-code">${b.id}</span> <span data-galerie-stand>${b.galerie ? '<span class="vw-zustand" data-zustand="live">In der Galerie</span>' : '<span class="vw-zustand" data-zustand="gesperrt">Gesperrt</span>'}</span></p>
<p class="vw-leise">${esc(o.name)} · ${esc(b.zeit)} · ${n} von 6 Feldern</p></div>
<div class="vw-beitrag-aktionen">${knopf('Details', 'info', `data-dialog-auf="d-${b.id}"`)}${knopf(b.galerie ? 'Sperren' : 'Entsperren', b.galerie ? 'sperre' : 'auge', `data-sperren="${b.id}" data-gesperrt="${b.galerie ? 'nein' : 'ja'}"`, b.galerie ? 'gefahr' : '')}</div>
${dialog(`d-${b.id}`, `Bildbeitrag ${b.id}`, `${beitragsbild(b.items, `Bildbeitrag ${b.id}`)}
<dl class="vw-daten vw-daten--liste"><div><dt>Kennung</dt><dd>${b.id}</dd></div><div><dt>Ort</dt><dd>${esc(o.name)}</dd></div><div><dt>Freigegeben</dt><dd>${esc(b.zeit)}</dd></div>
<div><dt>Art der Erzeugung</dt><dd>${esc(b.art)}</dd></div><div><dt>Felder belegt</dt><dd>${b.items.filter(Boolean).length} von ${FELDER.length}</dd></div><div><dt>Datei</dt><dd>PNG, 2.048 Pixel, ohne Namen</dd></div></dl>
<h3 class="vw-h4">Bauplan</h3><ol class="vw-feldliste">${b.items.map((id, k) => `<li><span class="vw-leise">${FELDER[k].name}</span><b>${esc(item(id).name)}</b></li>`).join('')}<li><span class="vw-leise">Mitte (Platz zwei)</span><b>${esc(item(b.mitte).name)}</b></li></ol>`,
      `<button type="button" class="vw-knopf" data-export="einzeln" data-kennung="${b.id}">${icon('herunter')}<span>JSON mit Bauplan</span></button>`)}</li>`;
  }).join('\n');

  const filter = `<div class="vw-filter" data-filter role="group" aria-label="Bildbeiträge filtern">
<div class="vw-chips" role="radiogroup" aria-label="Galerie">${[['alle', 'Alle'], ['ja', 'In der Galerie'], ['nein', 'Gesperrt']].map(([w, t], i) => `<button type="button" class="vw-chip" role="radio" aria-checked="${i ? 'false' : 'true'}" data-filter-wert="galerie:${w}">${t}</button>`).join('')}</div>
<div class="vw-feld vw-feld--inline"><label for="filter-ort-bb">Ort</label><select id="filter-ort-bb" data-filter-auswahl="ort"><option value="alle">Alle Orte</option>${ORTE.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select></div>
<p class="vw-leise" data-filter-stand role="status" aria-live="polite">Die neuesten ${ARCHIV.length} von 418</p></div>`;

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Bildbeiträge',
    satz: 'Alle freigegebenen Bilder mit Bauplan und Metadaten. Die Schnittstelle zur Ausstellung liefert nur Bilder, die in der Galerie sind.',
    aktionen: haupt('Gesamtexport erstellen', 'herunter', 'data-export="gesamt"'),
  })}
<section class="vw-abschnitt" aria-labelledby="archiv-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="archiv-titel">Archiv</h2><p class="vw-leise">Gesperrte Bilder bleiben im Archiv, erscheinen aber nicht in der Ausstellung.</p></div></div>
${filter}
<ul class="vw-raster vw-raster--3 vw-beitraege" data-filter-ziel>${karten}</ul>
<div class="vw-leer vw-leer--klein" data-filter-leer hidden>${icon('info')}<p>Kein Bildbeitrag passt zu diesem Filter.</p>${knopf('Filter zurücksetzen', 'rueck', 'data-filter-reset')}</div>
</section>
${abschnitt('export-titel', 'Export und Schnittstelle', 'Offene Formate für Archiv und Ausstellung.', `<ul class="vw-raster vw-raster--3 vw-bausteine">
<li class="vw-karte"><span class="vw-symbol">${icon('bild')}</span><h3>Einzelbild</h3><p>PNG mit 2.048 Pixeln, ohne Namen. Dazu JSON mit Bauplan: welches Item in welchem Feld.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('daten')}</span><h3>Archiv</h3><p>Metadaten nach DDB-LIDO und Dublin Core, für das Archiv der SBG.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('wlan')}</span><h3>Schnittstelle</h3><p>REST mit Bild und JSON. Sie liefert nur freigegebene Bilder, die nicht gesperrt sind.</p></li></ul>`)}
${dialog('sperren-dialog', 'Bild aus der Galerie nehmen?', '<p data-sperren-satz>Das Bild verschwindet sofort aus der Ausstellung und aus der Schnittstelle. Im Archiv bleibt es erhalten.</p>',
    `${abbrechen}<button type="button" class="vw-knopf vw-knopf--gefahr" data-sperren-ja>${icon('sperre')}<span>Sperren</span></button>`)}`;
  return seite({ datei: 'redaktion-bildbeitraege.html', bereich: 'redaktion', aktiv: 'bildbeitraege', titel: 'Bildbeiträge', inhalt });
}

/* ---------- R08 Betrieb ---------- */

function verfuegbarkeit() {
  const tage = Array.from({ length: 16 }, (_, i) => (i === 8 ? 97.9 : 100));
  const mittel = tage.reduce((a, b) => a + b, 0) / tage.length;
  // Maße in Prozent der Fläche statt viewBox: die Grafik füllt jede Breite, Rundungen und Striche bleiben unverzerrt
  const b = 100 / tage.length, luecke = b * 0.13, min = 95;
  const y = (w) => 100 - ((w - min) / (100 - min)) * 100;
  const proz = (z) => `${z.toFixed(2)}%`;
  const saeulen = tage.map((w, i) => `<rect class="${w < 99 ? 'tief' : 'voll'}" x="${proz(i * b + luecke)}" y="${proz(y(w))}" width="${proz(b - 2 * luecke)}" height="${proz(100 - y(w))}" rx="4"><title>${i + 1}. Tag: ${String(w).replace('.', ',')} %</title></rect>`).join('');
  const ziel = proz(y(99));
  return { mittel: mittel.toFixed(2).replace('.', ','), svg: `<div class="vw-saeulen-bild"><svg class="vw-saeulen" width="480" height="150" role="img" aria-label="Verfügbarkeit je Tag in diesem Monat: 15 Tage 100 %, 1 Tag 97,9 %; Zusage 99,0 % je Monat">
${saeulen}<line class="ziel" x1="0" x2="100%" y1="${ziel}" y2="${ziel}"/></svg>
<b class="vw-saeulen-ziel" aria-hidden="true">99,0 %</b><p class="vw-saeulen-achse" aria-hidden="true"><span>1. Tag</span><span>16. Tag</span></p></div>` };
}

function betriebSeite() {
  const v = verfuegbarkeit();
  const ki = 82;
  const wartung = dialog('wartung-dialog', 'Wartung ankündigen', `<form id="wartung-form" class="vw-formular" novalidate data-pruefen data-aktion="wartung" data-erfolg="Wartung angekündigt. Der Hinweis erscheint ab sofort in der App.">
${fehlerliste('wartung-fehler')}
${feld({ id: 'w-datum', label: 'Tag', hinweis: 'Montag bis Freitag, mindestens 5 Werktage im Voraus.', typ: 'date', attrs: 'data-pflicht="Tag fehlt." data-werktag="Wartung nur Montag bis Freitag."', breite: 'mittel' })}
<div class="vw-feldreihe">${feld({ id: 'w-von', label: 'Von', typ: 'time', wert: '18:00', attrs: 'data-pflicht="Beginn fehlt." data-fenster="Wartung nur zwischen 17 und 6 Uhr."', breite: 'kurz' })}
${feld({ id: 'w-bis', label: 'Bis', typ: 'time', wert: '19:00', attrs: 'data-pflicht="Ende fehlt." data-fenster="Wartung nur zwischen 17 und 6 Uhr."', breite: 'kurz' })}</div>
${feld({ id: 'w-grund', label: 'Was passiert', hinweis: 'Steht im Betriebsbericht, nicht in der App.', zeilen: 2, zaehler: 160, attrs: 'data-pflicht="Kurz beschreiben, was passiert."' })}
</form>`, `${abbrechen}<button type="submit" form="wartung-form" class="vw-knopf vw-knopf--stark">${icon('kalender')}<span>Ankündigen</span></button>`);

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Betrieb', satz: 'Verfügbarkeit, Sicherung, Wartung und KI-Verbrauch auf einen Blick.',
    aktionen: haupt('Wartung ankündigen', 'kalender', 'data-dialog-auf="wartung-dialog"'),
  })}
<section class="vw-abschnitt" aria-labelledby="verf-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="verf-titel">Verfügbarkeit in diesem Monat</h2><p class="vw-leise">Gemessen an den Kernfunktionen: Karte, Quests, Fortschritt speichern, Bildbeiträge freigeben.</p></div></div>
<div class="vw-karte vw-verfuegbarkeit"><div class="vw-kennzahl"><p class="vw-gross">${v.mittel} %</p><p class="vw-leise">Zusage 99,0 % je Kalendermonat, Wartungsfenster nicht mitgezählt</p>
<p class="vw-stand vw-stand--ok">${icon('haken')}Über der Zusage</p></div>${v.svg}</div>
</section>
<section class="vw-abschnitt" aria-labelledby="lage-titel"><h2 id="lage-titel" class="sr">Lage</h2>
<ul class="vw-raster vw-raster--2 vw-lage">
<li class="vw-karte"><div class="vw-karte-kopf"><span class="vw-symbol vw-symbol--gruen">${icon('puls')}</span><h3>Test-Quest</h3></div>
<p>Ein zweiter Server spielt regelmäßig eine Test-Quest durch.</p><p class="vw-stand vw-stand--ok">${icon('haken')}Letzter Lauf vor 3 Minuten: bestanden</p></li>
<li class="vw-karte"><div class="vw-karte-kopf"><span class="vw-symbol vw-symbol--gruen">${icon('daten')}</span><h3>Sicherung</h3></div>
<p>Mindestens täglich, verschlüsselt, auf getrenntem Speicher in Deutschland.</p><p class="vw-stand vw-stand--ok">${icon('haken')}Heute, 03:00 · Rückspieltest vor 14 Tagen bestanden</p></li>
<li class="vw-karte"><div class="vw-karte-kopf"><span class="vw-symbol">${icon('kalender')}</span><h3>Wartung</h3></div>
<p>Geplante Wartungen mit Unterbrechung nur Montag bis Freitag zwischen 17 und 6 Uhr, mindestens 5 Werktage vorher angekündigt.</p><ul class="vw-angekuendigt" data-wartungen><li class="vw-leise">Keine Wartung angekündigt.</li></ul></li>
<li class="vw-karte vw-ki"><div class="vw-karte-kopf"><span class="vw-symbol vw-symbol--warn">${icon('warnung')}</span><h3>KI-Dienst · Zusatzmodul</h3></div>
<p>Verbrauch bisher: ${ki} % des Höchstbetrags. Ab 80 % geht ein Hinweis an die SBG.</p>
<svg class="vw-pegel" width="400" height="34" role="img" aria-label="${ki} Prozent des Höchstbetrags verbraucht, Hinweisgrenze 80 Prozent"><rect class="spur" x="0" y="24%" width="100%" height="52%" rx="9"/><rect class="wert" x="0" y="24%" width="${ki}%" height="52%" rx="9"/><line class="marke" x1="80%" x2="80%" y1="0" y2="100%"/></svg>
<p class="vw-stand vw-stand--warn">${icon('info')}Hinweis an die SBG gesendet. Der Dienst läuft weiter.</p></li></ul>
</section>
${abschnitt('stoer-titel', 'Störungen der letzten 30 Tage', '', `<div class="vw-karte vw-karte--liste"><ol class="vw-verlauf">
<li><span class="vw-zeit">vor 7 Tagen</span><span><b>Anmeldung mit Code verzögert</b>, 30 Minuten. Ursache behoben, Bericht im Betriebsbericht.</span><span class="vw-zustand" data-zustand="live">Behoben</span></li></ol></div>`)}
${abschnitt('support-titel', 'Hilfe bei Störungen', 'So erreichen Lehrkräfte und Redaktion den Betrieb.', `<ul class="vw-raster vw-raster--3 vw-bausteine" data-frei="eigenes Dreier-Raster der Kontaktwege, anderes Raster als der Abschnitt darüber">
<li class="vw-karte"><span class="vw-symbol">${icon('post')}</span><h3>Ticket</h3><p>Per Webformular oder an support@<wbr>kirakisolutions.com. Servicezeit Montag bis Sonntag, 7 bis 18 Uhr.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('telefon')}</span><h3>Kritische Störung</h3><p>Zusätzlich telefonisch, täglich 10 bis 17 Uhr. Rückmeldung spätestens nach 4 Stunden.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('balken')}</span><h3>Betriebsbericht</h3><p>Jeden Monat: Verfügbarkeit, Störungen, Sicherung und Rückspieltest.</p></li></ul>`)}
${wartung}`;
  return seite({ datei: 'redaktion-betrieb.html', bereich: 'redaktion', aktiv: 'betrieb', titel: 'Betrieb', inhalt });
}

/* ---------- R09 Rollen und Daten ---------- */

function fristSvg() {
  // Zeitstrahl: Strahl als Grafik in Prozent der Breite (70 % = 12 Wochen, 90 % = Ende des Schuljahrs), Schrift als HTML, damit sie
  // auf jedem Gerät lesbar bleibt (am Handy 14 px)
  return `<div class="vw-frist" role="img" aria-label="Gruppendaten: gelöscht 12 Wochen nach der letzten Quest, spätestens zum Ende des Schuljahrs, auf Wunsch sofort">
<b class="vw-frist-start">Letzte Quest</b><b class="vw-frist-ende" data-frist-wochen>12 Wochen</b>
<svg class="vw-frist-strahl" width="640" height="28" aria-hidden="true" focusable="false"><line class="linie" x1="0" x2="100%" y1="50%" y2="50%"/><rect class="balken" x="0" y="0" width="70%" height="100%" rx="8"/><circle class="anfang" cx="14" cy="50%" r="9"/><circle class="ende" cx="70%" cy="50%" r="9"/><line class="schuljahr" x1="90%" x2="90%" y1="-10" y2="38"/></svg>
<span class="vw-frist-was">Gruppendaten</span><b class="vw-frist-jahr">Schuljahresende</b></div>`;
}

/** Beispieldaten der sechs Exporte, als JSON in der Seite; verwaltung-aktionen.js schreibt daraus JSON oder CSV.
 * „<“ wird maskiert, damit kein Text das Skript-Element beenden kann. */
function exportDaten() {
  const d = {
    Quests: ORTE.map((o) => ({ id: o.id, name: o.name, satz: o.satz, dauer_min: o.dauer,
      minispiele: MINISPIELE.filter((m) => m.ort === o.id).map((m) => ({ id: m.id, station: m.station, format: m.format, titel: m.titel, aufgabe: m.aufgabe, einfach: m.einfach || null, item: m.item })) })),
    Konfiguration: { thema: 'start', figur: 'Hasel', wortlisten: WORTLISTEN, felder: FELDER.map((f) => ({ id: f.id, name: f.name })) },
    'Bildbeiträge': ARCHIV.map((b) => ({ kennung: b.id, ort: b.ort, art: b.art, galerie: b.galerie, items: b.items, mitte: b.mitte, bild: b.bild })),
    Gruppen: CODES.slice(0, GRUPPEN_ZAHL).map((c, i) => ({ klassencode: 'Klasse 7b', gruppencode: c, teamname: WORTLISTEN.motive[i], spielstand: `${[3, 2, 4, 1, 3, 2][i]} von ${MINISPIELE.filter((m) => m.ort === 'albrechtsburg' && m.zustand === 'live').length} Stationen` })),
    Nutzungsstatistik: AUSWERTUNG.map((a) => ({ minispiel: a.id, gestartet: a.gestartet, beendet: a.beendet, dauer_min: a.dauer })),
  };
  return JSON.stringify(d).replace(/</g, '\\u003c');
}

function rollenSeite() {
  const matrix = [
    ['Orte, Minispiele und Items bearbeiten', 1, 1, 0], ['Veröffentlichen und Pakete einspielen', 1, 1, 0], ['Bildbeiträge sperren und exportieren', 0, 1, 0],
    ['Betrieb, Rollen und Löschfristen', 0, 1, 0], ['Gruppen und Codes der eigenen Klasse', 0, 0, 1], ['Bildbeiträge der eigenen Klasse freigeben und löschen', 0, 0, 1],
  ];
  const ja = `<span class="vw-ja" role="img" aria-label="ja">${icon('haken')}</span>`, nein = '<span class="vw-nein" role="img" aria-label="nein"></span>';
  const exporte = [
    ['daten', 'Quests', 'JSON', 'Orte, Stationen, Minispiele, Texte in beiden Fassungen'], ['zahnrad', 'Konfiguration', 'JSON', 'Erscheinungsbild, Wortlisten, Regeln'],
    ['bild', 'Bildbeiträge', 'PNG und JSON', 'Archiv (ZIP): Bilder als PNG, dazu Bauplan, Ort und Galerie-Stand je Beitrag'], ['kind', 'Gruppen', 'CSV', 'Pseudonym: Klassencode, Teamname, Spielstand'],
    ['balken', 'Nutzungsstatistik', 'CSV', 'Anonym, je Ort und Minispiel'], ['schild', 'Protokolle', 'CSV', 'Ohne personenbezogene Daten'],
  ];
  const zugang = dialog('zugang-dialog', 'Zugang anlegen', `<form id="zugang-form" class="vw-formular" novalidate data-pruefen data-aktion="zugang" data-erfolg="Zugang angelegt. Die Einladung mit Einrichtung des zweiten Faktors ist verschickt.">
${fehlerliste('zugang-fehler')}
${feld({ id: 'z-mail', label: 'Dienstliche E-Mail', hinweis: 'An diese Adresse geht die Einladung.', typ: 'email', attrs: 'autocomplete="off" data-pflicht="E-Mail fehlt." data-muster="^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$" data-muster-fehler="E-Mail im Format name@beispiel.de eingeben."' })}
<fieldset class="vw-feld vw-wahl" data-feld><legend>Rolle</legend><p class="vw-fehlertext" id="z-rolle-fehler">${icon('warnung')}<span></span></p>
<div class="vw-optionen"><label class="vw-option"><input type="radio" name="z-rolle" value="redaktion" data-pflicht-gruppe="Rolle wählen."><span><b>Redaktion</b><span class="vw-leise">Inhalte, Items, Import</span></span></label>
<label class="vw-option"><input type="radio" name="z-rolle" value="administration"><span><b>Administration</b><span class="vw-leise">Alles, dazu Betrieb, Rollen, Löschfristen</span></span></label></div></fieldset>
<p class="vw-stand vw-stand--ok">${icon('schild')}Anmeldung immer mit zweitem Faktor.</p>
</form>`, `${abbrechen}<button type="submit" form="zugang-form" class="vw-knopf vw-knopf--stark">${icon('plus')}<span>Einladen</span></button>`);

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Rollen und Daten', satz: 'Wer was darf, wie lange welche Daten bleiben und wie alles in offenen Formaten herauskommt.',
    aktionen: haupt('Zugang anlegen', 'plus', 'data-dialog-auf="zugang-dialog"'),
  })}
<section class="vw-abschnitt" aria-labelledby="frist-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="frist-titel">Löschfristen</h2><p class="vw-leise">Jede Löschung steht im Protokoll.</p></div></div>
<form class="vw-karte vw-fristen vw-formular" novalidate data-pruefen data-aktion="frist" data-erfolg="Löschfrist gespeichert und protokolliert.">
${fehlerliste('frist-fehler')}
${fristSvg()}
<div class="vw-fristzeilen">
<div class="vw-fristzeile"><div><h3>Gruppendaten</h3><p class="vw-leise">Klassencode, Teamname, Spielstand. Spätestens zum Ende des Schuljahrs, auf Wunsch der Lehrkraft sofort.</p></div>
${feld({ id: 'frist-gruppen', label: 'Löschen nach der letzten Quest', optionen: [{ wert: '12', text: '12 Wochen' }, { wert: '8', text: '8 Wochen' }, { wert: '4', text: '4 Wochen' }], wert: '12', breite: 'mittel' })}</div>
<div class="vw-fristzeile"><div><h3>Sicherungen</h3><p class="vw-leise">Laufen spätestens 5 Wochen nach der Löschung ab.</p></div><p class="vw-fristwert">+ 5 Wochen</p></div>
<div class="vw-fristzeile"><div><h3>Freigegebene Bildbeiträge</h3><p class="vw-leise">Ohne Namen im Archiv der SBG. Löschen einzeln durch Lehrkraft oder Redaktion.</p></div><p class="vw-fristwert">Archiv</p></div>
<div class="vw-fristzeile"><div><h3>Nutzungsstatistik und Protokolle</h3><p class="vw-leise">Anonym, ohne personenbezogene Daten.</p></div><p class="vw-fristwert">kein Personenbezug</p></div></div>
<button type="submit" class="vw-knopf vw-knopf--stark">${icon('haken')}<span>Fristen speichern</span></button>
<h3 class="vw-h4">Löschprotokoll</h3><ol class="vw-verlauf" data-protokoll>
<li><span class="vw-zeit">heute, 03:10</span><span>2 Klassen gelöscht, Frist erreicht. Sicherungen mit diesen Daten laufen spätestens in 5 Wochen ab.</span></li>
<li><span class="vw-zeit">gestern, 14:05</span><span>1 Klasse auf Wunsch der Lehrkraft sofort gelöscht.</span></li></ol>
</form>
</section>
<section class="vw-abschnitt" aria-labelledby="rollen-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="rollen-titel">Rollen</h2><p class="vw-leise">Redaktion und Administration melden sich mit zweitem Faktor an, Lehrkräfte per Zugangscode (Schullogin vorbereitet).</p></div></div>
<div class="vw-karte vw-karte--liste vw-tabelle-rahmen" tabindex="0" role="region" aria-label="Tabelle Rechte je Rolle"><table class="vw-tabelle vw-matrix">
<caption class="sr">Rollen und ihre Rechte</caption>
<thead><tr><th scope="col">Darf</th><th scope="col">Redaktion <span class="vw-leise" data-zugaenge="redaktion">3 Zugänge</span></th><th scope="col">Administration <span class="vw-leise" data-zugaenge="administration">2 Zugänge</span></th><th scope="col">Lehrkraft <span class="vw-leise">je Klasse</span></th></tr></thead>
<tbody>${matrix.map(([t, r, a, l]) => `<tr><th scope="row">${esc(t)}</th><td>${r ? ja : nein}</td><td>${a ? ja : nein}</td><td>${l ? ja : nein}</td></tr>`).join('')}</tbody></table></div>
</section>
${abschnitt('export-titel', 'Datenexport', 'Alle Daten in offenen Formaten, jederzeit und zur Übergabe.', `<ul class="vw-raster vw-raster--3 vw-exporte">${exporte.map(([s, t, f, d], i) => `<li class="vw-karte">
<div class="vw-karte-kopf"><span class="vw-symbol">${icon(s)}</span><h3>${t}</h3><span class="vw-format">${f}</span></div><p>${d}</p>
${knopf('Exportieren', 'herunter', `data-export="daten-${i}" data-name="${esc(t)}" data-format="${esc(f)}"`)}</li>`).join('')}</ul>`)}
<script type="application/json" id="vw-exportdaten">${exportDaten()}</script>
${zugang}`;
  return seite({ datei: 'redaktion-rollen.html', bereich: 'redaktion', aktiv: 'rollen', titel: 'Rollen und Daten', inhalt });
}

/* ---------- R10 Auswertung ---------- */

// Geplant sind 5 bis 10 Minuten je Minispiel; was im Schnitt außerhalb liegt, ist auffällig
const PLAN_MIN = 5, PLAN_MAX = 10;
const abweichung = (d) => (d > PLAN_MAX ? 'länger als geplant' : d < PLAN_MIN ? 'kürzer als geplant' : '');
const minuten = (d) => String(d).replace('.', ',');

function dauerSvg(d) {
  const x = (m) => 8 + (m / 15) * 224;
  const lang = !!abweichung(d);
  return `<svg class="vw-dauer-skala" viewBox="0 0 240 32" role="img" aria-label="Durchschnitt ${String(d).replace('.', ',')} Minuten, geplant 5 bis 10 Minuten">
<rect class="band" x="${x(5)}" y="6" width="${x(10) - x(5)}" height="20" rx="4"/><line class="achse" x1="8" x2="232" y1="16" y2="16"/>
<circle class="${lang ? 'punkt punkt--lang' : 'punkt'}" cx="${x(d).toFixed(1)}" cy="16" r="7"/></svg>`;
}

/** Satz über der Tabelle: was an den Dauern auffällt, gerechnet aus AUSWERTUNG */
function auffaelligSatz() {
  const gruppe = (art) => AUSWERTUNG.filter((a) => abweichung(a.dauer) === art).sort((a, b) => a.dauer - b.dauer)
    .map((a) => `„${esc(MINISPIELE.find((m) => m.id === a.id).titel)}“ mit ${minuten(a.dauer)}`);
  const teil = (art, grenze) => { const l = gruppe(art); return l.length ? `${l.length === 1 ? 'Ein Minispiel dauert' : `${l.length} Minispiele dauern`} im Schnitt ${grenze} Minuten: ${l.join(' und ')} Minuten.` : ''; };
  return [teil('kürzer als geplant', `weniger als ${PLAN_MIN}`), teil('länger als geplant', `mehr als ${PLAN_MAX}`)].filter(Boolean).join(' ');
}

function auswertungSeite() {
  const zeilen = AUSWERTUNG.map((a) => {
    const m = MINISPIELE.find((x) => x.id === a.id), o = ortVon(m.ort), q = Math.round((a.beendet / a.gestartet) * 100);
    return `<tr role="row" data-filter-ort="${m.ort}"${abweichung(a.dauer) ? ' data-auffaellig' : ''}><th scope="row" role="rowheader"><span class="vw-zelle-spiel">${sticker(m.item, 48, '')}<span><b>${esc(m.titel)}</b><span class="vw-leise">${esc(m.format)} · ${esc(o.kurz)}</span></span></span></th>
<td role="cell" class="vw-zahl-zelle"><b>${a.gestartet.toLocaleString('de-DE')}</b><span class="vw-einheit"> Gruppen</span></td><td role="cell" class="vw-zahl-zelle"><b>${a.beendet.toLocaleString('de-DE')}</b><span class="vw-einheit"> Gruppen</span></td>
<td role="cell"><span class="vw-quote"><span class="vw-balken" aria-hidden="true"><span style="width:${q}%"></span></span><b>${q} %</b></span></td>
<td role="cell"><span class="vw-dauer-zelle">${dauerSvg(a.dauer)}<b>${minuten(a.dauer)} Min.</b>${abweichung(a.dauer) ? `<span class="vw-marke vw-marke--warn">${abweichung(a.dauer)}</span>` : ''}</span></td></tr>`;
  }).join('\n');
  const g = AUSWERTUNG.reduce((s, a) => s + a.gestartet, 0), b = AUSWERTUNG.reduce((s, a) => s + a.beendet, 0);
  const d = AUSWERTUNG.reduce((s, a) => s + a.dauer * a.beendet, 0) / b;
  const auffaellig = auffaelligSatz();

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Auswertung',
    satz: 'Anonym je Ort und Minispiel: wie oft gestartet, wie oft beendet, wie lange. Keine Daten zu Gruppen, Klassen oder Kindern.',
    aktionen: haupt('Bericht herunterladen', 'herunter', 'data-export="auswertung"'),
  })}
<section class="vw-summen" aria-labelledby="summe-titel"><h2 id="summe-titel" class="sr">Auf einen Blick</h2>
<ul class="vw-raster vw-raster--3 vw-kennzahlen">
<li class="vw-karte vw-kennzahl"><p class="vw-leise">Gestartet</p><p class="vw-gross">${g.toLocaleString('de-DE')}</p><p class="vw-leise">Gruppen in 30 Tagen, alle Minispiele</p></li>
<li class="vw-karte vw-kennzahl"><p class="vw-leise">Beendet</p><p class="vw-gross">${Math.round((b / g) * 100)} %</p><span class="vw-kennzahl-bild vw-balken" aria-hidden="true"><span style="width:${Math.round((b / g) * 100)}%"></span></span><p class="vw-leise">${b.toLocaleString('de-DE')} Gruppen bis zum Fundstück</p></li>
<li class="vw-karte vw-kennzahl"><p class="vw-leise">Dauer im Schnitt</p><p class="vw-gross">${d.toFixed(1).replace('.', ',')} Min.</p><span class="vw-kennzahl-bild">${dauerSvg(Number(d.toFixed(1)))}</span><p class="vw-leise">Geplant 5 bis 10 Minuten</p></li></ul>
${auffaellig ? `<p class="vw-auffaellig">${icon('warnung')}<span><b>Auffällig:</b> ${auffaellig}</span></p>` : ''}
</section>
<section class="vw-abschnitt" aria-labelledby="spiele-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="spiele-titel">Minispiele, letzte 30 Tage</h2><p class="vw-leise">Grünes Band: geplante Dauer von 5 bis 10 Minuten.</p></div></div>
<div class="vw-filter" data-filter role="group" aria-label="Auswertung filtern"><div class="vw-feld vw-feld--inline"><label for="filter-ort-aw">Ort</label><select id="filter-ort-aw" data-filter-auswahl="ort"><option value="alle">Alle Orte</option>${ORTE.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select></div>
<p class="vw-leise" data-filter-stand role="status" aria-live="polite">${AUSWERTUNG.length} Minispiele</p></div>
<div class="vw-karte vw-karte--liste vw-tabelle-rahmen"><table class="vw-tabelle vw-auswertung" role="table" data-frei="am Handy je Minispiel eine Karte, Werte untereinander; am Computer 0 Befunde">
<caption class="sr">Minispiele der letzten 30 Tage: gestartet, beendet, Abschluss und Dauer</caption>
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Minispiel</th><th scope="col" role="columnheader">Gestartet</th><th scope="col" role="columnheader">Beendet</th><th scope="col" role="columnheader">Abschluss</th><th scope="col" role="columnheader">Dauer im Schnitt</th></tr></thead>
<tbody role="rowgroup" data-filter-ziel>${zeilen}</tbody></table></div>
</section>
${abschnitt('nicht-titel', 'Was nicht erfasst wird', '', `<div class="vw-karte vw-datenliste"><ul class="vw-punkte">
<li>${icon('sperre')}<span>Keine Namen, keine Teamnamen, keine Klassen</span></li><li>${icon('sperre')}<span>Keine Ergebnisse einzelner Gruppen</span></li>
<li>${icon('sperre')}<span>Keine Ranglisten zwischen Gruppen oder Schulen</span></li><li>${icon('sperre')}<span>Keine Ortung einzelner Geräte</span></li></ul></div>`)}`;
  return seite({ datei: 'redaktion-auswertung.html', bereich: 'redaktion', aktiv: 'auswertung', titel: 'Auswertung', inhalt });
}

export function redaktionBetriebBauen() {
  return [bildbeitraegeSeite(), betriebSeite(), rollenSeite(), auswertungSeite()];
}
