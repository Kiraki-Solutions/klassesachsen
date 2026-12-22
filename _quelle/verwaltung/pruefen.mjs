// klasseSachsen · Teil C: Messung, Bedienprobe und Aufnahmen der Arbeitsansichten (Lehrkraft, Redaktion).
// Aufruf (Repo-Wurzel):
// node _quelle/verwaltung/pruefen.mjs <zielordner> [--ohne-bilder]
// Eigener kleiner Dateiserver mit derselben CSP wie die Seite (script-src 'self'), kein Dev-Server nötig.
// Messung je Ansicht bei 1440, 820, 390, 320 px: Konsole leer, kein waagrechter Überlauf, Bilder laden,
// Bedienteile ≥ 44 px (ab 820 px abwärts), Schrift ≥ 12 px. Danach Bedienproben je Ansicht (Fehler- und Erfolgszustand,
// Tastatur) und Aufnahmen beider Themen am Computer (1440 × 900) und Handy (390 × 844). Druck und Vorlesen sind abgefangen.
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const APP = fileURLToPath(new URL('../../app/', import.meta.url));
const args = process.argv.slice(2);
const ZIEL = args.find((a) => !a.startsWith('--')) || 'shots-verwaltung';
const OHNE_BILDER = args.includes('--ohne-bilder');
const NUR = args.includes('--nur') ? args[args.indexOf('--nur') + 1] : null;
const NUR_BILDER = args.includes('--nur-bilder') ? args[args.indexOf('--nur-bilder') + 1].split(',') : null; // nur Aufnahmen dieser Seiten // nur die Proben dieser Seite, ohne Messung und Bilder
mkdirSync(ZIEL, { recursive: true });

const SEITEN = ['lehrkraft', 'lehrkraft-lernziele', 'lehrkraft-gruppen', 'lehrkraft-freigabe', 'redaktion', 'redaktion-orte', 'redaktion-ort-albrechtsburg',
  'redaktion-ort-stolpen', 'redaktion-ort-pillnitz', 'redaktion-import', 'redaktion-items', 'redaktion-gestaltung',
  'redaktion-bildbeitraege', 'redaktion-betrieb', 'redaktion-rollen', 'redaktion-auswertung'];
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self'";

// Eigene Seiten frisch bauen und im Speicher festhalten: andere Teile bauen parallel und setzen sie sonst mitten im Lauf zurück
await import('./bauen.mjs');
const STAND = new Map(SEITEN.map((s) => [s + '.html', readFileSync(join(APP, s + '.html'))]));
for (const [n, b] of STAND) if (!b.includes('<!--vw-->')) throw new Error(n + ' ohne Arbeitsansicht: Bau überschrieben');
const server = createServer((req, res) => {
  const pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/klassesachsen\/app\//, '');
  if (STAND.has(pfad)) { res.writeHead(200, { 'Content-Type': MIME['.html'], 'Content-Security-Policy': CSP, 'Cache-Control': 'no-store' }); res.end(STAND.get(pfad)); return; }
  const datei = join(APP, pfad || 'index.html');
  if (!datei.startsWith(APP) || !existsSync(datei) || statSync(datei).isDirectory()) { res.writeHead(404); res.end('fehlt'); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(datei)] || 'application/octet-stream', 'Content-Security-Policy': CSP, 'Cache-Control': 'no-store' });
  res.end(readFileSync(datei));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASIS = `http://127.0.0.1:${server.address().port}/klassesachsen/app/`;

const CHROMIUM = process.env.CHROMIUM_PFAD || undefined;
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const BREITEN = [{ b: 1440, h: 900 }, { b: 820, h: 1180, touch: true }, { b: 390, h: 844, touch: true }, { b: 320, h: 640, touch: true }];
const ABFANG = () => {
  window.__druck = 0; window.print = () => { window.__druck += 1; };
  if (window.speechSynthesis) { window.speechSynthesis.speak = () => { window.__sprache = 1; }; }
};
const befunde = [], proben = [];
const befund = (seite, breite, art, text) => befunde.push({ seite, breite, art, text });

async function kontext(g, thema = 'start') {
  const ctx = await browser.newContext({ viewport: { width: g.b, height: g.h }, isMobile: !!g.touch, hasTouch: !!g.touch,
    deviceScaleFactor: g.b <= 820 ? 2 : 1, acceptDownloads: true, reducedMotion: 'reduce' });
  await ctx.addInitScript(ABFANG);
  await ctx.addInitScript((t) => { try { localStorage.setItem('klassesachsen-thema', t); } catch (e) { /* privat */ } }, thema);
  return ctx;
}
async function oeffnen(ctx, seite, meldungen, zusatz = '') {
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  page.on('console', (m) => { if (m.type() === 'error') meldungen.push('Konsole: ' + m.text()); });
  page.on('pageerror', (e) => meldungen.push('Skriptfehler: ' + e.message));
  await page.goto(`${BASIS}${seite}.html${zusatz}`, { waitUntil: 'networkidle', timeout: 30000 }); // Laden darf unter Last dauern, Klicks nicht
  return page;
}

