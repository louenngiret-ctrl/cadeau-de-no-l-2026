from pilote import *
J=Pilote('escalier',q=.5)
J.va("A.mode==='jeu'",n=300); J.im('haut'); J.va("h.pos.x>606",n=600,av=1); J.va(n=30,av=1); J.im('descente'); J.va("h.pos.x>613.7",n=900,av=1); J.va(n=5); J.js("()=>PIL.tape('KeyE')"); J.va(n=90,lire=False); J.im('statue'); J.va("A.mode==='jeu'",n=600); J.va("h.pos.x>622",n=900,av=1); J.va(n=20); J.im('milieu'); J.va("h.pos.x>634",n=900,av=1,court=1); J.im('nuit'); J.va("h.pos.x>641",n=900,av=1,court=1); J.va(n=60); J.im('bas'); J.fin()
