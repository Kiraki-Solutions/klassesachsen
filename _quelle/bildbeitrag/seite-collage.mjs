// A17 Bildbeitrag: Editor 1:1 mit sechs Feldern, Minderheitenfeld, Abstimmung per Handzeichen, Schublade, Regler.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ANORDNUNGEN, BEISPIEL_BAUPLAN, BEISPIEL_GESAMMELT, FELDER, ITEMS, ORTE, STIMMUNGEN, TEXTE, VORLAGEN } from './daten.mjs';
import { antwortenAbschnitt, bb, bildVon, esc, fassung, finaleSperre, icon, item, stickerPfad, vorleseKnopf } from './hilfen.mjs';

const gesammelt = new Set(BEISPIEL_GESAMMELT.map(([id]) => id));
const KINDER = 5; // Beispielgruppe: fünf Hände je Abstimmung (BEISPIEL_BAUPLAN)
const plan = BEISPIEL_BAUPLAN;

/** Geometrie aus dem Zeichner selbst lesen, damit Bedienflächen und Bild nie auseinanderlaufen. */
function geometrie(appOrdner) {
  const fenster = {};
  runInNewContext(readFileSync(new URL('bildbeitrag/collage-zeichnen.js', appOrdner), 'utf8'), { window: fenster, Math, Object });
  return fenster.klasseSachsenCollage.lage(plan.vorlage, plan.anordnung);
}

/** Mitte: das Fundstück auf Platz zwei (bei mehreren Abstimmungen das mit den meisten Händen; gleich viele: kleinster Abstand, dann Feldreihenfolge).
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
const haende = (n) => `${n} ${n === 1 ? 'Hand' : 'Hände'} dafür`;
const HERZ = { wappen: 'In der Mitte', burgfenster: 'In der Rosette', teller: 'In der Mitte' };
/** Ein Satz zur Mitte; gleicher Wortlaut wie mitteSatz() in app/bildbeitrag/antworten.js. */
function mitteSatz(mi) {
  const f = FELDER.find((x) => x.id === mi.feld), name = `„${item(mi.id).name}“`, herz = HERZ[plan.vorlage];
  return {
    normal: mi.stimmen === mi.siegerStimmen ? `${herz} liegt ${name} aus dem Feld ${f.name}: gleich viele Hände wie „${item(mi.sieger).name}“.`
      : `${herz} liegt Platz zwei: ${name} aus dem Feld ${f.name}.`,
    einfach: `${herz}: ${name}. Das war Platz zwei im Feld ${f.name}.`,
  };
}
/** Nächstes leeres Feld nach f (Knopf „Weiter zu …“, gleiche Regel wie naechstesOffen() in collage.js). */
function naechstesOffen(f) {
  const i = FELDER.findIndex((x) => x.id === f);
  for (let k = 1; k < FELDER.length; k += 1) { const x = FELDER[(i + k + FELDER.length) % FELDER.length]; if (!plan.felder[x.id]) return x; }
  return null;
}
// Hinweise der Collage in zwei Fassungen (normal / einfache Sprache); collage.js nimmt dieselben Sätze (T()).
const HILFE = {
  mehrere: { normal: 'Stimmt ab: Wer ist für welches Fundstück? Hand hoch!',
    einfach: 'Stimmt ab! Wer will welches Fundstück? Hand hoch!' },
  gezaehlt: { normal: 'Stimmt mit Handzeichen ab. Die meisten Hände gewinnen.', einfach: 'Stimmt mit der Hand ab. Die meisten Hände gewinnen.' },
  eins: { normal: 'Ihr habt ein Fundstück für dieses Feld. Setzt es ein.', einfach: 'Ihr habt ein Fundstück. Setzt es ein.' },
};

