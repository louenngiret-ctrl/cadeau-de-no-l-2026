from pilote import *
J=Pilote('cachots',q=.7); J.va("A.mode==='jeu'",n=900); J.va("h.pos.x>76.2",n=2500,av=1); J.va(n=20); J.im('arrive')
VISE="""()=>{ const N=N26,q=N.A.cibles.find(c=>c.genre==='lune'),e=N.S.ecran(q.p); N.E.souris.x=e.x; N.E.souris.y=e.y; N.E.souris.vue=true; return [e.x,e.y]; }"""
print(J.js(VISE)); J.js("()=>jeu.presse('Souris2')")
for i in range(4): J.js(VISE); J.js("()=>jeu.pas(16)"); J.im('miroir')
J.js(VISE); J.js("()=>jeu.pas(60)"); J.js("()=>jeu.relache('Souris2')"); J.im('brise')
for i in range(6): J.va(n=45); J.im('suite')
r=J.va("N.etat.secondaires.includes('Secondaire n°2')",n=900); print(r,J.js("()=>JSON.stringify(MSG)")); J.va(n=40); J.im('pris'); J.va(n=160); J.im('apres'); J.va("A.mode==='jeu'",n=600); J.va("h.pos.x>82",n=600,av=1); J.im('repart'); J.fin('/tmp/d1.jpg',4)
