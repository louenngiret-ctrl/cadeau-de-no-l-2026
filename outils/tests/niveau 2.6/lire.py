"""la lecture du journal jusqu'à l'enquête : lire.py sortie pas ; appuie sur E régulièrement"""
import sys; from pilote import *
J=Pilote('journal',q=.4); L=[]; t0=time.time(); d=None
for i in range(200):
    J.p.evaluate("()=>{ const A=N26.A; if(A.mode==='jeu'&&!N26.pense.active){ const q=A.points.find(p=>/^carnet$|journal/.test(p.nom)&&(!p.si||p.si())); if(q){ A.h.pos.x=q.x; A.h.pos.z=q.z; jeu.pas(6); } else window.PT=A.points.map(p=>p.nom).join(); } }")
    J.p.evaluate("()=>{ for(let k=0;k<4;k++){ if(N26.JO.mode==='colle') jeu.presse('ArrowLeft'); else jeu.relache('ArrowLeft'); jeu.pas(28); PIL.tape('KeyE'); } }"); s=J.p.evaluate("()=>[N26.etat.chapitre,N26.A.mode,+N26.temps.toFixed(0),N26.voile]")
    if s[0]!=d: d=s[0]; print(s,flush=True)
    if s[3]<.1 and i%int(sys.argv[2])==0: f=f'/tmp/l{len(L)}.jpg'; J.image(f); L.append(f)
    if s[0]=='enquete' or time.time()-t0>170: break
print(J.p.evaluate('()=>window.PT'),s,[e for e in J.err if '404' not in e][:4]); J.fermer(); planche(L[:40],sys.argv[1],5)
