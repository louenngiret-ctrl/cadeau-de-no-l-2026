# calcule seulement les sondes de lumière d'un lieu (celles qui éclairent les personnages) et les range avec le reste
import sys,importlib,time,json; sys.path.insert(0,'/home/claude/b26'); from kit import *
def sonder(L,spp=400):
    sc=L.sc; S=L.sondes; V=[];F=[]; DI=[(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]; r=.03
    for iz in range(S['nz']):
        for iy in range(S['ny']):
            for ix in range(S['nx']):
                p=(S['x0']+ix*S['dx'],S['y0']+iy*S['dy'],S['z0']+iz*S['dz'])
                for d in DI: n=Vector(B(d)); t=n.orthogonal().normalized(); b=n.cross(t); c0=Vector(B(p))+n*.004; i=len(V); V+=[tuple(c0+t*r),tuple(c0-t*r*.5+b*r*.87),tuple(c0-t*r*.5-b*r*.87)]; F.append((i,i+1,i+2))
    me=bpy.data.meshes.new('sondes'); me.from_pydata(V,[],F); so=bpy.data.objects.new('sondes',me); sc.collection.objects.link(so); mm=bpy.data.materials.new('blanc'); mm.use_nodes=True; me.materials.append(mm); cc=me.color_attributes.new('Cuit','FLOAT_COLOR','POINT'); me.color_attributes.active_color=cc
    for a in ('visible_diffuse','visible_glossy','visible_shadow','visible_transmission','visible_volume_scatter'): setattr(so,a,False)
    b=sc.render.bake; b.use_pass_direct=True; b.use_pass_indirect=True; b.use_pass_color=False; b.use_clear=True; b.target='VERTEX_COLORS'; R={}
    for k in sorted({o['fam'] for o in L.lampes}|({getattr(L,'fondF',1)} if getattr(L,'fondK',0) else set())):
        L.cycles(spp); L.famille(k); sc.cycles.use_denoising=False; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active=so; t=time.time(); bpy.ops.object.bake(type='DIFFUSE'); c=so.data.color_attributes['Cuit']; a=np.empty(len(c.data)*4,dtype=np.float32); c.data.foreach_get('color',a); a=a.reshape(-1,3,4)[:,:,:3].mean((1,2)); R[f'S||{k}']=a; print('  sondes',L.nom,'famille',k,len(a),'max',float(a.max()),'moy',float(a.mean()),round(time.time()-t),'s',flush=True)
    f='/home/claude/b26/cuit/'+L.nom+'.npz'; Z=dict(np.load(f)); Z.update(R); I=json.loads(str(Z['info'])); I['sondes']=S; Z['info']=json.dumps(I); np.savez(f,**Z)
if __name__=='__main__': m=importlib.import_module(sys.argv[2]); L=getattr(m,sys.argv[1])(); L.batir(getattr(L,'taille',2048)); sonder(L,int(sys.argv[3]) if len(sys.argv)>3 else 400)
