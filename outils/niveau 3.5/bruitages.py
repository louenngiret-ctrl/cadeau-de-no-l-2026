# Rassemble les bruitages et les voix du niveau 3.5 en un seul fichier « bruitages.js » (data URI).
# Usage : python3 "outils/niveau 3.5/bruitages.py" <dossier des sons> <dossier des voix ogg> <dossier des sons de Louenn>
import sys, os, re, base64, json, subprocess, tempfile
kit, voix, louenn = sys.argv[1:4]; N = "niveaux/3.5 L'arbre et la bibliothèque/bruitages.js"; S = {}
uri = lambda f: 'data:audio/%s;base64,%s' % ('ogg' if f.endswith('.ogg') else 'mpeg', base64.b64encode(open(f, 'rb').read()).decode())
SANS = ('interieur de nuit', 'verre frotte 3', 'verre frotte 4')
def court(src, d=None, dep=0, vol=0, q=6, plus=''):
    t = tempfile.mktemp('.mp3'); f = f'volume={vol}dB' + (f',afade=t=out:st={max(0, d - 0.25)}:d=0.25' if d else '') + plus
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(dep), '-i', src] + (['-t', str(d)] if d else []) + ['-vn', '-map_metadata', '-1', '-ac', '1', '-ar', '44100', '-af', f, '-codec:a', 'libmp3lame', '-q:a', str(q), t], check=True); return t
for d, _, L in sorted(os.walk(kit)):
    for f in sorted(L):
        n = os.path.splitext(f)[0]
        if f.endswith('.mp3') and n not in SANS: p = os.path.join(d, f); S[n] = uri(court(p) if os.path.getsize(p) > 60000 else p)
# les sons donnés par Louenn : engrenages, racines qui poussent, moulin de l'ascenseur
G = {os.path.basename(f): os.path.join(louenn, f) for f in os.listdir(louenn) if f.endswith('.mp3')}
trouve = lambda c: next(p for n, p in G.items() if c in n)
S['engrenage 1'] = uri(court(trouve('manual-gear'), vol=-2)); S['engrenage 2'] = uri(court(trouve('motorcycle-gear'), vol=-2)); S['racines poussent'] = uri(court(trouve('growth'))); S['moulin'] = uri(court(trouve('coffee'), d=9, dep=2, vol=-3, plus=',lowpass=f=1500'))
# repris du niveau 2.5
for f in ('bruitages.js',):
    s = open("niveaux/2.5 Le miroir de la Lune/" + f, encoding='utf8').read()
    for n, u in re.findall(r'"([^"]{2,40})":\s*"(data:[^"]+)"', s):
        if n in ('epee 1', 'epee 2', 'epee 3', 'epee lourde', 'clash 1', 'clash 2', 'clash 3', 'clash 4', 'clash lourd', 'touche 1', 'touche 2', 'touche 3', 'onde', 'magie', 'impact magie', 'pierre', 'choc pierre', 'eboulis', 'eboulis 2', 'maille 1', 'maille 2', 'maille tombe', 'esprit', 'torche'): S[n] = u
V = {'comte': 'narrator', 'globe': 'innkeeper', 'plume': 'rival', 'encrier': 'imp', 'loupe': 'classmate', 'escabeau': 'blacksmith', 'arwenou': 'envoy'}
for n, v in V.items(): S['voix ' + n] = uri(os.path.join(voix, v + '_blip_01.ogg')); S['voix ' + n + ' question'] = uri(os.path.join(voix, v + '_question.ogg'))
open(N, 'w', encoding='utf8').write('/* Bruitages et voix du niveau 3.5 (voir assets/L’arbre et la bibliothèque/Sources et licences.txt) */\nwindow.BRUITS35 = ' + json.dumps(S, ensure_ascii=False, indent=1) + ';\n')
print(len(S), 'sons', round(os.path.getsize(N) / 1e6, 2), 'Mo'); print(', '.join(S))
