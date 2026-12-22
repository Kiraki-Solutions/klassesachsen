"""klasseSachsen · Sätze mit Platzhalter ({wert}, {abstand}, {kurz}, {herr}, {haende} …) in jeder Fassung, die ein Spiel bilden kann.

Die Spiele füllen diese Sätze erst im Spiel (spiele/gemeinsam.js fuellen). Damit auch der Rückmeldekasten in der KI-Stimme kommt,
rechnet dieses Modul den Inhalt jedes Spiels so zusammen wie der Spielcode (mischen, inhalt, start je Spiel) und erzeugt jeden fertigen
Satz aus dem Wertebereich im Code: Schätzfrage ganze Meter von min+1 bis max (schaetzfrage.js setze, rueckmeldung, zahlenReihe,
begruenden, aufloesen), Gemeinsam entscheiden und Quellenrätsel je Antwort und 1 bis 29 Hände (dilemma.js), Puzzle je Herr (puzzle.js).
Ändert sich ein Wertebereich oder eine Zusammensetzung im Spielcode, muss sie hier mitgehen (Prüfung: Spielprobe mit Schlüsselabgleich).
Aufgerufen von texte.sammeln(); Sätze, die kein Vorlese-Knopf liest, stehen in texte.PLATZHALTER_STUMM.
"""
import json
import math
import re

from texte import APP, baum, normal, spuren

FASSUNGEN = ('standard', 'einfach')  # spiele/gemeinsam.js sprache()
HAENDE_MAX = 30  # spiele/dilemma.js: höchstens 30 Hände je Seite, die Minderheit hat also 1 bis 29
FEHLT = object()  # undefined in JavaScript


def mischen(basis, ueber=FEHLT):
    """Wie spiele/gemeinsam.js mischen(): Objekte Feld für Feld, Listen aus Objekten Eintrag für Eintrag, sonst gilt ueber."""
    if ueber is FEHLT:
        return basis
    if isinstance(basis, list) and isinstance(ueber, list) and basis and isinstance(basis[0], dict):
        return [mischen(b, ueber[i] if i < len(ueber) else FEHLT) for i, b in enumerate(basis)]
    if isinstance(basis, dict) and isinstance(ueber, dict):
        neu = dict(basis)
        for k, v in ueber.items():
            neu[k] = mischen(basis.get(k, FEHLT), v)
        return neu
    return ueber


def inhalt(basis, daten, fassung):
    """Wie spiele/gemeinsam.js inhalt(): Grundinhalt, bei einfacher Sprache dessen Feld einfach, dann die Daten der Station."""
    grund = {k: v for k, v in basis.items() if k != 'einfach'}
    d = mischen(grund, basis['einfach']) if fassung == 'einfach' and basis.get('einfach') else grund
    d = mischen(d, {k: v for k, v in daten.items() if k != 'einfach'})
    if fassung == 'einfach' and isinstance(daten.get('einfach'), dict):
        d = mischen(d, daten['einfach'])
    return dict(d, fassung=fassung)


def fuellen(text, werte):
    """Wie spiele/gemeinsam.js fuellen()."""
    return re.sub(r'\{(\w+)\}', lambda m: str(werte[m.group(1)]) if m.group(1) in werte else m.group(0), str(text))


def js_round(x):
    return math.floor(x + 0.5)


def stationsdaten(spiel):
    """data-daten aller Stationen mit diesem Minispiel, dazu jede Variante ohne Stationsdaten (spiele/probe.html)."""
    for pfad in sorted(APP.glob('station*.html')):
        b = baum(pfad.read_text(encoding='utf-8'))
        stapel = [b.wurzel]
        while stapel:
            k = stapel.pop()
            for c in k.kinder:
                if isinstance(c, str):
                    continue
                stapel.append(c)
                if c.attrs.get('data-minispiel') == spiel and c.attrs.get('data-daten', '')[:1] == '{':
                    yield pfad.name, json.loads(c.attrs['data-daten'])


