// klasseSachsen · Redaktion: R04 Import (Prüfung auf Vollständigkeit, Versionen), R05 Items und Vorlagen (sechs Felder,
// Collage-Vorlagen, Regeln, KI-Bausteine), R06 Gestaltung (Erscheinungsbild mit Vorschau, Wortlisten, Hinweise).
import { esc, icon, kopfzeile, haupt, neben, knopf, feld, fehlerliste, abschnitt, dialog, sticker, zustand, item } from './bausteine.mjs';
import { FELDER, ITEMS, ORTE, WORTLISTEN, MINISPIELE } from './daten.mjs';
import { seite, themenwahl } from './rahmen.mjs';

const ortName = (id) => (ORTE.find((o) => o.id === id) || {}).name || '';
const ortKurz = (id) => (ORTE.find((o) => o.id === id) || {}).kurz || ortName(id);

/* ---------- R04 Import ---------- */

function ring(wert, gesamt, text) {
  const r = 52, u = 2 * Math.PI * r, anteil = wert / gesamt;
  return `<svg class="vw-ring" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${esc(text)}">
<circle class="spur" cx="64" cy="64" r="${r}"/><circle class="wert" cx="64" cy="64" r="${r}" stroke-dasharray="${(u * anteil).toFixed(1)} ${u.toFixed(1)}" transform="rotate(-90 64 64)"/>
<text x="64" y="62" text-anchor="middle" class="gross">${wert}</text><text x="64" y="84" text-anchor="middle" class="klein">von ${gesamt}</text></svg>`;
}

function importSeite() {
  const pruefungen = [
    ['fehler', 'Pflichtfelder ausgefüllt', '46 von 48'], ['fehler', 'Bilder mit Alternativtext', '11 von 12'], ['ok', 'Vorlese-Ton zu jedem Text', '24 von 24'],
    ['fehler', 'Minispiele mit Item', '2 von 3'], ['ok', 'Stationscodes eindeutig', 'ja'], ['warnung', 'Lese-Ampel', '1 Text zu schwer'],
  ];
  const ergebnis = `<div class="vw-karte vw-ergebnis" data-import-ergebnis>
<div class="vw-ergebnis-kopf">${ring(46, 48, '46 von 48 Pflichtangaben vollständig')}
<div><p class="vw-marke">Letzte Prüfung · heute, 08:52</p><h3>Paket „Pillnitz Stationen“</h3><p class="vw-leise">pillnitz-stationen.zip · Version 1 · 3 Minispiele, 12 Bilder</p>
<p class="vw-stand vw-stand--fehler">${icon('warnung')}2 Fehler, 1 Hinweis. Veröffentlichen erst ohne Fehler.</p></div></div>
<div class="vw-ergebnis-spalten"><div><h4 class="vw-h4">Geprüft</h4>
<ul class="vw-pruefliste">${pruefungen.map(([s, t, w]) => `<li data-stand="${s}">${icon(s === 'ok' ? 'haken' : 'warnung')}<span>${esc(t)}</span><b>${esc(w)}</b></li>`).join('')}</ul></div>
<div><h4 class="vw-h4">Zu beheben</h4>
<ol class="vw-fehlerpunkte">
<li><b>Bild „kamelie-haus.webp“ ohne Alternativtext.</b> <a href="redaktion-ort-pillnitz.html#ort-alt">Alternativtext ergänzen</a></li>
<li><b>Minispiel „Feuer im Winter“ ohne Item.</b> <a href="redaktion-ort-pillnitz.html#spiel-feuer">Item wählen</a></li>
<li class="vw-hinweiszeile"><b>Hinweis: „Feuer im Winter“ in einfacher Sprache ist zu schwer.</b> <a href="redaktion-ort-pillnitz.html#spiel-feuer">Text kürzen</a></li></ol>
<div class="vw-zeile-aktionen"><button type="button" class="vw-knopf" aria-disabled="true" data-gesperrt="Erst ohne Fehler veröffentlichen. 2 Fehler offen.">${icon('hoch')}<span>Paket veröffentlichen</span></button>
<p class="vw-leise" data-gesperrt-text role="status" aria-live="polite"></p></div></div></div></div>`;

  const versionen = [
    ['Albrechtsburg Stationen', 7, 'gestern, 11:30', 'Administration', 'live'], ['Albrechtsburg Stationen', 6, 'vor 9 Tagen', 'Redaktion', 'abgeloest'],
    ['Stolpen Stationen', 3, 'vor 4 Tagen', 'Redaktion', 'live'], ['Pillnitz Stationen', 1, 'heute, 08:52', 'Redaktion', 'entwurf'],
  ];
  const zeilen = versionen.map(([p, v, z, r, s], i) => `<tr role="row" data-version="${i}"><th scope="row" role="rowheader">${esc(p)}</th><td role="cell">Version ${v}</td><td role="cell">${esc(z)}</td><td role="cell">${esc(r)}</td>
<td role="cell">${s === 'abgeloest' ? '<span class="vw-zustand" data-zustand="abgeloest">Abgelöst</span>' : zustand(s)}</td>
<td role="cell">${s === 'abgeloest' ? knopf('Zurückrollen', 'rueck', `data-zurueck="${esc(p)}" data-zurueck-version="${v}"`, 'klein') : '<span class="vw-leise">–</span>'}</td></tr>`).join('\n');

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Import',
    satz: 'Inhaltspakete einspielen. Ein Paket geht erst nach der Prüfung auf Vollständigkeit live, jede Version lässt sich zurückrollen.',
    aktionen: `<button type="submit" form="import-form" class="haupt vw-haupt" data-hauptaktion>${icon('haken')}Paket prüfen</button>`,
  })}
