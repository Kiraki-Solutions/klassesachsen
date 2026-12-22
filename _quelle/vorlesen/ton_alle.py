"""klasseSachsen · Vorlese-Ton für alle drei Vorlese-Wege erzeugen (KI-Stimme, vorab als Datei, offline nach dem ersten Abspielen).

Sammelt jeden vorlesbaren Text (texte.py), schlüsselt ihn wie stil/vorlese-ton.js (FNV-1a 32 Bit über die UTF-16-Zeichen von
„<Stimme>|<Text>“), erzeugt je Text über fal.ai ElevenLabs Multilingual v2 eine MP3 mit Wortzeiten und schreibt
  app/ton/<schluessel>.mp3   mono, 24 kHz, 48 kbit/s, Kommentar „KI-generierte Stimme (ElevenLabs Multilingual v2)“ (KI-VO Art. 50)
  app/ton/<schluessel>.json  {text, gesprochen, stimme, dauer, worte: [[wort, start, ende]]}
  app/ton/index.json         {stimme, modell, eintraege: {schluessel: dauer}}  (liest der Browser, steht im Offline-Kern)
  _quelle/vorlesen/texte.json  Schlüssel → Text und Fundstellen (nur zum Nachsehen, wird nicht ausgeliefert)
Danach läuft _quelle/robust.mjs, damit der Service Worker die neue Liste kennt. Vorhandene Dateien mit gleichem Text bleiben.

Aufruf (im App-Ordner prototypen/klassesachsen):
  python -I _quelle/vorlesen/ton_alle.py --stimme Chris --trocken   nur zählen: Texte, Zeichen, Kosten, Größe; ruft nichts auf
  python -I _quelle/vorlesen/ton_alle.py --stimme Chris --aufraeumen  alles erzeugen, alte Stimmen und alte Bildbeitrag-Töne löschen
  --neu <datei>  Schlüssel aus der Datei neu sprechen (Aussprache falsch); --nur <schluessel> (mehrfach)  nur diese Texte; --grenze N  höchstens N Aufrufe; --ohne-bau  robust.mjs nicht laufen lassen
Kostenprotokoll und Rohantworten: Ordner ROH_BASIS (nicht im Repository), je Stimme ein Unterordner.
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from pathlib import Path

sys.dont_write_bytecode = True  # kein __pycache__ im Quellordner
sys.path.insert(0, str(Path(__file__).resolve().parent))
import texte  # noqa: E402

D = texte.D
TON = D / 'app' / 'ton'
ALT_TON = D / 'app' / 'bildbeitrag' / 'ton'
ROH_BASIS = Path(os.environ.get('KS_ROH', str(HIER / '_roh'))) / 'vorlesen-roh'  # Rohbilder und Kosten, nicht im Repo
FAL_KEY_DATEI = Path(os.environ.get('FAL_KEY_DATEI') or (HIER / 'fal-key.txt'))  # nie ins Repo
MODELL = 'fal-ai/elevenlabs/tts/multilingual-v2'
USD_JE_1000_ZEICHEN = 0.10
ZEICHEN_JE_SEKUNDE = 14.3   # gemessen an den 31 Sarah-Aufnahmen (speed 0.95)
KBIT = 48
EINSTELLUNGEN = {'language_code': 'de', 'timestamps': True, 'stability': 0.45, 'similarity_boost': 0.75, 'style': 0.3, 'speed': 0.95}
# Schutz „klingt deutsch“ (klang englisch): Multilingual v2 rät die Sprache aus dem Text und
# übergeht language_code; kurze Texte und Wörter aus beiden Sprachen wurden englisch. Darum geht mit JEDEM Aufruf deutscher Umfeldtext
# davor und danach mit. Er wird nicht gesprochen und nicht berechnet (Kopfzeile x-fal-billable-units, gemessen 21.12.2026).
# Prüfen: _quelle/vorlesen/sprache_pruefen.py misst jede Aufnahme; neu sprechen: --neu <Liste>.
# aussprache.json: woerter = Wort → Schreibweise für die Stimme, gleiche Wortzahl (sonst passen die Wortzeiten nicht zu den Spannen;
# „m“ steht als Einheit hinter Zahlen); saetze = ganze Sprechfassung (Inhaltsprüfung von fal lehnt den Satz ab, oder er klingt
# nur so deutsch), gleiche Wortzahl; umfeld_vor / umfeld_nach = Umfeldtext; umfeld_je_text = anderer Umfeldtext davor für einzelne Texte.
_LISTE = json.loads((Path(__file__).resolve().parent / 'aussprache.json').read_text(encoding='utf-8'))
AUSSPRACHE, ERSATZ = _LISTE['woerter'], _LISTE['saetze']


def umfeld(text):
    return {'previous_text': _LISTE['umfeld_je_text'].get(text, _LISTE['umfeld_vor']), 'next_text': _LISTE['umfeld_nach']}


def schluessel(stimme, text):
    """FNV-1a 32 Bit über UTF-16-Codeeinheiten von „<Stimme>|<Text>“ (gleich in stil/vorlese-ton.js)."""
    h = 0x811C9DC5
    daten = (stimme + '|' + text).encode('utf-16-le')
    for i in range(0, len(daten), 2):
        h = ((h ^ (daten[i] | daten[i + 1] << 8)) * 0x01000193) & 0xFFFFFFFF
    return format(h, '08x')


def gesprochen(text):
    if text in ERSATZ:
        return ERSATZ[text]
    aus = []
    for w in text.split(' '):
        kern = w.strip('.,!?…:;„“‚‘"()–-')
        ersatz = AUSSPRACHE.get(kern)
        if ersatz and len(ersatz.split()) == 1:
            w = w.replace(kern, ersatz, 1)
        aus.append(w)
    return ' '.join(aus)


def fal_schluessel():
    k = os.environ.get('FAL_KEY', '').strip() or (FAL_KEY_DATEI.read_text(encoding='utf-8').strip() if FAL_KEY_DATEI.exists() else '')
    if not k:
        sys.exit('kein FAL_KEY (Umgebung oder Schlüsseldatei)')
    return k


def anfrage(nutzlast, key):
    for versuch in range(4):
        req = urllib.request.Request('https://fal.run/' + MODELL, data=json.dumps(nutzlast).encode('utf-8'),
                                     headers={'Authorization': 'Key ' + key, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as fehler:
            if fehler.code not in (429, 500, 502, 503, 504) or versuch == 3:
                raise RuntimeError(f'fal antwortet {fehler.code}: {fehler.read()[:300]!r}') from None
        except (urllib.error.URLError, TimeoutError) as fehler:
            if versuch == 3:
                raise RuntimeError(f'fal nicht erreichbar: {fehler}') from None
        time.sleep(3 * (versuch + 1))


def worte_aus(antwort):
    """Wortzeiten aus der Zeichen-Ausrichtung von fal/ElevenLabs (wie _quelle/bildbeitrag/ton_erzeugen.py)."""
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


def erzeugen(stimme, key, text, fal_key, roh):
    t0 = time.time()
    sprech = gesprochen(text)
    antwort = anfrage(dict(EINSTELLUNGEN, **umfeld(text), text=sprech, voice=stimme), fal_key)
    (roh / f'{key}.antwort.json').write_text(json.dumps(antwort, ensure_ascii=False), encoding='utf-8')
    roh_mp3 = roh / f'{key}.roh.mp3'
    with urllib.request.urlopen(antwort['audio']['url'], timeout=120) as r:
        roh_mp3.write_bytes(r.read())
    ziel = TON / f'{key}.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-threads', '1', '-i', str(roh_mp3), '-map_metadata', '-1', '-ac', '1',
                    '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', f'{KBIT}k', '-metadata', 'comment=KI-generierte Stimme (ElevenLabs Multilingual v2)',
                    '-metadata', 'artist=klasseSachsen Vorlesen (KI-Stimme)', str(ziel)], check=True)
    dauer = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ziel)],
                                 capture_output=True, text=True, check=True).stdout.strip())
    worte = worte_aus(antwort)
    (TON / f'{key}.json').write_text(json.dumps({'text': text, 'gesprochen': sprech, 'stimme': f'KI-Stimme ({stimme}, ElevenLabs Multilingual v2)',
                                                 'dauer': round(dauer, 2), 'worte': worte}, ensure_ascii=False), encoding='utf-8')
    return {'zeit': datetime.now().isoformat(timespec='seconds'), 'schluessel': key, 'stimme': stimme, 'modell': MODELL,
            'zeichen': len(sprech), 'usd': round(len(sprech) / 1000 * USD_JE_1000_ZEICHEN, 4), 'sekunden': round(time.time() - t0, 1),
            'wortzahl_passt': len(worte) == len(text.split(' '))}


def fertig(key, text):
    j = TON / f'{key}.json'
    if not (j.exists() and (TON / f'{key}.mp3').exists()):
        return False
    try:
        return json.loads(j.read_text(encoding='utf-8')).get('gesprochen') == gesprochen(text)
    except ValueError:
        return False


def index_schreiben(stimme, plan):
    """index.json mit allen fertigen Aufnahmen; „wpm“ = Sprechtempo der Stimme (Median, Wörter je Minute zwischen erstem und letztem
    Wort, Texte ab 4 Wörtern), damit sich eine Abspielrate nach Wörtern je Minute rechnen ließe (stil/vorlese-ton.js rate()).
    „fassung“ = Stand aller Aufnahmen; robust.mjs trägt sie in sw.js ein, damit neu gesprochene Töne den alten Speicher ersetzen."""
    eintraege, tempi, stand = {}, [], hashlib.sha256()
    for key in sorted(plan):
        if fertig(key, plan[key]['text']):
            roh = (TON / f'{key}.json').read_bytes()
            stand.update(key.encode() + roh)  # Wortzeiten ändern sich mit jeder neuen Aufnahme
            d = json.loads(roh)
            eintraege[key] = d['dauer']
            w = d.get('worte') or []
            if len(w) >= 4 and w[-1][2] > w[0][1]:
                tempi.append(len(w) / (w[-1][2] - w[0][1]) * 60)
    tempi.sort()
    wpm = round(tempi[len(tempi) // 2]) if tempi else None
    (TON / 'index.json').write_text(json.dumps({'stimme': stimme, 'modell': MODELL, 'erzeugt': datetime.now().isoformat(timespec='seconds'),
                                                'wpm': wpm, 'fassung': stand.hexdigest()[:10], 'eintraege': eintraege}, ensure_ascii=False, separators=(',', ':')) + '\n',
                                    encoding='utf-8')
    return eintraege


def aufraeumen(eintraege):
    weg = [p for p in TON.glob('*.*') if p.name != 'index.json' and p.stem not in eintraege]
    weg += [p for p in ALT_TON.glob('*') if p.suffix in ('.mp3', '.json') and p.name != 'liste.json']
    for p in weg:
        p.unlink()
    return len(weg)


def main():
    a = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    a.add_argument('--stimme', required=True, help='ElevenLabs-Stimme, z. B. Chris, Jessica, Will, Liam')
    a.add_argument('--trocken', action='store_true', help='nur zählen, nichts aufrufen, nichts schreiben')
    a.add_argument('--nur', action='append', default=[], help='nur diesen Schlüssel (mehrfach)')
    a.add_argument('--neu', help='Datei mit Schlüsseln (je Zeile einer): diese Texte neu sprechen, auch wenn es sie schon gibt')
    a.add_argument('--grenze', type=int, default=0, help='höchstens so viele Aufrufe')
    a.add_argument('--parallel', type=int, default=6)
    a.add_argument('--aufraeumen', action='store_true', help='Dateien anderer Stimmen/Texte und alte Bildbeitrag-Töne löschen')
    a.add_argument('--ohne-bau', action='store_true', help='_quelle/robust.mjs danach nicht laufen lassen')
    a.add_argument('--plan', help='Schlüssel → Text als JSON in diese Datei schreiben (auch mit --trocken)')
    o = a.parse_args()
    stimme = o.stimme.strip()
    s = texte.sammeln()
    plan = {}
    for text, quellen in s.texte.items():
        plan[schluessel(stimme, text)] = {'text': text, 'quellen': sorted(quellen)}
    if len(plan) != len(s.texte):
        sys.exit('Schlüssel doppelt vergeben, bitte Hash prüfen')
    if o.plan:
        Path(o.plan).write_text(json.dumps({'stimme': stimme, 'eintraege': {k: v['text'] for k, v in plan.items()}}, ensure_ascii=False),
                                encoding='utf-8')
    neu = {z.strip() for z in Path(o.neu).read_text(encoding='utf-8').splitlines() if z.strip()} if o.neu else set()
    offen = [k for k in plan if (k in neu if o.neu else not fertig(k, plan[k]['text'])) and (not o.nur or k in o.nur)]
    if o.grenze:
        offen = offen[:o.grenze]
    zeichen_alle = sum(len(gesprochen(v['text'])) for v in plan.values())
    zeichen = sum(len(gesprochen(plan[k]['text'])) for k in offen)
    # Sprechtempo für die Größenschätzung: aus schon erzeugten Aufnahmen dieser Stimme, sonst der Sarah-Wert
    da = [json.loads((TON / f'{k}.json').read_text(encoding='utf-8')) for k in plan if fertig(k, plan[k]['text'])]
    zps = sum(len(d['text']) for d in da) / sum(d['dauer'] for d in da) if len(da) >= 3 else ZEICHEN_JE_SEKUNDE
    mb = zeichen_alle / zps * KBIT * 1000 / 8 / 1e6
    print(f'Stimme {stimme}: {len(plan)} Texte, {zeichen_alle} Zeichen gesamt (Weg 1/2/3 siehe texte.py); offen {len(offen)} Texte, '
          f'{zeichen} Zeichen = {zeichen / 1000 * USD_JE_1000_ZEICHEN:.2f} USD; Ton gesamt etwa {zeichen_alle / zps / 60:.0f} min, '
          f'{mb:.1f} MB bei {KBIT} kbit/s; Sätze mit Platzhalter: {len(s.gefuellt)} in allen Fassungen dabei, '
          f'{len(texte.PLATZHALTER_STUMM)} nie vorgelesen, {len(s.offen())} liest die Gerätestimme', flush=True)
    if o.trocken:
        return
    TON.mkdir(parents=True, exist_ok=True)
    roh = ROH_BASIS / stimme.lower()
    roh.mkdir(parents=True, exist_ok=True)
    fal_key = fal_schluessel() if offen else ''
    fehler = []
    with ThreadPoolExecutor(max_workers=max(1, min(6, o.parallel))) as pool, (roh / 'kosten.jsonl').open('a', encoding='utf-8') as log:
        auftraege = {pool.submit(erzeugen, stimme, k, plan[k]['text'], fal_key, roh): k for k in offen}
        for n, f in enumerate(as_completed(auftraege), 1):
            k = auftraege[f]
            try:
                eintrag = f.result()
                log.write(json.dumps(eintrag, ensure_ascii=False) + '\n')
                log.flush()
                if not eintrag['wortzahl_passt']:
                    print('WARNUNG Wortzahl', k, plan[k]['text'][:60], flush=True)
            except Exception as e:  # ein Fehler hält die anderen nicht auf; der Text liest dann die Gerätestimme
                fehler.append((k, str(e)))
                print('FEHLER', k, plan[k]['text'][:60], e, flush=True)
            if n % 25 == 0 or n == len(offen):
                print(f'{n}/{len(offen)} fertig', flush=True)
    eintraege = index_schreiben(stimme, plan)
    (Path(__file__).resolve().parent / 'texte.json').write_text(json.dumps({'stimme': stimme, 'eintraege': plan, 'platzhalter':
                                                                           {t: sorted(q) for t, q in s.platzhalter.items()}},
                                                                          ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'index.json: {len(eintraege)} von {len(plan)} Texten mit Ton; Fehler: {len(fehler)}', flush=True)
    if o.aufraeumen and not fehler and not o.nur and not o.grenze:
        print(f'aufgeräumt: {aufraeumen(eintraege)} Dateien', flush=True)
    elif o.aufraeumen:
        print('nicht aufgeräumt: Lauf unvollständig (--nur, --grenze oder Fehler)', flush=True)
    if not o.ohne_bau:
        subprocess.run(['node', str(D / '_quelle' / 'robust.mjs')], check=True)
    if fehler:
        sys.exit(1)


if __name__ == '__main__':
    main()
