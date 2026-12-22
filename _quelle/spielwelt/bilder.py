"""klasseSachsen · Bilder der Spielwelt aus den Blender-Renders (Richtung D) als WebP nach app/bild/3d/.

Aufruf (Repo-Wurzel): python -I _quelle/spielwelt/bilder.py <renders-ordner> <ruprecht-png>
Quelle der Renders: Arbeitsordner (nicht im Repo) Prototyp/3d/renders (Geodaten Sachsen, (c) GeoSN, dl-de/by-2-0; QUELLEN.md dort).
Hasel (Erzählfigur, Datei ruprecht.webp) ist ein KI-Bild: Kennzeichnung maschinenlesbar im XMP (IPTC DigitalSourceType trainedAlgorithmicMedia).
Ansichten von Meissen: Form aus dem GeoSN-3D-Modell, mit einem KI-Bildmodell uebermalt. Herkunft im XMP daher
IPTC DigitalSourceType compositeWithTrainedAlgorithmicMedia (seit 16.12.2026; vorher digitalCreation).

Nur den Herkunftsvermerk in schon vorhandene Bilder schreiben (z. B. nach dem Uebermalen), ohne neu zu rechnen:
  python -I _quelle/spielwelt/bilder.py --herkunft [datei.webp ...]
Ohne Dateien: alle app/bild/3d/*.webp ausser ruprecht*.webp. Groesse bleibt; das Bild wird mit Qualitaet 86 neu kodiert.
"""
import sys
from pathlib import Path

from PIL import Image

ZIEL = Path(__file__).resolve().parents[2] / 'app' / 'bild' / '3d'
GESCHOSSE = ['ganz', '3og', '2og', '1og', 'eg', '1keller', '2keller']
GEO_XMP = (
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
    '<rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/">'
    '<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">3D-Modell: Geodaten Sachsen, (c) GeoSN, dl-de/by-2-0</rdf:li></rdf:Alt></dc:rights>'
    '<dc:description><rdf:Alt><rdf:li xml:lang="x-default">Ansicht aus dem 3D-Modell der Landesvermessung (GeoSN) gerechnet '
    'und mit einem KI-Bildmodell (fal.ai) gemalt; Lage und Form der Gebaeude aus den Messdaten</rdf:li></rdf:Alt></dc:description>'
    '<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType>'
    '</rdf:Description></rdf:RDF></x:xmpmeta>'
)
KI_XMP = (
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
    '<rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/">'
    '<dc:description><rdf:Alt><rdf:li xml:lang="x-default">Figur Hasel, KI-Bild (erzeugt mit fal.ai), freigestellt</rdf:li></rdf:Alt></dc:description>'
    '<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType>'
    '</rdf:Description></rdf:RDF></x:xmpmeta>'
)


def speichern(quelle: Path, ziel: str, breite: int | None = None, qualitaet: int = 86, xmp: str = GEO_XMP) -> None:
    bild = Image.open(quelle)
    bild = bild.convert('RGBA' if ziel.startswith('ruprecht') else 'RGB')
    if breite and bild.width > breite:
        bild = bild.resize((breite, round(bild.height * breite / bild.width)), Image.LANCZOS)
    pfad = ZIEL / ziel
    bild.save(pfad, 'WEBP', quality=qualitaet, method=6, xmp=xmp.encode('utf-8'))
    print(f'{ziel}: {bild.width}x{bild.height}, {pfad.stat().st_size // 1024} KB')


def vermerken(pfad: Path, qualitaet: int = 86) -> None:
    """Herkunftsvermerk GEO_XMP in ein vorhandenes WebP schreiben (Bild bleibt in Groesse und Inhalt gleich)."""
    bild = Image.open(pfad)
    bild.load()
    bild = bild.convert('RGB')
    bild.save(pfad, 'WEBP', quality=qualitaet, method=6, xmp=GEO_XMP.encode('utf-8'))
    print(f'{pfad.name}: Herkunft compositeWithTrainedAlgorithmicMedia')


def main() -> None:
    if len(sys.argv) > 1 and sys.argv[1] == '--herkunft':
        dateien = [Path(a) for a in sys.argv[2:]] or sorted(
            p for p in ZIEL.glob('*.webp') if not p.name.startswith('ruprecht'))
        for pfad in dateien:
            vermerken(pfad)
        return
    renders = Path(sys.argv[1])
    ruprecht = Path(sys.argv[2])
    ZIEL.mkdir(parents=True, exist_ok=True)
    for zusatz, endung in (('', ''), ('__thema2', '-t2')):
        speichern(renders / f'start-computer{zusatz}.png', f'start-quer{endung}.webp', 2560, 86)
        speichern(renders / f'start-handy{zusatz}.png', f'start-hoch{endung}.webp', 1290, 86)
        speichern(renders / f'schnitt-tablet{zusatz}.png', f'schnitt-quer{endung}.webp', 2360, 86)
        speichern(renders / f'schnitt-handy{zusatz}.png', f'schnitt-hoch{endung}.webp', 1290, 86)
        for g in GESCHOSSE:
            speichern(renders / f'karte-tablet-{g}{zusatz}.png', f'karte-{g}{endung}.webp', 2360, 84)
    speichern(ruprecht, 'ruprecht.webp', 900, 86, KI_XMP)


if __name__ == '__main__':
    main()
