# Kit 3.3, passe de corrections (20 déc.) : nouvelles planches de Louenn (arbres, troncs, ruines, ponton de côté, bulle, armes, parcours, roi cerf).
# Ajoute les éléments au kit « La traversée de la forêt » (WebP, liseré resserré) et réécrit kit.json et kit.js.
# Usage : python3 "outils/kit 3.3 corrections.py" <planches> <découpe rayon 5> <découpe rayon 2> <dépôt>
import sys, os, json, cv2, numpy as np
PL, D5, D2, DEP = sys.argv[1:5]
OUT = os.path.join(DEP, 'assets', 'La traversée de la forêt')
kit = json.load(open(os.path.join(OUT, 'kit.json'), encoding='utf8'))

def rogner(c):
    ys, xs = np.where(c[:, :, 3] > 10); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def lisere(r, k=0.5):
    o = r.copy(); al = o[:, :, 3]
    al2 = cv2.erode(al, np.ones((3, 3), np.uint8)); bord = ((al2 < 235) & (al2 > 0)).astype(np.float32)
    bord = cv2.GaussianBlur(bord, (0, 0), 1.2)[:, :, None]
    o[:, :, :3] = (o[:, :, :3] * (1 - k * bord)).astype(np.uint8); o[:, :, 3] = al2; return o
def ecrire(nom, im, usage, source, maxi=1400):
    im = rogner(im); h, w = im.shape[:2]; s = min(1, maxi / max(h, w))
    if s < 1: im = cv2.resize(im, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    im = lisere(im)
    cv2.imwrite(os.path.join(OUT, nom + '.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 84])
    kit['elements'][nom] = {'fichier': nom + '.webp', 'taille': [im.shape[1], im.shape[0]], 'usage': usage, 'source': source}
def lire(d, pl, i):
    return cv2.imread(os.path.join(d, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)

A1, A2, A3 = 'Asset foret nouveau (1)', 'Asset foret nouveau (2)', 'Asset foret nouveau (3)'
for i, n in enumerate(['branche morte longue', 'branche mousse 01', 'branche mousse 02', 'branche mousse 03', 'branche mousse 04']):
    ecrire(n, lire(D5, A1, i), 'Branche (décor, parcours en hauteur)', A1)
ecrire('tronc debout 01', lire(D2, A2, 0), 'Tronc mort debout', A2); ecrire('tronc debout 02', lire(D2, A2, 1), 'Tronc mort debout', A2)
ecrire('arbre mort nu', lire(D2, A2, 3), 'Arbre mort sans feuilles', A2); ecrire('souche mousse', lire(D2, A2, 4), 'Souche couverte de mousse', A2)
src = cv2.imread(os.path.join(PL, A2 + '.png'), cv2.IMREAD_UNCHANGED)
ecrire('tronc lichen', src[824:824 + 660, 228:228 + 1625].copy(), 'Tronc couché à lichen (plateforme)', A2)
t = src[824 + 520:824 + 2176, 228 + 1340:228 + 2542].copy(); ecrire('arbre noueux', t, 'Arbre noueux (premier plan ou fond)', A2)
for i, n in [(0, 'souche couchee mousse'), (2, 'roche herbe 01'), (3, 'roche champignons'), (4, 'touffe mousse'), (5, 'roche herbe 02'), (6, 'rocher mousse'), (7, 'muret mousse')]:
    ecrire(n, lire(D2, A3, i), 'Élément de sol moussu (parcours naturel)', A3)
src = cv2.imread(os.path.join(PL, A3 + '.png'), cv2.IMREAD_UNCHANGED); c = src[868:868 + 1232, 1912:1912 + 1565]
ecrire('tronc mousse 01', c[0:520].copy(), 'Tronc couché moussu (plateforme)', A3); ecrire('tronc mousse 02', c[520:].copy(), 'Tronc couché moussu (plateforme)', A3)
R1, R2, R3 = 'nouvel ruine (1)', 'nouvel ruine (2)', 'nouvel ruine (3)'
for i, n in enumerate(['ruine tour', 'ruine mur angle', 'ruine arche mousse', 'ruine basse']): ecrire(n, lire(D5, R1, i), 'Ruine', R1)
for i, n in enumerate(['tombe mousse', 'arche pierre', 'tombe 01', 'tombe 02', 'abbaye ruine', 'tombe 03', 'tombes trio', 'statue ange 01', 'statue ange 02', 'tombe 04', 'tombe socle']):
    ecrire(n, lire(D2, R2, i), 'Ruine ou tombe (villages disparus)', R2)
for i, n in enumerate(['ruine tour escalier', 'ruine arche ocre', 'maison champignon', 'muret pierre', 'mur pierres seches']): ecrire(n, lire(D5, R3, i), 'Ruine', R3)
P = 'asset parkou + chemin vue face'
for i, n in enumerate(['pierre carree', 'pierre etroite', 'pierre plate', 'dalle schiste', 'chemin terre face']): ecrire(n, lire(D5, P, i), 'Parcours naturel, chemin de face', P, 1800)
W = 'asset arme deoosé sur contre status'
for i, n in enumerate(['rapiere', 'dague ondulee', 'luth debout', 'sceptre', 'luth couche']): ecrire(n, lire(D5, W, i), 'Arme ou instrument posé contre le socle de la statue', W)
ecrire('ponton cote', lire(D5, 'Asset nouveau pouton', 0), 'Ponton vu de côté (embarcadère du passeur)', 'Asset nouveau pouton', 2000)
for i, n in enumerate(['roi cerf tete face', 'roi cerf tete profil', 'roi cerf corps', 'roi cerf patte avant', 'roi cerf patte arriere']):
    ecrire(n, lire(D5, 'Asset marionette roi cerf', i), 'Marionnette du roi des cerfs', 'Asset marionette roi cerf')
# nouvelle bulle du passeur : dans l'interface parchemin
b = rogner(lire(D5, 'Asset nouvelle bulle', 0)); h, w = b.shape[:2]; s = 900 / w
b = cv2.resize(b, (900, int(h * s)), interpolation=cv2.INTER_AREA)
cv2.imwrite(os.path.join(DEP, 'assets', 'Interface parchemin', 'bulle terre.webp'), b, [cv2.IMWRITE_WEBP_QUALITY, 88])
print('bulle terre', b.shape)

json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open(os.path.join(OUT, 'kit.js'), 'w', encoding='utf8').write('/* Copie de kit.json lisible en double-clic (file://). Généré par outils/kit 3.3.py */\nwindow.KIT_TRAVERSEE=' + json.dumps(kit, ensure_ascii=False) + ';\n')
print(len(kit['elements']), 'éléments')
