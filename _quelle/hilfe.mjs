// klasseSachsen · Nachlauf A23 nach _quelle/bauen.mjs (idempotent): Inhalt (main) von Hilfe, Einsatz von KI, Datenschutz und
// Erklärung zur Barrierefreiheit. Jeder Absatz mit Vorlese-Knopf (spielwelt/vorlesen.js, Ton aus app/ton, sonst Gerätestimme), Hilfe in
// zwei Fassungen
// (einfache Sprache), Meldeformular ohne Versand (stil/hilfe.js speichert auf dem Gerät), Kontakt ohne erfundene Telefonnummer.
// Inhalte zum Datenschutz: Zugang und Betrieb (Klassencode, Teamname, Spielstand, freigegebene Bildbeiträge; 12 Wochen nach der letzten
// Quest gelöscht).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { START } from './spielwelt/daten.mjs';

const APP = fileURLToPath(new URL('../app/', import.meta.url));
const MAIL = 'support@kirakisolutions.com';
const SYMBOLE = {
  laut: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  stopp: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  senden: '<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
  post: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  teilen: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
  punkte: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
  plus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
  handy: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  telefon: '<path d="M6.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
};

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (n) => `<svg class="i" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
const sprite = () => `<svg class="sr" id="hilfe-sprite" aria-hidden="true" focusable="false">${Object.entries(SYMBOLE)
  .map(([n, p]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${p}</symbol>`).join('')}</svg>`;

/** Absatz mit Vorlese-Knopf; fassung: normal | einfach | undefined (gilt für beide). Der Text bleibt ohne Links, weil das
 *  Vorlesen ihn in Wörter legt. */
function zeile(id, titel, text, fassung) {
  return `<div class="hilfe-zeile"${fassung ? ` data-fassung="${fassung}"` : ''}><p id="${id}">${esc(text)}</p>`
    + `<button type="button" class="rund sw-vorlesen" data-vorlesen="${id}" aria-label="${esc(titel)} vorlesen">${icon('laut')}</button></div>`;
}
function frage(id, titel, normal, einfach) {
  return `<section class="hilfe-frage" aria-labelledby="${id}-t"><h2 id="${id}-t">${esc(titel)}</h2>
${einfach ? zeile(`${id}-n`, titel, normal, 'normal') + '\n' + zeile(`${id}-e`, titel, einfach, 'einfach') : zeile(id, titel, normal)}
</section>`;
}
// Kopf mit Hasel, der Begleitfigur des Spiels: dieselbe Figur wie auf Start und Karte, damit die Hilfe zur Spielwelt gehört
const kopfTafel = (kicker, titel, satz) => `<div class="hilfe-kopf"><div class="hilfe-kopf-text"><p class="kicker">${esc(kicker)}</p>
<h1 id="titel">${esc(titel)}</h1>
${satz ? `<p class="satz">${esc(satz)}</p>` : ''}</div>
<img class="hilfe-figur" src="bild/3d/ruprecht.webp" width="900" height="1125" alt="Hasel, das Eichhörnchen, hilft euch weiter" decoding="async"></div>`;
const verweise = (liste) => `<nav class="verweise" aria-label="Weitere Hilfe">${liste.map(([t, h]) => `<a class="neben" href="${h}">${esc(t)}</a>`).join('\n')}</nav>`;

const FRAGEN = [
  ['h-spielen', 'Wie spielen wir?',
    'Wählt auf der Karte einen Ort. Geht hin, tippt „Wir sind da“ und scannt das Schild am Eingang oder tippt seinen Code ein. Dann startet das Minispiel. Jedes Spiel bringt euch ein Fundstück.',
    'Wählt einen Ort auf der Karte. Tippt auf „Wir sind da“. Scannt das Schild am Eingang. Dann beginnt das Spiel.'],
  // Rückmeldung aus dem Familientest 21.12.2026: unklar, wie die Fragen zustande kommen
  ['h-fragen', 'Woher kommen die Fragen?',
    'Jede Frage gehört zu einem echten Ort oder Gegenstand in Sachsen. Das Wissen dazu stammt zum Beispiel vom Schlösserland Sachsen. Bei den meisten Rätseln steht die Quelle unten.',
    'Jede Frage gehört zu einem echten Ort in Sachsen. Das Wissen kommt zum Beispiel vom Schlösserland Sachsen. Bei den meisten Rätseln steht unten, woher es kommt.'],
  ['h-vorlesen', 'Wie geht das Vorlesen?',
    'Tippt auf den Lautsprecher neben einem Text. Dann wird er vorgelesen. In den Einstellungen wählt ihr langsam, normal oder schnell. Dort schaltet ihr das Vorlesen auch aus.',
    'Tippt auf den Lautsprecher. Dann hört ihr den Text. Langsam oder schnell stellt ihr in den Einstellungen ein.'],
  ['h-netz', 'Was passiert ohne Netz?',
    'Steht oben „Bereit ohne Netz“, geht das Spiel auch ohne Internet weiter. Alles wird auf dem Gerät gespeichert. Euer Bild geht an die Ausstellung, sobald wieder Netz da ist.',
    'Kein Internet? Spielt einfach weiter. Alles bleibt auf dem Gerät gespeichert.'],
  ['h-einstellen', 'Wie wird es leichter?',
    'Oben rechts schaltet ihr die einfache Sprache ein. Schriftgröße, starken Kontrast, Spieltempo, Geräusche und weniger Bewegung stellt ihr in den Einstellungen ein.',
    'Oben rechts gibt es einfache Sprache. Alles andere stellt ihr in den Einstellungen ein.'],
  // Löschfrist wie im Grobkonzept 2-1 (Durchlauf 17.12.2026b, D4)
  ['h-loeschen', 'Wann werden unsere Daten gelöscht?',
    'Gruppendaten löschen wir 12 Wochen nach der letzten Quest der Gruppe, spätestens zum Schuljahresende, auf Wunsch sofort. Mehr dazu steht im Datenschutz.',
    '12 Wochen nach eurer letzten Quest löschen wir die Daten eurer Gruppe. Spätestens am Ende des Schuljahrs. Wenn ihr wollt, auch sofort.'],
];
const PROBLEME = ['Die Karte', 'Ein Minispiel', 'Das Vorlesen', 'Bild bauen', 'Etwas anderes'];

/* „So geht’s“ wie auf der Los-Tafel (dieselben Daten START.schritte) und Anleitung „Auf den Home-Bildschirm“ */
const schrittListe = (liste) => `<ol class="sw-schritte">${liste.map((x, i) => `<li><span class="sw-schritt-bild" aria-hidden="true">${icon(x.icon)}<b>${i + 1}</b></span>
<span class="sw-schritt-titel">${esc(x.titel)}</span><span class="sw-schritt-text">${esc(x.text)}</span></li>`).join('\n')}</ol>`;
const HOME = [
  ['ios', 'iPhone und iPad (Safari)', [
    { icon: 'teilen', titel: 'Teilen antippen', text: 'Unten oder oben im Browser: das Viereck mit Pfeil.' },
    { icon: 'plus', titel: '„Zum Home-Bildschirm“', text: 'In der Liste nach unten wischen und antippen.' },
    { icon: 'handy', titel: '„Hinzufügen“', text: 'Das Symbol von klasseSachsen liegt jetzt bei euren Apps.' }]],
  ['android', 'Android (Chrome)', [
    { icon: 'punkte', titel: 'Menü antippen', text: 'Oben rechts: die drei Punkte.' },
    { icon: 'plus', titel: '„Zum Startbildschirm hinzufügen“', text: 'Manchmal heißt es „App installieren“.' },
    { icon: 'handy', titel: '„Hinzufügen“ bestätigen', text: 'Ein Tipp auf das Symbol startet das Spiel.' }]],
];
const soGehts = () => `<section class="hilfe-so" id="so-gehts" aria-labelledby="so-t">
<h2 id="so-t">So geht’s</h2>
${schrittListe(START.schritte)}
</section>`;
const homeBildschirm = () => `<section class="hilfe-home" id="home" aria-labelledby="home-t" data-home>
<h2 id="home-t">Auf den Home-Bildschirm legen</h2>
<p class="hilfe-leise">Dann öffnet ihr klasseSachsen mit einem Tipp. Und euer Spielstand bleibt sicher auf dem Gerät, auch ohne Netz.</p>
<p class="hilfe-erfolg" data-home-fertig hidden>Erledigt: klasseSachsen liegt schon auf eurem Home-Bildschirm.</p>
<button type="button" class="haupt" data-home-installieren hidden>${icon('plus')}App installieren</button>
<div class="hilfe-home-geraete">
${HOME.map(([id, titel, liste]) => `<div class="hilfe-home-geraet" data-geraet="${id}"><h3>${icon('handy')}${esc(titel)}<span class="hilfe-home-euer" data-euer hidden>Euer Gerät</span></h3>
${schrittListe(liste)}</div>`).join('\n')}
</div>
</section>`;

function hilfeInhalt() {
  return `<section class="tafel hilfe" aria-labelledby="titel">
${kopfTafel('Fragen zum Spiel', 'Hilfe', 'Antworten zum Spielen, Vorlesen und ohne Netz. Und so erreicht ihr uns, wenn etwas nicht geht.')}
${soGehts()}
<div class="hilfe-fragen">
${FRAGEN.map((f) => frage(...f)).join('\n')}
</div>
${homeBildschirm()}
<section class="hilfe-melden" aria-labelledby="melden-t">
<h2 id="melden-t">Etwas geht nicht?</h2>
<p class="hilfe-leise">Sagt es eurer Lehrkraft. Und meldet es hier, dann können wir es beheben.</p>
<form class="hilfe-form" data-melde-form novalidate>
<fieldset class="hilfe-wahl" aria-describedby="melden-fehler" data-melde-wahl><legend>Was geht nicht?</legend>
${PROBLEME.map((p) => `<label><input type="radio" name="was" value="${esc(p)}"><span>${esc(p)}</span></label>`).join('\n')}
</fieldset>
<p class="hilfe-fehler" id="melden-fehler" data-melde-fehler hidden></p>
<label class="hilfe-label" for="melden-text">Was ist passiert? <span class="hilfe-leise">(freiwillig, ohne Namen)</span></label>
<textarea id="melden-text" name="text" rows="3" maxlength="300" aria-describedby="melden-hinweis"></textarea>
<p class="hilfe-leise" id="melden-hinweis">Zum Beispiel: Das Puzzle im Schlosshof lässt sich nicht legen.</p>
<button type="submit" class="haupt" data-hauptaktion>${icon('senden')}Meldung abschicken</button>
<p class="hilfe-erfolg" data-melde-erfolg role="status" hidden></p>
</form>
</section>
<section class="hilfe-kontakt" aria-labelledby="kontakt-t">
<h2 id="kontakt-t">So erreicht ihr uns</h2>
<ul class="hilfe-wege">
<li>${icon('post')}<span><b>E-Mail</b> <a href="mailto:${MAIL}" data-kontakt-mail-app>${MAIL}</a></span></li>
<li data-kontakt-tel-app hidden>${icon('telefon')}<span><b>Telefon</b> <a href="tel:" data-kontakt-tel-link></a>, täglich 10 bis 17 Uhr</span></li>
<li>${icon('senden')}<span><b>Meldung</b> <a href="#melden-t">Formular oben auf dieser Seite</a></span></li>
</ul>
</section>
${verweise([['Einsatz von KI', 'ki.html'], ['Datenschutz', 'datenschutz.html'], ['Erklärung zur Barrierefreiheit', 'barrierefreiheit.html']])}
</section>`;
}

/* Fotos, nach denen Stationsbilder gemalt sind (Lizenzpflicht CC BY / CC BY-SA: Urheber, Titel, Quelle, Lizenz, Hinweis auf Änderung).
   Alles als reiner Text: Die Kinder-App führt nicht nach außen. Wahrheit: Arbeitsordner (nicht im Repo) Belege/orte/QUELLEN.md;
   je Bild nur Fotos, die das Gebäude wirklich vorgaben. */
const FOTOS = [
  ['Burgbrunnen und Coselturm', 'BaiJo', 'Stolpen 4ter Burghof.jpg', 'CC BY 4.0'],
  ['Burgbrunnen und Coselturm', 'Rigorius', 'Burg-Stolpen 4-Burghof 20240829 151156.jpg', 'CC BY-SA 4.0'],
  ['Bischofsburg', 'Johannes Baier', 'Stolpen Burg.jpg', 'CC BY 4.0'],
  ['Burgberg an der Elbe', 'Rolf Kranz', 'Meißen, Albrechtsburg corrected.jpg', 'CC BY-SA 4.0'],
  ['Kamelienhaus und Wasserpalais', 'Mbdortmund', 'Schloss Pillnitz von der Elbe.jpg', 'CC BY 2.5'],
  ['Wasserpalais und Schlosspark', 'Kolossos', 'Pillnitz-Wasseransicht.jpg', 'CC BY-SA 3.0'],
];
// Ein Titel aus Datum und Uhrzeit der Kamera steht nicht noch einmal im Satz, nur im vollen Dateinamen der Quelle
const lizenzAdresse = (name) => `creativecommons.org/licenses/${name.replace('CC ', '').toLowerCase().replace(' ', '/')}`;
/* Umbruch langer Adressen nur an Trennstellen, nicht mitten im Wort */
const adresse = (text) => esc(text).replace(/([/:_])/g, '$1<wbr>');
function fotoVorlagen() {
  return `<section class="hilfe-frage" aria-labelledby="k-fotos-t"><h2 id="k-fotos-t">Fotos als Vorlage</h2>
<p class="hilfe-leise">Diese Fotos stammen von Wikimedia Commons. Die App zeigt sie nicht, sie zeigt danach gemalte und veränderte Bilder. Die gemalten Bilder stehen unter der Lizenz CC BY-SA 4.0, ${adresse('creativecommons.org/licenses/by-sa/4.0')}.</p>
<ul class="hilfe-vorlagen">${FOTOS.map(([bild, urheber, titel, lizenz]) => `<li><b>${esc(bild)}</b>
<span>nach einem Foto von ${esc(urheber)}${/\d{8} \d{6}/.test(titel) ? '' : `, „${esc(titel.replace(/\.jpg$/, ''))}“`}</span>
<span class="hilfe-adresse">Quelle: ${adresse(`commons.wikimedia.org/wiki/File:${titel.replaceAll(' ', '_')}`)}</span>
<span class="hilfe-adresse">Lizenz: ${esc(lizenz)}, ${adresse(lizenzAdresse(lizenz))}</span></li>`).join('\n')}</ul>
</section>`;
}

function kiInhalt() {
  return `<section class="tafel hilfe" aria-labelledby="titel">
${kopfTafel('Hilfe', 'Einsatz von KI', 'Wo in klasseSachsen ein KI-Programm mitgeholfen hat und wo nicht.')}
<div class="hilfe-fragen">
${frage('k-bilder', 'Die Bilder von der Burg in Meißen', 'Die Bilder von der Burg beginnen mit echten Messdaten. Die Landesvermessung von Sachsen hat die Häuser und den Burgberg vermessen. Daraus gibt es ein 3D-Modell. Darum stimmen Lage und Form der Burg. Aus dem Modell hat ein Computer die Ansicht gerechnet. Danach hat ein KI-Programm die meisten Ansichten übermalt, damit sie wie gemalt aussehen. Landschaft und Himmel am Rand sind dazugemalt. Genutzt haben wir den Dienst fal.ai mit Programmen von OpenAI (GPT Image), Google (Nano Banana Pro) und Bria (Expand).')}
${frage('k-orte', 'Die Bilder an den Stationen', 'Kamelienhaus, Burgbrunnen und Grubenschacht hat das KI-Programm GPT Image gemalt. Bischofsburg, Coselturm, Burgberg an der Elbe, Wasserpalais, Schlosspark, Porzellanwerkstatt und Ratstisch hat das KI-Programm Nano Banana Pro gemalt. Die Programme haben dafür Fotos der echten Orte bekommen, beim Grubenschacht das 3D-Modell der Burg. Darum erkennt ihr Türme und Dächer wieder. Die Porzellanwerkstatt und der Ratstisch sind ausgedacht: So könnte es ausgesehen haben. Auch die Menschen in den Spielen, etwa Ernst und Albrecht, hat Nano Banana Pro gemalt. So könnten sie ausgesehen haben.',
  'Die Bilder an den Stationen haben KI-Programme gemalt. Sie heißen GPT Image und Nano Banana Pro. Die Programme haben Fotos der echten Orte bekommen. Zwei Bilder sind ausgedacht: die Porzellanwerkstatt und der Ratstisch. Auch die Menschen in den Spielen sind so gemalt.')}
${fotoVorlagen()}
${frage('k-ruprecht', 'Figuren, Karte und Fundstücke', 'Hasel, eure Eichhörnchen-Figur mit ihrer Ausrüstung, die Sachsen-Karte und eure Fundstücke hat das KI-Programm Nano Banana Pro gemalt. Auch die Bilder vom Klassenzimmer und vom Projekttag im Bereich für Lehrkräfte sind so entstanden. Das KI-Programm BiRefNet hat Figuren und Gegenstände ausgeschnitten. Alle Bilder sind einmal vorab entstanden. Daten von euch haben die Programme nie bekommen.')}
${frage('k-vermerk', 'Woran man KI-Bilder erkennt', 'In jeder Bilddatei, an der ein KI-Programm mitgearbeitet hat, steht ein unsichtbarer Vermerk. Ein Computer kann ihn lesen.')}
${frage('k-stimme', 'Wer liest vor?', 'Alle Texte liest eine KI-Stimme vor, auch das, was Hasel sagt. Die Stimme heißt Jessica und kommt vom KI-Programm ElevenLabs. Genutzt haben wir es über den Dienst fal.ai. Jeder Text wurde einmal vorab gesprochen. Die App spielt dann die fertigen Tondateien ab. Daten von euch hat das Programm nie bekommen.',
  'Eine KI-Stimme liest alle Texte vor. Das KI-Programm heißt ElevenLabs. Jeder Text wurde einmal vorab gesprochen. Daten von euch bekommt das Programm nie.')}
<p class="hilfe-leise">Gibt es zu einem Satz keine Tondatei, liest die Stimme eures Geräts vor.</p>
${frage('k-bild', 'Wo keine KI arbeitet', 'Euer Bild für die Ausstellung legt ihr selbst: Ihr setzt eure Fundstücke in die Felder. Die App setzt sie nach festen Regeln zusammen. Kein KI-Programm malt oder verändert euer Bild. Auch eure Antworten in den Minispielen prüft die App nach festen Regeln, ohne KI.')}
${frage('k-daten', 'Woher die Messdaten kommen', 'Die Messdaten kommen vom Staatsbetrieb Geobasisinformation und Vermessung Sachsen, kurz GeoSN: 3D-Gebäudemodell LoD2, Geländemodell DGM1 und Luftbild DOP20. Lizenz: Datenlizenz Deutschland – Namensnennung – Version 2.0. Für die Bilder haben wir die Daten verändert.')}
</div>
${verweise([['Zur Hilfe', 'hilfe.html'], ['Datenschutz', 'datenschutz.html']])}
</section>`;
}

function datenschutzInhalt() {
  return `<section class="tafel hilfe" aria-labelledby="titel">
${kopfTafel('Hilfe', 'Datenschutz', 'Was klasseSachsen speichert, wo es liegt und wann es gelöscht wird.')}
<div class="hilfe-fragen">
${frage('d-geraet', 'Was auf eurem Gerät bleibt', 'Euren Spielstand, eure Fundstücke und eure Einstellungen speichert euer Browser auf diesem Gerät. Löscht ihr die Daten des Browsers, sind sie weg.')}
${frage('d-gruppe', 'Was wir von eurer Gruppe speichern', 'Im Betrieb speichert die App nur den Klassencode, euren Teamnamen, euren Spielstand und euer freigegebenes Bild. Sie speichert keine Namen, keine Konten, keinen Standort und keine Gerätenummer. Im Betrieb liegen die Daten in einem Rechenzentrum in Deutschland, ersatzweise in Finnland. In dieser Vorschau bleibt all das nur im Browser eures Geräts.')}
${frage('d-bild', 'Euer Bild', 'Euer Bild entsteht aus Fundstücken. Es zeigt keine Namen, keine Gesichter und keinen Text. Eure Lehrkraft sieht es an und gibt es frei. Familien geben ihr Bild selbst frei. In der Ausstellung hängt es ohne Namen.')}
${frage('d-loeschen', 'Wann gelöscht wird', 'Klassencode, Teamname und Spielstand eurer Gruppe werden 12 Wochen nach eurer letzten Quest gelöscht, spätestens zum Ende des Schuljahrs. Eure Lehrkraft kann sie auch sofort löschen. Euer freigegebenes Bild bleibt ohne Namen im Archiv der Ausstellung.',
  '12 Wochen nach eurer letzten Quest werden die Daten eurer Gruppe gelöscht. Eure Lehrkraft kann sie auch sofort löschen. Euer freigegebenes Bild bleibt ohne Namen in der Ausstellung.')}
${frage('d-wer', 'Wer verantwortlich ist', 'Verantwortlich für eure Daten ist die Staatliche Schlösser, Burgen und Gärten Sachsen gGmbH. Sie gibt klasseSachsen heraus. Die Kiraki Solutions UG betreibt die App in ihrem Auftrag, nach Artikel 28 der Datenschutz-Grundverordnung. Eure Rechte, zum Beispiel auf Auskunft oder Löschen, habt ihr bei der Staatlichen Schlösser, Burgen und Gärten Sachsen gGmbH.',
  'Für eure Daten sind die Staatlichen Schlösser, Burgen und Gärten Sachsen verantwortlich. Die Firma Kiraki betreibt die App für sie. Wollt ihr wissen, was gespeichert ist, oder soll etwas gelöscht werden? Dann fragt dort.')}
${frage('d-zaehlen', 'Besuche zählen', 'Wir zählen, welche Seiten der App geöffnet werden. Das macht das Programm Matomo auf unserem eigenen Server, ohne Cookies und mit gekürzter IP-Adresse. Dabei kommen Adresse und Titel der Seite bei uns an, nicht euer Spielstand, eure Antworten oder euer Bild. Ein gesetztes „Do Not Track“ wird beachtet.',
  'Wir zählen, welche Seiten geöffnet werden. Euer Spielstand, eure Antworten und euer Bild sind nicht dabei.')}
</div>
<p class="hilfe-leise hilfe-verantwortlich">Nur in dieser Vorschau: Nach dem Zugangscode merkt sich ein Cookie 90 Tage lang, dass ihr ihn schon eingegeben habt. Unser Server zählt außerdem, wie oft die Vorschau geöffnet wird, ohne IP-Adresse.</p>
<p class="hilfe-leise">Diese Vorschau-Website betreibt die Kiraki Solutions UG (haftungsbeschränkt); für sie gilt die Datenschutzerklärung der Kiraki Solutions UG, zu lesen unter kirakisolutions.com/datenschutz.</p>
${verweise([['Zur Hilfe', 'hilfe.html'], ['Einsatz von KI', 'ki.html']])}
</section>`;
}

function barrierefreiheitInhalt() {
  return `<section class="tafel hilfe" aria-labelledby="titel">
${kopfTafel('Hilfe', 'Erklärung zur Barrierefreiheit', 'klasseSachsen soll für alle Kinder, Lehrkräfte und Familien gut nutzbar sein.')}
<div class="hilfe-fragen">
${frage('b-massstab', 'Woran wir uns halten', 'Maßstab sind die Richtlinien für barrierefreie Webinhalte WCAG 2.1 in der Stufe AA, so wie es die europäische Norm EN 301 549 verlangt.')}
${frage('b-da', 'Was es gibt', 'Die Texte der Spielansichten lassen sich vorlesen. Es gibt einfache Sprache, große Schrift, starken Kontrast, ein ruhiges Spieltempo und weniger Bewegung. Die Geräusche beim Tippen lassen sich ausschalten. Alles lässt sich auch mit der Tastatur bedienen.')}
${frage('b-stand', 'Stand der Prüfung', 'Diese Erklärung hat den Stand vom 21. Dezember 2026. An diesem Tag haben wir die App selbst geprüft, von Hand und mit einem Prüfprogramm. Von Hand haben wir 31 Seiten und alle 55 Bildschirme des Rundgangs nur mit der Tastatur bedient, auch alle sieben Spielarten. Das Prüfprogramm hat alle 41 Seiten der App in drei Breiten geprüft: 320, 390 und 1440 Pixel, im Browser Chromium.')}
${frage('b-ergebnis', 'Ergebnis', 'klasseSachsen erfüllt alle geprüften Anforderungen der WCAG 2.1 in der Stufe AA. Was wir gefunden haben, haben wir behoben: Der Rahmen um das gewählte Element ist jetzt auf allen Seiten zu sehen, auch in der dunklen Kopfleiste. Das Suchbild geht ganz mit der Tastatur. Vorleseprogramme hören bei Knöpfen jetzt auch das Wort, das man sieht. Bildbeiträge in den Ansichten für Lehrkräfte und Redaktion lassen sich mit der Tastatur blättern. Bei größeren Abständen zwischen Zeilen, Wörtern und Buchstaben bricht der Text jetzt um und läuft nicht mehr übereinander. Hasels Sprechblase auf der Startseite rückt dann unter den Titel und verdeckt nichts mehr.')}
${frage('b-offen', 'Womit wir geprüft haben', 'Geprüft haben wir in Chrome, Safari (WebKit) und Firefox und mit dem Vorleseprogramm NVDA. Am 21. Dezember 2026 haben wir außerdem die fünf wichtigsten Seiten mit dem Vorleseprogramm VoiceOver unter macOS in Safari geprüft, dazu Safari (WebKit) mit den Geräteprofilen von iPhone und iPad.')}
${frage('b-melden', 'Etwas ist schwer zu nutzen?', 'Meldet es über das Formular in der Hilfe. Möchtet ihr eine Antwort, schreibt eine E-Mail.')}
</div>
<p class="hilfe-leise hilfe-mail">E-Mail: <a href="mailto:${MAIL}">${MAIL}</a></p>
${verweise([['Zur Hilfe und zum Formular', 'hilfe.html#melden-t'], ['Datenschutz', 'datenschutz.html']])}
</section>`;
}

const SEITEN = { 'hilfe.html': hilfeInhalt, 'ki.html': kiInhalt, 'datenschutz.html': datenschutzInhalt, 'barrierefreiheit.html': barrierefreiheitInhalt };

function seiteBauen(datei, inhalt) {
  const pfad = join(APP, datei);
  let html = readFileSync(pfad, 'utf8');
  html = html.replace(/\n<link rel="stylesheet" href="stil\/(?:spielwelt|hilfe)\.css">/g, '')
    .replace(/\n<script src="(?:spielwelt\/vorlesen|stil\/hilfe|stil\/installieren)\.js" defer><\/script>/g, '')
    .replace(/<svg class="sr" id="hilfe-sprite"[\s\S]*?<\/svg>\n/, '');
  html = html.replace(/<link rel="stylesheet" href="stil\/rahmen\.css">/,
    '$&\n<link rel="stylesheet" href="stil/spielwelt.css">\n<link rel="stylesheet" href="stil/hilfe.css">');
  const skripte = ['spielwelt/vorlesen', ...(datei === 'hilfe.html' ? ['stil/hilfe', 'stil/installieren'] : [])].map((n) => `<script src="${n}.js" defer></script>`).join('\n');
  html = html.replace(/<\/head>/, `${skripte}\n</head>`);
  html = html.replace(/<div class="buehne">/, `${sprite()}\n$&`);
  const muster = /(<main id="inhalt"[^>]*>)[\s\S]*?(<\/main>)/;
  if (!muster.test(html)) throw new Error(`${datei}: <main> nicht gefunden`);
  const neu = html.replace(muster, `$1\n${inhalt()}\n$2`);
  writeFileSync(pfad, neu);
}

for (const [datei, inhalt] of Object.entries(SEITEN)) seiteBauen(datei, inhalt);
console.log('Hilfe gebaut:', Object.keys(SEITEN).join(', '));
