from pilote import *
J=Pilote('enquete',q=.75); E="()=>PIL.tape('KeyE')"; J.va("A.mode==='jeu'&&!N.pense.active",n=900)
J.js("()=>{const N=N26,e=N.etat;e.indices=['vitrine','dessin','facture','photo','boites'];e.deductions=2;e.boitesSorties=true;N.CH.ranger();N.A.points=N.CH.points();N.lancer(N.CH.choisirBoite(),'examen')}"); J.va(n=60)
for i in range(6):
    if J.js("()=>N26.CH.boite")==6: break
    J.js("()=>PIL.tape('%s')"%('ArrowDown' if i%2==0 else 'ArrowRight')); J.va(n=20)
print('boite',J.js("()=>N26.CH.boite")); J.im('arc'); J.js(E); J.va("N.panneau&&N.panneau.nom==='molettes'&&!N.pense.active",n=900); J.va(n=40); J.js("()=>PIL.tape('KeyE')"); J.va(n=60,lire=False); J.im('mauvais'); J.va("!N.pense.active",n=400); J.va(n=30)
for i in range(3): J.js("()=>PIL.tape('ArrowUp')"); J.va(n=8)
J.js("()=>PIL.tape('ArrowRight')"); J.va(n=8)
for i in range(5): J.js("()=>PIL.tape('ArrowUp')"); J.va(n=8)
J.im('molettes'); J.js("()=>PIL.tape('Enter')"); J.va(n=50); J.im('ouvre')
import sys
for i in range(44):
    J.va(n=70); e=J.im('f%d'%i)
    if J.js("()=>!!N26.fin"): J.va(n=90); J.im('fin'); break
print(J.js("()=>JSON.stringify([N26.etat.principal,N26.etat.chapitre,!!N26.fin,window.MSG])")); J.fin('/tmp/e2.jpg',6)
