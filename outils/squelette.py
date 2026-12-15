# Marionnette « Squelette » (niveau 2.3) : à genoux, menotté ; tête, mâchoire, cou, corps, poteau, chaîne (planche de Louenn)
# Usage : python3 outils/squelette.py <éléments découpés/squelette> <marionnettes/squelette>
import sys, os, json, io, base64, cv2
from PIL import Image
EL, OUT = sys.argv[1], sys.argv[2]; S = 0.6
P = lambda i: cv2.imread(os.path.join(EL, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
# repère = la planche, corps à sa place (703, 615) ; cou, chaîne et poteau placés d'après le « modèle corps », mâchoire d'après le « modèle tête »
TX, TY = 862 - 150, 634 - 190      # crâne : l'attache du cou (trou occipital) tombe sur le bout gauche du cou
pieces = [
    ('poteau', P(12), 571, 1085, [610, 1500], 'racine', 5),
    ('chaine', P(13), 622, 1172, [640, 1190], 'racine', 6),
    ('cou', P(6), 851, 600, [1004, 640], 'corps', 10),
    ('corps', P(7), 703, 615, [1200, 1400], 'racine', 20),
    ('machoire', P(10), TX - 11, TY + 157, [TX + 128, TY + 172], 'tete', 28),
    ('tete', P(5), TX, TY, [862, 634], 'cou', 30),
]
rig = {'nom': 'Squelette', 'format': 'marionnette v2', 'vues': {'profil': {'sol': 1566, 'centre': 1100, 'regard': 'gauche', 'parties': []}}, 'mains': {'echelle': 1, 'images': {}}, 'vue unique': 'profil'}
os.makedirs(os.path.join(OUT, 'pieces', 'profil'), exist_ok=True); images = {}
for pid, im, x, y, piv, par, z in pieces:
    h, w = im.shape[:2]; f = f'pieces/profil/{pid}.webp'
    r = Image.fromarray(cv2.cvtColor(cv2.resize(im, (round(w * S), round(h * S)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGRA2RGBA))
    r.save(os.path.join(OUT, f), quality=88, method=5); b = io.BytesIO(); r.save(b, 'WEBP', quality=88, method=5)
    images[f] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    rig['vues']['profil']['parties'].append({'id': pid, 'image': f, 'x': x, 'y': y, 'w': w, 'h': h, 'pivot': piv, 'parent': par, 'z': z})
json.dump(rig, open(os.path.join(OUT, 'rig.json'), 'w'), indent=1, ensure_ascii=False)
open(os.path.join(OUT, 'paquet leger.js'), 'w').write('/* Marionnette « Squelette » : rig + images intégrées (WebP). Généré par outils/squelette.py */\n(window.MARIONNETTES=window.MARIONNETTES||{})["Squelette"]=' + json.dumps({'rig': rig, 'images': images}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(os.path.getsize(os.path.join(OUT, 'paquet leger.js')) // 1024, 'Ko')
