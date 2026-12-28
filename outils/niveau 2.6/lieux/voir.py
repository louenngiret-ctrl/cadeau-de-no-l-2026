import sys; sys.path.insert(0,'/home/claude/b26'); from kit import *
# voir.py sortie clé=fichier[:h] … : les modèles côte à côte, de face et de trois quarts
L=Lieu('voir',1); x=0; T=[]
for i,a in enumerate(sys.argv[2:]):
    n,f=a.split('=',1); L.modele(n,f,h=2.0 if True else None); w=max(L.cache[n]['taille'][0],L.cache[n]['taille'][1]); L.poser(n,x+w/2,0,0,180); L.poser(n,x+w/2,-2.6,0,140); print(n,[round(v,2) for v in L.cache[n]['taille']],[m.name for m in L.cache[n].data.materials][:6]); x+=w+.3
L.sol(-1,x+1,-3,3,'dalles',y=-2.61); L.batir(256); L.ciel(.5); L.lampe(0,x/2,3,-9,2600,3,forme='AREA',l2=3,vers=(x/2,0,0)); L.lampe(1,x+3,4,-5,900,1,forme='AREA',l2=1,vers=(x/2,0,0))
L.photo(sys.argv[1],(x/2,-.2,-15),(x/2,-.25,0),fov=22,w=1500,h=int(1500*5/(x+1)) if x>7 else 1000,spp=24,expo=-.5)
