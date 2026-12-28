const O=[], dit=(...a)=>O.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')); window.MSG=[]; window.parent.postMessage=((f)=>function(m){MSG.push(JSON.stringify(m)); })(0);
let i=0, d=false; const tenir=(o)=>{ if(o&&!d){jeu.presse('ShiftLeft');jeu.presse('KeyD');d=true;} else if(!o&&d){jeu.relache('KeyD');jeu.relache('ShiftLeft');d=false;} };
while(N.vue!=='3d'&&i<26000){ const e=jeu.etat; if(e.pensee||e.ligne||e.rouleau||e.choix){ tenir(false); if(e.ligne&&N.dialogue)N.dialogue.ligne.n=999; pas(8); tape('KeyE'); i+=9; } else if(N.PR.mode==='jeu'){ const q=N.PR.proche&&(typeof N.PR.proche==='function'?N.PR.proche():N.PR.proche); if(q&&/Entrer/.test(q.texte||'')){ tenir(false); pas(3); tape('KeyE'); pas(10); i+=14; } else { tenir(true); pas(4); i+=4; } } else { tenir(false); pas(4); i+=4; } }
tenir(false); dit('partie 1 finie',i,Math.round(N.temps)+' s',N.vue);
dit(jusqu(()=>jeu.etat.mode==='jeu',3000)); cap('z0');
const fait=(n,x,z,X,Z)=>{ const v=va(x,z); vise(X,Z); dit(n,v,act(2400)); };
fait('porte A',19.25,15.9,19.25,17); fait('tasse',10.0,20.6,10.02,21.92); fait('coffre',2.9,21.6,1.7,22); fait('grille',25.5,12.8,27,12.8); fait('ouvre A',19.25,15.9,19.25,17); fait('treuil',18,21.6,16.8,21.35); fait('boite',34.4,23.2,35.18,24.05);
fait('porte C',30.75,8.7,30.75,7); fait('pot',26.9,22.2,26.98,23.3); fait('ouvre C',30.75,8.9,30.75,7); fait('carnet',24.3,4.1,23.4,4.0); fait('racines',38.5,8.9,38.5,7.5); dit(jeu.etat.obj);
va(37.5,1.9); vise(37.5,0); tape('KeyE'); pas(5); i=0; while(!N.carton2&&i++<900){ if(N.pense.active){pas(10);tape('KeyE');} else pas(1);} pas(60); tape('KeyE'); pas(10); i=0; while(jeu.etat.mode!=='jeu'&&i<2500){ if(N.pense.active&&i%60===50) tape('KeyE'); pas(1); i++; } dit(jeu.etat.obj);
dit(va(30.8,5.4)); i=0; while(!N.fin&&i++<3000){ if(N.pense.active&&i%60===50) tape('KeyE'); pas(1);} pas(200); cap('z1'); dit('fin',!!N.fin,Math.round(N.temps)+' s',MSG.join(' ')); return O.join('\n');
