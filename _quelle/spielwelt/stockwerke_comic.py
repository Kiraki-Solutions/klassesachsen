"""klasseSachsen · Stockwerk-Ansichten der Albrechtsburg in der Comic-Malweise des Überblicks.

Ablauf je Thema (sommer, winter) und Stockwerk:
1. Grund: der gezeichnete Überblick (Sommer karte-ganz-e1, Winter karte-ganz-t2-c1, einmal aus dem Sommer-Überblick als Winter
   gemalt). Fenster F = Originalfläche 2360 × 1640 plus 50 px links und rechts (3 : 2 für das Modell).
2. fal-ai/nano-banana-pro/edit mit [Grund-Fenster, Schnitt-Render des Stockwerks]: die Burg im Grund wird so aufgeschnitten wie
   im Render (gleiche Lage, Kamera des Renders = Kamera des Comics, geprüft per Überlagerung).
3. Maske = Unterschied Render-Stockwerk gegen Render-Überblick (nur die Albrechtsburg), geweitet und weich; nur dort wird das
   gemalte Ergebnis in den Grund gesetzt. Außerhalb der Burg bleibt jeder Pixel des Überblicks: beim Umschalten ändert sich nichts.
Alte Render-Dateien: KS_ROH/vorstufen/stockwerke/. Rohbilder und Kosten im Ordner KS_ROH (nicht im Repo).
Danach bekommen Überblick und alle Stockwerke die gestaltete Umgebung (Elbtal, Wolken) über himmel.py: dieselbe
Himmelsmaske je Thema, Ausgabe -h1; die -c1-Fassungen liegen in KS_ROH/vorstufen/himmel/ (Eingang für himmel.py).
Aufruf: python -I _quelle/spielwelt/stockwerke_comic.py [winter] [stockwerke] [setzen]
"""
import base64
import io
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter

HIER = Path(__file__).resolve().parent
BILD = HIER.parent.parent / 'app' / 'bild' / '3d'
ALT = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'vorstufen' / 'stockwerke'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'burg-roh' / 'stockwerke'  # Rohbilder und Kosten, nicht im Repo
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo

E = json.loads((HIER / 'burg-erweiterung.json').read_text(encoding='utf-8'))
W0, H0 = 2360, 1640
L, T = E['links'], E['oben']
GW, GH = W0 + L + E['rechts'], H0 + T + E['unten']
RAND = 50                      # Fenster 2460 × 1640 = 3 : 2
FX, FY, FW, FH = L - RAND, T, W0 + 2 * RAND, H0
STOCKWERKE = ['3og', '2og', '1og', 'eg', '1keller', '2keller']
NAMEN = {'3og': 'third floor', '2og': 'second floor', '1og': 'first floor', 'eg': 'ground floor',
         '1keller': 'upper cellar', '2keller': 'lower cellar'}

STIL = ('flat cartoon comic illustration with bold dark brown outlines, flat colour areas with soft cel shading, warm sunlight '
        'from the upper left, the exact palette of image 1')
PROMPT_STOCK = (
    'Image 1 is a finished illustration of Albrechtsburg castle and Meissen cathedral on the castle hill. Image 2 is a 3D render '
    'of exactly the same scene from exactly the same camera, but the long white castle building (Albrechtsburg, in front of the '
    'cathedral) is cut open horizontally at the {name}: its roof and all floors above are removed, so you look down onto the cut '
    'walls and the floor of the rooms. Edit image 1 so that the white castle is cut open exactly like in image 2: identical cut '
    'height, identical outline, identical position in the frame, every wall exactly where it is in image 2. Draw the cut-open '
    'castle in the style of image 1 ({stil}): cut wall tops as light stone with a dark outline, the floor inside in warm wooden and '
    'sandstone tones with a few dividing inner walls, soft shadow inside the walls. Everything that is not the white castle (the '
    'cathedral, its towers, the other buildings, roofs, courtyard, trees, hill, sky, town) stays exactly as in image 1, pixel for '
    'pixel. Nothing of the white castle remains above the cut: no roof, no upper walls, no gables, no turrets and no spires of the white castle stay or float above it (the cathedral and its towers stay). No text, no labels, no people, no frame.')
KELLER = (' This floor is a cellar below ground: the whole white castle above the ground is gone, no facade with windows remains. '
          'You look down into the cellar rooms dug into the castle rock, the low cut cellar walls end at ground level, framed by a '
          'rough brown rock and earth edge, exactly the outline of image 2.')
