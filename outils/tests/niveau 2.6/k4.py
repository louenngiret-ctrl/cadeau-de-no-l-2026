"""tour de la chambre : k4.py sortie [vues] ; caméra libre aux huit murs + vues d'ensemble"""
import sys; from pilote import *
J=Pilote('enquete',q=.75); J.va("A.mode==='jeu'",n=1500); L=[]
J.p.evaluate("()=>{ N26.pense.toutPasser(); N26.arreterFils(); N26.A.lacher(); N26.hudC=0; N26.bandesC=0; N26.aide=0; N26.A.annonces=[]; N26.CH.mode='libre'; N26.A.points=[]; N26.A.h.p.visible=false; }")
V=eval(sys.argv[2]) if len(sys.argv)>2 else [((3.6,1.9,3.6),(-1.5,1.1,-1.8),58),((-3.6,1.9,-3.2),(1.6,1.1,2.2),58)]+[None]*8
D=[(0,-1),(.70711,-.70711),(1,0),(.70711,.70711),(0,1),(-.70711,.70711),(-1,0),(-.70711,-.70711)]
for i,v in enumerate(V):
    if v is None: ox,oz=D[i-2]; v=((-ox*1.6,1.65,-oz*1.6),(ox*5,1.35,oz*5),50)
    p,c,f=v; O=(800,16,-11.6); J.p.evaluate("([p,c,f])=>{ N26.cam.couper(p,c,f); N26.cam.souffle=0; }",[[a+b for a,b in zip(p,O)],[a+b for a,b in zip(c,O)],f]); J.p.evaluate("()=>{ N26.A.h.p.visible=false; jeu.pas(3); }"); g=f'/tmp/k v{i}.jpg'; J.image(g); L.append(g)
print([e for e in J.err if '404' not in e][:5]); J.fermer(); planche(L,sys.argv[1],3 if len(L)>4 else 2)
