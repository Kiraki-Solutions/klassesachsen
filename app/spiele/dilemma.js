// klasseSachsen · Minispiel „Teilung 1485“ (I2, Albrechtsburg Meißen): gemeinsam beraten und entscheiden an einem Tablet.
// Ablauf: Lage → beide Seiten als große Bildkarten (Rat von Ernst: teilen, Rat von Albrecht: Land bleibt ganz, je mit Grund) →
// Brief eines Boten mit dem Geheimwissen → die Gruppe berät → entscheidet gemeinsam → Folge auf der Karte → „So war es wirklich“.
// Keine Rollen je Kind (LV 09.12. Z. 677–679): niemand bekommt eine Rolle zugewiesen, wer welche Seite vertritt, ergibt sich
// im Gespräch. Darum kein Weitergeben, kein Verdecken, kein Raten; alles darf vorgelesen werden, auch vom Bildschirmleser über den
// Lautsprecher. Gespeichert wird nichts.
// An die Station geht nur die Entscheidung der Gruppe (mehrheit) und die Gegenseite (minderheit), wie bisher.
// Schnittstelle: start(el, daten) · Ende: "minispiel-fertig".
import {
  h, symbol, knopf, rahmen, zustand, ansagen, sprechtafel, werIstDran, vorleseKnopf, belohnen, melden, geschafftKarte,
  ruhig, DAUER, fehltZustand, inhalt, freieFlaeche, stopVorlesen,
} from './gemeinsam.js';
import { DILEMMA } from './inhalte.js';
import { AUFKLEBER, landkarteSvg, wahlbildSvg, rolleSvg } from './bilder.js';

export function start(el, daten = {}) {
  const d = inhalt(DILEMMA, daten);
  const ok = Array.isArray(d.wahl) && d.wahl.length === 2 && d.folge && d.wahl.every((w) => d.folge[w.id])
    && d.seiten && Array.isArray(d.seiten.karten) && d.seiten.karten.length === 2 && d.brief && Array.isArray(d.brief.saetze);
  if (!ok) return fehltZustand(el, 'Teilung 1485');
  return bauen(el, d, daten);
}

/** Große Bildkarte einer Seite oder des Briefs: Bild, Name, Kernsatz (3–5 Wörter), Gründe klein darunter. */
function bildKarte({ id, name, bild, kern, gruende }) {
  return h('article', { class: `dl-seite dl-seite--${id}` },
    h('div', { class: 'dl-seite-bild', html: rolleSvg(bild) }),
    h('div', { class: 'dl-seite-text' },
      h('h3', { class: 'dl-seite-name', text: name }),
      h('p', { class: 'dl-seite-kern' }, symbol('haken'), h('span', { text: kern })),
      ...gruende.map((t) => h('p', { class: 'dl-seite-grund', text: t }))));
}

