import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur()
with sync_playwright() as p:
    for sc in ('combat1','boss'):
        b,pg=ouvrir(p,sc); v0=None
        for i in range(60):
            e=json.loads(pg.evaluate("__av(1,{})")); s=(e['vie'],e['etatH'],e['chapitre'],round(e['voile']),e['mode'])
            if s!=v0: print(sc,e['temps'],s,e['v'],pg.evaluate('jeu.N.etat.essais')); v0=s
            if pg.evaluate('jeu.N.etat.essais')>=2: break
        sauve(pg.evaluate('jeu.image()'),f'/home/claude/travail/vues/ko_{sc}.jpg'); print(propre(pg.err)[:3]); b.close()
    # échecs : défaite des blancs puis nulle
    b,pg=ouvrir(p,'echecs'); pg.evaluate("__av(5,{})")
    pg.evaluate("""()=>{window.__joue=(s)=>{for(const m of s.split(' ')){jeu.N.EC.cliquer(ECHECS.numero(m.slice(0,2)));jeu.N.EC.cliquer(ECHECS.numero(m.slice(2,4)));__av(1.3,{auto:false});}return jeu.N.EC.P.etat}}""")
    print(pg.evaluate("__joue('f2f3 e7e5 g2g4 d8h4')")); sauve(pg.evaluate('jeu.image()'),'/home/claude/travail/vues/ko_mat.jpg'); e=json.loads(pg.evaluate("__av(14,{})")); print(e['chapitre'],e['echecs']); print(pg.evaluate("__joue('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8')")); pg.evaluate("__av(.6,{auto:false})"); sauve(pg.evaluate('jeu.image()'),'/home/claude/travail/vues/ko_nulle.jpg'); e=json.loads(pg.evaluate("__av(14,{})")); print(e['chapitre'],e['echecs'])
    # promotion et prise en passant dans le jeu
    print(pg.evaluate("__joue('h2h4 g7g5 h4g5 h7h6 g5h6 a7a6 h6h7 a6a5 h7g8')"),pg.evaluate("jeu.etat.choix")); sauve(pg.evaluate('jeu.image()'),'/home/claude/travail/vues/ko_promo.jpg'); pg.evaluate("__av(3,{})"); print(pg.evaluate("JSON.stringify(jeu.N.EC.P.cases[6])")); sauve(pg.evaluate('jeu.image()'),'/home/claude/travail/vues/ko_promo2.jpg')
    print(propre(pg.err)[:3]); b.close()
