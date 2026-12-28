"""la promesse : une image toutes les 1,2 s ; les phrases avancent toutes seules"""
import sys; from pilote import *
J=Pilote('promesse',q=.6); L=[]; n=int(sys.argv[2]); pas=int(sys.argv[3]); dep=int(sys.argv[4]) if len(sys.argv)>4 else 0; av=int(sys.argv[5]) if len(sys.argv)>5 else 420
def im(k): f=f'/tmp/k {k}.jpg'; J.image(f); L.append(f)
der=-1; t=0
def avance(m):
    global t,der
    for _ in range(m//10):
        J.p.evaluate("()=>jeu.pas(10)"); t+=10; e=J.p.evaluate("()=>N26.dialogue?1:0")
        if e:
            if der<0: der=t
            elif t-der>av: J.p.evaluate("()=>{ jeu.presse('KeyE'); jeu.pas(1); jeu.relache('KeyE'); jeu.pas(2); if(N26.dialogue){ jeu.presse('KeyE'); jeu.pas(1); jeu.relache('KeyE'); } }"); der=t
avance(dep)
for i in range(n): avance(pas); im('p%02d'%i)
E_=[e for e in J.err if '404' not in e]; print(t/60,E_[:6]); J.fermer(); planche(L,sys.argv[1],4)
