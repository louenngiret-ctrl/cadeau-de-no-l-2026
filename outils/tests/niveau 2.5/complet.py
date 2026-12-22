import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur(); V='/home/claude/travail/vues/'
with sync_playwright() as p:
    b,pg=nav(p,1280,720); pg.add_init_script('window.TEST25={qualite:.34};'+JS+open('/home/claude/tests/robot.js').read()); pg.goto('http://127.0.0.1:8765/tests/complet.html'); f=[x for x in pg.frames if 'niveaux' in x.url][0]; f.wait_for_function('window.jeuPret',timeout=90000)
    f.evaluate("""()=>{const r=window.__robot,M='e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'.split(' ');let k=0;window.__robot=(N,i)=>{if(N.EC.actif&&!N.EC.occupe&&i%50===0&&k<M.length){N.EC.cliquer(ECHECS.numero(M[k].slice(0,2)));if(N.EC.cliquer(ECHECS.numero(M[k].slice(2))))k++;}r(N,i);};}""")
    ch=None; t=0
    while t<900:
        e=json.loads(f.evaluate("__av(2,{robot:1})")); t+=2
        if e['chapitre']!=ch: ch=e['chapitre']; print(t,'s',ch,'| musique',e['musique'],'| vie',e.get('vie'),'| recu',pg.evaluate('JSON.stringify(recu)'))
        if e['fin'] : break
    f.evaluate("__av(3,{})"); print('messages',pg.evaluate('JSON.stringify(recu)')); print('essais',f.evaluate('jeu.N.etat.essais')); print('ERREURS',propre(pg.err)[:6]); b.close()