/* Schild belegter Felder steht unter dem Ring, am unteren Bildrand darüber (wie SCHILD_UNTEN in collage.js) */
const SCHILD_UNTEN = 0.94;
const pct = (v) => `${(v * 100).toFixed(2)}%`;
function feldKnopf(f, l) {
  const e = plan.felder[f.id], it = e ? item(e.id) : null, d = l.mass * 1.18;
  return `<li><button type="button" class="bb-feld" aria-describedby="bb-teil-hilfe" data-feld="${f.id}" data-belegt="${it ? 'ja' : 'nein'}"${l.my + d / 2 > SCHILD_UNTEN ? ' data-schild' : ''} style="--x:${pct(l.mx)};--y:${pct(l.my)};--d:${pct(d)}">`
    + `<span class="bb-feld-marke">${bb(f.id)}<span class="bb-feld-name">${esc(f.name)}</span></span>`
    + `<span class="sr bb-feld-sr">: ${it ? esc(it.name) : 'leer'}</span><span class="bb-feld-griff">${bb('schieben')}</span></button></li>`;
}

/** Ein Fundstück als Aufkleber ohne Kasten. Seite und Händezähler stehen in .bb-kandidat-mehr und erscheinen erst nach dem Antippen
 * (bb-kandidat--auf); gezählte Hände bleiben als Zahl unter dem Namen. Gleiche Struktur: kandidatHtml in collage.js. */
function kandidat(it, f) {
  const n = (plan.stimmen[f] || {})[it.id] || 0, seite = plan.seiten[it.id];
  const wende = it.wende ? `<fieldset class="bb-wende"><legend>${esc(it.frage)}</legend>${it.wende.map((w) =>
    `<label><input type="radio" name="wende-${it.id}" value="${w.id}" data-wende="${it.id}"${(seite || it.wende[0].id) === w.id ? ' checked' : ''}><span>${esc(w.name)}</span></label>`).join('')}</fieldset>
<p class="bb-wende-satz" data-wende-satz="${it.id}">${fassung((it.wende.find((w) => w.id === seite) || it.wende[0]).satz)}</p>` : '';
  return `<li class="bb-kandidat" data-item="${it.id}">
<button type="button" class="bb-kandidat-bild" data-aufnehmen="${it.id}" aria-pressed="false" aria-label="${esc(it.name)} aufnehmen und ins Bild ziehen"><img src="${stickerPfad(bildVon(it, seite))}" width="768" height="768" alt="" loading="lazy" decoding="async"></button>
<div class="bb-kandidat-text"><strong>${esc(it.name)}</strong><span>${esc(ORTE[it.ort].kurz)}</span><span class="bb-kandidat-haende" data-haende-text="${it.id}"${n ? '' : ' hidden'}>${haende(n)}</span></div>
<div class="bb-kandidat-mehr"><p class="bb-hand-frage">${fassung({ normal: `Wer ist für „${it.name.replace(/\?$/, '')}“? Hand hoch!`, einfach: `Wer will „${it.name.replace(/\?$/, '')}“? Hand hoch!` })}</p>${wende ? `<div class="bb-wende-block">${wende}</div>` : ''}<div class="bb-hand" role="group" aria-label="Hände für ${esc(it.name)}">
<button type="button" class="bb-hand-knopf" data-hand="-1" data-hand-item="${it.id}" aria-label="Eine Hand weniger für ${esc(it.name)}">${bb('minus')}</button>
<span class="bb-hand-wert" aria-atomic="true"><span class="sr">${esc(it.name)}: </span><output class="bb-hand-zahl" data-hand-zahl="${it.id}">${n}</output> <span data-hand-einheit="${it.id}">${n === 1 ? 'Hand' : 'Hände'}</span></span>
<button type="button" class="bb-hand-knopf" data-hand="1" data-hand-item="${it.id}" aria-label="Eine Hand mehr für ${esc(it.name)}">${bb('plus')}</button>
</div></div></li>`;
}

