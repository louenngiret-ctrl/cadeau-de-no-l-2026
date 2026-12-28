# aperçu rapide d'un lieu, sans calcul de lumière complet : apercu.py lieu module sortie spp x1 x2 … (vue de côté) ou « x,y,z>x,y,z>fov »
import sys,importlib; sys.path.insert(0,'/home/claude/b26'); from kit import *
nom,mod,out,spp=sys.argv[1:5]; L=getattr(importlib.import_module(mod),nom)(); L.S=[q for q in L.S if q['g']!='proche']; L.batir(1024); y0=0
from PIL import Image
P=[]
for i,a in enumerate(sys.argv[5:]):
    f=f'/tmp/ap_{nom}_{i}.jpg'
    if '>' in a: p,v,fov=a.split('>'); L.photo(f,tuple(map(float,p.split(','))),tuple(map(float,v.split(','))),float(fov),w=800,h=450,spp=int(spp),**({'couleurs':((1,.70,.42),(.55,.72,1),(1,.5,.2)),'expo':-.35} if nom=='chambre' else {}))
    else:
        q=a.split(','); x=float(q[0]); y=float(q[1]) if len(q)>1 else 0; z=float(q[2]) if len(q)>2 else 1; L.photo(f,(x,y+1.98/z**.5,-13.5),(x,y+1.98/z**.5,0),22.5/z,w=800,h=450,spp=int(spp))
    P.append(f)
n=2 if len(P)>1 else 1; ims=[Image.open(f) for f in P]; W=Image.new('RGB',(800*n,450*((len(P)+n-1)//n)))
for i,m in enumerate(ims): W.paste(m,(800*(i%n),450*(i//n)))
W.save(out,quality=86)
