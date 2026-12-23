"""lance une scène et prend des images aux instants voulus : jeu25.py scene sortie.jpg colonnes t1 t2 … (secondes de jeu) ; passe les dialogues seul"""
import sys; sys.path.insert(0,'/home/claude/cadeau-de-no-l-2026/outils/tests/niveau 2.5')
from outil import *; import cv2,numpy as np,base64,json,urllib.parse
def run(scene,sortie,ts,cols=4,larg=640,q=.45,avant='',passer=True,port=8790,dt_dial=0.0,quand=None):
    h=serveur(port)
    with sync_playwright() as p:
        b,pg=nav(p,1920,1080); pg.add_init_script('window.TEST25={qualite:%s}'%q); pg.goto(f'http://127.0.0.1:{port}/'+urllib.parse.quote('niveaux/2.5 Le miroir de la Lune/index.html')+f'?scene={scene}')
        try: pg.wait_for_function('window.jeuPret',timeout=90000)
        except Exception: print(*pg.err[:8],sep='\n'); print(pg.evaluate("document.getElementById('charge')&&document.getElementById('charge').textContent")); b.close(); h.shutdown(); return
        if avant: pg.evaluate(avant)
        pg.evaluate('''()=>{ window.robot=(n)=>{ const N=jeu.N; for(let i=0;i<n;i++){ jeu.pas(1); if(window.PASSE){ const L=N.dialogue&&N.dialogue.ligne; if(L&&L.t>window.PASSE){ L.n=999; if(L.fin&&L.t>window.PASSE+.1){ jeu.presse('KeyE'); jeu.pas(1); jeu.relache('KeyE'); } } if(N.choix&&N.temps-(window.tc||0)>1){ window.tc=N.temps; jeu.presse('Enter'); jeu.pas(1); jeu.relache('Enter'); } if(N.pense.active&&N.pense.actuelle&&N.pense.actuelle.t>window.PASSE+1.2){ jeu.presse('KeyE'); jeu.pas(1); jeu.relache('KeyE'); } } const G=N.GA; if(G&&N.A.h.etat==='cote'){ const av=G.libre&&!G.auto&&!N.dialogue&&!N.pense.active&&!N.rouleau&&!N.choix; if(av&&!window.AV){ jeu.presse('KeyA'); if(window.COURT) jeu.presse('ShiftLeft'); window.AV=1; } if(!av&&window.AV){ jeu.relache('KeyA'); jeu.relache('ShiftLeft'); window.AV=0; } } if(window.CONDUITE) window.CONDUITE(N); } return jeu.etat; } }''')
        pg.evaluate('window.PASSE=%s'%(json.dumps(1.2 if passer is True else passer)))
        L=[]; t=0
        for T in ts:
            n=round((T-t)*60); t=T; e=None
            while n>0: k=min(n,240); e=pg.evaluate('n=>robot(n)',k); n-=k
            L.append(cv2.imdecode(np.frombuffer(base64.b64decode(pg.evaluate('()=>jeu.image(.9)').split(',')[1]),'u1'),1)); print(T,e and (e['chapitre'],e['ligne'],e['pensee'],e['h'],e['etatH'],e['clip']))
            if len(pg.err)>40: break
        print(pg.evaluate('()=>window.JOURNAL?JSON.stringify(JOURNAL):""')); er=[x for x in pg.err if 'ReadPixels' not in x and '404' not in x and 'GPU stall' not in x]; print(len(er),*[x[:600] for x in er[:4]],sep='\n'); b.close()
    h.shutdown(); w=larg; L=[cv2.resize(l,(w,w*9//16),interpolation=cv2.INTER_AREA) for l in L]
    while len(L)%cols: L.append(np.zeros_like(L[0]))
    cv2.imwrite(sortie,np.vstack([np.hstack(L[i:i+cols]) for i in range(0,len(L),cols)]),[1,87])
if __name__=='__main__': run(sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[4:]],int(sys.argv[3]),port=int(__import__('os').environ.get('PORT','8790')))
