import sys, time; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
OUT = '/home/claude/captures/3.3/'
srv = serveur()
def calme(pg, n=60):
    for _ in range(6):
        pg.evaluate(f'jeu.passerPensee(); jeu.pas(20)')
    pg.evaluate(f'jeu.pas({n})')
try:
    with sync_playwright() as pw:
        b, pg, err = ouvrir(pw, 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html')
        print('pret', attendre(pg, 'window.jeuPret === true', 120))
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(80); jeu.aide(false)')
        for x, nom, extra in [(6400, 'ruines', ''), (35400, 'pont', ''), (44620, 'champignons', ''), (14400, 'coffre', '')]:
            pg.evaluate(f'jeu.reprise({x}); jeu.placer({x}); {extra}')
            calme(pg, 90)
            capture(pg, OUT + f'z1 {nom}.jpg'); print(nom, pg.evaluate('JSON.stringify(jeu.etat.zoneEtat)'), pg.evaluate('jeu.etat.y'))
        # liane : on la saisit en sautant depuis le champignon de gauche
        pg.evaluate('jeu.reprise(43260); jeu.placer(43260)'); calme(pg, 30)
        pg.evaluate("jeu.presse('ArrowRight'); jeu.presse('ShiftLeft'); jeu.presse('Space'); jeu.pas(4); jeu.relache('Space')")
        for i in range(60):
            pg.evaluate('jeu.pas(2)'); e = pg.evaluate('jeu.etat')
            if e['etatH'] == 'liane': break
        print('liane ?', e['etatH'], e['x'], e['y'])
        pg.evaluate('jeu.pas(30)'); capture(pg, OUT + 'z1 liane.jpg')
        pg.evaluate("jeu.relache('ArrowRight'); jeu.relache('ShiftLeft')")
        print('\n'.join([e for e in err if 'google' not in e][:20]))
        b.close()
finally:
    srv.terminate()
