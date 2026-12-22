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
| Ansichten des Burgbergs Meißen aus dem 3D-Modell (`app/bild/3d/*.webp` außer `ruprecht.webp`, `app/bild/szene/grubenschacht.webp`, `app/bild/verwaltung/ort-albrechtsburg*.webp`); gemaltes Gelände unter dem Plan im Schlosshof (`app/bild/szene/burgberg-gelaende.webp`, aus dem Geländemodell DGM1); Plan und Geländeschnitt der Minispiele (`app/spiele/daten/burgberg.js`) | 3D-Gebäudemodell LoD2, Digitales Geländemodell DGM1, Digitale Orthophotos DOP20 des Staatsbetriebs Geobasisinformation und Vermessung Sachsen (GeoSN) | Quelle: GeoSN, dl-de/by-2-0 (https://www.govdata.de/dl-de/by-2-0); Daten verändert (vereinfacht, umgerechnet, übermalt) |
| Umriss der Sachsen-Karte (`_quelle/spielwelt/sachsen-karte.json`, daraus die Quest-Karte in `app/karte.html` und die gemalte Karte `app/bild/karte/*.webp`; aus dieser das gemalte Gelände der Karte von 1485, `app/bild/szene/landkarte-1485-*.webp`) | Verwaltungsgebiete 1:250 000 (VG250), Bundesamt für Kartographie und Geodäsie | © BKG (https://www.bkg.bund.de) (2026) dl-de/by-2-0 (https://www.govdata.de/dl-de/by-2-0); Daten verändert (vereinfacht); Binnengrenzen und Elbe gezeichnet, keine Vermessung |
| Lage des Burgkellers Meißen (ein Punkt in `app/spiele/daten/burgberg.js`) | OpenStreetMap | © OpenStreetMap-Mitwirkende (https://www.openstreetmap.org/copyright), Open Database License (ODbL) |

Der Vermerk „Geodaten Sachsen · © GeoSN, dl-de/by-2-0“ steht zusätzlich in jeder Ansicht der App, die diese Daten zeigt.
Die Bildschirmaufnahmen in `app/bild/rundgang/` zeigen diese Ansichten ebenfalls; für sie gelten dieselben Quellenvermerke.

## KI-erzeugte Bilder und Töne

Alle Ausgaben wurden über die Plattform fal.ai erzeugt. Nach den Bedingungen der Anbieter liegen die Rechte an den
Ausgaben beim Nutzer; sie sind hier unter der EUPL 1.2 veröffentlicht, ausgenommen die nach Fotos gemalten Bilder
(nächster Abschnitt, CC BY-SA 4.0). Maßgeblich für die KI-Herkunft ist diese Tabelle; jede Bilddatei, an der ein KI-Modell
mitgearbeitet hat, trägt sie zusätzlich in den Metadaten (XMP, IPTC DigitalSourceType).

| Dateien | Modell | Kennzeichnung |
|---|---|---|
| `app/bild/3d/*-v6.webp`, `app/bild/3d/*-v7.webp` (Übermalung der Renders aus den Geodaten) | OpenAI GPT Image | XMP, IPTC DigitalSourceType |
| `app/bild/3d/karte-*-h1.webp` (Überblick und Stockwerke mit gemalter Umgebung) | Übermalung wie Zeile davor, Fläche erweitert mit Bria Expand, Stockwerke und Umgebung mit Google Nano Banana Pro | XMP, IPTC DigitalSourceType; SynthID-Wasserzeichen in den mit Nano Banana Pro gemalten Teilen |
| `app/bild/3d/ruprecht.webp` (Erzählfigur) | KI-Bildmodell, freigestellt | XMP, IPTC DigitalSourceType |
| übrige `app/bild/3d/*.webp` (`start-*`, `schnitt-*`, `karte-ganz-t2.webp`) | keine KI: mit Blender aus dem 3D-Modell gerechnet | XMP (digitalCreation) |
| `app/bild/szene/burgbrunnen.webp`, `app/bild/szene/kamelienhaus*.webp` | OpenAI GPT Image, Vorstufen mit Google Nano Banana Pro; beschlagene Scheiben in `kamelienhaus-beschlagen.webp` mit Google Nano Banana Pro | XMP, IPTC DigitalSourceType |
| `app/bild/szene/grubenschacht.webp` (Übermalung eines Renders aus den Geodaten) | OpenAI GPT Image; Erdschichten im Schnitt und Wiese daneben am 20.12.2026 mit Google Nano Banana Pro | XMP, IPTC DigitalSourceType |
| `app/bild/szene/bischofsburg.webp`, `app/bild/szene/burgberg-elbe-*.webp`, `app/bild/szene/burgberg-gelaende.webp`, `app/bild/szene/coselturm*.webp`, `app/bild/szene/holzpfosten.webp`, `app/bild/szene/holztafel-*.webp`, `app/bild/szene/landkarte-1485-*.webp`, `app/bild/szene/porzellanwerkstatt.webp`, `app/bild/szene/ratstisch*.webp`, `app/bild/szene/riesenschaukel.webp`, `app/bild/szene/schlosspark.webp`, `app/bild/szene/wasserpalais.webp` | Google Nano Banana Pro über fal.ai | XMP, IPTC DigitalSourceType; SynthID-Wasserzeichen |
| `app/bild/szene/person-*.webp` (Rollenfiguren der Minispiele, je zwei Haltungen) | Google Nano Banana Pro über fal.ai, nur eigene Bilder der App als Vorlage für Malweise und Proportionen, Hintergrund per Skript entfernt | XMP, IPTC DigitalSourceType; SynthID-Wasserzeichen |
| `app/bild/figur/*.webp` (Figur der Gruppe und Ausrüstung) | Google Nano Banana Pro, freigestellt mit BiRefNet | XMP, IPTC DigitalSourceType; SynthID-Wasserzeichen |
| `app/bild/karte/sachsen-gemalt*.webp` | Google Nano Banana Pro (Gemini 3 Pro Image) über fal.ai | XMP, IPTC DigitalSourceType; unsichtbares SynthID-Wasserzeichen |
| `app/bild/verwaltung/ort-*.webp` | Ausschnitte der Start- und Szenenbilder (siehe dort) | XMP, IPTC DigitalSourceType |
| `app/bild/verwaltung/spiel-*.webp` | Ausschnitte aus den Ansichten der elf Stationen (Szenenbilder siehe dort, Plan und Karte gezeichnet) | XMP, IPTC DigitalSourceType |
| `app/bild/verwaltung/zeit-*.webp`, `app/bildbeitrag/items/*.webp` | Google Nano Banana Pro über fal.ai; Freistellen der Items mit BiRefNet (MIT-Lizenz, https://github.com/ZhengPeng7/BiRefNet) | XMP, IPTC DigitalSourceType; SynthID-Wasserzeichen |
| `app/bildbeitrag/galerie/*.webp` | aus den Items im Browser zusammengesetzt (`_quelle/bildbeitrag/galerie_bilder.mjs`) | XMP, IPTC DigitalSourceType; enthält KI-Bilder (siehe Zeile davor) |
| `app/bild/rundgang/*.webp` (Bildschirmaufnahmen der App für die Seite „Alle Bildschirme“) | keine eigene KI-Erzeugung: im Browser aufgenommen (Playwright), verkleinert mit sharp; sie zeigen die Bilder dieser Tabelle | kein eigener Vermerk in den Metadaten; Herkunft der gezeigten Bilder siehe Zeilen oben |
| `app/ton/*.mp3`, `app/ton/*.json` (Vorlese-Stimme der App mit Wortzeiten, erzeugt am 21.12.2026 mit `_quelle/vorlesen/ton_alle.py`) | ElevenLabs Multilingual v2 über fal.ai (Stimme Jessica, ElevenLabs, elevenlabs.io); genutzt nach den Bedingungen von fal.ai und ElevenLabs | MP3-Kommentar „KI-generierte Stimme (ElevenLabs Multilingual v2)“ |

## Nach Fotos gemalte Bilder

Bei diesen Bildern hat das KI-Bildmodell freie Fotos von Wikimedia Commons als Vorlage bekommen und danach neu gemalt. Die Fotos
selbst liegen nicht in diesem Repository. Die gemalten Bilder stehen nicht unter der EUPL, sondern unter **CC BY-SA 4.0**
(`LICENSES/CC-BY-SA-4.0.txt`, https://creativecommons.org/licenses/by-sa/4.0/deed.de). Wer sie weitergibt, nennt
Kiraki Solutions UG (haftungsbeschränkt) und die Fotovorlagen aus der zweiten Tabelle; Bearbeitungen stehen wieder unter
CC BY-SA 4.0 oder einer späteren Fassung.

Fotovorlagen:

| Nr. | Titel | Urheber | Lizenz | Quelle |
|---|---|---|---|---|
| F1 | Stolpen 4ter Burghof.jpg | BaiJo | CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) | https://commons.wikimedia.org/wiki/File:Stolpen_4ter_Burghof.jpg |
| F2 | Burg-Stolpen 4-Burghof 20240829 151156.jpg | Rigorius | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) | https://commons.wikimedia.org/wiki/File:Burg-Stolpen_4-Burghof_20240829_151156.jpg |
| F3 | 04462-Stolpen-1903-Am Brunnen mit Seigerturm-Brück & Sohn Kunstverlag.jpg | Brück & Sohn Kunstverlag Meißen, 1903 | CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) | https://commons.wikimedia.org/wiki/File:04462-Stolpen-1903-Am_Brunnen_mit_Seigerturm-Br%C3%BCck_%26_Sohn_Kunstverlag.jpg |
| F4 | Stolpen Burg.jpg | Johannes Baier | CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) | https://commons.wikimedia.org/wiki/File:Stolpen_Burg.jpg |
| F5 | Meißen, Albrechtsburg corrected.jpg | Rolf Kranz; Bildkorrektur (begradigt, entrauscht) hochgeladen von Grunpfnul | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) | https://commons.wikimedia.org/wiki/File:Mei%C3%9Fen,_Albrechtsburg_corrected.jpg |
| F6 | Schloss Pillnitz von der Elbe.jpg | Mbdortmund | CC BY 2.5 (https://creativecommons.org/licenses/by/2.5/) | https://commons.wikimedia.org/wiki/File:Schloss_Pillnitz_von_der_Elbe.jpg |
| F7 | Pillnitz-Wasseransicht.jpg | Kolossos | CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/) | https://commons.wikimedia.org/wiki/File:Pillnitz-Wasseransicht.jpg |

