# Fabrique une version « un seul fichier » d'un niveau 2D : scripts et images intégrés, jouable en double-cliquant.
# Usage : python3 "outils/un seul fichier.py" "niveaux/2.3 La fresque des héros" "sortie.html" "Sous-sols de Chad City" "La fresque des héros" "Interface parchemin"
import sys, os, re, base64, json
niveau, sortie, kits = sys.argv[1], sys.argv[2], sys.argv[3:]
h = open(os.path.join(niveau, 'index.html'), encoding='utf8').read()
P = {}
for k in kits:
    d = os.path.join('assets', k)
    for f in sorted(os.listdir(d)):
        t = {'.webp': 'image/webp', '.png': 'image/png'}.get(os.path.splitext(f)[1])
        if t: P['assets/' + k + '/' + f] = 'data:%s;base64,%s' % (t, base64.b64encode(open(os.path.join(d, f), 'rb').read()).decode())
def colle(m):
    c = os.path.normpath(os.path.join(niveau, m.group(1).split('?')[0]))
    return '<script>/* ' + c + ' */\n' + open(c, encoding='utf8').read().replace('</script', '<\\/script') + '\n</script>'
h = h.replace('<script src=', '<script>window.PAQUET=' + json.dumps(P, ensure_ascii=False) + ';</script>\n<script src=', 1)
h = re.sub(r'<script src="([^"]+)"></script>', colle, h)
open(sortie, 'w', encoding='utf8').write(h); print(len(P), 'images,', round(len(h) / 1e6, 1), 'Mo')
