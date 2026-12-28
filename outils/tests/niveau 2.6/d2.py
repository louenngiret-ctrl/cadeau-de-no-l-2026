import sys; from pilote import *
J=Pilote('journal',q=.9); J.va("N26.temps>1",n=100,lire=False)
print(J.js("()=>Object.entries(N26.MOD.Cacasouille.rig.mains.images).map(([k,v])=>k+':'+v.fichier+':'+v.axe).join(' | ')")); print(J.js("()=>JSON.stringify(Object.keys(N26.MOD.Cacasouille.rig.vues.face.visage.yeux))")); 
G=sys.argv[1].split(',') if len(sys.argv)>1 else ['parle','doute','croise','montre','coeur','demande','recule','fiere','timide','surprise','emerveillee','@garde','@repos','@genou']
for g in G:
    J.p.evaluate("""(g)=>{ const N=N26,A=N.A,h=A.h; if(!window.STOP){ window.STOP=1; N.arreter&&N.arreter(); } h.p.visible=true; h.cote=false; A.cap(h,0); h.p.cap=0; A.tient=null; const O=N.C.lieux.chambre; h.pos.set(O[0],16,O[2]-2.2); if(g[0]==='@') A.clip(h,g.slice(1),{},0); else A.clip(h,'parle',{geste:g},0); h.p.m.expression(g==="fiere"?"joie":"neutre"); const x=h.pos.x,y=h.pos.y,z=h.pos.z; N.cam.couper([x+.25,y+1.4,z+2.3],[x,y+1.18,z],34); }""",g)
    J.p.evaluate("(g)=>{ const N=N26,h=N.A.h; const O=N.C.lieux.chambre; for(let i=0;i<45;i++){ const x=h.pos.x,y=h.pos.y,z=h.pos.z; jeu.pas(1); h.p.visible=true; N.cam.couper([x+.25,y+1.4,z+2.3],[x,y+1.18,z],34); } }",g); J.im(g)
J.fin('/tmp/d2.jpg',5)
