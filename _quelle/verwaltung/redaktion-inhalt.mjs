// klasseSachsen · Redaktion: R01 Übersicht (Aufgaben zuerst), R02 Orte und Minispiele, R03 Ort bearbeiten (je Ort eine Seite,
// Felder neben der Gerätevorschau, Lese-Ampel beim Tippen). Inhalte der live-Fassung aus der Spielwelt (daten.mjs).
import {
  esc, icon, kopfzeile, haupt, hauptLink, neben, knopf, feld, fehlerliste, abschnitt, dialog, sticker, ortBild, zustand, item, AMPEL,
} from './bausteine.mjs';
import { ORTE, MINISPIELE, ITEMS, FORMATE, AUSWERTUNG, ZUSTAENDE } from './daten.mjs';
import { NAV, seite } from './rahmen.mjs';
import { LEITFRAGE, ORTE as BB_ORTE } from '../bildbeitrag/daten.mjs';

const ortVon = (id) => ORTE.find((o) => o.id === id);
const spieleVon = (ortId) => MINISPIELE.filter((m) => m.ort === ortId);
const editor = (o) => `redaktion-ort-${o.id}.html`;
const titelVon = (id) => esc(MINISPIELE.find((m) => m.id === id).titel);

/** Texte eines Orts mit Zielwert, für Ampel-Zählung und Aufgaben */
function texteVon(o) {
  const t = [{ text: o.satz, ziel: 'spiel', wo: 'Stationskarte' }, { text: o.einfach, ziel: 'einfach', wo: 'Stationskarte, einfache Sprache' }];
  for (const m of spieleVon(o.id)) {
    t.push({ text: m.aufgabe, ziel: 'spiel', wo: m.titel, spiel: m.id }, { text: m.einfach, ziel: 'einfach', wo: `${m.titel}, einfache Sprache`, spiel: m.id },
      { text: m.aufloesung, ziel: 'spiel', wo: `${m.titel}, Auflösung`, spiel: m.id });
  }
  return t.map((x) => ({ ...x, stufe: AMPEL.stufe(x.text, x.ziel) }));
}
const zaehle = (liste, z) => liste.filter((x) => x.zustand === z).length;

function aufgabenListe() {
  const pruef = MINISPIELE.filter((m) => m.zustand === 'pruefung');
  const rot = ORTE.flatMap((o) => texteVon(o).filter((x) => x.stufe === 'rot').map((x) => ({ ...x, ort: o })));
  const zeilen = [
    ...pruef.map((m, i) => ({ bild: sticker(m.item, 64, ''), art: 'Prüfung', titel: `„${m.titel}“ wartet auf Prüfung`,
      satz: `${ortVon(m.ort).name} · ${m.format} · eingereicht ${i ? 'gestern, 16:40' : 'heute, 09:14'}`, href: `${editor(ortVon(m.ort))}#spiel-${m.id}`, knopf: 'Prüfen' })),
    ...rot.map((x) => ({ bild: ortBild(x.ort, true, ''), art: 'Lese-Ampel', titel: `„${x.wo}“ ist zu schwer`,
      satz: `${x.ort.name} · Lese-Ampel rot, längster Satz zu lang`, href: `${editor(x.ort)}#spiel-${x.spiel}`, knopf: 'Text kürzen' })),
    { symbol: 'hoch', art: 'Import', titel: 'Paket „Pillnitz Stationen“: 2 Fehler', satz: 'Bild ohne Alternativtext, Minispiel ohne Item', href: 'redaktion-import.html', knopf: 'Fehler ansehen' },
    { symbol: 'puls', art: 'KI-Dienst', titel: 'KI-Dienst bei 82 % des Höchstbetrags', satz: 'Hinweis ab 80 %. Der Dienst läuft weiter.', href: 'redaktion-betrieb.html', knopf: 'Betrieb ansehen' },
  ];
  return { zahl: zeilen.length, erste: zeilen[0].href, html: `<ol class="vw-aufgaben">${zeilen.map((z) => `<li class="vw-aufgabe">
<span class="vw-aufgabe-bild">${z.bild || `<span class="vw-symbol vw-symbol--gross">${icon(z.symbol)}</span>`}</span>
<div class="vw-aufgabe-text"><p class="vw-marke">${esc(z.art)}</p><p class="vw-aufgabe-titel">${esc(z.titel)}</p><p class="vw-leise">${esc(z.satz)}</p></div>
<a class="vw-knopf" href="${z.href}"><span>${esc(z.knopf)}</span>${icon('pfeil')}</a></li>`).join('\n')}</ol>` };
}

