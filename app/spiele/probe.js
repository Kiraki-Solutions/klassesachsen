// klasseSachsen · Seite zum Spielen der Minispiele ohne Station: ?spiel=schaetzfrage|puzzle|dilemma, ?variante=burgbrunnen,
// ?sprache=einfach, ?thema=thema2. Lädt das Modul wie die Station (start(el, daten)) und zählt Fundstücke nur in dieser Seite.
const SPIELE = ['schaetzfrage', 'puzzle', 'dilemma'];
const TITEL = { schaetzfrage: 'Grubenschacht', burgbrunnen: 'Burgbrunnen Stolpen', puzzle: 'Drei Herren auf einem Felsen', dilemma: 'Teilung 1485' };

const adresse = new URLSearchParams(window.location.search);
const spiel = SPIELE.includes(adresse.get('spiel')) ? adresse.get('spiel') : 'schaetzfrage';
const variante = adresse.get('variante') === 'burgbrunnen' ? 'burgbrunnen' : 'grubenschacht';
const einfach = adresse.get('sprache') === 'einfach';
const thema = document.documentElement.getAttribute('data-thema') || 'start';

function mitParam(href, schluessel, wert) {
  const u = new URL(href, window.location.href);
  const p = new URLSearchParams(u.search);
  if (einfach && schluessel !== 'sprache') p.set('sprache', 'einfach');
  if (wert === null) p.delete(schluessel); else p.set(schluessel, wert);
  return `?${p.toString()}`;
}

for (const a of document.querySelectorAll('.pr-wahl a')) {
  const aktiv = a.dataset.spiel === spiel && (a.dataset.variante || 'grubenschacht') === (spiel === 'schaetzfrage' ? variante : 'grubenschacht');
  if (aktiv) a.setAttribute('aria-current', 'page');
  if (einfach) a.href = mitParam(a.getAttribute('href'), 'sprache', 'einfach');
}
const sprachSchalter = document.querySelector('[data-sprache-schalter]');
const p = new URLSearchParams(window.location.search);
if (einfach) p.delete('sprache'); else p.set('sprache', 'einfach');
sprachSchalter.href = `?${p.toString()}`;
sprachSchalter.setAttribute('aria-pressed', String(einfach));
sprachSchalter.setAttribute('role', 'button');
// Kein Knopf „Winter“: das Erscheinungsbild stellt die SBG zentral ein; ?thema= bleibt für Aufnahmen.

// Demo-Schublade: gewählte Stufe markieren (Stufe wählt im Produkt nur die Lehrkraft)
const stufeJetzt = adresse.get('stufe') || (() => { try { return window.localStorage.getItem('klassesachsen-stufe'); } catch (fehler) { console.info('Stufe nicht lesbar', fehler.name); return null; } })() || '7-8'; // Beispielklasse 7b wie puzzle.js
for (const a of document.querySelectorAll('[data-stufe-link]')) {
  if (spiel === 'puzzle' && a.dataset.stufeLink === stufeJetzt) a.setAttribute('aria-current', 'true');
  if (einfach) a.href = mitParam(a.getAttribute('href'), 'sprache', 'einfach');
}
if (einfach) document.documentElement.dataset.sprache = 'einfach';
document.title = `${TITEL[spiel === 'schaetzfrage' ? (variante === 'burgbrunnen' ? 'burgbrunnen' : 'schaetzfrage') : spiel]} · Minispiele · klasseSachsen`;

const flaeche = document.querySelector('[data-minispiel-flaeche]');
const kopf = document.querySelector('.pr-kopf');

// Höhe des Spiels: passt es mit dem Kopf der Seite auf einen Bildschirm, dann so; sonst ganze Bildschirmhöhe (der Kopf rollt weg)
function hoeheSetzen() {
  const frei = window.innerHeight - kopf.offsetHeight - 28;
  const hoehe = frei >= 640 ? frei : Math.max(window.innerWidth < 700 ? 720 : 600, window.innerHeight - 16);
  flaeche.style.setProperty('--ms-hoehe', `${Math.round(Math.min(hoehe, 1100))}px`);
}
hoeheSetzen();
window.addEventListener('resize', hoeheSetzen);
const meldung = document.querySelector('[data-meldung]');
const zahl = document.querySelector('[data-sammlung-zahl]');
let fundstuecke = 0;

flaeche.addEventListener('minispiel-fertig', (e) => {
  const item = (e.detail && e.detail.item) || {};
  fundstuecke += 1;
  zahl.hidden = false;
  zahl.textContent = String(fundstuecke);
  meldung.textContent = item.name ? `${item.name} liegt jetzt in eurer Sammlung.` : '';
});

import(`./${spiel}.js`).then((m) => {
  const stufe = ['4-6', '7-8'].includes(adresse.get('stufe')) ? adresse.get('stufe') : undefined;
  m.start(flaeche, { variante, sprache: einfach ? 'einfach' : 'standard', thema, stufe });
}).catch((grund) => {
  console.warn('Minispiel nicht geladen', grund);
  meldung.textContent = 'Das Minispiel lädt gerade nicht. Ladet die Seite neu.';
});
