// robot : fait avancer l'histoire et prend une capture à chaque nouveau cadrage
window.tape=(k,n)=>{ jeu.presse(k); pas(n||1); jeu.relache(k); }; window.CAPS=[]; window.capN=0; let derC=-1;
window.cap=(n)=>{ jeu.dessiner(); pas(1); im(n); CAPS.push(n); };
window.robot=(fin,o)=>{ o=o||{}; const max=o.max||9000, pre=o.pre||'p'; let i=0; while(i++<max){ if(fin()) return 'fini '+i; const e=jeu.etat;
  if(o.caps!==false && N.nCoupe!==derC && !e.voile){ const L=N.dialogue&&N.dialogue.ligne; derC=N.nCoupe; pas(L?26:12); if(capN<(o.lim||40)) cap(pre+(capN++)); continue; }
  if(o.quoi && o.quoi(e)) continue;
  if(e.rouleau||e.panneau||e.carton||N.carton2||e.pensee){ pas(14); tape('KeyE'); }
  else if(e.choix){ pas(8); const q=o.choix?o.choix(e.choix):(N.choix.it&&N.choix.it.questions?e.choix.length-1:0); for(let j=0;j<q;j++) {tape('ArrowDown');pas(3);} tape('KeyE'); pas(2); }
  else if(e.ligne&&!N.dialogue.o.auto){ N.dialogue.ligne.n=999; pas(6); tape('KeyE'); }
  else pas(1); } return 'STOP '+JSON.stringify(jeu.etat).slice(0,900); };
0;
window.va=(txt)=>{ const J=N.J, q=J.points.find(p=>p.texte===N.C.messages[txt]&&(!p.si||p.si())); if(!q) return 'pas de point '+txt; const x=q.o?q.o.pos.x:q.x, z=q.o?q.o.pos.z:q.z, h=J.h; if(q.o) q.o.chemin=null; const cx={GS:0}; const a=Math.atan2(h.pos.x-x,h.pos.z-z); for(const d of [1.2,1.5,1.8,2.0]) for(let k=0;k<12;k++){ const b=a+k*Math.PI/6*(k%2?1:-1), X=x+Math.sin(b)*d*Math.min(1,q.r/2), Z=z+Math.cos(b)*d*Math.min(1,q.r/2); if(!J.libre||J.libre(X,Z,0.3)){ J.placer(X,Z,Math.atan2(x-X,z-Z)); J.reprendre(0); J.orienter(x,z); pas(32); const pq=J.proche(); if(pq&&pq.texte===q.texte){ tape('KeyE'); pas(14); return 'ok '+txt; } } } return 'non atteint '+txt+' '+JSON.stringify(jeu.etat).slice(0,300); };
window.solLivres=(im1)=>{ const O=N.C.livres.ordre; let n=0; const C=()=>{ if(im1) cap(im1+(n++)); }; for(let i=0;i<5&&!N.etat.ranges;i++){ const o=N.D.ordre; let j=o.indexOf(O[i]), z=0; while(N.EP.sel!==j&&z++<9){ tape(N.EP.sel<j?'KeyD':'KeyA'); pas(3);} if(j===i) continue; tape('KeyE'); pas(12); C(); while(N.EP.sel>i&&z++<20){ tape('KeyA'); pas(3);} tape('KeyE'); pas(30); C(); } let g=0; while(!N.J.lecture&&g++<400) pas(1); pas(40); C(); g=0; while(N.J.lecture&&g++<60){tape('KeyE');pas(10);} pas(70); C(); for(let i=0;i<5;i++){ let z=0; while(N.EP.sel!==i&&z++<9){ tape(N.EP.sel<i?'KeyD':'KeyA'); pas(3);} tape('KeyE'); pas(60); if(i===1) C(); const q=()=>N.D.tomes.find(t=>t.slot===i); z=0; while(q().sens!==1&&z++<4){ tape('KeyE'); if(i===2) {pas(14); C();} pas(42);} C(); } };
window.solArch=(im1)=>{ const S='DDDHHDHGGHBGBGEHGGB', M={G:'KeyA',D:'KeyD',H:'KeyW',B:'KeyS',E:'KeyE'}; let n=0; const att=()=>{ let g=0; while((N.EP.touches===null||N.dialogue)&&g++<900&&N.EP.active==='archives'){ if(N.dialogue){ if(im1&&n<14){ pas(10); cap(im1+(n++)); } if(N.dialogue.ligne) N.dialogue.ligne.n=999; pas(4); tape('KeyE'); pas(2);} else pas(2);} }; const E0=()=>JSON.stringify([jeu.etat.esc,N.D.archives.meubles.map(m=>m.ax)]); for(const c of S){ for(let e=0;e<12;e++){ att(); const a=E0(); tape(M[c]); pas(3); if(E0()!==a) break; pas(14); } pas(22);} return JSON.stringify(jeu.etat.docs); };
0;
window.solAuto=(m1)=>{ let vu={},g=0; while(N.vue!=='encre'&&g++<400) pas(1); for(let i=0;i<9000&&N.vue==='encre';i++){ const s=N.AU.etat(); if(!s){pas(1);continue;} if(s.ph==='tell'&&!s.ans&&s.t<0.45){ if(m1&&!vu[s.a]){vu[s.a]=1; cap(m1+s.a);} tape({p:'KeyS',l:'KeyA',s:'Space'}[s.k]); } else if(s.ph==='open'&&i%9===0){ jeu.presse('KeyD'); pas(4); jeu.relache('KeyD'); tape('Souris0'); } else pas(1); } return N.vue; };
0;
// combat : invincible, court vers elle quand elle s'ouvre et frappe ; captures à chaque humeur
window.solPhase=(pre,o)=>{ o=o||{}; const AW=N.AW,J=N.J,h=J.h; let vu={},n=0,i=0; while(!J.combat&&i++<400) pas(1); const f=AW.numero; i=0; while(AW.etat!=='fini'&&i++<5200){ if(!o.mortel) h.vie=Math.max(h.vie,3); const c=AW.humeur+'/'+AW.etat; if(pre&&!vu[c]&&n<(o.lim||14)){ vu[c]=1; pas(o.att||34); cap(pre+(n++)); }
   if(AW.etat==='ouverte'){ const dx=AW.pos.x-h.pos.x,dz=AW.pos.z-h.pos.z,d=Math.hypot(dx,dz); if(d>1.5){ J.yaw=Math.atan2(dx,dz); jeu.presse('KeyW'); pas(2);} else { jeu.relache('KeyW'); tape('Souris0'); pas(16); if(pre&&!vu.coup){vu.coup=1;cap(pre+'c');} } } else { jeu.relache('KeyW'); pas(2); } } jeu.relache('KeyW'); return 'phase '+f+' '+AW.etat+' pv '+AW.pv+' img '+i; };
