/* klasseSachsen · Ortsprüfung am Schild: QR-Scanner in der App (Kamera + eingebauter
   BarcodeDetector des Browsers, kein Zusatzpaket), Kamera-Hinweis vor dem Zugriff, Standort-Schalter (standardmäßig aus, Vergleich
   nur auf dem Gerät, nichts gespeichert oder gesendet) und Erkennen fremder QR-Inhalte. Fremde Adressen werden nie geöffnet.
   Formulare: [data-qr-form] (Karte, Burg; Absenden in karte-auswahl.js) und [data-ortpruefung-form] (Station; station.js).
   Schnittstelle: window.klasseSachsenOrtpruefung.einordnen(form, text) und .meldung(ergebnis) für die Meldung beim Eintippen. */
(function () {
  'use strict';
  var stand = window.klasseSachsenSpielstand;
  var formulare = Array.prototype.slice.call(document.querySelectorAll('[data-qr-form], [data-ortpruefung-form]'));
  /* Beispielcode mit einem Tipp: ohne Schild am Eingang endete der Neuanfang vor dieser Abfrage (Kindersicht 22.12.2026) */
  formulare.forEach(function (form) {
    var probe = form.querySelector('[data-ort-probe]');
    if (probe) probe.addEventListener('click', function () { form.querySelector('input').value = probe.getAttribute('data-ort-probe'); form.requestSubmit(); });
  });
  var RADIUS_M = 300;
  var SCAN_DAUER_MS = 45000;
  var ordnen = function (w) { return String(w || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^([A-Z]+)(\d+)$/, '$1-$2'); };
  var icon = function (id) { return '<svg class="i" aria-hidden="true" focusable="false"><use href="#i-' + id + '"/></svg>'; };
  var unsereHosts = [window.location.host, 'kirakisolutions.com', 'www.kirakisolutions.com'];

  function ortsCodes(form) {
    var liste = {};
    (form.getAttribute('data-ortcodes') || '').split('|').forEach(function (paar) {
      var teil = paar.split(':');
      if (teil[0]) liste[teil[0]] = teil.slice(1).join(':');
    });
    return liste;
  }

  /* Was steckt im QR-Code oder im Feld? eigen · anderer-ort · gruppe · falsch · fremd · leer */
  function einordnen(form, text) {
    var roh = String(text || '').trim();
    if (!roh) return { art: 'leer' };
    var codes = ortsCodes(form);
    var eigen = form.getAttribute('data-code');
    var kandidat = roh;
    if (/^[a-z][a-z0-9+.-]*:/i.test(roh) || /[/\\]/.test(roh) || /\.[a-z]{2,}/i.test(roh)) {
      /* Adresse: nur unsere eigene Quest-Adresse zählt; alles andere ist fremd und wird nie geöffnet */
      var url = null;
      try { url = new URL(roh); } catch (fehler) { url = null; }
      var unsere = url && /^https?:$/.test(url.protocol) && unsereHosts.indexOf(url.host) > -1 && url.pathname.indexOf('/klassesachsen/app/') > -1;
      if (!unsere) return { art: 'fremd' };
      kandidat = url.searchParams.get('ortcode') || url.searchParams.get('code') || '';
    }
    var code = ordnen(kandidat);
    if (code && code === eigen) return { art: 'eigen', code: code };
    if (codes[code]) return { art: 'anderer-ort', code: code, name: codes[code] };
    if (/^[A-Z]{4}-\d{4}$/.test(code)) return { art: 'gruppe', code: code };
    if (/^[A-Z]{3}-\d$/.test(code)) return { art: 'falsch', code: code };
    return { art: 'fremd' };
  }

  function meldung(e, form) {
    var hier = form && form.getAttribute('data-ort-name');
    switch (e.art) {
      case 'leer': return 'Tippt den Code vom Schild ein. Er hat drei Buchstaben und eine Zahl.';
      case 'fremd': return 'Das ist kein Code dieser Quest. Er gehört nicht zu klasseSachsen. Sucht das klasseSachsen-Schild am Eingang.';
      case 'anderer-ort': return 'Dieser Code gehört zu ' + e.name + (hier ? ', nicht zu ' + hier : '') + '. Schaut auf das Schild am Eingang.';
      case 'gruppe': return 'Das ist ein Gruppencode. Hier braucht ihr den Code vom Schild am Eingang.';
      default: return 'Dieser Code passt nicht zu diesem Ort. Schaut noch mal auf das Schild.';
    }
  }

  function zeigen(form, text, art) {
    var m = form.querySelector('.sw-code-meldung');
    if (!m) return;
    if (art) m.setAttribute('data-art', art); else m.removeAttribute('data-art');
    m.textContent = text;
  }

  /* wie karte-auswahl.js: auf der Burg und der Station gilt der Ort der Seite (body data-ort), auf der Sachsen-Karte der Ort des Formulars */
  /* Sichtbar machen nur in der eigenen Tafel (scrollt nie die ganze Seite unter der Karte weg) */
  function insBild(el) {
    var box = el.parentElement;
    while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if (!box || box === document.body) return;
    var a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom + 12;
    else if (a.top < b.top) box.scrollTop -= b.top - a.top + 12;
  }
  function ortVon(form) { return document.body.getAttribute('data-ort') || form.getAttribute('data-ort-id'); }

  /* Ort bestätigt (Scan oder Standort): Karte und Burg gehen zur Station, die Station startet neu und damit das Spiel */
  function weiter(form) {
    if (stand) stand.ortBestaetigen(ortVon(form));
    zeigen(form, 'Ort bestätigt. Das Spiel startet.', 'gut');
    window.setTimeout(function () {
      if (form.getAttribute('action')) window.location.href = form.getAttribute('action');
      else window.location.reload();
    }, 600);
  }

  /* ---------- QR-Scanner ---------- */
  var kannLesen = typeof window.BarcodeDetector === 'function' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  function scannerBauen(form) {
    var box = document.createElement('div');
    box.className = 'sw-scan';
    box.innerHTML = '<button type="button" class="haupt sw-scan-knopf" data-scan-start>' + icon('qr') + ' QR-Code scannen</button>'
      + '<div class="sw-scan-hinweis" data-scan-hinweis hidden></div>'
      + '<div class="sw-scan-sucher" data-scan-sucher hidden><video muted playsinline aria-label="Kamerabild: QR-Code in den Rahmen halten"></video>'
      + '<span class="sw-scan-rahmen" aria-hidden="true"></span>'
      + '<button type="button" class="neben sw-scan-stopp" data-scan-stopp>Kamera aus</button></div>'
      + '<p class="sw-scan-satz">oder Code eintippen:</p>';
    var zeile = form.querySelector('.sw-code-zeile');
    zeile.parentNode.insertBefore(box, zeile);
    var start = box.querySelector('[data-scan-start]');
    var hinweis = box.querySelector('[data-scan-hinweis]');
    var sucher = box.querySelector('[data-scan-sucher]');
    var video = sucher.querySelector('video');
    var strom = null, zeitgeber = 0, ende = 0, leser = null;

    function stopp() {
      window.clearTimeout(zeitgeber);
      if (strom) strom.getTracks().forEach(function (t) { t.stop(); });
      strom = null;
      video.srcObject = null;
      sucher.hidden = true;
      start.hidden = false;
    }
    function hinweisZeigen(html, knoepfe) {
      hinweis.innerHTML = html + (knoepfe || '');
      hinweis.hidden = false;
      var nein = hinweis.querySelector('[data-scan-nein]');
      if (nein) nein.addEventListener('click', function () { hinweis.hidden = true; form.querySelector('input').focus({ preventScroll: true }); });
      var ja = hinweis.querySelector('[data-scan-ja]');
      if (ja) ja.addEventListener('click', kameraAn);
      (ja || nein || start).focus({ preventScroll: true });
      insBild(hinweis);
    }
    function suchen() {
      if (!strom) return;
      if (Date.now() > ende) {
        stopp();
        hinweisZeigen('<p>Kein QR-Code erkannt. Haltet das Tablet ruhig, etwa eine Armlänge vor das Schild, oder tippt den Code ein.</p>',
          '<div class="sw-scan-knoepfe"><button type="button" class="neben" data-scan-ja>Noch mal scannen</button></div>');
        return;
      }
      var weiterSuchen = function () { zeitgeber = window.setTimeout(suchen, 220); };
      if (video.readyState < 2) { weiterSuchen(); return; }
      leser.detect(video).then(function (treffer) {
        var qr = treffer && treffer[0];
        if (!qr) { weiterSuchen(); return; }
        stopp();
        var e = einordnen(form, qr.rawValue);
        if (e.art === 'eigen') {
          var feld = form.querySelector('input');
          feld.value = e.code;
          weiter(form);
          return;
        }
        zeigen(form, meldung(e, form), 'fehler');
        start.innerHTML = icon('qr') + ' Noch mal scannen';
      }).catch(weiterSuchen);
    }
    function kameraAn() {
      hinweis.hidden = true;
      try { leser = leser || new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (fehler) { leser = null; }
      if (!leser) { nichtMoeglich(); return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function (s) {
        strom = s;
        video.srcObject = s;
        start.hidden = true;
        sucher.hidden = false;
        insBild(sucher);
        zeigen(form, 'Haltet den QR-Code vom Schild in den Rahmen.', '');
        var p = video.play();
        if (p && p.catch) p.catch(function (f) { if (window.console) console.warn('Kamerabild startet nicht', f); });
        ende = Date.now() + SCAN_DAUER_MS;
        suchen();
      }).catch(function (fehler) {
        var gesperrt = fehler && (fehler.name === 'NotAllowedError' || fehler.name === 'SecurityError');
        var keine = fehler && (fehler.name === 'NotFoundError' || fehler.name === 'OverconstrainedError');
        hinweisZeigen(gesperrt
          ? '<p><b>Die Kamera ist gesperrt.</b> Kein Problem: Tippt den Code vom Schild unten ein. Die Kamera könnt ihr später in den Einstellungen des Browsers erlauben.</p>'
          : keine ? '<p><b>Keine Kamera gefunden.</b> Tippt den Code vom Schild unten ein.</p>'
            : '<p><b>Die Kamera startet gerade nicht.</b> Tippt den Code vom Schild unten ein.</p>');
        hinweis.setAttribute('data-art', 'gesperrt');
        form.querySelector('input').focus({ preventScroll: true });
      });
    }
    function nichtMoeglich() {
      hinweisZeigen('<p><b>Dieser Browser kann QR-Codes nicht selbst lesen</b> (zum Beispiel Safari auf iPhone und iPad). So geht es trotzdem: '
        + 'Öffnet die Kamera-App des Geräts und richtet sie auf den QR-Code. Der Link öffnet diesen Ort und bestätigt ihn. Oder tippt den Code unten ein.</p>',
        '<div class="sw-scan-knoepfe"><button type="button" class="neben" data-scan-nein>Code eintippen</button></div>');
      hinweis.setAttribute('data-art', 'info');
    }
    start.addEventListener('click', function () {
      hinweis.removeAttribute('data-art');
      if (!kannLesen) { nichtMoeglich(); return; }
      /* Hinweis vor dem Zugriff: wozu die Kamera, dass nichts gespeichert wird; erst der zweite Knopf fragt den Browser */
      hinweisZeigen('<p><b>Die Kamera sucht nur den QR-Code auf dem Schild.</b> Es wird kein Foto gemacht, nichts gespeichert und nichts gesendet. '
        + 'Gleich fragt das Gerät, ob die Kamera an darf.</p>',
        '<div class="sw-scan-knoepfe"><button type="button" class="haupt" data-scan-ja>Kamera einschalten</button>'
        + '<button type="button" class="sw-textlink" data-scan-nein>Lieber eintippen</button></div>');
    });
    sucher.querySelector('[data-scan-stopp]').addEventListener('click', function () { stopp(); zeigen(form, '', ''); start.focus(); });
    var aufklapp = form.closest('details');
    if (aufklapp) aufklapp.addEventListener('toggle', function () { if (!aufklapp.open) stopp(); });
    window.addEventListener('pagehide', stopp);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopp(); });
    return box;
  }

  /* ---------- Standort (optional, Anlage 2: GPS optional; ohne Standort greift der QR-Code) ---------- */
  function abstandM(a, b) {
    var r = Math.PI / 180, R = 6371000;
    var dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  var weite = function (m) { return m < 1000 ? 'etwa ' + Math.max(10, Math.round(m / 10) * 10) + ' m' : 'etwa ' + Math.round(m / 1000) + ' km'; };

  function standortBauen(form) {
    var lage = (form.getAttribute('data-lage') || '').split(',').map(Number);
    if (lage.length !== 2 || lage.some(isNaN)) return;
    var box = document.createElement('div');
    box.className = 'sw-standort';
    var id = 'standort-' + (form.getAttribute('data-ort-id') || 'ort') + '-' + formulare.indexOf(form);
    box.innerHTML = '<label class="sw-schalter" for="' + id + '"><input type="checkbox" role="switch" id="' + id + '" aria-describedby="' + id + '-hilfe">'
      + '<span class="sw-schalter-spur" aria-hidden="true"></span><span>Standort zusätzlich nutzen</span></label>'
      + '<p class="sw-standort-hilfe" id="' + id + '-hilfe">Aus ist Standard. Wenn an, prüft nur dieses Gerät, ob ihr am Ort seid. '
      + 'Der Standort wird nicht gespeichert und nicht gesendet.</p>'
      + '<p class="sw-standort-meldung" role="status" aria-live="polite"></p>';
    form.appendChild(box);
    var schalter = box.querySelector('input');
    var m = box.querySelector('.sw-standort-meldung');
    var sagen = function (t, art) { m.textContent = t; if (art) m.setAttribute('data-art', art); else m.removeAttribute('data-art'); if (t) insBild(m); };
    schalter.addEventListener('change', function () {
      if (!schalter.checked) { sagen(''); return; }
      if (!navigator.geolocation) { schalter.checked = false; sagen('Dieses Gerät liefert keinen Standort. Scannt den QR-Code oder tippt den Code ein.', 'fehler'); return; }
      sagen('Standort wird geprüft …');
      navigator.geolocation.getCurrentPosition(function (pos) {
        if (!schalter.checked) return;
        /* nur dieser Vergleich, danach ist der Standort vergessen: keine Speicherung, kein Versand */
        var weg = abstandM([pos.coords.latitude, pos.coords.longitude], lage);
        var genau = pos.coords.accuracy || 0;
        if (weg <= RADIUS_M && genau <= RADIUS_M) { sagen('Standort passt: Ihr seid bei ' + form.getAttribute('data-ort-name') + '.', 'gut'); weiter(form); return; }
        if (weg <= RADIUS_M) { sagen('Der Standort ist zu ungenau. Scannt lieber den QR-Code vom Schild.', 'fehler'); return; }
        sagen('Ihr seid ' + weite(weg) + ' von ' + form.getAttribute('data-ort-name') + ' entfernt. Am Ort scannt ihr den QR-Code am Schild.', 'fehler');
      }, function (fehler) {
        schalter.checked = false;
        sagen(fehler && fehler.code === 1
          ? 'Standort nicht erlaubt. Kein Problem: Scannt den QR-Code oder tippt den Code ein.'
          : 'Kein Standort gefunden. Scannt den QR-Code oder tippt den Code ein.', 'fehler');
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
  }

  /* ---------- QR-Code mit der Kamera-App des Geräts: Adresse ?ortcode=… (oder ?code=…) bestätigt diesen Ort ---------- */
  function ausAdresse() {
    var p = new URLSearchParams(window.location.search);
    var wert = ordnen(p.get('ortcode') || p.get('code'));
    if (!wert) return;
    formulare.forEach(function (form) {
      if (form.getAttribute('data-code') === wert && stand) stand.ortBestaetigen(ortVon(form));
    });
    /* Adresse bleibt, wie sie ist: erneutes Laden bestätigt denselben Ort noch einmal, ohne Folgen */
  }

  formulare.forEach(function (form) {
    if (!form.querySelector('.sw-code-zeile')) return;
    scannerBauen(form);
    standortBauen(form);
  });
  ausAdresse();
  window.klasseSachsenOrtpruefung = { einordnen: einordnen, meldung: meldung };
})();
