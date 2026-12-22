"""klasseSachsen · Klingt jede Vorlese-Aufnahme deutsch? (klang englisch)

Misst je MP3 in app/ton mit der lokalen Spracherkennung (faster-whisper „small“), welche Sprache sie hört, und prüft, ob eine Aufnahme
mehr enthält als ihren Text (mitgesprochener Umfeldtext: Ton läuft nach dem letzten Wort weiter, oder Wortzahl passt nicht).
Auffällig = Deutsch unter 50 % oder Englisch über Deutsch. Ganz kurze Wörter („Raum“, „Eimer“) bleiben unsicher: dort zählt, ob
sich der Wert gegenüber der alten Aufnahme verbessert hat.

Aufruf (App-Ordner): python -I _quelle/vorlesen/sprache_pruefen.py --device cpu --aus <ergebnis.jsonl> [--liste <Schlüssel-Datei>]
Schreibt je Aufnahme eine Zeile (Abbruch: neu starten, Fertiges bleibt), am Ende <ergebnis>.auffaellig.txt mit den Schlüsseln.
Neu sprechen: python -I _quelle/vorlesen/ton_alle.py --stimme Jessica --neu <ergebnis>.auffaellig.txt
"""
import argparse
import json
import os
import sys
from pathlib import Path

for unter in ('cublas', 'cudnn'):
    dll = Path(sys.prefix) / 'Lib' / 'site-packages' / 'nvidia' / unter / 'bin'
    if dll.is_dir():
        os.add_dll_directory(str(dll))
        os.environ['PATH'] = str(dll) + os.pathsep + os.environ['PATH']
import numpy as np  # noqa: E402
from faster_whisper import WhisperModel, decode_audio  # noqa: E402
from faster_whisper.audio import pad_or_trim  # noqa: E402

TON = Path(__file__).resolve().parents[2] / 'app' / 'ton'
STAPEL = 16
NACHKLANG = 1.3  # Sekunden Ton nach dem letzten Wort; mehr heißt: da spricht noch jemand


def auffaellig(z):
    return z['de'] < 0.5 or z['en'] > z['de'] or not z['wortzahl_passt'] or z['nachklang'] > NACHKLANG


def messen(modell, teil):
    merkmale, zeilen = [], []
    for k in teil:
        d = json.loads((TON / f'{k}.json').read_text(encoding='utf-8'))
        ton = decode_audio(str(TON / f'{k}.mp3'))
        merkmale.append(pad_or_trim(modell.feature_extractor(ton)))
        ende = d['worte'][-1][2] if d['worte'] else 0
        zeilen.append({'k': k, 'text': d['text'], 'nachklang': round(len(ton) / 16000 - ende, 2),
                       'wortzahl_passt': len(d['worte']) == len(d['text'].split(' '))})
    for z, sprachen in zip(zeilen, modell.model.detect_language(modell.encode(np.stack(merkmale)))):
        p = {name[2:-2]: wert for name, wert in sprachen}
        z.update(de=round(p['de'], 3), en=round(p['en'], 3), sprache=sprachen[0][0][2:-2])
    return zeilen


def main():
    a = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    a.add_argument('--device', choices=['cpu', 'cuda'], default='cpu')
    a.add_argument('--aus', required=True)
    a.add_argument('--liste', help='nur diese Schlüssel (je Zeile einer)')
    o = a.parse_args()
    aus = Path(o.aus)
    keys = [z.strip() for z in Path(o.liste).read_text().splitlines() if z.strip()] if o.liste else sorted(p.stem for p in TON.glob('*.mp3'))
    alle = [json.loads(z) for z in aus.read_text(encoding='utf-8').splitlines()] if aus.exists() else []
    offen = [k for k in keys if k not in {z['k'] for z in alle}]
    modell = WhisperModel('small', device=o.device, compute_type='int8_float16' if o.device == 'cuda' else 'int8', cpu_threads=4,
                          local_files_only=True)
    with aus.open('a', encoding='utf-8') as f:
        for i in range(0, len(offen), STAPEL):
            zeilen = messen(modell, offen[i:i + STAPEL])
            alle += zeilen
            f.write(''.join(json.dumps(z, ensure_ascii=False) + '\n' for z in zeilen))
            f.flush()
            print(f'{i + len(zeilen)}/{len(offen)}', flush=True)
    schlecht = [z for z in alle if auffaellig(z)]
    aus.with_suffix('.auffaellig.txt').write_text('\n'.join(z['k'] for z in schlecht), encoding='utf-8')
    print(f'{len(alle)} geprüft, {len(schlecht)} auffällig')


if __name__ == '__main__':
    main()
