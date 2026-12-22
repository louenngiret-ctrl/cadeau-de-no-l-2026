import sys,glob,os,urllib.parse; sys.path.insert(0,'/home/claude/tests'); from jouer import *
serveur(); D='/home/claude/cadeau-de-no-l-2026'
with sync_playwright() as p:
    for q in ['index.html']+sorted(os.path.relpath(x,D) for x in glob.glob(D+'/niveaux/*/index.html')):
        b,pg=nav(p,1280,720); pg.goto('http://127.0.0.1:8765/'+urllib.parse.quote(q)); pg.wait_for_timeout(9000); t=pg.evaluate("document.body.innerText.slice(0,80).replace(/\\n/g,' ')"); e=propre(pg.err); print('OK' if not e and 'Erreur' not in t else 'KO',q,e[:2],t if 'Erreur' in t else ''); b.close()