function ortKarte(o) {
  const sp = spieleVon(o.id), t = texteVon(o);
  const rot = t.filter((x) => x.stufe === 'rot').length, gelb = t.filter((x) => x.stufe === 'gelb').length;
  const ampel = rot ? `<span class="vw-licht" data-stufe="rot" aria-hidden="true"></span>${rot} ${rot === 1 ? 'Text' : 'Texte'} zu schwer` : gelb
    ? `<span class="vw-licht" data-stufe="gelb" aria-hidden="true"></span>${gelb} ${gelb === 1 ? 'Text' : 'Texte'} prüfen` : `<span class="vw-licht" data-stufe="gruen" aria-hidden="true"></span>Alle Texte leicht lesbar`;
  return `<li class="vw-karte vw-ort">${ortBild(o, true, o.alt, 'vw-ort-bild')}
<div class="vw-ort-text"><div class="vw-ort-kopf"><p class="vw-marke">${esc(o.rolle)}</p>${zustand(o.zustand)}</div><h3>${esc(o.name)}</h3>
<ul class="vw-zahlen"><li><b>${zaehle(sp, 'live')}</b> live</li><li><b>${zaehle(sp, 'pruefung')}</b> in Prüfung</li><li><b>${zaehle(sp, 'entwurf')}</b> Entwurf</li></ul>
<p class="vw-ampel-kurz">${ampel}</p><dl class="vw-daten vw-daten--zeile"><div><dt>Einfache Sprache</dt><dd>${t.filter((x) => x.ziel === 'einfach' && x.text).length} von ${t.filter((x) => x.ziel === 'einfach').length} Texten</dd></div></dl>
<a class="vw-knopf" href="${editor(o)}">${icon('stift')}<span>Bearbeiten</span></a></div></li>`;
}

function uebersicht() {
  const a = aufgabenListe();
  const live = zaehle(MINISPIELE, 'live'), gespielt = AUSWERTUNG.reduce((s, x) => s + x.gestartet, 0);
  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Übersicht', satz: 'Was heute ansteht, danach der Stand aller Orte.',
    aktionen: hauptLink('Nächste Aufgabe prüfen', a.erste, 'pfeil'),
  })}
<section class="vw-abschnitt" aria-labelledby="aufgaben-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="aufgaben-titel">Aufgaben <span class="vw-anzahl">${a.zahl} offen</span></h2><p class="vw-leise">Erledigtes verschwindet von selbst.</p></div></div>
<div class="vw-karte vw-karte--liste">${a.html}</div>
</section>
<section class="vw-summen" aria-labelledby="zahlen-titel"><h2 id="zahlen-titel" class="sr">Kennzahlen</h2>
<ul class="vw-raster vw-raster--3 vw-kennzahlen">
<li class="vw-karte vw-kennzahl"><p class="vw-leise">Minispiele live</p><p class="vw-gross">${live}</p><p class="vw-leise">${zaehle(MINISPIELE, 'pruefung')} in Prüfung, ${zaehle(MINISPIELE, 'entwurf')} Entwürfe</p></li>
<li class="vw-karte vw-kennzahl"><p class="vw-leise">Gespielt in 30 Tagen</p><p class="vw-gross">${gespielt.toLocaleString('de-DE')}</p><p class="vw-leise">Minispiele gestartet, <a href="redaktion-auswertung.html">anonym gezählt</a></p></li>
<li class="vw-karte vw-kennzahl"><p class="vw-leise">Bildbeiträge im Archiv</p><p class="vw-gross">418</p><p class="vw-leise">3 neu heute, <a href="redaktion-bildbeitraege.html">alle ansehen</a></p></li></ul>
</section>
${abschnitt('orte-titel', 'Stand der Orte', 'Gruppen sehen nur, was live ist.', `<ul class="vw-raster vw-raster--3 vw-orte">${ORTE.map(ortKarte).join('\n')}</ul>`)}
${abschnitt('verlauf-titel', 'Zuletzt geändert', '', `<div class="vw-karte vw-karte--liste"><ol class="vw-verlauf">
<li><span class="vw-zeit">heute, 09:14</span><span><b>Redaktion</b> veröffentlicht „${titelVon('porzellan')}“ (Albrechtsburg Meißen)</span></li>
<li><span class="vw-zeit">gestern, 16:40</span><span><b>Redaktion</b> veröffentlicht „${titelVon('coselturm')}“ (Burg Stolpen)</span></li>
<li><span class="vw-zeit">gestern, 15:02</span><span><b>Redaktion</b> legt den Entwurf „${titelVon('feuer')}“ an (Schloss und Park Pillnitz)</span></li>
<li><span class="vw-zeit">gestern, 11:30</span><span><b>Administration</b> spielt Paket „Albrechtsburg Stationen“ ein, Version 7</span></li></ol></div>`)}`;
  return seite({ datei: 'redaktion.html', bereich: 'redaktion', aktiv: 'uebersicht', titel: 'Übersicht', inhalt });
}

function spielZeile(m) {
  const t = [AMPEL.stufe(m.aufgabe, 'spiel'), AMPEL.stufe(m.einfach, 'einfach'), AMPEL.stufe(m.aufloesung, 'spiel')];
  const st = t.includes('rot') ? 'rot' : t.includes('gelb') ? 'gelb' : 'gruen';
  const o = ortVon(m.ort);
  return `<li class="vw-zeile" data-filter-zustand="${m.zustand}" data-filter-ort="${m.ort}">
