// klasseSachsen · Minispiel „Gemeinsam entscheiden“ (Teilung 1485, Stolpen) und „Quellenrätsel“ (Pillnitz, quellenraetsel.js) an einem Tablet.
// Ablauf: Lage → beide Seiten als große Bildkarten → Brief eines Boten (nachgestellt, so beschriftet) → die Gruppe berät (Klasse 4–6:
// gleich beim Brief, ein Bildschirm weniger) → Hände zählen oder ohne Zählen einigen, bei Gleichstand eine zweite Runde → Folge im Bild
// mit zwei Säulen und einem Satz für die Unterlegenen → Auflösung mit offener Frage.
// Keine Rollen je Kind: niemand bekommt eine Rolle zugewiesen, wer welche Seite vertritt, ergibt sich
// im Gespräch. Darum kein Weitergeben, kein Verdecken, kein Raten; alles darf vorgelesen werden, auch vom Bildschirmleser über den
// Lautsprecher. Gezählt werden nur Hände, offen, ohne Namen; gespeichert wird nichts.
// An die Station geht nur die Entscheidung der Gruppe (mehrheit) und die Gegenseite (minderheit), wie bisher.
// Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, fuellen, freieFlaeche, stopVorlesen,
} from './gemeinsam.js';
import { ABSTIMMUNG, DILEMMA, DILEMMA_WEITERE } from './inhalte.js';
import { AUFKLEBER, landkarteSvg, wahlbildSvg, rolleSvg } from './bilder.js';

// Bilder der Fundstücke (bildbeitrag/items/<name>.webp) und Ortsbilder als Bühne für die weiteren Stationen (jede
// Station hat ein Spiel; dieselbe Spielart „Gemeinsam entscheiden“ mit eigenem Inhalt je Station, inhalte.js DILEMMA_WEITERE)
const ITEMS = new URL('../bildbeitrag/items/', import.meta.url).href;
const APP = new URL('../', import.meta.url).href;
const foto = (name, klasse = '') => `<img class="dl-foto ${klasse}" src="${ITEMS}${name}.webp" alt="" width="768" height="768" decoding="async">`;
const zettel = (worte) => `<span class="dl-zettel">${worte.map((w) => `<span>${w}</span>`).join(' ')}</span>`;
const bildVon = (k) => (k.foto ? foto(k.foto) : k.bild ? rolleSvg(k.bild) : k.zettel ? zettel(k.zettel) : '');
const HAENDE_MAX = 30; // eine ganze Klasse
const haende = (n) => (n === 1 ? 'Eine Hand' : `${n} Hände`);

/** Klasse 4–6 (Wahl der Lehrkraft wie in puzzle.js): ein Bildschirm weniger, beraten wird gleich nach dem Brief. */
function kurzerWeg(daten) {
  if (['4-6', '7-8'].includes(daten.stufe)) return daten.stufe === '4-6';
  try {
    return window.localStorage.getItem('klassesachsen-stufe') === '4-6';
  } catch (fehler) {
    console.info('Stufe nicht lesbar, nehme den vollen Weg', fehler.name);
    return false;
  }
}

/** Je Bruder eine Krone auf der Landkarte: nebeneinander auf einem Land oder jede auf ihrem Teil (Folge der Wahl im Bild). */
const KRONE = 'M0 0l9 14 12-20 12 20 9-14v28H0z';
const kronen = () => `<g class="lk-teil lk-teil--west"><g class="lk-krone lk-krone--west"><path class="wb-krone" transform="translate(62 196)" d="${KRONE}"/></g></g>
  <g class="lk-teil lk-teil--ost"><g class="lk-krone"><path class="wb-krone" transform="translate(212 162)" d="${KRONE}"/></g></g>`;

/** Was nach der Wahl im Ortsbild zu sehen ist: Stolpen zwei Schilder, Pillnitz die Riesenschaukel. Vorher steht dort ein Fragezeichen. */
function ortsFolge(d) {
  const frage = h('span', { class: 'dl-schild dl-schild--frage', text: '?' });
  const dinge = d.wahl.every((w) => w.schild)
    ? d.wahl.map((w) => h('span', { class: 'dl-schild', 'data-ding': w.id, text: w.schild }))
    : [h('span', { class: 'dl-schaukel', html: foto(d.item.foto) })];
  return h('div', { class: 'dl-ortsfolge', 'aria-hidden': 'true' }, frage, ...dinge);
}