<section class="vw-abschnitt" aria-labelledby="paket-titel">
<h2 id="paket-titel" class="sr">Paket einspielen</h2>
<div class="vw-import">
<form id="import-form" class="vw-karte vw-formular vw-paketform" novalidate data-pruefen data-aktion="import-pruefen" data-erfolg="Paket geprüft: 46 von 48 Pflichtangaben vollständig, 2 Fehler.">
${fehlerliste('import-fehler')}
<div class="vw-feld" data-feld><p class="vw-label" id="paket-label">Paket</p><p class="vw-hinweis" id="paket-hinweis">ZIP oder JSON nach dem Datenkatalog, höchstens 200 MB.</p>
<p class="vw-fehlertext" id="paket-fehler">${icon('warnung')}<span></span></p>
<label class="vw-ablage" data-ablage>${icon('hoch')}<span><b>Paket hierher ziehen</b><span class="vw-leise">oder Datei auswählen</span></span>
<input type="file" id="paket" name="paket" accept=".zip,.json,application/zip,application/json" aria-describedby="paket-hinweis paket-fehler" data-paket data-max-mb="200"></label></div>
<ul class="vw-dateien" data-dateien aria-live="polite"></ul>
${knopf('Beispielpaket wählen', 'stern', 'data-beispielpaket')}
</form>
${ergebnis}
</div>
</section>
<section class="vw-abschnitt" aria-labelledby="versionen-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="versionen-titel">Versionen</h2><p class="vw-leise">Jede Veröffentlichung bleibt als Version erhalten.</p></div></div>
<div class="vw-karte vw-karte--liste vw-tabelle-rahmen" tabindex="0" role="region" aria-label="Tabelle Versionen"><table class="vw-tabelle vw-tabelle--zeilen vw-versionen" role="table">
<caption class="sr">Versionen der eingespielten Pakete</caption>
<thead role="rowgroup"><tr role="row">${['Paket', 'Version', 'Eingespielt', 'Von', 'Zustand', 'Aktion'].map((t) => `<th scope="col" role="columnheader">${t}</th>`).join('')}</tr></thead>
<tbody role="rowgroup">${zeilen}</tbody></table></div>
</section>
${abschnitt('aufbau-titel', 'Aufbau eines Pakets', 'Offene Formate, wie im Datenkatalog beschrieben.', `<ul class="vw-raster vw-raster--4 vw-bausteine">
<li class="vw-karte"><span class="vw-symbol">${icon('daten')}</span><h3>Quests</h3><p>JSON: Orte, Stationen, Minispiele, Texte in zwei Fassungen.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('bild')}</span><h3>Bilder</h3><p>WebP oder PNG, je Bild ein Alternativtext.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('laut')}</span><h3>Vorlese-Ton</h3><p>Eine Tondatei je Text und Fassung.</p></li>
<li class="vw-karte"><span class="vw-symbol">${icon('stern')}</span><h3>Items</h3><p>Bild, Name, Herkunft, Feld der Ausstellung.</p></li></ul>`)}
${dialog('zurueck-dialog', 'Version zurückrollen?', '<p data-zurueck-satz>Die ältere Version wird wieder live. Die neuere bleibt im Verlauf.</p>',
    `<button type="button" class="vw-knopf" data-dialog-zu>${icon('zurueck')}<span>Abbrechen</span></button><button type="button" class="vw-knopf vw-knopf--stark" data-zurueck-ja>${icon('rueck')}<span>Zurückrollen</span></button>`)}`;
  return seite({ datei: 'redaktion-import.html', bereich: 'redaktion', aktiv: 'import', titel: 'Import', inhalt });
}

/* ---------- R05 Items und Vorlagen ---------- */

function vorlageSvg(art) {
  const linien = 'class="vw-vorlage-linie"';
  if (art === 'wappen') {
    const p = 'M12 10H108V68C108 104 84 124 60 134C36 124 12 104 12 68Z';
    return `<svg viewBox="0 0 120 140" width="120" height="140" role="img" aria-label="Vorlage Wappen mit sechs Feldern"><path d="${p}" class="vw-vorlage-flaeche"/>
