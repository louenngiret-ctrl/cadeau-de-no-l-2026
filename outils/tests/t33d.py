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
        b, pg, err = ouvrir(pw, URL)
        print('pret', attendre(pg, 'window.jeuPret === true', 120))
        pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)')
        # --- 1. coffre de la torche
        placer(pg, 14500); pas(pg, 20); touche(pg, 'KeyE')
        pas(pg, 70); capture(pg, OUT + 's1 torche.jpg')
        e = avancer(pg, 'e.torche && !e.pensee && e.etatH === "libre"'); print('torche', e['torche'])
        # --- 2. éboulement, entrée de la caverne
        placer(pg, 55800); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 60); pg.evaluate("jeu.relache('ArrowRight')")
        pas(pg, 120); capture(pg, OUT + 's2 eboulement.jpg')
        e = avancer(pg, 'e.zoneEtat && e.zoneEtat.eboulement === "fini" && e.etatH === "libre" && !e.pensee'); print('eboulement', e['zoneEtat'])
        pg.evaluate('jeu.placer(55700)'); pas(pg, 10); touche(pg, 'KeyE'); pas(pg, 60); capture(pg, OUT + 's2 entree caverne.jpg')
        e = avancer(pg, 'e.zone === "caverne" && e.fondu < 0.05', 3000); print('zone', e['zone'])
        # --- 3. caverne : squelette, coffre de l'artefact
        placer(pg, 5800); pas(pg, 90)
        for i in range(40):
            if E(pg)['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22)
            pg.evaluate("jeu.presse('KeyQ'); jeu.pas(3); jeu.relache('KeyQ'); jeu.pas(25)")
            if any('os' in x for x in E(pg)['ennemis'] if x.startswith('squelette:')): break
        pas(pg, 20); capture(pg, OUT + 's3 squelette os.jpg'); print('ennemis', E(pg)['ennemis'])
        placer(pg, 12560); pas(pg, 30); touche(pg, 'KeyE'); pas(pg, 95); capture(pg, OUT + 's3 artefact.jpg')
        e = avancer(pg, 'e.artefact && !e.pensee && e.etatH === "libre"'); print('artefact', e['artefact'])
        placer(pg, 20000); pas(pg, 160); capture(pg, OUT + 's3 pioche.jpg'); print('pioche', E(pg)['ennemis'])
        # --- 4. la fontaine et Nomène
        placer(pg, 42150); pas(pg, 20)
        pg.evaluate("jeu.presse('ArrowUp')"); pas(pg, 70); pg.evaluate("jeu.relache('ArrowUp')"); pas(pg, 10); print('prof', E(pg)['prof'])
        touche(pg, 'KeyE'); pas(pg, 10)
        lignes = []
        e = avancer(pg, 'e.fee === "cine" && e.ligne && e.ligne.startsWith("Haaaa")', 2000, lignes=lignes); pas(pg, 40); capture(pg, OUT + 's4 nomene sort.jpg')
        e = avancer(pg, 'e.ligne && e.ligne.startsWith("Enchantée, Romane")', 2000, lignes=lignes); pas(pg, 60); capture(pg, OUT + 's4 dialogue.jpg')
        e = avancer(pg, 'e.fee === "suit" && !e.dialogue', 4000, choix=2, cap='s4', lignes=lignes); pas(pg, 60); capture(pg, OUT + 's4 alliance.jpg'); print('nomene', e['nomene'], len(lignes), 'répliques')
        pg.evaluate("jeu.presse('ArrowDown')"); pas(pg, 60); pg.evaluate("jeu.relache('ArrowDown')")
        # --- 5. sortie de la caverne → marécages
        placer(pg, 47700); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 120); pg.evaluate("jeu.relache('ArrowRight')"); capture(pg, OUT + 's5 sortie.jpg')
        e = avancer(pg, 'e.zone === "marecages" && e.fondu < 0.05', 3000); print('zone', e['zone']); pas(pg, 40); capture(pg, OUT + 's5 marecages.jpg')
        # --- 6. le ponton, le passeur
        placer(pg, 20050); pas(pg, 60); touche(pg, 'KeyE')
        e = avancer(pg, 'e.ligne && e.ligne.startsWith("Vous souhaitez")', 2000); pas(pg, 50); capture(pg, OUT + 's6 passeur.jpg')
        e = avancer(pg, 'e.zone === "barque" && e.fondu < 0.05', 4000); print('zone', e['zone'])
        # --- 7. la traversée
        pas(pg, 60); capture(pg, OUT + 's7 barque depart.jpg')
        e = avancer(pg, 'e.ligne && e.ligne.startsWith("Vous venez")', 6000); pas(pg, 40); capture(pg, OUT + 's7 barque passeur.jpg')
        e = avancer(pg, '!e.dialogue', 3000, choix=1); print('barque', e['zoneEtat'])
        pg.evaluate('jeu.N.Z.bq.x = 9100'); e = avancer(pg, 'e.ligne && e.ligne.startsWith("Drakulah")', 6000); pas(pg, 30); capture(pg, OUT + 's7 drakulah.jpg')
        pg.evaluate('jeu.N.Z.bq.x = Math.max(jeu.N.Z.bq.x, 17500)'); e = avancer(pg, 'e.ligne && e.ligne.startsWith("Abandonnés")', 6000); pas(pg, 30); capture(pg, OUT + 's7 foret brulee.jpg')
        e = avancer(pg, '!e.dialogue', 3000); pg.evaluate('jeu.N.Z.bq.x = 32950'); e = avancer(pg, 'e.ligne && e.ligne.startsWith("Prenez garde")', 6000); pas(pg, 30); capture(pg, OUT + 's7 arrivee.jpg')
        e = avancer(pg, 'e.zone === "cerfs" && e.fondu < 0.05', 5000); print('zone', e['zone'])
        # --- 8. les cerfs
        placer(pg, 13950); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 60); pg.evaluate("jeu.relache('ArrowRight')")
        e = avancer(pg, 'e.zoneEtat.scene === "dos" && e.pensee', 1500); capture(pg, OUT + 's8 cerfs de dos.jpg')
        e = avancer(pg, 'e.zoneEtat.scene === "roi" && e.pensee && e.pensee.startsWith("Ce cerf")', 3000); capture(pg, OUT + 's8 roi des cerfs.jpg')
        e = avancer(pg, 'e.zoneEtat.scene === "fini"', 3000); print('cerfs', e['zoneEtat'])
        placer(pg, 21900); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 30); pg.evaluate("jeu.relache('ArrowRight')")
        e = avancer(pg, 'e.zoneEtat.debandade === "fuite"', 2000); pas(pg, 140); capture(pg, OUT + 's9 debandade.jpg'); pas(pg, 60); capture(pg, OUT + 's9 debandade 2.jpg')
        e = avancer(pg, 'e.zoneEtat.debandade === "fini" && !e.pensee', 3000)
        # --- 10. la bifurcation
        placer(pg, 25700); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 60); pg.evaluate("jeu.relache('ArrowRight')")
        e = avancer(pg, 'e.ligne && e.ligne.startsWith("Bon… Je crois")', 2000); pas(pg, 40); capture(pg, OUT + 's10 adieux.jpg')
        e = avancer(pg, 'e.zoneEtat.bif === "envol"', 3000); pas(pg, 160); capture(pg, OUT + 's10 envol.jpg')
        e = avancer(pg, 'e.zoneEtat.bif === "fini" && !e.pensee', 3000); print('bif', e['zoneEtat'], e['nomene'])
        # --- 11. l'ours
        placer(pg, 33700); pg.evaluate("jeu.presse('ArrowRight')"); pas(pg, 40); pg.evaluate("jeu.relache('ArrowRight')")
        e = avancer(pg, 'e.zoneEtat.ours.startsWith("surgit")', 1000); pas(pg, 80); capture(pg, OUT + 's11 ours surgit.jpg')
        e = avancer(pg, 'e.zoneEtat.ours.startsWith("combat")', 3000); print('ours', e['zoneEtat']['ours'])
        caps = 0
        for i in range(900):
            e = E(pg); o = e['zoneEtat']['ours']
            if e['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg, 22); continue
            if o.startswith('parti'): break
            if ':epuise' in o:
                x = pg.evaluate('jeu.N.Z.ours.x'); pg.evaluate(f'jeu.placer({x} - 330)'); pas(pg, 5)
                if caps == 0: capture(pg, OUT + 's11 ours epuise.jpg'); caps = 1
                touche(pg, 'KeyE')
            if i == 60: capture(pg, OUT + 's11 ours combat.jpg')
            pas(pg, 10)
        print('ours fin', E(pg)['zoneEtat']['ours']); capture(pg, OUT + 's11 ours part.jpg')
        # --- 12. la statue
        placer(pg, 39000); pg.evaluate("jeu.presse('ArrowRight')")
        e = avancer(pg, 'e.zoneEtat.statue !== "avant"', 1500); pg.evaluate("jeu.relache('ArrowRight')"); pas(pg, 30)
        pg.evaluate("jeu.presse('ArrowRight')"); e = avancer(pg, 'e.zoneEtat.statue === "fin"', 1500); pg.evaluate("jeu.relache('ArrowRight')")
        pas(pg, 240); capture(pg, OUT + 's12 statue.jpg')
        e = avancer(pg, 'e.fin', 4000); pas(pg, 60); capture(pg, OUT + 's12 fin.jpg'); print('fin', e['fin'])
        print('\n'.join([x for x in err if 'google' not in x][:30]))
        b.close()
finally:
    srv.terminate()
