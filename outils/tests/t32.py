import sys; sys.path.insert(0, '.')
from base import *
srv = serveur()
out = '/home/claude/captures/3.2'; os.makedirs(out, exist_ok=True)
with sync_playwright() as pw:
    b, pg, err = ouvrir(pw, 'http://127.0.0.1:8765/niveaux/3.2%20Les%20cailloux%20du%20golem/index.html')
    assert attendre(pg, 'window.jeuPret === true', 90), 'pas prêt'
    pg.evaluate('jeu.figer(true)')
    E = lambda: pg.evaluate('jeu.etat')
    def avancer(n=10): pg.evaluate(f'jeu.pas({n})')
    vus = set(); k = 0
    def derouler(fin, maxi=4000, cb=None):
        global k
        for i in range(maxi):
            e = E()
            if fin(e): return e
            if cb: cb(e)
            if e['choix']: pg.evaluate('jeu.choisir(0)')
            elif e['ligne'] and e['ligne'] not in vus: vus.add(e['ligne']); avancer(60); pg.evaluate('jeu.passerLigne()')
            elif e['pensee']: pg.evaluate('jeu.passerPensee()'); avancer(20)
            else: avancer(10)
        raise Exception('bloqué ' + json.dumps(E()))
    derouler(lambda e: e['quete'] == 'en cours')
    print('quête acceptée', E()['x'])
    pg.evaluate('jeu.donnerCailloux(15)'); pg.evaluate('jeu.placer(12300)'); avancer(30)
    pg.evaluate("jeu.presse('KeyE')"); avancer(2); pg.evaluate("jeu.relache('KeyE')")
    def cb(e):
        global k
        l = e['ligne'] or ''
        if ('boîte du Soleil' in l or 'statue' in l or 'femme' in l) and ('c' + l) not in vus:
            vus.add('c' + l); k += 1; avancer(90); capture(pg, f'{out}/dialogue {k}.jpg')
    st = {'vol': False, 'band': False}
    def cb2(e):
        cb(e)
        if e['boite'] and not st['band']: st['band'] = True; avancer(110); capture(pg, f'{out}/bandeau boite.jpg')
    def cbv(e):
        cb2(e)
        if not st['vol'] and e['principal'] is False and e['golem'] == 'donne': avancer(55); capture(pg, f'{out}/boite qui vole.jpg'); st['vol'] = True
    derouler(lambda e: e['golem'] in ('marche', 'parti') and not e['dialogue'], cb=cbv)
    e = E(); print('après dialogue', e['boite'], e['principal'], e['golem'])
    avancer(60)
    pg.evaluate("jeu.presse('KeyF')"); avancer(2); pg.evaluate("jeu.relache('KeyF')"); avancer(26); capture(pg, f'{out}/onde 1.jpg'); avancer(20); capture(pg, f'{out}/onde 2.jpg')
    print('ondes', E()['ondes'], 'etatH', E()['etatH'])
    print('erreurs', err[:10])
    b.close()
srv.terminate()
