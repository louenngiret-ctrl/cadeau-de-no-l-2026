# partie entière au robot : tout.py [passer] ; compte les secondes de jeu par scène, les erreurs, le message de fin
import sys,re; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from banc import *
src=open(sys.path[0]+'/jeu.py').read(); js=src[src.index('b.js("""')+8:src.index('"""%(')].replace('%%','%')
passer='passer' in sys.argv
b=Banc('index.html',q='',qualite=0.3); b.attendre('window.jeuPret||window.jeuErreur',180); print(b.js('window.jeuErreur||""'))
b.js(js.replace('N.dieu=%s','N.dieu=false').replace('"""','')); b.js("()=>{window.sauteFilms=%s; N44.son.muet=true; window.recus=[]; addEventListener('message',e=>recus.push(JSON.stringify(e.data))); }"%('true' if passer else 'false'))
b.js("""()=>{ window.robQuiz=()=>{const Z=N44.quizTest; if(Z.q&&Z.kr>=1&&Z.choix<0&&Z.touche<0) Z.touche=Z.ordre.findIndex(o=>o===0);}; }""")
T={}; ordre=[]; t=0; t0=time.time(); noir=0
while t<60*45 and time.time()-t0<520:
    b.js("()=>{for(let i=0;i<12;i++){robQuiz();jouer(10);}}"); t+=2; e=b.etat(); c=e['chapitre']
    if c not in T: ordre.append(c); T[c]=0
    T[c]+=2
    if t%10==0: b.js('()=>jeu.dessiner()')
    if e['voile']>0.98: noir+=2
    else: noir=0
    if noir>8: print('NOIR LONG',c,t)
    if e['fin']: break
    if len(b.err)>12: break
print({k:T[k] for k in ordre},'total',t,'s ; essais',b.js('()=>N44.etat.essais'),'; réel',round(time.time()-t0)); print('messages',b.js('()=>recus')); print('\n'.join(x for x in b.err if 'GPU' not in x and '404' not in x)[:2500]); b.fin()
