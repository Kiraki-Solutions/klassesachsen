// klasseSachsen · Prüflauf der Minispiele (Wegwerf-Prüfcode, nicht Teil der App).
// Startet einen eigenen statischen Server auf app/ (wird am Ende gestoppt), spielt jedes Spiel ganz durch (Maus, Finger, Tastatur),
// misst je Zustand und Breite (Konsole, Überlauf, Zielgrößen, Schriftgröße, verdeckte Spielteile, axe) und nimmt auf.
// Aufruf aus der Repo-Wurzel über den Platzwächter:
// node _quelle/spiele/pruefen.mjs <zielordner> [nur=<spiel>]
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HIER = dirname(fileURLToPath(import.meta.url));
const APP = join(HIER, '..', '..', 'app');
const AXE = join(HIER, '..', '..', '..', '..', 'node_modules', 'axe-core', 'axe.min.js');
const [ziel = 'shots-spiele', ...rest] = process.argv.slice(2);
const NUR = (rest.find((a) => a.startsWith('nur=')) || '').slice(4);
const SCHNELL = rest.includes('schnell');
const NUR_RUHIG = rest.includes('ruhig'); // nur die Läufe mit reduzierter Bewegung
await mkdir(ziel, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  try {
    const pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (pfad === '/__axe.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(axeQuelle); return; }
    const datei = normalize(join(APP, pfad));
    if (!datei.startsWith(APP)) { res.writeHead(403).end(); return; }
    const inhalt = await readFile(datei);
    res.writeHead(200, { 'Content-Type': MIME[extname(datei)] || 'application/octet-stream',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'" });
    res.end(inhalt);
  } catch {
    res.writeHead(404).end('fehlt');
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const BASIS = `http://127.0.0.1:${server.address().port}/spiele/probe.html`;

const GERAETE = {
  1440: { viewport: { width: 1440, height: 900 } },
  820: { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  1180: { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  320: { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
};

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PFAD || undefined,
  args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const bericht = { zeit: new Date().toISOString(), laeufe: [] };
const axeQuelle = await readFile(AXE, 'utf8');

async function seiteOeffnen(geraet, query) {
  const ctx = await browser.newContext({ ...GERAETE[geraet], reducedMotion: query.includes('ruhig=1') ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => {
    // nie Ton: Vorlesen in der Prüfung stumm
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
    window.__fertig = [];
    window.__cls = 0;
    // seit wann die Ansicht gezeichnet steht: die großen Knöpfe sind danach 700 ms gesperrt (gemeinsam.js, Doppeltipp)
    window.__steht = Infinity;
    let nummer = 0;
    const neueAnsicht = () => { window.__steht = Infinity; nummer += 1; const n = nummer; requestAnimationFrame(() => requestAnimationFrame(() => { if (n === nummer) window.__steht = performance.now(); })); };
    new MutationObserver((l) => {
      for (const m of l) if (m.type === 'attributes' ? m.target.matches('.ms') && m.oldValue !== m.target.dataset.zustand : [...m.addedNodes].some((k) => k.nodeType === 1 && (k.matches('.ms') || k.querySelector('.ms')))) neueAnsicht();
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-zustand'], attributeOldValue: true });
    window.__clsQ = []; // Quellen der Verschiebungen, damit ein Wert über 0,01 sich erklären lässt
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.hadRecentInput) continue;
          window.__cls += e.value;
          window.__clsQ.push(`${e.value.toFixed(3)} ${e.sources.map((q) => (q.node && q.node.getAttribute ? q.node.getAttribute('class') || q.node.nodeName : '?')).join(' | ')}`);
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch { /* ohne Messung */ }
    document.addEventListener('minispiel-fertig', (e) => window.__fertig.push(e.detail && e.detail.item), true);
  });
  const seite = await ctx.newPage();
  const konsole = [];
  seite.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') konsole.push(`${m.type()}: ${m.text()}`); });
  seite.on('pageerror', (e) => konsole.push(`pageerror: ${e.message}`));
  await seite.goto(`${BASIS}?${query}`, { waitUntil: 'networkidle' });
  await seite.waitForSelector('.ms');
  await seite.waitForTimeout(250);
  return { ctx, seite, konsole };
}

/** Wartet, bis die großen Knöpfe der gezeichneten Ansicht wieder frei sind. */
const frei = (seite) => seite.waitForFunction(() => performance.now() - window.__steht > 740);

async function messen(seite) {
  return seite.evaluate(() => {
    const root = document.querySelector('.ms');
    const rr = root.getBoundingClientRect();
    const befunde = [];
    const kurz = (el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}${el.getAttribute('aria-label') ? `[${el.getAttribute('aria-label').slice(0, 30)}]` : ''}`;
    const sichtbar = (el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const b = el.getBoundingClientRect();
      return b.width > 0 && b.height > 0 && !el.closest('[hidden]') && !el.closest('[inert]');
    };
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 1) befunde.push({ art: 'ueberlauf-seite', wert: `${doc.scrollWidth}/${doc.clientWidth}` });
    // Bauteile ragen aus dem Spiel
    for (const el of root.querySelectorAll('.ms-kopf *, .ms-seite *, .pz-ziel, .pz-name, .ms-eimer, .ms-wertpille, .ms-marke, .ms-skala, .dl-stand, .dl-vorhang-inhalt')) {
      if (!sichtbar(el) || (el.closest('svg') && el.tagName.toLowerCase() !== 'svg')) continue;
      if (el.closest('.ms-seite') && getComputedStyle(el.closest('.ms-seite')).overflow === 'auto' && !el.matches('.ms-seite')) continue;
      const b = el.getBoundingClientRect();
      if (b.left < rr.left - 1 || b.right > rr.right + 1 || b.top < rr.top - 1 || b.bottom > rr.bottom + 1) befunde.push({ art: 'ragt-heraus', el: kurz(el), b: [b.left, b.top, b.right, b.bottom].map(Math.round) });
    }
    // Seite mit Bildlauf (Text passt nicht)
    for (const el of root.querySelectorAll('.ms-seite, .dl-vorhang')) {
      if (sichtbar(el) && el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY !== 'visible') befunde.push({ art: 'bildlauf', el: kurz(el), wert: `${el.scrollHeight}/${el.clientHeight}` });
    }
    // Zielgrößen
    const ziele = [];
    for (const el of root.querySelectorAll('button, a[href], [role="slider"], [role="radio"]')) {
      if (!sichtbar(el)) continue;
      const b = el.getBoundingClientRect();
      ziele.push([kurz(el), Math.round(b.width), Math.round(b.height)]);
      const spielteil = el.matches('.ms-haupt, .pz-stein, .pz-ziel, .dl-wahl, .dl-zahl, .ms-rund--gross');
      // Eimer: 48 px Greiffläche mit Absicht (Maßstab des Brunnens), die ganze Skala ist zusätzlich antippbar
      // bei 320 px sind die großen Knöpfe mit Absicht 52 px hoch
      if (Math.min(b.width, b.height) < (spielteil && innerWidth > 340 ? 64 : 48)) befunde.push({ art: 'ziel-klein', el: kurz(el), wert: `${Math.round(b.width)}x${Math.round(b.height)}` });
    }
    // Schriftgrößen
    let minSchrift = 99;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode;
      if (!t.nodeValue.trim()) continue;
      const el = t.parentElement;
      if (!el || el.closest('.ms-sr') || !sichtbar(el)) continue;
      let groesse = parseFloat(getComputedStyle(el).fontSize);
      const svg = el.closest('svg');
      if (svg) {
        const ctm = el.getScreenCTM && el.getScreenCTM();
        if (ctm) groesse *= Math.hypot(ctm.a, ctm.b);
      }
      minSchrift = Math.min(minSchrift, groesse);
      if (groesse < 12) befunde.push({ art: 'schrift-klein', el: kurz(el), wert: groesse.toFixed(1), text: t.nodeValue.trim().slice(0, 30) });
    }
    // Spielteile unter Tafel oder Leiste
    const decken = [...root.querySelectorAll('.ms-tafel, .ms-leiste, .ms-kopf-gruppe > *')].filter(sichtbar).map((e) => [e, e.getBoundingClientRect()]);
    for (const el of root.querySelectorAll('.ms-eimer, .pz-ziel, .pz-name, .ms-marke, .ms-wertpille, .ms-skala, .dl-karte, .dl-stand')) {
      if (!sichtbar(el)) continue;
      const b = el.getBoundingClientRect();
      for (const [d, db] of decken) {
        if (d.contains(el)) continue;
        const x = Math.min(b.right, db.right) - Math.max(b.left, db.left);
        const y = Math.min(b.bottom, db.bottom) - Math.max(b.top, db.top);
        if (x > 4 && y > 4) befunde.push({ art: 'verdeckt', el: kurz(el), von: kurz(d), wert: `${Math.round(x)}x${Math.round(y)}` });
      }
    }
    // abgeschnittener Text
    for (const el of root.querySelectorAll('.ms-frage, .ms-satz, .ms-knopf-text, .pz-name, .ms-marke, .dl-wahl-satz, .ms-wer')) {
      if (sichtbar(el) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') befunde.push({ art: 'text-abgeschnitten', el: kurz(el) });
    }
    const haupt = [...root.querySelectorAll('[data-hauptaktion]')].filter(sichtbar).length;
    const woerter = [...root.querySelectorAll('.ms-kicker, .ms-frage, .ms-satz, .ms-tipp, .ms-knopf-text, .ms-wer, .ms-item-text p, .ms-item-name, .dl-vorhang-text, .dl-wahl-kurz, .dl-wahl-satz, .dl-anzahl-frage, .pz-stein-name')]
      .filter(sichtbar).map((e) => e.textContent.trim()).join(' ').split(/\s+/).filter((w) => /[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;
    return { zustand: root.dataset.zustand, lage: root.dataset.lage, befunde, minSchrift: Math.round(minSchrift * 10) / 10, haupt, woerter, cls: Math.round(window.__cls * 1000) / 1000, clsQ: window.__clsQ.slice(0, 6), ziele: ziele.length };
  });
}

async function axe(seite) {
  await seite.addScriptTag({ url: '/__axe.js' });
  return seite.evaluate(async () => {
    const r = await window.axe.run(document.querySelector('.ms'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return r.violations.map((v) => `${v.id}: ${v.nodes.length} · ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
  });
}

async function aufnahme(lauf, seite, name, { mitAxe = false } = {}) {
  // reduzierte Bewegung: direkt nach der Handlung darf nichts laufen (CSS-Übergänge, Animationen, Flüge)
  const laufend = seite.url().includes('ruhig=1') ? await seite.evaluate(() => document.getAnimations()
    .filter((a) => a.playState === 'running')
    .map((a) => `${a.effect && a.effect.target ? a.effect.target.getAttribute('class') : '?'}:${a.animationName || a.transitionProperty || 'flug'}`)) : [];
  await seite.waitForTimeout(350);
  await frei(seite);
  // Spiel ganz ins Bild (wie ein Kind, das zum Spiel gerollt hat) und ein frisches Bild erzwingen
  await seite.evaluate(() => new Promise((ok) => {
    const ms = document.querySelector('.ms');
    const b = ms.getBoundingClientRect();
    if (b.top < 0 || b.bottom > window.innerHeight) window.scrollTo(0, window.scrollY + b.top - Math.max(0, (window.innerHeight - b.height) / 2));
    requestAnimationFrame(() => requestAnimationFrame(ok));
  }));
  await seite.waitForTimeout(60);
  const datei = `${name}.png`;
  // Ist das Spiel höher als der Bildschirm (320 px, die Seite rollt senkrecht, WCAG 1.4.10), ganzes Spiel aufnehmen
  const hoeher = await seite.evaluate(() => document.querySelector('.ms').offsetHeight > window.innerHeight);
  if (hoeher) await seite.locator('.ms').screenshot({ path: join(ziel, datei) });
  else await seite.screenshot({ path: join(ziel, datei) });
  const m = await messen(seite);
  if (laufend.length) m.befunde.push({ art: 'bewegung-trotz-ruhig', wert: laufend.slice(0, 4).join(', ') });
  if (mitAxe) m.axe = await axe(seite);
  lauf.zustaende.push({ name, datei, ...m });
}

const mitte = async (seite, sel) => {
  const b = await seite.locator(sel).first().boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
};

async function ziehen(seite, von, nach) {
  await seite.mouse.move(von[0], von[1]);
  await seite.mouse.down();
  for (let i = 1; i <= 12; i += 1) await seite.mouse.move(von[0] + (nach[0] - von[0]) * i / 12, von[1] + (nach[1] - von[1]) * i / 12);
  await seite.mouse.up();
}

// ---------- Durchläufe ----------
const zusatz = (q) => `${q.includes('sprache=einfach') ? '-einfach' : ''}${q.includes('ruhig=1') ? '-ruhig' : ''}`;
async function schaetzfrage(geraet, thema, art, variante = 'grubenschacht', sprache = '') {
  const q = `spiel=schaetzfrage&variante=${variante}&thema=${thema}${sprache}`;
  const { ctx, seite, konsole } = await seiteOeffnen(geraet, q);
  const name = `sf-${variante === 'burgbrunnen' ? 'stolpen-' : ''}${thema}-${geraet}${zusatz(sprache)}`;
  const lauf = { spiel: 'schaetzfrage', variante, thema, geraet, art, zustaende: [], konsole };
  await aufnahme(lauf, seite, `${name}-1-leer`, { mitAxe: true });
  // Schritt „Alle schätzen gleichzeitig“, dann setzt die Gruppe; Eimer ist bis dahin gesperrt
  if (await seite.locator('.ms-eimer[aria-disabled="true"]').count() !== 1) lauf.zustaende[0].befunde.push({ art: 'eimer-vor-gleichzeitig-frei' });
  if (art === 'tastatur') { await seite.locator('.ms-leiste [data-hauptaktion]').focus(); await seite.keyboard.press('Enter'); }
  else await seite.locator('.ms-leiste [data-hauptaktion]').click();
  await aufnahme(lauf, seite, `${name}-1b-setzen`, { mitAxe: true });
  if (art === 'tastatur') {
    await seite.locator('.ms-eimer').focus();
    for (let i = 0; i < 4; i += 1) await seite.keyboard.press('PageDown');
    await seite.keyboard.press('ArrowDown');
    await seite.keyboard.press('ArrowDown');
  } else if (art === 'finger') {
    const sk = await seite.locator('.ms-skala').boundingBox();
    await seite.touchscreen.tap(sk.x + sk.width / 2, sk.y + sk.height * 0.4);
    await seite.locator('.ms-regler .ms-rund').nth(1).tap();
  } else {
    await seite.keyboard.press('Shift'); // beendet die gezeigte Geste, sonst wandert der Eimer zwischen Messen und Greifen
    const von = await mitte(seite, '.ms-eimer');
    const sk = await seite.locator('.ms-skala').boundingBox();
    await ziehen(seite, von, [von[0], sk.y + sk.height * 0.33]);
  }
  await aufnahme(lauf, seite, `${name}-2-laeuft`, { mitAxe: true });
  if (art === 'tastatur') { await seite.keyboard.press('Tab'); await seite.keyboard.press('Tab'); }
  await seite.locator('.ms-tafel ~ .ms-leiste [data-hauptaktion], .ms-leiste [data-hauptaktion]').first().click();
  await aufnahme(lauf, seite, `${name}-3-einig`);
  if (art === 'tastatur') await seite.keyboard.press('Enter'); else await seite.locator('.ms-leiste [data-hauptaktion]').click();
  // erst fällt der Eimer an der Schätzung vorbei, dann steht die Auflösung
  await seite.locator('[data-zustand="aufloesung"]').waitFor({ timeout: 8000 });
  await aufnahme(lauf, seite, `${name}-4-aufloesung`, { mitAxe: true });
  if (art === 'tastatur') await seite.keyboard.press('Enter'); else await seite.locator('.ms-leiste [data-hauptaktion]').click();
  await seite.waitForTimeout(500);
  await aufnahme(lauf, seite, `${name}-5-geschafft`, { mitAxe: true });
  lauf.fertig = await seite.evaluate(() => window.__fertig);
  await ctx.close();
  return lauf;
}

async function puzzle(geraet, thema, art, sprache = '', stufe = '7-8') {
  // Stufe 7–8: alle drei Herren werden gelegt (der Ablauf unten); Stufe 4–6 hat einen eigenen Lauf (puzzle46)
  const { ctx, seite, konsole } = await seiteOeffnen(geraet, `spiel=puzzle&thema=${thema}${sprache}&stufe=${stufe}`);
  const name = `pz-${thema}-${geraet}${zusatz(sprache)}-${stufe}`;
  const lauf = { spiel: 'puzzle', thema, geraet, art, zustaende: [], konsole };
  await aufnahme(lauf, seite, `${name}-1-leer`, { mitAxe: true });
  const stein = (id) => seite.locator(`.pz-stein[data-teil="${id}"]`);
  const zielEl = (id) => seite.locator(`.pz-ziel[data-zone="${id}"]`);
  if (art === 'tastatur') {
    await stein('bischof').focus();
    await seite.keyboard.press('Enter');
    // erstes freies Ziel ist der Teil des Markgrafen: falsch ablegen
    await seite.keyboard.press('Enter');
    await aufnahme(lauf, seite, `${name}-2-noch-nicht`);
    await stein('bischof').focus();
    await seite.keyboard.press('Space');
    await seite.keyboard.press('ArrowRight');
    await seite.keyboard.press('Enter');
    await aufnahme(lauf, seite, `${name}-3-passt`, { mitAxe: true });
    await stein('burggraf').focus();
    await seite.keyboard.press('Enter');
    await seite.keyboard.press('ArrowRight');
    await seite.keyboard.press('Enter');
    await stein('markgraf').focus();
    await seite.keyboard.press('Enter');
    await seite.keyboard.press('Enter');
  } else {
    const tippen = async (loc) => (art === 'finger' ? loc.tap() : loc.click());
    await tippen(stein('bischof'));
    await aufnahme(lauf, seite, `${name}-2-gewaehlt`);
    await tippen(zielEl('markgraf'));
    await aufnahme(lauf, seite, `${name}-3-noch-nicht`, { mitAxe: true });
    await tippen(seite.locator('.ms-kopf .ms-rund:not(.ms-pause-knopf)').first());
    await aufnahme(lauf, seite, `${name}-4-tipp`);
    if (art === 'maus') {
      await ziehen(seite, await mitte(seite, '.pz-stein[data-teil="bischof"]'), await mitte(seite, '.pz-ziel[data-zone="bischof"]'));
    } else {
      await tippen(stein('bischof')); await tippen(zielEl('bischof'));
    }
    await aufnahme(lauf, seite, `${name}-5-passt`, { mitAxe: true });
    await tippen(stein('burggraf')); await tippen(zielEl('burggraf'));
    await tippen(stein('markgraf')); await tippen(zielEl('markgraf'));
  }
  await seite.locator('.ms[data-zustand="aufloesung"]').waitFor({ timeout: 12000 }); // Schlussbild nach dem letzten Zug abwarten (E10, 20.12.2026)
  await seite.waitForTimeout(400);
  await aufnahme(lauf, seite, `${name}-6-aufloesung`, { mitAxe: true });
  if (art === 'tastatur') await seite.keyboard.press('Enter'); else await seite.locator('.ms-leiste [data-hauptaktion]').click();
  await seite.waitForTimeout(500);
  await aufnahme(lauf, seite, `${name}-7-geschafft`, { mitAxe: true });
  lauf.fertig = await seite.evaluate(() => window.__fertig);
  await ctx.close();
  return lauf;
}

// Stufe 4–6: der Bischof liegt schon; Markgraf und Burggraf legen, dazu der Umschalter auf 7–8 und zurück
async function puzzle46(geraet, thema, art) {
  const { ctx, seite, konsole } = await seiteOeffnen(geraet, `spiel=puzzle&thema=${thema}&stufe=4-6`);
  const name = `pz-${thema}-${geraet}-4-6`;
  const lauf = { spiel: 'puzzle', thema, geraet, art, zustaende: [], konsole };
  const tippen = async (loc) => (art === 'finger' ? loc.tap() : loc.click());
  await aufnahme(lauf, seite, `${name}-1-leer`, { mitAxe: true });
  // Rüge 17.12.: im Spiel kein Stufen-Umschalter; die Stufe steht nur in der Demo-Schublade der Seite (und bei der Lehrkraft)
  if (await seite.locator('.ms .pz-stufe, .ms [data-stufe-link]').count()) lauf.zustaende[0].befunde.push({ art: 'stufenwahl-im-spiel' });
  await seite.locator('.pr-demo > summary').click();
  await aufnahme(lauf, seite, `${name}-1b-demo-schublade`, { mitAxe: true });
  await seite.locator('.pr-demo > summary').click();
  await tippen(seite.locator('.pz-stein[data-teil="markgraf"]')); await tippen(seite.locator('.pz-ziel[data-zone="burggraf"]'));
  await aufnahme(lauf, seite, `${name}-2-noch-nicht-tipp`);
  await tippen(seite.locator('.pz-stein[data-teil="markgraf"]')); await tippen(seite.locator('.pz-ziel[data-zone="markgraf"]'));
  await tippen(seite.locator('.pz-stein[data-teil="burggraf"]')); await tippen(seite.locator('.pz-ziel[data-zone="burggraf"]'));
  await seite.locator('.ms[data-zustand="aufloesung"]').waitFor({ timeout: 12000 }); // Schlussbild nach dem letzten Zug abwarten (E10, 20.12.2026)
  await seite.waitForTimeout(400);
  await aufnahme(lauf, seite, `${name}-3-aufloesung`, { mitAxe: true });
  await seite.locator('.ms-leiste [data-hauptaktion]').click();
  await seite.waitForTimeout(500);
  lauf.fertig = await seite.evaluate(() => window.__fertig);
  await ctx.close();
  return lauf;
}

// Puzzle ohne Wahl der Lehrkraft auf diesem Gerät: Stufe 4–6
async function puzzleStandard(geraet) {
  const { ctx, seite, konsole } = await seiteOeffnen(geraet, 'spiel=puzzle&thema=start');
  const lauf = { spiel: 'puzzle', variante: 'ohne-stufe', thema: 'start', geraet, art: 'maus', zustaende: [], konsole };
  await aufnahme(lauf, seite, `pz-start-${geraet}-ohne-stufe-1-leer`);
  const stufe = await seite.evaluate(() => (document.querySelector('.ms--puzzle') || {}).dataset?.stufe);
  if (stufe !== '4-6') lauf.zustaende.at(-1).befunde.push({ art: 'stufe-ohne-wahl', wert: String(stufe) });
  lauf.fertig = [1];
  await ctx.close();
  return lauf;
}

// Teilung 1485: beide Seiten und Brief ansehen, beraten, gemeinsam entscheiden, Folge, Geschichte
async function dilemma(geraet, thema, art, sprache = '', entscheidung = 'teilen', stufe = '7-8') {
  // Ablauf ohne Rollen je Kind: Lage → beide Seiten → Brief des Boten → beraten → entscheiden → Folge → So war es wirklich
  // Klasse 4–6 und ohne Wahl der Lehrkraft: ein Bildschirm weniger, nach dem Brief gleich entscheiden
  const { ctx, seite, konsole } = await seiteOeffnen(geraet, `spiel=dilemma&thema=${thema}${sprache}${stufe ? `&stufe=${stufe}` : ''}`);
  const name = `dl-${thema}-${geraet}${zusatz(sprache)}-${entscheidung}${stufe === '7-8' ? '' : '-ohne-wahl'}`;
  const lauf = { spiel: 'dilemma', thema, geraet, art, zustaende: [], konsole };
  await aufnahme(lauf, seite, `${name}-1-leer`, { mitAxe: true });
  const klick = async (loc) => (art === 'finger' ? loc.tap() : loc.click());
  const enter = async (loc) => { if (art === 'tastatur') { await loc.focus(); await seite.keyboard.press('Enter'); } else await klick(loc); };
  await enter(seite.locator('.ms-leiste [data-hauptaktion]'));
  await aufnahme(lauf, seite, `${name}-2-seiten`, { mitAxe: true });
  // keine Rolle je Kind: weder Weitergeben noch Verdecken noch Raten
  const verboten = await seite.evaluate(() => ['.dl-halten', '.dl-deckel', '.dl-botewahl', '.dl-rollenliste'].filter((q) => document.querySelector(q)));
  for (const q of verboten) lauf.zustaende.at(-1).befunde.push({ art: 'rolle-je-kind', el: q });
  await enter(seite.locator('.dl-vorhang [data-hauptaktion]'));
  await aufnahme(lauf, seite, `${name}-3-brief`, { mitAxe: true });
  await enter(seite.locator('.dl-vorhang [data-hauptaktion]'));
  if (stufe === '7-8') {
    await aufnahme(lauf, seite, `${name}-4-beraten`, { mitAxe: true });
    await enter(seite.locator('.ms-leiste [data-hauptaktion]'));
  }
  await seite.locator('.ms[data-zustand="entscheiden"]').waitFor();
  await frei(seite);
  // Hände zählen: die gewählte Seite bekommt zwei Hände, die andere eine
  for (const eine of await seite.locator('.dl-wahl .dl-mehr').all()) await klick(eine);
  await klick(seite.locator(`.dl-wahl[data-wahl="${entscheidung}"] .dl-mehr`));
  await aufnahme(lauf, seite, `${name}-5-entscheiden`, { mitAxe: true });
  await enter(seite.locator('.dl-vorhang [data-hauptaktion]'));
  await seite.waitForTimeout(500);
  await aufnahme(lauf, seite, `${name}-6-folge`, { mitAxe: true });
  await enter(seite.locator('.ms-leiste [data-hauptaktion]'));
  await seite.waitForTimeout(500);
  await aufnahme(lauf, seite, `${name}-7-wirklich`, { mitAxe: true });
  await enter(seite.locator('.ms-leiste [data-hauptaktion]'));
  await seite.waitForTimeout(500);
  await aufnahme(lauf, seite, `${name}-8-geschafft`, { mitAxe: true });
  lauf.fertig = await seite.evaluate(() => window.__fertig);
  await ctx.close();
  return lauf;
}

const plan = [];
const art = (g) => (g === '1440' ? 'maus' : g === '1180' ? 'tastatur' : 'finger');
const ruhigeLaeufe = () => [
  ['schaetzfrage', () => schaetzfrage('1440', 'start', 'maus', 'grubenschacht', '&ruhig=1')],
  ['puzzle', () => puzzle('1440', 'start', 'maus', '&ruhig=1')],
  ['dilemma', () => dilemma('1440', 'start', 'maus', '&ruhig=1')],
  ['schaetzfrage', () => schaetzfrage('390', 'start', 'finger', 'grubenschacht', '&ruhig=1')],
];
if (NUR_RUHIG) plan.push(...ruhigeLaeufe());
else for (const g of SCHNELL ? ['1440', '390', '320'] : ['1440', '1180', '820', '390', '320']) {
  for (const t of !SCHNELL && (g === '1440' || g === '390') ? ['start', 'thema2'] : ['start']) {
    plan.push(['schaetzfrage', () => schaetzfrage(g, t, art(g))]);
    plan.push(['puzzle', () => puzzle(g, t, art(g))]);
    plan.push(['dilemma', () => dilemma(g, t, art(g))]);
    if (t === 'start') plan.push(['dilemma', () => dilemma(g, t, art(g), '', 'teilen', '')]);
  }
}
if (!SCHNELL && !NUR_RUHIG) plan.push(['schaetzfrage', () => schaetzfrage('1440', 'start', 'tastatur')]);
if (!SCHNELL && !NUR_RUHIG) {
  plan.push(['puzzle', () => puzzle('1440', 'start', 'tastatur')]);
  plan.push(['dilemma', () => dilemma('1440', 'start', 'tastatur')]);
  plan.push(['schaetzfrage', () => schaetzfrage('1440', 'start', 'maus', 'burgbrunnen')]);
  plan.push(['schaetzfrage', () => schaetzfrage('390', 'start', 'finger', 'burgbrunnen')]);
  plan.push(['schaetzfrage', () => schaetzfrage('390', 'start', 'finger', 'grubenschacht', '&sprache=einfach')]);
  plan.push(['puzzle', () => puzzle('390', 'start', 'finger', '&sprache=einfach')]);
  plan.push(['dilemma', () => dilemma('390', 'start', 'finger', '&sprache=einfach')]);
  plan.push(['dilemma', () => dilemma('1440', 'thema2', 'maus', '', 'zusammen')]);
  plan.push(['dilemma', () => dilemma('390', 'start', 'finger', '', 'zusammen')]);
  plan.push(['puzzle', () => puzzle46('1440', 'start', 'maus')]);
  plan.push(['puzzle', () => puzzle46('390', 'start', 'finger')]);
}
if (!SCHNELL && !NUR_RUHIG) plan.push(...ruhigeLaeufe());
plan.push(['puzzle', () => puzzleStandard('1440')]);
if (SCHNELL) plan.push(['puzzle', () => puzzle46('1440', 'start', 'maus')], ['puzzle', () => puzzle46('390', 'start', 'finger')]);

try {
  // vier Läufe nebeneinander, jeder in eigenem Browserkontext; der Bericht behält die Reihenfolge des Plans
  const offen = plan.filter(([spiel]) => !NUR || NUR === spiel).map((eintrag, nr) => [nr, ...eintrag]);
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (offen.length) {
      const [nr, spiel, lauf] = offen.shift();
      try {
        bericht.laeufe[nr] = await lauf();
      } catch (fehler) {
        bericht.laeufe[nr] = { spiel, nr, fehler: String(fehler.message || fehler).split('\n').slice(0, 14).join(' | ') };
      }
    }
  }));
} finally {
  await browser.close();
  server.close();
}
await writeFile(join(ziel, `pruefung${NUR ? `-${NUR}` : ''}${NUR_RUHIG ? '-ruhig' : ''}${SCHNELL ? '-schnell' : ''}.json`), JSON.stringify(bericht, null, 1));
let summe = 0;
for (const l of bericht.laeufe) {
  if (l.fehler) { console.log(`FEHLER ${l.spiel} (Lauf ${l.nr}): ${l.fehler}`); summe += 1; continue; }
  const bef = l.zustaende.flatMap((z) => z.befunde.map((b) => `${z.name}: ${b.art} ${b.el || ''} ${b.wert || ''} ${b.von || ''}`));
  const ax = l.zustaende.flatMap((z) => (z.axe || []).map((a) => `${z.name}: axe ${a}`));
  const ko = l.konsole;
  summe += bef.length + ax.length + ko.length + (l.fertig && l.fertig.length === 1 ? 0 : 1);
  console.log(`${l.spiel} ${l.variante || ''} ${l.thema} ${l.geraet} ${l.art}: Befunde ${bef.length}, axe ${ax.length}, Konsole ${ko.length}, Ende-Meldung ${l.fertig ? l.fertig.length : 0}, min. Schrift ${Math.min(...l.zustaende.map((z) => z.minSchrift))}, Wörter ${l.zustaende.map((z) => z.woerter).join('/')}`);
  for (const z of [...bef, ...ax, ...ko].slice(0, 12)) console.log(`   ${z}`);
}
console.log(`GESAMT ${summe}`);
