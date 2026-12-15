# Kit « La fresque des héros » (niveau 2.3) : éléments des planches de Louenn, nommés, réduits, en WebP, + kit.json
# Usage : python3 "outils/fresque kit.py" <éléments découpés> <texture du mur dézippée> <planches d'origine> <dossier du kit>
import sys, os, json, cv2, numpy as np
from PIL import Image
EL, TEX, SRC, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
kit = {'nom': 'La fresque des héros', 'version': 'v1', 'elements': {}, 'textures': {}}
rng = np.random.default_rng(7)
def lire(pl, i): return cv2.imread(os.path.join(EL, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
def rogner(c):
    ys, xs = np.where(c[:, :, 3] > 8); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def lisere(r):   # assombrit les liserés clairs du détourage
    a = r[:, :, 3:4].astype(np.float32) / 255
    r[:, :, :3] = (r[:, :, :3] * np.clip(a * 1.15, 0, 1) + r[:, :, :3] * (1 - np.clip(a * 1.15, 0, 1)) * 0.6).astype(np.uint8); return r
def reduire(im, s): return cv2.resize(im, (max(1, round(im.shape[1] * s)), max(1, round(im.shape[0] * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
def ecrire(nom, r, usage, source, q=86):
    Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA if r.shape[2] == 4 else cv2.COLOR_BGR2RGB)).save(os.path.join(OUT, nom + '.webp'), quality=q, method=5)
    kit['elements'][nom] = {'fichier': nom + '.webp', 'taille': [int(r.shape[1]), int(r.shape[0])], 'usage': usage, 'source': source}
def garder(nom, im, s, usage, source): ecrire(nom, lisere(reduire(rogner(im), s)), usage, source)
def composante(im, k):   # k-ième plus grande composante seule
    n, lab, st, _ = cv2.connectedComponentsWithStats((im[:, :, 3] > 60).astype(np.uint8), connectivity=8)
    o = np.argsort(-st[1:, cv2.CC_STAT_AREA]) + 1; m = cv2.dilate((lab == o[k]).astype(np.uint8), np.ones((5, 5), np.uint8))
    c = im.copy(); c[:, :, 3] = np.where(m > 0, c[:, :, 3], 0); return c

# ---------------- engrenages (du plus grand au plus petit dans la machine : 1, 4 et 5 sont grands)
E = 'Asset Engrenage à trouver'
for k, i in enumerate([7, 9, 8, 12, 10, 11], 1): garder(f'engrenage {k}', lire(E, i), 0.46, 'Engrenage à trouver', E)
# ---------------- cage, chaîne, boîte, clé
E = 'Asset cage + chaine + boite + clef'
garder('cage', lire(E, 10), 0.72, 'Cage qui enferme la boîte', E); ch = rogner(lire(E, 5)); ys, xs = np.nonzero(ch[:, :, 3] > 100); pente, o0 = np.polyfit(ys, xs, 1)   # la chaîne penche un peu sur la planche : on la redresse
M = np.float32([[1, -pente, ch.shape[1] / 2 - o0], [0, 1, 0]]); garder('chaine', cv2.warpAffine(ch, M, (ch.shape[1], ch.shape[0]), flags=cv2.INTER_LINEAR), 0.3, 'Chaîne (répétée en hauteur)', E)
garder('cle', lire(E, 13), 0.55, 'Clé de la porte scellée', E)
b = rogner(lire(E, 9)); garder('boite', b, 0.8, 'La boîte, fermée', E)
yj = int(b.shape[0] * 0.405)   # joint entre le couvercle et la caisse
c = b.copy(); c[yj + 2:] = 0; garder('boite couvercle', c, 0.8, 'Couvercle fermé seul (début de l’ouverture)', E)
E = 'boite vues'   # planche « Boîte ouverte et vue de côté » (15 déc.)
O = rogner(lire(E, 28)); s = b.shape[1] * 0.8 / O.shape[1]; yj = 508
garder('boite ouverte', O, s, 'La boîte ouverte, vue de face', E)
c = O.copy(); c[yj:] = 0; garder('boite leve', c, s, 'Couvercle levé seul, de face', E); c = O.copy(); c[:yj] = 0; garder('boite devant', c, s, 'Caisse ouverte seule, de face', E)
for nom, i, u in [('boite cote', 31, 'La boîte fermée, de côté'), ('boite cote ouverte', 30, 'La boîte ouverte, de côté'), ('boite cote couvercle', 29, 'Couvercle seul, de côté'), ('boite cote base', 34, 'Caisse seule, de côté')]: garder(nom, lire(E, i), 0.3, u, E)
# ---------------- coffres
E = 'Asset coffre'
for nom, f, o, jf, jo in [('coffre cuir', 4, 3, 0.263, 0.352), ('coffre cuivre', 6, 5, 0.263, 0.335)]:
    F, O = rogner(lire(E, f)), rogner(lire(E, o)); s = 0.46
    garder(nom, F, s, 'Coffre fermé', E)
    y = int(F.shape[0] * jf); c = F.copy(); c[y:] = 0; garder(nom + ' dessus', c, s, 'Couvercle fermé seul', E); c = F.copy(); c[:y] = 0; garder(nom + ' devant', c, s, 'Caisse fermée seule', E)
    y = int(O.shape[0] * jo); c = O.copy(); c[y:] = 0; garder(nom + ' leve', c, s, 'Couvercle levé seul', E); c = O.copy(); c[:y] = 0; garder(nom + ' ouvert', c, s, 'Caisse ouverte seule', E)
# ---------------- salle des machines
garder('machine', lire('Asset machine', 8), 0.56, 'Machine qui soulève la cage', 'Asset machine')
garder('four', lire('Asset Four salle machine', 6), 0.55, 'Four en fonctionnement (feu ajouté en code)', 'Asset Four salle machine')
E = 'Asset decor salle machine'; g = lire(E, 6)
c = g.copy(); c[715:] = 0; garder('baril jaune', c, 0.5, 'Baril', E)
c = g.copy(); c[:715] = 0; c = composante(c, 0); h0, w0 = c.shape[:2]; c = cv2.warpAffine(cv2.copyMakeBorder(c, 200, 200, 200, 200, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)), cv2.getRotationMatrix2D((w0 / 2 + 200, h0 / 2 + 200), 30, 1), (w0 + 400, h0 + 400)); garder('baril couche', c, 0.5, 'Baril rouillé', E)
c = g.copy(); c[:715] = 0; c = composante(c, 1); garder('ferraille', c, 0.6, 'Tas de pièces', E)
garder('echelle', lire(E, 5), 0.5, 'Échelle', E); garder('seau', lire(E, 7), 0.42, 'Seau', E); garder('tuyau', lire(E, 8), 0.6, 'Tuyau coudé', E)
# ---------------- interface de la machine
garder('cadran', lire('asset Cadrean pour placer engrange', 9), 0.56, 'Cadran aux six axes', 'asset Cadrean pour placer engrange')
E = 'Asset interface levier'; garder('plaque manivelle', lire(E, 8), 0.95, 'Plaque de la manivelle', E); garder('manivelle', lire(E, 10), 0.95, 'Manivelle seule', E)
# ---------------- portes (sur les planches, les étiquettes « ouvert » et « fermé » sont inversées)
E = 'Asset porte salle machine à salle coffre'
garder('porte cuivre fermee', lire(E, 5), 0.5, 'Porte en cuivre, fermée', E)
c = lire(E, 6); c[1429:] = 0; garder('porte cuivre ouverte', c, 0.5, 'Porte en cuivre, ouverte', E)
E = 'asset porte de fin vue côté'
garder('porte cote fermee', lire(E, 8), 0.5, 'Porte scellée vue de côté, fermée', E); garder('porte cote ouverte', lire(E, 9), 0.5, 'Porte vue de côté, ouverte', E)
garder('battant', lire(E, 10), 0.5, 'Battant seul', E)
# ---------------- salle de la fresque
garder('pilier torche', lire('asset Pilier torche salle fresque héros', 7), 0.66, 'Pilier à vasque (flammes en code)', 'asset Pilier torche salle fresque héros')
garder('encadre', lire('encadre legende', 11), 0.42, 'Encadré de la légende, sous la fresque', 'Sans titre - 15 décembre 2026')
# mur : texture de Louenn, ramenée aux bruns de la fresque
F = cv2.imread(os.path.join(SRC, 'asset Fresque des héros.png'))[:, :, :3]
t = cv2.imread(os.path.join(TEX, 'textures', 'rust_coarse_01_diff_4k.jpg')); ao = cv2.imread(os.path.join(TEX, 'textures', 'rust_coarse_01_ao_4k.jpg'), 0)
t = cv2.resize(t, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32); ao = cv2.resize(ao, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32)[:, :, None] / 255
gris = cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)[:, :, None]
bord = np.concatenate([F[:60].reshape(-1, 3), F[:, :50].reshape(-1, 3), F[:, -50:].reshape(-1, 3)]).astype(np.float32).mean(0)
t = t * 0.45 + gris * 0.55; t = t * (0.4 + 0.6 * ao); t = t / t.reshape(-1, 3).mean(0) * bord * 1.45
m = np.clip(t, 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(OUT, 'mur rouille.webp'), m, [cv2.IMWRITE_WEBP_QUALITY, 84])
kit['textures']['mur rouille'] = {'fichier': 'mur rouille.webp', 'taille': [1024, 1024], 'usage': 'Mur de la salle de la fresque', 'source': 'rust_coarse_01 (Poly Haven, CC0)'}
# fresque : bords fondus dans le mur (fondu irrégulier), le bas reste franc (il repose sur la corniche)
h, w = F.shape[:2]
def bruit(h, w, e):
    n = np.zeros((h, w), np.float32)
    for k in range(4): n += cv2.resize(rng.random((max(2, h // (e >> k)), max(2, w // (e >> k)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) / 2 ** k
    return (n - n.min()) / (n.max() - n.min())
n = bruit(h, w, 160); X, Y = np.meshgrid(np.arange(w), np.arange(h))
d = np.minimum(np.minimum(X, w - 1 - X) / 170.0, Y / 130.0); a = np.clip((d - n * 0.34) / 0.6, 0, 1); a = a * a * (3 - 2 * a)
ecrire('fresque', np.dstack([F, (a * 255).astype(np.uint8)]), 'La fresque des héros, bords fondus', 'asset Fresque des héros', 88)
# sol en profondeur : les pierres du niveau 1 (mur pierre) couchées en perspective
P = cv2.imread(os.path.join(os.path.dirname(OUT.rstrip('/')), 'Sous-sols de Chad City', 'mur pierre.webp'))
P = np.tile(cv2.resize(P, (700, 700), interpolation=cv2.INTER_AREA), (3, 5, 1)); ph, pw = P.shape[:2]
sw, sh = 2400, 420
q = np.float32([[-0.0, 0], [sw, 0], [sw * 1.28, sh], [-sw * 0.28, sh]])
S = cv2.warpPerspective(P, cv2.getPerspectiveTransform(np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]]), q), (sw, sh), flags=cv2.INTER_AREA)
g = S.astype(np.float32).mean(2, keepdims=True); S = (S * 0.5 + g * 0.5) * np.array([0.62, 0.78, 0.98])   # réchauffé par les flammes
S *= np.linspace(0.62, 1.0, sh)[:, None, None]
ecrire('sol fresque', np.clip(S, 0, 255).astype(np.uint8), 'Sol de la salle, en perspective', 'mur pierre (niveau 1)', 84)
# tablette de lecture : la texture de Louenn, taillée en stèle (bords ébréchés, chanfrein)
T = cv2.imread(os.path.join(SRC, 'asset Tablette pour afficher legende ecrite.jpg')); T = cv2.resize(T, (1200, 2400), interpolation=cv2.INTER_CUBIC)
h, w = T.shape[:2]; X, Y = np.meshgrid(np.arange(w), np.arange(h)); n1, n2 = bruit(h, w, 220), bruit(h, w, 48)
d = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y)).astype(np.float32) - 12 - n1 * 46 - n2 * 14
al = np.clip(d / 2.5, 0, 1); z = np.clip(d / 34, 0, 1); z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 3) * 34 + n2 * 10
gx, gy = cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3) / 8
li = np.clip(1 + (gx * 0.55 + gy * 0.75) * 0.62, 0.3, 1.55)
T = T.astype(np.float32); g = cv2.GaussianBlur(T, (0, 0), 130); T = T - g * 0.55 + T.reshape(-1, 3).mean(0) * 0.55   # lumière égalisée : le texte reste lisible partout
doux = cv2.GaussianBlur(T, (0, 0), 5); T = doux * 0.62 + T * 0.38; g = T.mean(2, keepdims=True); T = (T * 0.58 + g * 0.42) * np.array([0.82, 1.06, 1.22]) * 1.02   # pierre plus sable, moins rose, grain adouci
T = T * li[:, :, None]
ecrire('tablette', np.dstack([np.clip(T, 0, 255).astype(np.uint8), (al * 255).astype(np.uint8)]), 'Stèle de lecture de la légende', 'asset Tablette pour afficher legende ecrite', 84)
json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w'), indent=1, ensure_ascii=False)
print(len(kit['elements']), 'éléments')
