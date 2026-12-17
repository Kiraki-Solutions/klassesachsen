// klasseSachsen · Spieltexte je Bildschirm messen (Wegwerf-Prüfcode, nicht Teil der App).
// Setzt jeden Bildschirm der drei Minispiele aus app/spiele/inhalte.js so zusammen, wie die Spiele ihn zeigen (Tafel, Knöpfe,
// Rückmeldungen, Fundstück), schreibt je Fassung und Bildschirm eine Textdatei und misst sie mit der Lese-Ampel
// (Prototyp/docs/skripte/lesbarkeit.py, --ziel spiel bzw. einfach, --nur-saetze: Knopfbeschriftungen zählen nicht als Satz).
// Zählt zusätzlich die sichtbaren Wörter je Bildschirm (Ziel T1: höchstens etwa 40).
// Aufruf aus der Repo-Wurzel: node _quelle/spiele/texte_messen.mjs "<Arbeitsordner>" <zielordner>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { SCHAETZFRAGE, PUZZLE, DILEMMA } from '../../app/spiele/inhalte.js';
import { inhalt, fuellen, mischen } from '../../app/spiele/gemeinsam.js';

const [vergabe, ziel = 'texte'] = process.argv.slice(2);
if (!vergabe) { console.error('Aufruf: texte_messen.mjs <Arbeitsordner> <zielordner>'); process.exit(2); }
const SKRIPT = join(vergabe, 'Prototyp', 'docs', 'skripte', 'lesbarkeit.py');

function geschafft(d) {
  return ['Neu in eurer Sammlung', d.item.name, ...d.item.saetze, 'Noch mal spielen'];
}

function schaetz(d) {
  const t = d.rueck;
  const b = {};
  b['1-aufgabe'] = [d.kicker, d.frage, ...d.anleitung, 'Alle zusammen', 'Schätzung abgeben'];
  b['2-tipp'] = [d.kicker, d.frage, d.anleitung[d.anleitung.length - 2], d.tipp.join(' '), 'Alle zusammen', 'Schätzung abgeben'];
  b['3-einig'] = [d.kicker, t.einigFrage, fuellen(t.einigSatz, { wert: 25 }), 'Noch ändern', 'Ja, abgeben'];
  const faelle = [['genau', d.loesung], ['knapp', d.loesung - 2], ['zu-flach-weit', d.min + 2], ['zu-tief-weit', d.max]];
  for (const [name, s] of faelle) {
    const diff = d.loesung - s;
    const abstand = Math.abs(diff);
    const anteil = abstand / (d.max - d.min);
    const titel = abstand === 0 ? t.genau : anteil <= 0.05 ? t.ganzKnapp : anteil <= 0.15 ? t.nah : anteil <= 0.3 ? t.richtung : diff > 0 ? t.weitTiefer : t.weitFlacher;
    const satz = abstand === 0 ? '' : fuellen(diff > 0 ? t.tiefer : t.flacher, { abstand });
    b[`4-aufloesung-${name}`] = [d.titel, titel, satz, ...d.aufloesung, 'Fundstück einsammeln'].filter(Boolean);
  }
  b['5-geschafft'] = geschafft(d);
  return b;
}

function puzzleStufe(d) {
  const b = {};
  const name = d.stufenName;
  b['1-aufgabe'] = [d.kicker, d.frage, ...d.anleitung, 'Wer ist dran?', 'Stufe', 'Klasse 4–6', 'Klasse 7–8',
    ...d.teile.filter((t) => !(d.vorgelegt || []).includes(t.id)).map((t) => t.name)];
  d.teile.forEach((t) => { b[`2-passt-${t.id}`] = [d.kicker, d.frage, ...t.richtig, ...d.teile.map((x) => x.name)]; });
  b['3-noch-nicht-1'] = [d.kicker, d.frage, ...d.falsch, ...d.teile.map((x) => x.name)];
  d.teile.forEach((t) => {
    b[`3-noch-nicht-2-${t.id}`] = [d.kicker, d.frage, d.falsch[0], t.tipps[0], ...d.teile.map((x) => x.name)];
    b[`3-noch-nicht-3-${t.id}`] = [d.kicker, d.frage, t.tipps[1], ...d.teile.map((x) => x.name)];
  });
  b['4-aufloesung'] = [d.titel, d.aufloesungTitel, ...d.aufloesung, 'Fundstück einsammeln'];
  b['5-geschafft'] = geschafft(d);
  return Object.fromEntries(Object.entries(b).map(([k, v]) => [`${name}-${k}`, v]));
}

