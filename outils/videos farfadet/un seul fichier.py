"""Version « un seul fichier » d'un jeu du théâtre (1.5 ou 4.2), à ouvrir en double-cliquant.
python3 "outils/videos farfadet/un seul fichier.py" "niveaux/1.5 La roue et les deux portes" "sortie.html"   (depuis la racine du dépôt)"""
import sys, os, re, base64, json
niveau, sortie = sys.argv[1:3]; B = 'assets/Théâtre du farfadet/'
h = open(os.path.join(niveau, 'index.html'), encoding='utf8').read()
uri = lambda p, t: 'data:' + t + ';base64,' + base64.b64encode(open(p, 'rb').read()).decode()
im = {os.path.splitext(f)[0]: uri(B + f, 'image/webp') for f in sorted(os.listdir(B)) if f.endswith('.webp') and not re.search('bouton|sans rideau', f)}
sons = {n[:-4]: uri(B + 'sons/' + n, 'audio/mpeg') for n in re.findall(r"'([^']+\.mp3)'", re.search(r"sons: \[([^\]]+)\]", h).group(1))}
tete = 'window.THEATRE_IMAGES=%s;window.SONS_INTEGRES=%s;window.ONGLET=%s;' % (json.dumps(im), json.dumps(sons), json.dumps(uri('assets/Interface parchemin/onglet.webp', 'image/webp')))
colle = lambda m: '<script>' + open(os.path.normpath(os.path.join(niveau, m.group(1).split('?')[0])), encoding='utf8').read().replace('</script', '<\\/script') + '</script>'
h = h.replace("url('../../assets/Interface parchemin/police parchemin.ttf')", 'url(' + uri('assets/Interface parchemin/police parchemin.ttf', 'font/ttf') + ')')
h = h.replace('<script src=', '<script>' + tete + '</script>\n<script src=', 1); h = re.sub(r'<script src="([^"]+)"></script>', colle, h)
open(sortie, 'w', encoding='utf8').write(h); print(sortie, len(im), 'images', len(sons), 'sons', round(len(h) / 1e6, 1), 'Mo')