/* ---------- 1 · Messung je Ansicht und Breite ---------- */
async function messen(seite, g) {
  const ctx = await kontext(g), meldungen = [];
  const page = await oeffnen(ctx, seite, meldungen);
  const m = await page.evaluate(async (breit) => {
    const sicht = (e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('dialog:not([open]), [hidden], .sr');
    const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const iw = document.documentElement.clientWidth, aus = { ueberlauf: [], klein: [], schrift: [], bilder: [] };
    if (document.documentElement.scrollWidth > iw + 1) {
      aus.ueberlauf = [...document.querySelectorAll('body *')].filter((e) => sicht(e) && e.getBoundingClientRect().right > iw + 1
        && ![...document.querySelectorAll('*')].some((v) => v !== e && v.contains(e) && /auto|scroll|hidden|clip/.test(getComputedStyle(v).overflowX)))
        .slice(0, 4).map((e) => name(e) + ' rechts ' + Math.round(e.getBoundingClientRect().right) + ' „' + e.textContent.trim().slice(0, 24) + '“');
      if (!aus.ueberlauf.length) aus.ueberlauf = ['Seite ' + document.documentElement.scrollWidth + ' > ' + iw];
    }
    if (breit <= 820) {
      for (const e of document.querySelectorAll('main a[href], main button, main input:not([type=hidden]), main select, main textarea, main summary, main [role=radio], main [tabindex="0"]')) {
        if (!sicht(e) && !(e.matches('input') && e.closest('label') && sicht(e.closest('label')))) continue;
        if (e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.closest('p, li, td, dd')) continue; // Textlink im Satz
        const ziel = e.matches('input[type=radio], input[type=checkbox]') && e.closest('label') ? e.closest('label') : e;
        const r = ziel.getBoundingClientRect();
        if (r.width && (r.width < 44 || r.height < 44)) aus.klein.push(name(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
      }
    }
    const tw = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || !sicht(el) || el.closest('svg')) continue;
      const f = parseFloat(getComputedStyle(el).fontSize);
      if (f < 12) aus.schrift.push(name(el) + ' ' + f + 'px „' + n.textContent.trim().slice(0, 30) + '“');
    }
    for (const src of new Set([...document.images].map((i) => i.currentSrc || i.src).filter((s) => s && !s.startsWith('blob:') && !s.startsWith('data:')))) {
      const r = await fetch(src, { method: 'HEAD' });
      if (!r.ok) aus.bilder.push(src.replace(location.origin, ''));
    }
    return aus;
  }, g.b);
  for (const k of ['ueberlauf', 'klein', 'schrift', 'bilder']) for (const t of [...new Set(m[k])].slice(0, 6)) befund(seite, g.b, k, t);
  for (const t of meldungen) befund(seite, g.b, 'konsole', t);
  await ctx.close();
}

/* ---------- 2 · Bedienproben ---------- */
async function probe(name, seite, g, fn, zusatz = '') {
  if (NUR && NUR !== seite) return;
  const ctx = await kontext(g), meldungen = [];
  const page = await oeffnen(ctx, seite, meldungen, zusatz);
  let ok = true, text = '';
  try { text = await fn(page) || 'ok'; } catch (e) {
    ok = false; text = String(e.message || e).split('\n').slice(0, NUR ? 12 : 3).join(' ').replace(/\s+/g, ' ').slice(0, NUR ? 1500 : 220);
    const fl = await page.locator('.vw-fehlerliste:visible').allInnerTexts().catch(() => []);
    if (fl.length) text += ' | Fehlerliste: ' + fl.join(' / ').replace(/\s+/g, ' ').slice(0, 200);
  }
  if (meldungen.length) { ok = false; text += ' · ' + meldungen.join(' · '); }
  proben.push({ name, seite, breite: g.b, ok, text });
  await ctx.close();
}
const sicher = (b, t) => { if (!b) throw new Error(t); };
const absenden = (p, id) => p.locator(`#${id} [type=submit], [type=submit][form="${id}"]`).first().click();
const freigeben = async (p) => { await absenden(p, 'ort-editor'); await p.waitForTimeout(600); await absenden(p, 'ort-editor'); }; // erst Prüfung, dann Freigabe
const meldung = (p) => p.locator('[data-meldung]').first().innerText();
const fehlerZahl = (p) => p.locator('.vw-fehlerliste:visible li').count();

async function proben_laufen() {
  const C = BREITEN[0], H = BREITEN[2];
  await probe('Zeitrahmen wechselt Ablauf, Adresse merkt ihn', 'lehrkraft', C, async (p) => {
    await p.locator('label:has(input[data-zeitwahl][value="stunde"])').click();
    sicher(await p.locator('[data-plaene] [data-plan="stunde"]').count() === 1, 'Plan Stunde fehlt');
    sicher(p.url().includes('zeit=stunde'), 'Adresse ohne zeit=stunde');
    await p.goBack(); sicher(await p.locator('[data-plaene] [data-plan="ausflug"]').count() === 1, 'Zurück stellt Ausflug nicht her');
    return 'Stunde gezeichnet, Zurück → Ausflug';
  });
  await probe('Offline laden zeigt Fortschritt und Ergebnis', 'lehrkraft', H, async (p) => {
    await p.locator('[data-offline-laden]').first().click();
    await p.waitForFunction(() => /Alles da/.test(document.querySelector('[data-offline-text]').textContent), null, { timeout: 4000 });
    return 'Alles da';
  });
  await probe('Gruppen: Pflichthaken fehlt → Fehlerliste, Fokus, Titel', 'lehrkraft-gruppen', C, async (p) => {
    await absenden(p, 'gruppen-form');
    sicher(await fehlerZahl(p) >= 1, 'keine Fehlerliste');
    sicher((await p.title()).startsWith('Fehler:'), 'Titel ohne Fehler:');
    sicher(await p.evaluate(() => !!document.activeElement.closest('.vw-fehlerliste')), 'Fokus nicht auf Fehlerliste');
    await p.locator('.vw-fehlerliste a').first().click();
    sicher(await p.evaluate(() => document.activeElement.id === 'einwilligung'), 'Sprunglink fokussiert Feld nicht');
    await p.keyboard.press('Space');
    await p.locator('[data-schritt="1"]').click();
    sicher(await p.locator('[data-gruppe]:visible').count() === 7, 'Stepper zeigt nicht 7 Gruppen');
    await absenden(p, 'gruppen-form');
    await p.waitForTimeout(200);
    sicher(await p.evaluate(() => window.__druck) === 1, 'Druck nicht aufgerufen');
    return 'Fehler → Sprung → Haken → 7 Gruppen → Druck: ' + await meldung(p);
  });
  await probe('Gruppen: Teamname doppelt → Fehler am Feld', 'lehrkraft-gruppen', H, async (p) => {
    await p.locator('#einwilligung').check({ force: true });
    const zweit = await p.locator('#team-0').inputValue();
    await p.locator('#team-1').fill(zweit);
    await absenden(p, 'gruppen-form');
    sicher(await p.locator('#team-1').getAttribute('aria-invalid') === 'true', 'kein Fehler am doppelten Namen');
    return 'doppelter Name erkannt';
  });
  await probe('Freigabe: Beitrag löschen mit Rückfrage', 'lehrkraft-freigabe', C, async (p) => {
    const vor = await p.locator('[data-beitrag]').count();
    await p.locator('[data-loeschen-auf]').first().click();
    sicher(await p.locator('#loeschen-dialog[open]').count() === 1, 'Dialog nicht offen');
    await p.locator('[data-loeschen-ja]').click();
    sicher(await p.locator('[data-beitrag]').count() === vor - 1, 'Beitrag nicht entfernt');
    return await meldung(p);
  });
  await probe('Freigabe: Klasse löschen nur mit Bestätigungswort', 'lehrkraft-freigabe', H, async (p) => {
    const f = p.locator('form[data-aktion="klasse-loeschen"]');
    await f.locator('#bestaetigung').fill('7c'); await f.evaluate((form) => form.requestSubmit());
    sicher(await p.locator('#bestaetigung').getAttribute('aria-invalid') === 'true', 'falsches Wort angenommen');
    await f.locator('#bestaetigung').fill('7b'); await f.evaluate((form) => form.requestSubmit());
    sicher(await p.locator('[data-beitrag]').count() === 0, 'Beiträge nicht gelöscht');
    return await meldung(p);
  });
  await probe('Übersicht: Aufgabe führt in den Editor', 'redaktion', C, async (p) => {
    const href = await p.locator('.vw-aufgabe a').first().getAttribute('href');
    sicher(existsSync(join(APP, href.split('#')[0])), 'Ziel fehlt: ' + href);
    return href;
  });
  await probe('Orte: Filter, Adresse, Zurücksetzen', 'redaktion-orte', C, async (p) => {
    await p.locator('[data-filter-wert="zustand:entwurf"]').click();
    const sichtbar = await p.locator('.vw-zeilen > li:visible').count();
    sicher(sichtbar > 0 && sichtbar < await p.locator('.vw-zeilen > li').count(), 'Filter wirkt nicht');
    sicher(p.url().includes('zustand=entwurf'), 'Adresse ohne Filter');
    // keine Treffer (Pillnitz hat nichts in Prüfung) → Leerzustand mit „Filter zurücksetzen“
    await p.locator('[data-filter-wert="zustand:pruefung"]').click();
    await p.locator('#filter-ort').selectOption('pillnitz');
    sicher(await p.locator('.vw-zeilen > li:visible').count() === 0, 'Filter ohne Treffer zeigt noch Zeilen');
    await p.locator('[data-filter-leer]:visible [data-filter-reset]').click();
    const alle = await p.locator('.vw-zeilen > li:visible').count();
    sicher(alle === await p.locator('.vw-zeilen > li').count(), 'Zurücksetzen zeigt nicht alle');
    sicher(!(await p.locator('[data-filter-leer]').isVisible()), 'Leerzustand bleibt stehen');
    return sichtbar + ' Entwürfe, ohne Treffer → Leerzustand → zurückgesetzt';
  });
  await probe('Orte: Ort anlegen leer → Fehler, gefüllt → Entwurf', 'redaktion-orte', H, async (p) => {
    await p.locator('[data-dialog-auf="ort-anlegen"]').first().click();
    const f = p.locator('#ort-form');
    await f.evaluate((form) => form.requestSubmit());
    sicher(await fehlerZahl(p) >= 3, 'zu wenige Fehler');
    await f.locator('#ort-name').fill('Schloss Moritzburg'); await f.locator('#ort-lage').fill('51.16, 13.68');
    await f.locator('#ort-zeit').fill('40'); await f.locator('#ort-code').fill('ALB-3');
    await f.evaluate((form) => form.requestSubmit());
    sicher(await p.locator('#ort-code').getAttribute('aria-invalid') === 'true', 'vergebener Code angenommen');
    await f.locator('#ort-code').fill('MOR-1'); await f.evaluate((form) => form.requestSubmit());
    sicher(await p.locator('[data-orte-zahl]').innerText() === '4', 'Zahl nicht 4');
    return await meldung(p);
  });
  await probe('Editor: Vorschau folgt beim Tippen, Ampel misst', 'redaktion-ort-stolpen', C, async (p) => {
    await p.locator('#ort-satz').fill('Die Burg steht auf einem alten Vulkan.');
    await p.waitForTimeout(450);
    const v = await p.locator('[data-vorschau-panel="ort"]').innerText();
    sicher(v.includes('alten Vulkan'), 'Vorschau ohne neuen Satz');
    await p.locator('#ort-einfach').fill('Die Burg steht auf einem Berg. Der Berg war einmal ein Vulkan. Das ist sehr lange her, viele Millionen Jahre, und heute sieht man noch die Säulen aus Stein, die damals beim Abkühlen entstanden sind.');
    await p.waitForTimeout(400);
    const stufe = await p.locator('#ort-einfach-ampel').getAttribute('data-stufe');
    sicher(stufe === 'rot' || stufe === 'gelb', 'Ampel bleibt ' + stufe + ' bei langem Satz');
    await p.locator('details[data-spiel] summary').first().click();
    sicher(await p.locator('[data-vorschau-panel="spiel"]:visible').count() === 1, 'Spielvorschau fehlt');
    return 'Vorschau und Ampel live';
  });
  await probe('Editor: Veröffentlichen gesperrt durch leere und zu lange Antwort', 'redaktion-ort-pillnitz', C, async (p) => {
    await p.locator('#teil-antwort > summary').click();
    await p.locator('#ort-warum').fill(''); await p.locator('#ort-antwort').fill('Eins zwei drei vier fünf sechs');
    await absenden(p, 'ort-editor');
    sicher(await fehlerZahl(p) === 2, 'Fehlerliste nennt nicht beide Felder');
    sicher(await p.evaluate(() => localStorage.getItem('klassesachsen-redaktion')) === null, 'trotz Fehler veröffentlicht');
    return 'zwei Fehler gelistet, nichts veröffentlicht';
  });
  await probe('Editor: unfertiger Entwurf hält den Ort nicht auf', 'redaktion-ort-pillnitz', C, async (p) => {
    await freigeben(p);
    const m = await meldung(p);
    sicher(/Feuer im Winter“ bleibt Entwurf/.test(m), 'Meldung nennt den offenen Entwurf nicht: ' + m);
    return m;
  });
  await probe('Editor: Entwurf speichern, neu laden, Gruppen sehen ihn nicht', 'redaktion-ort-stolpen', C, async (p) => {
    await p.locator('#teil-antwort > summary').click();
    await p.locator('#ort-antwort').fill('Nur ein Entwurf');
    await p.locator('[data-entwurf-speichern]').click();
    await p.reload({ waitUntil: 'networkidle' });
    sicher(await p.locator('#ort-antwort').inputValue() === 'Nur ein Entwurf', 'Entwurf nach Neuladen weg');
    sicher(await p.locator('[data-schritt="entwurf"][aria-current="step"]').count() === 1, 'Schritt Entwurf nicht aktuell');
    sicher(/heute/.test(await p.locator('[data-schritt="entwurf"]').innerText()), 'Schritt ohne Uhrzeit');
    sicher(await p.evaluate(() => localStorage.getItem('klassesachsen-redaktion')) === null, 'Entwurf ist für Gruppen sichtbar');
    return await p.locator('[data-geaendert-titel]').innerText();
  });
  await probe('Editor: Geändert zeigt vorher und nachher aus dem Entwurf, der Stand steht einmal', 'redaktion-ort-albrechtsburg', C, async (p) => {
    sicher(!(await p.locator('[data-geaendert]').isVisible()), 'Liste ohne Entwurf sichtbar');
    const alt = await p.locator('#ort-satz').inputValue(), neu = alt.replace('engen', 'steilen');
    sicher(alt !== neu, 'Beispielsatz geändert, Probe anpassen');
    await p.locator('#ort-satz').fill(neu);
    await p.locator('#spiel-teilung > summary, details[data-spiel] > summary').first().click();
    const titel = p.locator('details[data-spiel][open] [data-v="titel"]').first(); await titel.fill('Neuer Titel');
    await absenden(p, 'ort-editor');
    sicher(await p.locator('[data-geaendert][open] li').count() === 2, 'nicht genau zwei Angaben: ' + await p.locator('[data-geaendert]').innerText());
    sicher(await p.locator('.vw-vorher-wert mark').first().innerText() === 'engen' && await p.locator('.vw-nachher-wert mark').first().innerText() === 'steilen', 'geändertes Wort nicht markiert');
    sicher(await p.locator('[data-schritt][aria-current="step"]').count() === 1 && /In Prüfung/.test(await p.locator('[aria-current="step"]').innerText()), 'Schritt In Prüfung fehlt');
    sicher((await p.locator('main').innerText()).split('In Prüfung').length === 2, '„In Prüfung“ steht mehrfach da');
    await p.locator('[data-zurueck-entwurf]').click();
    sicher(await p.locator('#ort-satz').isEnabled(), 'Felder nach „Zurück zum Entwurf“ gesperrt');
    await p.locator('[data-geaendert] > summary').click(); await p.locator('[data-editor-zuruecksetzen]').click();
    sicher(await p.locator('#ort-satz').inputValue() === alt && !(await p.locator('[data-geaendert]').isVisible()), 'Ausgangsfassung nicht zurück');
    return 'zwei Angaben, Wort markiert, zurück, Ausgangsfassung';
  });
  await probe('Editor: Sprungziel und Fehler öffnen den Teil, Ampel ist eine Zeile', 'redaktion-ort-stolpen', H, async (p) => {
    sicher(await p.locator('#teil-antwort').getAttribute('open') !== null && await p.locator('#ort-antwort').isVisible(), 'Teil „Antwort“ bleibt zu');
    const hoehe = await p.locator('#ort-satz-ampel').evaluate((e) => e.getBoundingClientRect().height);
    sicher(hoehe <= 64, 'Ampel höher als eine Zeile: ' + hoehe);
    await p.locator('#ort-satz-ampel summary').click();
    sicher(await p.locator('#ort-satz-ampel .vw-ampel-werte').isVisible(), 'Einzelheiten öffnen nicht');
    return 'Ampel ' + Math.round(hoehe) + ' px: ' + (await p.locator('#ort-satz-ampel summary').innerText()).replace(/\s+/g, ' ');
  }, '#ort-antwort');
  await probe('Editor: Veröffentlichen gelingt, Stand für die Spielansicht', 'redaktion-ort-albrechtsburg', H, async (p) => {
    await p.locator('[data-editor-ansicht="vorschau"]').click();
    sicher(await p.locator('[data-vorschau-panel="ort"]:visible').count() === 1, 'Umschalter zeigt Vorschau nicht');
    await p.locator('[data-editor-ansicht="felder"]').click();
    await absenden(p, 'ort-editor');
    sicher(await p.evaluate(() => localStorage.getItem('klassesachsen-redaktion')) === null, 'in Prüfung schon veröffentlicht');
    sicher(await p.locator('#ort-name').isDisabled(), 'Felder in der Prüfung offen');
    await p.waitForTimeout(600); await absenden(p, 'ort-editor');
    const st = await p.evaluate(() => localStorage.getItem('klassesachsen-redaktion'));
    sicher(st && JSON.parse(st).ort === 'albrechtsburg', 'kein Speicherstand');
    return await meldung(p);
  });
  await probe('Import: ohne Datei → Fehler, Beispielpaket → Prüfung', 'redaktion-import', C, async (p) => {
    await absenden(p, 'import-form');
    sicher(await fehlerZahl(p) === 1, 'Fehler fehlt');
    await p.locator('[data-beispielpaket]').click();
    await absenden(p, 'import-form');
    sicher((await meldung(p)).length > 5, 'keine Erfolgsmeldung');
    await p.locator('[aria-disabled="true"][data-gesperrt]').first().click({ force: true }); // aria-disabled: bleibt bedienbar und nennt den Grund
    sicher((await p.locator('[data-gesperrt-text]').first().innerText()).length > 5, 'Sperrgrund fehlt');
    return await meldung(p);
  });
  await probe('Import: falscher Dateityp → Fehler', 'redaktion-import', H, async (p) => {
    await p.locator('#paket').setInputFiles({ name: 'notiz.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    sicher(await p.locator('#paket').getAttribute('aria-invalid') === 'true', 'Typ angenommen');
    return 'txt abgelehnt';
  });
  await probe('Import: Version zurückrollen', 'redaktion-import', C, async (p) => {
    await p.locator('[data-zurueck]').first().click();
    await p.locator('[data-zurueck-ja]').click();
    return await meldung(p);
  });
  await probe('Items: bearbeiten, Name leer → Fehler, speichern', 'redaktion-items', C, async (p) => {
    await p.locator('[data-item-bearbeiten]').first().click();
    await p.locator('#item-name').fill(''); await absenden(p, 'item-form');
    sicher(await p.locator('#item-name').getAttribute('aria-invalid') === 'true', 'leerer Name angenommen');
    await p.locator('#item-name').fill('Geteilte Landkarte'); await absenden(p, 'item-form');
    sicher((await p.locator('[data-item-name]').first().innerText()) === 'Geteilte Landkarte', 'Name nicht übernommen');
    return await meldung(p);
  });
  await probe('Gestaltung: Thema, Wartungshinweis, Wortliste zu kurz', 'redaktion-gestaltung', H, async (p) => {
    await p.locator('[data-wartung-schalter]').check({ force: true });
    sicher(await p.locator('[data-wartung-vorschau]:visible').count() === 1, 'Hinweisvorschau fehlt');
    await p.locator('#wl-farben').fill('Rot-Fuchs, Blau-Wal');
    await absenden(p, 'gestaltung-form');
    sicher(await p.locator('#wl-farben').getAttribute('aria-invalid') === 'true', 'kurze Liste angenommen');
    return 'Fehler bei 2 Einträgen';
  });
  await probe('Bildbeiträge: sperren, wieder zeigen, Export', 'redaktion-bildbeitraege', C, async (p) => {
    await p.locator('[data-sperren][data-gesperrt="nein"]').first().click();
    await p.locator('[data-sperren-ja]').click();
    sicher((await meldung(p)).startsWith('Gesperrt'), 'nicht gesperrt');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-export="gesamt"]').first().click()]);
    return 'Export ' + dl.suggestedFilename();
  });
  await probe('Betrieb: Wartung am Wochenende → Fehler, werktags abends → angekündigt', 'redaktion-betrieb', H, async (p) => {
    await p.locator('[data-dialog-auf="wartung-dialog"]').first().click();
    const f = p.locator('#wartung-form');
    await f.locator('#w-datum').fill('2027-01-09'); await f.locator('#w-von').fill('12:00'); await f.locator('#w-bis').fill('13:00');
    await f.evaluate((form) => form.requestSubmit());
    sicher(await fehlerZahl(p) >= 3, 'Wochenende/Tageszeit angenommen');
    await f.locator('#w-datum').fill('2027-01-12'); await f.locator('#w-von').fill('19:00'); await f.locator('#w-bis').fill('21:00');
    await f.locator('#w-grund').fill('Neue Fassung der Minispiele.');
    await f.evaluate((form) => form.requestSubmit());
    sicher((await p.locator('[data-wartungen]').innerText()).includes('19:00'), 'Wartung nicht eingetragen');
    return await meldung(p);
  });
  await probe('Rollen: Einladung prüft E-Mail und Rolle', 'redaktion-rollen', C, async (p) => {
    await p.locator('[data-dialog-auf="zugang-dialog"]').first().click();
    await p.locator('#z-mail').fill('kein-mail'); await absenden(p, 'zugang-form');
    sicher(await fehlerZahl(p) === 2, 'erwartet 2 Fehler');
    await p.locator('#z-mail').fill('redaktion@beispiel.de');
    await p.locator('label:has(input[name="z-rolle"][value="redaktion"])').click();
    await absenden(p, 'zugang-form');
    sicher((await p.locator('[data-zugaenge="redaktion"]').innerText()).startsWith('4'), 'Zahl nicht erhöht');
    return await meldung(p);
  });
  await probe('Rollen: Löschfrist speichern schreibt Protokoll', 'redaktion-rollen', H, async (p) => {
    await p.locator('#frist-gruppen').selectOption('8');
    await p.locator('form[data-aktion="frist"] [type=submit]').click();
    sicher((await p.locator('[data-protokoll] li').first().innerText()).includes('8 Wochen'), 'Protokoll fehlt');
    return await meldung(p);
  });
  await probe('Auswertung: Filter und CSV', 'redaktion-auswertung', C, async (p) => {
    await p.locator('[data-filter-auswahl="ort"]').first().selectOption('stolpen');
    const n = await p.locator('.vw-auswertung tbody tr[data-filter-ort="stolpen"]').count();
    sicher(n > 0 && await p.locator('.vw-auswertung tbody tr:visible').count() === n, 'Filter Stolpen zeigt nicht genau die Minispiele in Stolpen');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-export="auswertung"]').first().click()]);
    const pfad = await dl.path(), csv = readFileSync(pfad, 'utf8');
    sicher(/^minispiel;/.test(csv) && csv.trim().split('\n').length === n + 1, 'CSV unerwartet: ' + csv.slice(0, 80));
    return csv.trim().split('\n')[1];
  });
  await probe('Auswertung: Auffälliges steht im Satz und in der Zeile', 'redaktion-auswertung', H, async (p) => {
    const zeilen = await p.locator('tr[data-auffaellig]').evaluateAll((l) => l.map((z) => z.querySelector('th b').textContent));
    const satz = await p.locator('.vw-auffaellig').innerText();
    sicher(zeilen.length > 0 && zeilen.every((t) => satz.includes(t)), 'Satz und Zeilen passen nicht: ' + zeilen.join(', '));
    const oben = (s) => p.locator(s).first().evaluate((e) => e.getBoundingClientRect().top);
    sicher(await oben('.vw-summen') < await oben('.vw-auswertung'), 'Kennzahlen stehen unter der Tabelle');
    return satz.replace(/\s+/g, ' ');
  });
  for (const s of ['lehrkraft-gruppen', 'redaktion-auswertung']) for (const g of [H, BREITEN[1], BREITEN[3]]) await probe('Menü: Enter öffnet, aktiver Punkt, Escape schließt, Fokus zurück', s, g, async (p) => {
    const k = p.locator('[data-menue-knopf]'), leiste = p.locator('#vw-menue');
    sicher(!(await leiste.isVisible()) && await k.getAttribute('aria-expanded') === 'false', 'Menü anfangs offen');
    await k.focus(); await p.keyboard.press('Enter');
    sicher(await leiste.isVisible() && await k.getAttribute('aria-expanded') === 'true', 'Enter öffnet nicht');
    sicher(await leiste.locator('[aria-current="page"]:visible').count() === 1, 'kein aktiver Punkt');
    await p.keyboard.press('Tab');
    sicher(await p.evaluate(() => !!document.activeElement.closest('#vw-menue')), 'Tab führt nicht ins Menü');
    const klein = await leiste.locator('a:visible').evaluateAll((l) => l.filter((a) => a.getBoundingClientRect().height < 44).length);
    sicher(!klein, klein + ' Ziele unter 44 px');
    await p.keyboard.press('Escape');
    sicher(!(await leiste.isVisible()) && await p.evaluate(() => document.activeElement.hasAttribute('data-menue-knopf')), 'Escape schließt nicht oder Fokus verloren');
    const kopf = await p.locator('.arbeit-kopf').evaluate((e) => e.getBoundingClientRect().height);
    sicher(kopf <= 80, 'Kopf zweizeilig: ' + kopf);
    return 'Kopf ' + Math.round(kopf) + ' px';
  });
  await probe('Lernziele: Fach, Klasse, Spielbild mit Ziel; am Handy nur der erste Ort offen; Druck öffnet alle', 'lehrkraft-lernziele', H, async (p) => {
    const l = await p.locator('.lk-ziel').evaluateAll((li) => li.map((z) => ({ href: z.querySelector('.lk-spielbild').getAttribute('href'), fach: !!z.querySelector('.lk-marke--fach'), klasse: /Klasse \d/.test(z.textContent) })));
    sicher(l.length === 11 && l.every((z) => z.fach && z.klasse && existsSync(join(APP, z.href))), 'Angaben fehlen: ' + JSON.stringify(l.filter((z) => !z.fach || !z.klasse)));
    const offen = () => p.locator('.lk-ort[open]').count();
    sicher(await offen() === 1, 'nicht genau ein Ort offen');
    await p.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); sicher(await offen() === 3, 'Druck öffnet nicht alle');
    await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); sicher(await offen() === 1, 'nach dem Druck nicht zurück');
    return '11 Minispiele';
  });
  await probe('Tastatur: Filterchips mit Pfeiltasten', 'redaktion-bildbeitraege', C, async (p) => {
    await p.locator('[role=radiogroup] [role=radio][aria-checked="true"]').first().focus();
    await p.keyboard.press('ArrowRight');
    const a = await p.evaluate(() => document.activeElement.getAttribute('aria-checked'));
    sicher(a === 'true', 'Pfeiltaste wählt nicht');
    return 'Pfeiltaste wählt nächsten Chip';
  });
  await probe('Tastatur: Dialog schließt mit Escape, Fokus zurück', 'redaktion-orte', C, async (p) => {
    const k = p.locator('[data-dialog-auf="ort-anlegen"]').first();
    await k.focus(); await p.keyboard.press('Enter');
    sicher(await p.locator('#ort-anlegen[open]').count() === 1, 'Dialog nicht offen');
    await p.keyboard.press('Escape');
    sicher(await p.evaluate(() => document.activeElement.getAttribute('data-dialog-auf')) === 'ort-anlegen', 'Fokus nicht zurück');
    return 'Enter öffnet, Escape schließt';
  });
}

