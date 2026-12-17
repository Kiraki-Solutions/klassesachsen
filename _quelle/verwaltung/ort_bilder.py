"""klasseSachsen · Ortsbilder für Redaktion und Lehrkraft-Ablauf (einmal erzeugen, Ergebnis liegt in app/bild/verwaltung/).

Je Ort ein gemaltes Querbild im Stil der Stationswelt (fal.ai Nano Banana Pro, Bearbeitung mit station-quer.webp als
Stilvorlage), danach 1600 x 1000 und 640 x 400 WebP. Rohbilder und Kosten liegen im Ordner KS_ROH, nicht im Repo.
Aufruf aus der Repo-Wurzel: python -I _quelle/verwaltung/ort_bilder.py [name ...]
Schlüssel: Datei FAL_KEY_DATEI oder Umgebungsvariable FAL_KEY (wird nie ausgegeben).
"""
import base64
import io
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image

HIER = Path(__file__).resolve().parent
APP = HIER.parent.parent / 'app'
ZIEL = APP / 'bild' / 'verwaltung'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'verwaltung-roh'  # Rohbilder und Kosten, nicht im Repo
VORLAGE = APP / 'bild' / 'burgberg' / 'station-quer.webp'
FAL_KEY_DATEI = os.environ.get('FAL_KEY_DATEI', '')  # Pfad zur Schlüsseldatei, nur lokal gesetzt

STIL = (
    'Paint a wide landscape scene in exactly the painting style of the reference image: warm painterly digital storybook '
    'illustration, soft golden afternoon light from the upper left, visible soft brush texture, rich warm colours, gently '
    'stylized proportions, like a location card in a high-end illustrated adventure game for children aged 10 to 13. '
    'Seen from a slightly raised viewpoint, the main building fully visible and centered, generous sky. No text, no letters, '
    'no numbers, no frame, no border, no people in the foreground, no faces. Do not copy the tower of the reference; use it '
    'only for style. The scene: '
)

BILDER = {
    'ort-albrechtsburg': 'the Albrechtsburg castle and the gothic cathedral with two tall slender spires on a steep rocky '
                         'hill above the river Elbe in Meissen, Saxony; white plastered late-gothic palace with steep red '
                         'roofs and curtain-arched windows, an ornate spiral stair tower, old town houses with red roofs at '
                         'the foot of the hill, the wide calm river in front',
    'ort-stolpen': 'Burg Stolpen in Saxony: a medieval castle on a dark basalt hill, the round Coselturm tower with a pointed '
                   'dark slate roof, a taller square tower, grey stone walls and gate, clearly visible clusters of upright '
                   'hexagonal basalt columns at the foot of the walls, a small town with red roofs below, rolling green '
                   'countryside',
    'ort-pillnitz': 'Schloss Pillnitz near Dresden on the river Elbe: a long baroque palace with elegantly curved, '
                    'upswept chinoiserie roofs in red-orange tiles and a painted frieze under the eaves, a wide stone '
                    'staircase leading down to the water with one small gondola boat, formal gardens beside, vineyards on '
                    'the hill behind',
    # Innenszenen für die Zeitwahl der Lehrkraft (eigener Stilsatz, Präfix INNEN:)
    'zeit-klassenzimmer': 'INNEN:a bright school classroom: a group table with a tablet lying flat that shows a painted castle on a '
                          'hill above a river, a large paper map of a castle with a few round stickers, coloured pencils in a '
                          'cup, a school backpack hanging on a chair, tall windows with soft afternoon light, a green board '
                          'in the far background',
    'zeit-projekttag': 'INNEN:a classroom wall with a cork board holding five colourful hand-made paper collages, each collage '
                       'a neat grid of six fields with small painted cut-out pictures of castle objects (a wooden bucket, a '
                       'white porcelain cup, a dark hexagonal stone column, an old map torn in two, a red roof tile); below '
                       'it a long table with scissors, glue sticks, paper and a tablet',
}
STIL_INNEN = (
    'Paint a wide interior scene in exactly the painting style of the reference image: warm painterly digital storybook '
    'illustration, soft golden afternoon light, visible soft brush texture, rich warm colours, gently stylized proportions, '
    'like a card in a high-end illustrated adventure game for children aged 10 to 13. Slightly raised viewpoint, calm and '
    'tidy. No people, no hands, no faces, no text, no letters, no numbers, no frame, no border. The scene: '
)


def schluessel():
    k = os.environ.get('FAL_KEY', '').strip()
    if not k and FAL_KEY_DATEI and Path(FAL_KEY_DATEI).is_file():
        k = Path(FAL_KEY_DATEI).read_text(encoding='utf-8').strip()
    if not k:
        sys.exit('kein FAL_KEY')
    return k


def anfrage(url, nutzlast, key):
    daten = json.dumps(nutzlast).encode('utf-8')
    req = urllib.request.Request(url, data=daten, headers={'Authorization': 'Key ' + key, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read().decode('utf-8'))


def laden(url):
    with urllib.request.urlopen(url, timeout=120) as r:
        return r.read()


def vorlage_daten_uri():
    im = Image.open(VORLAGE).convert('RGB')
    im.thumbnail((1024, 1024))
    puffer = io.BytesIO()
    im.save(puffer, 'JPEG', quality=86)
    return 'data:image/jpeg;base64,' + base64.b64encode(puffer.getvalue()).decode('ascii')


def zuschnitt(im, breite, hoehe):
    """Auf breite:hoehe zuschneiden (Mitte) und skalieren."""
    ziel = breite / hoehe
    if im.width / im.height > ziel:
        neu = round(im.height * ziel)
        im = im.crop(((im.width - neu) // 2, 0, (im.width - neu) // 2 + neu, im.height))
    else:
        neu = round(im.width / ziel)
        im = im.crop((0, (im.height - neu) // 2, im.width, (im.height - neu) // 2 + neu))
    return im.resize((breite, hoehe), Image.LANCZOS)


def main():
    key = schluessel()
    ZIEL.mkdir(parents=True, exist_ok=True)
    ROH.mkdir(parents=True, exist_ok=True)
    wahl = sys.argv[1:] or list(BILDER)
    stil = vorlage_daten_uri()
    protokoll = ROH / 'kosten.jsonl'
    for name in wahl:
        roh = ROH / f'{name}.png'
        if not roh.exists():
            t = time.time()
            antwort = anfrage('https://fal.run/fal-ai/nano-banana-pro/edit', {
                'prompt': (STIL_INNEN + BILDER[name][6:]) if BILDER[name].startswith('INNEN:') else (STIL + BILDER[name]), 'image_urls': [stil], 'num_images': 1, 'aspect_ratio': '16:9',
                'output_format': 'png', 'resolution': '2K',
            }, key)
            roh.write_bytes(laden(antwort['images'][0]['url']))
            with protokoll.open('a', encoding='utf-8') as f:
                f.write(json.dumps({'bild': name, 'modell': 'fal-ai/nano-banana-pro/edit', 'aufloesung': '2K',
                                    'sekunden': round(time.time() - t, 1), 'zeit': time.strftime('%Y-%m-%dT%H:%M:%S')}) + '\n')
            print('erzeugt', name, flush=True)
        im = Image.open(roh).convert('RGB')
        zuschnitt(im, 1600, 1000).save(ZIEL / f'{name}.webp', 'WEBP', quality=84, method=6)
        zuschnitt(im, 640, 400).save(ZIEL / f'{name}-klein.webp', 'WEBP', quality=82, method=6)
        print('fertig', name, flush=True)


if __name__ == '__main__':
    main()
