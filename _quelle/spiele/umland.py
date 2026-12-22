"""klasseSachsen · Puzzle Schlosshof: Gelände rund um den Plan des Burgbergs, damit der Plan den ganzen Bildschirm füllt.

Gleiche Daten wie geodaten.py (DGM1 2-m-Raster, LoD2-Gebäude, Geodaten Sachsen, © GeoSN, dl-de/by-2-0), größerer Ausschnitt,
Höhenlinien leicht geglättet. Schreibt app/spiele/daten/umland.js in den Einheiten des Plans (PLAN in burgberg.js: x nach rechts,
y nach unten, Ursprung oben links am Plan, 1 Einheit = 1 m):
  UMLAND.schichten  Flächen ab 100, 105, … m (ersetzen im Puzzle die Schichten des Plans, damit keine Naht entsteht)
  UMLAND.elbe       Flächen unter 97,5 m
  UMLAND.haeuser    alle Gebäude, die nicht ganz im Plan liegen, als ein Pfad
  UMLAND.rand       Kennungen dieser Gebäude, soweit der Plan sie angeschnitten zeigt (dort nicht noch einmal zeichnen)

Aufruf: python -I _quelle/spiele/umland.py "<Arbeitsordner>"
"""
import importlib.util
import json
from pathlib import Path

from shapely.geometry import MultiPolygon, box
from shapely.ops import unary_union
from skimage.filters import gaussian

HIER = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('geodaten', HIER / 'geodaten.py')
geo = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(geo)
ZIEL = geo.ZIEL.with_name('umland.js')

PLANFENSTER = (geo.X0, geo.X1, geo.Y0, geo.Y1)
# Umgebung in Metern (lokal): reicht für 2560 × 1440 quer und für Handys hoch, auch hinter Kopf und Karte
WEIT = (-430.0, 700.0, -500.0, 330.0)


def zahl(wert):
    return f'{wert:g}'


def pfad(geom, glatt, klein):
    """SVG-Pfad mit relativen Schritten auf halbe Meter; Ringe unter `klein` m² fallen weg."""
    if geom.is_empty:
        return ''
    geom = geom.simplify(glatt, preserve_topology=True)
    teile = []
    for p in (list(geom.geoms) if isinstance(geom, MultiPolygon) else [geom]):
        for ring in [p.exterior, *p.interiors]:
            if box(*ring.bounds).area < klein:
                continue
            punkte = [(round((x - geo.X0) * 2) / 2, round((geo.Y1 - y) * 2) / 2) for x, y in ring.coords]
            if len(punkte) < 4:
                continue
            x, y = punkte[0]
            schritte = [f'M{zahl(x)} {zahl(y)}l']
            for a, b in punkte[1:-1]:
                if (a, b) != (x, y):
                    schritte.append(f'{zahl(a - x)} {zahl(b - y)} ')
                x, y = a, b
            teile.append(''.join(schritte).strip() + 'z')
    return ''.join(teile)


def haeuser():
    geo.X0, geo.X1, geo.Y0, geo.Y1 = WEIT
    alle = geo.gebaeude_grundrisse()
    geo.X0, geo.X1, geo.Y0, geo.Y1 = PLANFENSTER
    plan = box(geo.X0, geo.Y0, geo.X1, geo.Y1)
    draussen = [(oid, g) for oid, g in alle if not plan.contains(g) and g.area >= 45]
    rand = [oid for oid, g in draussen if g.intersects(plan)]
    return pfad(unary_union([g for _, g in draussen]), 1.0, 20), rand, len(draussen)


def main():
    j, z = geo.gelaende()
    z = gaussian(z.astype(float), sigma=1.2, preserve_range=True)
    geo.X0, geo.X1, geo.Y0, geo.Y1 = WEIT
    w, xs, ys = geo.ausschnitt(j, z)
    geo.X0, geo.X1, geo.Y0, geo.Y1 = PLANFENSTER
    schichten = [{'z': s, 'd': pfad(geo.zu_polygonen(w, xs, ys, s), 1.1, 400)} for s in range(100, 165, 5)]
    elbe = pfad(geo.zu_polygonen(-w, xs, ys, -97.5), 1.4, 2000)
    haus, rand, anzahl = haeuser()
    umland = {'schichten': schichten, 'elbe': elbe, 'haeuser': haus, 'rand': rand}
    text = ('// Erzeugt von _quelle/spiele/umland.py aus Geodaten Sachsen (DGM1, LoD2; © GeoSN, dl-de/by-2-0).\n'
            '// Gelände und Häuser rund um den Plan in burgberg.js. Nicht von Hand ändern.\n'
            f'export const UMLAND = {json.dumps(umland, ensure_ascii=False, separators=(",", ":"))};\n')
    ZIEL.write_text(text, encoding='utf-8')
    print('geschrieben', ZIEL, len(text) // 1024, 'KB,', anzahl, 'Häuser,', len(rand), 'am Rand des Plans')
    print({s['z']: len(s['d']) for s in schichten}, 'elbe', len(elbe), 'haus', len(haus))


if __name__ == '__main__':
    main()
