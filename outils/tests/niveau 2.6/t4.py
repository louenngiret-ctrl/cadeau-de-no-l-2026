from pilote import *
J=Pilote('cachots',q=.5)
J.va(n=60); J.im('entree'); J.va("h.pos.x>60",av=1,court=1); J.im('couloir'); J.va("A.mode!=='jeu'",n=900,av=1); J.va(n=150); J.im('hauteur'); J.va("A.mode==='jeu'",n=900); J.va(n=40); J.im('jeu')
for i in range(6):
    J.va(f"h.pos.x>{65.6+2.9*i}",n=900,av=1); J.va(n=8); J.js("()=>PIL.tape('KeyE')"); J.va(n=70,lire=False); J.im('cellule'); J.va("A.mode==='jeu'&&!N.pense.active",n=900); J.va(n=30)
J.js("()=>jeu.presse('Souris2')"); J.va(n=70); J.im('miroir'); J.va("N.etat.secondaires.length",n=400); J.js("()=>jeu.relache('Souris2')"); J.va(n=30); J.im('tresor'); J.va("A.mode==='jeu'",n=900); J.va("A.mode!=='jeu'",n=900,av=1); J.fin()
