from jeu25 import *
h=serveur(8831); src=open('/home/claude/tests/jeu25.py').read(); a=src.index("pg.evaluate('''()=>{ window.robot"); e=src.index("''')",a); ROB=src[a+len("pg.evaluate('''"):e]
R=open('/home/claude/tests/robot25.js').read(); E2=open('/home/claude/tests/entier.py').read(); i=E2.index("EC='''")+6; EC=E2[i:E2.index("'''",i)].replace('%%','%').replace('window.DIEU=%s','window.DIEU=1')
with sync_playwright() as p:
    b,pg=nav(p,1280,720); mq=[]; pg.on('response',lambda r: mq.append(urllib.parse.unquote(r.url[-110:])) if r.status==404 else None); pg.add_init_script('if(self!==top)window.TEST25={qualite:.3};'); pg.goto('http://127.0.0.1:8831/index.html'); pg.wait_for_timeout(1500)
    print(pg.evaluate("""()=>{P={i:0,premiere:'cacasouille',artefacts:[],forcer:'cacasouille'};seq=sequence('cacasouille');const i=seq.findIndex(e=>e.id==='2.5');sauver();jouer(i,true);return [i,seq[i].titre,seq[i+1].titre]}"""))
    for _ in range(80):
        f=[x for x in pg.frames if '2.5' in x.url]
        if f and f[0].evaluate('!!window.jeuPret'): break
        pg.wait_for_timeout(500)
    f=f[0]; print(urllib.parse.unquote(f.url[-60:])); f.evaluate(ROB); f.evaluate('window.PASSE=.6'); f.evaluate('()=>{'+R+EC+'}'); ch=None
    for t in range(0,900,2):
        s=f.evaluate('n=>robot(n)',120)
        if s['chapitre']!=ch: ch=s['chapitre']; print(t,ch,end=' | ',flush=True)
        if ch=='fin': break
    pg.wait_for_timeout(2500); print(pg.evaluate("[JSON.stringify(P),document.querySelector('.carton')&&document.querySelector('.carton').innerText]")); print('404',mq[:6]); print('ERR',[x[:200] for x in pg.err if 'ReadPixels' not in x and 'GPU stall' not in x][:4]); b.close()
h.shutdown()
