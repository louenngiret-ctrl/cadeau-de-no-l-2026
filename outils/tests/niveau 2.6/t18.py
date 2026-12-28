from pilote import *
J=Pilote('trone',q=.5)
J.va("A.mode==='jeu'",n=300); J.im('entree'); J.va("h.pos.x>655",n=900,av=1); J.va(n=30); J.im('nef')
J.va("A.mode!=='jeu'",n=2400,av=1); J.va(n=90); J.im('avance'); J.va("N.SC.EN&&h.pos.z>1.2",n=900); J.va(n=60); J.im('monte'); J.va("h.pos.z>2.5",n=900); J.va(n=60); J.im('nom'); J.va("N.pense.active",n=900,lire=False); J.va(n=60,lire=False); J.im('pensee')
J.va("CO.actif",n=3400); J.im('gardes'); J.va(n=200,bat=1); J.im('combat'); J.va(n=300,bat=1); J.im('combat2'); print(J.va("!CO.actif",n=6000,bat=1)); J.va(n=110); J.im('genou'); J.va("A.mode==='jeu'",n=1500); J.im('apres')
J.va(n=200); J.im('chat'); J.va("A.mode!=='jeu'",n=1500,av=1); J.va(n=100); J.im('suite'); J.va("A.zone.nom==='tour'||A.mode==='tour'",n=2400,av=1); J.va(n=60); J.im('tour'); J.fin(c=3)
