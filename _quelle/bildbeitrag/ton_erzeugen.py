"""klasseSachsen · Vorlese-Ton für Sammlung und Einstellungen erzeugen (KI-Stimme, offline als Datei ausgeliefert, BK-6.2).

Liest die Vorlese-Liste app/bildbeitrag/ton/liste.json (schreibt _quelle/bildbeitrag/bauen.mjs), erzeugt je Eintrag
eine MP3 über fal.ai ElevenLabs Multilingual v2 mit Wortzeiten und legt daneben <name>.json mit {dauer, worte:[[wort, start, ende]]}.
Metadaten der MP3: Kommentar „KI-generierte Stimme (ElevenLabs Multilingual v2)“ (EU-KI-Verordnung Art. 50).
Aufruf aus der Repo-Wurzel: python -I _quelle/bildbeitrag/ton_erzeugen.py [name ...]
"""
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

HIER = Path(__file__).resolve().parent
TON = HIER.parent.parent / 'app' / 'bildbeitrag' / 'ton'
ROH = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'bildbeitrag-roh' / 'ton'  # Rohbilder und Kosten, nicht im Repo
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo
STIMME = 'Sarah'
MODELL = 'fal-ai/elevenlabs/tts/multilingual-v2'


def schluessel():
    k = os.environ.get('FAL_KEY', '').strip() or (FAL_KEY_DATEI.read_text(encoding='utf-8').strip() if FAL_KEY_DATEI.exists() else '')
    if not k:
        sys.exit('kein FAL_KEY')
    return k


def anfrage(nutzlast, key):
    req = urllib.request.Request('https://fal.run/' + MODELL, data=json.dumps(nutzlast).encode('utf-8'),
                                 headers={'Authorization': 'Key ' + key, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read().decode('utf-8'))


def worte_aus(antwort):
    """Wortzeiten aus der Zeichen-Ausrichtung von fal/ElevenLabs: [{characters, character_start_times_seconds, ..._end_...}]."""
    zeichen, start, ende = [], [], []
    for block in antwort.get('timestamps') or []:
        zeichen += block.get('characters') or []
        start += block.get('character_start_times_seconds') or []
        ende += block.get('character_end_times_seconds') or []
    worte, akt = [], None
    for z, s, e in zip(zeichen, start, ende):
        if z.isspace():
            if akt:
                worte.append(akt)
            akt = None
        elif akt is None:
            akt = [z, round(s, 3), round(e, 3)]
        else:
            akt[0] += z
            akt[2] = round(e, 3)
    if akt:
        worte.append(akt)
    return worte


def meta_schreiben(name, text, ziel, antwort):
    dauer = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ziel)],
                                 capture_output=True, text=True, check=True).stdout.strip())
    worte = worte_aus(antwort)
    if len(worte) != len(text.split()):
        print('WARNUNG Wortzahl', name, len(worte), len(text.split()), flush=True)
    (TON / f'{name}.json').write_text(json.dumps({'text': text, 'dauer': round(dauer, 2), 'stimme': f'KI-Stimme ({STIMME}, ElevenLabs Multilingual v2)',
                                                  'worte': worte}, ensure_ascii=False), encoding='utf-8')
    return dauer


def main():
    key = schluessel()
    liste = json.loads((TON / 'liste.json').read_text(encoding='utf-8'))
    wahl = set(a for a in sys.argv[1:] if not a.startswith('--'))
    ROH.mkdir(parents=True, exist_ok=True)
    if '--neu-lesen' in sys.argv:
        for name, text in liste.items():
            roh = ROH / f'{name}.antwort.json'
            if roh.exists() and (TON / f'{name}.mp3').exists() and (not wahl or name in wahl):
                meta_schreiben(name, text, TON / f'{name}.mp3', json.loads(roh.read_text(encoding='utf-8')))
        return
    for name, text in liste.items():
        if wahl and name not in wahl:
            continue
        ziel, meta = TON / f'{name}.mp3', TON / f'{name}.json'
        if ziel.exists() and meta.exists() and json.loads(meta.read_text(encoding='utf-8')).get('text') == text:
            continue
        t = time.time()
        antwort = anfrage({'text': text, 'voice': STIMME, 'language_code': 'de', 'timestamps': True, 'stability': 0.55,
                           'similarity_boost': 0.75, 'speed': 0.95}, key)
        (ROH / f'{name}.antwort.json').write_text(json.dumps(antwort, ensure_ascii=False, indent=1), encoding='utf-8')
        roh = ROH / f'{name}.roh.mp3'
        with urllib.request.urlopen(antwort['audio']['url'], timeout=120) as r:
            roh.write_bytes(r.read())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-threads', '2', '-i', str(roh), '-map_metadata', '-1', '-c:a', 'libmp3lame',
                        '-b:a', '64k', '-ac', '1', '-metadata', 'comment=KI-generierte Stimme (ElevenLabs Multilingual v2)',
                        '-metadata', 'artist=klasseSachsen Vorlesen (KI-Stimme)', str(ziel)], check=True)
        dauer = meta_schreiben(name, text, ziel, antwort)
        with (ROH / 'kosten.jsonl').open('a', encoding='utf-8') as f:
            f.write(json.dumps({'name': name, 'zeichen': len(text), 'modell': MODELL, 'sekunden': round(time.time() - t, 1)}) + '\n')
        print('ton', name, round(dauer, 1), 's', flush=True)


if __name__ == '__main__':
    main()
