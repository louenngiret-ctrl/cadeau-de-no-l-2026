from pilote import *
for sc,x,nom in (('cachots',80.2,'Secondaire n°2'),('remparts',420.4,'Secondaire n°3')):
    J=Pilote(sc,q=.4); J.va("A.mode==='jeu'",n=900); J.va(f"h.pos.x>{x}",n=2500,av=1); J.va(n=8); J.im('avant'); J.js("()=>PIL.tape('KeyE')"); r=J.va(f"N.etat.secondaires.includes('{nom}')",n=900); J.va(n=50); J.im('pris'); print(nom,r,J.js("()=>JSON.stringify(MSG)")); J.fin(f'/tmp/tr {sc}.jpg')
