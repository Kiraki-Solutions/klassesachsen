# Bestandteile Dritter und Herkunft der Inhalte

Stand 17.12.2026. Alles, was hier nicht aufgeführt ist, ist eigener Code bzw. eigener Inhalt der Kiraki Solutions UG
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
| Gemalte Ansichten des Burgbergs Meißen (`app/bild/3d/*.webp`, Form aus dem 3D-Modell); Plan und Geländeschnitt der Minispiele (`app/spiele/daten/burgberg.js`) | 3D-Gebäudemodell LoD2, Digitales Geländemodell DGM1, Digitale Orthophotos DOP20 des Staatsbetriebs Geobasisinformation und Vermessung Sachsen (GeoSN) | Quelle: GeoSN, dl-de/by-2-0 (https://www.govdata.de/dl-de/by-2-0); Daten verändert (vereinfacht, umgerechnet, übermalt) |
| Umriss der Sachsen-Karte (`_quelle/spielwelt/sachsen-karte.json`, daraus die Quest-Karte) | Verwaltungsgebiete 1:250 000 (VG250), Bundesamt für Kartographie und Geodäsie | © BKG (https://www.bkg.bund.de) (2026) dl-de/by-2-0 (https://www.govdata.de/dl-de/by-2-0); Daten verändert (vereinfacht); Binnengrenzen und Elbe gezeichnet, keine Vermessung |
| Lage des Burgkellers Meißen (ein Punkt in `app/spiele/daten/burgberg.js`) | OpenStreetMap | © OpenStreetMap-Mitwirkende (https://www.openstreetmap.org/copyright), Open Database License (ODbL) |

Der Vermerk „Geodaten Sachsen · © GeoSN, dl-de/by-2-0“ steht zusätzlich in jeder Ansicht der App, die diese Daten zeigt.

## KI-erzeugte Bilder und Töne

Alle Ausgaben wurden über die Plattform fal.ai erzeugt. Nach den Bedingungen der Anbieter liegen die Rechte an den
Ausgaben beim Nutzer; sie sind hier unter der EUPL 1.2 veröffentlicht.

| Dateien | Modell | Kennzeichnung |
|---|---|---|
| `app/bild/3d/*.webp` (Übermalung der Renders aus den Geodaten; `ruprecht.webp` Figur) | OpenAI GPT Image bzw. KI-Bildmodelle über fal.ai | XMP, IPTC DigitalSourceType |
| `app/bild/karte/sachsen-gemalt*.webp` | Google Nano Banana Pro (Gemini 3 Pro Image) über fal.ai | XMP, IPTC DigitalSourceType; unsichtbares SynthID-Wasserzeichen |
| `app/bild/verwaltung/*.webp`, `app/bildbeitrag/items/*.webp` | Google Nano Banana Pro über fal.ai; Freistellen der Items mit BiRefNet (MIT-Lizenz, https://github.com/ZhengPeng7/BiRefNet) | SynthID-Wasserzeichen; KI-Herkunft hier dokumentiert |
| `app/bildbeitrag/galerie/*.webp` | aus den Items im Browser zusammengesetzt (`_quelle/bildbeitrag/galerie_bilder.mjs`) | enthält KI-Bilder (siehe Zeile davor) |
| `app/bildbeitrag/ton/*.mp3` | ElevenLabs Multilingual v2 über fal.ai (Stimme: ElevenLabs, elevenlabs.io) | MP3-Kommentar „KI-generierte Stimme“ |

## Marken

`app/marke/` enthält nur neutrale Platzhalter. Logo und Bildmarke der Staatlichen Schlösser, Burgen und Gärten Sachsen
gGmbH sind nicht Teil dieses Repositorys.

## Werkzeuge der Erzeuger- und Prüfskripte (nicht mitgeliefert)

| Paket | Verwendung | Lizenz | Quelle |
|---|---|---|---|
| qrcode (npm) | QR-Codes der Gruppenkarten in `_quelle/verwaltung/bauen.mjs` | MIT | https://github.com/soldair/node-qrcode |
| Playwright (npm) | Prüfläufe `_quelle/*/pruefen.mjs`, Galeriebilder | Apache-2.0 | https://github.com/microsoft/playwright |
| Pillow (Python) | Bilder verkleinern, kodieren, Metadaten | MIT-CMU | https://github.com/python-pillow/Pillow |
| numpy, scikit-image, shapely (Python) | Geodaten aufbereiten (`_quelle/spiele/geodaten.py`) | BSD-3-Clause | https://numpy.org/doc/stable/license.html · https://github.com/scikit-image/scikit-image · https://github.com/shapely/shapely |

Diese Lizenzen sind mit der EUPL 1.2 vereinbar (Kompatibilitätsmatrix der EU-Kommission:
https://interoperable-europe.ec.europa.eu/collection/eupl/matrix-eupl-compatible-open-source-licences).
