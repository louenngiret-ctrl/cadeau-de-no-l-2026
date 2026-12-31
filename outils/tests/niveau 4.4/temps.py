import sys; sys.path.insert(0,'/home/claude/n44/banc')
from banc import *
src=open('/home/claude/n44/banc/jeu.py').read(); js=src[src.index('b.js("""')+8:src.index('"""%(')].replace('%%','%').replace('N.dieu=%s','N.dieu=true')
sc,mx=sys.argv[1],float(sys.argv[2]); b=Banc('index.html',q='?scene=ouverture',qualite=0.2); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""')); b.js(js)
b.js("()=>{const N=N44; N.son.muet=true; window.J=[]; const t0=()=>+N.temps.toFixed(2); const m=N.musique; N.musique=(...a)=>{J.push([t0(),'MUSIQUE',a[0],a[3]]); return m(...a)}; const s=N.bruit; N.bruit=(...a)=>{J.push([t0(),a[0]]); return s(...a)}; const p=N.parler; N.parler=(...a)=>{J.push([t0(),'PARLER',typeof a[0]==='string'?a[0]:'…']); return p(...a)}; let ch=''; N.majs.push(()=>{ if(N.etat.chapitre!==ch){ ch=N.etat.chapitre; J.push([t0(),'=== '+ch]); } }); N.arreterFils(); N.demarrer('"+sc+"'); }")
b.js(f'()=>jouer({int(mx*60)})'); 
for l in b.js('()=>J'): print(*l)
b.fin()
