"""Lumière calculée d'avance : plan.js → lumiere.c → trois images WebP sans perte (assets/Le refuge de la déesse)."""
import json,subprocess,numpy as np,os,struct,sys
from PIL import Image
ici=os.path.dirname(os.path.abspath(__file__)); dep=os.path.join(ici,'..','..'); niv=os.path.join(dep,"niveaux","3.6 Le refuge de la déesse"); ass=os.path.join(dep,"assets","Le refuge de la déesse")
js="require(process.argv[1].replace('plan.js','habillage.js')); require(process.argv[1]); const P=PLAN36.construire(); process.stdout.write(JSON.stringify({V:PLAN36.VOL,o:P.opaques,l:P.lampes}))"
d=json.loads(subprocess.run(['node','-e',js,os.path.abspath(os.path.join(niv,'plan.js'))],capture_output=True,check=True).stdout); V=d['V']; t='/tmp/lum36'; os.makedirs(t,exist_ok=True)
with open(t+'/in.bin','wb') as f:
    f.write(np.array([V['x0'],V['y0'],V['z0'],V['pas'],V['nx'],V['ny'],V['nz'],len(d['o']),len(d['l']),0],np.float32).tobytes()); f.write(np.array(d['o'],np.float32).tobytes()); f.write(np.array([[l['x'],l['y'],l['z'],l['i'],l['g'],l.get('large',0)] for l in d['l']],np.float32).tobytes())
if '-r' not in sys.argv: subprocess.run(['gcc','-O3','-march=native','-ffast-math','-o',t+'/lum',ici+'/lumiere.c','-lm'],check=True); subprocess.run([t+'/lum',t+'/in.bin',t+'/out.bin'],check=True)
nx,ny,nz=V['nx'],V['ny'],V['nz']; N=nx*ny*nz; a=np.fromfile(t+'/out.bin',np.float32); E=a[:N*8].reshape(ny,nz,nx,2,4); ao=a[N*8:].reshape(ny,nz,nx)
MX=[14.0,14.0]; col=6; lig=-(-ny//col)
def planche(A):
    o=np.zeros((lig*nz,col*nx)+A.shape[3:],np.uint8)
    for j in range(ny): o[(j//col)*nz:(j//col)*nz+nz,(j%col)*nx:(j%col)*nx+nx]=A[j]
    return o
def u8(x): return np.clip(np.round(x*255),0,255).astype(np.uint8)
e=E[...,0]; dr=E[...,1:]/np.maximum(e[...,None],1e-5)
for g in (0,1): print('groupe',g,'médiane',np.median(e[...,g][e[...,g]>0]),'99 %',np.percentile(e[...,g],99),'max',e[...,g].max())
im=[planche(u8(dr[...,0,:]*.5+.5)),planche(u8(dr[...,1,:]*.5+.5)),planche(np.stack([u8((e[...,0]/MX[0])**.4),u8((e[...,1]/MX[1])**.4),u8(ao)],-1))]
for n,i in zip(('lumiere dir a','lumiere dir b','lumiere force'),im): p=os.path.join(ass,n+'.webp'); Image.fromarray(i).save(p,lossless=True,quality=100,method=4); print(n,i.shape,os.path.getsize(p)//1024,'Ko')
