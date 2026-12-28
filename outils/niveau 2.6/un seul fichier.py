# Fabrique la version « un seul fichier » du 2.6, jouable en double-cliquant (scripts, images, sons et film intégrés).
# Usage, à la racine du dépôt : python3 "outils/niveau 2.6/un seul fichier.py" "sortie.html"
# Une image n'est intégrée que si son nom est cité dans un des scripts de la page ; la liste des absentes est affichée.
import sys, os, re, base64, json
niveau = 'niveaux/2.6 La chambre de la reine'; sortie = sys.argv[1]
h = open(os.path.join(niveau, 'index.html'), encoding='utf8').read(); P = {}; dehors = []
lire = lambda c: open(c, encoding='utf8').read() if os.path.exists(c) else (print('SCRIPT ABSENT :', c), '')[1]
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
scripts = [os.path.normpath(os.path.join(niveau, m.split('?')[0])) for m in re.findall(r'<script src="([^"]+)"></script>', h)]
cite = ''.join(lire(c) for c in scripts if 'paquet' not in c and 'police' not in c and 'bruitages' not in c and 'voix' not in c)
for kit in ('La chambre de la reine', 'Le miroir de la Lune', "L'arbre et la bibliothèque", 'La fresque des héros', 'Interface parchemin', 'Sous-sols de Chad City'):
    d = os.path.join('assets', kit)
    for f in sorted(os.listdir(d)):
        nom, ext = os.path.splitext(f); t = {'.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg'}.get(ext)
        if not t: continue
        base = nom[:-7] if nom.endswith(' relief') else nom
        if kit == 'Interface parchemin' or kit == 'La chambre de la reine' or ('assets/' + kit + '/' + f) in cite or re.search("['\"]" + re.escape(base) + "['\"]", cite): P['assets/' + kit + '/' + f] = 'data:%s;base64,%s' % (t, b64(os.path.join(d, f)))
        elif kit == 'La chambre de la reine': dehors.append(f)
for f in sorted(os.listdir(os.path.join(niveau, 'sons'))): P['sons/' + f] = 'data:audio/%s;base64,' % ('ogg' if f.endswith('.ogg') else 'mpeg') + b64(os.path.join(niveau, 'sons', f))
film = os.path.join(niveau, 'films', 'dezoom.mp4'); entete = 'window.PAQUET=' + json.dumps(P, ensure_ascii=False) + ';' + ('window.FILM26="data:video/mp4;base64,' + b64(film) + '";' if os.path.exists(film) else '')
colle = lambda m: '<script>/* ' + os.path.normpath(os.path.join(niveau, m.group(1).split('?')[0])) + ' */\n' + lire(os.path.normpath(os.path.join(niveau, m.group(1).split('?')[0]))).replace('</script', '<\\/script') + '\n</script>'
# les lieux (géométrie et lumière) sont compressés ; niveau.js les déballe au démarrage
import gzip
GZ = {}
def lieu(m):
    c = os.path.normpath(os.path.join(niveau, m.group(1).split('?')[0])); n = os.path.basename(c)[5:-3]; s = lire(c); t = json.loads(re.search(r'\{tete:(\{.*?\}),\s*donnees:"', s, re.S).group(1)); GZ[n] = [t, base64.b64encode(gzip.compress(base64.b64decode(re.search(r'donnees:"([A-Za-z0-9+/=]+)"', s).group(1)), 9)).decode()]; return ''
h = re.sub(r'<script src="([^"]*/lieu [^"]+)"></script>\n?', lieu, h); entete += 'window.LIEUXGZ=' + json.dumps(GZ, ensure_ascii=False) + ';'
h = h.replace('<script src=', '<script>' + entete.replace('</script', '<\\/script') + '</script>\n<script src=', 1)
h = re.sub(r'<script src="([^"]+)"></script>', colle, h)
open(sortie, 'w', encoding='utf8').write(h); import collections; C = collections.Counter()
for k, v in P.items(): C[k.split('/')[1] if k.startswith('assets') else 'sons'] += len(v)
print('poids (Mo) :', {k: round(v / 1e6, 1) for k, v in C.most_common()}, 'lieux', round(sum(len(v[1]) for v in GZ.values()) / 1e6, 1), 'film', round(os.path.getsize(film) * 4 / 3e6, 1))
print(len(P), 'images et sons,', round(len(h) / 1e6, 1), 'Mo', '' if os.path.exists(film) else '(SANS LE FILM)')
for f in dehors: print('non citée :', f)
