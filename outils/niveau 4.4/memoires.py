# Les souvenirs éparpillés : objets des anciens niveaux, pétrifiés (même format que les ruines)
import json,re,base64,numpy as np,sys
A='/home/claude/depot/assets/Le miroir de la Lune/'
def lire(f):
    s=open(A+f).read(); h=json.loads(re.search(r'tete:(\{.*?\}),\s*donnees',s,re.S).group(1)); d=base64.b64decode(re.search(r'donnees:"([^"]+)"',s).group(1)); return h,d
for f,noms in (('modeles.js',{'statue':2.6,'coffre':1.6,'cavalier':3.2,'dame':3.4,'roi':3.6,'taureau':2.4,'tonneau':1.5}),('decor.js',{'buste':3.0})):
    h,d=lire(f)
    for n,e in noms.items():
        k=h[n]; q=np.frombuffer(d,'<u2',k['n']*3,k['p']).reshape(-1,3)/65535; P=(np.array(k['mn'])+(np.array(k['mx'])-k['mn'])*q)*e; N=np.frombuffer(d,'i1',k['n']*4,k['nn']).reshape(-1,4)[:,:3]/127.; I=np.frombuffer(d,'<u4' if k['i32'] else '<u2',k['ni'],k['i']).reshape(-1,3); P[:,1]-=P[:,1].min(); 
        c=P.mean(0); r=(P-c); y=(P[:,1]-P[:,1].min())/max(1e-3,np.ptp(P[:,1])); ao=np.clip(.55+.45*y+.15*(np.einsum('ij,ij->i',N,r/np.linalg.norm(r,axis=1)[:,None])),.35,1); np.savez(f'/home/claude/n44/monde/{n}.npz',P=P,N=N,ao=ao,I=I); print(n,len(P),len(I),P.min(0).round(2),P.max(0).round(2))
