from jeu25 import *
# reprise d'un coup, puis mat du berger : verifie annuler, mat, roi couche, repliques et passage a l'histoire
EC='''()=>{ const L=[[52,36],[12,28],[62,45],'A',[61,34],[1,18],[59,31],[6,21],[31,13]]; let k=0; window.JOURNAL=[]; window.CONDUITE=(N)=>{ const E=N.EC; if(!E.actif||E.occupe||N.choix) return; window.tq=(window.tq||0)+1; if(window.tq%20) return; if(k<L.length){ if(L[k]==='A'){ JOURNAL.push(['annuler',E.annuler(),E.P.trait,E.P.histoire.length]); k++; return; } const a=E.cliquer(L[k][0]), b=E.cliquer(L[k][1]); JOURNAL.push([k,a,b,E.P.etat]); k++; } }; }'''
import jeu25
run('echecs','/tmp/e2.jpg',[12,13.2,15,17,18.5,20,22,24.5,27,30,33,36],4,larg=640,avant=EC,port=8793)
