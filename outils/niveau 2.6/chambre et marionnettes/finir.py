"""chambre, après tranches.py : tranches des battants plus claires, centre des tapis clairs (le pôle du maillage était noir)"""
import numpy as np,json,math,sys; sys.path.insert(0,'/home/claude/b26')
f='/home/claude/b26/cuit/chambre.npz'; Z=dict(np.load(f)); V=(.20,.034,.42)
for g in ('biblio g','biblio d'):
    for k in range(3):
        a=Z[f'A|{g}|{k}']; v,c=np.unique(a,return_counts=True); m=v[c.argmax()]; Z[f'A|{g}|{k}']=np.where(a==m,np.float32(V[k]),np.maximum(a,V[k]*.35)).astype(a.dtype)
A5=5.2; DIR=[(0,-1),(.70711,-.70711),(1,0),(.70711,.70711),(0,1),(-.70711,.70711),(-1,0),(-.70711,-.70711)]
def pt(k,s,d): ox,oz=DIR[k]; return (ox*A5-oz*s-ox*d,oz*A5+ox*s-oz*d)
P=Z['GA||p'].reshape(-1,3,3); W=Z['GA||w'].reshape(-1,3,2); H,L_=Z['A||0'].shape[:2]; n=14; B=np.array([(i/n,j/n,1-(i+j)/n) for i in range(n+1) for j in range(n+1-i)])
for k,s,d in ((5,.34,1.55),(2,1.35,1.45),(7,-.05,1.45)):
    x,z=pt(k,s,d); t=(np.hypot(P[...,0]-x,P[...,2]-z).max(1)<1.0)&(P[...,1].min(1)>.013)&(P[...,1].max(1)<.05); q=np.einsum('bk,tkc->tbc',B,P[t]).reshape(-1,3); w=np.einsum('bk,tkc->tbc',B,W[t]).reshape(-1,2)
    r=np.hypot(q[:,0]-x,q[:,2]-z); 
    for sens in ('direct','retourné'):
        j=np.clip((w[:,0]*L_).astype(int),0,L_-1); i=np.clip(((w[:,1] if sens=='direct' else 1-w[:,1])*H).astype(int),0,H-1); a=Z['A||0'][i,j]; print(k,t.sum(),sens,[round(float(a[(r>=r0)&(r<r0+.04)].mean()),3) for r0 in np.arange(0,.4,.04)])
    if k==5:
        j=np.clip((w[:,0]*L_).astype(int),0,L_-1); i=np.clip((w[:,1]*H).astype(int),0,H-1); D=np.full((H,L_),9.); np.minimum.at(D,(i,j),r); m=D<.17; cl=(D>.17)&(D<.32)
        for e in range(3): a=Z[f'A||{e}']; v=a[cl].mean(0); u=np.clip(D[m]/.17,0,1)**3; b=a[m]; a[m]=(np.maximum(b,v)); Z[f'A||{e}']=a
# le parquet sous la bibliothèque fermée était noir : il reçoit la lumière du parquet juste devant
N_=Z['GA||n'].reshape(-1,3,3); t=(np.abs(P[...,1]).max(1)<.004)&(N_[...,1].min(1)>.9)&(np.abs(P[...,0]).min(1)<1.2)&(P[...,2].max(1)>4.3); print('parquet',t.sum(),P[t].reshape(-1,3).min(0),P[t].reshape(-1,3).max(0)); n=500; B2=np.array([(i/n,j/n,1-(i+j)/n) for i in range(n+1) for j in range(n+1-i)]); q=np.einsum('bk,tkc->tbc',B2,P[t]).reshape(-1,3); w=np.einsum('bk,tkc->tbc',B2,W[t]).reshape(-1,2)
j=np.clip((w[:,0]*L_).astype(int),0,L_-1); i=np.clip((w[:,1]*H).astype(int),0,H-1); so=(np.abs(q[:,0])<1.12)&(q[:,2]>4.66); de=(np.abs(q[:,0])<.95)&(q[:,2]>4.35)&(q[:,2]<4.62)
for e in range(3): a=Z[f'A||{e}']; v=np.median(a[i[de],j[de]],0); print('sous la bibliothèque',a[i[so],j[so]].mean(),'devant',v); a[i[so],j[so]]=np.maximum(a[i[so],j[so]],v*.85); Z[f'A||{e}']=a
if '-ecrire' in sys.argv: np.savez(f,**Z)