function bauen(el, d, rohdaten) {
  const r = rahmen(el, { art: 'dilemma', titel: d.titel, kicker: d.kicker });
  const buehne = h('div', { class: 'dl-buehne' });
  const karte = h('figure', { class: 'dl-karte' }, h('div', { class: 'dl-karte-bild', html: landkarteSvg() }));
  buehne.append(karte);
  r.feld.append(buehne);

  let entscheidung = null;

  const wer = werIstDran(r);
  wer.setze('Alle zusammen');
  r.sprech.prepend(vorleseKnopf(() => r.sprechInhalt, 'Text vorlesen'));

  // ---------- Leiste: Hauptaktion und Bildzeile der Karte (wie beim Puzzle, R2 Nr. 20) ----------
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
  const tafelInhalt = (klasse, titelText, ...teile) => {
    const text = h('div', { class: 'dl-tafel-text' }, h('h2', { class: 'ms-frage', id: 'dl-tafel-titel', text: titelText }));
    const inhaltEl = h('div', { class: `dl-vorhang-inhalt ${klasse}` },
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
    const inhaltEl = tafelInhalt('dl-tafel--seiten', d.seiten.titel, h('div', { class: 'dl-seiten dl-tafel-lesen' }, ...karten), weiter);
    tafelAuf(inhaltEl);
    ansagen(r, `${d.seiten.titel}. ${d.seiten.karten.map((k) => `${k.name}: ${k.kern} ${k.gruende.join(' ')}`).join(' ')}`);
    weiter.focus();
  }

  // ---------- 2. Brief eines Boten (Geheimwissen als Teil der Aufgabe, alle lesen ihn) ----------
  function briefZeigen() {
    stopVorlesen();
    zustand(r, 'brief');
    const b = d.brief;
    const brief = bildKarte({ id: 'bote', name: b.name, bild: b.bild, kern: b.kern, gruende: b.saetze });
    brief.classList.add('dl-tafel-lesen');
    const weiter = knopf('haupt', b.knopf, { symbolName: 'pfeil', symbolRechts: true, 'data-hauptaktion': true, on: { click: beratenZeigen } });
    tafelAuf(tafelInhalt('dl-tafel--brief', b.titel, brief, weiter));
    ansagen(r, `${b.titel}. ${b.name}. ${b.kern} ${b.saetze.join(' ')}`);
    weiter.focus();
  }

  // ---------- 3. Beraten ----------
  function beratenZeigen() {
    tafelZu();
    stopVorlesen();
    zustand(r, 'beraten');
    sprechtafel(r, { kicker: d.titel, frage: d.beraten.frage, saetze: d.beraten.saetze });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.beraten.knopf }), symbol('pfeil'));
    haupt.onclick = entscheidenZeigen;
    ansagen(r, `${d.beraten.frage} ${d.beraten.saetze.join(' ')}`);
    haupt.focus();
  }

  // ---------- 4. Gemeinsam entscheiden ----------
  function entscheidenZeigen() {
    stopVorlesen();
    zustand(r, 'entscheiden');
    let wahl = null;
    const karten = d.wahl.map((w) => h('button', {
      type: 'button', class: `dl-wahl dl-wahl--${w.id}`, role: 'radio', 'aria-checked': 'false', 'data-wahl': w.id, tabindex: w === d.wahl[0] ? '0' : '-1',
    }, h('span', { class: 'dl-wahl-bild', html: wahlbildSvg(w.bild) }),
    h('span', { class: 'dl-wahl-kurz', text: w.kurz }),
    h('span', { class: 'dl-wahl-satz', text: w.satz }),
    h('span', { class: 'dl-wahl-haken', 'aria-hidden': 'true' }, symbol('haken'), h('span', { text: 'Gewählt' }))));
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
      if (!wahl) { karten[0].focus(); ansagen(r, 'Tippt zuerst auf eine Karte.'); return; }
      entscheidung = wahl;
      folgeZeigen();
    });
    const gruppe = h('div', { class: 'dl-wahlen dl-tafel-lesen', role: 'radiogroup', 'aria-labelledby': 'dl-tafel-titel' }, ...karten);
    tafelAuf(tafelInhalt('dl-vorhang-inhalt--wahl', d.wahlFrage, gruppe, festlegen));
    ansagen(r, `${d.wahlFrage} ${d.wahl.map((w) => `${w.kurz}: ${w.satz}`).join(' ')}`);
    karten[0].focus();
  }

  // ---------- 5. Folge auf der Karte, dann: So war es wirklich ----------
  function folgeZeigen() {
    tafelZu();
    zustand(r, 'folge');
    karte.dataset.form = entscheidung === 'teilen' ? 'geteilt' : 'ganz';
    const folge = d.folge[entscheidung];
    sprechtafel(r, { kicker: d.titel, frage: folge[0], saetze: folge.slice(1) });
    haupt.replaceChildren(h('span', { class: 'ms-knopf-text', text: d.folgeKnopf }), symbol('pfeil'));
    haupt.onclick = wirklichZeigen;
    ansagen(r, folge.join(' '));
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  function wirklichZeigen() {
    zustand(r, 'wirklich');
    karte.dataset.form = 'geschichte';
    sprechtafel(r, { kicker: d.titel, frage: d.wirklichTitel, saetze: d.wirklich });
    haupt.replaceChildren(symbol('beutel'), h('span', { class: 'ms-knopf-text', text: 'Fundstück einsammeln' }));
    haupt.onclick = einsammeln;
    ansagen(r, `${d.wirklichTitel}. ${d.wirklich.join(' ')}`);
    window.requestAnimationFrame(ordnen);
    haupt.focus();
  }

  async function einsammeln() {
    zustand(r, 'geschafft');
    haupt.onclick = null;
    const { karte: k, bild, wieder } = geschafftKarte(d.item, AUFKLEBER[d.item.bild] || AUFKLEBER.karte, { nochmal: () => start(r.wirt, rohdaten) });
    sprechtafel(r, { kicker: 'Neu in eurer Sammlung', frage: '', saetze: [], zusatz: k });
    knoepfe.replaceChildren(wieder);
    await belohnen(bild);
    const name = (id) => (d.wahl.find((w) => w.id === id) || {}).kurz || null;
    const gegen = d.wahl.find((w) => w.id !== entscheidung);
    melden(r.wirt, {
      ...d.item, spiel: 'dilemma',
      mehrheit: entscheidung ? { id: entscheidung, text: name(entscheidung) } : null,
      minderheit: gegen ? { id: gegen.id, text: gegen.kurz } : null,
    });
    ansagen(r, `${d.item.name} ist jetzt in eurer Sammlung.`);
    wieder.focus();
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
    const kb = Math.max(0, Math.min(b, hh * 4 / 3, 900));
    buehne.style.setProperty('--dl-karte-b', `${kb}px`);
    // Schrift im Bild nie unter 12 px (R2 Nr. 20): unter 400 px Kartenbreite wachsen Städte und Meißen im Bild mit (--lk-s = 410 / Breite, etwas Rand über 12 px),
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