<path d="M60 10V132M12 51H108M14 92H106" ${linien}/><path d="${p}" class="vw-vorlage-rand"/></svg>`;
  }
  if (art === 'teller') {
    const s = [0, 60, 120, 180, 240, 300].map((g) => { const r = (g * Math.PI) / 180; return `M70 70L${(70 + 58 * Math.cos(r)).toFixed(1)} ${(70 + 58 * Math.sin(r)).toFixed(1)}`; }).join('');
    return `<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="Vorlage Teller mit sechs Feldern"><circle cx="70" cy="70" r="66" class="vw-vorlage-flaeche"/>
<circle cx="70" cy="70" r="58" ${linien}/><path d="${s}" ${linien}/><circle cx="70" cy="70" r="66" class="vw-vorlage-rand"/></svg>`;
  }
  const p = 'M18 134V62C18 30 36 10 60 6C84 10 102 30 102 62V134Z';
  return `<svg viewBox="0 0 120 140" width="120" height="140" role="img" aria-label="Vorlage Burgfenster mit sechs Feldern"><path d="${p}" class="vw-vorlage-flaeche"/>
<path d="M60 6V134M18 64H102M18 99H102" ${linien}/><path d="${p}" class="vw-vorlage-rand"/></svg>`;
}

function itemsSeite() {
  const spielVon = (id) => MINISPIELE.find((m) => m.item === id);
  // Galerie statt Spalten (20.12.2026): elf Fundstücke und „Item anlegen“ füllen jedes Raster, die sechs Felder sind der Filter darüber
  const kacheln = FELDER.flatMap((f) => ITEMS.filter((i) => i.feld === f.id).map((i) => {
      const s = spielVon(i.id);
      return `<li class="vw-karte vw-item" data-item="${i.id}" data-filter-ort="${i.ort}" data-filter-feld="${f.id}"><span class="vw-item-bild">${sticker(i.id, 112, '')}</span><p class="vw-marke" data-item-feld>${esc(f.name)}</p><p class="vw-item-name" data-item-name>${esc(i.name)}</p>