0;
window.film=(pre,n,pasI)=>{ for(let i=0;i<n;i++){ cap(pre+i); pas(pasI);} };
window.jusqu=(f,max)=>{ let i=0; const v0=o=>0; while(i++<(max||6000)&&!f()){ const e=jeu.etat; if(e.rouleau||e.panneau||e.carton||e.pensee){pas(10);tape('KeyE');} else if(e.choix){pas(6);tape('KeyE');} else if(e.ligne&&!N.dialogue.o.auto){N.dialogue.ligne.n=999;pas(5);tape('KeyE');} else pas(1);} return i; };
0;
window.HD=(o)=>{ if(o){N.S.qualite=1;N.S.lissage=2;N.S.dim(1920,1080);} else {N.S.qualite=0.5;N.S.lissage=0;N.S.dim(960,540);} };
window.hd=(n)=>{ HD(1); jeu.dessiner(); pas(1); if(N.dialogue&&N.dialogue.ligne) N.dialogue.ligne.n=999; pas(10); jeu.dessiner(); im(n); HD(0); jeu.dessiner(); };
0;

window.solPlan=(im1)=>{ let n=0; pas(50); const C=()=>{ if(im1) cap(im1+(n++)); }; C(); for(const i of [1,2]){ let g=0; while(N.EP.frag&&N.EP.frag.sel!==i&&g++<4){tape('KeyF');pas(4);} g=0; if(N.EP.frag&&N.EP.frag.L[i].f){ tape('KeyE'); pas(24); C(); } while(N.EP.frag&&!N.EP.frag.L[i].ok&&g++<9){ tape(N.EP.frag.L[i].r>4?'KeyD':'KeyA'); pas(20); if(g===1) C(); } pas(20); C(); } pas(60); C(); };
0;
window.solStatue=(im1)=>{ let n=0; const C=()=>{ if(im1) cap(im1+(n++)); }; pas(80); C(); const q=N.EP.solFigures(); for(let i=0;i<3;i++){ for(let k=0;k<q[i];k++){ let g=0; while(N.EP.fig!==i&&g++<4){ tape(N.EP.fig<i?'KeyD':'KeyA'); pas(4);} tape('KeyE'); pas(24); if(k===0) C(); pas(50);} } return JSON.stringify(q); };
0;