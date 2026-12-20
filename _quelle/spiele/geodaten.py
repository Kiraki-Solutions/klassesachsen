"""klasseSachsen · Minispiele: Plan des Burgbergs und Geländeschnitt aus Geodaten Sachsen.

Liest die aufbereiteten Daten der Richtung D (DGM1 2-m-Raster, LoD2-Gebäude als OBJ, Ursprung 393100/5669400, EPSG:25833)
aus dem Arbeitsordner (nicht im Repo) und schreibt app/spiele/daten/burgberg.js:
  PLAN    Höhenlinien, Elbe, Gebäudegrundrisse, drei Bereiche des Felsens (Markgraf, Bischof, Burggraf), Lage der Wahrzeichen
  PROFIL  Geländehöhen auf einer Linie quer durch die Albrechtsburg zur Elbe (für den Schnitt der Schätzfrage)

Aufruf (aus dem Repo, nur Python-Standard plus numpy, scikit-image, shapely; keine neuen Pakete):
  python -I _quelle/spiele/geodaten.py "<Arbeitsordner>"

Bereiche: Felsfläche (Höhe >= 136 m) an zwei Linien in drei Teile geteilt. Vereinfacht, kein
Grabungsplan. Belegt sind nur: Markgraf im nordöstlichen Drittel (heute Albrechtsburg), Bischof bei Dom und Bischofsschloss,
Burggraf auf dem Grundstück des heutigen Burgkellers (SIB 2010 Z. 219). Lage Burgkeller: OpenStreetMap (Abruf 16.12.2026,
51.1658233 N / 13.4700172 E, umgerechnet nach EPSG:25833).
Haus Burgkeller: LoD2 DESNATPU1000EynR, Domplatz 11, der Punkt liegt darin (20.12.2026 berichtigt; vorher DESNATPU1000BHyK,
das ist laut LoD2 gml:name und OpenStreetMap das Kerstinghaus, Domplatz 10).
"""
import json
import sys
from pathlib import Path

import numpy as np
from shapely.geometry import MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union
from skimage import measure

V = Path(sys.argv[1])
AUF = V / 'Prototyp' / '3d' / 'daten' / 'aufbereitet'
ZIEL = Path(__file__).resolve().parents[2] / 'app' / 'spiele' / 'daten' / 'burgberg.js'

# Planausschnitt in Metern (lokal, x nach Osten, y nach Norden)
X0, X1, Y0, Y1 = -150.0, 240.0, -105.0, 165.0
MARKEN = {  # Beschriftungen (Mitte der LoD2-Grundrisse bzw. OSM-Punkt)
    'albrechtsburg': None, 'dom': None, 'bischofsschloss': None, 'burgkeller': (-72.4, -22.0),
}
WICHTIG = {'DESNATPU1000HYX6': 'albrechtsburg', 'DESNATPU1000JagU': 'dom', 'DESNATPU1000BIXK': 'bischofsschloss',
           'DESNATPU1000CEUR': 'bischofsschloss', 'DESNATPU1000EynR': 'burgkeller'}


def gelaende():
    j = json.loads((AUF / 'gelaende.json').read_text(encoding='utf-8'))
    z = np.fromfile(AUF / 'gelaende.f32', dtype='<f4').reshape(j['hoehe'], j['breite'])
    return j, z


def ausschnitt(j, z):
    c0 = int((X0 - j['x_links']) / j['schritt_m']); c1 = int((X1 - j['x_links']) / j['schritt_m']) + 1
    r0 = int((j['y_oben'] - Y1) / j['schritt_m']); r1 = int((j['y_oben'] - Y0) / j['schritt_m']) + 1
    w = z[r0:r1, c0:c1].astype(float)
    xs = j['x_links'] + np.arange(c0, c1) * j['schritt_m']
    ys = j['y_oben'] - np.arange(r0, r1) * j['schritt_m']
    return w, xs, ys


