"""klasseSachsen · Burgbild erweitern.

Das gemalte Burgbild (2360 × 1640) endet oben in den Domspitzen; am Handy und Tablet hochkant sah man darüber die blaue Grundfläche.
Ablauf: je Grundbild einmal fal.ai Bria Expand auf die größere Fläche (ERWEITERUNG unten), danach wird das Original Pixel für Pixel
an seine Stelle zurückgesetzt (nichts gespiegelt, nichts gekachelt). Die Stockwerk-Bilder bekommen dieselbe Erweiterung: ihr Original
wird an dieselbe Stelle auf die erweiterte Fläche ihres Grundbilds (gleiche Malweise) gesetzt.
Grundbilder: Sommer Überblick karte-ganz-v6 (Comic), Sommer Stockwerke karte-ganz (Render wie die Stockwerke), Winter karte-ganz-t2.
Die Stockwerk-Renders und ihre -e1-Fassungen sind ersetzt (stockwerke_comic.py) und liegen in
KS_ROH/vorstufen/stockwerke/; dieses Skript gilt nur noch für den Sommer-Überblick karte-ganz-e1.
Rohbilder und Kosten im Ordner KS_ROH (nicht im Repo). Aufruf: python -I _quelle/spielwelt/burg_erweitern.py [erzeugen] [setzen]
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
BILD = HIER.parent.parent / 'app' / 'bild' / '3d'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'burg-roh'  # Rohbilder und Kosten, nicht im Repo
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo

# Neue Fläche: links, oben, rechts, unten in Pixeln des alten Inhaltsmaßes (seiten.mjs BURG_ERWEITERUNG muss gleich sein)
ERWEITERUNG = json.loads((HIER / 'burg-erweiterung.json').read_text(encoding='utf-8'))
W0, H0 = 2360, 1640
L, T, R, U = ERWEITERUNG['links'], ERWEITERUNG['oben'], ERWEITERUNG['rechts'], ERWEITERUNG['unten']
W, H = W0 + L + R, H0 + T + U
# Zwei Stufen: Stufe 1 links/rechts je 700, oben und unten ganz; Stufe 2 links/rechts den Rest (Breitbild 1920/2560: die Fläche
# muss breiter als 1,9 × Burghöhe samt Domspitzen sein, sonst schneidet „cover“ die Spitzen ab)
# Stufe 3: oben und unten den Rest (Handy und Tablet hochkant: das Bild deckt die ganze Fläche, die Burg samt Spitzen passt
# trotzdem in das freie Band zwischen Kopfleiste und Stationskarte)
L1 = R1 = 700
W1 = W0 + L1 + R1
T1, U1 = 800, 200
H1 = H0 + T1 + U1

GRUND = {
    'sommer-comic': ('karte-ganz-v6.webp', 'Flat cartoon comic illustration with bold dark outlines, warm sunny colours, '
                     'red tile roofs, white castle walls, green wooded hillside with round bushes. Continue the old town of Meissen: '
                     'the full twin gothic cathedral towers with their tall pointed spires, clear light blue sky above, more red roof '
                     'houses to the sides, the green castle hill sloping down below. Same drawing style, same colours, same outlines.'),
    'sommer-render': ('karte-ganz.webp', 'Soft clean 3D low-poly diorama render, isometric aerial view, red tile roofs, white walls, '
                      'green grass hillside with round trees. Continue the old town of Meissen: the full twin gothic cathedral towers '
                      'with their tall pointed spires, clear light blue sky above, more red roof houses to the sides, green hill '
                      'below. Same render style, same soft lighting, same colours.'),
    'winter': ('karte-ganz-t2.webp', 'Soft clean 3D low-poly diorama render in winter, isometric aerial view, snow covered ground, '
               'red tile roofs, white walls, dark green round trees, cool light. Continue the old town of Meissen: the full twin gothic '
               'cathedral towers with their tall pointed spires, pale winter sky above, more red roof houses to the sides, snowy '
               'hill below. Same render style, same colours.'),
}
NEGATIV = 'text, letters, watermark, frame, border, mirrored, duplicated castle, repeated pattern, people, blurry'
# Ziel je Bild: (Grundfläche, Originaldatei, neue Datei)
STOCKWERKE = ['3og', '2og', '1og', 'eg', '1keller', '2keller']
ZIELE = [('sommer-comic', 'karte-ganz-v6.webp', 'karte-ganz-e1.webp'), ('winter', 'karte-ganz-t2.webp', 'karte-ganz-t2-e1.webp')]
ZIELE += [('sommer-render', f'karte-{g}.webp', f'karte-{g}-e1.webp') for g in STOCKWERKE]
ZIELE += [('winter', f'karte-{g}-t2.webp', f'karte-{g}-t2-e1.webp') for g in STOCKWERKE]


def schluessel():
    return FAL_KEY_DATEI.read_text(encoding='utf-8').strip()


def original(datei):
    im = Image.open(BILD / datei).convert('RGB')
    # karte-ganz-v6 ist 2352 × 1632 und wird heute auf 2360 × 1640 gestreckt angezeigt (background-size 100% 100%)
    return im if im.size == (W0, H0) else im.resize((W0, H0), Image.LANCZOS)


def uri(im):
    puffer = io.BytesIO()
    im.save(puffer, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(puffer.getvalue()).decode()


def anfrage(url, nutzlast, key):
    req = urllib.request.Request(url, data=json.dumps(nutzlast).encode(),
                                 headers={'Authorization': 'Key ' + key, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.loads(r.read())


def erzeugen(namen):
    ROH.mkdir(parents=True, exist_ok=True)
    key = schluessel()
    for name in namen:
        datei, prompt = GRUND[name]
        stufe1 = lambda d=datei: original(d)  # noqa: E731
        stufe2 = lambda n=name: Image.open(ROH / f'{n}-roh.png').convert('RGB')  # noqa: E731
        stufe3 = lambda n=name: Image.open(ROH / f'{n}-roh2.png').convert('RGB')  # noqa: E731
        stufen = [(ROH / f'{name}-roh.png', stufe1, [W1, H1], [W0, H0], [L1, T1]),
                  (ROH / f'{name}-roh2.png', stufe2, [W, H1], [W1, H1], [L - L1, 0]),
                  (ROH / f'{name}-roh3.png', stufe3, [W, H], [W, H1], [0, T - T1])]
        for ziel, quelle, flaeche, groesse, lage in stufen:
            if ziel.exists():
                continue
            t = time.time()
            antwort = anfrage('https://fal.run/fal-ai/bria/expand', {
                'image_url': uri(quelle()), 'canvas_size': flaeche, 'original_image_size': groesse,
                'original_image_location': lage, 'prompt': prompt, 'negative_prompt': NEGATIV, 'seed': 17}, key)
            with urllib.request.urlopen(antwort['image']['url'], timeout=300) as r:
                ziel.write_bytes(r.read())
            with (ROH / 'kosten.jsonl').open('a', encoding='utf-8') as f:
                f.write(json.dumps({'zeit': time.strftime('%Y-%m-%d %H:%M'), 'modell': 'fal-ai/bria/expand', 'bild': ziel.name,
                                    'flaeche': flaeche, 'sekunden': round(time.time() - t)}) + '\n')
            print('erzeugt', ziel.name)


BAND = 48  # Übergang: in den äußersten 48 px des Originals weich in die Erweiterung überblenden (sonst sichtbare Naht)


def maske():
    m = Image.new('L', (W0, H0), 255)
    px = m.load()
    for y in range(H0):
        dy = min(y, H0 - 1 - y)
        for x in list(range(BAND)) + list(range(W0 - BAND, W0)) if dy >= BAND else range(W0):
            d = min(dy, x, W0 - 1 - x)
            if d < BAND:
                px[x, y] = int(255 * (d + 1) / (BAND + 1))
    return m


def setzen():
    for grund, datei, neu in ZIELE:
        flaeche = Image.open(ROH / f'{grund}-roh3.png').convert('RGB')
        if flaeche.size != (W, H):
            flaeche = flaeche.resize((W, H), Image.LANCZOS)
        flaeche.paste(original(datei), (L, T), maske())
        flaeche.save(BILD / neu, 'WEBP', quality=84, method=6)
        print('gesetzt', neu)


if __name__ == '__main__':
    schritte = sys.argv[1:] or ['erzeugen', 'setzen']
    if 'erzeugen' in schritte:
        erzeugen(list(GRUND))
    if 'setzen' in schritte:
        setzen()
