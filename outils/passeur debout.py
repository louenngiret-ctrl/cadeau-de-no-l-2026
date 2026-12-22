# Marionnette « Passeur debout » (22 décembre) : les vues debout de la planche « Asset marionette personnage - taxi bateau » de Louenn.
# face : la figure debout, capuche séparée ; profil (regard à droite) : robe en deux morceaux (haut et bas, pour qu'elle balance), capuche, bras.
# python3 "outils/passeur debout.py" "planche.png"
import sys, os, json, base64, io
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(ICI, 'marionnettes', 'passeur-debout'); os.makedirs(os.path.join(D, 'pieces'), exist_ok=True)
P = Image.open(sys.argv[1]).convert('RGBA'); K = P.width / 1800
def dec(x0, y0, x1, y1):   # découpe une zone (repères sur la planche réduite à 1800 px), ne garde que la plus grande tache
    import cv2
    im = P.crop([round(v * K) for v in (x0, y0, x1, y1)]); a = np.array(im); n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 20).astype('uint8'), 8)
    k = 1 + int(np.argmax(st[1:, 4])); m = cv2.dilate((lab == k).astype('uint8'), np.ones((3, 3))); a[..., 3] = np.where(m > 0, a[..., 3], 0); return Image.fromarray(a), (round(x0 * K), round(y0 * K))
E = 0.52   # taille des pièces par rapport à la planche
def fondu(im, haut=0, bas=0):   # bords fondus (pour superposer deux morceaux du même tissu sans couture)
    a = np.array(im).astype('float32'); h = a.shape[0]; g = np.ones(h, 'float32')
    if haut: g[:haut] = np.linspace(0, 1, haut)
    if bas: g[-bas:] = np.minimum(g[-bas:], np.linspace(1, 0, bas))
    a[..., 3] *= g[:, None]; return Image.fromarray(a.astype('uint8'))
V, IMGS = {}, {}
def piece(vue, ident, im, pos, pivot, parent, z):   # pos et pivot en pixels de la planche
    bb = im.getchannel('A').getbbox(); im = im.crop(bb); x, y = pos[0] + bb[0], pos[1] + bb[1]; w, h = im.size; r = im.resize((max(1, round(w * E)), max(1, round(h * E))), Image.LANCZOS)
    b = io.BytesIO(); r.save(b, 'WEBP', quality=86, method=6); f = f'pieces/{vue}/{ident}.webp'; os.makedirs(os.path.join(D, 'pieces', vue), exist_ok=True); open(os.path.join(D, f), 'wb').write(b.getvalue()); IMGS[f] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    V.setdefault(vue, []).append(dict(id=ident, image=f, x=round(x * E), y=round(y * E), w=r.width, h=r.height, pivot=[round(pivot[0] * E), round(pivot[1] * E)], parent=parent, z=z))
# ---- de face : la figure entière ; la capuche est recopiée par-dessus pour bouger un peu
F, pf = dec(100, 190, 475, 812); k = K
piece('face', 'corps', F, pf, (282 * k, 790 * k), 'racine', 20)
cap = F.crop((0, 0, F.width, round((352 - 190) * k))); cap = fondu(cap, bas=round(26 * k)); piece('face', 'capuche', cap, pf, (280 * k, 345 * k), 'corps', 30)
# ---- de profil, regard à droite
C, pc = dec(505, 305, 792, 802); y = lambda v: round((v - 305) * k)
haut = fondu(C.crop((0, 0, C.width, y(560))), bas=round(46 * k)); bas = C.crop((0, y(500), C.width, C.height))
piece('profil', 'robe', bas, (pc[0], pc[1] + y(500)), (655 * k, 505 * k), 'corps', 18)
piece('profil', 'corps', haut, pc, (655 * k, 790 * k), 'racine', 20)
H, ph = dec(625, 168, 760, 330); piece('profil', 'capuche', H, (ph[0] - round(21 * k), ph[1] + round(55 * k)), (676 * k, 366 * k), 'corps', 30)
A, pa = dec(815, 255, 1045, 560); A = A.transpose(Image.FLIP_LEFT_RIGHT)   # le bras de la planche regarde à gauche : on le retourne
r = 0.86; A = A.resize((round(A.width * r), round(A.height * r)), Image.LANCZOS)
ex, ey = 628 * k, 372 * k   # l'épaule
piece('profil', 'bras', A, (round(ex - 44 * k * r), round(ey - 30 * k * r)), (ex, ey), 'corps', 40)
S = dict(face=(797, 282), profil=(794, 652))
rig = dict(nom='Passeur debout', format='marionnette v2', vues={v: dict(sol=round(S[v][0] * k * E), centre=round(S[v][1] * k * E), parties=V[v], **({'regard': 'droite'} if v == 'profil' else {})) for v in V}, mains=dict(echelle=1, images={}))
json.dump(rig, open(os.path.join(D, 'rig.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(D, 'paquet leger.js'), 'w').write('/* Marionnette « Passeur debout » : rig + images intégrées (WebP). Généré par outils/passeur debout.py */\nwindow.MARIONNETTES = window.MARIONNETTES || {};\nwindow.MARIONNETTES["Passeur debout"] = ' + json.dumps(dict(rig=rig, images=IMGS), ensure_ascii=False) + ';\n')
print({v: [(p['id'], p['w'], p['h']) for p in V[v]] for v in V}, os.path.getsize(os.path.join(D, 'paquet leger.js')) // 1024, 'Ko')
