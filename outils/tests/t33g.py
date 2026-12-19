import sys; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
import urllib.parse
with sync_playwright() as pw:
    for f in ['3.3 La traversée de la forêt v0.1.html', '3.2 Les cailloux du golem v0.4.html']:
        b, pg, err = ouvrir(pw, 'file://' + urllib.parse.quote('/home/claude/livraison/' + f))
        ok = attendre(pg, 'window.jeuPret === true', 240); print(f, 'pret', ok)
        if ok and f.startswith('3.3'):
            pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.pas(60); jeu.aide(false); jeu.placer(23300); jeu.pas(60)')
            capture(pg, '/home/claude/captures/3.3/fichier unique.jpg')
            r = pg.evaluate('jeu.aller("caverne", 26000).then(() => "ok")'); pg.evaluate('jeu.pas(120)'); capture(pg, '/home/claude/captures/3.3/fichier unique caverne.jpg'); print('caverne', r)
        print([e for e in err if 'google' not in e][:8])
        b.close()
