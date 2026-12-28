"""la fin de l'escalier et la porte cachée, comme on les voit en jouant"""
import sys; from pilote import *
J=Pilote('tour',q=.8); L=[]
def im(n): f=f'/tmp/e {n}.jpg'; J.image(f); L.append(f)
J.va("A.mode==='jeu'",n=900); J.p.evaluate("()=>{ const CH=N26.CH; CH.s=CH.finTour-4.5; }"); J.va(n=30); im('a')
J.p.evaluate("()=>{ const CH=N26.CH; CH.s=CH.finTour-1.2; }"); J.va(n=30); im('b')
J.va("N26.CH.s>N26.CH.finTour+0.9",n=400,av=1); im('c')
# regards libres depuis le palier : gauche, droite, haut
for i,(c,q) in enumerate((([800,17.55,-3.0],[798.2,16.6,-1.2]),([800.2,17.55,-4.4],[801.2,16.4,-1.6]),([800,17.55,-3.2],[800,16.7,-7.6]),([800,17.6,-5.0],[800,17.3,-0.5]))):
    J.p.evaluate("([c,q])=>{ N26.A.lacher(); N26.CH.mode='libre'; N26.cam.couper(c,q,58); N26.A.h.p.visible=false; }",[c,q]); J.p.evaluate("()=>{ N26.S.lumiere('tour',2,.6,0); N26.A.h.p.visible=false; jeu.pas(2); }"); im('v%d'%i)
J.p.evaluate("()=>{ N26.A.h.p.visible=true; N26.A.prendre(); N26.CH.mode='tour'; }"); J.va("N26.CH.M.biblioC===1",n=900,av=1); 
for k in range(4): J.va(n=45); im('o%d'%k)
print([e for e in J.err if '404' not in e][:5]); J.fermer(); planche(L,sys.argv[1],3)
