"""l'artefact de la potence, puis la gamelle de Pearl : est-ce qu'on reprend bien la main ?"""
import sys; from pilote import *
L=[]
def im(J,n): f=f'/tmp/k {n}.jpg'; J.image(f); L.append(f)
if 'c' in sys.argv[2]:
    J=Pilote('remparts',q=.55); J.va("A.mode==='jeu'",n=2600); J.p.evaluate("()=>{ const A=N26.A; A.poser(A.h,417.6,0,1); }"); J.va(n=90); im(J,'c0')
    q=J.p.evaluate("()=>{ const A=N26.A; const c=A.cibles.find(c=>c.genre==='pierre'&&c.pierre); return [c.p.x,c.p.y,c.p.z,A.h.pos.x]; }"); print(q)
    for k in range(2): J.p.evaluate("()=>{ const c=N26.A.cibles.find(c=>c.genre==='pierre'&&c.pierre); c.pierre(c.p.x-1,c.p.y); }"); J.va(n=40,lire=False)
    for k in range(6): J.va(n=100,lire=False); im(J,'c%d'%(k+1))
    J.va("A.mode==='jeu'",n=900,lire=False); print(J.etat()['x'],J.p.evaluate("()=>[N26.A.mode,N26.A.VB.cx,N26.hudC,N26.etat.secondaires,MSG]")); x0=J.etat()['x']; J.tient('KeyA',150); im(J,'c8'); print('avance',J.etat()['x']-x0,J.p.evaluate("()=>N26.A.V.cx")); print([e for e in J.err if '404' not in e][:5]); J.fermer()
if 'g' in sys.argv[2]:
    J=Pilote('enquete',q=.6); J.va("A.mode==='jeu'",n=1500); J.p.evaluate("()=>{ N26.pense.toutPasser(); const q=N26.A.points.find(q=>q.nom==='gamelle'); q.faire(q); }")
    for k in range(9): J.va(n=62,lire=k in (3,4)); im(J,'g%d'%k)
    J.va("A.mode==='jeu'",n=900); print(J.p.evaluate("()=>[N26.A.mode,N26.A.h.p.visible,N26.etat.lus]")); im(J,'g9'); print([e for e in J.err if '404' not in e][:5]); J.fermer()
planche(L,sys.argv[1],3)
