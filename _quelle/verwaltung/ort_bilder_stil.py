"""klasseSachsen · Ortsbilder in der Malweise der App. Die Ortsbilder sind Ausschnitte der vorhandenen Szenenbilder der App (flach,
Konturen, Malweise v7): Albrechtsburg = Startbild,
Stolpen = Burghof aus der Brunnenszene (über dem Wasser abgeschnitten), Pillnitz = Schlosspark mit Kamelienhaus.
Dazu der Suchbild-Ausschnitt Stolpen. Aufruf: python -I _quelle/verwaltung/ort_bilder_stil.py
"""
from pathlib import Path
from PIL import Image

APP = Path(__file__).resolve().parent.parent.parent / 'app'
ORTE = {
    'albrechtsburg': ('bild/3d/start-quer-v7.webp', (0, 0, 2560, 1600)),
    'stolpen': ('bild/szene/burgbrunnen.webp', (1280, 450, 3840, 2050)),
    'pillnitz': ('bild/szene/kamelienhaus.webp', (768, 900, 3328, 2500)),
}
WEITERE = {
    # Suchbild Coselturm: Burghof mit Türmen, Brunnen und dem Basalt darunter, unten vor dem Wasser des Brunnens abgeschnitten
    'bild/szene/suchbild-stolpen.webp': ('bild/szene/burgbrunnen.webp', (640, 450, 4480, 2450), (1920, 1000)),
}


def main():
    for ort, (quelle, box) in ORTE.items():
        im = Image.open(APP / quelle).convert('RGB').crop(box)
        for name, groesse in ((f'ort-{ort}.webp', (1600, 1000)), (f'ort-{ort}-klein.webp', (640, 400))):
            im.resize(groesse, Image.LANCZOS).save(APP / 'bild' / 'verwaltung' / name, 'WEBP', quality=82, method=6)
    for ziel, (quelle, box, groesse) in WEITERE.items():
        Image.open(APP / quelle).convert('RGB').crop(box).resize(groesse, Image.LANCZOS).save(APP / ziel, 'WEBP', quality=82, method=6)
    print('Ortsbilder in App-Malweise geschrieben')


if __name__ == '__main__':
    main()
