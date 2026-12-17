// A17 Bildbeitrag: Editor 1:1 mit sechs Feldern, Minderheitenfeld, Abstimmung per Handzeichen, Schublade, Regler.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ANORDNUNGEN, BEISPIEL_BAUPLAN, BEISPIEL_GESAMMELT, FELDER, ITEMS, MINDERHEIT, ORTE, STIMMUNGEN, TEXTE, VORLAGEN } from './daten.mjs';
import { bb, bildVon, esc, fassung, finaleSperre, icon, item, stickerPfad, vorleseKnopf } from './hilfen.mjs';

const gesammelt = new Set(BEISPIEL_GESAMMELT.map(([id]) => id));
const plan = BEISPIEL_BAUPLAN;

/** Geometrie aus dem Zeichner selbst lesen, damit Bedienflächen und Bild nie auseinanderlaufen. */
function geometrie(appOrdner) {
  const fenster = {};
  runInNewContext(readFileSync(new URL('bildbeitrag/collage-zeichnen.js', appOrdner), 'utf8'), { window: fenster, Math, Object });
  return fenster.klasseSachsenCollage.lage(plan.vorlage, plan.anordnung);
}

/** Mitte: das Fundstück, das bei einer Abstimmung knapp verloren hat (meiste Hände; gleich viele: kleinster Abstand, dann Feldreihenfolge).
 *  Gleiche Regel wie minderheit() in app/bildbeitrag/collage-zeichnen.js. */
function mitteVon(p) {
  let best = null;
  for (const f of FELDER) {
    const e = p.felder[f.id];
    for (const g of (e && e.gegen) || []) {
      if (!(g.stimmen > 0)) continue;
      const abstand = e.stimmen - g.stimmen;
      if (!best || g.stimmen > best.stimmen || (g.stimmen === best.stimmen && abstand < best.abstand))
        best = { ...g, feld: f.id, sieger: e.id, siegerStimmen: e.stimmen, abstand };
    }
  }
  return best;
}
const haende = (n) => `${n} ${n === 1 ? 'Hand' : 'Hände'}`;
function mitteSatz(mi) {
  const f = FELDER.find((x) => x.id === mi.feld);
  return `In der Mitte: ${item(mi.id).name}, ${haende(mi.stimmen)}. Knapp verloren im Feld ${f.name} gegen ${item(mi.sieger).name} (${haende(mi.siegerStimmen)}).`;
}

const pct = (v) => `${(v * 100).toFixed(2)}%`;
function feldKnopf(f, l) {
  const e = plan.felder[f.id], it = e ? item(e.id) : null, d = l.mass * 1.18;
  return `<li><button type="button" class="bb-feld" data-feld="${f.id}" data-belegt="${it ? 'ja' : 'nein'}" style="--x:${pct(l.mx)};--y:${pct(l.my)};--d:${pct(d)}">`
    + `<span class="bb-feld-marke">${bb(f.id)}<span class="bb-feld-name">${esc(f.name)}</span></span>`
    + `<span class="sr bb-feld-sr">: ${it ? esc(it.name) : 'leer'}</span></button></li>`;
}

function kandidat(it, f) {
  const n = (plan.stimmen[f] || {})[it.id] || 0, seite = plan.seiten[it.id];
  const wende = it.wende ? `<fieldset class="bb-wende"><legend>${esc(it.frage)}</legend>${it.wende.map((w) =>
    `<label><input type="radio" name="wende-${it.id}" value="${w.id}" data-wende="${it.id}"${(seite || it.wende[0].id) === w.id ? ' checked' : ''}><span>${esc(w.name)}</span></label>`).join('')}</fieldset>` : '';
  return `<li class="bb-kandidat" data-item="${it.id}">
<button type="button" class="bb-kandidat-bild" data-aufnehmen="${it.id}" aria-pressed="false" aria-label="${esc(it.name)} aufnehmen und ins Bild ziehen"><img src="${stickerPfad(bildVon(it, seite))}" width="768" height="768" alt="" loading="lazy" decoding="async"></button>
<div class="bb-kandidat-text"><strong>${esc(it.name)}</strong><span>${esc(ORTE[it.ort].kurz)}</span>${wende}</div>
<div class="bb-hand" role="group" aria-label="Hände für ${esc(it.name)}">
<button type="button" class="bb-hand-knopf" data-hand="-1" data-hand-item="${it.id}" aria-label="Eine Hand weniger für ${esc(it.name)}">${bb('minus')}</button>
<span class="bb-hand-wert"><output class="bb-hand-zahl" data-hand-zahl="${it.id}" aria-live="polite">${n}</output> <span data-hand-einheit="${it.id}">${n === 1 ? 'Hand' : 'Hände'}</span></span>
<button type="button" class="bb-hand-knopf" data-hand="1" data-hand-item="${it.id}" aria-label="Eine Hand mehr für ${esc(it.name)}">${bb('plus')}</button>
</div></li>`;
}

