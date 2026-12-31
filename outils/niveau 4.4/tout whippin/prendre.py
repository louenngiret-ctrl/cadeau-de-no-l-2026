import sys,json,os,zipfile; sys.path.insert(0,'/home/claude/prod/outils'); from telecharger import *
A=json.load(open(SRC+'/plan_opengameart.json'))['assets']; O='/home/claude/n46/oga/'; T=[]
for k in open(sys.argv[1]).read().split():
    c=[x for x in A if x==k or x.startswith(k)] ; 
    if not c: print('ABSENT',k); continue
    k=c[0]; r=A[k]['repo']; M=[l for l in manifeste(r) if l[0].startswith(k+'/')]
    for l in M:
        if int(l[1])<21e6: T.append((r,l,O+l[0]))
print(sum(int(t[1][1]) for t in T)//1e6,'Mo'); lot(T)
