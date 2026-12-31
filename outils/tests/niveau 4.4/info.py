import sys; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
src=open('/home/claude/n44/banc/jeu.py').read(); js=src[src.index('b.js("""')+8:src.index('"""%(')].replace('%%','%').replace('N.dieu=%s','N.dieu=true')
b=Banc('index.html',q='?scene=traversee',qualite=0.3); b.attendre('window.jeuPret||window.jeuErreur',180); b.js(js); b.js('()=>{N44.son.muet=true}')
for sc,t in (('ouverture',12),('traversee',35),('renforts',49),('melee',12),('boss',30),('marches',10),('medaillon',20)):
    b.js(f"()=>{{N44.arreterFils();N44.dialogue=null;N44.demarrer('{sc}');jouer({t*60});}}"); print(sc,b.js("()=>{jeu.dessiner(); const t0=performance.now(); for(let i=0;i<120;i++)jouer(1); const t=(performance.now()-t0)/120; return JSON.stringify([N44.S.info,'maj ms',+t.toFixed(2),N44.carte])}"))
b.fin()
