# Fabrique une version « un seul fichier » d'un niveau 2D : scripts et images intégrés, jouable en double-cliquant.
# Usage : python3 "outils/un seul fichier.py" "niveaux/2.3 La fresque des héros" "sortie.html" "Sous-sols de Chad City" "La fresque des héros" "Interface parchemin"
# Seules les images citées dans le niveau ou dans l'interface sont intégrées ; les sons du dossier « sons » aussi.
import sys, os, re, base64, json
niveau, sortie, kits = sys.argv[1], sys.argv[2], sys.argv[3:]
h = open(os.path.join(niveau, 'index.html'), encoding='utf8').read()
P = {}; cite = ''.join(open(os.path.join(d, f), encoding='utf8').read() for d in (niveau, 'commun') for f in os.listdir(d) if f.endswith('.js') and f not in ('voix.js', 'police parchemin.js'))
utile = lambda n: "'" + n + "'" in cite or any(n.startswith(q) and "'" + q.strip() + "'" in cite for q in ('coffre cuir', 'coffre cuivre'))
for k in kits:   # « =nom du kit » : seulement les images citées par le niveau
    seul = k.startswith('='); k = k.lstrip('='); d = os.path.join('assets', k)
    for f in sorted(os.listdir(d)):
        t = {'.webp': 'image/webp', '.png': 'image/png'}.get(os.path.splitext(f)[1])
        if t and (utile(os.path.splitext(f)[0]) if seul else k in ('Interface parchemin', 'Le miroir de la Lune', "L'arbre et la bibliothèque", 'Le refuge de la déesse') or k.startswith('Forêt') or k == 'La traversée de la forêt' or k.startswith('Le monde des souvenirs') or k == 'Tout Whippin' or utile(os.path.splitext(f)[0])): P['assets/' + k + '/' + f] = 'data:%s;base64,%s' % (t, base64.b64encode(open(os.path.join(d, f), 'rb').read()).decode())
# images de marionnettes chargées à part (oiseaux, papillons, poses du hérisson) : intégrées si le niveau les cite
for dm in ('marionnettes/oiseaux', 'marionnettes/herisson/poses'):
    if ('marionnettes/' + dm.split('/')[1]) in cite and os.path.isdir(dm):
        for f in sorted(os.listdir(dm)):
            if f.endswith('.webp'): P[dm + '/' + f] = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(dm, f), 'rb').read()).decode()
cles = dict(re.findall(r"fichier: '([^']+)'", open(os.path.join(niveau, 'contenu.js'), encoding='utf8').read()) and [(m.group(1), m.group(2)) for m in re.finditer(r"C\.(\w+)\.fichier, \{[^}]*cle: '([^']+)'", open(os.path.join(niveau, 'niveau.js'), encoding='utf8').read())])
for nom, cle in cles.items():   # musique et voix off
    f = re.search(nom + r": \{ fichier: '([^']+)'", open(os.path.join(niveau, 'contenu.js'), encoding='utf8').read()).group(1); f = os.path.join(niveau, f)
    if os.path.exists(f): P[cle] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
# sons du dossier « sons » du niveau : intégrés sous leur chemin (S.piste les retrouve par ce chemin)
dsons = os.path.join(niveau, 'sons')
if os.path.isdir(dsons):
    for f in sorted(os.listdir(dsons)):
        if f.endswith(('.mp3', '.ogg')) and ('sons/' + f) not in P and not any(v for k, v in P.items() if k.endswith('/' + f)):
            if not any(cle for nom, cle in cles.items()) or True: P['sons/' + f] = ('data:audio/ogg;base64,' if f.endswith('.ogg') else 'data:audio/mpeg;base64,') + base64.b64encode(open(os.path.join(dsons, f), 'rb').read()).decode()
def colle(m):
    c = os.path.normpath(os.path.join(niveau, m.group(1).split('?')[0]))
    return '<script>/* ' + c + ' */\n' + open(c, encoding='utf8').read().replace('</script', '<\\/script') + '\n</script>'
h = h.replace('<script src=', '<script>window.PAQUET=' + json.dumps(P, ensure_ascii=False) + ';</script>\n<script src=', 1)
h = re.sub(r'<script src="([^"]+)"></script>', colle, h)
open(sortie, 'w', encoding='utf8').write(h); print(len(P), 'images et sons,', round(len(h) / 1e6, 1), 'Mo')
