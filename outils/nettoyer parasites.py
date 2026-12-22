# Retire des images des kits les morceaux parasites restés du détourage (bout d'une autre photo, trait blanc sur un bord). 22 déc.
# Usage : python3 "outils/nettoyer parasites.py"   (à la racine du dépôt)
import cv2, numpy as np
from PIL import Image
F, T = 'assets/Forêt de Brocèlyendeux/', 'assets/La traversée de la forêt/'
def lire(f): return np.array(Image.open(f).convert('RGBA'))
def ecrire(f, im): Image.fromarray(im).save(f, 'WEBP', quality=90, alpha_quality=95, method=6); print('nettoyé :', f)
def morceaux(im, garder):   # efface les composantes pour lesquelles garder(x, y, w, h, aire, principale) est faux
    a = (im[..., 3] > 20).astype(np.uint8); n, l, s, _ = cv2.connectedComponentsWithStats(a, connectivity=8); big = 1 + int(np.argmax(s[1:, 4]))
    for i in range(1, n):
        if not garder(*[int(v) for v in s[i]], i == big): im[l == i] = 0
    return im
for f in (F + 'arbre mort 02.webp', T + 'arbre noueux.webp'):   # un bout d'écorce d'une autre photo, dans le coin en haut à gauche
    im = lire(f); im[:104, :300] = 0; ecrire(f, morceaux(im, lambda x, y, w, h, a, p: p or a > 900 and y > 60))
for f in (F + 'tronc couche 10.webp', T + 'tronc mousse 02.webp'):   # une bande de mousse coupée, sous le tronc
    ecrire(f, morceaux(lire(f), lambda x, y, w, h, a, p: p or y < 480))
for f in (F + 'tronc couche 08.webp', T + 'tronc lichen.webp'):   # un trait clair sur le bord droit
    im = lire(f); im[:, -34:] = 0; k = np.clip((im.shape[1] - 34 - np.arange(im.shape[1])) / 26, 0, 1); im[..., 3] = (im[..., 3] * k[None]).astype(np.uint8); ecrire(f, im)
f = T + 'stalactites 03.webp'; ecrire(f, morceaux(lire(f), lambda x, y, w, h, a, p: y < 300 and a > 700))   # un rocher et des miettes d'une autre image
f = T + 'liane tarzan 03.webp'; ecrire(f, morceaux(lire(f), lambda x, y, w, h, a, p: p))
f = T + 'lierre 03.webp'; ecrire(f, morceaux(lire(f), lambda x, y, w, h, a, p: p))   # un deuxième lierre coupé, en bas à gauche
