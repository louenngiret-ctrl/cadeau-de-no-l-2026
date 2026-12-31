import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from banc import *
for sc in ('traversee','melee','boss','marches'):
    b=Banc('index.html',q='?scene='+sc,qualite=.3); b.attendre('window.jeuPret||window.jeuErreur',180)
    r=b.js("""()=>{ const N=N44,A=N.A,H=[]; let k=0; const avance=(n)=>{for(let i=0;i<n;i++){const D=N.dialogue,L=D&&D.ligne; if(L&&L.fin&&!L.voix&&!D.o.auto){L.att=(L.att||0)+1;if(L.att>20)N.suivante();} jeu.pas(1);} };
      while(A.mode!=='jeu'&&k++<4000){ if(N.passable&&!N.dialogue) N.passe=true; avance(1); } H.push('jeu '+N.etat.chapitre+' '+k);
      for(let e=0;e<2;e++){ avance(120); A.C.inv=A.R.inv=0; const T=[]; for(const o of [A.h,A.s]){ o.vie=0; } const h=A.h; A.surKO&&T.push('surKO'); if(A.mettreKO) {A.mettreKO(A.h);} H.push(['avant',A.h.etat,A.s.etat,T.join()]); if(A.surKO) A.surKO(); avance(300); H.push(['apres',A.mode,A.h.etat,[A.C.vie,A.R.vie],[A.C.vieMax,A.R.vieMax],N.voile.toFixed(2),A.h.pos.z.toFixed(0),N.etat.essais]); }
      return H; }""")
    print(sc,r,[x for x in b.err if 'GPU' not in x and '404' not in x][:3]); b.fin()
