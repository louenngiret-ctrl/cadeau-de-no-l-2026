import sys; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur()
with sync_playwright() as p:
    for sc in ('combat1','boss'):
        b,pg=ouvrir(p,sc)
        for i in range(90):
            e=json.loads(pg.evaluate("__av(1,{})"))
            if pg.evaluate('jeu.N.etat.essais')>=2 and e['vie']>=6 and e['mode']=='jeu': break
        pg.evaluate("__av(.8,{})"); print(sc,e['temps'],e['vie']); sauve(pg.evaluate('jeu.image()'),f'/home/claude/travail/vues/lunes_{sc}.jpg'); print(propre(pg.err)[:3]); b.close()
