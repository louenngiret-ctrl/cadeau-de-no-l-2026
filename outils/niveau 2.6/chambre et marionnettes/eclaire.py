# le tapis de lune et le plafond étoilé avaient leurs normales à l'envers : on leur rend la lumière des sondes, au bon côté
import numpy as np,json
f='/home/claude/b26/cuit/chambre.npz'; Z=dict(np.load(f)); I=json.loads(str(Z['info'])); S=I['sondes']; print(S); v=Z['GO||v']; p=Z['GO||p']; n=Z['GO||n'].copy(); mi=Z['GO||mi']; mats=I['objets']['']['mats']
pr=np.array([m['tex']=='props props png' or (m['tex'] or '').startswith('props') for m in mats])[mi].repeat(3); r=np.hypot(p[:,0],p[:,2]); tap=pr&(np.abs(p[:,1]-.012)<.0015)&(r<1.96); pla=pr&(p[:,1]>4.4)&(np.abs(n[:,1])>.98); print('tapis',tap.sum()//3,'plafond',pla.sum()//3,p[pla].min(0),p[pla].max(0))
def sonde(k,P,d):
    a=np.maximum(0,np.nan_to_num(Z[f'S||{k}'])).reshape(S['nz'],S['ny'],S['nx'],6)[...,d]; x=np.clip((P[:,0]-S['x0'])/S['dx'],0,S['nx']-1.001); y=np.clip((P[:,1]-S['y0'])/S['dy'],0,S['ny']-1.001); z=np.clip((P[:,2]-S['z0'])/S['dz'],0,S['nz']-1.001); i,j,l=x.astype(int),y.astype(int),z.astype(int); u,w,t=x-i,y-j,z-l; o=0
    for a1 in (0,1):
        for b1 in (0,1):
            for c1 in (0,1): o=o+a[l+c1,j+b1,i+a1]*(u if a1 else 1-u)*(w if b1 else 1-w)*(t if c1 else 1-t)
    return o
for k in range(3):
    c=Z[f'O||{k}']; 
    for m,d,y in ((tap,2,.25),(pla,3,None)):
        q=np.unique(v[m]); P=np.zeros((v.max()+1,3)); P[v]=p; Q=P[q].copy(); Q[:,1]=y if y else Q[:,1]-.25; s=sonde(k,Q,d)
        if d==2: # l'ombre sous la table
            e=np.maximum(np.abs(Q[:,0])-.62,np.abs(Q[:,2])-.60); s=s*(.42+.58*np.clip((e+.12)/.34,0,1)**1.2)
        print(k,d,'avant',c[q].mean().round(4),'après',s.mean().round(4)); c[q]=s
n[tap]=(0,1,0); n[pla]=(0,-1,0); Z['GO||n']=n; np.savez(f,**Z)
# le service à thé (retour de Louenn, 14 h 41) : il débordait du guéridon ; plateau élargi, chaque tasse sur sa soucoupe, la théière et le sucrier sur leur assiette
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
f='/home/claude/b26/cuit/chambre.npz'; Z=dict(np.load(f)); p=Z['GO||p'].copy(); mm=mi.repeat(3); est=lambda n:np.array([bool(m['tex']) and n in m['tex'] for m in mats])[mm]
s=est('service tea set'); P=p[s]; k=np.round(P*2000).astype(np.int64); u,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.ravel(); T=inv.reshape(-1,3); g=coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),shape=(len(u),len(u))); nc,la=connected_components(g,False); C=np.array([(u[la==c].min(0)+u[la==c].max(0))/4000 for c in range(nc)])
t=est('gueridon'); G=(p[t].min(0)+p[t].max(0))/2; cx,cz=G[0],G[2]
if np.ptp(p[t][:,0])<.45:
    p[t]=np.stack([cx+(p[t][:,0]-cx)*1.72,p[t][:,1],cz+(p[t][:,2]-cz)*1.72],1)
    B=[(0,(1,2),(-.105,-.11),1),(3,(4,5),(.145,-.10),4),(6,(7,),(-.095,.155),7),(8,(9,),(.125,.135),9)]   # soucoupe, ce qu'elle porte, place, pièce qui donne le centre
    lab=la[inv]
    for so_,po,(dx,dz),ce in B:
        for c in (so_,)+po: q=lab==c; o=C[so_] if c==so_ else C[ce]; P[q]+=np.array([cx+dx-o[0],0 if c==so_ else .006,cz+dz-o[2]],np.float32)
    p[s]=P; Z['GO||p']=p.astype(np.float32); np.savez(f,**Z); print('service rangé',P.min(0).round(2),P.max(0).round(2))
# le chaudron près de la cheminée : ses fleurs en boules partent (elles faisaient jouet)
Z=dict(np.load(f)); p=Z['GO||p']; mm=Z['GO||mi'].repeat(3); q=np.array([(m['tex'] or '').startswith('props') for m in mats])[mm]; t3=q.reshape(-1,3).all(1); c=p.reshape(-1,3,3).mean(1); ch=np.array([bool(m['tex']) and ('chaudron' in m['tex'] or 'cauldron' in m['tex'].lower()) for m in mats])[Z['GO||mi']]
if ch.any():
    o=(c[ch].min(0)+c[ch].max(0))/2; y1=c[ch].max(0)[1]; z=t3&(np.hypot(c[:,0]-o[0],c[:,2]-o[2])<.62)&(c[:,1]>y1-.34)&(c[:,1]<y1+1.0); print('chaudron',o.round(2),'triangles retirés',z.sum()); garde=~z; g3=garde.repeat(3)
    for k in ('p','n','u','v'): Z['GO||'+k]=Z['GO||'+k][g3]
    Z['GO||mi']=Z['GO||mi'][garde]; np.savez(f,**Z)
