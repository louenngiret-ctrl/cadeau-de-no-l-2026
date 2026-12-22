# arrivée, débarquement, départ du passeur ; mesure la vitesse du bras : python3 tDebarque.py sortie.jpg nombre ecart
import sys; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
from PIL import Image
out=sys.argv[1]; n,e=map(int,sys.argv[2:4])
with session('?zone=barque') as (pg, err):
    pg.evaluate('jeu.figer(true); jeu.passerIntro(); jeu.pas(60); jeu.aide(false)'); 
    pg.evaluate("(()=>{const Z=window.N33?window.N33.Z:jeu.N.Z; Z.bq.x=25100})()"); pas(pg,30); F=[]; vmax=0; arr=False; k=0; prec=None
    for i in range(6000):
        s=E(pg); ze=s['zoneEtat']
        if s['zone']!='barque': break
        if s['pensee']: pg.evaluate('jeu.passerPensee()'); pas(pg,20); continue
        if s['choix']: pg.evaluate('jeu.choisir(0)'); pas(pg,5); continue
        if s['ligne'] and not pg.evaluate("!!jeu.N.Z.bq.debarque"): pas(pg,25); pg.evaluate('jeu.passerLigne()'); pas(pg,3); continue
        if pg.evaluate("!!jeu.N.Z.bq.debarque"):
            if k%e==0 and len(F)<n: f=f'/home/claude/captures/z/db {len(F)}.jpg'; capture(pg,f); F.append(f); print(len(F)-1, pg.evaluate("[jeu.N.Z.bq.debarque.e, Math.round(jeu.N.Z.bq.x), Math.round(jeu.N.h.x), Math.round(jeu.N.h.y), Math.round(jeu.N.Z.bq.vr)]"))
            pg.evaluate("jeu.dessiner()"); a=pg.evaluate("jeu.N.Z.passeur.rotBras")
            if prec is not None: vmax=max(vmax,abs(a-prec)); (abs(a-prec)>4 and print('  saut', k, round(prec,1), round(a,1), pg.evaluate('JSON.stringify([jeu.N.Z.bq.debarque.e,+jeu.N.Z.bq.phase.toFixed(2),+jeu.N.Z.bq.du.toFixed(2),jeu.N.Z.rameDbg])')))
            prec=a; k+=1; pas(pg,1)
        else: pas(pg,6)
    print('plus grand mouvement du bras entre deux images (degrés) :', round(vmax,2))
    if F:
        W=Image.new('RGB',(1920,360*((len(F)+2)//3)))
        for i,f in enumerate(F): im=Image.open(f); im.thumbnail((640,360)); W.paste(im,((i%3)*640,(i//3)*360))
        W.save(out,quality=86)
    print('err',err[:5])
