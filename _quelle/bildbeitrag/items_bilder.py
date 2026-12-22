"""klasseSachsen · Item-Sticker für Sammlung und Bildbeitrag erzeugen (einmal, Ergebnis liegt in app/bildbeitrag/items/).

Ablauf je Bild: fal.ai Nano Banana Pro (Bearbeitung mit der Stationswelt als Stilvorlage) -> Freistellen mit BiRefNet ->
weißer Sticker-Rand (Alpha geweitet) -> 768 x 768 WebP mit Transparenz. Rohbilder und Kosten im Ordner KS_ROH (nicht im Repo).
Aufruf aus der Repo-Wurzel: python -I _quelle/bildbeitrag/items_bilder.py [id ...]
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

from PIL import Image, ImageFilter

HIER = Path(__file__).resolve().parent
APP = HIER.parent.parent / 'app'
ZIEL = APP / 'bildbeitrag' / 'items'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'bildbeitrag-roh'  # Rohbilder und Kosten, nicht im Repo
VORLAGE = APP / 'bild' / 'burgberg' / 'station-quer.webp'
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo

STIL = (
    'Paint ONE single object in exactly the painting style of the reference image: warm painterly digital storybook '
    'illustration, soft golden afternoon light from the upper left, visible soft brush texture, rich warm colours, gently '
    'stylized proportions, like a precious collectible item in a high-end illustrated adventure game for children aged 10 to 13. '
    'The object stands alone, centered, fully visible with generous empty margin around it, slight three-quarter view, on a '
    'perfectly plain flat light grey background (#E6E6E6). No ground, no cast shadow on the background, no scenery around it, '
    'no text, no letters, no numbers, no frame, no border, no people, no faces. The object: '
)

BILDER = {
    'burg-oder-schloss': 'a stout grey stone medieval castle keep tower with battlements, narrow arrow slits and a heavy '
                         'wooden door with iron fittings, a small yellow pennant on top',
    'burg-oder-schloss-schloss': 'a small elegant late-gothic palace as a miniature model: white plastered walls, a steep red '
                                 'tiled roof with dormers, a slender spiral stair tower with ornate stone windows, large '
                                 'windows with curtain-shaped arches',
    'geteilte-karte': 'an old parchment map of a hilly land with a blue river, torn into two halves along a jagged line, the '
                      'two halves pulled slightly apart, each half with a small red wax seal; no writing on the map',
    'felsen-drei-herren': 'a steep rocky crag above a river as a crowded miniature diorama: on its narrow top a cathedral with '
                          'two spires, a small castle and a tiny house squeezed together, three little flags in red, blue '
                          'and white planted between them',
    'eimer': 'an old wooden bucket with dark iron hoops hanging from a frayed rope, a little dented and stained, a single '
             'cartoon fly buzzing beside it with a tiny dotted flight path',
    'porzellan': 'a small iron-bound wooden treasure chest with a big padlock, the lid slightly open, a warm glow inside and '
                 'the white rim of a porcelain teacup peeking out',
    'porzellan-europa': 'an elegant white porcelain teapot and a matching cup on a saucer, painted with delicate cobalt blue '
                        'flower and onion pattern, gleaming highlights',
    'wandbild-1873': 'a tall panel of a painted wall mural set inside a carved stone gothic pointed arch, the mural is a '
                     'romantic nineteenth-century history painting of a prince on a white horse with knights and banners, '
                     'the painting completely fills the arch; the arch stands alone like a solid object; no writing',
    'basaltsaeule': 'a cluster of upright dark grey basalt columns with five and six sided cross sections, different heights '
                    'like an organ, the top faces showing the hexagons and pentagons, a little green moss',
    'coselturm': 'a round medieval grey stone tower with a slim attached stair tower, two pointed green copper roofs and a '
                 'candle glowing behind one small barred window high up',
    'bischofsburg': 'a white and gold bishop mitre resting on top of a small grey stone castle battlement',
    'geschwungenes-dach': 'a baroque pavilion roof with elegantly curved, upswept eaves in chinoiserie style, orange-red tiles, '
                          'the frieze under the eaves painted with exotic figures and plants in bright colours',
    'geschwungenes-dach-saechsisch': 'a miniature baroque palace with curved chinoiserie roof standing on a river bank, a wide '
                                     'stone staircase leading down to the water and a small gondola boat moored at the steps',
    'riesenschaukel': 'a tall baroque giant garden swing: two ornately painted wooden posts with a crossbeam, long ropes and a '
                      'red velvet seat, small flower garlands on the posts',
    'kamelienhaus': 'a small old wooden plant house with glass windows on iron rails with little wheels, a pink-blossoming '
                    'camellia tree inside, small cartoonish flames on the roof, not scary',
    'kamelienhaus-eis': 'a camellia tree with pink blossoms completely covered in glittering ice, frozen water drops and '
                        'icicles hanging from the branches, cold blue light',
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


def vorlage_daten_uri():
    im = Image.open(VORLAGE).convert('RGB')
    im.thumbnail((1024, 1024))
    puffer = io.BytesIO()
    im.save(puffer, 'JPEG', quality=86)
    return 'data:image/jpeg;base64,' + base64.b64encode(puffer.getvalue()).decode('ascii')


def sticker(png_bytes, ziel):
    im = Image.open(io.BytesIO(png_bytes)).convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
    if box:
        im = im.crop(box)
    seite = max(im.size)
    rand = round(seite * 0.035)            # weißer Sticker-Rand
    luft = round(seite * 0.06)
    flaeche = Image.new('RGBA', (seite + 2 * (rand + luft), seite + 2 * (rand + luft)), (0, 0, 0, 0))
    lage = ((flaeche.width - im.width) // 2, (flaeche.height - im.height) // 2)
    flaeche.alpha_composite(im, lage)
    alpha = flaeche.getchannel('A').point(lambda a: 255 if a > 40 else 0)
    weit = alpha.filter(ImageFilter.MaxFilter(3))
    schritte = max(1, rand // 2)
    for _ in range(schritte):
        weit = weit.filter(ImageFilter.MaxFilter(5))
    weit = weit.filter(ImageFilter.GaussianBlur(1.2)).point(lambda a: 255 if a > 110 else 0).filter(ImageFilter.GaussianBlur(0.8))
    weiss = Image.new('RGBA', flaeche.size, (255, 253, 247, 255))
    weiss.putalpha(weit)
    weiss.alpha_composite(flaeche)
    weiss = weiss.resize((768, 768), Image.LANCZOS)
    weiss.save(ziel, 'WEBP', quality=90, method=6)


def main():
    key = schluessel()
    ZIEL.mkdir(parents=True, exist_ok=True)
    ROH.mkdir(parents=True, exist_ok=True)
    wahl = sys.argv[1:] or list(BILDER)
    stil = vorlage_daten_uri()
    protokoll = ROH / 'kosten.jsonl'
    for name in wahl:
        roh = ROH / f'{name}.png'
        frei = ROH / f'{name}-frei.png'
        if not roh.exists():
            t = time.time()
            antwort = anfrage('https://fal.run/fal-ai/nano-banana-pro/edit', {
                'prompt': STIL + BILDER[name] + '. Do not copy the castle or landscape of the reference; use it only for style.',
                'image_urls': [stil], 'num_images': 1, 'aspect_ratio': '1:1', 'output_format': 'png', 'resolution': '1K',
            }, key)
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
        sticker(frei.read_bytes(), ZIEL / f'{name}.webp')
        print('sticker', name, flush=True)


if __name__ == '__main__':
    main()
