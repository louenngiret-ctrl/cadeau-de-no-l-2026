"""Le trajet du recul : part à 5 m de la fenêtre (raccord exact avec le jeu), s'éloigne de plus en plus vite, tourne et s'élève, puis se pose."""
import math,sys,numpy as np
YF,ZW=74.,-12.06; S=lambda u:(lambda u:u*u*(3-2*u))(max(0.,min(1.,u))); D0,D1=4.7,660.; DUR=20.; IPS=25
def chemin(s):
    D=D0*(D1/D0)**s; th=math.radians(23)*S((s-.10)/.72)+math.radians(7)*S((s-.45)/.55); y=YF+2.3+.275*D*S((s-.08)/.72); p=(math.sin(th)*D,y,ZW-math.cos(th)*D); k=S((s-.24)/.50); k2=S((s-.52)/.48); a=(0,YF+1.75,ZW); b=(0,36,0); c=(-40,26,320); v=[a[i]+(b[i]-a[i])*k for i in range(3)]; v=[v[i]+(c[i]-v[i])*k2 for i in range(3)]; return (*p,*v,34+6*S((s-.18)/.7))
def temps():
    import cv2
    n=int(DUR*IPS); T=np.arange(n)/IPS; q=np.interp(T,[0,1.2,3,6.5,10.5,15,18.4,20],[.42,.62,.86,1.10,1.12,.52,.09,.03]); q=cv2.GaussianBlur(q.reshape(1,-1).astype(np.float32),(0,0),13,borderType=cv2.BORDER_REPLICATE).ravel(); s=np.concatenate([[0],np.cumsum(q)[:-1]]); return s/s[-1]
if __name__=='__main__':
    s=temps(); ch=[int(x) for x in sys.argv[2:]] or range(len(s)); open(sys.argv[1],'w').write('\n'.join(' '.join(f'{x:.5f}' for x in chemin(s[i]))+f' {i/IPS:.3f}' for i in ch)+'\n')
