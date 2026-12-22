// klasseSachsen · Vorlesen in den Minispielen: runder Knopf je Textbereich, das gesprochene Wort leuchtet mit.
// Zuerst die vorab erzeugten Aufnahmen (stil/vorlese-ton.js, KI-Stimme; je Absatz eine Datei, nacheinander gespielt); fehlt für einen
// Absatz die Aufnahme (Satz mit Zahl aus dem Spiel, neuer Text), liest die Stimme des Geräts den ganzen Bereich.
// Tempo aus den Einstellungen der Gruppe („vorlesetempo“: langsam 0,8, normal 1, schnell 1,2). Schnittstelle über gemeinsam.js.

import { h, knopf, symbol } from './gemeinsam.js';

const einstellungen = () => (window.klasseSachsenEinstellungen ? window.klasseSachsenEinstellungen.lesen() : null);
const RATE = { langsam: 0.8, normal: 1, schnell: 1.2 };
let laufend = null;

export function stopVorlesen() {
  if (laufend) {
    laufend.ende();
    laufend = null;
  }
}

function woerterVorbereiten(container) {
  const woerter = [];
  let text = '';
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const knoten = [];
  while (walker.nextNode()) knoten.push(walker.currentNode);
  for (const k of knoten) {
    if (!k.nodeValue.trim() || k.parentElement.closest('.ms-wort, .ms-sr')) continue;
    const frag = document.createDocumentFragment();
    for (const stueck of k.nodeValue.split(/(\s+)/)) {
      if (!stueck) continue;
      if (/^\s+$/.test(stueck)) { frag.append(stueck); continue; }
      const span = h('span', { class: 'ms-wort', text: stueck });
      frag.append(span);
    }
    k.replaceWith(frag);
  }
  for (const span of container.querySelectorAll('.ms-wort')) {
    // verborgene Teile (z. B. die Auflösung, solange der Eimer fällt) nicht vorlesen, auch nicht per Tastatur
    if (span.checkVisibility && !span.checkVisibility({ visibilityProperty: true })) continue;
    // Sätze mit Zahlen aus dem Spiel (z. B. „Ihr habt 4 Sekunden gebraucht.“) haben keine Aufnahme: sie stehen da, werden aber nicht vorgelesen,
    // damit der übrige Text mit der KI-Stimme läuft statt ganz mit der Gerätestimme (Durchlauf 21.12.2026, Bruch 1)
    if (span.closest('[data-nicht-vorlesen]')) continue;
    if (text && !text.endsWith(' ')) text += ' ';
    woerter.push({ start: text.length, span });
    text += span.textContent;
    if (/[.!?:]$/.test(span.textContent) && !span.nextSibling) text += ' ';
  }
  return { text, woerter };
}

/** Gerätestimme (speechSynthesis) mit Wortgrenzen; Rückfall, wenn eine Aufnahme fehlt oder nicht lädt. */
function geraetSprechen(text, woerter, markiere, fertig) {
  const u = new window.SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  const e = einstellungen();
  u.rate = RATE[e ? e.vorlesetempo : 'normal'] || 1;
  u.onboundary = (ev) => {
    if (ev.name && ev.name !== 'word') return;
    let treffer = null;
    for (const w of woerter) { if (w.start <= ev.charIndex) treffer = w; else break; }
    markiere(treffer && treffer.span);
  };
  u.onend = fertig;
  u.onerror = fertig;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/** Runder Vorlese-Knopf für einen Textbereich (Funktion, die das Element liefert). */
export function vorleseKnopf(holeZiel, label = 'Vorlesen') {
  const k = knopf('rund', '', { symbolName: 'laut', label, 'aria-pressed': 'false', klasse: 'ms-vorlesen' });
  const kannSprechen = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  if (!kannSprechen && !window.klasseSachsenTon) {
    k.setAttribute('aria-disabled', 'true');
    k.title = 'Vorlesen ist auf diesem Gerät nicht verfügbar';
  }
  k.addEventListener('click', () => {
    const warAn = laufend && laufend.knopf === k;
    stopVorlesen();
    if (warAn) return;
    const ziel = holeZiel();
    if (!ziel) return;
    const { text, woerter } = woerterVorbereiten(ziel);
    let aktiv = null;
    const markiere = (span) => { if (aktiv) aktiv.classList.remove('ms-wort--an'); aktiv = span; if (span) span.classList.add('ms-wort--an'); };
    let ton = null;
    let spricht = false;
    let vorbei = false;
    // einmal je Vorlesen: ein spätes onend der abgebrochenen Gerätestimme darf das nächste Vorlesen nicht abbrechen
    const ende = () => {
      if (vorbei) return;
      vorbei = true;
      if (ton) { ton.stopp(); ton = null; }
      markiere(null); k.setAttribute('aria-pressed', 'false'); k.replaceChildren(symbol('laut'));
      if (spricht) window.speechSynthesis.cancel();
    };
    const meins = { knopf: k, ende, tempo: (t) => { if (ton) ton.tempo(t); } };
    const fertig = () => { if (laufend === meins) laufend = null; ende(); };
    const geraet = () => { if (!kannSprechen) { fertig(); return; } spricht = true; geraetSprechen(text, woerter, markiere, fertig); };
    const T = window.klasseSachsenTon;
    const e = einstellungen();
    ton = T ? T.spielen(T.teile(ziel, woerter.map((w) => w.span)), {
      tempo: e ? e.vorlesetempo : 'normal',
      markiere,
      ende: () => { ton = null; fertig(); },
      fehler: () => { ton = null; if (laufend === meins) geraet(); },
    }) : null;
    if (!ton && !kannSprechen) return;
    laufend = meins;
    k.setAttribute('aria-pressed', 'true');
    k.replaceChildren(symbol('stopp'));
    if (!ton) geraet();
  });
  return k;
}

/* Tempo aus den Einstellungen gilt sofort, auch beim laufenden Vorlesen einer Aufnahme */
document.addEventListener('einstellungen-geaendert', (ev) => {
  if (ev.detail && ev.detail.name === 'vorlesetempo' && laufend && laufend.tempo) laufend.tempo(ev.detail.wert);
});
