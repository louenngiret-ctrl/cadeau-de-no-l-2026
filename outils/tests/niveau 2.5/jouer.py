# python3 jouer.py scene "t1,t2,t3" [nom] : lance une scène, passe les bulles, capture aux temps donnés (secondes de jeu)
import sys,time,json; sys.path.insert(0,'/home/claude/tests'); from outil import *
U='http://127.0.0.1:8765/niveaux/2.5%20Le%20miroir%20de%20la%20Lune/index.html'
JS='''window.__av=(s,o)=>{o=o||{};const n=Math.round(s*60);for(let i=0;i<n;i++){const N=jeu.N;if(o.auto!==false&&i%9===0){const e=jeu.etat;const D=N.dialogue;if((D&&D.ligne&&D.ligne.t>(o.lent||1.1))||(N.pense.actuelle&&N.pense.actuelle.t>1)||(N.rouleau&&N.rouleau.t>1.5)){jeu.presse('KeyE');}if(N.choix&&N.choix.Q.t>.6){jeu.presse('KeyE');}}jeu.pas(1);jeu.relache('KeyE');if(o.robot)__robot(N,i);}return JSON.stringify(jeu.etat)};'''
def ouvrir(p,scene='debut',q=0.34,w=1280,h=720):
    b,pg=nav(p,w,h); pg.add_init_script('window.TEST25={qualite:%s};'%q+JS+open('/home/claude/tests/robot.js').read()); pg.goto(U+'?scene='+scene); 
    try: pg.wait_for_function('window.jeuPret',timeout=90000)
    except Exception as e: print('PAS PRET',pg.err[:5], pg.evaluate("document.getElementById('charge')&&document.getElementById('charge').textContent"))
    return b,pg
def propre(e): return [x[:400] for x in e if 'GPU stall' not in x and '404' not in x]
if __name__=='__main__':
    sc=sys.argv[1]; T=[float(x) for x in sys.argv[2].split(',')]; nom=sys.argv[3] if len(sys.argv)>3 else sc; opt=sys.argv[4] if len(sys.argv)>4 else '{}'
    serveur()
    with sync_playwright() as p:
        b,pg=ouvrir(p,sc); t=0; im=[]
        for i,x in enumerate(T):
            t0=time.time(); e=pg.evaluate(f'__av({x-t},{opt})'); t=x; f=f'/home/claude/travail/vues/{nom}_{i}.jpg'; sauve(pg.evaluate('jeu.image()'),f); im.append(f); j=json.loads(e); print(x,round(time.time()-t0,1),'s',{k:j[k] for k in ('chapitre','ligne','fils','voile') if k in j}, j.get('h') or j.get('x'))
        print('ERREURS',propre(pg.err)[:6]); b.close()
    import cv2,numpy as np
    v=[cv2.resize(cv2.imread(f),(960,540),interpolation=cv2.INTER_AREA) for f in im]
    if len(v)%2: v.append(np.zeros_like(v[0]))
    cv2.imwrite(f'/home/claude/travail/vues/{nom}.jpg',np.vstack([np.hstack(v[i:i+2]) for i in range(0,len(v),2)]),[1,85])
