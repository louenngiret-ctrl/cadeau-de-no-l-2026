from pilote import *
J=Pilote('enquete',q=.4); E="()=>PIL.tape('KeyE')"
J.va("A.mode==='jeu'&&!N.pense.active",n=900); J.va(n=60)
def vers(nom,cap=1):
    r=J.js("(n)=>0") if 0 else J.p.evaluate("(n)=>{const A=N26.A,q=A.points.find(p=>p.nom===n&&(!p.si||p.si()));if(!q)return 'absent '+A.points.filter(p=>!p.si||p.si()).map(p=>p.nom).join(',');A.h.pos.x=q.x;A.h.pos.z=q.z;jeu.pas(12);const p=A.proche();return n+' -> '+(p&&p.nom)}",nom); print(r)
for nom in ('vitrine','carnet dessins','facture','photo','armoire'):
    vers(nom); J.js(E); J.va(n=70,lire=False); J.im(nom); J.va("N.CH.fiche",n=1500); J.va(n=60,lire=False); J.im('fiche'); J.va("A.mode==='jeu'&&!N.pense.active",n=1500); J.va(n=30)
print(J.etat()['e']['indices']); J.js("()=>PIL.tape('Tab')"); J.va(n=40); J.im('carnet')
def choisir(c):
    for _ in range(6):
        k=J.js("()=>N26.etat.indices[0]") ; 
        break
# choisir les fiches par clavier : vitrine est 0, dessin 1, facture 2
J.js(E); J.va(n=10); J.js("()=>PIL.tape('ArrowRight')"); J.va(n=8); J.js(E); J.va(n=60,lire=False); J.im('deduction 1'); J.va("!N.pense.active&&N.etat.deductions===1",n=600); J.va(n=20); J.im('question 2'); J.js("()=>PIL.tape('ArrowLeft')"); J.va(n=8); J.js(E); J.va(n=8); J.js("()=>PIL.tape('ArrowRight')"); J.va(n=8); J.js("()=>PIL.tape('ArrowRight')"); J.va(n=8); J.js(E); J.va("N.etat.deductions===2",n=300); J.va("A.mode==='jeu'&&!N.pense.active&&!N.panneau",n=900); J.va(n=30)
vers('sortir'); J.js(E); J.va("N.etat.boitesSorties",n=600); J.va(n=90); J.im('boites'); J.va("A.mode==='jeu'&&!N.pense.active",n=900); J.va(n=30); vers('table boites'); J.js(E); J.va(n=60); J.im('choix')
J.js(E); J.va(n=70,lire=False); J.im('ouvre'); J.va("!N.pense.active",n=600); J.va(n=60)
while J.js("()=>N26.CH.boite")!=6: J.js("()=>PIL.tape('ArrowRight')"); J.va(n=20)
J.im('arc'); J.js(E); J.va("N.panneau&&N.panneau.nom==='molettes'&&!N.pense.active",n=900); J.va(n=40)
for i in range(3): J.js("()=>PIL.tape('ArrowUp')"); J.va(n=8)
J.js("()=>PIL.tape('ArrowRight')"); J.va(n=8)
for i in range(5): J.js("()=>PIL.tape('ArrowUp')"); J.va(n=8)
J.im('molettes'); J.js("()=>PIL.tape('Enter')"); J.va(n=60); J.im('ouvert'); print(J.etat()['e']); J.fin(c=3)
