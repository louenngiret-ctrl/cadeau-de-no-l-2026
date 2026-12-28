from pilote import *
J=Pilote('journal',q=.4)
J.va(n=120); J.im('pousse'); J.va(n=110); J.im('pousse2'); J.va("N.dialogue",n=600); J.va(n=20,lire=False); J.im('quoi'); J.va("A.mode==='jeu'",n=600); J.im('jeu')
print(J.js("()=>{const A=N26.A,q=A.points.find(p=>p.nom==='carnet');A.h.pos.x=q.x-0.6;A.h.pos.z=q.z+0.3;return A.proche()&&A.proche().nom}")); J.va(n=30); J.js("()=>PIL.tape('KeyE')"); J.va("N.dialogue",n=600); J.va(n=30,lire=False); J.im('carnet2'); J.va("!N.dialogue",n=600); J.va(n=90); J.im('couverture'); J.va("N.dialogue",n=600); J.va(n=30,lire=False); J.im('carnet3'); J.va("N.dialogue&&N.dialogue.i===2",n=600); J.va(n=40,lire=False); J.im('surprise'); J.va("N.dialogue&&N.dialogue.i===3",n=600); J.va(n=40,lire=False); J.im('chat'); J.va("N.JO.ouvert",n=1200); J.va(n=240); J.im('page1')
def page():
    for _ in range(60):
        J.js("()=>PIL.tape('ArrowDown')"); J.va(n=14,lire=False)
        if J.js("()=>N26.pense.active||N26.JO.mode==='colle'||!N26.JO.ouvert"): break
page(); J.im('reaction1'); J.va("!N.pense.active",n=900)
for k in range(5):
    J.va("N.JO.aC===1",n=600); J.va(n=60); page(); J.im('reaction'); J.va("!N.pense.active",n=1900)
J.va("N.JO.mode==='colle'",n=600); J.va(n=30); J.im('colle'); J.js("()=>jeu.presse('ArrowLeft')"); J.va(n=140); J.js("()=>jeu.relache('ArrowLeft')"); J.va("N.JO.aC===1",n=600); J.va(n=200); J.im('131'); page(); J.va(n=60,lire=False); J.im('fin lecture'); print(J.etat()['e']); J.fin()
