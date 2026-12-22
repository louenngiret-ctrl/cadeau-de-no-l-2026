import sys; sys.path.insert(0,'rig')
from specs import *; from grille import modele
q=sys.argv[1]; T=[]
for f in VUES[q]:
    V=f(); im=V.apercu(); T.append(im[:, 330:1500])
o=np.hstack(T); cv2.imwrite(f'vues/montage_{q}.jpg',cv2.resize(o,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