<p class="vw-leise">${esc(ortKurz(i.ort))} · ${s ? `aus „${esc(s.titel)}“` : esc(i.herkunft)}</p>
${i.wende ? `<p class="vw-wende">${icon('rueck')}<span>Wendeitem: ${esc(i.wende.join(' / '))}</span></p>` : ''}
<button type="button" class="vw-knopf vw-knopf--klein" data-item-bearbeiten="${i.id}" data-name="${esc(i.name)}" data-feld="${i.feld}" data-ort="${i.ort}" data-satz="${esc(i.satz)}">${icon('stift')}<span>Bearbeiten<span class="sr"> ${esc(i.name)}</span></span></button></li>`;
    })).join('\n');
  const feldChips = [['alle', 'Alle', ITEMS.length], ...FELDER.map((f) => [f.id, f.name, ITEMS.filter((i) => i.feld === f.id).length])]
    .map(([w, t, n], i) => `<button type="button" class="vw-chip" role="radio" aria-checked="${i ? 'false' : 'true'}" data-filter-wert="feld:${w}">${esc(t)} <span class="vw-chip-zahl">${n}</span></button>`).join('');

  const vorlagen = [['wappen', 'Wappen'], ['teller', 'Teller'], ['burgfenster', 'Burgfenster']].map(([w, n], i) => `<label class="vw-wahlkarte vw-vorlage">
<input type="radio" name="vorlage" value="${w}"${i ? '' : ' checked'}>${vorlageSvg(w)}<span class="vw-wahlkarte-name">${n}</span><span class="vw-leise">Sechs Felder, quadratisch 1 : 1</span>
<span class="vw-wahlkarte-haken" aria-hidden="true">${icon('haken')}</span></label>`).join('\n');

  const ki = ['eimer', 'porzellan', 'geteilte-karte', 'basaltsaeule'].map((id) => {
    const i = item(id);
    const text = { eimer: 'ein alter Holzeimer an einem Seil, gemalt', porzellan: 'eine weiße Porzellantasse mit blauem Rand, gemalt',
      'geteilte-karte': 'eine alte Landkarte, in zwei Teile gerissen, gemalt', basaltsaeule: 'eine dunkle sechseckige Steinsäule, gemalt' }[id];
    return `<li class="vw-kizeile">${sticker(id, 56, '')}${feld({ id: `ki-${id}`, label: `Bildbaustein „${i.name}“`, wert: text, attrs: 'maxlength="120" data-pflicht="Bildbaustein fehlt."', breite: 'voll' })}</li>`;
  }).join('\n');

  const itemDialog = dialog('item-dialog', 'Item bearbeiten', `<form id="item-form" class="vw-formular" novalidate data-pruefen data-aktion="item-speichern" data-erfolg="Item gespeichert.">
