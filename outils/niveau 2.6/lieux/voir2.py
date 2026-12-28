import sys; sys.path.insert(0,'/home/claude/b26'); from kit import *; import glob
L=Lieu('voir',1); D='/home/claude/src/ph/chambre/'; F=sorted(glob.glob(D+'*/1k/*.gltf')); X=[(os.path.basename(f)[:-8],f) for f in F]+[(n,L3+n+'.glb') for n in ('golden-crown','old-lamp-free','comet-seeker','verriere','fenetre medievale','observatory_window_frame','stylized-medieval-window','steampunk-window')]
for i,(n,f) in enumerate(X):
    try:
        L.modele(n,f); t=list(L.cache[n]['taille']); e=1.5/max(t); L.poser(n,(i%11)*1.9,-(i//11)*2.2,0,180-25,e); print(i,n,[round(v,2) for v in t],sum(len(p.vertices)-2 for p in L.cache[n].data.polygons))
    except Exception as ex: print('RATE',n,ex)
L.S.append(dict(f=lambda u,v:(20-22*u,-6+9*v,2),w=22,h=9,nu=1,nv=1,m=('marbre',(.3,.3,.35)),uv0=(0,0),d=1,t=False,g='',uvw=None)); L.batir(256); L.ciel(.6); L.lampe(0,9,3,-14,5200,4,forme='AREA',l2=4,vers=(9,-2,0))
L.photo('/tmp/meu.jpg',(9.3,-1.6,-30),(9.3,-1.7,0),fov=15.5,w=1900,h=760,spp=20,expo=-.6)
