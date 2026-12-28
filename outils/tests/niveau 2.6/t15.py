from pilote import *
J=Pilote('enquete',q=.4)
J.va("A.mode==='jeu'&&!N.pense.active",n=900); J.js("()=>{const N=N26;N.etat.boitesSorties=true;N.CH.ranger();N.lancer(N.SC.artefact(6),'histoire')}")
J.va("!N.pense.active",n=200); J.va(n=100); J.im('boite'); J.va(n=170); J.im('monte'); J.va(n=170); J.im('face'); J.va(n=130); J.im('bandeau'); J.va(n=200); J.im('gros plan'); J.va("A.h.clip==='genou'",n=600); J.va(n=130); J.im('main'); J.va("A.chat.ronron",n=900); J.va(n=120); J.im('caresse')
J.va("N.etat.chapitre==='portail'&&N.SC.EN.ronde",n=900); J.va(n=60); J.im('vibre')
for n in ('monte','monte2'): J.va(n=110); J.im(n)
J.va(n=120); J.im('contre'); J.va(n=170); J.im('large'); J.va(n=130); J.im('large2'); J.va(n=140); J.im('dos'); J.va("N.pense.active",n=900); J.im('pensee'); J.va("!N.pense.active",n=900); J.va(n=70); J.im('signe'); J.va(n=190); J.im('entrent'); J.va(n=130); J.im('entrent2'); J.va("N.voile>=0.99",n=600); J.va("N.voile<0.05",n=600); J.va(n=60); J.im('vide'); J.va(n=230); J.im('page'); J.va(n=170); J.im('page vide'); J.va("N.fin",n=900); J.va(n=90); J.im('fin'); print(J.etat()['e']); J.fin(c=3)
