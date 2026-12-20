"""klasseSachsen · Umgebung über dem Burghügel gestalten.

Vorher stand über und neben dem Burghügel nur ein flacher Verlauf (Sommer blau, Winter hellblau). Ablauf je Thema:
1. Himmelsmaske aus dem Überblick: alle glatten Flächen, die mit dem oberen Bildrand verbunden sind (Verlauf ohne Kontur);
   Kanten als Matte nach Helligkeit (dunkle Kontur bleibt Original, heller Saum wird neu).
2. fal-ai/nano-banana-pro/edit malt in derselben Comic-Malweise Elbtal, Gegenufer mit Weinbergen und Wald, ferne Dächer und
   gezeichnete Wolken hinter den Hügel (ganzes Bild 4K, quadratisch aufgefüllt wie stockwerke_comic.winter_grund).
3. Nur in der Maske wird das neue Bild eingesetzt, in den Überblick UND in jedes Stockwerk-Bild desselben Themas (gleiche Maske):
   Hügel, Burg, Dom und Stadt bleiben Pixel für Pixel, beim Umschalten der Stockwerke wechselt außerhalb der Burg nichts.
Neue Dateien: karte-ganz-h1, karte-ganz-t2-h1, karte-<g>-h1, karte-<g>-t2-h1 (Quelle: die -e1/-c1-Fassungen, alte nach
KS_ROH/vorstufen/himmel/). Rohbilder und Kosten im Ordner KS_ROH (nicht im Repo).
Aufruf: python -I _quelle/spielwelt/himmel.py [sommer] [winter] [setzen]
"""
import base64
import io
import json
import shutil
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
ALT = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'vorstufen' / 'himmel'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'burg-roh' / 'himmel'  # Rohbilder und Kosten, nicht im Repo
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo
STOCKWERKE = ['3og', '2og', '1og', 'eg', '1keller', '2keller']

GEMEINSAM = (
    'Keep the castle hill and everything on it exactly as it is, pixel for pixel: the white Albrechtsburg castle, the cathedral '
    'with its spires, all houses, roofs, trees, bushes, the hillside and its outline, same position, same size. Replace ONLY the '
    'plain empty gradient sky behind and around the hill with a rich, detailed background drawn in exactly the same style as the '
    'hill: flat cartoon comic illustration with bold dark brown outlines, flat colour areas, soft cel shading, light from the upper '
    'left. We look from high above at the hill, so behind it, far below and in the distance, lies the wide Elbe river valley of '
    'Saxony near Meissen: the river Elbe winding through the valley with a long old stone arch bridge, on the far bank gentle '
    'terraced vineyard slopes with small walls and a few little vineyard houses, wooded rolling hills, small villages with '
    'red tile roofs, fields and meadows; further away low gentle rolling hills fading into haze along a high horizon near the top. '
    'Atmospheric perspective: the farther, the lighter and bluer and simpler. Low gentle hills only, no mountains, no alpine peaks, '
    'no cliffs, no sea, no lakes. No text, no letters, no people, no birds, no frame, no border.')
PROMPT = {
    'sommer': ('Image 1 is a finished flat cartoon comic illustration of the castle hill of Meissen seen from above, with an empty '
               'plain blue sky behind it. ' + GEMEINSAM + ' Summer day: green vineyards and woods, blue river, warm sunlight; above '
               'the horizon a clear summer sky, deeper blue at the top, with several big fluffy white cartoon clouds drawn with '
               'soft outlines and flat light-grey shading.'),
    'winter': ('Image 1 is a finished flat cartoon comic illustration of the snow-covered castle hill of Meissen in winter seen '
               'from above, with an empty plain pale blue sky behind it. ' + GEMEINSAM + ' Winter: thick white snow on the '
               'vineyards, fields, roofs and wooded hills, dark bare trees and dark green pines dusted with snow, the river grey-blue '
               'with a little ice along the banks, cool soft light; above the horizon a cold winter sky, pale blue-grey with a '
               'faint warm glow near the horizon, with drawn soft grey-white cartoon snow clouds with outlines.'),
}
THEMEN = {'sommer': ('karte-ganz-e1.webp', '', '-c1', 'karte-ganz-h1.webp'),
          'winter': ('karte-ganz-t2-c1.webp', '-t2', '-c1', 'karte-ganz-t2-h1.webp')}