/** Zwei Säulen aus gezählten Händen. */
function saeulen(wahl, stand) {
  const hoch = Math.max(...wahl.map((w) => stand[w.id]), 1);
  return h('div', { class: 'dl-stand', role: 'img', 'aria-label': wahl.map((w) => `${w.kurz}: ${haende(stand[w.id])}`).join(', ') },
    ...wahl.map((w) => {
      const balken = h('span', { class: 'dl-saeule-balken' });
      balken.style.setProperty('--anteil', String(stand[w.id] / hoch));
      return h('div', { class: `dl-saeule${stand[w.id] === hoch ? ' dl-saeule--mehr' : ''}` },
        h('span', { class: 'dl-saeule-zahl', text: String(stand[w.id]) }), balken, h('span', { class: 'dl-saeule-name', text: w.kurz }));
    }));
}

export function start(el, daten = {}) {
  const basis = (daten.variante && DILEMMA_WEITERE[daten.variante]) || DILEMMA;
  const d = inhalt(basis, daten);
  const ok = Array.isArray(d.wahl) && d.wahl.length === 2 && d.folge && d.wahl.every((w) => d.folge[w.id])
    && d.seiten && Array.isArray(d.seiten.karten) && d.seiten.karten.length === 2 && d.brief && Array.isArray(d.brief.saetze);
  if (!ok) return fehltZustand(el, d.titel || 'Gemeinsam entscheiden');
  return bauen(el, d, daten);
}

/** Große Bildkarte einer Seite: Bild, Name, Kernsatz (3–5 Wörter), Gründe klein darunter. Nur Information: kein Haken, keine
 * gefüllte Fläche, damit sie nicht wie eine schon gewählte Antwort aussieht. */
function bildKarte(k) {
  const bild = bildVon(k);
  return h('article', { class: `dl-seite dl-seite--${k.id}${k.foto ? ' dl-seite--foto' : ''}` },
    ...(bild ? [h('div', { class: 'dl-seite-bild', html: bild })] : []),
    h('div', { class: 'dl-seite-text' },
      h('h3', { class: 'dl-seite-name', text: k.name }),
      h('p', { class: 'dl-seite-kern', text: k.kern }),
      ...k.gruende.map((t) => h('p', { class: 'dl-seite-grund', text: t }))));
}

/** Der Brief als Brief: Papier mit Anrede, Text und Gruß, sichtbar zu lesen. */
function briefBlatt(b) {
  return h('article', { class: 'dl-brief dl-tafel-lesen' },
    h('p', { class: 'dl-brief-anrede', text: b.anrede }),
    ...b.saetze.map((t) => h('p', { class: 'dl-brief-satz', text: t })),
    h('p', { class: 'dl-brief-gruss', text: b.gruss }),
    ...(b.vermerk ? [h('p', { class: 'dl-brief-vermerk', text: b.vermerk })] : []));
}