<span class="vw-zeile-bild">${m.item ? sticker(m.item, 56, '') : '<span class="vw-umriss vw-umriss--klein" aria-hidden="true"></span>'}</span>
<div class="vw-zeile-text"><p class="vw-zeile-titel">${esc(m.titel)}</p><p class="vw-leise">${esc(m.format)} · ${esc(o.kurz)} · ${esc(m.station)} · ${m.dauer} Min.</p></div>
<span class="vw-zeile-ampel"><span class="vw-licht" data-stufe="${st}" aria-hidden="true"></span>${AMPEL.STUFE[st]}</span>
${zustand(m.zustand)}
<a class="vw-knopf vw-knopf--klein" href="${editor(o)}#spiel-${m.id}">${icon('stift')}<span>Bearbeiten<span class="sr"> „${esc(m.titel)}“</span></span></a></li>`;
}

function orteSeite(qr) {
  const ortZeilen = ORTE.map((o) => {
    const sp = spieleVon(o.id);
    return `<li class="vw-karte vw-ortzeile" data-ort="${o.id}">${ortBild(o, true, o.alt, 'vw-ortzeile-bild')}
<div class="vw-ortzeile-text"><p class="vw-marke">${esc(o.rolle)}</p><h3>${esc(o.name)}</h3><p class="vw-leise">${esc(o.satz)}</p></div>
<dl class="vw-daten"><div><dt>Zustand</dt><dd>${zustand(o.zustand)}</dd></div><div><dt>Minispiele</dt><dd>${sp.length}, davon ${zaehle(sp, 'live')} live</dd></div>
<div><dt>Zeitbedarf</dt><dd>${o.zeit} Min.</dd></div><div><dt>Stationscode</dt><dd class="vw-code">${o.code}</dd></div></dl>
<div class="vw-ortzeile-aktionen"><button type="button" class="vw-qr-knopf" data-dialog-auf="qr-${o.id}" aria-label="QR-Code ${esc(o.name)} groß zeigen und drucken">${qr[o.code]}</button>
<a class="vw-knopf" href="${editor(o)}">${icon('stift')}<span>Bearbeiten</span></a></div>
${dialog(`qr-${o.id}`, `QR-Code ${o.name}`, `<div class="vw-qr-druck">${qr[o.code]}<p class="vw-code vw-code--gross">${o.code}</p><p>${esc(o.name)}: QR-Code scannen oder Code eintippen.</p></div>`,
    `<button type="button" class="vw-knopf" data-drucken>${icon('drucker')}<span>QR-Vorlage drucken</span></button>`)}</li>`;
  }).join('\n');

  const gruppen = ['live', 'pruefung', 'entwurf'].map((z) => {
    const liste = MINISPIELE.filter((m) => m.zustand === z);
    return `<div class="vw-zustandsgruppe" data-gruppe-zustand="${z}"><h3><span>${esc(ZUSTAENDE[z].name)}</span> <span class="vw-anzahl">${liste.length} ${liste.length === 1 ? 'Minispiel' : 'Minispiele'}</span><span class="vw-leise">${esc(ZUSTAENDE[z].satz)}</span></h3>
<ul class="vw-zeilen">${liste.map(spielZeile).join('\n')}</ul></div>`;
  }).join('\n');

  const filter = `<div class="vw-filter" data-filter role="group" aria-label="Minispiele filtern">
<div class="vw-chips" role="radiogroup" aria-label="Zustand">${[['alle', `Alle ${MINISPIELE.length}`], ['live', `Live ${zaehle(MINISPIELE, 'live')}`], ['pruefung', `In Prüfung ${zaehle(MINISPIELE, 'pruefung')}`], ['entwurf', `Entwurf ${zaehle(MINISPIELE, 'entwurf')}`]]
    .map(([w, t], i) => `<button type="button" class="vw-chip" role="radio" aria-checked="${i ? 'false' : 'true'}" data-filter-wert="zustand:${w}">${esc(t)}</button>`).join('')}</div>