PROMPT_WINTER = (
    'Image 1 is a finished flat cartoon comic illustration with bold dark outlines. Turn it into the same scene in winter, like the '
    'mood of image 2: thick white snow on all roofs, on the ground, on the hillside and on the bushes and trees, a pale cold winter '
    'sky, slightly cooler light, the river grey-blue. Keep every building, tower, roof, window, tree and the whole composition exactly '
    'where it is in image 1, same outlines, same drawing style, same perspective. Do not add or remove anything. No text, no people, '
    'no frame.')


def schluessel():
    return FAL_KEY_DATEI.read_text(encoding='utf-8').strip()


def uri(im):
    puffer = io.BytesIO()
    im.save(puffer, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(puffer.getvalue()).decode()


def edit(name, bilder, prompt, format_, aufloesung, usd):
    ziel = ROH / f'{name}.png'
    if ziel.exists():
        return Image.open(ziel).convert('RGB')
    ROH.mkdir(parents=True, exist_ok=True)
    t = time.time()
    req = urllib.request.Request('https://fal.run/fal-ai/nano-banana-pro/edit', data=json.dumps({
        'prompt': prompt, 'image_urls': [uri(b) for b in bilder], 'num_images': 1, 'aspect_ratio': format_,
        'output_format': 'png', 'resolution': aufloesung}).encode(),
        headers={'Authorization': 'Key ' + schluessel(), 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=900) as r:
        antwort = json.loads(r.read())
    with urllib.request.urlopen(antwort['images'][0]['url'], timeout=300) as r:
        ziel.write_bytes(r.read())
    with (ROH / 'kosten.jsonl').open('a', encoding='utf-8') as f:
        f.write(json.dumps({'zeit': time.strftime('%Y-%m-%d %H:%M'), 'modell': 'fal-ai/nano-banana-pro/edit', 'bild': ziel.name,
                            'aufloesung': aufloesung, 'usd': usd, 'sekunden': round(time.time() - t)}) + '\n')
    print('erzeugt', ziel.name, flush=True)
    return Image.open(ziel).convert('RGB')


def fenster(im):
    return im.crop((FX, FY, FX + FW, FY + FH))


def ausrichten(neu, grund, maske_aus):
    """Verschiebung des Modellbilds gegen den Grund schätzen (Phasenkorrelation außerhalb der Burg) und ausgleichen."""
    a = np.asarray(grund.convert('L').resize((FW // 4, FH // 4)), dtype=np.float32)
    b = np.asarray(neu.convert('L').resize((FW // 4, FH // 4)), dtype=np.float32)
    m = np.asarray(maske_aus.resize((FW // 4, FH // 4)), dtype=np.float32) / 255.0
    a, b = (a - a.mean()) * (1 - m), (b - b.mean()) * (1 - m)
    f = np.fft.fft2(a) * np.conj(np.fft.fft2(b))
    k = np.fft.ifft2(f / (np.abs(f) + 1e-6)).real
    dy, dx = np.unravel_index(np.argmax(k), k.shape)
    dy = dy - k.shape[0] if dy > k.shape[0] // 2 else dy
    dx = dx - k.shape[1] if dx > k.shape[1] // 2 else dx
    dx, dy = int(dx * 4), int(dy * 4)
    if abs(dx) > 40 or abs(dy) > 40:
        dx = dy = 0
    if dx or dy:
        neu = neu.transform(neu.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy), resample=Image.BICUBIC, fillcolor=None)
    return neu, (dx, dy)


def burgmaske(render_stock, render_ganz):
    """Unterschied der Renders im Fenster (nur die Albrechtsburg), geweitet und weich."""
    a = np.asarray(render_ganz, dtype=np.int16)
    b = np.asarray(render_stock, dtype=np.int16)
    d = (np.abs(a - b).max(axis=2) > 28).astype(np.uint8) * 255
    # nur das größte zusammenhängende Stück (die Burg); kleine Unterschiede am Hang (Render-Rauschen) fallen weg
    zu = np.asarray(Image.fromarray(d).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(15)))
    teile, n = ndimage.label(zu > 0)
    if n > 1:
        groesse = ndimage.sum(np.ones_like(teile), teile, range(1, n + 1))
        zu = (teile == 1 + int(np.argmax(groesse))).astype(np.uint8) * 255
    m = Image.fromarray(zu.astype(np.uint8)).filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.MaxFilter(17))
    # Dach und Giebel des gemalten Baus ragen etwas höher als im Render: Maske 50 px nach oben ziehen
    hoch = Image.new('L', m.size, 0)
    for dy in range(0, 51, 10):
        hoch.paste(m.crop((0, dy, m.width, m.height)), (0, 0), m.crop((0, dy, m.width, m.height)))
    m = Image.fromarray(np.maximum(np.asarray(m), np.asarray(hoch)))
    return m.filter(ImageFilter.GaussianBlur(10))


def render_fenster(datei):
    """Render-Original (2360 × 1640) ins Fenster setzen, die 50-px-Ränder aus dem gestreckten Original (bei allen Renders gleich)."""
    orig = Image.open(ALT / datei).convert('RGB').resize((W0, H0))
    f = orig.resize((FW, FH))
    f.paste(orig, (RAND, 0))
    return f


def winter_grund():
    """Winter-Überblick in derselben Malweise: ganzes Bild 4K quadratisch, ausgerichtet am Sommer-Überblick."""
    sommer = Image.open(BILD / 'karte-ganz-e1.webp').convert('RGB')
    ref = Image.open(ALT / 'karte-ganz-t2-e1.webp').convert('RGB')
    seite = max(GW, GH)
    quadrat = Image.new('RGB', (seite, seite))
    quadrat.paste(sommer.resize((seite, seite)), (0, 0))
    quadrat.paste(sommer, ((seite - GW) // 2, (seite - GH) // 2))
    roh = edit('winter-ganz', [quadrat.resize((2048, 2048)), ref.resize((1024, 1094))], PROMPT_WINTER, '1:1', '4K', 0.30)
    ganz = roh.resize((seite, seite), Image.LANCZOS).crop(((seite - GW) // 2, (seite - GH) // 2, (seite - GW) // 2 + GW,
                                                            (seite - GH) // 2 + GH))
    # Ein eigenes 4K-Burgfenster (winter-fenster.png, 17.12.2026) erfand Haus und Fluss vor der Burg und gab eine sichtbare Kante:
    # verworfen, der Winter-Überblick ist allein das ganze Bild; Lage gegen den Sommer ausgerichtet.
    ganz, v = ausrichten_ganz(ganz, sommer)
    print('winter-ganz verschoben', v)
    ganz.save(BILD / 'karte-ganz-t2-c1.webp', 'WEBP', quality=84, method=6)
    print('gesetzt karte-ganz-t2-c1.webp')


def ausrichten_ganz(ganz, sommer):
    f, v = ausrichten(fenster(ganz), fenster(sommer), Image.new('L', (FW, FH), 0))
    if v != (0, 0):
        ganz = ganz.transform(ganz.size, Image.AFFINE, (1, 0, -v[0], 0, 1, -v[1]), resample=Image.BICUBIC)
    return ganz, v


THEMEN = {'sommer': ('karte-ganz-e1.webp', '', 'karte-ganz.webp'), 'winter': ('karte-ganz-t2-c1.webp', '-t2', 'karte-ganz-t2.webp')}


def stockwerke(nur=None):
    for thema, (grunddatei, zusatz, render_ganz) in THEMEN.items():
        if nur and not any(n.startswith(thema + '-') for n in nur):
            continue
        grund = Image.open(BILD / grunddatei).convert('RGB')
        g_fenster = fenster(grund)
        r_ganz = render_fenster(render_ganz)
        for g in STOCKWERKE:
            if nur and f'{thema}-{g}' not in nur:
                continue
            r_stock = render_fenster(f'karte-{g}{zusatz}.webp')
            # Maske immer aus den Sommer-Renders (gleiche Geometrie; der Winter-Render weicht am Hang im Schatten ab und brachte
            # grüne Flecken aus dem Modellbild in den Schnee)
            maske = burgmaske(render_fenster(f'karte-{g}.webp'), render_fenster('karte-ganz.webp'))
            prompt = PROMPT_STOCK.format(name=NAMEN[g], stil=STIL)
            if 'keller' in g:
                prompt += KELLER
            neu = edit(f'{thema}-{g}', [g_fenster, r_stock], prompt, '3:2', '2K', 0.15).resize((FW, FH), Image.LANCZOS)
            neu, v = ausrichten(neu, g_fenster, maske)
            fertig = grund.copy()
            f = g_fenster.copy()
            f.paste(neu, (0, 0), maske)
            fertig.paste(f, (FX, FY))
            fertig.save(BILD / f'karte-{g}{zusatz}-c1.webp', 'WEBP', quality=84, method=6)
            maske.save(ROH / f'maske-{thema}-{g}.png')
            print('gesetzt', f'karte-{g}{zusatz}-c1.webp', 'verschoben', v, flush=True)


if __name__ == '__main__':
    args = sys.argv[1:] or ['winter', 'stockwerke']
    if 'winter' in args:
        winter_grund()
    if 'stockwerke' in args:
        stockwerke([a for a in args if '-' in a] or None)