/* ---------- 3 · Aufnahmen ---------- */
async function aufnehmen() {
  const geraete = [{ n: 'computer', g: { b: 1440, h: 900 } }, { n: 'handy', g: { b: 390, h: 844, touch: true } }];
  for (const s of (NUR_BILDER || SEITEN)) for (const thema of ['start', 'thema2']) for (const { n, g } of geraete) {
    const ctx = await kontext(g, thema), meld = [];
    const page = await oeffnen(ctx, s, meld, `?thema=${thema}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(ZIEL, `${s}-${thema}-${n}.png`), timeout: 60000 });
    if (thema === 'start') {
      // ganze Seite: Bilder mit loading=lazy unterhalb des ersten Bildschirms vorher laden (Nutzer laden sie beim Scrollen)
      await page.evaluate(async () => { const b = [...document.images]; b.forEach((i) => { i.loading = 'eager'; });
        await Promise.all(b.map((i) => (i.complete ? 0 : new Promise((r) => { i.addEventListener('load', r); i.addEventListener('error', r); setTimeout(r, 4000); })))); });
      await page.screenshot({ path: join(ZIEL, `${s}-${thema}-${n}-ganz.png`), fullPage: true, timeout: 60000 });
    }
    for (const t of meld) befund(s, g.b, 'konsole', t);
    await ctx.close();
  }
}

// Ergebnis zuerst schreiben, dann Aufnahmen: ein Abbruch beim Aufnehmen kostet keine Messung
function ergebnis() {
  if (!NUR) writeFileSync(join(ZIEL, 'messung.json'), JSON.stringify({ stand: new Date().toISOString(), breiten: BREITEN.map((g) => g.b), seiten: SEITEN, befunde, proben }, null, 2));
  const offen = proben.filter((p) => !p.ok);
  console.log(`Messung: ${befunde.length} Befunde · Proben: ${proben.length - offen.length} von ${proben.length} grün`);
  for (const b of befunde.slice(0, 40)) console.log(`  ${b.art} · ${b.seite} @${b.breite}: ${b.text}`);
  for (const p of proben) console.log(`  ${p.ok ? 'ok ' : 'NEIN'} ${p.name} (${p.seite} @${p.breite}): ${p.text}`);
  return offen.length;
}
let offen = 0;
try {
  if (NUR_BILDER) { await aufnehmen(); console.log('Aufnahmen fertig'); process.exitCode = 0; }
  else {
  if (!NUR) for (const s of SEITEN) for (const g of BREITEN) await messen(s, g);
  await proben_laufen();
  offen = ergebnis();
  if (!OHNE_BILDER && !NUR) { await aufnehmen(); console.log('Aufnahmen fertig'); }
  }
} finally {
  await browser.close();
  server.close();
}
process.exit(NUR_BILDER ? 0 : befunde.length || offen ? 1 : 0);
