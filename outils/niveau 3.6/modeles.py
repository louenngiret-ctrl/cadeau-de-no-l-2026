# Modèles 3D du refuge : ceux que Louenn a fournis, allégés, remis à l'échelle (mètres), posés au sol, exportés en GLB.
# python3 modeles.py <nom> ; sans nom, la liste. Matières : « T » = textures du modèle ; « M:<matière>:r,g,b » = matière du jeu (scene.js), UV en mètres.
import bpy,sys,os,json,math,glob,zipfile,struct,subprocess
import numpy as np, mathutils
A='/home/claude/arch'; P="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Refuge de la déesse/Partie 2 3D/Modele 3D"; W='/home/claude/g36/m3'
PH=lambda z,**k:dict(ph=z,**k); F=lambda f,**k:dict(f=f,**k)
L={
 'chaise bleue':PH('painted_wooden_chair_02'),'chaise peinte':PH('painted_wooden_chair_01'),'chaise a bascule':PH('Rockingchair_01',tri=6000),'table ronde':PH('round_wooden_table_01',tri=4500),'table basse':PH('WoodenTable_01'),'commode chinoise':PH('chinese_commode',l=1.7,tri=4500),'lit de jour':PH('vintage_day_bed'),'coussins':PH('throw_pillows_01',l=.72,tri=2600,tex=512),
 'lit gothique':PH('GothicBed_01',tri=9000,tex=1024),'lustre lanternes':PH('lantern_chandelier_01',tri=4500),'lustre':PH('Chandelier_03',tri=11000),'jardiniere':PH('planter_box_01',tri=2600),'pot':PH('planter_pot_clay',tri=900),'succulente':PH('potted_plant_04',tri=4000),'arrosoir':PH('watering_can_metal_01',tri=3500),'tuyau':PH('garden_hose_wall_mounted_01',tri=4500),'sacs':PH('compost_bags',tri=4500),
 'paravent':PH('chinese_screen_panels',tex=1024),'flechettes':PH('dartboard',tri=2500),'chimie':PH('chemistry_set',tri=13000),
 'oeuf suspendu':F(P+'/Hchair1.obj',ote=['Plane'],garde=['Plane.002'],h=2.0,piece=1500,m={'blue_fabric':'velours:.10,.36,.36','blue_fabric.001':'velours:.72,.40,.30','blue_fabric.002':'velours:.80,.62,.36','newwood':'osier:.80,.56,.34','wood':'osier:.55,.36,.20'}),
 'pouf poire':F(P+'/Mad.obj',h=.80,tri=3200,m={'*':'velours:.55,.22,.26'}),'panier':F(P+'/cesta+bonita.obj',h=.36,tri=6500,m={'*':'osier:.86,.62,.36'}),
 'reflex':F(P+'/OLYMPUS+E-510.obj',l=.15,tri=5200,m={'*':'noir mat:.055,.055,.06'}),'poterie 1':F(P+'/Pottery.obj',seul='Pottery_2',h=.34,m={'*':'emaille:.30,.50,.52'}),'poterie 2':F(P+'/Pottery.obj',seul='Pottery_6',h=.36,m={'*':'emaille:.78,.62,.44'}),'poterie 3':F(P+'/Pottery.obj',seul='Pottery_1',h=.20,m={'*':'emaille:.70,.36,.30'}),'poterie 4':F(P+'/Pottery.obj',seul='Pottery_8',h=.38,m={'*':'emaille:.86,.80,.68'}),'assiette':F(P+'/Pottery.obj',seul='Pottery_5',l=.24,m={'*':'emaille:.90,.86,.78'}),'tasse':F(P+'/Pottery.obj',seul='Pottery_7',l=.095,m={'*':'emaille:.86,.70,.72'}),
 'vitrine':F(P+'/MOISSIONNIER_ReuDeBeauneVitrine_OBJ.obj',h=1.95,m={'wire_028149177':'verre:.6,.7,.7','*':'bois peint:.26,.46,.38'}),'canape':F(P+'/The+Couch.obj',l=2.45,tri=6500,legs='bois peint:.20,.12,.07',m={'*':'velours:.34,.46,.32'}),
 'coussin':F(P+'/Pillow.glb',l=.46,tri=1100,m={'*':'cotonnade:1,1,1'}),'guitare':F(P+'/../hippie_guitar.glb',h=1.02,tri=9000,tex=1024),'gamelle':F(P+'/PetBowl.stl',l=.21,tri=1000,m={'*':'emaille:.90,.60,.66'}),
 'polaroid':F(A+'/out/polaroid/polaroid camera.obj',h=.13,tri=3000,img='camera polaroid main color.jpg',tex=512),'lanterne':F(A+'/out/lanternfbx/Lantern.fbx',h=.36,tri=4200,tex=512,m={'Lantern_Glass_Mat':'verre chaud:1,.62,.30'}),
 'bibliotheque ondulee':F(A+'/out/book1/book-1/Untitled.obj',h=2.25,cuire=1024),'applique ballon':F(A+'/out/s110/1.obj',h=.46,tri=7000,m={'*':'verre chaud:1,.74,.46','pasted__pasted__pasted__lambert2SG5':'laiton:.80,.56,.25'}),
 'buffet':F(A+'/out/hutch/Vintage_Shaker_Hutch.blend',h=1.95,m={'PBR_Chrome':'laiton:.80,.56,.25','PBR_Glass_Frosted':'verre:.6,.7,.7','*':'bois peint:.52,.60,.44'}),
 'coiffeuse':F(A+'/out/cartoon/FBX/furniture.fbx',fenetre=1,h=1.62,tri=9000,m={'*':'bois peint:.80,.58,.56'}),'armoire peinte':F(A+'/out/cartoon/FBX/furniture.fbx',fenetre=0,h=2.0,tri=9000,m={'*':'bois peint:.42,.56,.50'}),
 'plante suspendue':F(P+'/Hanging+Plants+1.obj',h=.92,iles=(.10,2.5),m={'M_0_Leaflets_1':'feuille:.20,.42,.14','M_0_Leaflets_2':'feuille:.34,.54,.18','M_0_Ropes':'corde:.78,.66,.48','M_0_chrome_shiny':'laiton:.80,.56,.25','*':'osier:.70,.48,.28'}),
 'mur vegetal':F(A+'/out/Collection+plant+vol+191cg/obj.obj',l=2.4,iles=(.055,2.0),tri=26000,m={'wire_006135006':'feuille:.16,.38,.12','wire_177028149':'feuille:.26,.46,.16','wire_177088027':'terre cuite:.62,.32,.20','wire_204204204':'feuille:.42,.56,.22','*':'osier:.5,.36,.22'}),
 'glycine':F(A+'/out/objrar/Visteria_wall.obj',l=6.0,iles=(.018,3.4),m={'*':'glycine:.62,.48,.86'}),
 'plante grande':F(P+'/Plant-Collection-01.obj',plante=0,h=1.5,iles=(.10,1.7),m={'F':'feuille:.18,.38,.14','P':'osier:.72,.50,.30'}),'plante moyenne':F(P+'/Plant-Collection-01.obj',plante=1,h=1.05,iles=(.12,1.6),m={'F':'feuille:.24,.46,.18','P':'osier:.72,.52,.32'}),
 'baignoire':F(A+'/out/3ds/FINEZJA_NOVA170x110__corona.3ds',l=1.75,tri=6000,m={'*':'emaille:.92,.90,.86'}),
}
def lire3ds(p):
    d=open(p,'rb').read(); out=[]; cur={}
    def bloc(a,b):
        nonlocal cur
        while a<b-6:
            i,n=struct.unpack_from('<HI',d,a); f=a+n
            if n<6: break
            if i in(0x4D4D,0x3D3D,0x4100): bloc(a+6,f)
            elif i==0x4000:
                e=d.index(b'\0',a+6); cur={'n':d[a+6:e].decode('latin1')}; out.append(cur); bloc(e+1,f)
            elif i==0x4110: k,=struct.unpack_from('<H',d,a+6); cur['v']=np.frombuffer(d,np.float32,k*3,a+8).reshape(-1,3).copy()
            elif i==0x4120: k,=struct.unpack_from('<H',d,a+6); cur['f']=np.frombuffer(d,np.uint16,k*4,a+8).reshape(-1,4)[:,:3].astype(int)
            a=f
    bloc(0,len(d)); return [o for o in out if 'v' in o and 'f' in o]
