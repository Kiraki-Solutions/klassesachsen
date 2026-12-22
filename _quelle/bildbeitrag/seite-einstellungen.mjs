// A21 Einstellungen: Vorlesen, Vorlesetempo, einfache Sprache, Kontrast, Schriftgröße, Spieltempo, Bewegung.
// Das Erscheinungsbild stellt die SBG zentral ein (Redaktion › Gestaltung), nicht das Kind; für die Jury in der Demo-Schublade.
import { VORLESE_PROBE } from './daten.mjs';
import { bb, esc, fassung, icon, stickerPfad, vorleseKnopf } from './hilfen.mjs';

/* art: Schalter von einstellungen-seite.js (data-einstellung) oder eigener Schalter in einstellungen.js (Geräusche) */
const schalter = (name, titel, text, an, art = `data-einstellung="${name}"`) => `<label class="bb-schalter"><input type="checkbox" role="switch" name="${name}" ${art}${an ? ' checked' : ''}>`
  + `<span class="bb-schalter-text"><b>${esc(titel)}</b><span>${typeof text === 'string' ? esc(text) : fassung(text)}</span></span><span class="bb-schalter-bahn" aria-hidden="true"><i></i></span></label>`;

const stufen = (name, titel, liste, wert, text = '') => `<fieldset class="bb-stufen" data-stufen="${name}"><legend>${esc(titel)}</legend>`
  + (text ? `<p class="bb-stufen-text" id="hilfe-${name}">${typeof text === 'string' ? esc(text) : fassung(text)}</p>` : '')
  + `<div class="bb-stufen-reihe">${liste.map(([v, n, extra = '']) => `<label class="bb-stufe"><input type="radio" name="${name}" value="${v}" data-einstellung="${name}"${v === wert ? ' checked' : ''}${text ? ` aria-describedby="hilfe-${name}"` : ''}>`
    + `<span>${extra}${esc(n)}</span></label>`).join('')}</div></fieldset>`;


