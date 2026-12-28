"""défaite, reprise avec une vie de plus, M dans les scènes, pause, image par seconde irrégulière"""
from pilote import *
J=Pilote('armes',q=.4)
J.va("CO.actif",n=3000,av=1); print('combat'); J.js("()=>{N26.dieu=false}")
r=J.va("h.vie<=0||N.etat.morts>0||A.mode==='mort'",n=6000,bat=0); print(r,J.js("()=>[N26.A.h.vie,N26.A.mode,N26.etat.morts]")); J.va(n=60); J.im('chute'); J.va("CO.actif&&A.mode==='jeu'&&h.vie>0",n=2500); J.im('reprise'); print(J.js("()=>[N26.A.h.vie,N26.A.mode,N26.etat.morts]"))
# pause
J.js("()=>jeu.presse('Escape')"); J.va(n=20); J.js("()=>jeu.relache('Escape')"); J.va(n=20); J.im('pause'); J.js("()=>jeu.presse('Escape')"); J.va(n=4); J.js("()=>jeu.relache('Escape')"); J.va(n=20)
# le combat à 25 images par seconde, avec les coups
print(J.js("()=>{ let i=0; const N=N26; N.dieu=true; while(N.CO.actif&&i<4000){ const h=N.A.h,v=N.CO.vivants(); if(v.length&&N.A.peutJouer()){ const e=v.sort((a,b)=>Math.abs(a.pos.x-h.pos.x)-Math.abs(b.pos.x-h.pos.x))[0],dx=e.pos.x-h.pos.x; PIL.met('KeyA',dx>1.5); PIL.met('KeyD',dx<-1.5); if(Math.abs(dx)<=1.5&&i%5===0){ jeu.presse('Souris0'); jeu.pas(1,1/25); jeu.relache('Souris0'); } } if(N.pense.active&&i%6===0) PIL.tape('KeyE'); jeu.pas(1,0.02+0.03*Math.random()); i++; } PIL.lache(); return [i,N.CO.actif]; }")); J.im('fin combat')
J.fin()
