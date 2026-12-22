// klasseSachsen · Spielfigur der Gruppe und Fortschritt über alle Quests (A04, A15).
// Eine Figur überall: das junge Eichhörnchen der Gruppe (Hasel bleibt Erzählerin) auf Los-Tafel (Wahl), Karte und Burg (steht am Ort)
// und Sammlung (Anpassen). Je Ausstellungsfeld ein Ausrüstungsplatz, je Platz 3 Teile (Stufe 1–3 nach Fundstücken dieses Felds); die
// Gruppe wählt je Platz ein freies Teil.
// Forscherrang nach Zahl der Fundstücke, Ortsabzeichen je Ort in Bronze, Silber, Gold nach geschafften Stationen.
// Bilder app/bild/figur/ (_quelle/spielwelt/figur_bilder.py), Lage der Teile app/stil/figur.css, Verhalten app/spielwelt/figur.js.
// Gespeichert auf dem Gerät (localStorage „klassesachsen-figur“ { v: 2, fell, aus: [platz] }), Fortschritt aus dem Spielstand;
// im Produkt je Gruppe auf dem Server.

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pfeil = (richtung) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${richtung === 'links' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const schloss = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const haken = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Fellfarben der Figur; die Filter stehen in app/stil/figur.css ([data-fell]) */
export const FELLE = [
  { id: 'flink', name: 'Flink', fell: 'rotes Fell' },
  { id: 'hasel', name: 'Zimt', fell: 'helles Fell' },
  { id: 'schiefer', name: 'Schiefer', fell: 'graues Fell' },
  { id: 'kohle', name: 'Kohle', fell: 'dunkles Fell' },
];

/** Fundstücke eines Felds für Stufe 1, 2, 3 eines Platzes. Im Demonstrator 1/2/3, weil der Beispielkatalog höchstens
 * 3 Fundstücke je Feld hat; im Produkt mit allen Quests der Ausstellung 2/4/6. */
export const SCHWELLEN = [1, 2, 3];
const STUFE_NAME = ['Stufe 1', 'Stufe 2', 'Stufe 3'];

/** Ausrüstungsplätze, je Ausstellungsfeld einer (Reihenfolge wie FELDER in bildbeitrag/daten.mjs), je Platz 3 Teile
 *  (Stufe 1–3); bild = Datei in app/bild/figur/, Lage je Teil in app/stil/figur.css ([data-teil]). */
export const PLAETZE = [
  { id: 'kopf', feld: 'macht', feldName: 'Macht', platz: 'Kopf', teile: [
    { id: 'pagenkappe', name: 'Pagen\u00ADkappe', bild: 'pagenkappe' }, { id: 'kurhut', name: 'Kurhut', bild: 'kurhut' }, { id: 'krone', name: 'Krone', bild: 'kopf' }] },
  { id: 'hand-links', feld: 'raum', feldName: 'Raum', platz: 'Hand', teile: [
    { id: 'wanderstab', name: 'Wander\u00ADstab', bild: 'hand-links' }, { id: 'fahne', name: 'Landes\u00ADfahne', bild: 'fahne' }, { id: 'kartenstab', name: 'Karten\u00ADstab', bild: 'kartenstab' }] },
  { id: 'hals', feld: 'begegnung', feldName: 'Begegnung', platz: 'Hals', teile: [
    { id: 'seidentuch', name: 'Seiden\u00ADtuch', bild: 'hals' }, { id: 'halskrause', name: 'Hals\u00ADkrause', bild: 'halskrause' }, { id: 'hermelinkragen', name: 'Hermelin\u00ADkragen', bild: 'hermelinkragen' }] },
  { id: 'brust', feld: 'glaube', feldName: 'Glaube', platz: 'Brust', teile: [
    { id: 'pilgerabzeichen', name: 'Pilger\u00ADabzeichen', bild: 'brust' }, { id: 'lutherrose', name: 'Luther\u00ADrose', bild: 'lutherrose' }, { id: 'brustkreuz', name: 'Bischofs\u00ADkreuz', bild: 'brustkreuz' }] },
  { id: 'ruecken', feld: 'kultur', feldName: 'Kultur', platz: 'Rücken', teile: [
    { id: 'laute', name: 'Laute', bild: 'ruecken' }, { id: 'harfe', name: 'Harfe', bild: 'harfe' }, { id: 'waldhorn', name: 'Waldhorn', bild: 'waldhorn' }] },
  { id: 'hand-rechts', feld: 'innovation', feldName: 'Innovation', platz: 'Hand', teile: [
    { id: 'laterne', name: 'Laterne', bild: 'hand-rechts' }, { id: 'grubenlampe', name: 'Gruben\u00ADlampe', bild: 'grubenlampe' }, { id: 'porzellankanne', name: 'Porzellan\u00ADkanne', bild: 'porzellankanne' }] },
];

/** Quest-Abzeichen je Ort: Bronze ab 1 Station, Silber ab der Hälfte, Gold mit allen Stationen */
export const MEDAILLEN = [{ id: 'bronze', name: 'Bronze' }, { id: 'silber', name: 'Silber' }, { id: 'gold', name: 'Gold' }];
export const medailleSchwellen = (alle) => [1, Math.ceil(alle / 2), alle];
export const medailleStufe = (da, alle) => medailleSchwellen(alle).reduce((s, x, k) => (alle > 0 && da >= x ? k + 1 : s), 0);

/** Forscherrang nach Zahl der Fundstücke über alle Quests */
export const RAENGE = [
  { ab: 0, name: 'Lehrling' }, { ab: 3, name: 'Knappe' }, { ab: 6, name: 'Kundschafter' },
  { ab: 10, name: 'Burgforscher' }, { ab: 20, name: 'Hofgelehrter' }, { ab: 40, name: 'Meister von Sachsen' },
];

const kopf = '<link rel="stylesheet" href="stil/figur.css">\n<script src="spielwelt/figur.js" defer></script>';
export const figurKopf = () => kopf;

/** Die Figur als Bild aus Ebenen: Rücken hinten, Grundbild, Teile vorn, Pfoten über Stab und Lampe (hält sie).
 *  folgt: Fell und Teile kommen aus dem gespeicherten Stand (sonst feste Fellfarbe, z. B. im Figurenkreis).
 *  an: Ids der angelegten Teile (je Platz höchstens eines). */
export function figurBild({ fell = 'flink', folgt = true, an = [] } = {}) {
  const teile = (p) => p.teile.map((x) => `<span class="fg-teil" data-platz="${p.id}" data-teil="${x.id}" data-an="${an.includes(x.id) ? 'ja' : 'nein'}"><img src="bild/figur/${x.bild}.webp" alt="" loading="lazy" decoding="async"></span>`).join('');
  const hinten = PLAETZE.filter((p) => p.id === 'ruecken').map(teile).join('');
  const vorn = PLAETZE.filter((p) => p.id !== 'ruecken').map(teile).join('');
  return `<span class="fg-figur" data-figur${folgt ? ' data-figur-folgt' : ''} data-fell="${fell}" aria-hidden="true">${hinten}<span class="fg-bild"></span>${vorn}`
    + '<span class="fg-bild fg-pfote" data-pfote="links"></span><span class="fg-bild fg-pfote" data-pfote="rechts"></span></span>';
}

/** Figurenkreis: Radiogruppe (Pfeiltasten), wischbar, mit Pfeilknöpfen; name = Name der Radiogruppe */
function kreis(name, legende, hilfe, an) {
  const karten = FELLE.map((f, i) => `<label class="fg-karte"><input type="radio" name="${name}" value="${f.id}" data-figur-fell${i === 0 ? ' checked' : ''}>
${figurBild({ fell: f.id, folgt: false, an })}<span class="fg-name">${esc(f.name)}</span><span class="fg-fell">${esc(f.fell)}</span></label>`).join('\n');
  return `<fieldset class="fg-kreis" data-figur-kreis><legend>${esc(legende)}</legend>
${hilfe ? `<p class="fg-hilfe" id="${name}-hilfe">${esc(hilfe)}</p>
` : ''}<div class="fg-kreis-zeile"><button type="button" class="rund fg-pfeil" data-figur-schritt="-1" aria-label="Vorige Figur">${pfeil('links')}</button>
<div class="fg-band" role="radiogroup"${hilfe ? ` aria-describedby="${name}-hilfe"` : ''}>
${karten}
</div>
<button type="button" class="rund fg-pfeil" data-figur-schritt="1" aria-label="Nächste Figur">${pfeil('rechts')}</button></div>
</fieldset>`;
}

/** Los-Tafel (index.html): Figur wählen */
export function figurWahl() {
  return `${kopf}
<div class="fg-wahl">${kreis('figur-start', 'Wählt eure Figur', '', [])}</div>`;
}

/** Stand ohne Skript aus dem Beispielstand berechnen (gleiche Regeln wie spielwelt/figur.js) */
export function fortschritt(items, gesammelt, orte) {
  const da = items.filter((i) => gesammelt.has(i.id));
  const jeFeld = {};
  for (const i of da) jeFeld[i.feld] = (jeFeld[i.feld] || 0) + 1;
  const rangIndex = RAENGE.reduce((r, x, k) => (da.length >= x.ab ? k : r), 0);
  const ortStand = Object.keys(orte).map((id) => {
    const alle = items.filter((i) => i.ort === id);
    const n = alle.filter((i) => gesammelt.has(i.id)).length;
    return { id, name: orte[id].kurz, alle: alle.length, da: n, stufe: medailleStufe(n, alle.length) };
  });
  const frei = PLAETZE.flatMap((p) => p.teile.filter((x, k) => (jeFeld[p.feld] || 0) >= SCHWELLEN[k]).map((x) => x.id));
  /* angelegt: je Platz das höchste freie Teil (Grundwert, die Gruppe wählt um) */
  const an = PLAETZE.map((p) => p.teile.filter((x) => frei.includes(x.id)).pop()).filter(Boolean).map((x) => x.id);
  return { n: da.length, jeFeld, rangIndex, ortStand, frei, an };
}

function teilKnopf(p, x, k, st) {
  const n = st.jeFeld[p.feld] || 0, frei = n >= SCHWELLEN[k], an = st.an.includes(x.id), rest = Math.max(0, SCHWELLEN[k] - n);
  return `<li><button type="button" class="fg-platz" data-figur-teil="${x.id}" data-figur-platz="${p.id}" data-stufe="${k + 1}" data-frei="${frei ? 'ja' : 'nein'}" aria-pressed="${an ? 'true' : 'false'}"${frei ? '' : ' aria-disabled="true"'}>
<span class="fg-platz-bild"><img src="bild/figur/${x.bild}.webp" alt="" decoding="async"><span class="fg-platz-schloss">${schloss}</span><span class="fg-platz-an">${haken}</span></span>
<span class="fg-platz-text"><span class="fg-platz-name">${esc(x.name)}</span><span class="sr">, </span>
<span class="fg-platz-feld">${STUFE_NAME[k]}</span><span class="sr">, </span>
<span class="fg-platz-stand" data-platz-stand>${!frei ? `Noch ${rest} ${rest === 1 ? 'Fundstück' : 'Fundstücke'}` : an ? 'Angelegt' : 'Frei'}</span></span></button></li>`;
}

function platzGruppe(p, st) {
  const n = st.jeFeld[p.feld] || 0, freiN = p.teile.filter((x, k) => n >= SCHWELLEN[k]).length;
  return `<li class="fg-gruppe" data-gruppe="${p.id}"><h4 class="fg-gruppe-titel" id="platz-${p.id}">${esc(p.platz)} <span>· Feld ${esc(p.feldName)} · <b data-gruppe-frei>${freiN}</b> von ${p.teile.length} frei</span></h4>
<ul class="fg-plaetze" role="list" aria-labelledby="platz-${p.id}">
${p.teile.map((x, k) => teilKnopf(p, x, k, st)).join('\n')}
</ul></li>`;
}

function abzeichen(o) {
  const sw = medailleSchwellen(o.alle), stufe = o.stufe, naechst = MEDAILLEN[stufe], rest = naechst ? sw[stufe] - o.da : 0;
  const stufen = MEDAILLEN.map((m, k) => `<li data-medaille="${m.id}" data-erreicht="${k < stufe ? 'ja' : 'nein'}"><span class="sr">${m.name}: ${k < stufe ? 'erreicht' : `ab ${sw[k]} ${sw[k] === 1 ? 'Station' : 'Stationen'}`}</span></li>`).join('');
  return `<li class="fg-abzeichen" data-abzeichen="${o.id}" data-medaille="${stufe ? MEDAILLEN[stufe - 1].id : 'keine'}" data-fertig="${stufe ? 'ja' : 'nein'}">
<span class="fg-siegel"><img src="bild/verwaltung/ort-${o.id}-klein.webp" alt="" width="640" height="400" loading="lazy" decoding="async"><span class="fg-siegel-haken">${haken}</span></span>
<span class="fg-abzeichen-name">${esc(o.name).replace('Albrechtsburg', 'Albrechts\u00ADburg')}</span>
<span class="fg-abzeichen-wert" data-abzeichen-wert>${stufe ? MEDAILLEN[stufe - 1].name : 'Noch keine Medaille'}</span>
<ul class="fg-medaillen" role="list" aria-label="Stufen">${stufen}</ul>
<span class="fg-abzeichen-stand" data-abzeichen-stand>${o.da} von ${o.alle} Stationen${naechst ? ` · ${naechst.name} ab ${sw[stufe]}` : ' · alle geschafft'}</span></li>`;
}

/** Sammlung (sammlung.html): Figur mit Ausrüstung, Forscherrang, Ortsabzeichen.
 * items: Katalog [{ id, feld, ort }], gesammelt: Set im Beispielstand, orte: { id: { kurz } } – ohne Skript sichtbar. */
export function figurAnpassen(items, gesammelt, orte) {
  const st = fortschritt(items, gesammelt, orte);
  const rang = RAENGE[st.rangIndex], naechster = RAENGE[st.rangIndex + 1];
  const anteil = naechster ? Math.round((st.n / naechster.ab) * 100) : 100;
  const quests = st.ortStand.filter((o) => o.da >= o.alle).length;
  const teileZahl = PLAETZE.reduce((s, p) => s + p.teile.length, 0);
  return `${kopf}
<section class="fg-anpassen" aria-labelledby="figur-titel" data-figur-anpassen data-schwellen="${SCHWELLEN.join(',')}" data-raenge="${esc(JSON.stringify(RAENGE))}">
<div class="fg-buehne"><div class="fg-gross">${figurBild({ an: st.an })}</div>
<p class="fg-rang-schild"><span class="fg-rang-stufe">Stufe <b data-rang-stufe>${st.rangIndex + 1}</b> von ${RAENGE.length}</span><b class="fg-rang-name" data-rang-name>${esc(rang.name)}</b></p></div>
<div class="fg-werkzeug">
<p class="kicker">Über alle Quests</p>
<h2 id="figur-titel">Eure Figur</h2>
<p class="fg-satz" data-figur-satz role="status" aria-live="polite">Je Feld schalten ${SCHWELLEN.join(', ')} Fundstücke Stufe 1, 2 und 3 frei.</p>
<div class="fg-rang" aria-label="Forscherrang">
<p class="fg-rang-zeile"><span>Nächster Rang: <b data-rang-naechst>${naechster ? esc(naechster.name) : 'erreicht'}</b></span><span data-rang-rest>${naechster ? `noch ${naechster.ab - st.n} Fundstücke` : ''}</span></p>
<progress class="fg-leiste" max="100" value="${anteil}" data-rang-leiste aria-label="Weg zum nächsten Rang"></progress>
<ul class="fg-zahlen" role="list"><li><b data-zahl-items>${st.n}</b><span>Fund\u00ADstücke</span></li><li><b data-zahl-teile>${st.frei.length}</b><span>von ${teileZahl} Teilen frei</span></li><li><b data-zahl-quests>${quests}</b><span>von ${st.ortStand.length} Quests</span></li></ul>
</div>
<div class="fg-ausruestung">
<div class="fg-mit" aria-hidden="true">${figurBild({ an: st.an })}<p class="fg-mit-satz" data-figur-satz-mit></p></div>
<h3 class="fg-titel" id="figur-teile">Ausrüstung</h3>
<p class="fg-hilfe" id="figur-teile-hilfe">Je Platz trägt die Figur ein Teil. Tippt ein freies Teil an, um es anzulegen, noch einmal, um es abzulegen. Mit Schloss: noch nicht freigespielt.</p>
<ul class="fg-gruppen" role="list" aria-labelledby="figur-teile" aria-describedby="figur-teile-hilfe">
${PLAETZE.map((p) => platzGruppe(p, st)).join('\n')}
</ul>
</div>
${kreis('figur-sammlung', 'Fell', 'Wischt oder tippt auf die Pfeile.', st.an)}
<h3 class="fg-titel" id="figur-abzeichen">Quest-Abzeichen</h3>
<p class="fg-hilfe">Bronze ab 1 Station eines Orts, Silber ab der Hälfte, Gold mit allen Stationen.</p>
<ul class="fg-abzeichen-liste" role="list" aria-labelledby="figur-abzeichen">
${st.ortStand.map(abzeichen).join('\n')}
</ul>
<p class="fg-hilfe fg-speicher">Figur, Rang und Abzeichen bleiben auf diesem Gerät gespeichert. Im Produkt hängen sie am Code eurer Gruppe.</p>
</div>
</section>`;
}