/** Fundstück mit den meisten Händen, bei Gleichstand keins (gleiche Regel: vorn() in collage.js) */
const vorn = (f) => { const l = Object.entries(plan.stimmen[f] || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]); return l.length && (!l[1] || l[1][1] < l[0][1]) ? l[0][0] : ''; };
const gezaehlt = (f) => Object.values(plan.stimmen[f] || {}).reduce((a, n) => a + n, 0);
/** Wie viele Kinder stimmen ab? Mehr Hände als Kinder nimmt die Abstimmung nicht an (collage.js, „klassesachsen-kinder“). */
function kinderZeile(f, zeigen) {
  return `<div class="bb-kinder" role="group" aria-label="Wie viele Kinder stimmen ab?" data-kinder-zeile="${f.id}"${zeigen ? '' : ' hidden'}>
<p class="bb-kinder-stand" data-kinder-stand="${f.id}">${gezaehlt(f.id)} von ${KINDER} Händen</p>
<div class="bb-kinder-reihe"><button type="button" class="bb-hand-knopf" data-kinder="-1" aria-label="Ein Kind weniger">${bb('minus')}</button>
<span class="bb-kinder-wert" aria-atomic="true"><output class="bb-hand-zahl" data-kinder-zahl>${KINDER}</output> <span data-kinder-wort>Kinder</span></span>
<button type="button" class="bb-hand-knopf" data-kinder="1" aria-label="Ein Kind mehr">${bb('plus')}</button></div></div>`;
}

/** .bb-tafel-wahl: der klebende Fuß bleibt in diesem Block unter der Liste und liegt darum nie auf den Fundstücken (22.12.2026). */
function tafel(f) {
  const liste = ITEMS.filter((i) => i.feld === f.id && gesammelt.has(i.id)), e = plan.felder[f.id];
  const aktiv = f.id === plan.aktiv;
  return `<div class="bb-tafel" role="tabpanel" id="tafel-${f.id}" aria-labelledby="reiter-${f.id}" data-tafel="${f.id}"${gezaehlt(f.id) || e ? ' data-ohne-hilfe' : ''}${aktiv ? '' : ' hidden'}>
<div class="bb-tafel-kopf"><h2>${bb(f.id)}<span>${esc(f.name)}</span></h2><p>${esc(f.frage)}</p></div>
<ul class="bb-kandidaten" role="list" data-kandidaten="${f.id}" style="--spalten:${Math.min(3, liste.length)}">${liste.map((it) => kandidat(it, f.id)).join('')}</ul>
<div class="bb-tafel-wahl">${kinderZeile(f, liste.length > 1)}
<div class="bb-tafel-fuss"><p class="bb-tafel-hilfe" data-tafel-hilfe>${fassung(liste.length < 2 ? HILFE.eins : gezaehlt(f.id) || e ? HILFE.gezaehlt : HILFE.mehrere)}</p><p class="bb-tafel-meldung" data-tafel-meldung="${f.id}" hidden></p><p class="bb-im-feld" data-im-feld="${f.id}"${e ? '' : ' data-leer'}>${e ? `Im Feld: <b>${esc(item(e.id).name)}</b>` : 'Das Feld ist noch leer.'}</p>
${einsetzenKnopf(f, liste.length, e, aktiv)}</div></div>
</div>`;
}
/** Leeres Feld: zuerst gelb „Jetzt abstimmen“, dann „Weiter: Wer ist für …“, bis alle Fundstücke dran waren (collage.js, Kindersicht
 * 22.12.2026); „Gewinner ins Bild setzen“ wird gelb, sobald ein Fundstück die meisten Hände hat (Probespiel 21.12.2026). Volles Feld:
 * „Neu abstimmen“ schwächer, gelb ist „Weiter zu …“
 * (nächstes leeres Feld); alle Felder voll: gelb ist „Bild abgeben“. Gleiche Regel: anzeigen() in collage.js. */
