from pilote import *
J=Pilote('debut',q=.6,fichier='file:///home/claude/uf/niveau.html?scene=chambre'); J.va("A.mode==='jeu'",n=900); J.js("()=>{N26.arreterFils();N26.SC.prechargerFilm();N26.lancer(N26.SC.fenetre(),'histoire')}"); J.p.wait_for_timeout(3000); print(J.js("()=>JSON.stringify([N26.SC.film.pret,N26.SC.film.rate,N26.SC.film.v.videoWidth,N26.SC.film.v.duration])"))
J.va("N.video",n=2500); print('film',J.js("()=>!!N26.video"),J.js("()=>N26.SC.film.t")); 
for t in (20,60,400,700): J.va(n=t); J.p.wait_for_timeout(900); J.va(n=1); J.im(str(t))
J.fin('/tmp/u2.jpg',2)
