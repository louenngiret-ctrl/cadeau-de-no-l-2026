import numpy as np,json,base64,struct
d=np.load('salle.npz'); P,N,U,M,T=[d[k] for k in 'PNUMT']; G=200; tot=len(P)+G*G; raw=np.fromfile('sortie.bin','f4').copy(); Lu,To,AO=raw[:tot],raw[tot:2*tot],raw[2*tot:3*tot]; DL=raw[3*tot:6*tot].reshape(-1,3); DT=raw[6*tot:].reshape(-1,3)
from scipy.ndimage import gaussian_filter as gf
n0=len(P)
for A,sg in ((Lu,1.1),(To,1.3),(AO,.6)): A[n0:]=gf(A[n0:].reshape(G,G),sg).ravel()
for A,sg in ((DL,1.2),(DT,1.6)):
    for c in range(3): A[n0:,c]=gf(A[n0:,c].reshape(G,G),sg).ravel()
print('lune',np.percentile(Lu,[1,25,50,75,99,100]).round(2),'torches',np.percentile(To,[1,25,50,75,99,100]).round(2),'ao',np.percentile(AO,[1,50,99]).round(2))
ML,MT=5.0,9.0; q=lambda v,m:np.clip(np.sqrt(np.clip(v/m,0,1))*255+.5,0,255).astype('u1')
def di(D,E): v=D/np.maximum(E,1e-4)[:,None]; l=np.linalg.norm(v,axis=1,keepdims=True); v=v/np.maximum(l,1); return np.clip(v*127,-127,127).astype('i1')
lum=np.stack([q(Lu,ML),q(To,MT),np.clip(AO*255,0,255).astype('u1'),np.full(tot,255,'u1')],1); a=di(DL,Lu); b=di(DT,To); z=np.zeros((tot,1),'i1'); a=np.hstack([a,z]); b=np.hstack([b,z])
morceaux=[]; o=0
def met(x):
    global o
    b_=x.tobytes(); r=o; morceaux.append(b_); o+=len(b_); p=(-o)%4; morceaux.append(b'\0'*p); o+=p; return r
n=len(P); H={'n':n,'ML':ML,'MT':MT,'G':G,'pe':72/32767.,'ue':24/32767.}
um=np.zeros_like(U)   # on ramène les uv près de zéro par groupes : inutile ici, l'amplitude reste sous 18
print('uv max',np.abs(U).max())
H['p']=met(np.hstack([np.round(P/H['pe']).astype('i2'),np.zeros((n,1),'i2')])); H['nn']=met(np.hstack([np.round(N*127).astype('i1'),np.zeros((n,1),'i1')])); H['u']=met(np.round(np.clip(U,-24,24)/H['ue']).astype('i2')); H['l']=met(lum[:n]); H['dl']=met(a[:n]); H['dt']=met(b[:n])
H['groupes']={}
for nom,k in {'mur':0,'pierre':1,'dalles':2,'verre':3,'ouest':4,'sol ouest':5,'noir':6,'voute':7,'nord':8,'sol nord':9,'est':10,'sol est':11,'os mur':12,'os tas':13}.items():
    t=T[M[T[:,0]]==k]
    if not len(t): continue
    H['groupes'][nom]=[met(t.astype('u4' if n>65535 else 'u2')),int(t.size)]
H['i32']=n>65535
g=lum[n:].reshape(G,G,4); H['g']=met(g); d1=(a[n:,:3].astype('i2')+128).clip(0,255).astype('u1'); d2=(b[n:,:3].astype('i2')+128).clip(0,255).astype('u1'); H['gd']=met(np.hstack([d2,d1[:,:1]]).reshape(G,G,4)); 
H['torches'],H['fenetres'],H['couloirs']=[json.load(open('lumieres.json'))[k] for k in('torches','fenetres','couloirs')]
S="/home/claude/cadeau-de-no-l-2026/assets/Le miroir de la Lune/salle.js"; open(S,'w').write('/* La grande salle : géométrie et éclairage calculés d\'avance (outils/niveau 2.5/salle : salle.py, eclaire.c, emballer.py) */\nwindow.SALLE25={tete:'+json.dumps(H)+',donnees:"'+base64.b64encode(b''.join(morceaux)).decode()+'"};\n')
import os; print(round(os.path.getsize(S)/1e6,2),'Mo')
