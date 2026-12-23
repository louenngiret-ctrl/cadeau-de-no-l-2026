from jeu25 import *
# defaites et reprises : personne ne joue, puis echecs perdus / nulle / promotion
h=serveur(8821); U='http://127.0.0.1:8821/'+urllib.parse.quote('niveaux/2.5 Le miroir de la Lune/index.html')
src=open('/home/claude/tests/jeu25.py').read(); a=src.index("pg.evaluate('''()=>{ window.robot"); e=src.index("''')",a); ROB=src[a+len("pg.evaluate('''"):e]
with sync_playwright() as p:
    for sc in ('combat1','boss','echecs'):
        b,pg=nav(p,1280,720); pg.add_init_script('window.TEST25={qualite:.3}'); pg.goto(U+'?scene='+sc); pg.wait_for_function('window.jeuPret',timeout=90000); pg.evaluate(ROB); pg.evaluate('window.PASSE=0.6'); ims=[]
        if sc!='echecs':
            v0=None
            for i in range(130):
                e_=pg.evaluate('n=>robot(n)',60); s=pg.evaluate("()=>[jeu.N.A.h.vie,jeu.N.etat.essais,jeu.N.etat.chapitre,Math.round(jeu.N.voile),jeu.N.A.mode]")
                if s!=v0: print(sc,i,s); v0=s
                if s[1]>=2 and s[3]==0 and s[0]>3: break
        else:
            J='''(L)=>{ const E=jeu.N.EC; for(const m of L.split(' ')){ let g=0; while((!E.actif||E.occupe)&&g++<900) robot(1); const n=(q)=>(8-+q[1])*8+'abcdefgh'.indexOf(q[0]); E.cliquer(n(m.slice(0,2))); E.cliquer(n(m.slice(2,4))); robot(30); } let g=0; while(E.occupe&&g++<300) robot(1); return [E.P.etat,E.P.raison,!!jeu.N.choix]; }'''
            pg.evaluate('n=>robot(n)',300); print('mat noir',pg.evaluate(J,'f2f3 e7e5 g2g4 d8h4')); pg.evaluate('n=>robot(n)',900); print(pg.evaluate("()=>[jeu.N.etat.chapitre,jeu.N.EC.actif,jeu.N.EC.P.histoire.length]"))
            print('nulle',pg.evaluate(J,'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8')); pg.evaluate('n=>robot(n)',900); print(pg.evaluate("()=>[jeu.N.etat.chapitre,jeu.N.EC.actif,jeu.N.EC.P.histoire.length]"))
            pg.evaluate('window.PASSE=99'); print('promo',pg.evaluate(J,'h2h4 g7g5 h4g5 h7h6 g5h6 a7a6 h6h7 a6a5 h7g8')); pg.evaluate('window.PASSE=.6'); pg.evaluate('n=>robot(n)',200); print(pg.evaluate("()=>{const q=jeu.N.EC.P.cases[6];return [q&&q.t,q&&q.c]}")); print('annuler',pg.evaluate("()=>{const E=jeu.N.EC;let g=0;while(E.occupe&&g++<400)robot(1);return [E.annuler(),E.P.histoire.length,E.P.cases[6]&&E.P.cases[6].t]}"))
        print('ERR',[x[:200] for x in pg.err if 'ReadPixels' not in x and 'GPU stall' not in x][:3]); b.close()
h.shutdown()