${fehlerliste('item-fehler')}
${feld({ id: 'item-name', label: 'Name', attrs: 'maxlength="32" data-pflicht="Name fehlt."' })}
<div class="vw-feldreihe">${feld({ id: 'item-feld', label: 'Feld der Ausstellung', optionen: FELDER.map((f) => ({ wert: f.id, text: f.name })), wert: 'macht', breite: 'mittel' })}
${feld({ id: 'item-ort', label: 'Ort', optionen: ORTE.map((o) => ({ wert: o.id, text: o.name })), wert: 'albrechtsburg', breite: 'mittel' })}</div>
${feld({ id: 'item-satz', label: 'Satz zum Fundstück', hinweis: 'Ein Satz Wissen, belegt.', zeilen: 3, zaehler: 160, ampel: 'spiel', attrs: 'data-pflicht="Satz zum Fundstück fehlt."' })}
<div class="vw-feld" data-feld><p class="vw-label">Bild</p><p class="vw-hinweis">PNG oder WebP mit durchsichtigem Hintergrund, quadratisch, mindestens 768 Pixel.</p>
<label class="vw-ablage">${icon('hoch')}<span><b>Bild ersetzen</b><span class="vw-leise">Datei hierher ziehen oder auswählen</span></span><input type="file" accept="image/png,image/webp" data-bild-datei data-max-mb="8"></label></div>
</form>`, `<button type="button" class="vw-knopf" data-dialog-zu>${icon('zurueck')}<span>Abbrechen</span></button><button type="submit" form="item-form" class="vw-knopf vw-knopf--stark">${icon('haken')}<span>Speichern</span></button>`);

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Items und Vorlagen',
    satz: 'Fundstücke für die Collage, je eines der sechs Felder der Ausstellung. Dazu Vorlagen und Regeln für das Bild.',
    aktionen: haupt('Item anlegen', 'plus', 'data-item-neu'),
  })}
<section class="vw-abschnitt" aria-labelledby="felder-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="felder-titel">Fundstücke in sechs Feldern</h2><p class="vw-leise">Macht, Raum, Begegnung, Glaube, Kultur und Innovation leiten sich aus den großen Wandgemälden der Albrechtsburg ab.</p></div></div>
<div class="vw-filter" data-filter role="group" aria-label="Fundstücke filtern"><div class="vw-chips" role="radiogroup" aria-label="Feld der Ausstellung">${feldChips}</div>
<p class="sr" data-filter-stand role="status" aria-live="polite">${ITEMS.length} Fundstücke</p></div>
<ul class="vw-itemraster" data-filter-ziel>${kacheln}
<li class="vw-item-neu"><button type="button" data-item-neu>${icon('plus')}<span>Item anlegen</span></button></li></ul>
</section>
<form class="vw-formular" novalidate data-pruefen data-aktion="regeln" data-erfolg="Vorlagen und Regeln gespeichert. Sie gelten für neue Bilder.">
${fehlerliste('regeln-fehler')}
<section class="vw-abschnitt" aria-labelledby="vorlagen-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="vorlagen-titel">Collage-Vorlagen</h2><p class="vw-leise">Die Gruppe wählt eine Form, die Felder bleiben dieselben sechs.</p></div></div>
<fieldset class="vw-wahl"><legend class="sr">Vorlage für neue Bilder</legend><div class="vw-raster vw-raster--3 vw-wahlkarten">${vorlagen}</div></fieldset>
</section>
<section class="vw-abschnitt" aria-labelledby="regeln-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="regeln-titel">Regeln für das Bild</h2></div></div>
<div class="vw-karte vw-regeln">
<label class="vw-schalter"><input type="checkbox" role="switch" checked><span class="vw-schalter-bahn" aria-hidden="true"></span><span><b>Leere Felder als Umriss zeigen</b><span class="vw-leise">Auch ein halb volles Bild sieht fertig aus.</span></span></label>
<label class="vw-schalter"><input type="checkbox" role="switch" checked><span class="vw-schalter-bahn" aria-hidden="true"></span><span><b>Feld für die Minderheit</b><span class="vw-leise">Ein Feld trägt den Vorschlag, der bei der Abstimmung verloren hat: „Auch das ist sächsisch.“</span><span class="vw-leise" data-produkt-hinweis>Im Produkt gilt der Schalter für jedes neue Bild. Hier zeigt die Collage das Feld immer.</span></span></label>
<div class="vw-feld" data-feld><label for="groesse">Größe der Items im Feld</label><p class="vw-hinweis" id="groesse-hinweis">Die Gruppe kann jedes Item später größer oder kleiner ziehen.</p>
<div class="vw-regler"><input type="range" id="groesse" min="60" max="100" step="5" value="85" aria-describedby="groesse-hinweis" data-regler><output for="groesse" data-regler-wert>85 %</output></div></div>
</div>
</section>
<section class="vw-abschnitt" aria-labelledby="ki-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="ki-titel">KI-Bausteine</h2><p class="vw-leise">Zusatzmodul KI-Bild: Aus den Bildbausteinen der gesammelten Items entsteht der Auftrag an den KI-Dienst. Antwortet der Dienst nicht, entsteht die Item-Collage.</p></div></div>
<div class="vw-karte">${feld({ id: 'ki-stil', label: 'Stil für alle Bilder', hinweis: 'Gilt für jedes Bild, vor den Bausteinen der Items.', wert: 'warmes, gemaltes Bilderbuch, weiches Licht, ohne Schrift und ohne Personen', zeilen: 2, zaehler: 200, attrs: 'data-pflicht="Stil fehlt."' })}
<ul class="vw-kiliste">${ki}</ul>
<p class="vw-stand vw-stand--ok">${icon('schild')}Filter gegen unangemessene Bilder ist immer an. Jedes KI-Bild trägt die Kennzeichnung „mit KI erzeugt“.</p>
<button type="submit" class="vw-knopf vw-knopf--stark">${icon('haken')}<span>Bausteine speichern</span></button></div>
</section>
</form>
${itemDialog}`;
  return seite({ datei: 'redaktion-items.html', bereich: 'redaktion', aktiv: 'items', titel: 'Items und Vorlagen', inhalt });
}

