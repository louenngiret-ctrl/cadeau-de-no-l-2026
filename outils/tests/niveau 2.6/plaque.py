from pilote import *
J=Pilote('chambre',q=1)
J.va("A.mode==='jeu'",n=20); J.js("()=>{ N26.passer&&N26.passer(); }"); J.va("A.mode==='jeu'",n=900); J.js("()=>{N26.arreterFils();N26.lancer(N26.SC.fenetre(),'histoire')}"); J.va("N.SC.EN.facade&&N.SC.EN.facade.visible",n=900); J.va(n=60); J.im('dehors'); J.va(n=160); J.im('recul')
C="()=>{const N=N26;N.bandes=0;const O=[800,16,-11.6],Z=O[2]-5.62;N.cam.couper([O[0],O[1]+2.3,Z-5.0],[O[0],O[1]+%s,Z],%s);N.cam.poser(N.S.cam)}"
J.js(C%('1.75','34')); J.grande('/tmp/jeu fin.png'); J.js(C%('2.1','40')); J.grande('/home/claude/b26/dehors/plaque.png'); J.fin(c=1)
