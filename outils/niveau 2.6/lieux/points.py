import sys,json,importlib
M=importlib.import_module(sys.argv[1]); 
for n in sys.argv[2:]:
    L=getattr(M,n)(); json.dump(dict(points=L.points,feux=L.feux,sondes=L.sondes),open(f'/home/claude/b26/cuit/{n} points.json','w'),default=lambda o:float(o) if hasattr(o,'__float__') else list(o)); print('POINTS',n,flush=True)
