/* klasseSachsen · Service Worker: alle Besucherseiten mit Skripten, Stilen, Schriften, Bildern und Vorlese-Tönen werden beim
   Einrichten gespeichert, damit die Gruppe in Burgmauern ohne Netz weiterspielt.
   Seiten: zuerst Netz, sonst Speicher; fehlt eine Seite im Speicher, kommt die Offline-Seite statt still der Startseite.
   Dateien: aus dem Speicher, im Hintergrund erneuert; Tonanfragen mit Bereich (Range) bekommen 206 aus dem Speicher.
   Neue Fassung: wartet, bis die Seite „jetzt neu laden“ sagt (stil/geraet.js zeigt den Hinweis, nie mitten im Minispiel).
   Fremde Adressen und Schnittstellen nie aus dem Speicher. Die Liste KERN schreibt _quelle/robust.mjs. */
'use strict';
// KERN-ANFANG (erzeugt von _quelle/robust.mjs, nicht von Hand ändern)
var FASSUNG = '74d2175bee';
var KERN = [
  './',
  '404.html', 'albrechtsburg.html', 'barrierefreiheit.html', 'bild/3d/karte-1keller-h1.webp',
  'bild/3d/karte-1keller-t2-h1.webp', 'bild/3d/karte-1og-h1.webp', 'bild/3d/karte-1og-t2-h1.webp', 'bild/3d/karte-2keller-h1.webp',
  'bild/3d/karte-2keller-t2-h1.webp', 'bild/3d/karte-2og-h1.webp', 'bild/3d/karte-2og-t2-h1.webp', 'bild/3d/karte-3og-h1.webp',
  'bild/3d/karte-3og-t2-h1.webp', 'bild/3d/karte-eg-h1.webp', 'bild/3d/karte-eg-t2-h1.webp', 'bild/3d/karte-ganz-h1.webp',
  'bild/3d/karte-ganz-t2-h1.webp', 'bild/3d/karte-ganz-t2.webp', 'bild/3d/karte-ganz-v6.webp', 'bild/3d/ruprecht.webp',
  'bild/3d/schnitt-hoch-t2.webp', 'bild/3d/schnitt-hoch.webp', 'bild/3d/schnitt-quer-t2.webp', 'bild/3d/schnitt-quer.webp',
  'bild/3d/start-hoch-t2.webp', 'bild/3d/start-hoch-v7.webp', 'bild/3d/start-hoch.webp', 'bild/3d/start-quer-t2.webp',
  'bild/3d/start-quer-v7.webp', 'bild/3d/start-quer.webp', 'bild/figur/brust.webp', 'bild/figur/brustkreuz.webp',
  'bild/figur/fahne.webp', 'bild/figur/grubenlampe.webp', 'bild/figur/grund.webp', 'bild/figur/hals.webp',
  'bild/figur/halskrause.webp', 'bild/figur/hand-links.webp', 'bild/figur/hand-rechts.webp', 'bild/figur/harfe.webp',
  'bild/figur/hermelinkragen.webp', 'bild/figur/kartenstab.webp', 'bild/figur/kopf.webp', 'bild/figur/kurhut.webp',
  'bild/figur/lutherrose.webp', 'bild/figur/pagenkappe.webp', 'bild/figur/porzellankanne.webp', 'bild/figur/ruecken.webp',
  'bild/figur/waldhorn.webp', 'bild/karte/sachsen-gemalt-2048.webp', 'bild/karte/sachsen-gemalt.webp', 'bild/szene/burgbrunnen.webp',
  'bild/szene/grubenschacht.webp', 'bild/szene/kamelienhaus-beschlagen.webp', 'bild/szene/kamelienhaus.webp', 'bild/szene/schlosspark.webp',
  'bild/verwaltung/ort-albrechtsburg-klein.webp', 'bild/verwaltung/ort-albrechtsburg.webp', 'bild/verwaltung/ort-pillnitz-klein.webp', 'bild/verwaltung/ort-pillnitz.webp',
  'bild/verwaltung/ort-stolpen-klein.webp', 'bild/verwaltung/ort-stolpen.webp', 'bild/verwaltung/zeit-klassenzimmer-klein.webp', 'bild/verwaltung/zeit-projekttag-klein.webp',
  'bildbeitrag/antworten.js', 'bildbeitrag/collage-zeichnen.js', 'bildbeitrag/collage.js', 'bildbeitrag/einstellungen-seite.js',
  'bildbeitrag/einstellungen.css', 'bildbeitrag/einstellungen.js', 'bildbeitrag/freigabe.js', 'bildbeitrag/galerie/a.webp',
  'bildbeitrag/galerie/b.webp', 'bildbeitrag/galerie/beitrag.webp', 'bildbeitrag/galerie/c.webp', 'bildbeitrag/galerie/d.webp',
  'bildbeitrag/galerie/e.webp', 'bildbeitrag/galerie/f.webp', 'bildbeitrag/galerie/galerie-1.webp', 'bildbeitrag/galerie/galerie-2.webp',
  'bildbeitrag/galerie/galerie-3.webp', 'bildbeitrag/galerie/galerie-4.webp', 'bildbeitrag/items.js', 'bildbeitrag/items/basaltsaeule.webp',
  'bildbeitrag/items/bischofsburg.webp', 'bildbeitrag/items/burg-oder-schloss-schloss.webp', 'bildbeitrag/items/burg-oder-schloss.webp', 'bildbeitrag/items/coselturm.webp',
  'bildbeitrag/items/eimer.webp', 'bildbeitrag/items/felsen-drei-herren.webp', 'bildbeitrag/items/geschwungenes-dach-saechsisch.webp', 'bildbeitrag/items/geschwungenes-dach.webp',
  'bildbeitrag/items/geteilte-karte.webp', 'bildbeitrag/items/kamelienhaus-eis.webp', 'bildbeitrag/items/kamelienhaus.webp', 'bildbeitrag/items/porzellan-europa.webp',
  'bildbeitrag/items/porzellan.webp', 'bildbeitrag/items/riesenschaukel.webp', 'bildbeitrag/sammlung.js', 'bildbeitrag/ton/freigabe-gruppe-einfach.json',
  'bildbeitrag/ton/freigabe-gruppe-einfach.mp3', 'bildbeitrag/ton/freigabe-gruppe-normal.json', 'bildbeitrag/ton/freigabe-gruppe-normal.mp3', 'bildbeitrag/ton/item-basaltsaeule-einfach.json',
  'bildbeitrag/ton/item-basaltsaeule-einfach.mp3', 'bildbeitrag/ton/item-basaltsaeule-normal.json', 'bildbeitrag/ton/item-basaltsaeule-normal.mp3', 'bildbeitrag/ton/item-bischofsburg-einfach.json',
  'bildbeitrag/ton/item-bischofsburg-einfach.mp3', 'bildbeitrag/ton/item-bischofsburg-normal.json', 'bildbeitrag/ton/item-bischofsburg-normal.mp3', 'bildbeitrag/ton/item-burg-oder-schloss-einfach.json',
  'bildbeitrag/ton/item-burg-oder-schloss-einfach.mp3', 'bildbeitrag/ton/item-burg-oder-schloss-normal.json', 'bildbeitrag/ton/item-burg-oder-schloss-normal.mp3', 'bildbeitrag/ton/item-coselturm-einfach.json',
  'bildbeitrag/ton/item-coselturm-einfach.mp3', 'bildbeitrag/ton/item-coselturm-normal.json', 'bildbeitrag/ton/item-coselturm-normal.mp3', 'bildbeitrag/ton/item-eimer-einfach.json',
  'bildbeitrag/ton/item-eimer-einfach.mp3', 'bildbeitrag/ton/item-eimer-normal.json', 'bildbeitrag/ton/item-eimer-normal.mp3', 'bildbeitrag/ton/item-geschwungenes-dach-einfach.json',
  'bildbeitrag/ton/item-geschwungenes-dach-einfach.mp3', 'bildbeitrag/ton/item-geschwungenes-dach-normal.json', 'bildbeitrag/ton/item-geschwungenes-dach-normal.mp3', 'bildbeitrag/ton/item-geteilte-karte-einfach.json',
  'bildbeitrag/ton/item-geteilte-karte-einfach.mp3', 'bildbeitrag/ton/item-geteilte-karte-normal.json', 'bildbeitrag/ton/item-geteilte-karte-normal.mp3', 'bildbeitrag/ton/item-kamelienhaus-einfach.json',
  'bildbeitrag/ton/item-kamelienhaus-einfach.mp3', 'bildbeitrag/ton/item-kamelienhaus-normal.json', 'bildbeitrag/ton/item-kamelienhaus-normal.mp3', 'bildbeitrag/ton/item-porzellan-einfach.json',
  'bildbeitrag/ton/item-porzellan-einfach.mp3', 'bildbeitrag/ton/item-porzellan-normal.json', 'bildbeitrag/ton/item-porzellan-normal.mp3', 'bildbeitrag/ton/item-riesenschaukel-einfach.json',
  'bildbeitrag/ton/item-riesenschaukel-einfach.mp3', 'bildbeitrag/ton/item-riesenschaukel-normal.json', 'bildbeitrag/ton/item-riesenschaukel-normal.mp3', 'bildbeitrag/ton/probe-einfach.json',
  'bildbeitrag/ton/probe-einfach.mp3', 'bildbeitrag/ton/probe-normal.json', 'bildbeitrag/ton/probe-normal.mp3', 'bildbeitrag/vorlesen.js',
  'collage.html', 'datenschutz.html', 'einstellungen.html', 'freigabe.html',
  'hilfe.html', 'index.html', 'karte.html', 'ki.html',
  'lehrkraft-freigabe.html', 'lehrkraft-gruppen.html', 'lehrkraft.html', 'manifest.webmanifest',
  'marke/app-192.png', 'marke/app-512.png', 'marke/app-maskable-512.png', 'marke/sbg-bildmarke-180.png',
  'marke/sbg-bildmarke-32.png', 'marke/sbg-bildmarke.svg', 'marke/sbg-schloesserland-logo.svg', 'sammlung.html',
  'schrift/atkinson-400.woff2', 'schrift/atkinson-700.woff2', 'schrift/fraunces-400-700.woff2', 'schrift/gabarito-800.woff2',
  'schrift/nunito-sans-400.woff2', 'schrift/nunito-sans-700.woff2', 'schrift/nunito-sans-800.woff2', 'spiele/bilder.js',
  'spiele/daten/burgberg.js', 'spiele/dilemma.js', 'spiele/gemeinsam.js', 'spiele/inhalte.js',
  'spiele/minispiele.css', 'spiele/puzzle.js', 'spiele/quellenraetsel.js', 'spiele/schaetzfrage.js',
  'spiele/suchbild.js', 'spiele/suchen-zuordnen.css', 'spiele/szenen.js', 'spiele/zuordnen.js',
  'spielwelt/figur.js', 'spielwelt/finale.js', 'spielwelt/gruppencodes.json', 'spielwelt/karte-auswahl.js',
  'spielwelt/karte.js', 'spielwelt/kopfmass.js', 'spielwelt/offline.js', 'spielwelt/ortpruefung.js',
  'spielwelt/spielstand.js', 'spielwelt/start.js', 'spielwelt/station.js', 'spielwelt/vorlesen.js',
  'station-bischofsburg.html', 'station-burgbrunnen.html', 'station-coselturm.html', 'station-kamelie.html',
  'station-porzellan.html', 'station-schlosshof.html', 'station-spielplatz.html', 'station-wappensaal.html',
  'station-wasserpalais.html', 'station-wendelstein.html', 'station.html', 'stats.js',
  'stil/bildbeitrag.css', 'stil/erscheinungsbild.css', 'stil/erscheinungsbild.js', 'stil/figur.css',
  'stil/geraet.js', 'stil/hilfe.css', 'stil/hilfe.js', 'stil/installieren.js',
  'stil/lehrkraft-weg.css', 'stil/lesbarkeit.js', 'stil/lese-ampel.js', 'stil/ortpruefung.css',
  'stil/quer.css', 'stil/rahmen.css', 'stil/rahmen.js', 'stil/robust.css',
  'stil/speicher-check.js', 'stil/spielwelt-karte.css', 'stil/spielwelt.css', 'stil/verwaltung-aktionen.js',
  'stil/verwaltung-ansichten.css', 'stil/verwaltung.css', 'stil/verwaltung.js',
];
// KERN-ENDE
var SPEICHER = 'klassesachsen-kern-' + FASSUNG;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SPEICHER).then(function (c) {
    return Promise.allSettled(KERN.map(function (pfad) { return c.add(new Request(pfad, { credentials: 'same-origin' })); }));
  }));
});

