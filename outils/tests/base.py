# Outils de test : serveur local du dépôt + navigateur sans écran
import subprocess, time, os, sys, json, asyncio
from playwright.sync_api import sync_playwright
DEP = '/home/claude/depot'
def serveur(port=8765):
    p = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=DEP, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8); return p
def ouvrir(pw, url, w=1920, h=1080):
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': w, 'height': h})
    erreurs = []
    pg.on('pageerror', lambda e: erreurs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: erreurs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.goto(url); return b, pg, erreurs
def attendre(pg, cond, t=60):
    t0 = time.time()
    while time.time() - t0 < t:
        try:
            if pg.evaluate(cond): return True
        except Exception: pass
        time.sleep(0.2)
    return False
def capture(pg, chemin):
    pg.evaluate("() => { if (window.jeu && jeu.dessiner) jeu.dessiner(); }")
    d = pg.evaluate("() => document.getElementById('jeu').toDataURL('image/jpeg', 0.85)")
    import base64; open(chemin, 'wb').write(base64.b64decode(d.split(',')[1]))
