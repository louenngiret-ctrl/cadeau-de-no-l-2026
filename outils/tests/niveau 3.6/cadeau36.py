"""Le 3.6 dans la page « Cadeau Noël » : chargement, reprise d'une partie, artefact, fin, étape suivante."""
import sys, time, json, threading, http.server, os
from playwright.sync_api import sync_playwright
DEP='/home/claude/depot'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def __init__(s, *a, **k): super().__init__(*a, directory=DEP, **k)
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 8799), Q).serve_forever, daemon=True).start()
ROBOT = open(sys.argv[1], encoding='utf8').read() if len(sys.argv) > 1 else ''
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 960, 'height': 540}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300]))
    pg.add_init_script("window.TEST36={qualite:0.3,reflets:0,sans3d:false};")
    pg.goto('http://127.0.0.1:8799/index.html'); pg.wait_for_timeout(1200)
    etat = dict(chapitre='refuge', partie=2, atelier=True, manivelle=True, bassin=True, chambre=True, carnet=True, passage=True, boite=True, pos=[29.5,4.6,3.14])
    pg.evaluate("(e)=>localStorage.setItem('cadeau-noel-3.6', JSON.stringify({t:Date.now(), etat:e}))", etat)
    i = pg.evaluate("sequence('roromanus').findIndex(e => e.id === '3.6')"); pg.evaluate(f"P.premiere = 'roromanus'; jouer({i}, true)")
    t = time.time(); fr = None
    while time.time() - t < 180 and not fr:
        pg.wait_for_timeout(1000)
        for f in pg.frames:
            if '3.6' in f.url:
                try:
                    if f.evaluate('!!window.jeuPret'): fr = f
                except Exception: pass
    print('étape', i, 'chargé en', round(time.time() - t, 1), 's', bool(fr))
    fr.evaluate("window.CAPS0=1; window.IMS=[]; window.im=()=>0; window.N=N35; window.pas=(n)=>jeu.pas(n); 0"); fr.evaluate(ROBOT)
    print(fr.evaluate("""(()=>{ let i=0; while(!N.choix&&i++<400) pas(1); const c=jeu.etat.choix; tape('KeyE'); jusqu(()=>jeu.etat.mode==='jeu',900); const e=JSON.stringify([jeu.etat.obj,jeu.etat.h]); va(37.5,1.9); vise(37.5,0); tape('KeyE'); pas(5); i=0; while(!N.carton2&&i++<900){ if(N.pense.active){pas(10);tape('KeyE');} else pas(1);} pas(60); tape('KeyE'); pas(10); i=0; while(jeu.etat.mode!=='jeu'&&i<2500){ if(N.pense.active&&i%60===50) tape('KeyE'); pas(1); i++; } va(30.8,6.0); i=0; while(!N.fin&&i++<3000){ if(N.pense.active&&i%60===50) tape('KeyE'); pas(1);} return JSON.stringify([c,e,!!N.fin,localStorage.getItem('cadeau-noel-3.6')]); })()"""))
    pg.wait_for_timeout(4500); print('étape suivante', pg.evaluate("P.i"), 'artefacts', pg.evaluate("P.artefacts")); print(pg.evaluate("document.getElementById('journal').textContent.split('\\n').slice(0,5)")); print('erreurs', err[:4]); b.close()
