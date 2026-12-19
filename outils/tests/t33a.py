# Zone 1 : premières captures (départ, ruines, coffre, pont, champignons, éboulement)
import sys, time; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
OUT = '/home/claude/captures/3.3/'
srv = serveur()
try:
    with sync_playwright() as pw:
        b, pg, err = ouvrir(pw, 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html')
        ok = attendre(pg, 'window.jeuPret === true', 120); print('pret', ok)
        if not ok: print('\n'.join(err[:20])); sys.exit(1)
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true)')
        pg.evaluate('jeu.pas(120)')
        capture(pg, OUT + 'z1 01 depart.jpg'); print(pg.evaluate('JSON.stringify(jeu.etat)'))
        for x, nom in [(6300, 'ruines'), (12300, 'chemin haut'), (14400, 'coffre'), (18400, 'loups'), (27400, 'village'), (35500, 'pont'), (41100, 'champignons'), (43700, 'lianes'), (53500, 'avant eboulement')]:
            pg.evaluate(f'jeu.placer({x}); jeu.pas(70)')
            capture(pg, OUT + f'z1 {nom}.jpg'); print(nom, pg.evaluate('JSON.stringify(jeu.etat)'))
        print('\n'.join(err[:30]))
        b.close()
finally:
    srv.terminate()