function bauen(el, d, rohdaten) {
  const r = rahmen(el, { art: 'dilemma', titel: d.titel, kicker: d.kicker });
  const a = inhalt(ABSTIMMUNG, { sprache: d.fassung });
  const kurzWeg = kurzerWeg(rohdaten);
  const buehne = h('div', { class: 'dl-buehne' });
  // Bühne: die Landkarte der Teilung, sonst das Bild des Orts bzw. Fundstücks (d.buehne: Pfad unter app/)
  const karte = h('figure', { class: `dl-karte${d.buehne ? ' dl-karte--bild' : ''}` },
    h('div', { class: 'dl-karte-bild', html: d.buehne ? `<img src="${APP}${d.buehne}" alt="" width="1600" height="1000" decoding="async">` : landkarteSvg() }));
  if (d.buehne) karte.firstChild.append(ortsFolge(d)); else karte.querySelector('svg').insertAdjacentHTML('beforeend', kronen());
  buehne.append(karte);
  r.feld.append(buehne);

  let entscheidung = null;
  let stimmen = null; // gezählte Hände je Antwort; null, wenn ohne Zählen entschieden wurde

  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));

  // ---------- Leiste: Hauptaktion und Bildzeile der Karte (wie beim Puzzle) ----------
  const haupt = knopf('haupt', d.startKnopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true });
  const knoepfe = h('div', { class: 'ms-knoepfe' }, haupt);
  const quelle = h('p', { class: 'ms-quelle', text: d.quelle });
  r.leiste.append(knoepfe, quelle);

  sprechtafel(r, { kicker: d.kicker, frage: d.frage, saetze: d.einstieg, kern: d.kern });

  // ---------- Tafel über dem Spiel (beide Seiten, Brief, Entscheidung); kein Sichtschutz, alle sehen alles ----------
  const tafel = h('div', { class: 'dl-vorhang', role: 'dialog', 'aria-modal': 'true', hidden: true });
  r.root.append(tafel);
  // Modal heißt: auch Seitenkopf, Spielnavigation und Fuß außerhalb des Spiels sind gesperrt (A11Y-043)
  let aussen = [];
  const aussenSperren = (an) => {
    if (an) for (let e = r.root; e.parentElement && e !== document.body; e = e.parentElement) for (const s of e.parentElement.children) { if (s !== e && !s.inert && s.tagName !== 'SCRIPT') aussen.push(s); }
    for (const t of aussen) t.inert = an;
    if (!an) aussen = [];
  };
  const tafelAuf = (inhaltEl) => {
    tafel.replaceChildren(inhaltEl);
    tafel.setAttribute('aria-labelledby', 'dl-tafel-titel');
    tafel.hidden = false;
    r.root.classList.add('dl--tafel');
    for (const teil of [r.feld, r.kopf, r.seite]) teil.inert = true;
    if (!aussen.length) aussenSperren(true);
    tafel.scrollTop = 0;
  };
  const tafelZu = () => {
    tafel.hidden = true;
    tafel.replaceChildren();
    r.root.classList.remove('dl--tafel');
    for (const teil of [r.feld, r.kopf, r.seite]) teil.inert = false;
    aussenSperren(false);
  };
  // Jeder Schritt sagt in einem Satz, was die Gruppe jetzt tut
  const tafelInhalt = (klasse, titelText, tun, ...teile) => {
    const text = h('div', { class: 'dl-tafel-text' }, h('h2', { class: 'ms-frage', id: 'dl-tafel-titel', text: titelText }),
      ...(tun ? [h('p', { class: 'dl-tun', text: tun })] : []));
    const inhaltEl = h('div', { class: `dl-vorhang-inhalt ${klasse}${d.art ? ` dl-tafel--${d.art}` : ''}` },
      h('p', { class: 'dl-nummer' }, symbol('gruppe'), h('span', { text: 'Alle zusammen' })), text, ...teile);
    inhaltEl.prepend(vorleseKnopf(() => inhaltEl.querySelector('.dl-tafel-lesen') || inhaltEl, 'Alles vorlesen'));
    return inhaltEl;
  };

  // ---------- 1. Beide Seiten ----------
  function seitenZeigen() {
    stopVorlesen();
    zustand(r, 'seiten');
    const karten = d.seiten.karten.map((k) => bildKarte(k));
    const weiter = knopf('haupt', d.seiten.knopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true, on: { click: briefZeigen } });
    const inhaltEl = tafelInhalt('dl-tafel--seiten', d.seiten.titel, d.seiten.tun, h('div', { class: 'dl-seiten dl-tafel-lesen' }, ...karten), weiter);
    tafelAuf(inhaltEl);
    ansagen(r, `${d.seiten.titel}. ${d.seiten.tun || ''} ${d.seiten.karten.map((k) => `${k.name}: ${(k.zettel || []).join(', ')} ${k.kern} ${k.gruende.join(' ')}`).join(' ')}`);
    weiter.focus();
  }

  // ---------- 2. Brief eines Boten (Geheimwissen als Teil der Aufgabe, alle lesen ihn) ----------
  function briefZeigen() {
    stopVorlesen();
    zustand(r, 'brief');
    const b = d.brief;
    const brief = briefBlatt(b);
    const tun = kurzWeg ? a.briefTunKurz : b.tun;
    const weiter = knopf('haupt', kurzWeg ? d.beraten.knopf : b.knopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true, on: { click: kurzWeg ? () => zaehlenZeigen() : beratenZeigen } });
    tafelAuf(tafelInhalt('dl-tafel--brief', b.titel, tun, brief, weiter));
    ansagen(r, `${b.titel}. ${tun || ''} ${b.anrede} ${b.saetze.join(' ')} ${b.gruss}. ${b.vermerk || ''}`);
    weiter.focus();
  }

  // ---------- 3. Beraten ----------
  function beratenZeigen() {
    tafelZu();
    stopVorlesen();
    zustand(r, 'beraten');
    sprechtafel(r, { kicker: d.titel, frage: d.beraten.frage, saetze: d.beraten.saetze });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.beraten.knopf }), symbol('pfeil'));
    haupt.onclick = () => zaehlenZeigen();
    ansagen(r, `${d.beraten.frage} ${d.beraten.saetze.join(' ')}`);
    haupt.focus();
  }

  // ---------- 4. Gemeinsam entscheiden: Hände zählen oder ohne Zählen einigen ----------
  const wahlTeile = (w) => [
    ...(w.foto || w.bild ? [h('span', { class: 'dl-wahl-bild', html: w.foto ? foto(w.foto) : wahlbildSvg(w.bild) })] : []),
    h('span', { class: 'dl-wahl-kurz', text: w.kurz }),
    h('span', { class: 'dl-wahl-satz', text: w.satz }),
  ];
  /** Fehlt noch etwas, steht es sichtbar in der Arbeitszeile, nicht nur für Bildschirmleser. */
  const erinnern = (text) => {
    const zeile = tafel.querySelector('.dl-tun');
    if (zeile) { zeile.textContent = text; zeile.classList.add('dl-tun--wichtig'); }
    ansagen(r, text);
  };

  /** Hände zählen. gleich: Zahl der Hände je Seite aus der ersten Runde (0 = erste Runde). */
  function zaehlenZeigen(gleich = 0) {
    stopVorlesen();
    zustand(r, gleich ? 'gleichstand' : 'entscheiden');
    const stand = Object.fromEntries(d.wahl.map((w) => [w.id, 0]));
    const fertig = knopf('haupt', a.knopf, { symbolName: 'haken', 'data-hauptaktion': true, 'aria-disabled': 'true' });
    const karten = d.wahl.map((w) => {
      const zahl = h('span', { text: '0' });
      const weniger = knopf('rund', '', { symbolName: 'minus', label: `${w.kurz}: eine Hand weniger`, 'aria-disabled': 'true' });
      const mehr = knopf('rund', '', { symbolName: 'plus', label: `${w.kurz}: eine Hand mehr`, klasse: 'dl-mehr' });
      const setze = (n) => {
        stand[w.id] = Math.min(HAENDE_MAX, Math.max(0, n));
        zahl.textContent = String(stand[w.id]);
        weniger.setAttribute('aria-disabled', String(stand[w.id] === 0));
        fertig.setAttribute('aria-disabled', String(d.wahl.every((x) => stand[x.id] === 0)));
        ansagen(r, `${w.kurz}: ${haende(stand[w.id])}`);
      };
      const k = h('div', { class: `dl-wahl dl-wahl--${w.id} dl-wahl--zahl`, role: 'group', 'aria-label': w.kurz, 'data-wahl': w.id }, ...wahlTeile(w),
        h('div', { class: 'dl-zaehler' }, weniger, h('p', { class: 'dl-zaehler-zahl' }, symbol('hand'), zahl), mehr));
      // Antippen der Karte zählt auch eine Hand dazu
      k.addEventListener('click', (e) => { setze(stand[w.id] + (weniger.contains(e.target) ? -1 : 1)); });
      return k;
    });
    fertig.addEventListener('click', () => {
      const [x, y] = d.wahl.map((w) => stand[w.id]);
      if (x + y === 0) { erinnern(a.leer); karten[0].querySelector('.dl-mehr').focus(); return; }
      if (x === y && gleich) { einigenZeigen(true); return; }
      if (x === y) { zaehlenZeigen(x); return; }
      stimmen = stand;
      entscheidung = d.wahl[x > y ? 0 : 1].id;
      folgeZeigen();
    });
    const titel = gleich ? `${a.gleich} ${gleich} zu ${gleich}` : d.wahlFrage;
    const tun = gleich ? a.gleichTun : a.tun;
    const ohne = knopf('neben', a.ohne, { klasse: 'dl-ohne', on: { click: () => einigenZeigen(false) } });
    tafelAuf(tafelInhalt(`dl-vorhang-inhalt--wahl${gleich ? ' dl-tafel--gleich' : ''}`, titel, tun,
      h('div', { class: 'dl-wahlen dl-tafel-lesen' }, ...karten), h('div', { class: 'dl-fuss' }, fertig, ohne)));
    ansagen(r, `${titel}. ${tun} ${d.wahl.map((w) => `${w.kurz}: ${w.satz}`).join(' ')}`);
    karten[0].querySelector('.dl-mehr').focus();
  }

  /** Ohne Zählen: die Gruppe einigt sich und tippt eine Antwort an. nochmal: nach dem zweiten Gleichstand, dann ohne Weg zurück. */
  function einigenZeigen(nochmal) {
    stopVorlesen();
    zustand(r, 'einigen');
    let wahl = null;
    const karten = d.wahl.map((w, i) => h('button', {
      type: 'button', class: `dl-wahl dl-wahl--${w.id}`, role: 'radio', 'aria-checked': 'false', 'data-wahl': w.id, tabindex: i ? '-1' : '0',
    }, ...wahlTeile(w), h('span', { class: 'dl-wahl-haken', 'aria-hidden': 'true' }, symbol('haken'), h('span', { text: 'Gewählt' }))));
    const festlegen = knopf('haupt', d.wahlKnopf, { symbolName: 'haken', 'data-hauptaktion': true, 'aria-disabled': 'true' });
    const setze = (id, fokus = false) => {
      wahl = id;
      karten.forEach((k) => {
        const an = k.dataset.wahl === id;
        k.setAttribute('aria-checked', String(an));
        k.tabIndex = an ? 0 : -1;
        if (an && fokus) k.focus();
      });
      festlegen.removeAttribute('aria-disabled');
    };
    karten.forEach((k, i) => {
      k.addEventListener('click', () => setze(k.dataset.wahl));
      k.addEventListener('keydown', (e) => {
        if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); setze(karten[(i + 1) % 2].dataset.wahl, true); }
      });
    });
    festlegen.addEventListener('click', () => {
      if (!wahl) { erinnern('Tippt zuerst auf eine Karte.'); karten[0].focus(); return; }
      stimmen = null;
      entscheidung = wahl;
      folgeZeigen();
    });
    const titel = nochmal ? a.nochmal : d.wahlFrage;
    const tun = nochmal ? `${d.nochmalGleich} ${a.nochmalTun}` : d.wahlTun;
    const mit = nochmal ? [] : [knopf('neben', a.mit, { klasse: 'dl-ohne', on: { click: () => zaehlenZeigen() } })];
    tafelAuf(tafelInhalt(`dl-vorhang-inhalt--wahl${nochmal ? ' dl-tafel--gleich' : ''}`, titel, tun,
      h('div', { class: 'dl-wahlen dl-tafel-lesen', role: 'radiogroup', 'aria-labelledby': 'dl-tafel-titel' }, ...karten), h('div', { class: 'dl-fuss' }, festlegen, ...mit)));
    ansagen(r, `${titel}. ${tun} ${d.wahl.map((w) => `${w.kurz}: ${w.satz}`).join(' ')}`);
    karten[0].focus();
  }

  // ---------- 5. Folge im Bild mit dem Wort der Minderheit, dann die Auflösung ----------
  const gegenseite = () => d.wahl.find((w) => w.id !== entscheidung);
  function wortDerMinderheit() {
    if (!stimmen) return a.ohneZahl;
    const g = gegenseite();
    return stimmen[g.id] ? fuellen(a.minderheit, { haende: haende(stimmen[g.id]), kurz: g.kurz }) : a.alle;
  }

  /** Bild zur Wahl: Landkarte reißt oder bleibt ganz; Schilder und Schaukel bekommen ihren Platz. */
  function bildSetzen(wirklich) {
    if (!d.buehne) { karte.dataset.form = wirklich ? 'geschichte' : entscheidung === 'teilen' ? 'geteilt' : 'ganz'; return; }
    karte.dataset.form = wirklich ? 'geschichte' : 'folge';
    for (const s of karte.querySelectorAll('[data-ding]')) s.dataset.platz = wirklich ? 'beide' : s.dataset.ding === entscheidung ? 'haengt' : 'liegt';
    const schaukel = karte.querySelector('.dl-schaukel');
    if (schaukel) schaukel.dataset.platz = wirklich || entscheidung === d.wahl[0].id ? 'steht' : 'liegt';
  }

  function folgeZeigen() {
    tafelZu();
    zustand(r, 'folge');
    bildSetzen(false);
    if (stimmen) buehne.append(saeulen(d.wahl, stimmen));
    const folge = d.folge[entscheidung];
    const minder = wortDerMinderheit();
    sprechtafel(r, { kicker: d.titel, frage: folge[0], saetze: folge.slice(1), zusatz: h('p', { class: 'dl-wort' }, symbol('gruppe'), h('span', { text: minder })) });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.folgeKnopf }), symbol('pfeil'));
    haupt.onclick = wirklichZeigen;
    ansagen(r, `${folge.join(' ')} ${minder}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  function wirklichZeigen() {
    zustand(r, 'wirklich');
    bildSetzen(true);
    const stand = buehne.querySelector('.dl-stand');
    if (stand) stand.remove();
    // Am Ende klar, was die Gruppe gewählt hat und wie es wirklich war, zuletzt eine offene Frage statt eines Merksatzes
    const gewaehlt = (d.wahl.find((w) => w.id === entscheidung) || {}).kurz;
    const saetze = [fuellen(d.gewaehlt, { kurz: gewaehlt }), ...d.wirklich];
    sprechtafel(r, { kicker: d.titel, frage: d.wirklichTitel, saetze, zusatz: h('p', { class: 'dl-wort' }, symbol('gruppe'), h('span', { text: d.offen })) });
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    ansagen(r, `${d.wirklichTitel}. ${saetze.join(' ')} ${d.offen}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  async function einsammeln() {
    zustand(r, 'geschafft');
    haupt.onclick = null;
    const { karte: k, bild, wieder, weiter } = geschafftKarte(d.item, d.item.foto ? foto(d.item.foto) : AUFKLEBER[d.item.bild] || AUFKLEBER.karte, { nochmal: () => start(r.wirt, rohdaten), weiter: rohdaten.weiter });
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(...(weiter ? [wieder, weiter] : [wieder]));
    await belohnen(bild);
    const name = (id) => (d.wahl.find((w) => w.id === id) || {}).kurz || null;
    const gegen = gegenseite();
    melden(r.wirt, {
      ...d.item, spiel: d.art || 'dilemma',
      mehrheit: entscheidung ? { id: entscheidung, text: name(entscheidung) } : null,
      minderheit: gegen ? { id: gegen.id, text: gegen.kurz } : null,
    });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.${weiter ? ` ${weiter.textContent}.` : ''}`);
    (weiter || wieder).focus();
  }

  haupt.onclick = () => {
    if (r.root.dataset.zustand !== 'leer') return;
    seitenZeigen();
  };

  // ---------- Platz für die Karte ----------
  function ordnen() {
    if (!r.root.clientWidth || !r.root.clientHeight) return;
    const { oben, unten, links, rechts } = freieFlaeche(r, 10);
    const b = Math.max(0, rechts - links); const hh = Math.max(0, unten - oben);
    Object.assign(buehne.style, { left: `${links}px`, top: `${oben}px`, width: `${b}px`, height: `${hh}px` });
    // Obergrenze wächst ab 1440 px mit der Maßeinheit (--e)
    const e = window.swEinheit ? window.swEinheit() : 1;
    // Säulen unter dem Bild; ist die Bühne flach, stehen sie daneben
    const stand = buehne.querySelector('.dl-stand');
    const luecke = 16 * e;
    buehne.toggleAttribute('data-neben', Boolean(stand) && hh - stand.offsetHeight < 260 * e && b > 400 * e);
    const neben = buehne.hasAttribute('data-neben');
    const fuerBildB = stand && neben ? b - stand.offsetWidth - luecke : b;
    const fuerBildH = stand && !neben ? hh - stand.offsetHeight - 2 * luecke : hh;
    const kb = Math.max(0, Math.min(fuerBildB, fuerBildH * 4 / 3, 900 * e));
    buehne.style.setProperty('--dl-karte-b', `${kb}px`);
    buehne.style.setProperty('--dl-karte-n', `${kb}px`); // neben den Säulen gilt diese Breite auch am Handy quer (quer.css setzt --dl-karte-b fest)
    // Schrift im Bild nie unter 12 px: unter 400 px Kartenbreite wachsen Städte und Meißen im Bild mit (--lk-s = 410 / Breite, etwas
    // Rand über 12 px),
    // erst unter 240 px fallen sie weg; die Namen der Länder erst unter 220 px.
    karte.style.setProperty('--lk-s', String(Math.max(1, 410 / Math.max(kb, 1))));
    karte.toggleAttribute('data-klein', kb < 220);
    karte.toggleAttribute('data-ohne-staedte', kb < 240);
    karte.toggleAttribute('data-ohne-meissen', kb < 240);
  }
  const beobachter = new ResizeObserver(() => ordnen());
  beobachter.observe(r.root);
  beobachter.observe(r.seite);
  window.requestAnimationFrame(ordnen);
  if (ruhig()) r.root.classList.add('ms--ruhig');
  r.root.style.setProperty('--ms-dauer', `${DAUER}ms`);
  return { neu: () => start(r.wirt, rohdaten), ende: () => beobachter.disconnect() };
}
