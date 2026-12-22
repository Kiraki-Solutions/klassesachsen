// klasseSachsen · Teil D: Messung, Aufnahmen und Kernwege für Sammlung, Bildbeitrag, Freigabe, Einstellungen.
// Aufruf (Repo-Wurzel, statischer Server auf prototypen/klassesachsen):
// node _quelle/bildbeitrag/pruefen.mjs <basis> <zielordner> [--nur-wege]
// Misst je Seite, Thema und Breite (1440, 820, 390, 320): Konsole, axe, Querlauf, Trefferflächen (elementFromPoint), kleinste Schrift.
// Spielt keinen Ton ab: play() wird abgefangen und nur gezählt (kein Ton auf dem Rechner).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const nurWege = args.includes('--nur-wege');
const [basis = 'http://127.0.0.1:3377/app', ziel = 'shots'] = args.filter((a) => !a.startsWith('--'));
mkdirSync(ziel, { recursive: true });
const AXE = fileURLToPath(new URL('../../../../node_modules/axe-core/axe.min.js', import.meta.url));
const SEITEN = ['sammlung', 'collage', 'freigabe', 'einstellungen'];
const THEMEN = ['start', 'thema2'];
const GERAETE = [
  { n: '1440', viewport: { width: 1440, height: 900 } },
  { n: '820', viewport: { width: 820, height: 1180 }, hasTouch: true },
  { n: '390', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { n: '320', viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
const CHROMIUM = process.env.CHROMIUM_PFAD || undefined;
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=user-gesture-required'] });
const bericht = { zeit: new Date().toISOString(), messung: [], wege: [], befunde: [] };
const befund = (t) => { bericht.befunde.push(t); console.log('BEFUND', t); };

// Dev-Server mit Anmeldung (z. B. http://localhost:3351/klassesachsen/app): KS_ANMELDUNG=<E-Mail der Simulationsanmeldung> setzen
const ANMELDUNG = process.env.KS_ANMELDUNG;
async function kontext(g) {
  const ctx = await browser.newContext({ viewport: g.viewport, isMobile: !!g.isMobile, hasTouch: !!g.hasTouch, deviceScaleFactor: g.deviceScaleFactor || 1, serviceWorkers: 'block', bypassCSP: !!ANMELDUNG }); // CSP des Dev-Servers sperrt das eingespielte axe
  if (ANMELDUNG) await ctx.request.post(new URL('/cockpit/anmelden/simulation', basis).href, { form: { email: ANMELDUNG }, maxRedirects: 0 });
  await ctx.addInitScript(() => {
    window.__gespielt = [];
    HTMLMediaElement.prototype.play = function () { window.__gespielt.push(this.currentSrc || this.src); return Promise.resolve(); };
  });
  return ctx;
}
async function seiteOeffnen(ctx, pfad, fehler) {
  const p = await ctx.newPage();
  // Besucherzählung (stats.js, Teil A) ist lokal nicht erreichbar: nur diese eine fremde Adresse wird übergangen
  const fremd = (u) => /analytics\.kirakisolutions\.com/.test(u || '');
  p.on('console', (m) => { if (m.type() === 'error' && !fremd(m.location().url)) fehler.push(`${m.text()} ${m.location().url || ''}`); });
  p.on('requestfailed', (r) => { if (!fremd(r.url())) fehler.push(`abgebrochen ${r.url()} ${r.failure() && r.failure().errorText}`); });
  p.on('pageerror', (e) => fehler.push(String(e)));
  p.on('response', (r) => { if (r.status() >= 400) fehler.push(`HTTP ${r.status()} ${r.url()}`); });
  await p.goto(`${basis}/${pfad}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(250);
  return p;
}

async function messen(p, g) {
  return p.evaluate((klein) => {
    const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden], dialog:not([open]), .sr, .sr-only') && !(el.closest('details:not([open])') && !el.closest('summary')); };
    const pfad = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    // kleinste Schrift (nur sichtbarer Text, auch SVG)
    let minSchrift = 99, minWo = '';
    const gang = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (gang.nextNode()) {
      const t = gang.currentNode; if (!t.textContent.trim()) continue;
      const el = t.parentElement; if (!el || !sichtbar(el)) continue;
      const cs = getComputedStyle(el); if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') continue;
      const gr = parseFloat(cs.fontSize) * (parseFloat(getComputedStyle(document.querySelector('main') || document.body).zoom) || 1);
      if (gr < minSchrift) { minSchrift = gr; minWo = pfad(el) + ' „' + t.textContent.trim().slice(0, 24) + '“'; }
    }
    // Trefferflächen im Hauptbereich und in eigenen Dialogen
    const zu = [];
    const ziele = [...document.querySelectorAll('main a[href], main button, main input:not([type=hidden]), main select, main textarea, main summary, main [role=tab], dialog[open] button')];
    for (const el of ziele) {
      let t = el;
      if (el.tagName === 'INPUT' && parseFloat(getComputedStyle(el).opacity) === 0 && el.closest('label')) t = el.closest('label');
      if (el.tagName === 'INPUT' && (el.type === 'radio' || el.type === 'checkbox') && el.closest('label')) t = el.closest('label');
      if (!sichtbar(t) || el.disabled || el.closest('fieldset:disabled')) continue;
      if (el.closest('p, li') && el.tagName === 'A' && getComputedStyle(el).display === 'inline') continue; // Link im Satz (WCAG 2.5.8 Ausnahme)
      t.scrollIntoView({ block: 'center', inline: 'center' });
      const r = t.getBoundingClientRect();
      const mitte = document.elementFromPoint(Math.min(r.left + r.width / 2, innerWidth - 1), Math.min(r.top + r.height / 2, innerHeight - 1));
      const trifft = mitte && (t.contains(mitte) || mitte.contains(t) || (el.labels && [...el.labels].some((l) => l.contains(mitte))));
      const grenze = klein ? 44 : 24;
      if (r.width < grenze || r.height < grenze || !trifft) zu.push(`${pfad(t)} ${Math.round(r.width)}×${Math.round(r.height)}${trifft ? '' : ' verdeckt von ' + (mitte ? pfad(mitte) : 'nichts')}`);
    }
    // alle inneren Bildläufe zurück auf Anfang, sonst zeigt die Aufnahme den Stand nach der Treffermessung
    for (const el of document.querySelectorAll('*')) { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } }
    window.scrollTo(0, 0);
    return { ueberlauf: document.documentElement.scrollWidth - innerWidth, minSchrift: Math.round(minSchrift * 10) / 10, minWo, treffer: zu,
      thema: document.documentElement.getAttribute('data-thema'), h1: (document.querySelector('h1') || {}).textContent };
  }, g.n === '390' || g.n === '320' || g.n === '820');
}

async function axe(p) {
  await p.addScriptTag({ path: AXE });
  return p.evaluate(async () => {
    const e = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return e.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  });
}

async function aufnehmen(p, name, ganz) {
  await p.screenshot({ path: join(ziel, `${name}.png`) });
  if (ganz) {
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(200);
    await p.screenshot({ path: join(ziel, `${name}-ganz.png`), fullPage: true });
  }
}

const hash = (p) => p.evaluate(() => { const c = document.querySelector('.bb-canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) >>> 0; return h; });
const mitte = async (p, sel) => { const b = await p.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
function pruef(weg, ok, text) { bericht.wege.push(`${ok ? 'ok  ' : 'NEIN'} ${weg}: ${text}`); if (!ok) befund(`${weg}: ${text}`); }

/* Sperre bis zum Abschluss der finalen Quest: im Startstand
   (Grubenschacht der Albrechtsburg offen) sind Bild bauen und Bild abgeben nirgends erreichbar, der Weg führt zur offenen Station;
   nach der letzten Station öffnet sich der Bildbeitrag. */
async function wegFinale(g) {
  const ctx = await kontext(g), fehler = [], w = `Finale Quest ${g.n}`;
  const sichtbar = (p, q) => p.$$eval(q, (l) => l.filter((e) => e.getClientRects().length > 0).length);
  let p = await seiteOeffnen(ctx, 'sammlung.html?thema=start&spielstand=beispiel', fehler);
  await p.waitForTimeout(150);
  pruef(w, (await p.getAttribute('html', 'data-finale')) === 'laeuft', 'Startstand: finale Quest läuft');
  pruef(w, (await sichtbar(p, 'main a[href="collage.html"]')) === 0, 'Sammlung: kein sichtbarer Weg zu „Bild bauen“');
  const weg = await p.$eval('main [data-finale-weg]', (a) => [a.getAttribute('href'), a.textContent.trim()]);
  pruef(w, /albrechtsburg\.html\?station=grubenschacht/.test(weg[0]) && /Grubenschacht/.test(weg[1]), `Sammlung: Weg ${weg[0]} „${weg[1]}“`);
  pruef(w, (await p.textContent('main .bb-album-sperre')).includes('noch 1: Grubenschacht'), 'Sammlung: Hinweis „noch 1: Grubenschacht“');
  pruef(w, (await p.getAttribute('.spielnav a[data-finale-tor]', 'data-gesperrt')) !== null, 'Spielnavigation: Bildbeitrag mit Schloss');
  for (const s of ['collage', 'freigabe']) {
    p = await seiteOeffnen(ctx, `${s}.html?thema=start`, fehler);
    pruef(w, (await sichtbar(p, '[data-finale-sperre].finale-sperre')) === 1 && (await sichtbar(p, '[data-fertig], [data-freigabe-form]')) === 0,
      `${s}: nur die Sperre sichtbar, kein Abgeben und keine Freigabe`);
    pruef(w, (await p.textContent('.finale-sperre')).includes('noch 1: Grubenschacht'), `${s}: Sperre nennt „noch 1: Grubenschacht“`);
    if (s === 'collage') {
      await aufnehmen(p, `weg-finale-collage-gesperrt-${g.n}`, false);
      await p.evaluate(() => document.querySelector('[data-fertig]').click());
      await p.waitForTimeout(200);
      pruef(w, !(await p.evaluate(() => localStorage.getItem('klassesachsen-beitrag'))), 'collage: Abgeben per Skript speichert keinen Beitrag');
    }
  }
  // letzte Station spielen (wie station.js nach „minispiel-fertig“): Bildbeitrag öffnet sich
  await p.evaluate(() => { const F = window.klasseSachsenFinale.daten, x = F.stationen.find((s) => s.id === 'grubenschacht'); window.klasseSachsenSpielstand.itemHinzu(x.item, { ort: F.ort, station: x.id }); });
  p = await seiteOeffnen(ctx, 'collage.html?thema=start', fehler);
  pruef(w, (await p.getAttribute('html', 'data-finale')) === 'geschafft' && (await sichtbar(p, '[data-fertig]')) === 1 && (await sichtbar(p, '.finale-sperre')) === 0,
    'nach dem Grubenschacht: Bildbeitrag offen, Sperre weg');
  p = await seiteOeffnen(ctx, 'sammlung.html?thema=start', fehler);
  pruef(w, (await sichtbar(p, 'main a[href="collage.html"]')) === 1 && (await p.getAttribute('.spielnav a[data-finale-tor]', 'data-gesperrt')) === null, 'nach dem Grubenschacht: „Bild bauen“ sichtbar, Schloss weg');
  pruef(w, fehler.length === 0, `Konsole: ${fehler.join(' | ') || 'leer'}`);
  await ctx.close();
}
/* Bildbeitrag-Wege setzen die finale Quest voraus: Sprung der Demo-Schublade (spielwelt/finale.js) */
async function finaleGeschafft(p) {
  if (await p.evaluate(() => window.klasseSachsenFinale.stand().geschafft)) return;
  await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.evaluate(() => { window.setTimeout(() => window.klasseSachsenFinale.sprung(), 0); })]);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
}

async function wegCollage(g) {
  const ctx = await kontext(g), fehler = [];
  const p = await seiteOeffnen(ctx, 'collage.html?thema=start', fehler);
  await finaleGeschafft(p);
  const w = `Collage ${g.n}`;
  pruef(w, (await p.getAttribute('[data-fertig]', 'aria-disabled')) === 'true', 'Abgeben gesperrt, solange Felder fehlen');
  const leer = await p.$$eval('.bb-feld[data-belegt="nein"]', (l) => l.map((b) => b.getAttribute('data-feld')));
  pruef(w, leer.length >= 2, `leere Felder im Beispiel: ${leer.join(', ')}`);
  // Tippen: Reiter, Fundstück aufnehmen, Feld antippen
  await p.click(`[data-reiter="${leer[0]}"]`);
  await p.click(`[data-tafel="${leer[0]}"] [data-aufnehmen]`);
  await p.waitForTimeout(800); // am Handy rollt die Seite sanft zum Bild
  await p.click(`.bb-feld[data-feld="${leer[0]}"]`);
  await p.waitForTimeout(150);
  pruef(w, (await p.getAttribute(`.bb-feld[data-feld="${leer[0]}"]`, 'data-belegt')) === 'ja', `Tippen setzt Fundstück in ${leer[0]}`);
  // Ziehen: Fundstück auf das Feld ziehen
  await p.click(`[data-reiter="${leer[1]}"]`);
  await p.locator(`[data-tafel="${leer[1]}"] [data-aufnehmen]`).first().scrollIntoViewIfNeeded();
  const a = await mitte(p, `[data-tafel="${leer[1]}"] [data-aufnehmen]`);
  await p.mouse.move(a.x, a.y); await p.mouse.down();
  await p.mouse.move(a.x + 20, a.y - 10, { steps: 4 });
  await p.locator(`.bb-feld[data-feld="${leer[1]}"]`).scrollIntoViewIfNeeded().catch(() => {});
  const b = await mitte(p, `.bb-feld[data-feld="${leer[1]}"]`);
  await p.mouse.move(b.x, b.y, { steps: 12 }); await p.mouse.up();
  await p.waitForTimeout(150);
  const gezogen = (await p.getAttribute(`.bb-feld[data-feld="${leer[1]}"]`, 'data-belegt')) === 'ja';
  pruef(w, gezogen, `Ziehen setzt Fundstück in ${leer[1]}`);
  // Rückgängig und Wiederholen
  await p.click('[data-aktion="rueckgaengig"]'); await p.waitForTimeout(100);
  const nachZurueck = await p.getAttribute(`.bb-feld[data-feld="${leer[1]}"]`, 'data-belegt');
  await p.click('[data-aktion="wiederholen"]'); await p.waitForTimeout(100);
  const nachVor = await p.getAttribute(`.bb-feld[data-feld="${leer[1]}"]`, 'data-belegt');
  pruef(w, nachZurueck === 'nein' && nachVor === 'ja', `Rückgängig ${nachZurueck}, Wiederholen ${nachVor}`);
  // Abstimmen in einem Feld mit mehreren Fundstücken
  const mehr = await p.$$eval('[data-tafel]', (l) => l.filter((t) => t.querySelectorAll('[data-hand-item]').length >= 4).map((t) => t.getAttribute('data-tafel')));
  if (mehr.length) {
    const f = mehr[0];
    await p.click(`[data-reiter="${f}"]`);
    const items = await p.$$eval(`[data-tafel="${f}"] [data-hand-zahl]`, (l) => l.map((x) => x.getAttribute('data-hand-zahl')));
    await p.click(`[data-tafel="${f}"] [data-einsetzen]`);
    await p.waitForTimeout(120);
    const nullMeldung = await p.textContent('[data-meldung]');
    pruef(w, !(await p.isVisible(`[data-tafel="${f}"] [data-hand-item="${items[1]}"][data-hand="1"]`)), 'Händezähler erst nach dem Antippen');
    await p.click(`[data-tafel="${f}"] [data-aufnehmen="${items[1]}"]`);
    await p.click(`[data-tafel="${f}"] [data-hand-item="${items[1]}"][data-hand="1"]`);
    await p.click(`[data-tafel="${f}"] [data-hand-item="${items[1]}"][data-hand="1"]`);
    await p.click(`[data-tafel="${f}"] [data-aufnehmen="${items[0]}"]`);
    await p.click(`[data-tafel="${f}"] [data-hand-item="${items[0]}"][data-hand="1"]`);
    // Gewinner erst, wenn nach jedem Fundstück gefragt wurde (Kindersicht 22.12.2026)
    for (let i = 2; i < items.length; i += 1) { pruef(w, (await p.textContent(`[data-tafel="${f}"] [data-einsetzen-text]`)).startsWith('Weiter: Wer ist für'), 'Knopf führt zum nächsten Fundstück'); await p.click(`[data-tafel="${f}"] [data-einsetzen]`); }
    await p.click(`[data-tafel="${f}"] [data-einsetzen]`);
    await p.waitForTimeout(150);
    const plan = await p.evaluate(() => JSON.parse(localStorage.getItem('klassesachsen-collage')));
    pruef(w, plan.felder[f] && plan.felder[f].id === items[1] && plan.felder[f].stimmen === 2, `Abstimmung ${f}: 2 gegen 1 setzt ${items[1]} (Meldung ohne Hände: „${(nullMeldung || '').trim().slice(0, 40)}“)`);
  } else pruef(w, false, 'kein Feld mit zwei Fundstücken zum Abstimmen');
  // Gesetztes Fundstück schieben, über den Rand hinaus, größer, per Tastatur, Rückgängig (collage-teile.js)
  const lagen = () => p.evaluate(() => { const C = window.klasseSachsenCollage, pl = JSON.parse(localStorage.getItem('klassesachsen-collage')); return Object.fromEntries(C.FELDER.filter((f) => C.eigen(pl, f)).map((f) => [f, C.teil(pl, f)])); });
  const stueck = `.bb-feld[data-feld="${leer[0]}"]`;
  await p.locator('.bb-rahmen').evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(120);
  const s1 = await mitte(p, stueck), hoehe0 = await p.evaluate(() => scrollY);
  await p.mouse.move(s1.x, s1.y); await p.mouse.down(); await p.mouse.move(3, 3, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(120);
  let lg = (await lagen())[leer[0]];
  pruef(w, !!lg && lg.x - lg.d / 2 > 0 && lg.y - lg.d / 2 > 0, `Fundstück in ${leer[0]} geschoben, bleibt ganz im Bild`);
  pruef(w, Math.abs((await p.evaluate(() => scrollY)) - hoehe0) < 2, 'Seite bleibt beim Schieben stehen');
  // Kleiner, Größer, Drehen stehen am gewählten Fundstück (Leiste erscheint nach dem Antippen oder Schieben)
  pruef(w, await p.isVisible('[data-teil-leiste]'), 'Leiste Kleiner/Größer/Drehen am gewählten Fundstück sichtbar');
  await p.click('[data-teil="groesser"]'); const groesser = (await lagen())[leer[0]];
  pruef(w, !!lg && groesser.g > lg.g, 'Größer macht das gewählte Fundstück größer');
  await p.click('[data-aktion="rueckgaengig"]'); await p.click('[data-aktion="rueckgaengig"]');
  pruef(w, !(await lagen())[leer[0]], 'Rückgängig legt das Fundstück an seinen Platz zurück');
  await p.focus(stueck); await p.keyboard.press('ArrowRight'); await p.keyboard.press('+'); lg = (await lagen())[leer[0]];
  pruef(w, !!lg && lg.g > 1 && (await p.evaluate(() => document.activeElement.getAttribute('data-feld'))) === leer[0], 'Pfeiltaste und Plus wirken, der Fokus bleibt');
  // Regler: Form, Anordnung, Größe, Farbstimmung wirken sofort
  await p.click('[data-reiter="gestalten"]');
  let h0 = await hash(p);
  for (const [name, wert] of [['vorlage', 'teller'], ['anordnung', 'gedreht'], ['stimmung', 'abendrot']]) {
    const sel = `input[name="${name}"][value="${wert}"]`;
    if (!(await p.$(sel))) { pruef(w, false, `Regler ${name}=${wert} fehlt`); continue; }
    await p.locator(sel).evaluate((el) => el.scrollIntoView({ block: 'center' })); // nicht unter der festen Leiste am Handy
    await p.locator(sel).check({ force: true }); await p.waitForTimeout(350);
    const h1 = await hash(p); pruef(w, h1 !== h0, `Regler ${name}=${wert} ändert das Bild sofort`); h0 = h1;
  }
  await p.evaluate(() => { const r = document.querySelector('#bb-groesse'); r.value = '120'; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(350);
  const h2 = await hash(p); pruef(w, h2 !== h0, 'Regler Größe 120 ändert das Bild sofort');
  // restliche Felder füllen, dann abgeben
  for (const f of await p.$$eval('.bb-feld[data-belegt="nein"]', (l) => l.map((x) => x.getAttribute('data-feld')))) {
    await p.click(`[data-reiter="${f}"]`); await p.click(`[data-tafel="${f}"] [data-aufnehmen]`); await p.waitForTimeout(800); await p.click(`.bb-feld[data-feld="${f}"]`);
  }
  await p.waitForTimeout(150);
  pruef(w, (await p.getAttribute('[data-fertig]', 'aria-disabled')) !== 'true', 'Abgeben frei, wenn alle Felder voll');
  await aufnehmen(p, `weg-collage-voll-${g.n}`, false);
  await Promise.all([p.waitForURL(/freigabe\.html/), p.click('[data-fertig]')]);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
  const beitrag = await p.evaluate(() => JSON.parse(localStorage.getItem('klassesachsen-beitrag')));
  pruef(w, beitrag && beitrag.zustand === 'wartet' && beitrag.bauplan.groesse === 120 && beitrag.bauplan.vorlage === 'teller', `Beitrag gespeichert: Zustand ${beitrag && beitrag.zustand}, Größe ${beitrag && beitrag.bauplan.groesse}, Form ${beitrag && beitrag.bauplan.vorlage}`);
  pruef(w, (await p.textContent('[data-zustand-text]')).includes('Wartet auf Freigabe'), 'Freigabe zeigt „Wartet auf Freigabe der Lehrkraft“');
  await aufnehmen(p, `weg-freigabe-wartet-${g.n}`, false);
  const fremdSichtbar = await p.$$eval('[data-nur-zustand]:not([data-nur-zustand="wartet"]), #bb-zurueck', (els) => els.filter((e) => e.getClientRects().length > 0).length);
  pruef(w, fremdSichtbar === 0, `Zustand wartet zeigt keine Blöcke anderer Zustände (${fremdSichtbar} sichtbar)`);
  // Export: PNG 2048, WebP, JSON ohne Namen, Regler im Export
  const ex = await p.evaluate(async () => {
    const F = window.klasseSachsenFreigabe, aus = {};
    for (const art of ['png', 'webp']) { const bl = await F.datei[art](); const bm = await createImageBitmap(bl); aus[art] = [bl.type, bm.width, bm.height, bl.size]; }
    const j = F.angaben(); aus.json = j;
    const roh = new Uint8Array(await (await F.datei.png()).arrayBuffer()); aus.text = new TextDecoder('latin1').decode(roh.slice(0, 600)).includes('tEXt');
    return aus;
  });
  pruef(w, ex.png[1] === 2048 && ex.png[2] === 2048 && ex.png[0] === 'image/png', `PNG ${ex.png.join(' · ')}`);
  pruef(w, ex.webp[0] === 'image/webp', `WebP ${ex.webp.join(' · ')}`);
  pruef(w, ex.text, 'PNG trägt Textfelder (Art, Kennung)');
  const j = ex.json, js = JSON.stringify(j);
  pruef(w, j.art === 'Item-Collage' && j.kennung && j.zeitpunkt && Array.isArray(j.items) && j.items.length >= 6, `JSON art=${j.art}, kennung, zeitpunkt, ${j.items && j.items.length} Items`);
  pruef(w, !/schule|klasse"|lehrer|vorname|nachname|schueler|schüler/i.test(js.replace(/klassesachsen/gi, '')), 'JSON ohne Personen- oder Schulnamen');
  pruef(w, j.bauplan && j.bauplan.groesse === 120 && j.bauplan.anordnung === 'gedreht' && j.bauplan.stimmung === 'abendrot', 'Regler stehen im Export');
  // Freigabe: ohne Haken, falscher Code, richtiger Code
  // Prüfhaken gibt es nur bei KI-Bildern (freigabe.js); ohne sichtbare Haken entfällt der Schritt.
  const sichtbareHaken = await p.$$eval('input[name="pruef"]', hs => hs.filter(h => !h.closest('[hidden]')).length);
  if (sichtbareHaken) {
    await p.click('[data-freigabe-form] button[type="submit"]');
    pruef(w, (await p.isVisible('[data-code-fehler]')) && (await p.textContent('[data-code-fehler]')).includes('haken'), `ohne Haken: „${(await p.textContent('[data-code-fehler]')).trim()}“`);
  }
  for (const h of await p.$$('input[name="pruef"]')) if (await h.isVisible()) await h.check({ force: true });
  await p.fill('#freigabe-code', '1234'); await p.click('[data-freigabe-form] button[type="submit"]');
  pruef(w, (await p.textContent('[data-code-fehler]')).includes('Code'), `falscher Code: „${(await p.textContent('[data-code-fehler]')).trim()}“`);
  await p.fill('#freigabe-code', '3815'); await p.click('[data-freigabe-form] button[type="submit"]');
  await p.waitForTimeout(300);
  const z = await p.evaluate(() => JSON.parse(localStorage.getItem('klassesachsen-beitrag')).zustand);
  pruef(w, z === 'freigegeben' && (await p.isVisible('[data-laden="png"]')), `richtiger Code: Zustand ${z}, Speichern sichtbar`);
  await aufnehmen(p, `weg-freigabe-frei-${g.n}`, g.n === '1440' || g.n === '390');
  pruef(w, fehler.length === 0, `Konsole: ${fehler.join(' | ') || 'leer'}`);
  await ctx.close();
}

async function wegAndere(g) {
  const ctx = await kontext(g), fehler = [], w = `Sammlung/Einstellungen ${g.n}`;
  let p = await seiteOeffnen(ctx, 'sammlung.html?thema=start', fehler);
  await finaleGeschafft(p);
  const da = await p.$('.bb-sticker[data-gefunden="ja"]'), fehlt = await p.$('.bb-sticker[data-gefunden="nein"]');
  await da.click(); await p.waitForTimeout(200);
  pruef(w, await p.isVisible('#bb-detail'), `Fundstück öffnet Karte: ${(await p.textContent('#bb-detail h2')).trim()}`);
  await aufnehmen(p, `weg-sammlung-karte-${g.n}`, false);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  pruef(w, !(await p.isVisible('#bb-detail')), 'Escape schließt die Karte');
  if (fehlt) { await fehlt.click(); await p.waitForTimeout(150); pruef(w, (await p.textContent('#bb-detail')).includes('Noch offen'), 'fehlendes Fundstück zeigt „Noch offen“'); await p.keyboard.press('Escape'); }
  // Vorlesen: Ton-Datei geladen, Wörter gesetzt, nichts hörbar
  await p.goto(`${basis}/collage.html?thema=start`, { waitUntil: 'networkidle' });
  const knopf = p.locator('main [data-vorlesen-knopf]').first();
  await knopf.click(); await p.waitForTimeout(500);
  const v = await p.evaluate(() => ({ gespielt: window.__gespielt.slice(), worte: document.querySelectorAll('.bb-wort').length, gedrueckt: document.querySelector('main [data-vorlesen-knopf]').getAttribute('aria-pressed') }));
  // collage-anleitung hat keine Tondatei: Gerätestimme, keine mp3; am Knopf kein Vermerk zur Stimme
  const stimme = (await knopf.textContent()).trim();
  pruef(w, !v.gespielt.some((s) => /collage-anleitung/.test(s)) && v.worte > 10 && !/Stimme/.test(stimme), `Vorlesen ohne Tondatei (Knopf: ${stimme}), ${v.worte} Wörter markierbar`);
  // Einstellungen wirken auf alle Seiten
  p = await seiteOeffnen(ctx, 'einstellungen.html?thema=start', fehler);
  for (const [n, wert] of [['sprache', 'einfach'], ['vorlesetempo', 'langsam'], ['kontrast', 'hoch'], ['schrift', 'gross']]) {
    const schalter = n === 'sprache' || n === 'kontrast';
    await p.locator(`input[data-einstellung="${n}"]`).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await p.locator(schalter ? `input[data-einstellung="${n}"]` : `input[data-einstellung="${n}"][value="${wert}"]`).check({ force: true });
    pruef(w, (await p.getAttribute('html', `data-einst-${n}`)) === wert, `${n} = ${wert}`);
  }
  await aufnehmen(p, `weg-einstellungen-einfach-${g.n}`, false);
  await p.goto(`${basis}/sammlung.html?thema=start`, { waitUntil: 'networkidle' });
  const einfach = await p.evaluate(() => ({ sprache: document.documentElement.getAttribute('data-einst-sprache'), sichtbar: [...document.querySelectorAll('[data-fassung="einfach"]')].some((e) => e.offsetParent), normalWeg: [...document.querySelectorAll('[data-fassung="normal"]')].every((e) => !e.offsetParent) }));
  pruef(w, einfach.sprache === 'einfach' && einfach.sichtbar && einfach.normalWeg, 'einfache Sprache gilt auf der Sammlung');
  await aufnehmen(p, `weg-sammlung-einfach-kontrast-${g.n}`, false);
  pruef(w, fehler.length === 0, `Konsole: ${fehler.join(' | ') || 'leer'}`);
  await ctx.close();
}

try {
  if (!nurWege) {
    for (const g of GERAETE) {
      const ctx = await kontext(g);
      for (const thema of THEMEN) {
        for (const s of SEITEN) {
          const fehler = [];
          const p = await seiteOeffnen(ctx, `${s}.html?thema=${thema}`, fehler);
          const m = await messen(p, g);
          const ax = await axe(p);
          await aufnehmen(p, `${s}-${thema}-${g.n}`, g.n === '1440' || g.n === '390');
          const zeile = { seite: s, thema, breite: g.n, ...m, axe: ax, konsole: fehler };
          bericht.messung.push(zeile);
          const k = `${s}/${thema}/${g.n}`;
          if (m.thema !== thema) befund(`${k}: Thema ${m.thema}`);
          if (m.ueberlauf > 0) befund(`${k}: Querlauf ${m.ueberlauf} px`);
          if (m.minSchrift < 12) befund(`${k}: Schrift ${m.minSchrift} px bei ${m.minWo}`);
          for (const t of m.treffer) befund(`${k}: Trefferfläche ${t}`);
          for (const a of ax) befund(`${k}: axe ${a}`);
          for (const f of fehler) befund(`${k}: Konsole ${f}`);
          console.log(k, 'Querlauf', m.ueberlauf, 'Schrift', m.minSchrift, 'Treffer', m.treffer.length, 'axe', ax.length, 'Konsole', fehler.length);
          await p.close();
        }
      }
      await ctx.close();
    }
  }
  for (const g of [GERAETE[0], GERAETE[2]]) { await wegFinale(g); await wegCollage(g); await wegAndere(g); }
} finally {
  await browser.close();
  writeFileSync(join(ziel, 'messung-teil-d.json'), JSON.stringify(bericht, null, 1));
  console.log('Befunde', bericht.befunde.length);
  bericht.wege.forEach((z) => console.log(z));
}
