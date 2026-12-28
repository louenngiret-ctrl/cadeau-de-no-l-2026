pas(60); N.arreterFils&&N.arreterFils(); N.voile=N.voileC=0; N.hudC=0; N.J.mode='cine'; const P=PLAN36.PORTES; const vue=(d,s,n,lat)=>{ const [id,x,z,sens]=d; const k=2.4*s; const p=sens==='ew'?[x+lat,1.7,z+k]:[x+k,1.7,z+lat], c=sens==='ew'?[x,1.15,z-k*.2]:[x-k*.2,1.15,z]; N.cam.couper(p,c,60); pas(3); cap(n); }; let L=[]; const LEV=N.R3?N.R3.LEV:null;
for(const id of ['A','C','B','E','D']){ const d=P.find(q=>q[0]===id); for(const s of [-1,1]) for(const l of [-1.6,1.6]){ const n='r'+id+(s<0?'a':'b')+(l<0?'1':'2'); vue(d,s,n,l); L.push(n);} }
if(LEV){ for(const n of ['A','B','C','D','E']){LEV[n].but=1;} pas(400); for(const id of ['A','C','B','E','D']){ const d=P.find(q=>q[0]===id); for(const s of [-1,1]){ const n='s'+id+(s<0?'a':'b'); vue(d,s,n,0.8); L.push(n);} } }
return L.join(' ');
