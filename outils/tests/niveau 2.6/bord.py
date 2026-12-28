"""tout2 avec contrôle du cadre : bord.py depart arrivée ; signale chaque fois que l'image sort de la salle en vue de côté"""
import re,sys
s=open('/home/claude/essais/tout2.py').read()
s=s.replace("let n=0; for(","let n=0; window.HB=window.HB||[]; for(").replace("if(N.S.nCharge>0","if(A.mode==='jeu'&&A.vue!=='3d'&&A.zone&&N.voile<.3){ const Z=A.zone,B=Z.nom==='cabine'?[290,310]:Z.cam||[Z.x0,Z.x1],c=N.S.cam.position.x; if(c+A.largeur>B[1]+.7||c-A.largeur<B[0]-.7){ if(!HB.length||N.temps-HB[HB.length-1].t>.4) HB.push({t:+N.temps.toFixed(1),z:Z.nom,x:+h.pos.x.toFixed(1),c:+c.toFixed(1),l:+A.largeur.toFixed(1),vb:JSON.stringify(A.VB),plan:N.cam.plan&&N.cam.plan.type,vie:N.etat.vie}); if(!window.HI){ window.HI=1; return {halte:1}; } } } if(N.S.nCharge>0",1)
s=s.replace("    if r.get('fini')","    if r.get('halte'): J.image('/tmp/halte.jpg'); print('HALTE'); continue\n    if r.get('fini')",1).replace("print('erreurs'","print('\\n'.join(map(str,J.p.evaluate('()=>HB.slice(0,14)')))); print('erreurs'")
exec(compile(s,'bord','exec'))
