# klasseSachsen · Kleine Vorschaubilder für den Ladezustand.
# Aufruf aus prototypen/klassesachsen: python -I _quelle/spielwelt/vorschau.py
# Schreibt
#   _quelle/spielwelt/vorschau.json: je Station die erste Ansicht (aus den Aufnahmen bild/rundgang/<id>-c|-h|-t.webp) und je Ort das
#     Ortsbild der Ortsprüfung, als winzige WebP-Daten-Adresse; _quelle/spielwelt/vorschau.mjs baut daraus die Ladeschicht der Stationen.
#   app/stil/erscheinungsbild.css zwischen LQIP-ANFANG und LQIP-ENDE: Hintergrund-Token --lqip-* der großen Szenenbilder (Start, Burg,
#     Sachsen-Karte) für beide Themen; die Bilder liegen als zweite Ebene unter dem großen Bild, gleiche Lage und Größe, kein Springen.
# Nach neuen Aufnahmen (_quelle/rundgang/aufnahmen.mjs) oder neuen Szenenbildern erneut laufen lassen, dann _quelle/bauen.mjs.
import base64
import io
import json
import re
from pathlib import Path

from PIL import Image

WURZEL = Path(__file__).resolve().parents[2]
APP = WURZEL / 'app'
STATIONEN = ['wasserpalais', 'kamelie', 'grubenschacht', 'burgbrunnen', 'coselturm', 'bischofsburg', 'spielplatz', 'schlosshof',
             'wappensaal', 'wendelstein', 'porzellan']
ORTE = ['albrechtsburg', 'pillnitz', 'stolpen']
# Token -> Bild; Thema 2 (Winter) überschreibt dieselben Token
TOKEN = {
    'start-quer': 'bild/3d/start-quer-v7.webp', 'start-hoch': 'bild/3d/start-hoch-v7.webp', 'karte-ganz': 'bild/3d/karte-ganz-h1.webp',
    'sachsen': 'bild/karte/sachsen-gemalt-2048.webp',
}
TOKEN_T2 = {'start-quer': 'bild/3d/start-quer-t2.webp', 'start-hoch': 'bild/3d/start-hoch-t2.webp', 'karte-ganz': 'bild/3d/karte-ganz-t2-h1.webp'}


def klein(pfad, breite):
    """Winzige Fassung (breite Bildpunkte) als data:-Adresse; der Browser vergrößert sie weich, die Schicht legt noch Unschärfe darüber."""
    bild = Image.open(pfad).convert('RGB')
    hoehe = max(1, round(bild.height * breite / bild.width))
    bild = bild.resize((breite, hoehe), Image.LANCZOS)
    puffer = io.BytesIO()
    bild.save(puffer, 'WEBP', quality=45, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(puffer.getvalue()).decode('ascii')


def main():
    daten = {'stationen': {}, 'orte': {}}
    for sid in STATIONEN:
        eintrag = {}
        for art, endung, breite in (('quer', 'c', 40), ('hoch', 'h', 20), ('tablet', 't', 28)):
            p = APP / 'bild' / 'rundgang' / f'{sid}-{endung}.webp'
            if p.exists():
                eintrag[art] = klein(p, breite)
        daten['stationen'][sid] = eintrag
    for ort in ORTE:
        daten['orte'][ort] = klein(APP / 'bild' / 'verwaltung' / f'ort-{ort}-klein.webp', 32)
    (Path(__file__).parent / 'vorschau.json').write_text(json.dumps(daten, indent=1) + '\n', encoding='utf-8', newline='\n')

    zeilen = [f'  --lqip-{k}: url("{klein(APP / v, 40)}");' for k, v in TOKEN.items()]
    zeilen_t2 = [f'  --lqip-{k}: url("{klein(APP / v, 40)}");' for k, v in TOKEN_T2.items() if (APP / v).exists()]
    block = ('/* LQIP-ANFANG: winzige Fassungen der großen Szenenbilder, liegen unter dem großen Bild, bis es geladen ist;\n'
             '   erzeugt von _quelle/spielwelt/vorschau.py, nicht von Hand ändern */\n'
             ':root {\n' + '\n'.join(zeilen) + '\n}\n'
             '[data-thema="thema2"] {\n' + '\n'.join(zeilen_t2) + '\n}\n'
             '/* LQIP-ENDE */\n')
    css = APP / 'stil' / 'erscheinungsbild.css'
    text = css.read_text(encoding='utf-8')
    muster = re.compile(r'/\* LQIP-ANFANG.*?/\* LQIP-ENDE \*/\n', re.S)
    text = muster.sub(lambda _: block, text) if muster.search(text) else text.rstrip('\n') + '\n\n' + block
    css.write_text(text, encoding='utf-8', newline='\n')
    groesse = len(json.dumps(daten))
    print(f'vorschau.json {groesse // 1024} KB, {len(daten["stationen"])} Stationen, {len(zeilen) + len(zeilen_t2)} Token')


if __name__ == '__main__':
    main()