def schaetz_runden(inh):
    """Jede Fassung der Schätzfrage wie spiele/schaetzfrage.js start(): Station × Sprache × Klassenstufe × Runde."""
    sf = inh['SCHAETZFRAGE']
    quellen = list(stationsdaten('schaetzfrage')) + [(f'Variante {k}', {'variante': k}) for k in sf]
    for wo, daten in quellen:
        basis = sf.get(daten.get('variante')) or sf['grubenschacht']
        for fassung in FASSUNGEN:
            roh = inhalt(basis, daten, fassung)
            stufen, zweite = roh.pop('stufen', None), roh.pop('zweite', None)
            for stufe in (list(stufen) if stufen else ['4-6']):
                d1 = mischen(roh, (stufen or {}).get(stufe) or FEHLT)
                runden = [d1]
                if zweite:
                    fragen = {k: v for k, v in zweite.items() if k != 'stufen'}
                    runden.append(mischen(mischen(d1, fragen), (zweite.get('stufen') or {}).get(stufe) or FEHLT))
                for d in runden:
                    if all(isinstance(d.get(k), (int, float)) for k in ('loesung', 'min', 'max')) and d['min'] <= d['loesung'] <= d['max'] \
                            and d['max'] > d['min']:
                        yield f'{wo} {fassung} {stufe}', d


def schaetz_texte(d):
    """Sätze der Schätzfrage mit Zahl (spiele/schaetzfrage.js rueckmeldung, fragen, begruenden, aufloesen, zahlenReihe).
    Werte: ganze Meter von min+1 bis max (setze() rundet; abgegeben wird erst, wenn der Eimer nicht mehr auf min steht)."""
    lo, hi = int(d['min']), int(d['max'])
    werte = range(lo + 1, hi + 1)
    spanne = d.get('spanne')
    ziel = (lambda v: max(spanne[0], min(spanne[1], v))) if spanne else (lambda v: js_round(d['loesung']))
    treffer = (lambda v: spanne[0] <= v <= spanne[1]) if spanne else (lambda v: v == js_round(d['loesung']))
    t = d['rueck']
    hoch = d.get('richtung') == 'hoch' or d.get('szene') == 'kamelie'
    for v in werte:
        yield fuellen(t['einigSatz'], {'wert': v})
        yield f"Eure Schätzung: {v} {d['einheit']}."  # aufloesen(): „eure“ auf schmalen Schirmen
        diff = ziel(v) - v
        abstand = abs(diff)
        if abstand == 0:
            titel = t['genau']
        else:
            vorlage = (t['tiefer'] if diff > 0 else t['flacher']).replace('{abstand} Meter', '{abstand}')
            yield fuellen(vorlage, {'abstand': f'{abstand} Meter'})
            anteil = abstand / (d['max'] - d['min'])
            titel = t['ganzKnapp'] if anteil <= 0.05 else t['nah'] if anteil <= 0.15 else t['richtung'] if anteil <= 0.3 else \
                t['weitTiefer'] if diff > 0 else t['weitFlacher']
        yield f"{titel} {t['steigt'] if hoch else t['faellt']}"  # Überschrift, solange der Eimer fällt
        if d.get('warum'):
            yield fuellen(d['warum']['frage'], {'wert': v})
            yield fuellen(d['warum']['satz'], {'wert': v})
        if d.get('merken'):
            yield f'{v} m'
            yield f'zusammen {v} m'
    if d.get('warum'):
        yield from d['warum']['wege']  # Knöpfe „verglichen“ … stehen im vorgelesenen Bereich
    if d.get('tipp'):
        yield ' '.join(d['tipp'])  # tippZeigen(): alle Tipps in einem Absatz
    if d.get('merken'):
        # Zeile unter der Zahlenreihe: die nächsten Zahlen (gleich nah: unter und über der Lösung), aufsteigend
        for abstand in range(0, hi - lo + 1):
            nah = sorted(v for v in werte if abs(v - ziel(v)) == abstand)
            gruppen = [[v] for v in nah] + ([nah] if len(nah) > 1 else [])
            for g in gruppen:
                wort = 'Getroffen' if any(treffer(v) for v in g) else 'Am nächsten'
                yield f"{wort}: {' und '.join(f'{v} m' for v in g)}"


