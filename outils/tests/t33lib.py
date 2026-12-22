import sys, base64, contextlib; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html'
def E(pg): return pg.evaluate('jeu.etat')
def pas(pg, n): pg.evaluate(f'jeu.pas({n})')
def touche(pg, k, n=3): pg.evaluate(f"jeu.presse('{k}'); jeu.pas({n}); jeu.relache('{k}')")
def avancer(pg, cond, max_pas=3000, choix=0):
    for i in range(max_pas // 10):
        e = E(pg)
        if pg.evaluate(f'(() => {{ const e = jeu.etat; return {cond}; }})()'): return e
        if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22); continue
        if e['choix']: pg.evaluate(f'jeu.choisir({choix})'); pas(pg, 5); continue
        if e['ligne']: pas(pg, 30); pg.evaluate('jeu.passerLigne()'); pas(pg, 4); continue
        pas(pg, 10)
    return E(pg)
def placer(pg, x):
    pg.evaluate(f'jeu.reprise({x}); jeu.placer({x})'); pas(pg, 6)
    for i in range(12):
        e = E(pg)
        if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22)
        else: pas(pg, 6)
def zone(pg, nom, x=None):
    pg.evaluate(f"jeu.aller('{nom}'{', ' + str(x) if x is not None else ''})"); pas(pg, 30)
@contextlib.contextmanager
def session(q=''):
    srv = serveur()
    try:
        with sync_playwright() as pw:
            b, pg, err = ouvrir(pw, URL + q)
            if not attendre(pg, 'window.jeuPret === true', 120): print('PAS PRET', err[:10])
            yield pg, err
            b.close()
    finally: srv.terminate()
