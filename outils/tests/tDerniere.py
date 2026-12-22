# Scénario : moments clés de chaque zone (coffres, éboulement, caverne, fontaine, ponton, barque, cerfs, ours, statue)
import sys, json; sys.path.insert(0, '/home/claude/tests')
from base import *
from playwright.sync_api import sync_playwright
OUT = '/home/claude/captures/3.3/'
URL = 'http://127.0.0.1:8765/niveaux/3.3%20La%20travers%C3%A9e%20de%20la%20for%C3%AAt/index.html'
srv = serveur()
def E(pg): return pg.evaluate('jeu.etat')
def pas(pg, n): pg.evaluate(f'jeu.pas({n})')
def touche(pg, k, n=3): pg.evaluate(f"jeu.presse('{k}'); jeu.pas({n}); jeu.relache('{k}')")
def avancer(pg, cond, max_pas=3000, choix=0, cap=None, lignes=None):
    """fait avancer le jeu : passe pensées et répliques, choisit l'option choix, jusqu'à cond (expression JS sur e=jeu.etat)"""
    for i in range(max_pas // 10):
        e = E(pg)
        if pg.evaluate(f'(() => {{ const e = jeu.etat; return {cond}; }})()'): return e
        if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22); continue
        if e['choix']:
            if cap: capture(pg, OUT + cap + ' choix.jpg'); cap = None
            pg.evaluate(f'jeu.choisir({choix})'); pas(pg, 5); continue
        if e['ligne']:
            if lignes is not None: lignes.append(e['ligne'])
            pas(pg, 30); pg.evaluate('jeu.passerLigne()'); pas(pg, 4); continue
        pas(pg, 10)
    return E(pg)
def placer(pg, x, y=None):
    pg.evaluate(f'jeu.reprise({x}); jeu.placer({x})'); pas(pg, 6)
    for i in range(12):
        e = E(pg)
        if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22)
        else: pas(pg, 6)
def zone(pg, nom, x=None):
    pg.evaluate(f"jeu.aller('{nom}'{', ' + str(x) if x is not None else ''})"); pas(pg, 30)
try:
    with sync_playwright() as pw:
        b, pg, err = ouvrir(pw, URL + '?zone=barque')
        print('pret', attendre(pg, 'window.jeuPret === true', 120))
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)')
        e = avancer(pg, 'e.ligne && e.ligne.startsWith("Vous venez")', 6000); pas(pg, 60); capture(pg, OUT + 't barque.jpg')
        pg.evaluate('jeu.N.Z.bq.x = 17000'); pas(pg, 200); e = avancer(pg, '!e.dialogue', 4000); capture(pg, OUT + 't barque brulee.jpg')
        pg.evaluate('jeu.aller("cerfs", 33500)'); pas(pg, 40); pg.evaluate('jeu.N.Z.passerAvant(33500)')
        placer(pg, 33600); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 60); pg.evaluate("jeu.relache('ArrowRight')")
        e = avancer(pg, 'e.zoneEtat.ours.startsWith("combat")', 3000); print('ours', e['zoneEtat']['ours'])
        for i in range(1500):
            e = E(pg); o = e['zoneEtat']['ours']
            if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22); continue
            if o.startswith('parti'): break
            if ':epuise' in o:
                x = pg.evaluate('jeu.N.Z.ours.x'); pg.evaluate(f'jeu.placer({x} - 330)'); pas(pg, 5); touche(pg, 'KeyE')
            pas(pg, 10)
        print('ours fin', E(pg)['zoneEtat']['ours'])
        placer(pg, 39000); pg.evaluate("jeu.presse('ArrowRight')")
        e = avancer(pg, 'e.zoneEtat.statue !== "avant"', 1500); pg.evaluate("jeu.relache('ArrowRight')"); pas(pg, 30)
        pg.evaluate("jeu.presse('ArrowRight')"); e = avancer(pg, 'e.zoneEtat.statue === "fin"', 1500); pg.evaluate("jeu.relache('ArrowRight')")
        pas(pg, 300); capture(pg, OUT + 't statue.jpg')
        e = avancer(pg, 'e.pensee', 1500); pas(pg, 60); capture(pg, OUT + 't statue pensee.jpg')
        import base64
        for i in range(4000):
            e=E(pg)
            if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg,4); continue
            if e['fondu']>0: break
            pas(pg,1)
        d=pg.evaluate("(() => { const N=jeu.N, a=N.fondu.a; jeu.sansInterface(true); N.fondu.a=0; jeu.dessiner(); const u=document.getElementById('jeu').toDataURL('image/png'); N.fondu.a=a; jeu.sansInterface(false); return u; })()")
        open('/home/claude/sortie/3.3 dernière image avant la vidéo 3.4.png','wb').write(base64.b64decode(d.split(',')[1])); print('image', e['fondu'], e['z'])
        print('\n'.join([x for x in err if 'google' not in x][:30]))
        b.close()
finally:
    srv.terminate()
