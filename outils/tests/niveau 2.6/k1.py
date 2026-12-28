"""feuilleter, puis la promesse : planche d'images"""
import sys; from pilote import *
J=Pilote('promesse',q=.7); L=[]
def im(n): f=f'/tmp/k {n}.jpg'; J.image(f); L.append(f)
if 'f' in sys.argv[2]:
    J.va(n=40,lire=False); J.p.evaluate("()=>{ const N=N26; N.arreterFils(); N.dialogue=null; N.voile=N.voileC=0; N.bandes=N.bandesC=1; N.A.lacher(); N.SC.majs={}; N.A.tient='lecture'; N.lancer(N.SC.feuilleter(1,3),'histoire'); }")
    for i in range(12): J.p.evaluate("()=>jeu.pas(12)"); im('f%02d'%i)
E_=[e for e in J.err if '404' not in e]; print(E_[:6]); J.fermer(); planche(L,sys.argv[1],3)
