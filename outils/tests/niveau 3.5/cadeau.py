"""Le 3.5 dans la page « Cadeau Noël » : chargement, reprise d'une partie, artefact, fin, étape suivante."""
import sys, time, json, threading, http.server, os
from playwright.sync_api import sync_playwright
DEP = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def __init__(s, *a, **k): super().__init__(*a, directory=DEP, **k)
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1', 8799), Q).serve_forever, daemon=True).start()
ROBOT = open(sys.argv[1], encoding='utf8').read() if len(sys.argv) > 1 else ''
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 960, 'height': 540}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300]))
    pg.add_init_script("window.TEST35={qualite:0.3,reflets:0,reprise:1};")
    pg.goto('http://127.0.0.1:8799/index.html'); pg.wait_for_timeout(1200)
    etat = dict(chapitre='pardon', livres=True, bureau=True, archives=True, manuel=True, statue=True, cle=True, secrete=True, deduit=True, miroir=False, artefact=False, essais=0, phase=5, premiere='livres')
    pg.evaluate("(e)=>localStorage.setItem('cadeau-noel-3.5', JSON.stringify({t:Date.now(), etat:e}))", etat)
    i = pg.evaluate("sequence('roromanus').findIndex(e => e.id === '3.5')"); pg.evaluate(f"P.premiere = 'roromanus'; jouer({i}, true)")
    t = time.time(); fr = None
    while time.time() - t < 180 and not fr:
        pg.wait_for_timeout(1000)
        for f in pg.frames:
            if '3.5' in f.url:
                try:
                    if f.evaluate('!!window.jeuPret'): fr = f
                except Exception: pass
    print('étape', i, 'chargé en', round(time.time() - t, 1), 's', bool(fr))
    fr.evaluate("window.CAPS0=1; window.IMS=[]; window.im=()=>0; window.N=N35; window.pas=(n)=>jeu.pas(n); 0"); fr.evaluate(ROBOT)
    print(fr.evaluate("""(()=>{ let i=0; while(!N.choix&&i++<400) pas(1); const c=jeu.etat.choix; tape('KeyE'); pas(120); let r=jusqu(()=>N.J.jouable(),9000); const ch=N.etat.chapitre; N.J.placer(0.2,-8.6,Math.PI); N.J.reprendre(0); pas(40); tape('KeyE'); pas(14); jusqu(()=>N.fin&&N.fin.t>0.5,9000); return JSON.stringify([c,ch,!!N.fin,localStorage.getItem('cadeau-noel-3.5')]); })()"""))
    pg.wait_for_timeout(4500); print('étape suivante', pg.evaluate("P.i"), 'artefacts', pg.evaluate("P.artefacts")); print(pg.evaluate("document.getElementById('journal').textContent.split('\\n').slice(0,5)")); print('erreurs', err[:4]); b.close()