def schluessel():
    return FAL_KEY_DATEI.read_text(encoding='utf-8').strip()


def uri(im):
    puffer = io.BytesIO()
    im.save(puffer, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(puffer.getvalue()).decode()


def edit(name, bild, prompt):
    ziel = ROH / f'{name}.png'
    if ziel.exists():
        return Image.open(ziel).convert('RGB')
    ROH.mkdir(parents=True, exist_ok=True)
    t = time.time()
    req = urllib.request.Request('https://fal.run/fal-ai/nano-banana-pro/edit', data=json.dumps({
        'prompt': prompt, 'image_urls': [uri(bild)], 'num_images': 1, 'aspect_ratio': '1:1', 'output_format': 'png',
        'resolution': '4K'}).encode(), headers={'Authorization': 'Key ' + schluessel(), 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=900) as r:
        antwort = json.loads(r.read())
    with urllib.request.urlopen(antwort['images'][0]['url'], timeout=300) as r:
        ziel.write_bytes(r.read())
    with (ROH / 'kosten.jsonl').open('a', encoding='utf-8') as f:
        f.write(json.dumps({'zeit': time.strftime('%Y-%m-%d %H:%M'), 'modell': 'fal-ai/nano-banana-pro/edit', 'bild': ziel.name,
                            'aufloesung': '4K', 'usd': 0.30, 'sekunden': round(time.time() - t)}) + '\n')
    print('erzeugt', ziel.name, flush=True)
    return Image.open(ziel).convert('RGB')


def himmelmaske(grund):
    """Weiche Maske (0..1, volle Größe): glatte Fläche am oberen Rand, Saum nach Helligkeit (Kontur dunkel = 0)."""
    s = 4
    k = grund.resize((grund.width // s, grund.height // s), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
    a = np.asarray(k, dtype=np.float32)
    g = np.zeros(a.shape[:2], np.float32)
    d0 = np.abs(np.diff(a, axis=0)).max(axis=2)
    d1 = np.abs(np.diff(a, axis=1)).max(axis=2)
    g[:-1] = np.maximum(g[:-1], d0); g[1:] = np.maximum(g[1:], d0)
    g[:, :-1] = np.maximum(g[:, :-1], d1); g[:, 1:] = np.maximum(g[:, 1:], d1)
    lab, _ = ndimage.label(g < 6)
    kern = ndimage.binary_fill_holes(np.isin(lab, list(set(np.unique(lab[0])) - {0})))
    kern_voll = np.asarray(Image.fromarray(kern.astype(np.uint8) * 255).resize(grund.size, Image.NEAREST)) > 0
    # Saum: 14 px um den Kern; Anteil Himmel nach Helligkeit zwischen Kontur (dunkel) und örtlichem Himmel
    saum = ndimage.binary_dilation(kern_voll, iterations=14) & ~kern_voll
    lum = np.asarray(grund.convert('L'), dtype=np.float32)
    himmel_lum = ndimage.uniform_filter(np.where(kern_voll, lum, 0).astype(np.float32), 61)
    anteil = ndimage.uniform_filter(kern_voll.astype(np.float32), 61)
    himmel_lum = himmel_lum / np.maximum(anteil, 1e-3)
    kontur = 70.0
    matte = np.clip((lum - kontur) / np.maximum(himmel_lum - kontur, 1), 0, 1) ** 2
    m = np.where(kern_voll, 1.0, np.where(saum, matte, 0.0)).astype(np.float32)
    return m


def neu_ausrichten(neu, grund, m):
    """Verschiebung des Modellbilds gegen den Grund (nur Hügel, Phasenkorrelation) ausgleichen."""
    q = 8
    a = np.asarray(grund.convert('L').resize((grund.width // q, grund.height // q)), dtype=np.float32)
    b = np.asarray(neu.convert('L').resize((grund.width // q, grund.height // q)), dtype=np.float32)
    w = 1 - np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((grund.width // q, grund.height // q)),
                       dtype=np.float32) / 255
    a, b = (a - a.mean()) * w, (b - b.mean()) * w
    f = np.fft.fft2(a) * np.conj(np.fft.fft2(b))
    k = np.fft.ifft2(f / (np.abs(f) + 1e-6)).real
    dy, dx = np.unravel_index(np.argmax(k), k.shape)
    dy = dy - k.shape[0] if dy > k.shape[0] // 2 else dy
    dx = dx - k.shape[1] if dx > k.shape[1] // 2 else dx
    dx, dy = int(dx * q), int(dy * q)
    if abs(dx) > 80 or abs(dy) > 80:
        dx = dy = 0
    if dx or dy:
        neu = neu.transform(neu.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy), resample=Image.BICUBIC)
    return neu, (dx, dy)


def erzeugen(thema):
    d = THEMEN[thema][0]
    grund = Image.open(BILD / d if (BILD / d).exists() else ALT / d).convert('RGB')
    gw, gh = grund.size
    seite = max(gw, gh)
    quadrat = grund.resize((seite, seite))
    quadrat.paste(grund, ((seite - gw) // 2, (seite - gh) // 2))
    roh = edit(f'{thema}-himmel', quadrat.resize((2048, 2048), Image.LANCZOS), PROMPT[thema])
    neu = roh.resize((seite, seite), Image.LANCZOS).crop(((seite - gw) // 2, (seite - gh) // 2, (seite - gw) // 2 + gw,
                                                           (seite - gh) // 2 + gh))
    m = himmelmaske(grund)
    neu, v = neu_ausrichten(neu, grund, m)
    print(thema, 'verschoben', v, flush=True)
    neu.save(ROH / f'{thema}-himmel-ausgerichtet.png')
    Image.fromarray((m * 255).astype(np.uint8)).save(ROH / f'{thema}-maske.png')


def einsetzen(bild, neu, m):
    a = np.asarray(bild, dtype=np.float32)
    b = np.asarray(neu, dtype=np.float32)
    return Image.fromarray((a * (1 - m[..., None]) + b * m[..., None] + 0.5).astype(np.uint8))


def wischer_weg(bild):
    """Winter 1. Stock: dunkler Wischer im Burghof rechts vom Dom auf die Schattenfarbe des Hofs setzen."""
    a = np.asarray(bild, dtype=np.float32).copy()
    x0, x1, y0, y1 = 2400, 2720, 2040, 2360
    b = a[y0:y1, x0:x1]
    r, bl = b[..., 0], b[..., 2]
    lum = b.mean(axis=2)
    st = np.clip((40 - (bl - r)) / 10, 0, 1) * (lum < 228) * (lum > 150) * (bl >= r + 5)
    fern = ndimage.distance_transform_edt(~((lum < 165) | (r > bl + 5)))
    st = st * np.clip((fern - 3) / 5, 0, 1)
    st = ndimage.gaussian_filter(st, 2.5) * np.clip((fern - 2) / 3, 0, 1)
    a[y0:y1, x0:x1] = b * (1 - st[..., None]) + np.array([181, 197, 221], np.float32) * st[..., None]
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))


def setzen(thema):
    grunddatei, zusatz, alt_end, ganz_neu = THEMEN[thema]
    neu = Image.open(ROH / f'{thema}-himmel-ausgerichtet.png').convert('RGB')
    m = np.asarray(Image.open(ROH / f'{thema}-maske.png'), dtype=np.float32) / 255
    ALT.mkdir(parents=True, exist_ok=True)
    paare = [(grunddatei, ganz_neu)] + [(f'karte-{g}{zusatz}{alt_end}.webp', f'karte-{g}{zusatz}-h1.webp') for g in STOCKWERKE]
    for alt, neu_name in paare:
        quelle = BILD / alt if (BILD / alt).exists() else ALT / alt
        bild = Image.open(quelle).convert('RGB')
        fertig = einsetzen(bild, neu, m)
        if neu_name == 'karte-1og-t2-h1.webp':
            fertig = wischer_weg(fertig)
        fertig.save(BILD / neu_name, 'WEBP', quality=84, method=6)
        if quelle.parent == BILD:
            shutil.move(str(quelle), str(ALT / alt))
        print('gesetzt', neu_name, flush=True)


if __name__ == '__main__':
    args = sys.argv[1:] or ['sommer', 'winter', 'setzen']
    themen = [t for t in ('sommer', 'winter') if t in args] or ['sommer', 'winter']
    for t in themen:
        if 'setzen' not in args or len(args) > 1:
            erzeugen(t)
        if 'setzen' in args:
            setzen(t)
