"""Photographie cinq salles du niveau, vides, pour la coupe du château vue de l'ascenseur"""
import sys,base64; from pilote import *
Q=[('cachots','cachots',float(sys.argv[1]) if len(sys.argv)>1 else 66),('cuisines','caves',507.5),('trone','trone',685.2),('cuisines','cuisines',530),('remparts','remparts',415),('ascenseurs','porte',208)]
for sc,nom,x in Q:
    J=Pilote(sc,q=1.0); J.va("A.mode==='jeu'",n=1500)
    J.p.evaluate("""([x,nom])=>{ const N=N26,A=N.A; N.arreterFils('scenario'); N.arreterFils('anime'); N.arreterFils('cine2'); N.pense.toutPasser(); A.points=[]; A.plaques=[]; A.lacher(); N.bandes=N.bandesC=0; A.chat.cacher(); if(nom==='cuisines'||nom==='caves') A.poser(A.h,x,0,1); A.h.pos.x=x; A.acteurs.forEach(a=>{ a.p.visible=false; }); A.camCote(0); A.cadre({zoom:nom==='porte'?1.0:.55,cx:x,cy:A.sol(x),dy:0,libre:true},true); const f=N.SC.majs; for(const k in f) if(k!=='roues'&&k!=='cage') delete f[k]; }""",[x,nom])
    if nom=='trone': J.p.evaluate("()=>{ const S=N26.S; S.lumiere('trone',0,1.7,0); S.lumiere('trone',1,2,0); S.lumiere('trone',2,.8,0); }")
    if nom=='cuisines': J.p.evaluate("()=>{ const S=N26.S; S.lumiere('cuisine',0,1.2,0); S.lumiere('cuisine',2,1,0); }")
    for _ in range(3): J.p.evaluate("()=>{ N26.A.acteurs.forEach(a=>{ a.p.visible=false; }); jeu.pas(12); }")
    J.grande('/tmp/salle.png'); from PIL import Image; Image.open('/tmp/salle.png').convert('RGB').save(f'/home/claude/ville/salle {nom}.jpg',quality=95); print(nom,flush=True); J.fermer()
