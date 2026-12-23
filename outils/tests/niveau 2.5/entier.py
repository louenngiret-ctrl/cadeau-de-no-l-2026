import sys; sys.path.insert(0,'/home/claude/tests'); from jeu25 import *
import time,urllib.parse
F=sys.argv[1]; R=open('/home/claude/tests/robot25.js').read()
EC='''const LE=[[52,36],[12,28],[61,34],[1,18],[59,31],[6,21],[31,13]]; let ke=0; const C0=window.CONDUITE; window.CONDUITE=(N)=>{ const E=N.EC; if(E&&E.actif){ if(E.occupe||N.choix) return; window.tq=(window.tq||0)+1; if(window.tq%%25) return; if(ke<LE.length){ E.cliquer(LE[ke][0]); E.cliquer(LE[ke][1]); ke++; } return; } C0(N); }; window.DIEU=%s; window.MSG=[]; window.VIDE=[]; { const C1=window.CONDUITE; window.CONDUITE=(N)=>{ if(!N.piste){ const l=VIDE[VIDE.length-1]; if(l&&N.temps-l[1]<.1) l[1]=N.temps; else VIDE.push([N.temps,N.temps,N.etat.chapitre]); } return C1(N); }; } addEventListener('message',e=>{ if(e.data&&e.data.cadeau) MSG.push(e.data); });'''%('1' if len(sys.argv)<4 else sys.argv[3])
with sync_playwright() as p:
    b,pg=nav(p,1920,1080); pg.add_init_script('window.TEST25={qualite:.45}'); req=[]; pg.on('request',lambda r: req.append(r.url[:140]) if not r.url.startswith(('data:','blob:','file:')) else None); t0=time.time(); pg.goto('file://'+urllib.parse.quote(F)); pg.wait_for_function('window.jeuPret',timeout=170000); print('pret',round(time.time()-t0,1),flush=True)
    src=open('/home/claude/tests/jeu25.py').read(); a=src.index("pg.evaluate('''()=>{ window.robot"); e=src.index("''')",a); pg.evaluate(src[a+len("pg.evaluate('''"):e]); pg.evaluate('window.PASSE=0.8'); pg.evaluate('()=>{'+R+EC+'}')
    L=[]; t=0; ch=None; fin=0
    while t<900:
        e=pg.evaluate('n=>robot(n)',120); t+=2; m=pg.evaluate("()=>{ const N=jeu.N; return [N.piste, N.etat.epee, N.A.ennemis?N.A.ennemis.length:0, N.EC&&N.EC.actif, JSON.stringify(MSG), document.title]; }")
        if e['chapitre']!=ch: ch=e['chapitre']; print(t,round(time.time()-t0),ch,m,len(pg.err),flush=True)
        if int(t)%int(sys.argv[2])==0: L.append(cv2.imdecode(np.frombuffer(base64.b64decode(pg.evaluate('()=>jeu.image(.85)').split(',')[1]),'u1'),1)); L[-1]=cv2.resize(L[-1],(480,270),interpolation=cv2.INTER_AREA)
        if ch=='fin': fin+=1
        if fin>3: break
    print('SANS MUSIQUE',pg.evaluate('()=>JSON.stringify(VIDE)')); print('FIN',t,round(time.time()-t0),m,'requetes',req[:4]); er=[x for x in pg.err if 'ReadPixels' not in x and 'GPU stall' not in x]; print('ERREURS',len(er),er[:5]); b.close()
while len(L)%6: L.append(np.zeros_like(L[0]))
cv2.imwrite('/tmp/entier.jpg',np.vstack([np.hstack(L[i:i+6]) for i in range(0,len(L),6)]),[1,85])
