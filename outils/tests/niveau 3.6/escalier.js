const J=N.J,h=J.h,A=PLAN36.ARBRE,E=PLAN36.ESC,o=[];
o.push('grille '+JSON.stringify(va(25.0,12.75)));
const pt=(x,z,n)=>{ let i=0; jeu.presse('KeyW'); while(i++<(n||120)&&Math.hypot(x-h.pos.x,z-h.pos.z)>0.2){ J.yaw=Math.atan2(x-h.pos.x,z-h.pos.z); J.immobile=0; pas(1);} jeu.relache('KeyW'); return i; };
const w=(a,r)=>[A.x+Math.cos(a)*r,A.z+Math.sin(a)*r];
let L=[]; pt(...w(E.a0-0.15,2.1)); L.push(h.pos.y.toFixed(2)); cap('m0');
for(let i=0;i<17;i++){ const a=E.a0+(i+0.6)*E.pas; const n=pt(...w(a,1.85)); L.push(h.pos.y.toFixed(2)+(n>118?'!':'')); if(i===6||i===12){ J.yaw=a+Math.PI/2*0+Math.atan2(-Math.sin(a),Math.cos(a))*0; pas(20); cap('m'+i);} }
for(const a of [0.3,0.9,1.6]){ const n=pt(...w(E.d0+a,2.4)); L.push('P'+h.pos.y.toFixed(2)+(n>118?'!':'')); } pas(20); cap('p1');
// tentative de tomber
J.yaw=Math.atan2(1,0); jeu.presse('KeyW'); jeu.presse('ShiftLeft'); pas(120); tape('Space'); pas(80); jeu.relache('KeyW'); jeu.relache('ShiftLeft'); L.push('bord '+[h.pos.x,h.pos.y,h.pos.z].map(v=>v.toFixed(2))); cap('p2');
const c=N.D3.objets.carillon[0]; const n=pt(c.x+(c.x-A.x>0?0.55:-0.55),c.z+0.5,200); L.push('car '+n+' '+[h.pos.x,h.pos.y,h.pos.z].map(v=>v.toFixed(2))+' prox '+(J.proche()||{}).texte);
return o.join(' ')+'\n'+L.join(' ');
