"""klasseSachsen · Umriss der Sachsen-Karte (Startebene der Quest-Karte) als SVG-Pfade.

Aufruf (Repo-Wurzel): python -I _quelle/spielwelt/sachsen.py
Schreibt _quelle/spielwelt/sachsen-karte.json (Pfade in Kartenpunkten, viewBox 1000 x H).
Grenze nach Polen und Tschechien: Umriss Deutschlands aus VG250 (Kreisgrenzen als GeoJSON, Pfad in KS_VG250,
(c) BKG (2026) dl-de/by-2-0, vereinfacht). Grenze zu Bayern, Thüringen, Sachsen-Anhalt und Brandenburg sowie der Lauf
der Elbe: gezeichnet nach Ortslagen (Stützpunkte unten), keine Vermessung; die Karte ist eine gestaltete Spielkarte.
"""
import json
import math
from pathlib import Path

import os
QUELLE = Path(os.environ.get('KS_VG250', 'vg250-kreise.json'))  # VG250 Kreise, (c) BKG, dl-de/by-2-0
ZIEL = Path(__file__).resolve().parent / 'sachsen-karte.json'

LON0, LON1, LAT0, LAT1 = 11.78, 15.16, 50.10, 51.76
KX = math.cos(math.radians(51.0))
BREITE = 1000.0
SKALA = BREITE / ((LON1 - LON0) * KX)
HOEHE = round((LAT1 - LAT0) * SKALA, 1)

# Binnengrenze im Uhrzeigersinn: vom Dreiländereck Vogtland (Bayern/Tschechien) nach Norden und Osten bis zur Neiße
BINNEN = [
    (50.318, 12.098), (50.37, 12.02), (50.41, 11.94), (50.47, 11.91), (50.55, 11.96), (50.60, 12.07), (50.63, 12.16),
    (50.69, 12.24), (50.76, 12.29), (50.83, 12.33), (50.88, 12.40), (50.95, 12.47), (51.00, 12.50), (51.04, 12.39),
    (51.08, 12.29), (51.12, 12.20), (51.18, 12.16), (51.25, 12.17), (51.31, 12.15), (51.38, 12.17), (51.45, 12.21),
    (51.50, 12.19), (51.56, 12.25), (51.60, 12.39), (51.63, 12.55), (51.66, 12.70), (51.67, 12.86), (51.68, 13.00),
    (51.62, 13.10), (51.53, 13.17), (51.46, 13.20), (51.42, 13.27), (51.40, 13.40), (51.37, 13.52), (51.34, 13.62),
    (51.37, 13.76), (51.41, 13.89), (51.44, 14.01), (51.49, 14.11), (51.53, 14.26), (51.56, 14.41), (51.57, 14.56),
]
ELBE = [
    (50.885, 14.235), (50.905, 14.19), (50.918, 14.15), (50.925, 14.10), (50.918, 14.06), (50.94, 14.00),
    (50.963, 13.945), (50.985, 13.90), (51.006, 13.868), (51.03, 13.82), (51.052, 13.75), (51.068, 13.705),
    (51.10, 13.66), (51.125, 13.58), (51.16, 13.49), (51.19, 13.44), (51.235, 13.37), (51.30, 13.29),
    (51.35, 13.235), (51.40, 13.205), (51.455, 13.20),
]
ORTE = {
    'albrechtsburg': (51.1656, 13.4710), 'pillnitz': (51.0087, 13.8686), 'stolpen': (51.0490, 14.0830),
}
STAEDTE = {
    'Leipzig': (51.340, 12.375), 'Dresden': (51.066, 13.740), 'Chemnitz': (50.830, 12.920),
    'Görlitz': (51.152, 14.987), 'Plauen': (50.495, 12.138), 'Bautzen': (51.181, 14.424),
}


def punkt(lat: float, lon: float) -> tuple[float, float]:
    return (round((lon - LON0) * KX * SKALA, 1), round((LAT1 - lat) * SKALA, 1))


def kette_aussen() -> list[tuple[float, float]]:
    """Abschnitt des Deutschland-Umrisses von der Neiße (Nordost) bis zum Dreiländereck Vogtland (über Zittau)."""
    daten = json.loads(QUELLE.read_text(encoding='utf-8'))
    ring = max(daten['umriss'], key=len)  # Festland
    ring = [(lat, lon) for lon, lat in ring]

    def naechster(ziel):
        return min(range(len(ring)), key=lambda i: (ring[i][0] - ziel[0]) ** 2 + ((ring[i][1] - ziel[1]) * KX) ** 2)

    a, b, z = naechster((51.57, 14.72)), naechster((50.318, 12.098)), naechster((50.87, 14.82))
    n = len(ring)
    vor = [(a + k) % n for k in range((b - a) % n + 1)]
    rueck = [(a - k) % n for k in range((a - b) % n + 1)]
    weg = vor if z in vor else rueck
    return [ring[i] for i in weg]


def glatt(punkte: list[tuple[float, float]], zu: bool) -> str:
    """Catmull-Rom als kubische Bézier-Kurven: weicher, gezeichneter Strich."""
    p = punkte
    n = len(p)
    teile = [f'M{p[0][0]},{p[0][1]}']
    grenze = n if zu else n - 1
    for i in range(grenze):
        p0 = p[(i - 1) % n] if (zu or i > 0) else p[i]
        p1, p2 = p[i], p[(i + 1) % n]
        p3 = p[(i + 2) % n] if (zu or i + 2 < n) else p2
        c1 = (round(p1[0] + (p2[0] - p0[0]) / 6, 1), round(p1[1] + (p2[1] - p0[1]) / 6, 1))
        c2 = (round(p2[0] - (p3[0] - p1[0]) / 6, 1), round(p2[1] - (p3[1] - p1[1]) / 6, 1))
        teile.append(f'C{c1[0]},{c1[1]} {c2[0]},{c2[1]} {p2[0]},{p2[1]}')
    return ' '.join(teile) + (' Z' if zu else '')


def main() -> None:
    aussen = kette_aussen()
    # Kette läuft von der Neiße nach Süden und Westen bis ins Vogtland; Binnengrenze schließt im Uhrzeigersinn
    ring = aussen + BINNEN[1:]
    pts = [punkt(lat, lon) for lat, lon in ring]
    # doppelte Nachbarpunkte entfernen
    sauber = [pts[0]]
    for q in pts[1:]:
        if abs(q[0] - sauber[-1][0]) + abs(q[1] - sauber[-1][1]) > 1.5:
            sauber.append(q)
    ergebnis = {
        'quelle': 'Grenze nach Polen und Tschechien: (c) BKG (2026) dl-de/by-2-0, vereinfacht; übrige Grenze und Elbe gezeichnet',
        'breite': BREITE, 'hoehe': HOEHE,
        'land': glatt(sauber, True),
        'elbe': glatt([punkt(*q) for q in ELBE], False),
        'orte': {k: punkt(*v) for k, v in ORTE.items()},
        'staedte': {k: punkt(*v) for k, v in STAEDTE.items()},
        'punkte': len(sauber),
    }
    ZIEL.write_text(json.dumps(ergebnis, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{ZIEL.name}: {len(sauber)} Punkte, viewBox 1000 x {HOEHE}')


if __name__ == '__main__':
    main()
