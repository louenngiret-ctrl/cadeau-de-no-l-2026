# Cale un texte sur une voix : texte (un paragraphe par ligne) + mots reconnus avec leur heure -> une heure par mot affiché
# Usage : python3 outils/caler.py texte.txt mots.json sortie.js
import sys, json, re, unicodedata, difflib
par = [l.strip() for l in open(sys.argv[1], encoding='utf8') if l.strip()]; R = json.load(open(sys.argv[2], encoding='utf8'))
nu = lambda m: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', m.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode())
aff = [(i, w) for i, p in enumerate(par) for w in p.split(' ')]; A = []; qui = []
for k, (_, w) in enumerate(aff):
    for s in re.split("[’'-]", w):
        if nu(s): A.append(nu(s)); qui.append(k)
B, T = [], []
for j, (t, m) in enumerate(R):
    f = R[j + 1][0] if j + 1 < len(R) else t + .4; S = [nu(s) for s in re.split("[’'-]", m) if nu(s)]
    for n, s in enumerate(S): B.append(s); T.append(t + (min(f, t + 1.2) - t) * n / len(S))
# alignement global (programmation dynamique) : on paie la différence entre deux mots, ou un saut
sim = lambda a, b: difflib.SequenceMatcher(None, a, b).ratio(); n, m = len(A), len(B); D = [[0] * (m + 1) for _ in range(n + 1)]; G = 0.55
for i in range(n + 1):
    for j in range(m + 1):
        if not i or not j: D[i][j] = (i + j) * G; continue
        D[i][j] = min(D[i - 1][j] + G, D[i][j - 1] + G, D[i - 1][j - 1] + 1 - sim(A[i - 1], B[j - 1]))
t = [None] * len(aff); i, j = n, m
while i and j:
    if abs(D[i][j] - (D[i - 1][j - 1] + 1 - sim(A[i - 1], B[j - 1]))) < 1e-9:
        if sim(A[i - 1], B[j - 1]) > .34: t[qui[i - 1]] = T[j - 1]
        i -= 1; j -= 1
    elif abs(D[i][j] - D[i - 1][j] - G) < 1e-9: i -= 1
    else: j -= 1
manque = sum(x is None for x in t); k = 0
while k < len(t):   # les mots non reconnus sont répartis entre leurs voisins
    if t[k] is None:
        e = k
        while e < len(t) and t[e] is None: e += 1
        a = t[k - 1] if k else 0.4; b = t[e] if e < len(t) else a + .4 * (e - k + 1)
        for q in range(k, e): t[q] = a + (b - a) * (q - k + 1) / (e - k + 1)
        k = e
    k += 1
for k in range(1, len(t)): t[k] = max(t[k], t[k - 1])
out = [{'texte': p, 'heures': [round(t[k], 2) for k, (q, _) in enumerate(aff) if q == i]} for i, p in enumerate(par)]
open(sys.argv[3], 'w', encoding='utf8').write('/* Fait par outils/caler.py : la légende telle que la dit la voix off, et l’heure (en secondes) de chaque mot. */\nwindow.LEGENDE_23 = ' + json.dumps(out, ensure_ascii=False, indent=0).replace('\n', ' ').replace('}, {', '},\n  {') + ';\n')
print(len(aff), 'mots,', manque, 'répartis'); [print(round(o['heures'][0], 1), o['texte'][:60], '…', round(o['heures'][-1], 1)) for o in out]
