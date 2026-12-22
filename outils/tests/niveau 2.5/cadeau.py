import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur(); JR=JS+open('/home/claude/tests/robot.js').read()
with sync_playwright() as p:
    b,pg=nav(p,1280,720); pg.add_init_script('if(self!==top)window.TEST25={qualite:.34};'+JR); pg.goto('http://127.0.0.1:8765/index.html'); pg.wait_for_timeout(1500)
    print(pg.evaluate("""()=>{P={i:0,premiere:'cacasouille',artefacts:[],forcer:'cacasouille'};seq=sequence('cacasouille');const i=seq.findIndex(e=>e.id==='2.5');sauver();jouer(i,true);return [i,seq[i].titre,seq[i+1].titre]}"""))
    for _ in range(60):
        f=[x for x in pg.frames if '2.5' in x.url]
        if f and f[0].evaluate('!!window.jeuPret'): break
        pg.wait_for_timeout(500)
    f=f[0]; f.evaluate("""()=>{const r=window.__robot,M='e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'.split(' ');let k=0;window.__robot=(N,i)=>{if(N.EC.actif&&!N.EC.occupe&&i%50===0&&k<M.length){N.EC.cliquer(ECHECS.numero(M[k].slice(0,2)));if(N.EC.cliquer(ECHECS.numero(M[k].slice(2))))k++;}r(N,i);};}""")
    ch=None
    for t in range(0,1000,2):
        e=json.loads(f.evaluate("__av(2,{robot:1})"))
        if e['chapitre']!=ch: ch=e['chapitre']; print(t,ch,e.get('vie'),end=' | ',flush=True)
        if e['fin']: break
    print('essais',f.evaluate('jeu.N.etat.essais')); f.evaluate("__av(2.5,{})"); pg.wait_for_timeout(2500); print(pg.evaluate("[JSON.stringify(P),document.querySelector('.carton')&&document.querySelector('.carton').innerText]")); print('ERREURS',propre(pg.err)[:6]); b.close()
