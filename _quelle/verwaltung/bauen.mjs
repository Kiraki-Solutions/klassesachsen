// klasseSachsen · Erzeuger der Arbeitsansichten (Für Lehrkräfte, Redaktion).
// Reihenfolge: node _quelle/bauen.mjs && node _quelle/verwaltung/bauen.mjs && node _quelle/bildbeitrag/bauen.mjs
// Überschreibt app/lehrkraft*.html und app/redaktion*.html; Kopf und Fuß kommen aus der von _quelle/bauen.mjs erzeugten redaktion.html.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { CODES, ORTE } from './daten.mjs';
import { ORTE as SW_ORTE } from '../spielwelt/daten.mjs';
import { lehrkraftBauen } from './lehrkraft.mjs';
import { redaktionInhaltBauen } from './redaktion-inhalt.mjs';
import { redaktionPflegeBauen } from './redaktion-pflege.mjs';
import { redaktionBetriebBauen } from './redaktion-betrieb.mjs';

const require = createRequire(import.meta.url);
const QRCode = require('qrcode');
const BASIS = 'https://kirakisolutions.com/klassesachsen/app/';

async function qrSvg(text, beschriftung) {
  const roh = await QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1A171B', light: '#FFFFFF' } });
  return roh.replace('<svg ', `<svg class="vw-qr" width="96" height="96" role="img" aria-label="${beschriftung}" focusable="false" `).replace(/\n/g, '');
}

const qr = {};
for (const c of CODES) qr[c] = await qrSvg(`${BASIS}index.html?code=${c}`, `QR-Code für Gruppe ${c}`);
/* Orts-QR öffnet die Seite des Orts (Burg: Burgkarte, sonst erste Station) und bestätigt ihn über ?ortcode= (spielwelt/ortpruefung.js,
   station.js); so funktioniert er auch mit der Kamera-App des Geräts, wo der Browser keinen eigenen Scanner kann (iPhone, iPad) */
const ortSeite = (id) => { const o = SW_ORTE.find((x) => x.id === id) || {}; return o.ebene || (o.station === 'grubenschacht' ? 'station.html' : `station-${o.station}.html`); };
for (const o of ORTE) qr[o.code] = await qrSvg(`${BASIS}${ortSeite(o.id)}?ortcode=${o.code}`, `QR-Code für ${o.name}, Code ${o.code}`);

// Demo-Codeliste für die Startseite (start.js prüft den eingegebenen Code dagegen); Quelle: CODES in daten.mjs
writeFileSync(new URL('../../app/spielwelt/gruppencodes.json', import.meta.url), `${JSON.stringify({ codes: CODES })}\n`);

const dateien = [...lehrkraftBauen(qr), ...redaktionInhaltBauen(qr), ...redaktionPflegeBauen(), ...redaktionBetriebBauen()];
console.log(`Arbeitsansichten geschrieben: ${dateien.length}\n${dateien.join('\n')}`);
