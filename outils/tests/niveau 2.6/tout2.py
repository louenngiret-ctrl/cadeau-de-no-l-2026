"""Joue le niveau en marchant, sans jamais déplacer Cacasouille à la main : tout.py <scène de départ> <zone ou chapitre d'arrivée>"""
from pilote import *
import sys
dep,arr=sys.argv[1],sys.argv[2]
J=Pilote(dep,q=.4); J.js("()=>{window.RB={dernier:0,x:null,bloc:0}}")
PAS="""(arr)=>{ const N=N26,A=N.A,h=A.h; let n=0; for(let i=0;i<240;i++){ if(N.S.nCharge>0&&N.voile>.97) return {charge:1};
  if(N.etat.chapitre===arr||(A.zone&&A.zone.nom===arr)) return {fini:1,x:h.pos.x};
  let t=null; const cote=A.vue!=='3d';
  if((N.pense.active||N.dialogue)&&i%14===0) t='KeyE';
  if(A.peutJouer()){
    if(N.CO.actif){ N.dieu=false; window.VMIN=Math.min(window.VMIN??9,N.A.h.vie??N.etat.vie??9); const v=N.CO.vivants(); if(v.length){ const e=v.sort((a,b)=>Math.abs(a.pos.x-h.pos.x)-Math.abs(b.pos.x-h.pos.x))[0],dx=e.pos.x-h.pos.x; PIL.met('KeyA',dx>1.5); PIL.met('KeyD',dx<-1.5); if(Math.abs(dx)<=1.5&&i%9===0) t='Souris0'; if(i%150===0) t='KeyF'; } }
    else { PIL.met(cote?'KeyA':'KeyW',true); PIL.met('KeyD',false); PIL.met('ShiftLeft',false); const q=cote&&A.trou(h.pos.x+.8); if(q&&!h.enAir&&h.pos.x<q[0]&&h.pos.x>q[0]-.9) t='Space';
      const pr=cote&&A.proche&&A.proche(); if(pr&&/porte|ascenseur|levier|livre/.test(pr.nom)&&i%10===0) t='KeyE';
      const px=cote?h.pos.x:(N.CH.s||0)+h.pos.z; if(RB.x!==null&&Math.abs(px-RB.x)<.004) RB.bloc++; else RB.bloc=0; RB.x=px; if(RB.bloc>60){ t=RB.bloc%60===0?'KeyF':RB.bloc%20===0?'KeyE':t; } if(RB.bloc>1500) return {bloque:1,x:h.pos.x,z:h.pos.z,zone:A.zone.nom,points:A.points.map(p=>p.nom)}; }
  } else { PIL.met('KeyA',false); PIL.met('KeyW',false); PIL.met('KeyD',false); PIL.met('ShiftLeft',false); }
  if(t){ jeu.presse(t); jeu.pas(1); jeu.relache(t); } else jeu.pas(1); }
  return {x:h.pos.x,zone:A.zone&&A.zone.nom,chap:N.etat.chapitre,t:N.temps}; }"""
d=None; t0=time.time(); ti=-99
while time.time()-t0<1500:
    r=J.p.evaluate(PAS,arr)
    if r.get('charge'): J.p.wait_for_timeout(80); continue
    if r.get('fini') or r.get('bloque'): print('ARRIVÉE' if r.get('fini') else 'BLOQUÉ',r); break
    if r['t']-ti>float(sys.argv[3] if len(sys.argv)>3 else 9) and J.js('()=>N26.voile')<.05: ti=r['t']; f=f'/tmp/t {len(J.L):02d}.jpg'; J.image(f); J.L.append(f)
    k=(r['zone'],r['chap'])
    if k!=d: print(round(r['t']),k,round(r['x'],1),flush=True); d=k
print('erreurs',[e for e in J.err if '404' not in e][:6]); J.fermer(); J.L and planche(J.L[:32],'/tmp/tout.jpg',4)