export function einstellungenInhalt() {
  return `<div class="bb-einst-buehne">
<section class="tafel bb-einst" aria-labelledby="titel">
<div class="bb-einst-kopf"><div><p class="kicker">Eure Einstellungen</p><h1 id="titel">So spielt es sich für euch</h1>
<p class="satz">${fassung({ normal: 'Stellt alles so ein, wie es euch gefällt. Es gilt sofort.', einfach: 'Stellt alles für euch ein. Es gilt sofort.' })}</p></div>
<a class="haupt" href="karte.html" data-hauptaktion>${icon('karte')}Weiterspielen</a></div>
<div class="bb-einst-raster">
<form class="bb-einst-form" data-einstellungen-form>
<fieldset class="bb-gruppe" data-gruppen-wahl><legend><svg class="i bb-i" aria-hidden="true" focusable="false"><use href="#i-kind"/></svg>Wer spielt?</legend>
<fieldset class="bb-stufen"><legend class="sr">Wer spielt?</legend><p class="bb-stufen-text" id="hilfe-gruppe">${fassung({ normal: 'Ihr könnt jederzeit wechseln. Eure gesammelten Fundstücke bleiben auf diesem Gerät.', einfach: 'Ihr könnt wechseln. Eure Fundstücke bleiben hier.' })}</p>
<div class="bb-stufen-reihe"><label class="bb-stufe"><input type="radio" name="gruppenart" value="schulklasse" data-gruppen-art checked aria-describedby="hilfe-gruppe"><span>${icon('kind')}Schulklasse</span></label><label class="bb-stufe"><input type="radio" name="gruppenart" value="familie" data-gruppen-art aria-describedby="hilfe-gruppe"><span>${icon('haus')}Familie</span></label></div></fieldset>
<p class="bb-stufen-text" data-gruppen-code-hinweis hidden><a href="index.html?schritt=los">Euren Code von der Lehrkraft gebt ihr am Start ein.</a></p>
</fieldset>
<fieldset class="bb-gruppe"><legend>${bb('ton')}Hören</legend>
${schalter('vorlesen', 'Vorlesen', { normal: 'Jeder Text hat einen Knopf zum Vorlesen. Ihr hört den Text, und das gelesene Wort leuchtet.', einfach: 'Jeder Text hat einen Knopf zum Vorlesen. Ihr hört den Text.' }, true)}
${schalter('allesvorlesen', 'Alles vorlesen', { normal: 'Jede Seite liest ihren Text gleich vor. Sonst leuchtet der Knopf.', einfach: 'Jede Seite liest gleich vor. Sonst leuchtet der Knopf.' }, false)}
${stufen('vorlesetempo', 'Vorlesetempo', [['langsam', 'Langsam'], ['normal', 'Normal'], ['schnell', 'Schnell']], 'normal')}
</fieldset>
<fieldset class="bb-gruppe"><legend>${bb('buch')}Lesen</legend>
${schalter('sprache', 'Einfache Sprache', { normal: 'Alle Texte werden kürzer und leichter.', einfach: 'Alle Texte sind kurz.' }, false)}
${stufen('schrift', 'Schriftgröße', [['normal', 'Normal', '<b class="bb-aa bb-aa--1" aria-hidden="true">A</b>'], ['gross', 'Groß', '<b class="bb-aa bb-aa--2" aria-hidden="true">A</b>'], ['sehr-gross', 'Sehr groß', '<b class="bb-aa bb-aa--3" aria-hidden="true">A</b>']], 'normal')}
</fieldset>
<fieldset class="bb-gruppe"><legend>${bb('auge')}Sehen</legend>
${schalter('kontrast', 'Starker Kontrast', { normal: 'Schwarze Schrift auf Weiß. Die Bilder werden dunkel.', einfach: 'Schwarz auf Weiß. Bilder sind dunkel.' }, false)}
</fieldset>
<fieldset class="bb-gruppe"><legend>${bb('tempo')}Tempo und Geräusche</legend>
${stufen('tempo', 'Spieltempo', [['ruhig', 'Ruhig'], ['normal', 'Normal'], ['flott', 'Flott']], 'normal', { normal: 'Ihr habt immer genug Zeit. Das Tempo ändert nur, wie schnell sich Dinge bewegen.', einfach: 'Ihr habt immer Zeit. Das Tempo ist nur für Bewegung.' })}
${schalter('bewegung', 'Weniger Bewegung', { normal: 'Nichts springt und nichts gleitet.', einfach: 'Nichts springt.' }, false)}
${schalter('geraeusche', 'Geräusche', { normal: 'Beim Tippen und Spielen hört ihr kleine Geräusche.', einfach: 'Beim Spielen hört ihr kleine Geräusche.' }, true, 'data-geraeusche-schalter')}
</fieldset>
</form>
<aside class="bb-vorschau" aria-labelledby="vorschau-titel">
<h2 id="vorschau-titel">${bb('auge')}So sieht es aus</h2>
<div class="bb-vorschau-karte">
<div class="bb-vorschau-bild"><img src="${stickerPfad('geteilte-karte')}" width="768" height="768" alt="" loading="lazy" decoding="async"></div>
<p class="kicker">Albrechtsburg Meißen</p>
<h3>Hier begann Sachsen neu</h3>
<div class="bb-vorlese"><p class="bb-vorschau-text">${fassung(VORLESE_PROBE, 'probe')}</p>${vorleseKnopf('probe')}</div>
<a class="neben bb-vorschau-knopf" href="sammlung.html">${bb('lupe')}Sammlung ansehen</a>
</div>
<p class="bb-vorschau-info" data-vorschau-info>Vorlesen an · Normal · Schrift normal</p>
</aside>
</div>
<p class="bb-gespeichert" role="status" aria-live="polite" data-gespeichert>${icon('haken')}<span>Das Tablet merkt sich alles.</span></p>
</section>
</div>`;
}