function tafel(f) {
  const liste = ITEMS.filter((i) => i.feld === f.id && gesammelt.has(i.id)), e = plan.felder[f.id];
  const aktiv = f.id === plan.aktiv;
  return `<div class="bb-tafel" role="tabpanel" id="tafel-${f.id}" aria-labelledby="reiter-${f.id}" data-tafel="${f.id}"${aktiv ? '' : ' hidden'}>
<div class="bb-tafel-kopf"><h2>${bb(f.id)}<span>${esc(f.name)}</span></h2><p>${esc(f.frage)}</p></div>
<p class="bb-tafel-hilfe" data-tafel-hilfe>${liste.length > 1 ? 'Hebt die Hand für euer Fundstück. Tippt die Zahl der Hände ein. Die Mehrheit kommt ins Feld.' : 'Ihr habt ein Fundstück für dieses Feld. Setzt es ein.'}</p>
<ul class="bb-kandidaten" role="list" data-kandidaten="${f.id}">${liste.map((it) => kandidat(it, f.id)).join('')}</ul>
<div class="bb-tafel-fuss"><p class="bb-im-feld" data-im-feld="${f.id}">${e ? `Im Feld: <b>${esc(item(e.id).name)}</b>` : 'Das Feld ist noch leer.'}</p>
<button type="button" class="bb-einsetzen" data-einsetzen="${f.id}">${bb('hand')}<span data-einsetzen-text>${e ? 'Neu abstimmen' : liste.length > 1 ? 'Mehrheit einsetzen' : 'Fundstück einsetzen'}</span></button></div>
</div>`;
}

function gestalten() {
  const radios = (name, liste, wert, extra = () => '') => liste.map((o) => `<label class="bb-wahl"><input type="radio" name="${name}" value="${o.id}"${o.id === wert ? ' checked' : ''}>`
    + `${extra(o)}<span class="bb-wahl-name">${esc(o.name)}</span></label>`).join('');
  return `<div class="bb-tafel bb-gestalten" role="tabpanel" id="tafel-gestalten" aria-labelledby="reiter-gestalten" data-tafel="gestalten" hidden>
<div class="bb-tafel-kopf"><h2>${bb('gestalten')}<span>Gestalten</span></h2><p>Form, Anordnung, Größe und Farben.</p></div>
<fieldset class="bb-regler bb-vorlagen"><legend>Form</legend>${radios('vorlage', VORLAGEN, plan.vorlage, (o) => `<span class="bb-vorlage-bild bb-vorlage-bild--${o.id}" aria-hidden="true"></span>`)}</fieldset>
<fieldset class="bb-regler bb-segment"><legend>Anordnung</legend>${radios('anordnung', ANORDNUNGEN, plan.anordnung)}</fieldset>
<div class="bb-regler"><label for="bb-groesse">Größe der Fundstücke</label><div class="bb-schieber"><span aria-hidden="true">klein</span>
<input type="range" id="bb-groesse" name="groesse" min="80" max="120" step="5" value="${plan.groesse}" aria-valuetext="${plan.groesse} Prozent"><span aria-hidden="true">groß</span></div></div>
<fieldset class="bb-regler bb-stimmungen"><legend>Farbstimmung</legend>${radios('stimmung', STIMMUNGEN, plan.stimmung, (o) => `<span class="bb-farbe bb-farbe--${o.id}" aria-hidden="true"><i></i><i></i><i></i></span>`)}</fieldset>
</div>`;
}