/* ---------- R06 Gestaltung ---------- */

function vorschauGeraet(thema, name) {
  return `<figure class="vw-themavorschau" data-thema="${thema}"><div class="vw-themavorschau-schirm">
<div class="vw-tv-bild" role="img" aria-label="Startbild im Thema ${esc(name)}"></div>
<p class="logo vw-tv-logo">klasse<b>Sachsen</b></p><span class="haupt vw-tv-knopf" aria-hidden="true">Los geht’s</span></div>
<figcaption>${esc(name)}</figcaption></figure>`;
}

function gestaltungSeite() {
  const farben = [['--farbe-akzent', 'Akzent', 'Hauptaktion, Gruppenfahne'], ['--farbe-tinte', 'Tinte', 'Text und Kontur'], ['--farbe-flaeche', 'Fläche', 'Tafeln'], ['--farbe-kicker', 'Kicker', 'Überzeilen']];
  const wl = (id, label, liste, art) => feld({ id, label, hinweis: `${art} je Eintrag, mit Komma getrennt. Mindestens 12, jeweils höchstens 16 Zeichen.`, wert: liste.join(', '), zeilen: 3,
    attrs: `data-pflicht="${esc(label)} ist leer." data-wortliste data-tags="${id}-tags"` }) + `<ul class="vw-tags" id="${id}-tags" aria-label="${esc(label)} als Liste">${liste.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>`;

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Gestaltung',
    satz: 'Farben, Schriften, Logo und Figur kommen aus einer zentralen Einstellung. Der Aufbau der App bleibt gleich.',
    aktionen: `<button type="submit" form="gestaltung-form" class="haupt vw-haupt" data-hauptaktion>${icon('hoch')}Veröffentlichen</button>`,
  })}
