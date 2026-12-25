# Emballe les images du combat de l'automate (créations de Louenn) en un seul fichier, plus ses deux vues photoréalistes.
# Usage : python3 -I "outils/niveau 3.5/automate.py" <combat_automate_encre.html> <dossier DA_manuel_automate> <image photoréaliste> <porte_salle_automate.png>
import sys, re, base64, io, json, os
from PIL import Image
src, da, photo, porte = sys.argv[1:5]; K = "assets/L'arbre et la bibliothèque/"; S = {}
def met(n, im, **o): b = io.BytesIO(); im.save(b, 'WEBP', **(o or dict(lossless=True, quality=100, method=6))); S[n] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
t = open(src, encoding='utf8').read()
for n, d in re.findall(r'"?([A-Za-z_0-9]+)"?\s*:\s*"data:image/[a-z]+;base64,([A-Za-z0-9+/=]+)"', t):
    if n.startswith(('bouton_', 'x_', 'e_', 'ninja')): continue   # l'adversaire est un personnage original : voir « gardien pixel.py »
    im = Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA'); met(n, im); print(n, im.size, end='; ')
for f, n in (('pages/00_page_de_garde', 'm_garde'), ('pages/05_posture_estoc', 'm_estoc'), ('pages/06_posture_lune_tombante', 'm_lune'), ('pages/07_posture_fauche_basse', 'm_fauche'), ('pages/08_secret', 'm_secret'), ('couverture/couverture', 'm_couverture')):
    im = Image.open(os.path.join(da, f + '.png')).convert('RGBA'); met(n, im); print(n, im.size, end='; ')
for n in ('parer', 'reculer', 'sauter', 'frapper', 'soleil', 'estoc', 'lune_tombante', 'fauche_basse', 'garde_brisee', 'plan'): im = Image.open(os.path.join(da, 'icones/pastilles', n + '.png')).convert('RGBA'); met('i_' + n, im); print('i_' + n, im.size, end='; ')
im = Image.open(porte).convert('RGBA'); met('porte', im); print('porte', im.size)
S['police'] = 'data:font/ttf;base64,' + base64.b64encode(open(os.path.join(da, 'police/AutomateEncre.ttf'), 'rb').read()).decode()
open(K + 'automate.js', 'w', encoding='utf8').write('/* Combat de l\'automate : images de Louenn (héroïne, décor, manuel). Le gardien vient de « gardien pixel.py », les vignettes du manuel de « manuel.py » (à relancer après ce script). */\nwindow.ENCRE35 = ' + json.dumps(S) + ';\n'); print(len(S), os.path.getsize(K + 'automate.js') // 1024, 'Ko')
P = Image.open(photo).convert('RGBA'); a = P.split()[3]; W = P.width // 2; print('alpha', a.getextrema())
for n, x in (('automate face', 0), ('automate profil', 1)):
    q = P.crop((x * W, 0, (x + 1) * W, P.height)); b = q.split()[3].point(lambda v: 255 if v > 20 else 0).getbbox(); q = q.crop(b); q = q.resize((round(q.width * 1000 / q.height), 1000), Image.LANCZOS); q.save(K + n + '.webp', quality=88, method=6); print(n, q.size, os.path.getsize(K + n + '.webp') // 1024, 'Ko')