def exr512(z,nom,taille):
    import OpenEXR,cv2; f=OpenEXR.File(z).channels(); k=list(f); c=f[k[0]].pixels if len(k)==1 else np.dstack([f[x].pixels for x in 'RGB']); c=cv2.resize(np.asarray(c,np.float32),(taille,taille),interpolation=cv2.INTER_AREA); cv2.imwrite(nom,np.clip(c[...,::-1]*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90])
def fabriquer(nom,o):
    import cv2
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; tex=o.get('tex',512); maps=None
    if 'ph' in o:
        g=glob.glob(f"{A}/ph/{o['ph']}*/*.gltf")[0]; bpy.ops.import_scene.gltf(filepath=g); D=os.path.dirname(g); T=W+'/tex/'+nom; os.makedirs(T,exist_ok=True); z=zipfile.ZipFile(glob.glob(f"{P}/{o['ph']}_4k*.zip")[0]); maps={}
        for n in z.namelist():
            b=os.path.basename(n)
            if '_nor_gl' in b and b.endswith('.exr'): open(T+'/n.exr','wb').write(z.read(n)); exr512(T+'/n.exr',T+'/nor.jpg',tex); os.remove(T+'/n.exr'); maps['n']=T+'/nor.jpg'
            elif ('_diff' in b or '_arm' in b) and b.endswith('.jpg') : im=cv2.imdecode(np.frombuffer(z.read(n),np.uint8),1); k='d' if '_diff' in b else 'o'; f=f'{T}/{k}.jpg'; cv2.imwrite(f,cv2.resize(im,(tex,tex),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,86]); maps[k]=f
    else:
        p=o['f']; x=p.lower()
        if x.endswith('.obj'): bpy.ops.wm.obj_import(filepath=p)
        elif x.endswith('.fbx'): bpy.ops.import_scene.fbx(filepath=p)
        elif x.endswith('.glb'): bpy.ops.import_scene.gltf(filepath=p)
        elif x.endswith('.stl'): bpy.ops.wm.stl_import(filepath=p)
        elif x.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=p); S=bpy.context.scene
        elif x.endswith('.3ds'):
            for q in lire3ds(p): me=bpy.data.meshes.new(q['n']); me.from_pydata([tuple(v) for v in q['v'].tolist()],[],[tuple(f) for f in q['f'].tolist()]); S.collection.objects.link(bpy.data.objects.new(q['n'],me))
    M=[q for q in S.objects if q.type=='MESH' and not q.hide_render]
    if 'seul' in o: M=[q for q in M if q.name==o['seul']]
    if 'ote' in o: M=[q for q in M if not any(q.name.startswith(a) for a in o['ote']) or any(q.name.startswith(a) for a in o.get('garde',[]))]
    bpy.context.view_layer.update(); cen=lambda q:sum((q.matrix_world@mathutils.Vector(c) for c in q.bound_box),mathutils.Vector())/8
    if 'fenetre' in o:   # trois meubles côte à côte : on garde celui qu'il faut
        X=[cen(q).x for q in M]; a,b=min(X),max(X); M=[q for q in M if int(min(2.999,(cen(q).x-a)/(b-a+1e-6)*3))==o['fenetre']]; 
    if 'decoupe' in o:
        q=M[0]; v=np.empty(len(q.data.vertices)*3); q.data.vertices.foreach_get('co',v); v=v.reshape(-1,3); print('ensemble',np.ptp(v,axis=0).round(1)); x=v[:,0]; H,e=np.histogram(x,400); vide=[(e[i]+e[i+1])/2 for i in range(400) if H[i]==0]; print('vides',len(vide)); co=sorted(set([e[0]]+[b for a,b in zip([e[0]-1e9]+vide,vide) if b-a>np.ptp(x)*.02]+[e[-1]])); print('coupes',[round(c) for c in co]); o['bornes']=(co[o['plante']],co[o['plante']+1])
    if 'plante' in o and 'decoupe' not in o:   # collections : on regroupe par place au sol, la i-ème touffe
        G=[]; 
        for q in sorted(M,key=lambda q:-max(q.dimensions)):
            c=cen(q); r=max(q.dimensions.x,q.dimensions.y)*.45
            for g in G:
                if math.hypot(g[0].x-c.x,g[0].y-c.y)<max(g[1],r): g[2].append(q); break
            else: G.append([c,r,[q]])
        G.sort(key=lambda g:-sum(len(q.data.polygons) for q in g[2])); print('touffes',[(len(g[2]),sum(len(q.data.polygons) for q in g[2])) for g in G][:9]); M=G[o['plante']][2]
    for q in S.objects: q.select_set(False)
    if 'legs' in o:
        for q in M:
            if 'leg' in q.name.lower(): m=bpy.data.materials.new('PIEDS'); q.data.materials.clear(); q.data.materials.append(m)
    for q in M: q.select_set(True)
    bpy.context.view_layer.objects.active=M[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    for q in list(S.objects):
        if q not in M: bpy.data.objects.remove(q,do_unlink=True)
    for q in M: q.select_set(True)
    bpy.context.view_layer.objects.active=M[0]; bpy.ops.object.make_single_user(object=True,obdata=True); bpy.ops.object.convert(target='MESH')
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    for q in M:   # une pièce trop lourde est allégée avant d'être soudée aux autres : les petites gardent leur forme
        if 'piece' in o and len(q.data.polygons)>o['piece']: d=q.modifiers.new('d','DECIMATE'); d.ratio=o['piece']/len(q.data.polygons)/1.6; bpy.context.view_layer.objects.active=q; bpy.ops.object.modifier_apply(modifier='d')
    if 'plante' in o:
        gros=max(M,key=lambda q:len(q.data.polygons)); 
        for q in M: m=bpy.data.materials.get('F' if q is gros else 'P') or bpy.data.materials.new('F' if q is gros else 'P'); q.data.materials.clear(); q.data.materials.append(m)
    bpy.context.view_layer.objects.active=M[0]
    if len(M)>1: bpy.ops.object.join()
    ob=bpy.context.view_layer.objects.active; ob.parent=None; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); me=ob.data
    if 'bornes' in o:
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); a,b=o['bornes']; bmesh.ops.delete(bm,geom=[v for v in bm.verts if not(a<=v.co.x<=b)],context='VERTS'); bm.to_mesh(me); bm.free(); me.update()
    if 'iles' in o:   # feuillages : une partie des feuilles, chacune agrandie ; la silhouette reste, le poids fond
        part,gr=o['iles']; me.calc_loop_triangles(); n=len(me.vertices); v=np.empty(n*3,np.float64); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); t=np.empty(len(me.loop_triangles)*3,np.int64); me.loop_triangles.foreach_get('vertices',t); t=t.reshape(-1,3); mi=np.empty(len(t),np.int32); me.loop_triangles.foreach_get('material_index',mi)
        import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
        # points confondus : une même feuille
        _,inv=np.unique(np.round(v/(np.ptp(v)*1e-6)).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); t2=inv[t]; k=inv.max()+1; g=sp.coo_matrix((np.ones(len(t2)*2),(np.r_[t2[:,0],t2[:,1]],np.r_[t2[:,1],t2[:,2]])),shape=(k,k)); nc,lab=cc(g,False); li=lab[inv]; taille=np.bincount(li[t[:,0]],minlength=nc); et=np.zeros((nc,3)); mn=np.full((nc,3),1e9); mx=-mn; np.minimum.at(mn,li,v); np.maximum.at(mx,li,v); dim=(mx-mn).max(1); H=np.ptp(v,axis=0).max(); petit=dim<H*.12; r=np.random.default_rng(5); garde=(~petit)|(r.random(nc)<part); print('îles',nc,'petites',int(petit.sum()),'gardées',int(garde.sum()),'tris moyens',taille[petit].mean() if petit.any() else 0)
        c=(mn+mx)/2; kf=np.where(petit,gr,1.)[li][:,None]; v=c[li]+(v-c[li])*kf; ok=garde[li[t[:,0]]]; t=t[ok]; mi=mi[ok]; u,i2=np.unique(t,return_inverse=True); mats=list(me.materials); me2=bpy.data.meshes.new(nom); me2.from_pydata(v[u].tolist(),[],i2.reshape(-1,3).tolist()); [me2.materials.append(m) for m in mats]; me2.polygons.foreach_set('material_index',mi); ob.data=me2; me=me2; me.update(); print('tris feuillage',len(t))
    tri=sum(len(p.vertices)-2 for p in me.polygons); lim=o.get('tri',18000 if 'iles' in o else 0)
    if lim and tri>lim:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=max(ob.dimensions)*o.get('soude',2e-5)); bpy.ops.object.mode_set(mode='OBJECT'); tri=sum(len(p.vertices)-2 for p in me.polygons)
        d=ob.modifiers.new('d','DECIMATE'); d.ratio=lim/tri; d.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
    if 'cuire' in o:   # beaucoup de petites images : une seule planche
        S.render.engine='CYCLES'; S.cycles.samples=1; u=me.uv_layers.new(name='cuit'); me.uv_layers.active=u; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.002); bpy.ops.object.mode_set(mode='OBJECT'); im=bpy.data.images.new('cuit',o['cuire'],o['cuire'])
        for m in me.materials:
            m.use_nodes=True; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; m.node_tree.nodes.active=t; b=next((x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
            if b: b.inputs['Metallic'].default_value=0
        S.render.bake.use_pass_direct=S.render.bake.use_pass_indirect=False; bpy.ops.object.bake(type='DIFFUSE',margin=3); f=W+f'/tex/{nom}.jpg'; im.filepath_raw=f; im.file_format='JPEG'; im.save(); maps={'d':f}
        for l in list(me.uv_layers):
            if l.name!='cuit': me.uv_layers.remove(l)
    # taille réelle, base au sol, centrée
    v=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); a,b=v.min(0),v.max(0); d=b-a; k=o['h']/d[2] if 'h' in o else o['l']/max(d[0],d[1]) if 'l' in o else 1.; v=(v-np.array([(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]]))*k; me.vertices.foreach_set('co',v.ravel()); me.update(); d=d*k
    def mat(n,cartes=None,coul=(1,1,1)):
        m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*coul,1); b.inputs['Roughness'].default_value=.7; m.use_backface_culling=False
        if cartes:
            def im(k,brut): t=N.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(cartes[k]); t.image.colorspace_settings.name='Non-Color' if brut else 'sRGB'; return t
            if 'd' in cartes: N.links.new(im('d',0).outputs[0],b.inputs['Base Color'])
            if 'o' in cartes: s=N.nodes.new('ShaderNodeSeparateColor'); N.links.new(im('o',1).outputs[0],s.inputs[0]); N.links.new(s.outputs[1],b.inputs['Roughness']); N.links.new(s.outputs[2],b.inputs['Metallic'])
            if 'n' in cartes: q=N.nodes.new('ShaderNodeNormalMap'); N.links.new(im('n',1).outputs[0],q.inputs[1]); N.links.new(q.outputs[0],b.inputs['Normal'])
        return m
    if maps:
        m=mat('T',maps); noms=[x.name for x in me.materials]; 
        for i in range(len(me.materials)): me.materials[i]=m
    elif 'img' in o: q=cv2.imread(os.path.dirname(o['f'])+'/'+o['img']); f=W+f'/tex/{nom}.jpg'; cv2.imwrite(f,cv2.resize(q,(tex,tex),interpolation=cv2.INTER_AREA)); m=mat('T',{'d':f}); [me.materials.__setitem__(i,m) for i in range(len(me.materials))]
    elif 'm' in o and '*' not in o['m']:   # le corps garde ses textures, le reste prend une matière du jeu
        for i,x in enumerate(list(me.materials)):
            r=o['m'].get(x.name)
            if r: me.materials[i]=mat('M:'+r+'z'); continue
            c={}
            for n in x.node_tree.nodes:
                if n.type=='TEX_IMAGE' and n.image:
                    q=n.image.name.lower(); k='d' if 'color' in q or 'diff' in q else 'n' if 'normal' in q else None
                    if k: n.image.scale(tex,tex); f=W+f'/tex/{nom} {k}.png'; n.image.filepath_raw=f; n.image.file_format='PNG'; n.image.save(); c[k]=f
            me.materials[i]=mat('T',c)
    elif 'm' in o:
        if not me.materials: me.materials.append(None)
        for i,x in enumerate(list(me.materials)): n=x.name if x else '-'; r=o['legs'] if n=='PIEDS' else o['m'].get(n,o['m'].get('*')); me.materials[i]=bpy.data.materials.get('M:'+r+'z') or mat('M:'+r+'z')
        nl=len(me.loops); co=np.empty(nl*3); vi=np.empty(nl,np.int32); me.loops.foreach_get('vertex_index',vi); pn=np.empty(len(me.polygons)*3); me.polygons.foreach_get('normal',pn); pn=np.abs(pn.reshape(-1,3)); ls=np.empty(len(me.polygons),np.int32); lt=np.empty(len(me.polygons),np.int32); me.polygons.foreach_get('loop_start',ls); me.polygons.foreach_get('loop_total',lt); pi=np.repeat(np.arange(len(ls)),lt); ax=pn.argmax(1)[pi]; c=v[vi]; uv=np.where((ax==2)[:,None],c[:,[0,1]],np.where((ax==0)[:,None],c[:,[1,2]],c[:,[0,2]]))
        while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
        me.uv_layers.new(name='boite').data.foreach_set('uv',uv.astype(np.float32).ravel())
    if not o.get('plat') and 'iles' not in o: 
        for p in me.polygons: p.use_smooth=True
        try: bpy.ops.object.shade_smooth_by_angle(angle=.7)
        except Exception as e: print(e)
    else:
        for p in me.polygons: p.use_smooth=False
    ob.name=nom; tri=sum(len(p.vertices)-2 for p in me.polygons); f=f'{W}/glb/{nom}.glb'
    bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',use_selection=False,export_image_format='JPEG',export_image_quality=84,export_yup=True,export_apply=True,export_materials='EXPORT',export_animations=False)
    print('OK',nom,'tris',tri,'dim',[round(x,2) for x in d],'mat',[x.name for x in me.materials][:6],os.path.getsize(f)//1024,'Ko')
if __name__=='__main__':
    if len(sys.argv)<2: print('\n'.join(L))
    else: fabriquer(sys.argv[1],L[sys.argv[1]])
