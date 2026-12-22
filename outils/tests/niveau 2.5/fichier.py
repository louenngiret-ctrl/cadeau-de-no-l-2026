import sys,time; sys.path.insert(0,'/home/claude/tests'); from jouer import *
import urllib.parse
F=sys.argv[1]
with sync_playwright() as p:
    b,pg=nav(p,1280,720); req=[]; pg.on('request',lambda r: req.append(r.url[:120]) if not r.url.startswith('data:') and not r.url.startswith('blob:') else None)
    t=time.time(); pg.goto('file://'+urllib.parse.quote(F)); pg.wait_for_function('window.jeuPret',timeout=120000); print('pret en',round(time.time()-t,1),'s'); pg.wait_for_timeout(4000)
    print(pg.evaluate("JSON.stringify(jeu.etat)")[:300]); pg.keyboard.press('KeyE'); pg.wait_for_timeout(1500); print('son',pg.evaluate("jeu.N.son.ac&&jeu.N.son.ac.state"), 'piste', pg.evaluate("jeu.N.piste"))
    pg.screenshot(path='/home/claude/travail/vues/file.png'); print('requetes hors page',[r for r in req if not r.startswith('file:')], len(req)); print('ERREURS',propre(pg.err)[:6]); b.close()
