import sys; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
srv = serveur()
try:
    with sync_playwright() as pw:
        b, pg, err = ouvrir(pw, 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html?zone=caverne')
        attendre(pg, 'window.jeuPret === true', 120)
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false); jeu.placer(5800); jeu.pas(10)')
        for i in range(8):
            pg.evaluate('jeu.passerPensee(); jeu.pas(25)')
        print(pg.evaluate('(() => { const e = jeu.N.Z.ennemis[0], h = jeu.N.h; return [e.etat, Math.round(e.x), e.vie, h.x, h.regard, h.etat, jeu.etat.pensee, jeu.etat.gel]; })()'))
        for i in range(6):
            pg.evaluate("jeu.presse('KeyQ'); jeu.pas(2); jeu.relache('KeyQ')")
            r = []
            for j in range(14):
                pg.evaluate('jeu.pas(2)'); r.append(pg.evaluate('(() => { const e = jeu.N.Z.ennemis[0], h = jeu.N.h; return h.etat + "/" + h.t.toFixed(2) + " " + e.etat + " v" + e.vie + " x" + Math.round(e.x); })()'))
            print(r[0], r[4], r[8], r[13])
        b.close()
finally:
    srv.terminate()
