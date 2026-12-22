// L02 / A18: Freigabe am Gerät der Gruppe, Ausstellungsstück im Rahmen, Zustände, Herunterladen, Galeriewand.
import { FREIGABE_CODE_HINWEIS, GALERIE, TEXTE } from './daten.mjs';
import { FREIGABE_CODE } from '../verwaltung/daten.mjs';
import { antwortenAbschnitt, bb, esc, fassung, finaleSperre, icon, vorleseKnopf } from './hilfen.mjs';

const ZURUECK = ['Ein Feld passt nicht zur Frage', 'Bitte noch einmal abstimmen', 'Im Bild ist etwas Persönliches'];

const VORLAGE_NAME = { wappen: 'Wappen', burgfenster: 'Burgfenster', teller: 'Teller' };
function bildchen(g, i) {
  return `<div class="bb-wand-stueck" role="listitem"><figure><div class="bb-wand-rahmen"><img src="bildbeitrag/galerie/galerie-${i + 1}.webp" width="640" height="640" alt="Bild einer anderen Gruppe: ${VORLAGE_NAME[g.vorlage]}" decoding="sync"></div>`
    + `<figcaption>${VORLAGE_NAME[g.vorlage]} · ${esc(g.wann)}</figcaption></figure></div>`;
}
function wand() {
  const andere = GALERIE.map(bildchen);
  const unser = `<div class="bb-wand-stueck bb-wand-stueck--unser" role="listitem" data-wand-unser><figure><div class="bb-wand-rahmen"><img src="bildbeitrag/galerie/beitrag.webp" width="640" height="640" alt="Euer Bild" decoding="sync" data-wand-bild></div>`
    + `<figcaption><b>Hier hängt euer Bild</b></figcaption></figure></div>`;
  return [andere[0], andere[1], unser, andere[2], andere[3]].join('');
}

