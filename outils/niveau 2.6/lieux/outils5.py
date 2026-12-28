# outils de la chambre v0.5 : tissus et bois sur les modèles, objets chanfreinés, coussins, silhouettes de bronze
from lieux4 import *
from props import *
import numpy as np,cv2
N5='/home/claude/src/n5/'; NU="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Chambre de la reine/Nouveau modele 3D + asset/"; KD='/home/claude/depot/assets/La chambre de la reine/'
PC='/home/claude/src/ph/chambre/%s/1k/%s_1k.gltf'
import types
def geler(f,n=0):   # fige les variables d'une surface au moment où on la pose (sinon elle prendrait leur dernière valeur)
    if not isinstance(f,types.FunctionType) or not f.__closure__ or n>4: return f
    try: C=tuple(types.CellType(geler(c.cell_contents,n+1) if isinstance(c.cell_contents,types.FunctionType) and c.cell_contents is not f else c.cell_contents) for c in f.__closure__)
    except ValueError: return f
    return types.FunctionType(f.__code__,f.__globals__,f.__name__,f.__defaults__,C)
_surf=Lieu.surf
def surf_(s,f,*a,**k):
    if k.get('uvw'): k['uvw']=geler(k['uvw'])
    return _surf(s,geler(f),*a,**k)
Lieu.surf=surf_
def toile(L,nom,teinte=(1,1,1),obj=None):   # matière d'objet faite d'une de nos images (carreau en mètres)
    c='toile '+nom+str(teinte)
    if c in L.mats: return L.mats[c]
    m=bpy.data.materials.new(c); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.7; b.inputs['Specular IOR Level'].default_value=.2; t=N.nodes.new('ShaderNodeTexImage'); f=TX[nom]['f'] if nom in TX else nom; t.image=bpy.data.images.load(f,check_existing=True); mx=N.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*teinte,1); N.links.new(t.outputs[0],mx.inputs[6]); N.links.new(mx.outputs[2],b.inputs['Base Color'])
    m['fait']=1; m['objet']='toile'; m['teinte']=list(teinte); m['base']=[1,1,1]; m['metal']=.6 if nom=='dorure' else 0; L.mats[c]=m; return m
def uv_boite(me,k):   # projection sur l'axe dominant, en carreaux de k mètres
    u=me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); 
    for l in [q for q in me.uv_layers if q.name!='UVMap']: me.uv_layers.remove(l)
    u=me.uv_layers['UVMap']
    for p in me.polygons:
        n=p.normal; a=max(range(3),key=lambda i:abs(n[i])); i,j=[(1,2),(0,2),(0,1)][a]
        for q in p.loop_indices: c=me.vertices[me.loops[q].vertex_index].co; u.data[q].uv=(c[i]/k,c[j]/k)
def ranger_objet(L,q,cle): q.hide_render=True; q.hide_viewport=True; q.hide_set(True); L.cache[cle]=q; return q
def tissu(L,cle,f,mat,h=None,l=None,p=None,rot=(0,0,0),tri=None,garde=None,ote=None,dens=1,debout=False,choix=None):
    """Modèle sans image, habillé d'une de nos matières. mat : (nom, teinte) ou liste ; choix(centre, 0..1 en hauteur) -> indice"""
    if cle in L.cache: return L.cache[cle]
    av=set(bpy.data.objects); e=f.lower().rsplit('.',1)[-1]
    if e=='obj': bpy.ops.wm.obj_import(filepath=f)
    elif e=='fbx':
        import io_scene_fbx.import_fbx as FB; FB.blen_read_light=lambda *a,**k: bpy.data.lights.new('x','POINT'); bpy.ops.import_scene.fbx(filepath=f)
    else: bpy.ops.import_scene.gltf(filepath=f)
    N=[o for o in bpy.data.objects if o not in av]; M=[o for o in N if o.type=='MESH' and (not garde or re.search(garde,o.name)) and not (ote and re.search(ote,o.name))]; bpy.context.view_layer.update(); Q=[]
    for o in M: m=o.data.copy(); m.transform(o.matrix_world); q=bpy.data.objects.new(cle,m); L.sc.collection.objects.link(q); Q.append(q)
    for o in N: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in Q]; bpy.context.view_layer.objects.active=Q[0]
    if len(Q)>1: bpy.ops.object.join()
    q=bpy.context.view_layer.objects.active; q.name=cle; me=q.data; me.transform(Euler(rot).to_matrix().to_4x4()); n=sum(len(p.vertices)-2 for p in me.polygons)
    if tri and n>tri: d=q.modifiers.new('d','DECIMATE'); d.ratio=tri/n; bpy.ops.object.modifier_apply(modifier='d'); me=q.data
    if debout:   # l'axe le plus mince devient la profondeur
        c=np.array([v.co for v in me.vertices]); t=c.max(0)-c.min(0); a=int(np.argmin(t)); 
        if a==2: me.transform(Euler((PI/2,0,0)).to_matrix().to_4x4())
        elif a==0: me.transform(Euler((0,0,PI/2)).to_matrix().to_4x4())
    L.normer(q,h,l,True,p); MA=mat if isinstance(mat,list) else [mat]; me.materials.clear(); [me.materials.append(toile(L,*a)) for a in MA]; uv_boite(me,(TX[MA[0][0]]['m'] if MA[0][0] in TX else 1)/dens); H=q['taille'][2]
    for p_ in me.polygons: p_.material_index=choix(p_.center,p_.center[2]/H) if choix else 0; p_.use_smooth=True
    return ranger_objet(L,q,cle)
