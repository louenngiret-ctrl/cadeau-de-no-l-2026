# M pendant les scènes filmées : éboulement, fontaine, cerfs
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
def M(pg): pg.evaluate("jeu.presse('LettreM'); jeu.presse('KeyM'); jeu.pas(2); jeu.relache('LettreM'); jeu.relache('KeyM')")
with session() as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.aide(false)'); pg.evaluate('jeu.aller("foret", 55000)'); pas(pg,40); pg.evaluate("window.N33.Z.decl.forEach(d=>d.fait=true)"); placer(pg,55600)
    pg.evaluate('jeu.placer(56000)'); pas(pg,40); M(pg); n=0
    while pg.evaluate("window.N33.Z.ebou.etat")!='fini' and n<900: pas(pg,2); n+=2
    pas(pg,30); capture(pg,'/home/claude/captures/z/ra 0.jpg'); print('éboulement passé en', n, 'images ;', E(pg)['pensee'])
    pg.evaluate("jeu.donner({torche:true})"); zone(pg,'caverne',40400); pg.evaluate("window.N33.Z.decl.forEach(d=>d.fait=true); window.N33.Z.ennemis.length=0"); placer(pg,42050)
    pg.evaluate("jeu.presse('ArrowUp')"); pas(pg,70); pg.evaluate("jeu.relache('ArrowUp')"); pas(pg,10); touche(pg,'KeyE',4); pas(pg,20); n=0; k=0
    while n<3000:
        s=E(pg)
        if s['choix']: pg.evaluate('jeu.choisir(0)'); pas(pg,4); n+=4; continue
        if s['fee']=='suit' and not s['dialogue']: break
        if n%24==0: M(pg); k+=1
        pas(pg,4); n+=4
    pas(pg,90); capture(pg,'/home/claude/captures/z/ra 1.jpg'); print('fontaine passée en', n, 'images, appuis', k, '| torche', pg.evaluate("window.N33.Z.torche"), 'cam', pg.evaluate("window.N33.Z.camScene"), E(pg)['etatH'], E(pg)['nomene'])
    zone(pg,'cerfs',13000); placer(pg,13700); pg.evaluate("window.N33.Z.decl.forEach(d=>d.fait=true)"); pg.evaluate("jeu.presse('ArrowRight')"); n=0; k=0
    for i in range(80):
        pas(pg,10)
        if E(pg)['zoneEtat']['scene']!='avant': break
    pg.evaluate("jeu.relache('ArrowRight')")
    while E(pg)['zoneEtat']['scene']!='fini' and n<3000: M(pg) if n%24==0 else None; pas(pg,4); n+=4
    pas(pg,60); capture(pg,'/home/claude/captures/z/ra 2.jpg'); print('cerfs passés en', n, 'images', E(pg)['etatH']); print(err[:4])
