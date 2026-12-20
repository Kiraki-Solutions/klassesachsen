"""klasseSachsen · Fundstücke und Lehrkraft-Bilder in die Malweise der App bringen.

Bild-zu-Bild mit fal.ai Nano Banana Pro: Bild 1 = bisheriges Bild (gleicher Gegenstand), Bild 2 und 3 = Leitbilder der App
(Startbild start-quer-v7, Szene Kamelienhaus: flache Comic-Illustration mit dunklen Konturen). Fundstücke danach freigestellt
(BiRefNet) und als Sticker 768 x 768 wie bisher (items_bilder.sticker); Lehrkraft-Bilder 1600 x 1000 und 640 x 400.
Bisherige Bilder: KS_ROH/vorstufen/ (Quelle für Bild 1). Rohbilder und Kosten im Ordner KS_ROH (nicht im Repo).
Aufruf aus der Repo-Wurzel: python -I _quelle/bildbeitrag/bilder_stil.py [name ...] [--neu name]
"""
import base64
import importlib.util
import io
import json
import os
import sys
import time
from pathlib import Path

from PIL import Image

HIER = Path(__file__).resolve().parent
QUELLE = HIER.parent
APP = QUELLE.parent / 'app'
ALT = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'vorstufen'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'bildbeitrag-roh' / 'stil-v125'  # Rohbilder und Kosten, nicht im Repo

_spec = importlib.util.spec_from_file_location('items_bilder', HIER / 'items_bilder.py')
ib = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ib)

STIL = (
    'Redraw the subject of image 1 in exactly the art style of images 2 and 3: flat cartoon illustration like a modern '
    'children\'s adventure game, clean bold dark brown outlines around every shape, flat colour areas with only one simple '
    'cel-shaded shadow tone, no painterly brush texture, no realistic rendering, no photographic detail, bright friendly '
    'colours matching images 2 and 3. Keep the subject exactly the same object with the same parts, shape, colours, '
    'materials and count of elements as in image 1; do not add or remove anything. Do not copy the castle, town or '
    'landscape of images 2 and 3; use them only for style. No text, no letters, no numbers, no frame. '
)
GEGENSTAND = ('Show only this one object, centered, fully visible with generous empty margin, slight three-quarter view, '
              'on a perfectly plain flat light grey background (#E6E6E6), no ground, no cast shadow.')
SZENE = 'Keep the same room, viewpoint, furniture and objects as image 1. No people, no hands, no faces.'

ITEMS = [p.stem for p in sorted((ALT / 'items').glob('*.webp'))]
SZENEN = ['zeit-klassenzimmer', 'zeit-projekttag']
ZUSATZ = {
    'zeit-projekttag': ' Same wide framing as image 1: the whole cork board with exactly five collages side by side, each collage a '
                       'grid of six small fields with tiny pictures, and the long table below it with the tablet on the right. '
                       'Do not zoom in, do not change the number or layout of the collages.',
    'geschwungenes-dach-saechsisch': ' It is a European baroque palace (Saxon, not Chinese): pale plastered facade with tall '
                                     'baroque windows, only the roof has curved chinoiserie eaves; same building as image 1.',
    'zeit-klassenzimmer': ' The tablet still shows a small castle on a hill above a river.',
}


def daten_uri(pfad, groesse=1024, hintergrund=None):
    im = Image.open(pfad).convert('RGBA')
    if hintergrund:
        flaeche = Image.new('RGBA', im.size, hintergrund)
        flaeche.alpha_composite(im)
        im = flaeche
    im = im.convert('RGB')
    im.thumbnail((groesse, groesse))
    puffer = io.BytesIO()
    im.save(puffer, 'JPEG', quality=88)
    return 'data:image/jpeg;base64,' + base64.b64encode(puffer.getvalue()).decode('ascii')


def protokoll(eintrag):
    with (ROH / 'kosten.jsonl').open('a', encoding='utf-8') as f:
        f.write(json.dumps(eintrag) + '\n')


