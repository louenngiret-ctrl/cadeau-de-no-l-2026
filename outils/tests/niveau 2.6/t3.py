from pilote import *
J=Pilote('armes',q=.5)
J.va(n=150); J.im('entree'); J.va("h.pos.x>33.4",av=1); J.va(n=30,lire=False); J.im('pensee'); J.va("A.mode!=='jeu'&&!N.pense.active",n=900,av=1); J.va(n=70); J.im('visiere'); J.va(n=60); J.im('surprise'); J.va("CO.actif",n=900); J.im('combat')
for i in range(3): J.va(n=70,bat=1); J.im('combat')
J.va("N.SC.k2pret",n=1500,bat=1); J.va(n=60,bat=1); J.im('second'); print(J.va("!CO.actif",n=4000,bat=1)); J.im('fin'); J.va(n=200); J.im('apres'); J.fin()
