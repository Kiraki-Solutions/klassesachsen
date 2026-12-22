"""klasseSachsen · Gruppenfigur und Ausrüstung erzeugen (einmal, Ergebnis in app/bild/figur/).

Gruppenfigur: junges Eichhörnchen im Stil von Hasel (Hasel bleibt Erzählerin), frontal, ohne Zubehör.
Ausrüstung: je Ausstellungsfeld ein Teil (Kopf, Hals, Brust, Hand links, Hand rechts, Rücken), einzeln freigestellt;
die Lage an der Figur setzt app/stil/figur.css ([data-platz]).
Ablauf je Bild: fal.ai Nano Banana Pro (Bearbeitung, Hasel (ruprecht.webp) als Stilvorlage) -> BiRefNet -> WebP mit Transparenz.
Rohbilder und Kosten im Ordner KS_ROH (nicht im Repo). Aufruf: python -I _quelle/spielwelt/figur_bilder.py [name ...]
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
ZIEL = APP / 'bild' / 'figur'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'figur-roh'  # Rohbilder und Kosten, nicht im Repo
VORLAGE = APP / 'bild' / '3d' / 'ruprecht.webp'
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo

STIL = ('Same painted children\'s storybook art style, same brushwork, same lighting and same squirrel character design '
        'language as the reference image. Plain pure white background, nothing else in the picture, no text, no frame. ')

BILDER = {
    'grund': (STIL + 'Draw a NEW character: a younger, smaller squirrel kid explorer (not the reference squirrel). Standing '
              'straight and fully front-facing, symmetric, looking at the viewer with a friendly open smile. Both arms hang '
              'slightly away from the body, paws open and empty at hip height. Both feet visible, standing flat. The bushy '
              'tail curls up behind its back on the viewer\'s left side. Red-brown fur, cream belly. NO scarf, NO scroll, '
              'NO clothes, NO accessories at all. Full body, centered, soft small ground shadow.', '4:5'),
    'kopf': (STIL + 'Paint ONE single object only: a small golden storybook prince crown with three points and red gem stones, '
             'front view, as it would sit on a small animal head. Centered, generous margin.', '1:1'),
    'hals': (STIL + 'Paint ONE single object only: a colourful silk neckerchief with a turquoise and gold oriental pattern, '
             'tied in a knot, triangle hanging down, front view exactly as worn around a neck (no neck, no body visible). '
             'Centered, generous margin.', '1:1'),
    'brust': (STIL + 'Paint ONE single object only: a round golden pilgrim badge with a scallop shell motif on a short dark '
              'red ribbon, front view. Centered, generous margin.', '1:1'),
    'hand-links': (STIL + 'Paint ONE single object only: a slim wooden wanderer\'s walking staff, standing perfectly '
                   'vertical, with a small knob on top and a tiny green ribbon. Front view. Centered.', '9:16'),
    'hand-rechts': (STIL + 'Paint ONE single object only: a small old brass lantern with a warm glowing candle inside and a '
                    'ring handle on top, front view, hanging straight down. Centered, generous margin.', '1:1'),
    'ruecken': (STIL + 'Paint ONE single object only: a small wooden lute (old string instrument) standing upright, slightly '
                'tilted, with a red carrying strap, front view. Centered, generous margin.', '3:4'),
    # Stufen 2 und 3 je Platz (17.12.2026): Stufe 1 = kopf..ruecken oben, Krone ist Stufe 3 am Kopf
    'pagenkappe': (STIL + 'Paint ONE single object only: a small soft red velvet page boy cap (beret) with one white feather, '
                   'front view, as it would sit on top of a small animal head between the ears. Centered, generous margin.', '1:1'),
    'kurhut': (STIL + 'Paint ONE single object only: a small Saxon electoral hat (Kurhut): round red velvet cap with a wide white '
               'ermine fur brim with black spots, a small golden orb on top, front view. The hat is EMPTY and standing alone: NO animal, NO face, NO head, NO ears, no body parts at all. '
               'Centered, generous margin.', '1:1'),
    'fahne': (STIL + 'Paint ONE single object only: a slim wooden flag pole standing perfectly vertical with a small pennant flag '
              'at the top in green and white stripes with a tiny golden coat of arms. Front view. Centered.', '9:16'),
    'kartenstab': (STIL + 'Paint ONE single object only: a slim wooden surveyor\'s staff standing perfectly vertical, with a round '
                   'brass compass rose fixed on its top and a rolled up old map tied to it with a string. Front view. Centered.', '9:16'),
    'halskrause': (STIL + 'Paint ONE single object only: a small white pleated Renaissance ruff collar, round, front view exactly as '
                   'worn around a neck (no neck, no body visible). Centered, generous margin.', '1:1'),
    'hermelinkragen': (STIL + 'Paint ONE single object only: a small royal shoulder collar (short cape collar) of white ermine fur '
                       'with black spots, closed at the front with a golden clasp, front view exactly as worn around a neck '
                       '(no neck, no body visible). Centered, generous margin.', '1:1'),
    'lutherrose': (STIL + 'Paint ONE single object only: a round brooch shaped like the Luther rose: a red heart with a black cross '
                   'inside a white five-petal rose on a blue disc with a golden ring, front view. Centered, generous margin.', '1:1'),
    'brustkreuz': (STIL + 'Paint ONE single object only: a golden bishop\'s pectoral cross with small red and green gem stones, '
                   'hanging on a short golden chain, front view. Centered, generous margin.', '1:1'),
    'harfe': (STIL + 'Paint ONE single object only: a small wooden Celtic-style harp with golden strings and a red carrying strap, '
              'standing upright, slightly tilted, front view. Centered, generous margin.', '3:4'),
    'waldhorn': (STIL + 'Paint ONE single object only: a small shiny brass French horn (round coiled hunting horn) with a red '
                 'carrying strap, standing upright, front view. Centered, generous margin.', '3:4'),
    'grubenlampe': (STIL + 'Paint ONE single object only: a small old Saxon miner\'s oil lamp (Froschlampe, frog lamp) made of brass '
                    'with a small flame at the spout and a hook handle on top, front view, hanging straight down. Centered, '
                    'generous margin.', '1:1'),
    'porzellankanne': (STIL + 'Paint ONE single object only: a small white Meissen porcelain teapot with a blue onion pattern, with a '
                       'ring handle on top for carrying, front view, hanging straight down. Centered, generous margin.', '1:1'),
}


def schluessel():
    k = os.environ.get('FAL_KEY', '').strip()
    if not k and FAL_KEY_DATEI.exists():
        k = FAL_KEY_DATEI.read_text(encoding='utf-8').strip()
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


def vorlage_uri():
    im = Image.open(VORLAGE).convert('RGBA')
    flaeche = Image.new('RGBA', im.size, (255, 255, 255, 255))
    flaeche.alpha_composite(im)
    flaeche = flaeche.convert('RGB')
    flaeche.thumbnail((1024, 1024))
    puffer = io.BytesIO()
    flaeche.save(puffer, 'JPEG', quality=88)
    return 'data:image/jpeg;base64,' + base64.b64encode(puffer.getvalue()).decode('ascii')


def speichern(png_bytes, ziel, breite):
    im = Image.open(io.BytesIO(png_bytes)).convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
    if box:
        im = im.crop(box)
    if im.width > breite:
        im = im.resize((breite, round(im.height * breite / im.width)), Image.LANCZOS)
    im.save(ziel, 'WEBP', quality=90, method=6)


def main():
    key = schluessel()
    ZIEL.mkdir(parents=True, exist_ok=True)
    ROH.mkdir(parents=True, exist_ok=True)
    stil = vorlage_uri()
    protokoll = ROH / 'kosten.jsonl'
    for name in sys.argv[1:] or list(BILDER):
        prompt, format_ = BILDER[name]
        roh, frei = ROH / f'{name}.png', ROH / f'{name}-frei.png'
        if not roh.exists():
            t = time.time()
            antwort = anfrage('https://fal.run/fal-ai/nano-banana-pro/edit', {
                'prompt': prompt, 'image_urls': [stil], 'num_images': 1, 'aspect_ratio': format_, 'output_format': 'png',
                'resolution': '1K'}, key)
            roh.write_bytes(laden(antwort['images'][0]['url']))
            with protokoll.open('a', encoding='utf-8') as f:
                f.write(json.dumps({'bild': name, 'modell': 'fal-ai/nano-banana-pro/edit', 'sekunden': round(time.time() - t, 1),
                                    'zeit': time.strftime('%Y-%m-%dT%H:%M:%S')}) + '\n')
            print('erzeugt', name, flush=True)
        if not frei.exists():
            uri = 'data:image/png;base64,' + base64.b64encode(roh.read_bytes()).decode('ascii')
            antwort = anfrage('https://fal.run/fal-ai/birefnet/v2', {'image_url': uri, 'model': 'General Use (Heavy)',
                                                                      'operating_resolution': '2048x2048', 'output_format': 'png'}, key)
            frei.write_bytes(laden(antwort['image']['url']))
            with protokoll.open('a', encoding='utf-8') as f:
                f.write(json.dumps({'bild': name, 'modell': 'fal-ai/birefnet/v2', 'zeit': time.strftime('%Y-%m-%dT%H:%M:%S')}) + '\n')
            print('freigestellt', name, flush=True)
        speichern(frei.read_bytes(), ZIEL / f'{name}.webp', 900 if name == 'grund' else 384)
        print('gespeichert', name, flush=True)


if __name__ == '__main__':
    main()
