import sys; sys.path.insert(0, '/home/claude/tests')
from playwright.sync_api import sync_playwright
from base import serveur
srv = serveur()
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome'); pg = b.new_page(viewport={'width': 1280, 'height': 720}); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto('http://127.0.0.1:8765/index.html'); pg.wait_for_timeout(1500)
    i = pg.evaluate("sequence('roromanus').findIndex(e => e.id === '3.3')")
    pg.evaluate(f"P.premiere = 'roromanus'; jouer({i}, true)"); pg.wait_for_timeout(25000)
    fr = pg.frames[1] if len(pg.frames) > 1 else None
    print('etape', i, 'iframe', fr.url if fr else None)
    ok = fr.evaluate("() => !!(window.jeu && window.N33)") if fr else False
    print('niveau charge', ok)
    if ok:
        fr.evaluate("jeu.figer(true); jeu.passerIntro(); jeu.pas(30); jeu.donner && jeu.donner('artefact')")
        fr.evaluate("window.parent.postMessage({cadeau:'artefact', nom:'Secondaire n°2'}, '*'); window.parent.postMessage({cadeau:'fin'}, '*')"); pg.wait_for_timeout(2500)
        print(pg.evaluate("document.getElementById('journal').textContent.split('\\n').slice(0,5)"))
        print('suite', pg.evaluate("P.i"), 'artefacts', pg.evaluate("P.artefacts"))
    print('err', err[:3]); b.close()
srv.terminate()