function puzzle(roh) {
  const { stufen, ...grund } = roh;
  const b = {};
  for (const [id, st] of Object.entries(stufen)) Object.assign(b, puzzleStufe({ ...mischen(grund, st), stufenName: id }));
  return b;
}

function dilemma(d) {
  const b = {};
  b['1-aufgabe'] = [d.kicker, d.frage, ...d.einstieg, d.startKnopf];
  b['2-seiten'] = ['Alle zusammen', d.seiten.titel, ...d.seiten.karten.flatMap((k) => [k.name, k.kern, ...k.gruende]), d.seiten.knopf];
  b['3-brief'] = ['Alle zusammen', d.brief.titel, d.brief.name, d.brief.kern, ...d.brief.saetze, d.brief.knopf];
  b['4-beraten'] = [d.titel, d.beraten.frage, ...d.beraten.saetze, d.beraten.knopf];
  b['5-entscheiden'] = ['Alle zusammen', d.wahlFrage, ...d.wahl.flatMap((w) => [w.kurz, w.satz]), d.wahlKnopf];
  for (const id of ['teilen', 'zusammen']) b[`6-folge-${id}`] = [d.titel, ...d.folge[id], d.folgeKnopf];
  b['7-wirklich'] = [d.titel, d.wirklichTitel, ...d.wirklich, 'Fundstück einsammeln'];
  b['8-geschafft'] = geschafft(d);
  return b;
}

const SPIELE = [
  ['grubenschacht', (f) => schaetz(inhalt(SCHAETZFRAGE.grubenschacht, { sprache: f }))],
  ['stolpen', (f) => schaetz(inhalt(SCHAETZFRAGE.burgbrunnen, { sprache: f }))],
  ['puzzle', (f) => puzzle(inhalt(PUZZLE, { sprache: f }))],
  ['dilemma', (f) => dilemma(inhalt(DILEMMA, { sprache: f }))],
];

const woerter = (zeilen) => zeilen.join(' ').split(/\s+/).filter((w) => /[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;
const ergebnis = [];
let rot = 0;
for (const [fassung, zielAmpel] of [['standard', 'spiel'], ['einfach', 'einfach']]) {
  const ordner = join(ziel, fassung);
  mkdirSync(ordner, { recursive: true });
  for (const [spiel, bauen] of SPIELE) {
    const bildschirme = bauen(fassung);
    // alle Sätze des Spiels in einer Datei (Ampel über das ganze Spiel) und je Bildschirm die Wortzahl
    const alleSaetze = [...new Set(Object.values(bildschirme).flat())];
    const datei = join(ordner, `${spiel}.txt`);
    writeFileSync(datei, `${alleSaetze.join('\n')}\n`);
    for (const [name, zeilen] of Object.entries(bildschirme)) writeFileSync(join(ordner, `${spiel}-${name}.txt`), `${zeilen.join('\n')}\n`);
    const lauf = spawnSync('python', ['-I', '-X', 'utf8', SKRIPT, '--ziel', zielAmpel, '--nur-saetze', '--json', datei], { encoding: 'utf8' });
    let messung = null;
    try { messung = JSON.parse(lauf.stdout); } catch { messung = { roh: lauf.stdout.slice(0, 400), fehler: lauf.stderr.slice(0, 400) }; }
    const wz = Object.fromEntries(Object.entries(bildschirme).map(([n, z]) => [n, woerter(z)]));
    const zuViel = Object.entries(wz).filter(([, n]) => n > 40);
    if (lauf.status !== 0) rot += 1;
    ergebnis.push({ fassung, spiel, exit: lauf.status, messung, woerter: wz, ueber40: zuViel });
    const m = messung && !messung.roh ? Object.values(messung)[0] : messung;
    const kurz = m && m.ampel ? ['woerter_je_satz', 'laengster_satz', 'lix', 'wstf1', 'amstad'].map((k) => `${k} ${m[k]} ${m.ampel[k]}`).join(', ') : JSON.stringify(m).slice(0, 300);
    console.log(`${fassung.padEnd(8)} ${spiel.padEnd(14)} Exit ${lauf.status} · ${kurz} · Wörter max ${Math.max(...Object.values(wz))}${zuViel.length ? ` (über 40: ${zuViel.map(([n, w]) => `${n} ${w}`).join(', ')})` : ''}`);
  }
}
writeFileSync(join(ziel, 'messung.json'), JSON.stringify(ergebnis, null, 1));
console.log(rot ? `NICHT GRÜN: ${rot}` : 'ALLE GRÜN');
process.exit(rot ? 1 : 0);