class Bloc:
    """Un objet fait de formes simples, avec un chanfrein : bois, cuir, or… m : matières [(nom, teinte)]"""
    def __init__(s,m): s.m=m; s.V=[];s.F=[];s.I=[]
    def boite(s,x0,x1,y0,y1,z0,z1,i=0):
        b=len(s.V); s.V+=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; Q=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; s.F+=[tuple(b+q for q in f) for f in Q]; s.I+=[i]*6; return s
    def grille(s,f,nu,nv,i=0):
        b=len(s.V)
        for v in range(nv+1):
            for u in range(nu+1): s.V.append(tuple(f(u/nu,v/nv)))
        for v in range(nv):
            for u in range(nu): k=b+v*(nu+1)+u; s.F.append((k,k+1,k+nu+2,k+nu+1)); s.I.append(i)
        return s
    def tour(s,c,P,i=0,nu=16): n=len(P)-1; return s.grille(lambda u,v:(lambda q:(c[0]+q[0]*math.sin(2*PI*u),c[1]+q[1],c[2]+q[0]*math.cos(2*PI*u)))(P[int(round(v*n))]),nu,n,i)
    def tube(s,L_,r,i=0,n=8):
        p=Prop(); p.repere(); p.tube(L_,r,'or_',n); b=len(s.V); s.V+=p.V; s.F+=[tuple(b+q for q in f) for f in p.F]; s.I+=[i]*len(p.F); return s
    def objet(s,L,cle,ch=.004,seg=2,dens=1):
        me=bpy.data.meshes.new(cle); me.from_pydata([B(v) for v in s.V],[],s.F); [me.materials.append(toile(L,*a)) for a in s.m]; me.polygons.foreach_set('material_index',s.I); q=bpy.data.objects.new(cle,me); L.sc.collection.objects.link(q); bpy.context.view_layer.objects.active=q; bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); bm=__import__('bmesh').new(); bm.from_mesh(me); __import__('bmesh').ops.recalc_face_normals(bm,faces=bm.faces) if ch else None; bm.to_mesh(me); bm.free()
        if ch: d=q.modifiers.new('b','BEVEL'); d.width=ch; d.segments=seg; d.limit_method='ANGLE'; d.angle_limit=.6; bpy.ops.object.modifier_apply(modifier='b')
        me=q.data; me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); d=q.modifiers.new('e','EDGE_SPLIT'); d.split_angle=.75; bpy.ops.object.modifier_apply(modifier='e'); uv_boite(q.data,TX[s.m[0][0]]['m']/dens); c=np.array([v.co for v in q.data.vertices]); q['taille']=(c.max(0)-c.min(0)).tolist(); return ranger_objet(L,q,cle)
def silhouette(L,cle,png,h,ep,mat):
    """La silhouette d'un dessin de Louenn, découpée dans une plaque de métal"""
    a=np.array(__import__('PIL.Image',fromlist=['x']).open(png).convert('RGBA'))[:,:,3]; a=cv2.copyMakeBorder(a,6,6,6,6,cv2.BORDER_CONSTANT); a=cv2.GaussianBlur(a,(0,0),2.0); m=(a>95).astype(np.uint8); C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); C=[c[:,0].astype(float) for c in C if cv2.contourArea(c)>60]; k=h/(a.shape[0]-12); w=a.shape[1]; b=Bloc([mat]); 
    for c in C:
        n=max(12,int(len(c)/5)); i=np.linspace(0,len(c),n,endpoint=False).astype(int); g=np.stack([np.convolve(np.r_[c[-4:,j],c[:,j],c[:4,j]],np.ones(9)/9,'valid') for j in (0,1)],1)[i]; P=[((w/2-x)*k*-1,(a.shape[0]-6-y)*k) for x,y in g]; 
        for (e,z) in ((1,ep/2),(0,-ep/2)): b0=len(b.V); b.V+=[(x,y,z) for x,y in P]; b.F.append(tuple(range(b0,b0+n)) if e else tuple(range(b0+n-1,b0-1,-1))); b.I.append(0)
        b0=len(b.V)-2*n
        for q in range(n): r=(q+1)%n; b.F.append((b0+q,b0+n+q,b0+n+r,b0+r)); b.I.append(0)
    return b.objet(L,cle,.0035,2)
