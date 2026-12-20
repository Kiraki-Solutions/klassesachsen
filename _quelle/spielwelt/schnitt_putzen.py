"""klasseSachsen · Schnittfläche der Albrechtsburg in den Geschossbildern der Quest-Karte schließen (UX-096, 17.12.2026).

Der Blender-Schnitt (render.py, Material-Clip) zeigt auf der Schnittfläche lose Splitter: Innenwände, den angeschnittenen
Treppenturm als Fächer, einen durchstoßenden Stab. Dieses Skript deckt sie mit der Farbe der Schnittfläche ab. Grundlage ist
der Klassen-Pass des Renders (<renders-v2>/karte-tablet-<geschoss>[__thema2]__maske.png): blau = Schnittfläche, rot = Burg,
navy = Fenster. Abgedeckt wird nur innerhalb der Burg und nahe der Schnittfläche: eingeschlossene Löcher, schmale Einbuchtungen,
warme Innenflächen im Ring um die Fläche; Fassade (kühler Putz) und Umgebung bleiben unberührt.

Aufruf (Repo-Wurzel): python -I _quelle/spielwelt/schnitt_putzen.py <renders-v2>
Schreibt app/bild/3d/karte-<geschoss>[-t2].webp neu (gleiche Größe, Herkunftsvermerk wie bilder.py).
Kellerbilder: Der Schnitt liegt dort im Hang, die Klassenmaske trennt Splitter und Gelände nicht; die Stellen stehen in STELLEN
(Kasten in Bildpunkten, am Bild abgelesen) und werden je Art behandelt. Nur diese Stellen: --nur-stellen <renders-v2>.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from bilder import GEO_XMP, ZIEL  # noqa: E402

GESCHOSSE = ['3og', '2og', '1og', 'eg', '1keller', '2keller']
# (x0, y0, x1, y1, art): fuellen = alles außer Schnittfarbe neu malen (cv2.inpaint), gelaende = alles außer der großen Schnittfläche
# in der Farbe des Streifens rechts daneben, turm = warme und dunkle Innenflächen des Treppenturms in Schnittfarbe, flaeche = in Schnittfarbe
STELLEN = {
    '1keller': [(750, 880, 810, 940, 'fuellen'), (615, 850, 720, 925, 'fuellen'), (1185, 998, 1330, 1062, 'gelaende'),
                (1038, 1018, 1172, 1082, 'turm')],
    '2keller': [(950, 970, 1030, 1012, 'flaeche')],
}


def scheibe(r):
    yy, xx = np.ogrid[-r:r + 1, -r:r + 1]
    return xx * xx + yy * yy <= r * r


def putzen(a, m, r=70):
    def klasse(c):
        return (m[..., 0] == c[0]) & (m[..., 1] == c[1]) & (m[..., 2] == c[2])
    blau, rot, navy = klasse((0, 128, 255)), klasse((255, 0, 0)), klasse((0, 0, 128))
    burg = blau | rot | navy
    farbe = np.median(a[nd.binary_erosion(blau, iterations=6)], axis=0).astype(np.int16)
    putz = np.median(a[nd.binary_erosion(rot, iterations=4)], axis=0)
    fassade = np.abs(a - putz).sum(-1) < 45
    loch = nd.binary_fill_holes(blau | nd.binary_closing(blau, structure=scheibe(12)))
    eng = nd.binary_closing(blau, structure=scheibe(30)) & burg
    nah = nd.binary_dilation(blau, structure=scheibe(r))
    warm = (a[..., 0] - a[..., 2]) > 12
    weit = (nd.binary_closing(blau, structure=scheibe(r)) & rot & ~fassade) | (nah & rot & warm)
    wie = np.abs(a - farbe).sum(-1) <= 18
    neu = (loch | eng | weit | nd.binary_erosion(blau, iterations=2)) & ~wie
    rest = nd.binary_fill_holes(nd.binary_closing((wie | neu) & (nah | blau), structure=scheibe(15)))
    neu |= rest & (burg | nd.binary_fill_holes(blau)) & (nah | blau) & ~wie
    out = a.copy()
    out[neu] = farbe
    return out, int(neu.sum())


def stellen(a, g, farbe):
    import cv2
    out = a.copy()
    for x0, y0, x1, y1, art in STELLEN.get(g, []):
        ka = out[y0:y1, x0:x1]
        nicht = np.abs(ka - farbe).sum(-1) > 18
        if art == 'fuellen':
            maske = np.zeros(out.shape[:2], np.uint8)
            maske[y0:y1, x0:x1] = 255
            bgr = cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_RGB2BGR)
            out = cv2.cvtColor(cv2.inpaint(bgr, maske, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB).astype(np.int16)
            continue
        if art == 'gelaende':
            wie = np.abs(out - farbe).sum(-1) <= 30
            lab, n = nd.label(wie)
            r = 40   # Öffnen im Fenster mit Rand: schmale Keile des Stabs fallen weg, die Flächen am Kastenrand bleiben
            gross = np.isin(lab, 1 + np.where(nd.sum(wie, lab, range(1, n + 1)) > 3000)[0])[y0 - r:y1 + r, x0 - r:x1 + r]
            gross = (gross & nd.binary_opening(gross, structure=scheibe(12)))[r:-r, r:-r]
            ka[~gross] = np.median(out[y0:y1, x1 + 4:x1 + 48].reshape(-1, 3), axis=0).astype(np.int16)
        elif art == 'turm':
            hell = ka.mean(-1)
            ka[(((ka[..., 0] - ka[..., 2]) > 5) | ((hell < 145) & ((ka[..., 2] - ka[..., 0]) < 20))) & nicht] = farbe
        else:
            ka[nicht] = farbe
    return out


def schnittfarbe(a, m):
    blau = (m[..., 0] == 0) & (m[..., 1] == 128) & (m[..., 2] == 255)
    return np.median(a[nd.binary_erosion(blau, iterations=6)], axis=0).astype(np.int16)


def main():
    nur = sys.argv[1] == '--nur-stellen'
    renders = Path(sys.argv[-1])
    for g in GESCHOSSE:
        for zusatz, endung in (('', ''), ('__thema2', '-t2')):
            ziel = ZIEL / f'karte-{g}{endung}.webp'
            a = np.asarray(Image.open(ziel).convert('RGB')).astype(np.int16)
            m = np.asarray(Image.open(renders / f'karte-tablet-{g}{zusatz}__maske.png').convert('RGB')).astype(np.int16)
            if nur:
                if g not in STELLEN:
                    continue
                out, n = stellen(a, g, schnittfarbe(a, m)), len(STELLEN[g])
            else:
                out, n = putzen(a, m)
                out = stellen(out, g, schnittfarbe(a, m))
            Image.fromarray(out.astype(np.uint8)).save(ziel, 'WEBP', quality=84, method=6, xmp=GEO_XMP.encode('utf-8'))
            print(f'{ziel.name}: {n} px abgedeckt')


if __name__ == '__main__':
    main()