def erzeugen(name, key, stile, neu):
    roh = ROH / f'{name}.png'
    if roh.exists() and not neu:
        return roh
    if name in SZENEN:
        bild1 = daten_uri(ALT / 'verwaltung' / f'{name}.webp')
        prompt, seiten = STIL + SZENE + ZUSATZ.get(name, ''), '3:2'
    else:
        bild1 = daten_uri(ALT / 'items' / f'{name}.webp', hintergrund=(230, 230, 230, 255))
        beschreibung = '' if name == 'eimer' else ' The object (as in image 1): ' + ib.BILDER[name] + '.'
        prompt, seiten = STIL + GEGENSTAND + beschreibung + ZUSATZ.get(name, ''), '1:1'
    t = time.time()
    antwort = ib.anfrage('https://fal.run/fal-ai/nano-banana-pro/edit', {
        'prompt': prompt, 'image_urls': [bild1] + stile, 'num_images': 1, 'aspect_ratio': seiten,
        'output_format': 'png', 'resolution': '2K' if name in SZENEN else '1K'}, key)
    roh.write_bytes(ib.laden(antwort['images'][0]['url']))
    protokoll({'bild': name, 'modell': 'fal-ai/nano-banana-pro/edit', 'usd': 0.15, 'sekunden': round(time.time() - t, 1),
               'zeit': time.strftime('%Y-%m-%dT%H:%M:%S')})
    frei = ROH / f'{name}-frei.png'
    if frei.exists():
        frei.unlink()
    print('erzeugt', name, flush=True)
    return roh


def szene_schreiben(name, roh):
    im = Image.open(roh).convert('RGB')
    w, h = im.size
    hoehe = round(w / 1.6)                      # 3:2 -> 16:10, oben und unten gleich beschneiden
    oben = (h - hoehe) // 2
    im = im.crop((0, oben, w, oben + hoehe))
    for datei, groesse in ((f'{name}.webp', (1600, 1000)), (f'{name}-klein.webp', (640, 400))):
        im.resize(groesse, Image.LANCZOS).save(APP / 'bild' / 'verwaltung' / datei, 'WEBP', quality=82, method=6)


def item_schreiben(name, roh, key):
    frei = ROH / f'{name}-frei.png'
    if not frei.exists():
        uri = 'data:image/png;base64,' + base64.b64encode(roh.read_bytes()).decode('ascii')
        antwort = ib.anfrage('https://fal.run/fal-ai/birefnet/v2', {'image_url': uri, 'model': 'General Use (Heavy)',
                                                                     'operating_resolution': '2048x2048', 'output_format': 'png'}, key)
        frei.write_bytes(ib.laden(antwort['image']['url']))
        protokoll({'bild': name, 'modell': 'fal-ai/birefnet/v2', 'usd': 0, 'zeit': time.strftime('%Y-%m-%dT%H:%M:%S')})
    ib.sticker(frei.read_bytes(), APP / 'bildbeitrag' / 'items' / f'{name}.webp')


def main():
    args = sys.argv[1:]
    neu = set()
    if '--neu' in args:
        i = args.index('--neu')
        neu = set(args[i + 1:])
        args = args[:i] + args[i + 1:]
    wahl = list(dict.fromkeys(args or (ITEMS + SZENEN)))  # doppelte Namen nur einmal (sonst doppelte Kosten)
    key = ib.schluessel()
    ROH.mkdir(parents=True, exist_ok=True)
    stile = [daten_uri(APP / 'bild' / '3d' / 'start-quer-v7.webp'), daten_uri(APP / 'bild' / 'szene' / 'kamelienhaus.webp')]
    from concurrent.futures import ThreadPoolExecutor

    def eins(name):
        roh = erzeugen(name, key, stile, name in neu)
        if name in SZENEN:
            szene_schreiben(name, roh)
        else:
            item_schreiben(name, roh, key)
        return name

    with ThreadPoolExecutor(max_workers=6) as pool:
        for name in pool.map(eins, wahl):
            print('fertig', name, flush=True)


if __name__ == '__main__':
    main()
