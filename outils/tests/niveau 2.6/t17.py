from pilote import *
J=Pilote('enquete',q=.5)
J.va("A.mode==='jeu'&&!N.pense.active",n=900); J.js("()=>{const N=N26;N.etat.boitesSorties=true;N.CH.ranger();N.lancer(N.SC.artefact(6),'histoire')}")
J.va("!N.pense.active",n=200); J.va("A.h.clip==='caresse'",n=2000); J.va(n=130); J.im('main'); J.va("A.chat.ronron",n=900); J.va(n=120); J.im('caresse')
J.va("N.etat.chapitre==='portail'&&N.SC.EN.ronde",n=900); J.va(n=280); J.im('monte')
J.va(n=120); J.im('contre'); J.va(n=170); J.im('large'); J.va(n=270); J.im('dos'); J.va("N.pense.active",n=900); J.va("!N.pense.active",n=900); J.va(n=260); J.im('entrent'); J.va(n=60); J.im('entrent2'); J.fin(c=3)