export function collageInhalt(appOrdner) {
  const L = geometrie(appOrdner);
  const voll = FELDER.filter((f) => plan.felder[f.id]).length, offen = FELDER.filter((f) => !plan.felder[f.id]).map((f) => f.name);
  const m = L.minderheit, mitte = mitteVon(plan), mitem = item(mitte.id);
  return `${finaleSperre('Bildbeitrag')}
<section class="bb-werkstatt" data-finale-zeigen aria-labelledby="titel">
<div class="tafel bb-kopfblock"><p class="kicker">Bild für die Ausstellung</p><h1 id="titel">Euer Bild von Sachsen</h1>
<div class="bb-vorlese bb-kopf-satz"><p class="satz">${fassung(TEXTE.collageAnleitung, 'collage-anleitung')}</p>${vorleseKnopf('collage-anleitung', true)}</div>
<div class="bb-fortschritt" data-fortschritt><span class="bb-punkte" aria-hidden="true">${FELDER.map((f) => `<i data-punkt="${f.id}"${plan.felder[f.id] ? ' class="an"' : ''}></i>`).join('')}</span>
<span><b data-fortschritt-zahl>${voll}</b> von 6 Feldern</span></div>
<div class="bb-beispiel" data-beispiel><p>Ihr habt schon <b data-beispiel-zahl>${voll}</b> Felder.</p></div>
</div>
<section class="bb-buehne" aria-labelledby="bb-bild-titel">
<h2 class="sr" id="bb-bild-titel">Euer Bild</h2>
<div class="bb-rahmen" data-vorlage="${plan.vorlage}">
<p class="bb-ki-marke" data-ki-marke hidden>KI-erzeugt</p>
<div class="bb-leinwand" data-leinwand>
<canvas class="bb-canvas" width="1024" height="1024" aria-hidden="true"></canvas>
<ol class="bb-felder" role="list" aria-label="Sechs Bildfelder und die Mitte">${FELDER.map((f) => feldKnopf(f, L[f.id])).join('')}
<li><button type="button" class="bb-feld bb-feld--minderheit" data-feld="minderheit" data-belegt="ja" style="--x:${pct(m.mx)};--y:${pct(m.my)};--d:${pct(m.mass * 1.18)}">`
    + `<span class="bb-feld-marke">${bb('minderheit')}<span class="bb-feld-name">Mitte</span></span><span class="sr">: ${esc(mitem.name)}</span></button></li></ol>
</div>
</div>
<div class="bb-werkzeug" role="toolbar" aria-label="Werkzeuge">
<button type="button" class="bb-werkzeug-knopf" data-aktion="rueckgaengig">${bb('rueckgaengig')}<span>Rückgängig</span></button>
<button type="button" class="bb-werkzeug-knopf" data-aktion="wiederholen">${bb('wiederholen')}<span>Wiederholen</span></button>
<button type="button" class="bb-werkzeug-knopf bb-werkzeug-knopf--leeren" data-aktion="leeren">${bb('leeren')}<span>Leeren</span></button>
</div>
<p class="bb-minderheit-zeile" data-minderheit-zeile>${bb('minderheit')}<span><b>${esc(MINDERHEIT.satz)}</b> <span data-minderheit-name>${esc(mitteSatz(mitte))}</span></span></p>
</section>
<div class="bb-abgabe"><p class="bb-fertig-hinweis" data-fertig-hinweis hidden>Alle 6 Felder sind voll. Gebt euer Bild ab.</p>
<a class="haupt bb-abgeben" href="freigabe.html" data-hauptaktion data-fertig aria-disabled="true" aria-describedby="fertig-fehlt"><span class="bb-abgeben-zeile">${icon('schloss')}Bild abgeben ${icon('pfeil')}</span><small class="bb-abgeben-fehlt" id="fertig-fehlt" data-fertig-fehlt>Erst noch füllen: ${offen.length > 1 ? offen.slice(0, -1).join(', ') + ' und ' + offen.at(-1) : offen.join('')}</small></a>
<p class="bb-ki-zeile" data-ki-zeile hidden><span>KI-Bild aus euren Fundstücken. Vorschau ohne Aufruf des KI-Dienstes.</span><button type="button" class="bb-ki-link" data-ki-zurueck>Zurück zur Collage</button></p>
<details class="bb-demo" id="bb-demo" data-demo>
<summary>${icon('schloss')}<span>Demo</span><span class="bb-demo-marke">nur Demo</span></summary>
<div class="bb-demo-inhalt"><h2>So sähe es mit Option 1 aus</h2>
<p>Bucht die SBG die Option KI-Bild, malt eine KI aus den sechs Fundstücken ein neues Bild. Es ersetzt dann die Collage, beides gibt es nie nebeneinander.</p>
<button type="button" class="neben" data-ki-oeffnen aria-haspopup="dialog">${bb('gestalten')}<span>Option 1 ansehen</span></button></div>
</details></div>
<section class="tafel bb-schublade" aria-label="Felder und Gestalten" data-schublade>
<div class="bb-reiter" role="tablist" aria-label="Felder und Gestalten">${FELDER.map((f) => `<button type="button" role="tab" class="bb-reiter-knopf" id="reiter-${f.id}" aria-controls="tafel-${f.id}" aria-selected="${f.id === plan.aktiv}" data-reiter="${f.id}" data-belegt="${plan.felder[f.id] ? 'ja' : 'nein'}"${f.id === plan.aktiv ? '' : ' tabindex="-1"'}>${bb(f.id)}<span>${esc(f.name)}</span><i class="bb-reiter-haken" aria-hidden="true">${icon('haken')}</i></button>`).join('')}
<button type="button" role="tab" class="bb-reiter-knopf bb-reiter-knopf--gestalten" id="reiter-gestalten" aria-controls="tafel-gestalten" aria-selected="false" data-reiter="gestalten" tabindex="-1">${bb('gestalten')}<span>Gestalten</span></button></div>
${FELDER.map(tafel).join('\n')}
${gestalten()}
</section>
</section>
<div class="bb-geist" data-geist aria-hidden="true" hidden><img src="${stickerPfad('basaltsaeule')}" width="768" height="768" alt=""></div>
<dialog class="bb-dialog bb-frage" id="bb-leeren-dialog" aria-labelledby="bb-leeren-titel">
<div class="bb-dialog-innen"><h2 id="bb-leeren-titel">Bild leeren?</h2>
<p>Alle Felder werden leer. Eure Sammlung bleibt. Mit „Rückgängig“ holt ihr das Bild zurück.</p>
<div class="bb-dialog-knoepfe"><button type="button" class="neben" data-dialog-zu>Abbrechen</button><button type="button" class="neben bb-gefahr" data-leeren-ja>${bb('leeren')}Bild leeren</button></div></div>
</dialog>
<dialog class="bb-dialog bb-frage bb-ki" id="bb-ki-dialog" aria-labelledby="bb-ki-titel">
<form class="bb-dialog-innen" method="dialog" data-ki-form><h2 id="bb-ki-titel">KI-Bild aus euren Fundstücken</h2>
<p class="bb-ki-hinweis"><b>Bevor ihr startet:</b> Eine KI malt aus euren sechs Fundstücken ein neues Bild. Ihr wählt nur Bausteine, ihr schreibt keinen Text.
Der KI-Dienst arbeitet in der EU und lernt nicht mit euren Angaben. Das Bild bekommt den Vermerk „KI-erzeugt“. Antwortet der Dienst nicht, bleibt eure Collage.</p>
<fieldset class="bb-regler bb-segment"><legend>Malweise</legend>${[['gemalt', 'Gemalt'], ['holzschnitt', 'Holzschnitt'], ['comic', 'Comic']].map(([w, n], i) => `<label class="bb-wahl"><input type="radio" name="ki-stil" value="${w}"${i ? '' : ' checked'}><span class="bb-wahl-name">${n}</span></label>`).join('')}</fieldset>
<fieldset class="bb-regler bb-segment"><legend>Licht</legend>${[['tag', 'Tag'], ['abend', 'Abend'], ['nacht', 'Nacht']].map(([w, n], i) => `<label class="bb-wahl"><input type="radio" name="ki-licht" value="${w}"${i ? '' : ' checked'}><span class="bb-wahl-name">${n}</span></label>`).join('')}</fieldset>
<label class="bb-ki-schalter"><input type="checkbox" data-ki-ausfall> <span>Vorführung: KI-Dienst nicht erreichbar</span></label>
<p class="bb-ki-ausfall" data-ki-ausfall-text role="alert" hidden><b>Der KI-Dienst antwortet nicht.</b> Kein Problem: Ihr arbeitet mit eurer Collage weiter und könnt sie abgeben.</p>
<div class="bb-dialog-knoepfe"><button type="button" class="neben" data-dialog-zu>Abbrechen</button><button type="button" class="haupt" data-ki-erzeugen>${bb('gestalten')}KI-Bild erzeugen</button></div></form>
</dialog>
<p class="sr" role="status" aria-live="polite" data-meldung></p>`;
}

/** Zeile für die Demo-Schublade der Collage: Beispielstand erklären, leer starten (nur Jury). */
export function collageDemoZeile() {
  const voll = FELDER.filter((f) => plan.felder[f.id]).length;
  return `<div class="demo-zeile bb-demo-beispiel" data-beispiel-demo><p><b>Bild:</b> Beispiel, ${voll} Felder sind schon belegt. Ändert es oder fangt leer an.</p>`
    + `<button type="button" class="neben" data-beispiel-leer>${bb('leeren')}<span>Leeres Bild starten</span></button></div><!-- bb-demo-beispiel -->`;
}