def haende(n):
    return 'Eine Hand' if n == 1 else f'{n} Hände'


def dilemma_texte(inh, d):
    """Sätze von „Gemeinsam entscheiden“ und Quellenrätsel mit Antwort oder Händen (spiele/dilemma.js)."""
    a = inhalt(inh['ABSTIMMUNG'], {}, d['fassung'])
    wahl = d['wahl']
    for g in wahl:
        for n in range(1, HAENDE_MAX):
            yield fuellen(a['minderheit'], {'haende': haende(n), 'kurz': g['kurz']})
        yield fuellen(a['zuletzt'], {'kurz': g['kurz']})
        yield fuellen(d['gewaehlt'], {'kurz': g['kurz']})
        for erst in wahl:
            if erst is not g:
                yield fuellen(a['beideMale'], {'erst': erst['kurz'], 'kurz': g['kurz']})


def puzzle_texte(d):
    """Hinweis nach falschem Ablegen (spiele/puzzle.js): je Herr."""
    for satz in d.get('falsch') or []:
        for t in d['teile']:
            yield fuellen(satz, {'herr': t['name']})


def platzhalter_fuellen(s, inh):
    def neu(text, wo):
        text = normal(text)
        if text:
            s.texte.setdefault(text, set()).add(f'Weg 2 Platzhalter {wo}')
    for wo, d in schaetz_runden(inh):
        for text in schaetz_texte(d):
            neu(text, f'Schätzfrage {wo}')
        vorlagen = [d['rueck'][k] for k in ('einigSatz', 'tiefer', 'flacher')] + ([d['warum']['frage'], d['warum']['satz']] if d.get('warum') else [])
        for v in vorlagen:
            s.gefuellt[normal(v)] = s.gefuellt.get(normal(v), 0) + 1
    for spiel, basis_von in (('dilemma', lambda dt: inh['DILEMMA_WEITERE'].get(dt.get('variante')) or inh['DILEMMA']),
                             ('quellenraetsel', lambda dt: inh['DILEMMA_WEITERE'].get(dt.get('variante')) or inh['DILEMMA'])):
        quellen = list(stationsdaten(spiel)) + [('Variante dilemma', {})] + [(f'Variante {k}', {'variante': k}) for k in inh['DILEMMA_WEITERE']]
        for wo, daten in quellen:
            for fassung in FASSUNGEN:
                d = inhalt(basis_von(daten), daten, fassung)
                for text in dilemma_texte(inh, d):
                    neu(text, f'Entscheiden {wo} {fassung}')
                a = inhalt(inh['ABSTIMMUNG'], {}, fassung)
                for v in (a['minderheit'], a['zuletzt'], a['beideMale'], d['gewaehlt']):
                    s.gefuellt[normal(v)] = s.gefuellt.get(normal(v), 0) + 1
    for wo, daten in list(stationsdaten('puzzle')) + [('Variante puzzle', {})]:
        for fassung in FASSUNGEN:
            roh = inhalt(inh['PUZZLE'], daten, fassung)
            stufen = roh.pop('stufen', None) or {}
            for st in list(stufen.values()) or [{}]:
                d = mischen(mischen(roh, stufen[st['wie']]) if st.get('wie') else roh, st)
                for text in puzzle_texte(d):
                    neu(text, f'Puzzle {wo} {fassung}')
                # Hinweiszeilen mit den Texten der Klassenstufe (spuren() über die Rohdaten sieht Namen und Stufen-Spur nie zusammen)
                if d.get('hinweise') is not False:
                    for text in spuren(d['teile']):
                        neu(text, f'Puzzle {wo} {fassung} (Hinweis der Stufe)')
                for v in d.get('falsch') or []:
                    s.gefuellt[normal(v)] = s.gefuellt.get(normal(v), 0) + 1
