"""Dans la chambre : tout objet à examiner est-il atteignable à pied ? (parcours en largeur avec les vraies collisions)"""
from pilote import *
J=Pilote('enquete',q=.2); J.va("A.mode==='jeu'&&!N.pense.active",n=900)
print(J.js("""()=>{ const N=N26,CH=N.CH,h=N.A.h,O=[800,16,-11.6],p=.1,vu=new Set(),F=[[h.pos.x-O[0],h.pos.z-O[2]]]; const cle=(x,z)=>Math.round(x/p)+','+Math.round(z/p); vu.add(cle(...F[0])); const S=[];
 while(F.length){ const [x,z]=F.pop(); S.push([x,z]); for(const [a,b] of [[p,0],[-p,0],[0,p],[0,-p]]){ const [X,Z]=CH.obstacles(x+a,z+b,.27); if(Math.hypot(X-x-a,Z-z-b)>.03) continue; const k=cle(X,Z); if(vu.has(k)) continue; vu.add(k); F.push([X,Z]); } }
 const e=N.etat, R={}; const test=(etat,o)=>{ Object.assign(e,o); const L=CH.points().filter(q=>!q.si||q.si()); R[etat]=L.map(q=>{ let d=9; for(const [x,z] of S) d=Math.min(d,Math.hypot(q.x-O[0]-x,q.z-O[2]-z)); return q.nom+(d<(q.r||.8)-.05?'':' INATTEIGNABLE '+d.toFixed(2)); }); };
 test('arrivée',{carnet:false,enquete:false,indices:[],deductions:0,boitesSorties:false}); test('enquête',{carnet:true,enquete:true}); test('boîtes',{indices:['vitrine','dessin','facture','photo','boites'],deductions:2}); test('table',{boitesSorties:true}); return JSON.stringify({cases:S.length,R},null,1); }""")); J.fermer()
