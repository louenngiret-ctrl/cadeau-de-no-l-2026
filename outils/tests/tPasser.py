# M passe tout : chaque niveau à dialogues, avec la vraie touche ; on vérifie que rien ne reste bloqué
import sys, json, urllib.parse; sys.path.insert(0,'/home/claude/tests')
from base import *
srv=serveur()
M="jeu.presse('LettreM'); jeu.presse('KeyM'); jeu.pas(2); jeu.relache('LettreM'); jeu.relache('KeyM')"
with sync_playwright() as pw:
    for n in (sys.argv[1:] or []):
        b,pg,err=ouvrir(pw,'http://127.0.0.1:8765/niveaux/'+urllib.parse.quote(n)+'/index.html'); attendre(pg,'window.jeuPret===true',90)
        pg.evaluate('jeu.figer(true); jeu.pas(70)'); pg.evaluate(M); pg.evaluate('jeu.pas(80)'); e=pg.evaluate('jeu.etat'); print(n,'| rouleau passé :', not e.get('intro'))
        k=0
        for i in range(60):
            e=pg.evaluate('jeu.etat')
            if e.get('choix'): pg.evaluate('jeu.choisir(0); jeu.pas(6)'); continue
            if e.get('ligne') or e.get('pensee'): 
                if k==0: pg.evaluate('jeu.pas(40)'); capture(pg,f'/home/claude/captures/z/M {n[:3]}.jpg')
                k+=1; pg.evaluate(M)
            pg.evaluate('jeu.pas(12)')
        e=pg.evaluate('jeu.etat'); print('   appuis',k,'| reste :',{c:e.get(c) for c in ('pensee','ligne','choix','etatH','quete','dialogue')},[x for x in err if 'favicon' not in x and '404' not in x][:3]); b.close()
    b,pg,err=ouvrir(pw,'http://127.0.0.1:8765/niveaux/'+urllib.parse.quote("3.3 La traversée de la forêt")+'/index.html'); attendre(pg,'window.jeuPret===true',90)
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.invincible(true); jeu.pas(60); jeu.donner({torche:true})')
    def suite(cond,maxi=4000,nom=''):
        k=0; t=0; vu=False
        while t<maxi:
            e=pg.evaluate('jeu.etat')
            if pg.evaluate(f'(() => {{ const e = jeu.etat; return {cond}; }})()'): return k,round(t/60,1),True
            if e['choix']: pg.evaluate('jeu.choisir(0); jeu.pas(6)'); t+=6; continue
            if e['ligne'] or e['pensee']:
                if e['ligne'] and not vu: vu=True; pg.evaluate('jeu.pas(40)'); capture(pg,f'/home/claude/captures/z/M 3.3 {nom}.jpg')
                k+=1; pg.evaluate(M)
            if e['zone']=='barque' and not e['dialogue'] and t%60<12: k+=1; pg.evaluate(M)
            pg.evaluate('jeu.pas(12)'); t+=12
        return k,round(t/60,1),pg.evaluate('jeu.etat')
    E33=lambda: pg.evaluate('jeu.etat')
    C=pg.evaluate("(() => { const z=window.N33.C.zones; return { ponton:z.marecages.objets.find(o=>o.t==='ponton') }; })()"); print(C)
    pg.evaluate('jeu.aller("marecages",300); jeu.pas(40)'); p=C['ponton']; pg.evaluate(f"jeu.placer({p['x']+800}); jeu.pas(40)"); suite("!e.pensee",400)
    pg.evaluate("jeu.presse('KeyE'); jeu.pas(2); jeu.relache('KeyE'); jeu.pas(4)")
    print('ponton → barque',suite("e.zone==='barque'",6000,'ponton')); pg.evaluate('jeu.pas(120)')
    print('barque → cerfs',suite("e.zone==='cerfs'",9000,'barque')); print(E33()['zone'],err[:3]); b.close()
srv.terminate()