export function freigabeInhalt() {
  return `${finaleSperre('Bildbeitrag')}
<div class="bb-freigabe" data-freigabe data-finale-zeigen data-zustand="wartet">
<section class="bb-werk" aria-labelledby="werk-titel">
<figure class="bb-ausstellungsstueck">
<div class="bb-bilderrahmen"><div class="bb-passepartout"><img class="bb-werk-bild" src="bildbeitrag/galerie/beitrag.webp" width="1024" height="1024" alt="Euer Bild: ein Wappen mit sechs Feldern und einem Fundstück in der Mitte" data-werk-bild><canvas class="bb-canvas" width="1024" height="1024" aria-hidden="true" data-werk-canvas hidden></canvas></div></div>
<figcaption class="bb-werk-unter"><span class="bb-schild"><span class="bb-schild-art">Bild aus Fundstücken</span><strong id="werk-titel">Unser Bild von Sachsen</strong>
<span class="bb-schild-ort">Albrechtsburg Meißen · <span data-werk-datum>heute</span></span></span>
<span class="bb-minderheit-zeile" data-werk-mitte-zeile hidden>${bb('minderheit')}<span data-werk-mitte></span></span></figcaption>
</figure>
</section>
<section class="tafel bb-pruefung" aria-labelledby="titel">
<p class="kicker">Bild für die Ausstellung</p><h1 id="titel">Eure Lehrkraft gibt frei</h1>
<p class="bb-zustand" data-zustand-anzeige role="status"><span class="bb-zustand-punkt" aria-hidden="true"></span><span data-zustand-text>Wartet auf Freigabe der Lehrkraft</span></p>
<div class="bb-vorlese bb-fuer-gruppe" data-nur-zustand="wartet"><p class="satz">${fassung(TEXTE.freigabeGruppe, 'freigabe-gruppe')}</p>${vorleseKnopf('freigabe-gruppe', true)}</div>
<form class="bb-freigabe-form" data-freigabe-form data-nur-zustand="wartet" novalidate>
<p class="bb-ansehen" data-nur-collage>Für die Lehrkraft: Sehen Sie das Bild an. Passt es, geben Sie es mit Ihrem Code frei.</p>
<fieldset class="bb-pruefpunkte" data-nur-ki hidden><legend>Für die Lehrkraft: Bitte prüfen Sie drei Punkte im KI-Bild.</legend>
<label class="bb-haken"><input type="checkbox" name="pruef" value="name"><span class="bb-haken-kasten" aria-hidden="true">${icon('haken')}</span><span>Kein Name im Bild</span></label>
<label class="bb-haken"><input type="checkbox" name="pruef" value="gesicht"><span class="bb-haken-kasten" aria-hidden="true">${icon('haken')}</span><span>Kein Gesicht im Bild</span></label>
<label class="bb-haken"><input type="checkbox" name="pruef" value="text"><span class="bb-haken-kasten" aria-hidden="true">${icon('haken')}</span><span>Kein Text im Bild</span></label>
</fieldset>
<div class="bb-code"><label for="freigabe-code">Ihr Freigabe-Code</label>
<input id="freigabe-code" name="code" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" aria-describedby="code-hilfe code-fehler">
<p id="code-hilfe" class="bb-code-hilfe">${esc(FREIGABE_CODE_HINWEIS.replace('„Für Lehrkräfte“.', ''))}<a href="lehrkraft.html">Für Lehrkräfte</a>.</p>
<button type="button" class="bb-probecode" data-probecode="${FREIGABE_CODE}">Zum Ausprobieren: Code ${FREIGABE_CODE} einsetzen</button>
<p id="code-fehler" class="bb-fehler" data-code-fehler hidden></p></div>
<div class="bb-freigabe-knoepfe"><button type="submit" class="haupt" data-hauptaktion>${icon('haken')}Freigeben</button>
<button type="button" class="neben" data-zurueck-oeffnen aria-expanded="false" aria-controls="bb-zurueck">${icon('zurueck')}Zurückgeben mit Hinweis</button></div>
<fieldset class="bb-zurueck" id="bb-zurueck" hidden><legend>Hinweis für die Gruppe</legend>
${ZURUECK.map((z, i) => `<label class="bb-zurueck-wahl"><input type="radio" name="hinweis" value="${esc(z)}"${i === 0 ? ' checked' : ''}><span>${esc(z)}</span></label>`).join('')}
<label class="bb-zurueck-text" for="bb-hinweis-eigen">Eigener Hinweis, freiwillig</label>
<textarea id="bb-hinweis-eigen" name="eigen" rows="2" maxlength="140"></textarea>
<button type="button" class="neben bb-zurueck-senden" data-zurueckgeben>${icon('zurueck')}Bild zurückgeben</button></fieldset>
</form>
<details class="bb-familie" data-nur-zustand="wartet"><summary>${icon('haus')}Ihr spielt als Familie?</summary>
<p data-familie-satz>Dann gebt ihr euer Bild selbst frei. Es hängt ohne Namen in der Ausstellung.</p>
<button type="button" class="neben" data-selbst>${icon('haken')}Selbst freigeben</button></details>
<div class="bb-ergebnis" data-nur-zustand="freigegeben" hidden>
<p class="bb-ergebnis-satz bb-ergebnis-satz--frei">${icon('haken')}<span>${fassung({ normal: 'Geschafft! In der App kommt euer Bild jetzt in die Ausstellung, dort hängt es ohne Namen.',
    einfach: 'Geschafft! In der App kommt euer Bild jetzt in die Ausstellung.' })}</span></p>
<div class="bb-uebertragung" data-uebertragung data-wartet="nein">
<p class="bb-uebertragung-zeile">${icon('wlan')}<span data-uebertragung-text>An die Ausstellung übertragen.</span></p>
<ul class="bb-warte-liste" data-warte-liste hidden></ul>
<button type="button" class="neben bb-jetzt" data-jetzt-uebertragen hidden>${icon('wlan')}Jetzt übertragen</button>
</div>
<div class="bb-laden"><a class="haupt bb-laden-haupt" href="#galerie-titel" data-zur-ausstellung>${icon('pfeil')}In der Ausstellung ansehen</a>
<button type="button" class="neben" data-laden="png">${bb('laden')}Bild speichern</button></div>
<details class="bb-mehr"><summary>${bb('laden')}Weitere Dateien</summary>
<p class="bb-laden-info">Bild: PNG, 2048 × 2048 Pixel. Vorschau: WebP, 1024 Pixel. Angaben: Kennung, Zeitpunkt, Art und Fundstücke.</p>
<div class="bb-laden"><button type="button" class="neben" data-laden="webp">${bb('laden')}Vorschau speichern</button>
<button type="button" class="neben" data-laden="json">${bb('laden')}Angaben speichern</button></div></details></div>
<div class="bb-ergebnis" data-nur-zustand="zurueck" hidden>
<p class="bb-ergebnis-satz">Eure Lehrkraft schreibt euch:</p>
<p class="bb-hinweis-text" data-hinweis-text>Ein Feld passt nicht zur Frage.</p>
<a class="haupt" href="collage.html">${icon('zurueck')}Bild ändern</a></div>
<p class="bb-offline" data-nur-zustand="wartet">${icon('wlan')}<span>Ohne Netz speichert das Tablet die Freigabe. Sie geht raus, sobald es wieder Netz hat.</span></p>
</section>
</div>
<div data-finale-zeigen>${antwortenAbschnitt('werk')}</div>
<section class="bb-galerie" aria-labelledby="galerie-titel" data-galerie>
<div class="bb-galerie-kopf"><p class="kicker">Ausstellung</p><h2 id="galerie-titel" tabindex="-1">So hängt euer Bild in der Ausstellung</h2>
<p>Jede Gruppe bringt ein Bild mit. Zusammen zeigen sie, was Sachsen für euch ist.</p></div>
<div class="bb-wand" data-wand tabindex="0" role="region" aria-label="Bilderwand, seitlich verschiebbar"><div class="bb-wand-reihe" role="list">${wand()}</div></div>
<p class="bb-galerie-fuss">Bilder anderer Gruppen: Beispiele, ohne Namen.</p>
</section>
<p class="sr" role="status" aria-live="polite" data-meldung></p>`;
}