/* Erste Einrichtung: sofort übernehmen. Spätere Fassungen warten auf die Nachricht der Seite. */
self.addEventListener('message', function (e) {
  if (e.data === 'fassung-uebernehmen') self.skipWaiting();
  /* „Bereit ohne Netz“ nur, wenn jede Datei des Kerns gespeichert ist; Fehlendes wird hier nachgeladen */
  if (e.data === 'kern-pruefen' && e.ports[0]) {
    e.waitUntil(caches.open(SPEICHER).then(function (c) {
      return Promise.all(KERN.map(function (pfad) {
        return c.match(pfad, { ignoreSearch: true }).then(function (da) {
          if (da) return true;
          return c.add(new Request(pfad, { credentials: 'same-origin' })).then(function () { return true; }, function () { return false; });
        });
      }));
    }).then(function (alle) { e.ports[0].postMessage({ fehlt: alle.filter(function (da) { return !da; }).length }); }));
  }
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) { return n.indexOf('klassesachsen-') === 0 && n !== SPEICHER; })
      .map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

function eigeneDatei(url) {
  return url.origin === self.location.origin && url.pathname.indexOf(new URL('./', self.location).pathname) === 0
    && url.pathname.indexOf('/api/') === -1;
}

var OFFLINE_SEITE = '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Ohne Netz · klasseSachsen</title>'
  + '<link rel="stylesheet" href="stil/erscheinungsbild.css"><link rel="stylesheet" href="stil/rahmen.css"><link rel="stylesheet" href="stil/robust.css">'
  + '</head><body class="offline-seite"><main class="offline-tafel"><p class="kicker">Ohne Netz</p>'
  + '<h1>Diese Seite war noch nicht geladen</h1>'
  + '<p>Ohne Netz zeigt das Gerät nur Seiten, die es schon gespeichert hat. Euer Spielstand bleibt erhalten.</p>'
  + '<p>Sobald wieder Netz da ist, öffnet die Seite noch einmal.</p>'
  + '<p class="offline-wege"><a class="haupt" href="karte.html">Zur Karte</a> <a class="neben" href="sammlung.html">Zur Sammlung</a></p>'
  + '</main></body></html>';