<div class="vw-feld vw-feld--inline"><label for="filter-ort">Ort</label><select id="filter-ort" data-filter-auswahl="ort"><option value="alle">Alle Orte</option>${ORTE.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select></div>
<p class="vw-leise" data-filter-stand role="status" aria-live="polite">${MINISPIELE.length} Minispiele</p></div>`;

  const anlegen = dialog('ort-anlegen', 'Ort anlegen', `<form id="ort-form" class="vw-formular" novalidate data-pruefen data-aktion="ort-anlegen" data-erfolg="Ort angelegt. Als Entwurf, nur in der Redaktion sichtbar.">
${fehlerliste('ort-fehler')}
${feld({ id: 'ort-name', label: 'Name des Orts', hinweis: 'So steht er auf der Karte, zum Beispiel „Schloss Moritzburg“.', attrs: 'maxlength="60" autocomplete="off" data-pflicht="Name des Orts fehlt."' })}
${feld({ id: 'ort-lage', label: 'Lage', hinweis: 'Breite und Länge mit Komma getrennt, zum Beispiel 51.1661, 13.4706.', attrs: `inputmode="decimal" autocomplete="off" data-pflicht="Lage fehlt." data-muster="^\\s*5[0-1]\\.\\d+\\s*,\\s*1[2-5]\\.\\d+\\s*$" data-muster-fehler="Lage als Breite und Länge in Sachsen eingeben, zum Beispiel 51.1661, 13.4706."`, breite: 'mittel' })}
${feld({ id: 'ort-zeit', label: 'Zeitbedarf vor Ort in Minuten', hinweis: 'Summe der Minispiele, 5 bis 120.', typ: 'text', attrs: 'inputmode="numeric" data-pflicht="Zeitbedarf fehlt." data-min="5" data-max="120" data-bereich="Bitte eine Zahl von 5 bis 120."', breite: 'kurz' })}
${feld({ id: 'ort-code', label: 'Stationscode', hinweis: 'Drei Buchstaben, Bindestrich, eine Ziffer. Steht unter dem QR-Code am Ort.', attrs: `autocomplete="off" maxlength="5" data-pflicht="Stationscode fehlt." data-muster="^[A-Za-z]{3}-[0-9]$" data-muster-fehler="Stationscode im Format ABC-1 eingeben." data-vergeben="${ORTE.map((o) => o.code).join(' ')}" data-vergeben-fehler="Dieser Stationscode ist schon vergeben."`, breite: 'kurz' })}
</form>`, `<button type="button" class="vw-knopf" data-dialog-zu>${icon('zurueck')}<span>Abbrechen</span></button><button type="submit" form="ort-form" class="vw-knopf vw-knopf--stark">${icon('plus')}<span>Ort anlegen</span></button>`);

  const inhalt = `${kopfzeile({
    kicker: 'Redaktion', titel: 'Orte und Minispiele', satz: 'Jeder Ort mit Stationskarte, Minispielen und QR-Code. Gruppen sehen nur, was live ist.',
    aktionen: haupt('Ort anlegen', 'plus', 'data-dialog-auf="ort-anlegen"') + neben('Alle QR-Codes drucken', 'drucker', 'data-drucken'),
  })}
<section class="vw-abschnitt" aria-labelledby="orte-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="orte-titel">Orte <span class="vw-anzahl"><span data-orte-zahl>${ORTE.length}</span> Orte</span></h2><p class="vw-leise">QR-Code antippen: groß zeigen und als Vorlage drucken.</p></div></div>
<ul class="vw-ortzeilen" data-orte>${ortZeilen}</ul>
</section>
<section class="vw-abschnitt" aria-labelledby="spiele-titel">
<div class="vw-abschnitt-kopf"><div><h2 id="spiele-titel">Minispiele nach Zustand</h2><p class="vw-leise">Live, in Prüfung, Entwurf: jede Fassung bleibt getrennt, bis sie veröffentlicht ist.</p></div></div>
${filter}
<div class="vw-karte vw-karte--liste" data-filter-ziel>${gruppen}
<div class="vw-leer vw-leer--klein" data-filter-leer hidden>${icon('info')}<p>Kein Minispiel passt zu diesem Filter.</p>${knopf('Filter zurücksetzen', 'rueck', 'data-filter-reset')}</div></div>
</section>
${anlegen}
<script src="stil/verwaltung-pruefung.js" defer></script>`;
  return seite({ datei: 'redaktion-orte.html', bereich: 'redaktion', aktiv: 'orte', titel: 'Orte und Minispiele', inhalt });
}

/* ---------- R03 Ort bearbeiten ---------- */

// Auswahl wie im Konzept, darüber je Spielart ein Satz: Name im Spiel der Gruppe (zeigt auch die Gerätevorschau, verwaltung-ort.js)
// oder was hier noch ohne Beispiel ist
const mitBeispiel = (name) => MINISPIELE.some((m) => m.format === name && m.zustand === 'live');
const formatHinweise = Object.fromEntries(FORMATE.map((f) => [f.name, f.zusatz && !mitBeispiel(f.name) ? f.zusatz : `Im Spiel: „${f.app || f.name}“.`]));
const itemOptionen = (wert) => [{ wert: '', text: 'Noch keins gewählt' }, ...ITEMS.map((i) => ({ wert: i.id, text: `${i.name} (${i.feld === 'macht' ? 'Macht' : i.feld[0].toUpperCase() + i.feld.slice(1)})` }))];

/* Zweite Frage am selben Bild (Schätzfrage Burgbrunnen, Kamelie): im Spiel ersetzt „Zweite Frage“ nach der ersten Auflösung den Knopf
   „Noch mal spielen“ (app/spiele/schaetzfrage.js Z. 69, 870). Eigene Lösung und Auflösung wie im Spiel; alle drei Felder folgen der
   Vorschau (data-v „zweite…“, verwaltung-ort.js). */
const zweiteFrage = (m, p) => `<div class="vw-zweite">
${feld({ id: `${p}-zweite`, label: 'Zweite Frage', hinweis: 'Nach der ersten Auflösung tippt die Gruppe „Zweite Frage“ und schätzt am selben Bild noch einmal.', wert: m.zweite, zeilen: 2, zaehler: 120, ampel: 'spiel', attrs: 'data-v="zweite" data-pflicht="Zweite Frage fehlt."' })}
${feld({ id: `${p}-zweite-loesung`, label: 'Lösung der zweiten Frage', hinweis: 'Mit Einheit, auch als Spanne.', wert: m.zweiteLoesung || '', attrs: 'maxlength="24" autocomplete="off" data-v="zweite-loesung" data-pflicht="Lösung der zweiten Frage fehlt."', breite: 'kurz' })}
${feld({ id: `${p}-zweite-aufloesung`, label: 'Auflösung der zweiten Frage', hinweis: 'Höchstens zwei Sätze Wissen, belegt.', wert: m.zweiteAufloesung || '', zeilen: 3, zaehler: 220, ampel: 'spiel', attrs: 'data-v="zweite-aufloesung" data-pflicht="Auflösung der zweiten Frage fehlt."' })}
</div>`;

function spielFeldsatz(m) {
  const p = `s-${m.id}`;
  return `<details class="vw-spiel" id="spiel-${m.id}" data-spiel="${m.id}"${m.zustand === 'live' ? '' : ' data-entwurf'}>
<summary><span class="vw-spiel-bild">${m.item ? sticker(m.item, 48, '') : '<span class="vw-umriss vw-umriss--klein" aria-hidden="true"></span>'}</span>
<span class="vw-spiel-name"><b data-v-anzeige="titel">${esc(m.titel)}</b><span class="vw-leise" data-v-anzeige="zeile" data-station="${esc(m.station)}">${esc(m.format)} · ${esc(m.station)} · ${m.dauer} Min.</span></span>
${zustand(m.zustand)}<span class="vw-spiel-pfeil" aria-hidden="true">${icon('pfeil')}</span></summary>
<div class="vw-spiel-felder">
${feld({ id: `${p}-titel`, label: 'Titel', wert: m.titel, attrs: 'maxlength="48" data-v="titel" data-pflicht="Titel fehlt."' })}
<div class="vw-feldreihe">${feld({ id: `${p}-format`, label: 'Spielart', hinweis: formatHinweise[m.format], optionen: FORMATE.map((f) => f.name), wert: m.format, attrs: `data-v="format" data-hinweise="${esc(JSON.stringify(formatHinweise))}"`, breite: 'mittel' })}
${feld({ id: `${p}-dauer`, label: 'Dauer in Minuten', hinweis: '5 bis 10 Minuten.', wert: String(m.dauer), attrs: 'inputmode="numeric" data-pflicht="Dauer fehlt." data-min="5" data-max="10" data-bereich="Ein Minispiel dauert 5 bis 10 Minuten." data-v="dauer"', breite: 'kurz' })}</div>
${feld({ id: `${p}-aufgabe`, label: 'Aufgabe', hinweis: 'Ein Satz, was die Gruppe tut. Ansprache „ihr“.', wert: m.aufgabe, zeilen: 2, zaehler: 160, ampel: 'spiel', attrs: 'data-v="aufgabe" data-pflicht="Aufgabe fehlt."' })}
${feld({ id: `${p}-einfach`, label: 'Aufgabe in einfacher Sprache', hinweis: 'Kurze Sätze, eine Aussage je Satz.', wert: m.einfach, zeilen: 2, zaehler: 120, ampel: 'einfach', attrs: 'data-v="einfach" data-pflicht="Fassung in einfacher Sprache fehlt."' })}
${m.loesung ? feld({ id: `${p}-loesung`, label: 'Lösung', hinweis: 'Mit Einheit, wie sie in der Auflösung erscheint.', wert: m.loesung, attrs: 'maxlength="24" autocomplete="off" data-v="loesung" data-pflicht="Lösung fehlt."', breite: 'kurz' }) : ''}
${feld({ id: `${p}-aufloesung`, label: 'Auflösung', hinweis: 'Höchstens zwei Sätze Wissen, belegt.', wert: m.aufloesung, zeilen: 3, zaehler: 220, ampel: 'spiel', attrs: 'data-v="aufloesung" data-pflicht="Auflösung fehlt."' })}
${m.zweite ? zweiteFrage(m, p) : ''}
<div class="vw-feldreihe">${feld({ id: `${p}-item`, label: 'Fundstück für die Collage', hinweis: 'Jedes Minispiel bringt sicher ein Item.', optionen: itemOptionen(m.item), wert: m.item || '', attrs: 'data-v="item" data-pflicht="Item wählen: jedes Minispiel bringt ein Fundstück."', breite: 'mittel' })}
<div class="vw-feld vw-vorlesen"><p class="vw-label">Vorlese-Ton</p><p class="vw-hinweis">Probe mit der Stimme dieses Geräts.</p>${knopf('Vorlese-Probe', 'laut', `data-vorlesen="${p}-aufgabe"`)}</div></div>
</div></details>`;
}

/** Aufklappbarer Teil der Stationskarte; Prüfung und Sprungziele öffnen den Teil, in dem das Feld liegt (verwaltung.js, verwaltung-ort.js) */
const teil = (id, sym, titel, satz, inhalt, offen) => `<details class="vw-teil" id="teil-${id}"${offen ? ' open' : ''}><summary><span class="vw-teil-zeichen">${icon(sym)}</span><span class="vw-spiel-name"><b>${esc(titel)}</b><span class="vw-leise">${esc(satz)}</span></span><span class="vw-spiel-pfeil" aria-hidden="true">${icon('pfeil')}</span></summary>
<div class="vw-spiel-felder">${inhalt}</div></details>`;

function editorSeite(o, qr) {
  const sp = spieleVon(o.id);
  const v = `<div class="vw-geraet" aria-label="Vorschau am Gerät">
<div class="vw-geraet-schirm" data-thema-vorschau>
<div data-vorschau-panel="ort"><img src="${o.bild}-klein.webp" width="640" height="400" alt="" data-vorschau-bild>
<div class="vw-vt"><p class="vw-vt-marke">${esc(o.rolle)}</p><p class="vw-vt-titel" data-vorschau-text="ort-name">${esc(o.name)}</p>
<p class="vw-vt-satz" data-vorschau-text="ort-satz" data-vorschau-einfach="ort-einfach">${esc(o.satz)}</p>
<p class="vw-vt-info">${icon('uhr')}<span data-vorschau-text="ort-zeit">${o.zeit}</span> Min. · ${sp.filter((m) => m.zustand === 'live').length} Minispiele</p>
<span class="vw-vt-knopf" aria-hidden="true">Zur Station</span></div></div>
<div data-vorschau-panel="spiel" hidden><div class="vw-vt vw-vt--spiel"><p class="vw-vt-marke" data-vorschau-spiel="format"></p><p class="vw-vt-titel" data-vorschau-spiel="titel"></p>
<p class="vw-vt-satz" data-vorschau-spiel="aufgabe"></p><div class="vw-vt-item"><img width="96" height="96" alt="" data-vorschau-spiel="item-bild" hidden><p class="vw-leise" data-vorschau-spiel="item"></p></div>
<p class="vw-vt-loesung"><span class="vw-leise">Auflösung</span><b data-vorschau-spiel="loesung" hidden></b><span data-vorschau-spiel="aufloesung"></span></p>
<span class="vw-vt-knopf" aria-hidden="true">Minispiel starten</span></div></div>
</div></div>
<div class="vw-vorschau-wahl" role="radiogroup" aria-label="Fassung in der Vorschau">
<button type="button" class="vw-chip" role="radio" aria-checked="true" data-fassung="standard">Standard</button><button type="button" class="vw-chip" role="radio" aria-checked="false" data-fassung="einfach">Einfache Sprache</button></div>
<p class="vw-leise vw-vorschau-satz">Zeigt live, was die Gruppe sieht. Feld antippen: Vorschau springt mit.</p>`;

  const felder = `<form id="ort-editor" class="vw-formular vw-editor-felder" novalidate data-pruefen data-aktion="veroeffentlichen" data-ort="${o.id}" data-ort-name="${esc(o.name)}"
 data-erfolg="Freigegeben und veröffentlicht: ${esc(o.name)}. Karte, Sammlung und Finale zeigen die neue Fassung in diesem Browser.">
${fehlerliste('editor-fehler')}
<fieldset class="vw-karte vw-gruppe-felder" data-vorschau-gruppe="ort"><legend class="vw-h3">${icon('ort')}Stationskarte</legend>
<div class="vw-teile">${teil('text', 'stift', 'Name und Satz', 'Was auf der Karte steht, auch in einfacher Sprache', `${feld({ id: 'ort-name', label: 'Name des Orts', wert: o.name, attrs: 'maxlength="60" data-vorschau="ort-name" data-pflicht="Name des Orts fehlt."' })}
${feld({ id: 'ort-satz', label: 'Satz auf der Karte', hinweis: 'Ein bis zwei Sätze, Ansprache „ihr“ oder neutral.', wert: o.satz, zeilen: 3, zaehler: 180, ampel: 'spiel', attrs: 'data-vorschau="ort-satz" data-pflicht="Satz auf der Karte fehlt."' })}
${feld({ id: 'ort-einfach', label: 'Satz in einfacher Sprache', hinweis: 'Gleicher Inhalt, kurze Sätze.', wert: o.einfach, zeilen: 2, zaehler: 140, ampel: 'einfach', attrs: 'data-vorschau="ort-einfach" data-pflicht="Fassung in einfacher Sprache fehlt."' })}`, true)}
${teil('antwort', 'info', 'Antwort auf die Leitfrage', 'Antwort und Begründung für Sammlung und Finale', `${feld({ id: 'ort-antwort', label: `Antwort auf „${LEITFRAGE}“`, hinweis: 'Höchstens fünf Wörter. Steht in der Sammlung und im Finale.', wert: BB_ORTE[o.id].antwort, attrs: 'maxlength="40" data-max-woerter="5" data-pflicht="Antwort auf die Leitfrage fehlt."' })}
${feld({ id: 'ort-warum', label: 'Begründung der Antwort', hinweis: 'Ein bis zwei Sätze, die zu allen Fundstücken des Orts passen.', wert: BB_ORTE[o.id].warum.normal, zeilen: 5, zaehler: 180, ampel: 'spiel', attrs: 'data-pflicht="Begründung fehlt."' })}
${feld({ id: 'ort-warum-einfach', label: 'Begründung in einfacher Sprache', hinweis: 'Dieselbe Begründung, eine Aussage je Satz.', wert: BB_ORTE[o.id].warum.einfach, zeilen: 2, zaehler: 140, ampel: 'einfach', attrs: 'data-pflicht="Fassung in einfacher Sprache fehlt."' })}`)}
${teil('bild', 'bild', 'Bild', 'Bild des Orts mit Alternativtext', `<div class="vw-feld vw-bildfeld" data-feld><p class="vw-label" id="ort-bild-label">Bild</p><p class="vw-hinweis" id="ort-bild-hinweis">JPG, PNG oder WebP im Querformat, höchstens 8 MB.</p>
<p class="vw-fehlertext" id="ort-bild-fehler">${icon('warnung')}<span></span></p>
<div class="vw-bild-zeile">${ortBild(o, true, o.alt, 'vw-bild-jetzt')}
<label class="vw-ablage" data-ablage>${icon('hoch')}<span><b>Bild ersetzen</b><span class="vw-leise">Datei hierher ziehen oder auswählen</span></span>
<input type="file" id="ort-bild" accept="image/jpeg,image/png,image/webp" aria-describedby="ort-bild-hinweis ort-bild-fehler" data-bild-datei data-max-mb="8"></label></div>
<p class="vw-leise" data-bild-stand role="status" aria-live="polite"></p></div>
${feld({ id: 'ort-alt', label: 'Alternativtext zum Bild', hinweis: 'Was zu sehen ist, für Vorlesen und Bildschirmleser.', wert: o.alt, zeilen: 2, zaehler: 140, attrs: 'data-pflicht="Alternativtext fehlt. Er wird vorgelesen, wenn jemand das Bild nicht sieht."' })}`)}
${teil('lage', 'uhr', 'Zeit, Lage und Code', 'Zeitbedarf, Koordinaten, QR-Code der Station', `<div class="vw-feldreihe">${feld({ id: 'ort-zeit', label: 'Zeitbedarf in Minuten', wert: String(o.zeit), attrs: 'inputmode="numeric" data-vorschau="ort-zeit" data-pflicht="Zeitbedarf fehlt." data-min="5" data-max="120" data-bereich="Bitte eine Zahl von 5 bis 120."', breite: 'kurz' })}
${feld({ id: 'ort-lage', label: 'Lage', hinweis: 'Breite, Länge', wert: o.lage, attrs: 'inputmode="decimal" data-pflicht="Lage fehlt." data-muster="^\\s*5[0-1]\\.\\d+\\s*,\\s*1[2-5]\\.\\d+\\s*$" data-muster-fehler="Lage als Breite und Länge in Sachsen eingeben, zum Beispiel 51.1661, 13.4706."', breite: 'mittel' })}
<div class="vw-feld vw-codefeld"><p class="vw-label">Stationscode</p><div class="vw-code-zeile"><p class="vw-code">${o.code}</p>${qr[o.code]}</div></div></div>`)}</div>
</fieldset>
<fieldset class="vw-karte vw-gruppe-felder"><legend class="vw-h3">${icon('spiel')}${sp.length} Minispiele</legend>
<p class="vw-leise">Änderungen an Minispielen und am Bild zeigt hier nur die Vorschau.</p>
<div class="vw-spiele">${sp.map((m) => spielFeldsatz(m)).join('\n')}</div>
</fieldset>
</form>`;

  const inhalt = `${kopfzeile({
    pfad: [{ text: 'Orte und Minispiele', href: 'redaktion-orte.html' }], titel: o.name, cls: 'vw-kopf--eng',
    aktionen: `<button type="submit" form="ort-editor" class="haupt vw-haupt" data-hauptaktion>${icon('hoch')}<span data-haupt-text>Zur Prüfung geben</span></button>` + neben('Entwurf speichern', 'haken', 'data-entwurf-speichern') + neben('Zurück zum Entwurf', 'rueck', 'data-zurueck-entwurf hidden'),
  })}
<ol class="vw-ablauf" data-ablauf data-stand="live" aria-label="Stand dieser Fassung">${[['entwurf', 'Entwurf'], ['pruefung', 'In Prüfung'], ['live', 'Freigegeben']].map(([s, text], i) => `<li data-schritt="${s}"${s === 'live' ? ' aria-current="step"' : ''}><span aria-hidden="true">${i + 1}</span><b>${text} <small data-schritt-zeit></small></b></li>`).join('')}</ol>
<p class="vw-stand-satz" data-stand-satz><span data-stand-text>Diese Fassung ist live. Ändern Sie ein Feld, dann geht sie als neuer Entwurf zur Prüfung.</span> <button type="button" class="vw-textlink" data-freigabe-zurueck hidden>${icon('rueck')}<span>Freigabe zurücknehmen</span></button></p>
<details class="vw-karte vw-karte--liste vw-geaendert" data-geaendert hidden><summary><h2 class="vw-h3" data-geaendert-titel></h2><span class="vw-spiel-pfeil" aria-hidden="true">${icon('pfeil')}</span></summary>
<div class="vw-geaendert-inhalt"><ul data-geaendert-liste></ul>
<div class="vw-geaendert-fuss"><p class="vw-leise" data-geaendert-satz></p><button type="button" class="vw-knopf vw-knopf--klein" data-editor-zuruecksetzen>${icon('rueck')}<span>Ausgangsfassung laden</span></button></div></div></details>
<div class="vw-editor-umschalter" role="radiogroup" aria-label="Ansicht"><button type="button" class="vw-chip" role="radio" aria-checked="true" data-editor-ansicht="felder">${icon('stift')}Felder</button><button type="button" class="vw-chip" role="radio" aria-checked="false" data-editor-ansicht="vorschau">${icon('auge')}Vorschau</button></div>
<div class="vw-editor" data-editor>
${felder}
<section class="vw-editor-vorschau" aria-labelledby="vorschau-titel"><h2 id="vorschau-titel" class="vw-h3">Vorschau am Gerät</h2>${v}</section>
</div>
<script src="stil/verwaltung-ort.js" defer></script>
<script src="stil/verwaltung-pruefung.js" defer></script>`;
  return seite({ datei: editor(o), bereich: 'redaktion', aktiv: 'orte', titel: `${o.name} bearbeiten`, inhalt });
}

/** Zahlen in der Leiste aus denselben Daten wie Aufgabenliste und Zustände */
function leisteZaehlen() {
  const punkt = (id) => NAV.redaktion.punkte.find((p) => p.id === id);
  punkt('uebersicht').zahl[0] = aufgabenListe().zahl;
  punkt('orte').zahl[0] = zaehle(MINISPIELE, 'entwurf') + zaehle(MINISPIELE, 'pruefung');
}
leisteZaehlen();

export function redaktionInhaltBauen(qr) {
  return [uebersicht(), orteSeite(qr), ...ORTE.map((o) => editorSeite(o, qr))];
}
