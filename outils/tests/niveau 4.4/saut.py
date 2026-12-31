import sys; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
b=Banc('index.html',q='?scene=traversee',qualite=0.2); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""')); b.js("()=>{N44.son.muet=true;}")
def m():
    b.js("()=>{jeu.presse('LettreM');jeu.pas(2);jeu.relache('LettreM');jeu.pas(20);}")
for sc in ('traversee','melee','boss'):
    b.js(f"()=>{{N44.arreterFils();N44.dialogue=null;N44.etat.bossVu=true;N44.demarrer('{sc}');jeu.pas(200);}}"); e=b.etat(); print(sc,e['chapitre'],e['etatH']); m(); print('  1 appui',b.etat()['chapitre'],b.js('()=>N44.A.annonces.map(a=>a.t0)')); m(); b.js('()=>jeu.pas(90)'); e=b.etat(); print('  2 appuis',e['chapitre'],e['fils'])
# blessures gardées
b.js("()=>{N44.arreterFils();N44.demarrer('boss');jeu.pas(300); const B=N44.A.boss; B.sandrina.pv=60; const A=N44.A; A.C.inv=A.R.inv=0; A.s.vie=0; A.s.etat='ko'; A.h.vie=1; A.h.inv=0; A.blesser(0,0,5,1); jeu.pas(300);}"); print(b.js("()=>[N44.A.boss.sandrina.pv,N44.A.boss.force,N44.A.mode,N44.A.C.vie,N44.A.annonces.map(a=>a.t0)]"))
print([x for x in b.err if 'GPU' not in x and '404' not in x][:5]); b.fin()