function offlineSeite() {
  return new Response(OFFLINE_SEITE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

/* Ton und Video fragen mit „Range“: aus dem gespeicherten Ganzen den Bereich schneiden */
function bereich(req, antwort) {
  var kopf = req.headers.get('range');
  if (!kopf) return antwort;
  var m = /bytes=(\d*)-(\d*)/.exec(kopf);
  if (!m) return antwort;
  return antwort.arrayBuffer().then(function (daten) {
    var ende = m[2] ? Math.min(Number(m[2]), daten.byteLength - 1) : daten.byteLength - 1;
    var anfang = m[1] ? Number(m[1]) : Math.max(0, daten.byteLength - Number(m[2] || 0));
    return new Response(daten.slice(anfang, ende + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': antwort.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + anfang + '-' + ende + '/' + daten.byteLength,
      'Content-Length': String(ende - anfang + 1), 'Accept-Ranges': 'bytes' } });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (!eigeneDatei(url)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (antwort) {
      if (antwort.ok && antwort.type === 'basic') {
        var kopie = antwort.clone();
        caches.open(SPEICHER).then(function (c) { return c.put(url.pathname, kopie); });
      }
      return antwort;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (treffer) {
        if (treffer) return treffer;
        // Ordneradresse ohne Dateiname: Startseite
        if (/\/$/.test(url.pathname)) return caches.match('index.html').then(function (start) { return start || offlineSeite(); });
        return offlineSeite();
      });
    }));
    return;
  }
  var mitBereich = req.headers.has('range');
  e.respondWith(caches.match(req.url, { ignoreSearch: true }).then(function (treffer) {
    if (treffer && mitBereich) return bereich(req, treffer);
    var netz = fetch(req).then(function (antwort) {
      if (antwort.ok && antwort.status === 200 && antwort.type === 'basic') {
        var kopie = antwort.clone();
        caches.open(SPEICHER).then(function (c) { return c.put(req.url.split('?')[0], kopie); });
      }
      return antwort;
    });
    if (treffer) {
      netz.catch(function () { return treffer; });
      return treffer;
    }
    return netz;
  }));
});
