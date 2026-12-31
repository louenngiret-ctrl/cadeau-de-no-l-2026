import cv2,numpy as np,glob,os,json
b="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Niveau Final/Marionette/"
def lire(n): return cv2.imdecode(np.fromfile(b+n,'uint8'),-1)
def comps(a,mn=2500,seuil=24):
    m=(a[...,3]>seuil).astype('uint8'); n,l,s,c=cv2.connectedComponentsWithStats(m,8); R=[(int(s[i,0]),int(s[i,1]),int(s[i,2]),int(s[i,3]),int(s[i,4]),i) for i in range(1,n) if s[i,4]>mn]; R.sort(key=lambda r:(r[0]+r[2]/2)); return R,l
if __name__=='__main__':
    for n in ['Asset marionette Fredo -  vue face','Asset marionette Fredo -  vue côté','Asset marionette Fredo -  vue dos','Asset marionette Sandrina -  vue face','Asset marionette Sandrina -  vue côté','Asset marionette Sandrina -  vue dos',"Asset marionette - Nhal'Zorath",'Asset marionnette - Emilien','Asset marionette Fredo -  modèle','Asset marionette Sandrina -  Modèle']:
        a=lire(n+'.png'); R,l=comps(a); print(n,[(i,)+r[:5] for i,r in enumerate(R)])
