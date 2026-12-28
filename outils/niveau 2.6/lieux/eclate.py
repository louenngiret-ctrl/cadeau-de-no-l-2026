import bpy,sys,numpy as np,math,os,json
sys.path.insert(0,'/home/claude/b26')
src,pref,tri,marge=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
O=[o for o in bpy.data.objects if o.type=='MESH']; bpy.ops.object.select_all(action='DESELECT')
for o in O: o.select_set(True)
bpy.context.view_layer.objects.active=O[0]
if len(O)>1: bpy.ops.object.join()
o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
m=o.data
import bmesh
bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6*max(o.dimensions)); bm.to_mesh(m); bm.free()
n=len(m.vertices); co=np.empty(n*3); m.vertices.foreach_get('co',co); co=co.reshape(-1,3); ed=np.empty(len(m.edges)*2,dtype=np.int64); m.edges.foreach_get('vertices',ed); ed=ed.reshape(-1,2)
P=np.arange(n)
while True:
    a=np.minimum(P[ed[:,0]],P[ed[:,1]]); Q=P.copy(); np.minimum.at(Q,ed[:,0],a); np.minimum.at(Q,ed[:,1],a); Q=Q[Q]
    if (Q==P).all(): break
    P=Q
u,inv=np.unique(P,return_inverse=True); K=len(u); lo=np.full((K,3),1e9); hi=np.full((K,3),-1e9); np.minimum.at(lo,inv,co); np.maximum.at(hi,inv,co); print('composants',K, o.dimensions[:])
g=list(range(K)); R=lambda i: i if g[i]==i else R(g[i])
sys.setrecursionlimit(100000)
mg=marge*max(o.dimensions)
idx=np.argsort(lo[:,0])
for ii,i in enumerate(idx):
    for j in idx[ii+1:]:
        if lo[j,0]>hi[i,0]+mg: break
        if (lo[j]<=hi[i]+mg).all() and (hi[j]>=lo[i]-mg).all():
            a,b=R(i),R(j)
            if a!=b: g[a]=b
G=np.array([R(i) for i in range(K)]); ug,ig=np.unique(G,return_inverse=True); print('objets',len(ug)); gv=ig[inv]
fv=np.array([p.vertices[0] for p in m.polygons]); gf=gv[fv]
C=[]
for k in range(len(ug)):
    s=co[gv==k]; C.append((k,s.min(0),s.max(0),(gf==k).sum()))
os.makedirs('/home/claude/src/l3d/'+pref,exist_ok=True)
C=[c for c in C if c[3]>150]; pl=min(range(3),key=lambda a:0) 
# ordre de lecture : du haut vers le bas, de gauche à droite (z puis x)
C.sort(key=lambda c:(-round((c[1][2]+c[2][2])/2/(max(o.dimensions)*.06)),(c[1][0]+c[2][0])/2)); print(len(C))
for q,(k,a,b,nf) in enumerate(C):
    bm=bmesh.new(); bm.from_mesh(m); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f,t in zip(bm.faces,gf) if t!=k],context='FACES'); me=bpy.data.meshes.new(f'p{q}'); bm.to_mesh(me); bm.free()
    for mt in m.materials: me.materials.append(mt)
    x=bpy.data.objects.new(f'p{q}',me); bpy.context.scene.collection.objects.link(x)
    if nf>tri: d=x.modifiers.new('d','DECIMATE'); d.ratio=tri/nf
    bpy.ops.object.select_all(action='DESELECT'); x.select_set(True); bpy.ops.export_scene.gltf(filepath=f'/home/claude/src/l3d/{pref}/{q:03d}.glb',export_format='GLB',use_selection=True,export_apply=True,export_image_format='WEBP',export_animations=False); bpy.data.objects.remove(x)
