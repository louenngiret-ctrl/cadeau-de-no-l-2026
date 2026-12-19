import sys; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
import base64
srv = serveur()
try:
    with sync_playwright() as pw:
        b, pg, err = ouvrir(pw, 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html?zone=marecages')
        attendre(pg, 'window.jeuPret === true', 120)
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.pas(60); jeu.aide(false); jeu.placer(1500); jeu.pas(60)')
        for etape, code in [('fond', 'Z.F.fond()'), ('sol', 'Z.F.fond(); N.foretT(); Z.F.sol(); Z.F.decorArriere(); N.monde(); Z.dessinerArriere()'), ('tout', 'jeu.dessiner()')]:
            d = pg.evaluate("() => { const N = jeu.N, Z = N.Z; " + code + "; return document.getElementById('jeu').toDataURL('image/jpeg', 0.8); }")
            open(f'/tmp/dbg {etape}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))
        b.close()
finally:
    srv.terminate()
