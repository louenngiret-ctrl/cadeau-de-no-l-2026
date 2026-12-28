from pilote import *
J=Pilote('ascenseurs',q=.75); J.va("A.mode==='jeu'",n=900); r=J.va("A.proche&&A.proche()&&A.proche().nom==='porte du chat'",n=600,av=1); print(r); J.va(n=6); J.im('porte'); J.js("()=>PIL.tape('KeyE')")
J.va(n=300); J.va("A.mode==='jeu'",n=900); J.va(n=40); J.im('ouvert'); J.js("()=>PIL.tape('KeyE')")
for i in range(24):
    J.va(n=60); e=J.im('%d'%i)
    if e['zone']=='remparts' and J.js("()=>N26.A.mode==='jeu'"): break
print(J.js("()=>JSON.stringify([N26.etat.chapitre,N26.A.zone.nom,N26.temps])")); J.fin('/tmp/f1.jpg',5)
