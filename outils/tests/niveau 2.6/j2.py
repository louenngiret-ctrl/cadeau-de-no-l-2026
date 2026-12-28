"""gros plans : j2.py sortie scene expo x:zoom[:dy] … (images au format 1920)"""
import sys; from pilote import *
out,sc,ex=sys.argv[1],sys.argv[2],float(sys.argv[3]); J=Pilote(sc,q=1); J.va("A.mode==='jeu'",n=2600); L=[]
for a in sys.argv[4:]:
    q=list(map(float,a.split(':')))+[0]; x,z,dy=q[0],q[1],q[2]
    J.p.evaluate("([x,z,dy,e])=>{ const N=N26,A=N.A; N.arreterFils('scenario'); N.pense.toutPasser(); A.poser(A.h,x-1.6/z,0,1); A.prendre(); A.cadre({zoom:z,av:1.6/z,dy},true); A.camCote(0); N.hudC=0; if(e>0){ for(const l of ['couloir','armes','cachots','ascenseurs']) if(N.S.lieux[l]) for(let i=0;i<3;i++) N.S.lumiere(l,i,e,0); } }",[x,z,dy,ex]); J.va(n=16); f=f'/tmp/j {len(L)}.jpg'; J.image(f); L.append(f)
E=[e for e in J.err if '404' not in e]; print(E[:6]); J.fermer(); planche(L,out,2)