<form id="gestaltung-form" class="vw-formular" novalidate data-pruefen data-aktion="gestaltung" data-erfolg="Erscheinungsbild veröffentlicht. Die App zeigt es beim nächsten Öffnen.">
${fehlerliste('gestaltung-fehler')}
<section class="vw-abschnitt" aria-labelledby="bild-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="bild-titel">Erscheinungsbild</h2><p class="vw-leise">Beide Themen nutzen dieselben Seiten. Die Wahl gilt sofort für diese Ansicht.</p></div></div>
<div class="vw-gestaltung">
<div class="vw-karte">${themenwahl('thema-seite', 'Thema der App')}<p class="vw-leise" data-thema-meldung role="status" aria-live="polite"></p>
<div class="vw-figur"><img src="bild/3d/ruprecht.webp" width="900" height="1125" alt="Die Figur Hasel, ein Eichhörnchen mit gelbem Halstuch und Schriftrolle" loading="lazy" decoding="async">
<div>${feld({ id: 'figur-name', label: 'Name der Figur', wert: 'Hasel', attrs: 'maxlength="20" data-pflicht="Name der Figur fehlt."', breite: 'mittel' })}
<label class="vw-ablage">${icon('hoch')}<span><b>Figur ersetzen</b><span class="vw-leise">PNG oder WebP, freigestellt</span></span><input type="file" accept="image/png,image/webp" data-bild-datei data-max-mb="8"></label></div></div></div>
<div class="vw-themavorschauen">${vorschauGeraet('start', 'Burgberg-Welt')}${vorschauGeraet('thema2', 'Winter')}</div>
</div>
</section>
<section class="vw-abschnitt" aria-labelledby="token-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="token-titel">Farben, Schrift, Logo</h2><p class="vw-leise">Werte des gewählten Themas. Jede Farbe hat eine feste Rolle.</p></div></div>
<div class="vw-raster vw-raster--3 vw-token">
<div class="vw-karte"><h3>Farben</h3><ul class="vw-farben">${farben.map(([v, n, r]) => `<li><span class="vw-farbfeld" data-farbe="${v.slice(8)}" aria-hidden="true"></span><span><b>${n}</b><span class="vw-leise">${r}</span></span></li>`).join('')}</ul></div>
<div class="vw-karte"><h3>Schrift</h3><p class="vw-schriftprobe vw-schriftprobe--anzeige">Aa Burgberg</p><p class="vw-leise">Überschriften und Knöpfe</p>
<p class="vw-schriftprobe vw-schriftprobe--text">Aa Legt die drei Teile auf den Berg.</p><p class="vw-leise">Fließtext, gut lesbar ab Klasse 4</p></div>
<div class="vw-karte"><h3>Logo</h3><p class="logo vw-logo-probe">klasse<b>Sachsen</b></p><img class="vw-sbg" src="marke/sbg-schloesserland-logo.svg" width="183" height="46" alt="Platzhalter für das Logo des Herausgebers">
<label class="vw-ablage">${icon('hoch')}<span><b>Logo ersetzen</b><span class="vw-leise">SVG oder PNG</span></span><input type="file" accept="image/svg+xml,image/png" data-bild-datei data-max-mb="2"></label></div>
</div>
</section>
<section class="vw-abschnitt" aria-labelledby="texte-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="texte-titel">Wortlisten und Hinweise</h2><p class="vw-leise">Teamnamen schlägt die App aus diesen Listen vor.</p></div></div>
<div class="vw-raster vw-raster--2" data-frei="eigenständige Formularkarten; Wortlisten brechen nach Wortlänge um">
<div class="vw-karte">${wl('wl-motive', 'Wortliste Bildmotive', WORTLISTEN.motive, 'Ein Bildmotiv')}</div>
<div class="vw-karte">${wl('wl-farben', 'Wortliste Farben', WORTLISTEN.farben, 'Eine Farbe mit Tiernamen')}</div>
<div class="vw-karte"><h3>Kontakt bei Störungen</h3>
${feld({ id: 'kontakt-mail', label: 'E-Mail für Störungen', typ: 'email', wert: 'support@kirakisolutions.com', attrs: 'autocomplete="off" data-pflicht="E-Mail fehlt." data-muster="^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$" data-muster-fehler="E-Mail im Format name@beispiel.de eingeben."' })}
${feld({ id: 'kontakt-tel', label: 'Telefon für Störungen', optional: true, typ: 'tel', hinweis: 'Erreichbar täglich 10 bis 17 Uhr. Steht in der App unter Hilfe.', attrs: 'autocomplete="off" data-muster="^\\+?[0-9 ()/-]{6,20}$" data-muster-fehler="Telefonnummer nur mit Ziffern, Leerzeichen und Pluszeichen eingeben."', breite: 'mittel' })}
<div class="vw-kontakt-vorschau" aria-live="polite"><p class="vw-marke">Vorschau für die Hilfe der App</p><p><b>Etwas geht nicht?</b> Schreibt an <span data-kontakt-mail>support@kirakisolutions.com</span>.</p><p data-kontakt-tel-zeile hidden>Oder ruft an: <span data-kontakt-tel></span>, täglich 10 bis 17 Uhr.</p><p class="vw-leise" data-kontakt-ohne-tel>Ohne Telefonnummer steht nur die E-Mail in der App.</p></div></div>
<div class="vw-karte"><h3>Hinweis bei Wartung</h3>
<label class="vw-schalter"><input type="checkbox" role="switch" data-wartung-schalter><span class="vw-schalter-bahn" aria-hidden="true"></span><span><b>Hinweis in der App zeigen</b><span class="vw-leise">Erscheint oben auf jeder Seite der App.</span></span></label>
${feld({ id: 'wartung-text', label: 'Text des Hinweises', wert: 'Heute ab 17 Uhr ist die App kurz nicht da. Euer Spielstand bleibt.', zeilen: 2, zaehler: 120, ampel: 'spiel', attrs: 'data-pflicht="Text des Hinweises fehlt." data-wartung-text' })}
<p class="vw-wartung-vorschau" data-wartung-vorschau hidden>${icon('info')}<span data-wartung-vorschau-text>Heute ab 17 Uhr ist die App kurz nicht da. Euer Spielstand bleibt.</span></p></div>
</div>
</section>
</form>`;
  return seite({ datei: 'redaktion-gestaltung.html', bereich: 'redaktion', aktiv: 'gestaltung', titel: 'Gestaltung', inhalt });
}

export function redaktionPflegeBauen() {
  return [importSeite(), itemsSeite(), gestaltungSeite()];
}
