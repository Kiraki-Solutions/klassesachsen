# Bestandteile Dritter und Herkunft der Inhalte

Stand 20.12.2026. Alles, was hier nicht aufgeführt ist, ist eigener Code bzw. eigener Inhalt der Kiraki Solutions UG
(haftungsbeschränkt) und steht unter der EUPL 1.2 (`LICENSE`). Die hier genannten Bestandteile behalten ihre Lizenz.

## Schriften (mitgeliefert in `app/schrift/`)

| Schrift | Dateien | Lizenz | Urheber | Quelle |
|---|---|---|---|---|
| Atkinson Hyperlegible | `atkinson-400.woff2`, `atkinson-700.woff2` | SIL Open Font License 1.1 (`OFL-atkinson-hyperlegible.txt`) | Braille Institute of America, Inc. | https://github.com/googlefonts/atkinson-hyperlegible |
| Fraunces | `fraunces-400-700.woff2` | SIL OFL 1.1 (`OFL-fraunces.txt`) | The Fraunces Project Authors | https://github.com/undercasetype/Fraunces |
| Gabarito | `gabarito-800.woff2` | SIL OFL 1.1 (`OFL-gabarito.txt`) | The Gabarito Project Authors | https://github.com/naipefoundry/gabarito |
| Nunito Sans | `nunito-sans-400/700/800.woff2` | SIL OFL 1.1 (`OFL-nunito-sans.txt`) | The Nunito Sans Project Authors | https://github.com/googlefonts/NunitoSans |

Die Schriften stehen weiter unter der OFL 1.1, nicht unter der EUPL (OFL § 2: Bündelung mit Software erlaubt, wenn
Copyright-Hinweis und Lizenztext beiliegen).

## Geodaten