Welches Bild nach welchem Foto gemalt ist, jeweils mit KI (Modell siehe Tabelle oben) und in anderer Malweise:

| Dateien | Vorlage | Was verändert ist |
|---|---|---|
| `app/bild/szene/burgbrunnen.webp`, `app/bild/verwaltung/ort-stolpen*.webp` (Ausschnitte) | F1; Vorstufe nach F1, F2, F3 | Burghof nach Foto; Brunnenhaus mit Holzdach, Brunnenschnitt und Basalt darunter frei gezeichnet |
| `app/bild/szene/bischofsburg.webp` | F4 | Luftansicht der Burg nach Foto; Umgebung, Licht und Himmel frei |
| `app/bild/szene/coselturm.webp`, `app/bild/szene/coselturm-hoch.webp`, `app/bildbeitrag/items/coselturm.webp` (Fundstück) | F1, F2 | Turm und Mauern nach Foto; Brunnen, Basalt, Bäume und Himmel neu angeordnet |
| `app/bild/szene/burgberg-elbe-*.webp` | F5 | Burg, Dom und Bischofsschloss nach Foto; Blickhöhe, Ufer, Licht und Himmel verändert; `burgberg-elbe-quer-rechts.webp` setzt das Bild nach rechts frei fort |
| `app/bild/szene/porzellanwerkstatt.webp`, `app/bild/szene/ratstisch*.webp` | F5, nur für die Farben | Innenraum, Tisch und Gegenstände ausgedacht, kein Gebäude aus dem Foto zu sehen |
| `app/bild/szene/kamelienhaus*.webp`, `app/bild/verwaltung/ort-pillnitz*.webp` (Ausschnitte) | F6 | Schloss im Hintergrund nach Foto; Glashaus, Kamelie und Park frei |
| `app/bild/szene/wasserpalais.webp` | F6, F7 | Palais und Freitreppe nach Foto; Gondel, Weinberge, Licht und Himmel frei |
| `app/bild/szene/schlosspark.webp` | F7, nur für Dächer und Farben des Schlosses | Platz, Hecken und Beete frei |
| `app/bild/verwaltung/spiel-*.webp` (Ausschnitte der Stationen) | wie das Szenenbild der Station | nur zugeschnitten und verkleinert |
| `app/bildbeitrag/galerie/galerie-1.webp`, `app/bildbeitrag/galerie/galerie-3.webp`, `app/bildbeitrag/galerie/b.webp`, `app/bildbeitrag/galerie/d.webp`, `app/bildbeitrag/galerie/e.webp`, `app/bildbeitrag/galerie/f.webp` | F1, F2 (über das Fundstück Coselturm) | Bildbeiträge, die das Fundstück Coselturm verkleinert zwischen anderen Fundstücken zeigen |
| `app/bild/rundgang/*.webp` | F1 bis F7 (über die gezeigten Bilder) | Bildschirmaufnahmen der App; viele zeigen Bilder nach Fotos, deshalb stehen alle Aufnahmen unter CC BY-SA 4.0. Sie zeigen auch Ansichten aus Geodaten (Abschnitt Geodaten, Quellenvermerke gelten weiter) |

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
| sharp (npm) | Bildschirmaufnahmen in `app/bild/rundgang/` verkleinern und als WebP kodieren | Apache-2.0 (bindet libvips ein, LGPL-3.0-or-later) | https://github.com/lovell/sharp |
| Pillow (Python) | Bilder verkleinern, kodieren, Metadaten | MIT-CMU | https://github.com/python-pillow/Pillow |
| numpy, scipy, scikit-image, shapely (Python) | Geodaten aufbereiten (`_quelle/spiele/geodaten.py`), Bildmasken (`_quelle/spielwelt/*.py`) | BSD-3-Clause | https://numpy.org/doc/stable/license.html · https://github.com/scipy/scipy · https://github.com/scikit-image/scikit-image · https://github.com/shapely/shapely |

Diese Werkzeuge laufen nur beim Erzeugen und Prüfen; kein Teil davon liegt in diesem Repository oder in der App.