def zu_polygonen(w, xs, ys, stufe):
    """Flächen mit Höhe >= stufe als shapely-Polygone (Ränder geschlossen)."""
    pad = np.pad(w, 1, constant_values=-1e9)
    flaeche = Polygon()
    for c in measure.find_contours(pad, stufe):
        if len(c) < 8:
            continue
        r = c[:, 0] - 1; k = c[:, 1] - 1
        x = np.interp(k, np.arange(len(xs)), xs); y = np.interp(r, np.arange(len(ys)), ys)
        p = Polygon(np.c_[x, y]).buffer(0)
        if p.area > 30:
            # verschachtelte Ringe wechseln zwischen innen und außen: symmetrische Differenz ergibt die Löcher richtig
            flaeche = flaeche.symmetric_difference(p)
    return flaeche


def svg_xy(x, y):
    return (round(x - X0, 1), round(Y1 - y, 1))


def pfad(geom, glatt=0.8):
    if geom.is_empty:
        return ''
    geom = geom.simplify(glatt, preserve_topology=True)
    polys = list(geom.geoms) if isinstance(geom, MultiPolygon) else [geom]
    teile = []
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            pts = [svg_xy(x, y) for x, y in ring.coords]
            if len(pts) < 4:
                continue
            teile.append('M' + ' '.join(f'{a:g},{b:g}' for a, b in pts[:-1]) + 'Z')
    return ''.join(teile)


def gebaeude_grundrisse():
    """Grundrisse aller Gebäude im Ausschnitt aus den LoD2-Flächen (Dach- und Bodenflächen projiziert)."""
    rahmen = box(X0, Y0, X1, Y1)
    objekte = {}
    akt = None; v = []
    for zeile in (AUF / 'gebaeude.obj').read_text(encoding='utf-8').splitlines():
        if zeile.startswith('o '):
            akt = zeile[2:].strip(); objekte.setdefault(akt, [])
        elif zeile.startswith('v '):
            v.append(tuple(float(t) for t in zeile.split()[1:4]))
        elif zeile.startswith('f ') and akt:
            idx = [int(t.split('/')[0]) - 1 for t in zeile.split()[1:]]
            pts = [v[i] for i in idx]
            zs = [p[2] for p in pts]
            if max(zs) - min(zs) > 0.25 and len({(round(p[0], 2), round(p[1], 2)) for p in pts}) < 3:
                continue  # senkrechte Wand
            poly = Polygon([(p[0], p[1]) for p in pts])
            if poly.is_valid and poly.area > 0.5:
                objekte[akt].append(poly)
    aus = []
    for oid, flaechen in objekte.items():
        if not flaechen:
            continue
        g = unary_union(flaechen)
        if not g.intersects(rahmen):
            continue
        g = g.intersection(rahmen).buffer(0.4).buffer(-0.4)
        if g.area < 25:
            continue
        aus.append((oid, g))
    return aus