function einsetzenKnopf(f, n, e, aktiv) {
  const voll = FELDER.every((x) => plan.felder[x.id]), nichts = n > 1 && !gezaehlt(f.id), haupt = !e && !voll && (n === 1 || nichts || !!vorn(f.id)), weiter = !voll && (e || !n) ? naechstesOffen(f.id) : null;
  return `<button type="button" class="${haupt ? 'haupt' : 'neben'} bb-einsetzen" data-einsetzen="${f.id}"${haupt && aktiv ? ' data-hauptaktion' : ''}${e && n < 2 ? ' hidden' : ''}>`
    + `${bb('hand')}<span class="bb-einsetzen-wort"><span data-einsetzen-text>${n < 2 ? 'Fundstück einsetzen' : e ? 'Neu abstimmen' : nichts ? 'Jetzt abstimmen' : 'Gewinner ins Bild setzen'}</span> `
    + `<small data-einsetzen-wer${haupt && vorn(f.id) ? '' : ' hidden'}>${haupt && vorn(f.id) ? `„${esc(item(vorn(f.id)).name)}“ mit ${plan.stimmen[f.id][vorn(f.id)]} ${plan.stimmen[f.id][vorn(f.id)] === 1 ? 'Hand' : 'Händen'}` : ''}</small></span></button>\n`
    + `<button type="button" class="haupt bb-weiter" data-weiter="${f.id}"${weiter && aktiv ? ' data-hauptaktion' : ''}${weiter ? '' : ' hidden'}><span data-weiter-text>Weiter zu ${esc(weiter ? weiter.name : '')}</span>${icon('pfeil')}</button>`;
}

