import sys; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
OUT = '/home/claude/captures/3.3/'
srv = serveur()
def calme(pg, n=60):
    for _ in range(8): pg.evaluate('jeu.passerPensee(); jeu.pas(25)')
    pg.evaluate(f'jeu.pas({n})')
try:
    with sync_playwright() as pw:
        b, pg, err = ouvrir(pw, 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html' + (sys.argv[2] if len(sys.argv) > 2 else ''))
        print('pret', attendre(pg, 'window.jeuPret === true', 120))
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(80); jeu.aide(false)')
        for item in sys.argv[1].split(';'):
            x, nom = item.split(':')
            pg.evaluate(f'jeu.reprise({x}); jeu.placer({x})'); calme(pg, 100)
            capture(pg, OUT + f'{nom}.jpg'); print(nom, pg.evaluate('JSON.stringify(jeu.etat)')[:300])
        print('\n'.join([e for e in err if 'google' not in e][:20]))
        b.close()
finally:
    srv.terminate()