def main():
    j, z = gelaende()
    w, xs, ys = ausschnitt(j, z)

    # Höhenlinien (Flächen ab Stufe) als Schichten wie ein Papiermodell
    stufen = list(range(100, 150, 5))
    schichten = []
    for s in stufen:
        g = zu_polygonen(w, xs, ys, s)
        schichten.append({'z': s, 'd': pfad(g, 0.9)})

    # Elbe: Flächen unter 97,5 m
    elbe = zu_polygonen(-w, xs, ys, -97.5)
    elbe_d = pfad(elbe, 1.2)

    # Felsfläche: zusammenhängende Fläche >= 136 m, die den Schlosshof enthält
    fels_alle = zu_polygonen(w, xs, ys, 136)
    teile = list(fels_alle.geoms) if isinstance(fels_alle, MultiPolygon) else [fels_alle]
    fels = max((t for t in teile if t.contains(Point(20, 40))), key=lambda t: t.area)
    # Gebäude
    grund = gebaeude_grundrisse()
    bauten = [g for oid, g in grund if WICHTIG.get(oid) in ('albrechtsburg', 'dom', 'bischofsschloss')]
    fels = unary_union([fels, *bauten]).buffer(4).buffer(-4)
    if isinstance(fels, MultiPolygon):
        fels = max(fels.geoms, key=lambda t: t.area)
    fels = Polygon(fels.exterior)
    gebaeude = []
    marken = dict(MARKEN)
    sammel = {}
    for oid, g in grund:
        rolle = WICHTIG.get(oid)
        gebaeude.append({'id': oid, 'rolle': rolle or '', 'd': pfad(g, 0.5)})
        if rolle and rolle != 'burgkeller':
            sammel.setdefault(rolle, []).append(g)
    for rolle, gs in sammel.items():
        g = unary_union(gs)
        if rolle == 'albrechtsburg':  # nur Teil östlich x = -8,5 (Kornhaus abgetrennt, QUELLEN.md)
            g = g.intersection(box(-8.5, -200, 400, 400))
        c = g.representative_point()
        marken[rolle] = (round(c.x, 1), round(c.y, 1))

    # Drei Bereiche: Felsen an zwei Linien geteilt (vereinfacht). Linie A trennt den Nordteil (Markgraf, heutige Albrechtsburg)
    # entlang der Nordseite des Doms; Linie B trennt östlich (Bischof, Dom und Bischofsschloss) vom Südwesten (Burggraf, Burgkeller).
    # Linie A (Polylinie West -> Nordseite Dom -> Ostkante), Linie B (Westende Dom nach Süden); lokale Meter
    nord = Polygon([(-400, 2), (-82, 2), (-20, 47), (400, 47), (400, 400), (-400, 400)])
    ost = Polygon([(-20, 47), (-12, -200), (400, -200), (400, 47)])
    teile_z = {}
    teile_z['markgraf'] = fels.intersection(nord)
    rest = fels.difference(nord)
    teile_z['bischof'] = rest.intersection(ost)
    teile_z['burggraf'] = rest.difference(ost)
    zonen = {}
    flaeche_fels = fels.area
    for name, teil in teile_z.items():
        if isinstance(teil, MultiPolygon):
            teil = max(teil.geoms, key=lambda t: t.area)
        m = teil.representative_point() if name != 'markgraf' else teil.centroid
        zonen[name] = {'d': pfad(teil, 0.8), 'mitte': svg_xy(m.x, m.y), 'anteil': round(teil.area / flaeche_fels, 3)}

    # Geländeprofil West-Ost auf y = 60 (Albrechtsburg, Elbseite)
    zeile = int(round((j['y_oben'] - 60.0) / j['schritt_m']))
    px = np.arange(-120.0, 262.0, 2.0)
    prof = [round(float(z[zeile, int(round((x - j['x_links']) / j['schritt_m']))]), 2) for x in px]

    plan = {
        'breite': X1 - X0, 'hoehe': Y1 - Y0,
        'schichten': schichten, 'elbe': elbe_d, 'fels': pfad(fels, 0.8),
        'gebaeude': gebaeude, 'zonen': zonen,
        'marken': {k: svg_xy(*v) for k, v in marken.items() if v},
    }
    profil = {'x0': -120.0, 'schritt': 2.0, 'z': prof, 'y': 60.0}
    text = ('// Erzeugt von _quelle/spiele/geodaten.py aus Geodaten Sachsen (DGM1, LoD2; © GeoSN, dl-de/by-2-0).\n'
            '// Lage Burgkeller: © OpenStreetMap-Mitwirkende (ODbL). Nicht von Hand ändern.\n'
            f'export const PLAN = {json.dumps(plan, ensure_ascii=False, separators=(",", ":"))};\n'
            f'export const PROFIL = {json.dumps(profil, separators=(",", ":"))};\n')
    ZIEL.parent.mkdir(parents=True, exist_ok=True)
    ZIEL.write_text(text, encoding='utf-8')
    print('geschrieben', ZIEL, len(text), 'Zeichen')
    for k, v in zonen.items():
        print(k, 'Anteil', v['anteil'], 'Mitte', v['mitte'])
    print('Marken', plan['marken'])
    print('Gebäude', len(gebaeude))


if __name__ == '__main__':
    main()
