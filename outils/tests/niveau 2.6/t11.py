from pilote import *
J=Pilote('tour',q=.4)
J.va(n=60); J.im('bas'); J.va("N.CH.s>9",n=900,av=1); J.im('monte'); J.va("A.mode!=='jeu'",n=2400,av=1,court=1); J.va(n=120); J.im('palier'); J.va("A.zone.nom==='chambre'",n=1500); J.va(n=100); J.im('general')
for n in ('lit','biblio','bureau','coiffeuse','fenetre','portrait','vitrine','elle'): J.va(n=172); J.im(n)
J.va("A.mode==='jeu'",n=600); J.va(n=60); J.im('jeu'); J.js("()=>{N26.CH.yaw=0.8}"); J.va(n=90,av=1); J.im('marche'); J.fin()
