from pilote import *
J=Pilote('chambre',q=.4)
J.va("A.zone&&A.zone.nom==='chambre'",n=1500); J.va(n=100); J.im('general')
for n in ('lit','biblio','bureau','coiffeuse','fenetre','portrait','vitrine','elle'): J.va(n=172); J.im(n)
J.va("A.mode==='jeu'",n=600); J.va(n=60); J.im('jeu'); J.js("()=>{N26.CH.yaw=0.8}"); J.va(n=90,av=1); J.im('marche'); J.fin(c=3)
