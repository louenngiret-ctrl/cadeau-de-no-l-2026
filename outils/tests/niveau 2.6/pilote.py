"""Joue toute seule : avance, répond aux pensées et aux dialogues, frappe quand il le faut ; prend des images"""
from base26 import *
PIL="""()=>{ if(window.PIL) return; const E=N26.E, tenu={}; const met=(k,o)=>{ if(!!tenu[k]!==!!o){ tenu[k]=o; o?jeu.presse(k):jeu.relache(k); } };
 window.PIL={ met, tape:(k)=>{ jeu.presse(k); jeu.pas(1); jeu.relache(k); },
 /** o: {n: images, cond: fonction, av: avancer, bat: combattre, e: appuyer sur E, lire} */
 jouer:(o)=>{ let i=0; for(;i<(o.n||600);i++){ if(N26.S.nCharge>0&&N26.voile>0.97) return {charge:1,i}; if(o.cond&&o.cond()) return {ok:1,i}; const N=N26,A=N.A,h=A.h; let touche=null;
   if(N.pense.active&&i%14===0&&o.lire!==false) touche='KeyE'; else if(N.dialogue&&i%16===0&&o.lire!==false) touche='KeyE';
   const jouable=A.peutJouer(); let g=false,d=false;
   if(jouable&&o.bat&&N.CO.actif){ const v=N.CO.vivants(); if(v.length){ const e=v.sort((a,b)=>Math.abs(a.pos.x-h.pos.x)-Math.abs(b.pos.x-h.pos.x))[0], dx=e.pos.x-h.pos.x; if(Math.abs(dx)>1.5){ if(dx>0) g=true; else d=true; } else if(i%9===0) touche='KeyA2'; if(i%150===0) touche='KeyF'; if(o.dieu!==false) N.dieu=true; } }
   else if(jouable&&o.av){ g=true; const t=A.trou(h.pos.x+0.8); if(t&&!h.enAir&&h.pos.x<t[0]&&h.pos.x>t[0]-0.9) touche='Space'; }
   if(jouable&&o.e&&i%20===0&&!N.CO.actif) touche='KeyE';
   met(A.vue==='3d'?'KeyW':'KeyA',g); met('KeyD',d); if(o.court) met('ShiftLeft',g&&!N.CO.actif);
   if(touche==='KeyA2'){ jeu.presse('Souris0'); jeu.pas(1); jeu.relache('Souris0'); } else if(touche){ jeu.presse(touche); jeu.pas(1); jeu.relache(touche); } else jeu.pas(1); if(o.arret) { met('KeyA',false); } }
   return {ok:0,i}; }, lache:()=>{ for(const k in tenu) if(tenu[k]) met(k,false); } }; }"""
class Pilote(Jeu):
    def __init__(s,*a,**k): super().__init__(*a,**k); os.path.exists('/tmp/p.jpg') and os.remove('/tmp/p.jpg'); s.p.evaluate(PIL); s.L=[]; s.d=k.get('dossier','/tmp')
    def im(s,nom=''): f=f'/tmp/cap {len(s.L):02d}.jpg'; s.image(f); s.L.append(f); e=s.etat(); print(len(s.L)-1,nom,{k:e.get(k) for k in('temps','zone','x','z','etat','vie','dialogue','pense','voile','chat','ennemis','panneau')},flush=True); return e
    def _va(s,cond=None,n=600,**o):
        while True:
            r=s.p.evaluate("""([c,n,o])=>{ o.n=n; if(c) o.cond=new Function('const N=N26,A=N.A,h=A.h,CO=N.CO; return ('+c+')'); const r=PIL.jouer(o); if(!o.garde) PIL.lache(); return r; }""",[cond,n,o])
            if not r.get('charge'): return r
            n-=r['i']; s.p.wait_for_timeout(120)
    def va(s,*a,**k):
        try: return s._va(*a,**k)
        except Exception as e: print('ARRÊT',str(e)[:900]); s.fin(); raise SystemExit
    def fin(s,f='/tmp/p.jpg',c=2):
        E=[e for e in s.err if '404' not in e]; print('\n'.join(E[:14])); s.fermer(); 
        if s.L: planche(s.L,f,c)
