# klasseSachsen – Demonstrator

Lauffähiger Demonstrator einer Web-App für Schulklassen (10 bis 13 Jahre) zu Orten der Staatlichen Schlösser, Burgen und
Gärten Sachsen: Spielwelt mit Quest-Karte und elf Stationen an drei Beispielorten, Minispiele, Sammlung und Bildbeitrag
(Collage), Vorlesen in zwei Sprachstufen, Lehrkraft-Ansichten (Gruppen, Freigabe) und Redaktion (Orte, Items, Bildbeiträge,
Gestaltung, Import, Betrieb, Rollen, Auswertung). Reine statische Seiten (HTML, CSS, JavaScript) ohne Server-Logik und ohne
Build-Schritt; alle Daten sind Beispieldaten, gespeichert wird nur im Browser.

Spielbar sind sechs Spielarten, dazu der Bildbeitrag:

| Spielart | Station | Modul in `app/spiele/` |
|---|---|---|
| Puzzle | Schlosshof (Albrechtsburg) | `puzzle.js` |
| Abstimmung („Gemeinsam entscheiden“) | Wappensaal (Albrechtsburg), Bischofsburg (Stolpen) | `dilemma.js` |
| Schätzfrage | Grubenschacht (Albrechtsburg), Burgbrunnen (Stolpen), Kamelie (Pillnitz) | `schaetzfrage.js` |
| Suchbild | Wendelstein (Albrechtsburg), Coselturm (Stolpen) | `suchbild.js` |
| Zuordnen gegen die Uhr | Porzellan (Albrechtsburg), Wasserpalais (Pillnitz) | `zuordnen.js` |
| Quellenrätsel | Schlosspark (Pillnitz) | `quellenraetsel.js` |
| Bildbeitrag (Collage der Gruppe) | nach der finalen Quest | `app/bildbeitrag/` |

Herausgeber des Demonstrators: Kiraki Solutions UG (haftungsbeschränkt). Lizenziert unter der EUPL 1.2 (siehe unten).

## Starten

Voraussetzung: ein beliebiger statischer Webserver, zum Beispiel Python 3:

```
python -m http.server 3377
```

Dann im Browser `http://localhost:3377/app/` öffnen. Gruppencode für die Demo: `TZAC-3295` (die Codes in
`app/spielwelt/gruppencodes.json` sind Beispielcodes, keine Zugangsdaten).

Die App startet mit einer Beispielklasse: 10 von 11 Fundstücken sind gesammelt, offen ist die Station Grubenschacht auf der
Albrechtsburg. Danach lässt sich der Bildbeitrag bauen. „Ganz neu anfangen“ im Einstieg beginnt mit leerer Sammlung.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `app/` | die ausgelieferte App (Seiten, `stil/` gemeinsame Gestaltung, `spielwelt/`, `spiele/`, `bildbeitrag/`, `bild/`, `schrift/`, `marke/`) |
| `app/sw.js` | Service Worker für die Nutzung ohne Netz |
| `_quelle/` | Erzeuger-Skripte (Node.js und Python), die die Seiten unter `app/` schreiben, sowie Prüfskripte (Playwright) |
| `_quelle/bauen.mjs`, `_quelle/*/bauen.mjs` | Seiten neu erzeugen: `node _quelle/bauen.mjs` (Node.js 20 oder neuer; die Gruppenkarten brauchen das npm-Paket `qrcode`) |
| `_quelle/*/pruefen.mjs` | Prüfläufe im Browser; brauchen Playwright (`CHROMIUM_PFAD` optional für einen eigenen Browser) |
| `_quelle/**/*.py` | einmalige Erzeuger für Bilder, Ton und Geodaten; brauchen Pillow, je nach Skript numpy, scipy, scikit-image, shapely und ffmpeg; Vorstufen und Rohbilder sind nicht im Repository |
| `package.json`, `.npmrc` | Werkzeuge der Erzeuger- und Prüfskripte mit festen Versionen (`qrcode`, `playwright`); die App selbst braucht keine Pakete |
| `LICENSE`, `LICENSES/`, `REUSE.toml`, `THIRD-PARTY.md` | Lizenz des Projekts, Lizenztexte und Lizenz je Datei (REUSE), Bestandteile Dritter |
| `docs/` | Rückmeldungen aus dem Familientest und die Änderungen daraus |
| `publiccode.yml` | Metadaten für Software-Verzeichnisse der öffentlichen Verwaltung (z. B. openCode) |

Umgebungsvariablen der Erzeuger (nur nötig, wenn Bilder, Ton oder Geodaten neu erzeugt werden):
`FAL_KEY` oder `FAL_KEY_DATEI` (Schlüssel für fal.ai, nie einchecken), `KS_ROH` (Ablage für Rohbilder und Vorstufen),
`KS_VG250` (VG250-Kreisgrenzen als GeoJSON), `KS_ARBEITSORDNER` (Ordner mit dem Lesbarkeits-Prüfskript).

## Mitwirken und Sicherheit

Hinweise zum Mitwirken stehen in [`CONTRIBUTING.md`](CONTRIBUTING.md), der Verhaltenskodex in
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), Änderungen in [`CHANGELOG.md`](CHANGELOG.md). Sicherheitslücken bitte vertraulich
nach [`SECURITY.md`](SECURITY.md) melden.

## Lizenz

Der Quellcode und die eigenen Inhalte dieses Repositorys stehen unter der **Open-Source-Lizenz für die Europäische Union
(EUPL) v. 1.2**, Volltext in [`LICENSE`](LICENSE). Copyright 2026 Kiraki Solutions UG (haftungsbeschränkt).
Lizenziert unter der EUPL.

`LICENSE` enthält die englische Fassung. Alle von der Europäischen Kommission genehmigten Sprachfassungen sind gleichwertig
(Artikel 13 der Lizenz); die deutsche Fassung steht unter https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12.

Ausgenommen sind die Bestandteile Dritter in [`THIRD-PARTY.md`](THIRD-PARTY.md); sie behalten ihre eigene Lizenz
(Schriften: SIL Open Font License 1.1; Geodaten: Datenlizenz Deutschland – Namensnennung 2.0; Kartendaten: ODbL; nach Fotos
gemalte Bilder und Bilder, die solche zeigen: CC BY-SA 4.0).

**Marken:** Logo und Bildmarke des Herausgebers der Ausstellungsorte sind in diesem Repository durch neutrale
Platzhalter gleichen Dateinamens ersetzt (`app/marke/`). Marken der Staatlichen Schlösser, Burgen und Gärten Sachsen
gGmbH sind nicht Teil dieses Repositorys und nicht von der EUPL erfasst.

**KI-erzeugte Inhalte:** Gemalte Bilder und Vorlese-Ton wurden mit KI-Modellen erzeugt (Herkunft je Datei-Art in
`THIRD-PARTY.md`). Jede Bilddatei, an der ein KI-Modell mitgearbeitet hat, trägt den Vermerk
zusätzlich in den XMP-Metadaten (IPTC DigitalSourceType), die Ton-Dateien im MP3-Kommentar; maßgeblich ist `THIRD-PARTY.md`.

**Besucherstatistik und Rechtstexte:** `app/stats.js` ist in dieser Fassung leer; Betreiber binden dort ihre eigene Zählung ein.
Impressum, Datenschutztext und Erklärung zur Barrierefreiheit (`_quelle/hilfe.mjs`, `_quelle/seiten.mjs`) beschreiben die
Vorschau des Herausgebers und sind vor einem eigenen Betrieb anzupassen.
