# Extrait chaque élément (non texte) d'une planche, masqué par sa propre composante, en pleine définition
import sys, os, glob, json
import cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
for f in sorted(glob.glob(src + '/*/*.png')):
    nom = os.path.splitext(os.path.basename(f))[0]
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED); a = im[:, :, 3]; k = 4
    small = cv2.resize(a, (a.shape[1] // k, a.shape[0] // k), interpolation=cv2.INTER_AREA)
    m = cv2.dilate((small > 20).astype(np.uint8), np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    big = cv2.resize(lab.astype(np.uint16), (a.shape[1] // k * k, a.shape[0] // k * k), interpolation=cv2.INTER_NEAREST)
    big = np.pad(big, ((0, a.shape[0] - big.shape[0]), (0, a.shape[1] - big.shape[1])), mode='edge')
    d = os.path.join(out, nom); os.makedirs(d, exist_ok=True); j = -1
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if area < 60: continue
        j += 1
        X, Y, Wd, Hd = x * k, y * k, w * k, h * k
        crop = im[Y:Y + Hd, X:X + Wd].copy()
        al = crop[:, :, 3] > 128
        if al.sum() == 0 or crop[:, :, :3][al].mean() < 5: continue   # texte noir
        crop[:, :, 3][big[Y:Y + Hd, X:X + Wd] != i] = 0
        ys, xs = np.where(crop[:, :, 3] > 3)
        crop = crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        cv2.imwrite(os.path.join(d, f'{j:02d}.png'), crop)
        print(nom, j, crop.shape[1], crop.shape[0], 'origine', X + xs.min(), Y + ys.min())