| Verwendung | Datensatz | Lizenz und Quellenvermerk |
|---|---|---|
| Ansichten des Burgbergs Meißen aus dem 3D-Modell (`app/bild/3d/*.webp` außer `ruprecht.webp`, `app/bild/szene/grubenschacht.webp`, `app/bild/verwaltung/ort-albrechtsburg*.webp`); Plan und Geländeschnitt der Minispiele (`app/spiele/daten/burgberg.js`) | 3D-Gebäudemodell LoD2, Digitales Geländemodell DGM1, Digitale Orthophotos DOP20 des Staatsbetriebs Geobasisinformation und Vermessung Sachsen (GeoSN) | Quelle: GeoSN, dl-de/by-2-0 (https://www.govdata.de/dl-de/by-2-0); Daten verändert (vereinfacht, umgerechnet, übermalt) |
| Umriss der Sachsen-Karte (`_quelle/spielwelt/sachsen-karte.json`, daraus die Quest-Karte in `app/karte.html` und die gemalte Karte `app/bild/karte/*.webp`) | Verwaltungsgebiete 1:250 000 (VG250), Bundesamt für Kartographie und Geodäsie | © BKG (https://www.bkg.bund.de) (2026) dl-de/by-2-0 (https://www.govdata.de/dl-de/by-2-0); Daten verändert (vereinfacht); Binnengrenzen und Elbe gezeichnet, keine Vermessung |
| Lage des Burgkellers Meißen (ein Punkt in `app/spiele/daten/burgberg.js`) | OpenStreetMap | © OpenStreetMap-Mitwirkende (https://www.openstreetmap.org/copyright), Open Database License (ODbL) |

Der Vermerk „Geodaten Sachsen · © GeoSN, dl-de/by-2-0“ steht zusätzlich in jeder Ansicht der App, die diese Daten zeigt.

## KI-erzeugte Bilder und Töne

Alle Ausgaben wurden über die Plattform fal.ai erzeugt. Nach den Bedingungen der Anbieter liegen die Rechte an den
Ausgaben beim Nutzer; sie sind hier unter der EUPL 1.2 veröffentlicht, ausgenommen die nach Fotos gemalten Ortsbilder
(nächster Abschnitt). Maßgeblich für die KI-Herkunft ist diese Tabelle; ein Teil der Dateien trägt sie zusätzlich in den
Metadaten.

| Dateien | Modell | Kennzeichnung |
|---|---|---|
| `app/bild/3d/*-v6.webp`, `app/bild/3d/*-v7.webp` (Übermalung der Renders aus den Geodaten) | OpenAI GPT Image | XMP, IPTC DigitalSourceType |
| `app/bild/3d/karte-*-h1.webp` (Überblick und Stockwerke mit gemalter Umgebung) | Übermalung wie Zeile davor, Fläche erweitert mit Bria Expand, Stockwerke und Umgebung mit Google Nano Banana Pro | hier dokumentiert; SynthID-Wasserzeichen in den mit Nano Banana Pro gemalten Teilen |
| `app/bild/3d/ruprecht.webp` (Erzählfigur) | KI-Bildmodell, freigestellt | XMP, IPTC DigitalSourceType |
| übrige `app/bild/3d/*.webp` (`start-*`, `schnitt-*`, `karte-ganz-t2.webp`) | keine KI: mit Blender aus dem 3D-Modell gerechnet | XMP (digitalCreation) |
| `app/bild/szene/*.webp` | OpenAI GPT Image, Vorstufen mit Google Nano Banana Pro | XMP, IPTC DigitalSourceType |
| `app/bild/figur/*.webp` (Figur der Gruppe und Ausrüstung) | Google Nano Banana Pro, freigestellt mit BiRefNet | SynthID-Wasserzeichen; hier dokumentiert |
| `app/bild/karte/sachsen-gemalt*.webp` | Google Nano Banana Pro (Gemini 3 Pro Image) über fal.ai | XMP, IPTC DigitalSourceType; unsichtbares SynthID-Wasserzeichen |
| `app/bild/verwaltung/ort-*.webp` | Ausschnitte der Start- und Szenenbilder (siehe dort) | hier dokumentiert |
| `app/bild/verwaltung/zeit-*.webp`, `app/bildbeitrag/items/*.webp` | Google Nano Banana Pro über fal.ai; Freistellen der Items mit BiRefNet (MIT-Lizenz, https://github.com/ZhengPeng7/BiRefNet) | SynthID-Wasserzeichen; KI-Herkunft hier dokumentiert |
| `app/bildbeitrag/galerie/*.webp` | aus den Items im Browser zusammengesetzt (`_quelle/bildbeitrag/galerie_bilder.mjs`) | enthält KI-Bilder (siehe Zeile davor) |
| `app/bildbeitrag/ton/*.mp3` | ElevenLabs Multilingual v2 über fal.ai (Stimme: ElevenLabs, elevenlabs.io) | MP3-Kommentar „KI-generierte Stimme“ |

## Nach Fotos gemalte Ortsbilder

Diese Bilder sind mit einem KI-Bildmodell nach freien Fotos gemalt (Ansicht und Aufbau des Orts übernommen, Malweise, Ausschnitt
und Maße verändert). Sie stehen deshalb nicht unter der EUPL, sondern unter **CC BY-SA 4.0**
(`LICENSES/CC-BY-SA-4.0.txt`, https://creativecommons.org/licenses/by-sa/4.0/deed.de).

| Dateien | Fotovorlagen (Wikimedia Commons) |
|---|---|
| `app/bild/szene/burgbrunnen.webp`, `app/bild/verwaltung/ort-stolpen*.webp` | „Stolpen 4ter Burghof.jpg“, BaiJo, CC BY 4.0 · „Burg-Stolpen 4-Burghof 20240829 151156.jpg“, Rigorius, CC BY-SA 4.0 · „04462-Stolpen-1903-Am Brunnen mit Seigerturm-Brück & Sohn Kunstverlag.jpg“, Brück & Sohn Kunstverlag, CC0 |
| `app/bild/szene/kamelienhaus*.webp`, `app/bild/szene/schlosspark.webp`, `app/bild/verwaltung/ort-pillnitz*.webp` | Foto des Kamelienhauses im Schlosspark Pillnitz (FOTONACHWEIS FOLGT) |

## Marken

`app/marke/` enthält nur neutrale Platzhalter. Logo und Bildmarke der Staatlichen Schlösser, Burgen und Gärten Sachsen
gGmbH sind nicht Teil dieses Repositorys.

## Werkzeuge der Erzeuger- und Prüfskripte (nicht mitgeliefert)

| Paket | Verwendung | Lizenz | Quelle |
|---|---|---|---|
| qrcode (npm) | QR-Codes der Gruppenkarten in `_quelle/verwaltung/bauen.mjs` | MIT | https://github.com/soldair/node-qrcode |
| Playwright (npm) | Prüfläufe `_quelle/*/pruefen.mjs`, Galeriebilder | Apache-2.0 | https://github.com/microsoft/playwright |
| ffmpeg | Vorlese-Ton zuschneiden und kodieren (`_quelle/bildbeitrag/ton_erzeugen.py`) | LGPL-2.1-or-later bzw. GPL-2.0-or-later je nach Build | https://ffmpeg.org/legal.html |
| Blender | Renders aus dem 3D-Modell (Renderskripte nicht im Repository) | GPL-3.0-or-later | https://www.blender.org/about/license/ |
| Pillow (Python) | Bilder verkleinern, kodieren, Metadaten | MIT-CMU | https://github.com/python-pillow/Pillow |
| numpy, scipy, scikit-image, shapely (Python) | Geodaten aufbereiten (`_quelle/spiele/geodaten.py`), Bildmasken (`_quelle/spielwelt/*.py`) | BSD-3-Clause | https://numpy.org/doc/stable/license.html · https://github.com/scipy/scipy · https://github.com/scikit-image/scikit-image · https://github.com/shapely/shapely |

Diese Werkzeuge laufen nur beim Erzeugen und Prüfen; kein Teil davon liegt in diesem Repository oder in der App.
