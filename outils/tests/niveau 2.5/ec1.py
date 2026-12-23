from jeu25 import *
EC='''()=>{ const L=[[52,36],[12,28],[62,45],[1,18],[61,34],[11,27],[36,27]]; let k=0; window.CONDUITE=(N)=>{ const E=N.EC; if(!E.actif||E.occupe||N.choix) return; window.tq=(window.tq||0)+1; if(window.tq%40) return; if(k<L.length){ E.cliquer(L[k][0]); { E.cliquer(L[k][1]); k++; } } }; }'''
import sys
run('echecs','/tmp/e1.jpg',[3,4.4,5.2,7.6,9,10.2,10.7,11.2,11.7,12.2,13.4,15],4,larg=800,avant=EC,port=8792)
