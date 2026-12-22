import sys, glob, os, urllib.parse; sys.path.insert(0, '/home/claude/tests')
from playwright.sync_api import sync_playwright
from base import serveur
srv = serveur()
DEP = '/home/claude/depot'
pages = ['index.html'] + sorted(os.path.relpath(p, DEP) for p in glob.glob(DEP + '/niveaux/*/index.html'))
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome')
    for p in pages:
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); err = []
        pg.on('pageerror', lambda e, err=err: err.append(str(e)[:120]))
        pg.goto('http://127.0.0.1:8765/' + urllib.parse.quote(p)); pg.wait_for_timeout(9000)
        txt = pg.evaluate("document.body.innerText.slice(0,80).replace(/\\n/g,' ')")
        print(('OK ' if not err and 'Erreur' not in txt else 'KO ') + p, err[:2], '' if 'Erreur' not in txt else txt)
        pg.close()
    b.close()
srv.terminate()