function gestalten() {
  const radios = (name, liste, wert, extra = () => '') => liste.map((o) => `<label class="bb-wahl"><input type="radio" name="${name}" value="${o.id}"${o.id === wert ? ' checked' : ''}>`
    + `${extra(o)}<span class="bb-wahl-name">${esc(o.name)}</span></label>`).join('');
  return `<div class="bb-tafel bb-gestalten" role="tabpanel" id="tafel-gestalten" aria-labelledby="reiter-gestalten" data-tafel="gestalten" hidden>
<div class="bb-tafel-kopf"><h2>${bb('gestalten')}<span>Gestalten</span></h2><p>${fassung({ normal: 'Schiebt die Fundstücke im Bild, wohin ihr wollt. Wählt Form und Farben.', einfach: 'Schiebt die Fundstücke im Bild. Wählt Form und Farben.' })}</p></div>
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
<div class="tafel bb-kopfblock"><p class="kicker">Was ist sächsisch?</p><h1 id="titel">Euer Bild von Sachsen</h1>
<div class="bb-vorlese bb-kopf-satz"><p class="satz">${fassung(TEXTE.collageAnleitung, 'collage-anleitung')}</p>${vorleseKnopf('collage-anleitung', true)}</div>
<div class="bb-fortschritt" data-fortschritt><span class="bb-punkte" aria-hidden="true">${FELDER.map((f) => `<i data-punkt="${f.id}"${plan.felder[f.id] ? ' class="an"' : ''}></i>`).join('')}</span>
<span class="bb-fortschritt-text"><b data-fortschritt-zahl>${voll}</b> von 6<span class="bb-fortschritt-wort"> Feldern</span></span></div>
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
<p class="sr" id="bb-teil-hilfe">Liegt ein Fundstück im Feld: Pfeiltasten schieben es, Plus und Minus ändern die Größe, R dreht es.</p>
</div>
<div class="bb-teil-leiste" role="toolbar" aria-label="Gewähltes Fundstück" data-teil-leiste hidden>${[['kleiner', 'Kleiner'], ['groesser', 'Größer'], ['drehen', 'Drehen']].map(([art, wort]) =>
    `<button type="button" class="bb-teil-knopf" data-teil="${art}">${bb(art)}<span>${wort}</span></button>`).join('')}</div>
</div>
<div class="bb-werkzeug-platz" data-werkzeug-platz><div class="bb-werkzeug" role="toolbar" aria-label="Werkzeuge">
<button type="button" class="bb-werkzeug-knopf" data-aktion="rueckgaengig">${bb('rueckgaengig')}<span>Rückgängig</span></button>
<button type="button" class="bb-werkzeug-knopf" data-aktion="wiederholen">${bb('wiederholen')}<span>Wiederholen</span></button>
<button type="button" class="bb-werkzeug-knopf bb-werkzeug-knopf--leeren" data-aktion="leeren">${bb('leeren')}<span>Leeren</span></button>
</div></div>
<p class="bb-minderheit-zeile" data-minderheit-zeile>${bb('minderheit')}<span><b data-mitte-neu hidden></b> <span data-minderheit-name>${fassung(mitteSatz(mitte))}</span></span></p>
</section>
<div class="bb-abgabe"><p class="bb-fertig-hinweis" data-fertig-hinweis hidden>Alle 6 Felder sind voll. Gebt euer Bild ab, dann schaut es eure Lehrkraft an.</p>
<a class="haupt bb-abgeben" href="freigabe.html"${voll === 6 ? ' data-hauptaktion' : ''} data-fertig aria-disabled="${voll === 6 ? 'false' : 'true'}" aria-describedby="fertig-fehlt"><span class="bb-abgeben-zeile">${icon('schloss')}Bild abgeben ${icon('pfeil')}</span><small class="bb-abgeben-fehlt" id="fertig-fehlt" data-fertig-fehlt>Erst noch füllen: ${offen.length > 1 ? offen.slice(0, -1).join(', ') + ' und ' + offen.at(-1) : offen.join('')}</small></a>
<p class="bb-ki-zeile" data-ki-zeile hidden><span>${fassung({ normal: 'KI-Bild aus euren Fundstücken. Vorschau ohne Aufruf des KI-Dienstes.', einfach: 'KI-Bild aus euren Fundstücken. Nur eine Vorschau.' })}</span><button type="button" class="bb-ki-link" data-ki-zurueck>Zurück zur Collage</button></p></div>
<section class="tafel bb-schublade" aria-label="Felder und Gestalten" data-schublade>
<p class="bb-felder-satz">${fassung({ normal: 'Sechs Felder, sechs Fragen. Tippt ein Zeichen an.', einfach: 'Tippt ein Zeichen an. Jedes Feld hat eine Frage.' })}</p>
<div class="bb-reiter" role="tablist" aria-label="Felder und Gestalten">${FELDER.map((f) => `<button type="button" role="tab" class="bb-reiter-knopf" id="reiter-${f.id}" aria-controls="tafel-${f.id}" aria-selected="${f.id === plan.aktiv}" data-reiter="${f.id}" data-belegt="${plan.felder[f.id] ? 'ja' : 'nein'}"${f.id === plan.aktiv ? '' : ' tabindex="-1"'}>${bb(f.id)}<span>${esc(f.name)}</span><i class="bb-reiter-haken" aria-hidden="true">${icon('haken')}</i></button>`).join('')}
<button type="button" role="tab" class="bb-reiter-knopf bb-reiter-knopf--gestalten" id="reiter-gestalten" aria-controls="tafel-gestalten" aria-selected="false" data-reiter="gestalten" tabindex="-1">${bb('gestalten')}<span>Gestalten</span></button></div>
${FELDER.map(tafel).join('\n')}
${gestalten()}
</section>
${antwortenAbschnitt('finale')}
</section>
<div class="bb-geist" data-geist aria-hidden="true" hidden><img src="${stickerPfad('basaltsaeule')}" width="768" height="768" alt=""></div>
<dialog class="bb-dialog bb-frage" id="bb-leeren-dialog" aria-labelledby="bb-leeren-titel">
<div class="bb-dialog-innen"><h2 id="bb-leeren-titel">Bild leeren?</h2>
<p>${fassung({ normal: 'Alle Felder werden leer. Eure Sammlung bleibt. Mit „Rückgängig“ holt ihr das Bild zurück.', einfach: 'Alle Felder werden leer. Eure Fundstücke bleiben. „Rückgängig“ holt das Bild zurück.' })}</p>
<div class="bb-dialog-knoepfe"><button type="button" class="neben" data-dialog-zu>Abbrechen</button><button type="button" class="neben bb-gefahr" data-leeren-ja>${bb('leeren')}Bild leeren</button></div></div>
</dialog>
<dialog class="bb-dialog bb-frage bb-ki" id="bb-ki-dialog" aria-labelledby="bb-ki-titel">
<form class="bb-dialog-innen" method="dialog" data-ki-form><h2 id="bb-ki-titel">KI-Bild aus euren Fundstücken</h2>
<p class="bb-ki-hinweis"><b>Bevor ihr startet:</b> ${fassung({ normal: 'Eine KI malt aus euren sechs Fundstücken ein neues Bild. Ihr wählt nur Bausteine, ihr schreibt keinen Text. Der KI-Dienst arbeitet in der EU und lernt nicht mit euren Angaben. Das Bild bekommt den Vermerk „KI-erzeugt“. Antwortet der Dienst nicht, bleibt eure Collage.',
  einfach: 'Eine KI malt aus euren 6 Fundstücken ein neues Bild. Ihr wählt nur aus. Ihr schreibt nichts. Die KI lernt nichts von euch. Auf dem Bild steht „KI-erzeugt“. Geht die KI nicht, bleibt eure Collage.' })}</p>
<fieldset class="bb-regler bb-segment"><legend>Malweise</legend>${[['gemalt', 'Gemalt'], ['holzschnitt', 'Holzschnitt'], ['comic', 'Comic']].map(([w, n], i) => `<label class="bb-wahl"><input type="radio" name="ki-stil" value="${w}"${i ? '' : ' checked'}><span class="bb-wahl-name">${n}</span></label>`).join('')}</fieldset>
<fieldset class="bb-regler bb-segment"><legend>Licht</legend>${[['tag', 'Tag'], ['abend', 'Abend'], ['nacht', 'Nacht']].map(([w, n], i) => `<label class="bb-wahl"><input type="radio" name="ki-licht" value="${w}"${i ? '' : ' checked'}><span class="bb-wahl-name">${n}</span></label>`).join('')}</fieldset>
<label class="bb-ki-schalter"><input type="checkbox" data-ki-ausfall> <span>Vorführung: KI-Dienst nicht erreichbar</span></label>
<p class="bb-ki-ausfall" data-ki-ausfall-text role="alert" hidden>${fassung({ normal: 'Der KI-Dienst antwortet nicht. Kein Problem: Ihr arbeitet mit eurer Collage weiter und könnt sie abgeben.', einfach: 'Die KI antwortet nicht. Kein Problem: Macht mit eurer Collage weiter.' })}</p>
<div class="bb-dialog-knoepfe"><button type="button" class="neben" data-dialog-zu>Abbrechen</button><button type="button" class="haupt" data-ki-erzeugen>${bb('gestalten')}KI-Bild erzeugen</button></div></form>
</dialog>
<p class="sr" role="status" aria-live="polite" data-meldung></p>`;
}

/** Zeilen für die Demo-Schublade der Collage (nur Jury, nie im Produktbild): Beispielstand erklären, leer starten;
 * Option 1 KI-Bild ansehen. */
export function collageDemoZeile() {
  const voll = FELDER.filter((f) => plan.felder[f.id]).length;
  return `<div class="demo-zeile bb-demo-beispiel" data-beispiel-demo><p><b>Bild:</b> Beispiel, ${voll} Felder sind schon belegt. Ändert es oder fangt leer an.</p>`
    + `<button type="button" class="neben" data-beispiel-leer>${bb('leeren')}<span>Leeres Bild starten</span></button></div>\n`
    + `<div class="demo-zeile bb-demo-option" data-finale-zeigen><p><b>Option 1, KI-Bild:</b> Bucht die SBG die Option, malt eine KI aus den sechs Fundstücken ein neues Bild. Es ersetzt die Collage, beides gibt es nie nebeneinander. In dieser Vorschau wird kein KI-Dienst aufgerufen.</p>`
    + `<button type="button" class="neben" data-ki-oeffnen aria-haspopup="dialog">${bb('gestalten')}<span>Option 1 ansehen</span></button></div><!-- bb-demo-beispiel -->`;
}
