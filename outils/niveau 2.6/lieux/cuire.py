# calcule la lumière d'un lieu (trois familles) et écrit un gros fichier intermédiaire : cuit/<nom>.npz
import sys,importlib,time,json,os; sys.path.insert(0,'/home/claude/b26'); from kit import *
def cuire(L,spp=128,spo=192):
    import bpy; sc=L.sc; T0=time.time(); fams=sorted({o['fam'] for o in L.lampes}|({getattr(L,'fondF',1)} if getattr(L,'fondK',0) else set()))
    # objets : fusionnés par groupe
    G={}
    for o in L.obj: G.setdefault(o.get('g',''),[]).append(o)
    OB={}
    for g,A in G.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in A: o.hide_set(False); o.hide_viewport=False; o.hide_render=False; o.select_set(True)
        bpy.context.view_layer.objects.active=A[0]
        if len(A)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); o.name='objets '+g; OB[g]=o
        while o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes[0])
        c=o.data.color_attributes.new('Cuit','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=c; print('  objets',g or '-',len(o.data.vertices),'sommets',flush=True)
    so=None
    if L.sondes:
        S=L.sondes; V=[];F=[]; DI=[(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
        for iz in range(S['nz']):
            for iy in range(S['ny']):
                for ix in range(S['nx']):
                    p=(S['x0']+ix*S['dx'],S['y0']+iy*S['dy'],S['z0']+iz*S['dz'])
                    for d in DI:
                        n=Vector(B(d)); t=n.orthogonal().normalized(); b2=n.cross(t); c0=Vector(B(p))+n*.004; i=len(V); V+= [tuple(c0+t*.03),tuple(c0-t*.015+b2*.026),tuple(c0-t*.015-b2*.026)]; F.append((i,i+1,i+2))
        me=bpy.data.meshes.new('sondes'); me.from_pydata(V,[],F); so=bpy.data.objects.new('sondes',me); sc.collection.objects.link(so); mm=bpy.data.materials.new('blanc'); mm.use_nodes=True; me.materials.append(mm); cc=me.color_attributes.new('Cuit','FLOAT_COLOR','POINT'); me.color_attributes.active_color=cc
        for a in ('visible_diffuse','visible_glossy','visible_shadow','visible_transmission','visible_volume_scatter'): setattr(so,a,False)
    im={}
    for g,o in L.archi.items():
        i=bpy.data.images.new('lum '+g,L.px[g],L.px[g],float_buffer=True,alpha=False); i.colorspace_settings.name='Non-Color'; im[g]=i; o.data=o.data.copy() if o.data.users>1 else o.data
        for k,m in enumerate(o.data.materials):
            m2=m.copy(); o.data.materials[k]=m2; m2['tuile']=m['tuile']; m2['teinte']=m['teinte']; n=m2.node_tree.nodes.new('ShaderNodeTexImage'); n.image=i; n.name='cible'
            for q in m2.node_tree.nodes: q.select=False
            n.select=True; m2.node_tree.nodes.active=n
        o.data.uv_layers.active=o.data.uv_layers['Lum']; o.data.uv_layers['Lum'].active_render=False; o.data.uv_layers['UVMap'].active_render=True
    lim=os.environ.get('TEXLIM')
    if lim: sc.render.use_simplify=True; sc.cycles.texture_limit_render=lim; sc.cycles.texture_limit=lim
    b=sc.render.bake; b.use_pass_direct=True; b.use_pass_indirect=True; b.use_pass_color=False; b.margin=6; b.use_clear=True; R={}
    for k in fams:
        L.cycles(spp); L.famille(k); sc.cycles.use_denoising=False
        for g,o in L.archi.items():
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; b.target='IMAGE_TEXTURES'; t1=time.time(); bpy.ops.object.bake(type='DIFFUSE'); a=np.empty(L.px[g]*L.px[g]*4,dtype=np.float32); im[g].pixels.foreach_get(a); R[f'A|{g}|{k}']=a.reshape(L.px[g],L.px[g],4)[:,:,:3].mean(2); print(f'  archi {g or "-"} famille {k} : {time.time()-t1:.0f} s',flush=True)
        sc.cycles.samples=spo
        if so:
            sc.cycles.samples=spo*4; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active=so; b.target='VERTEX_COLORS'; bpy.ops.object.bake(type='DIFFUSE'); c=so.data.color_attributes['Cuit']; a=np.empty(len(c.data)*4,dtype=np.float32); c.data.foreach_get('color',a); R[f'S||{k}']=a.reshape(-1,3,4)[:,:,:3].mean((1,2)); sc.cycles.samples=spo
        for g,o in OB.items():
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; b.target='VERTEX_COLORS'; t1=time.time(); bpy.ops.object.bake(type='DIFFUSE'); c=o.data.color_attributes['Cuit']; a=np.empty(len(c.data)*4,dtype=np.float32); c.data.foreach_get('color',a); R[f'O|{g}|{k}']=a.reshape(-1,4)[:,:3].mean(1); print(f'  objets {g or "-"} famille {k} : {time.time()-t1:.0f} s',flush=True)
    # géométrie
    def maille(o,lum):
        m=o.data; m.calc_loop_triangles(); nt=len(m.loop_triangles); I=np.empty(nt*3,np.int32); m.loop_triangles.foreach_get('loops',I); V=np.empty(nt*3,np.int32); m.loop_triangles.foreach_get('vertices',V); MI=np.empty(nt,np.int32); m.loop_triangles.foreach_get('material_index',MI)
        co=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(len(m.loops)*3,np.float32); m.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3); u=np.zeros(len(m.loops)*2,np.float32); L1=m.uv_layers.get('UVMap') or (m.uv_layers[0] if m.uv_layers else None)
        if L1: L1.data.foreach_get('uv',u)
        d=dict(p=co[V][:,[0,2,1]]*np.array([1,1,-1],np.float32),n=no[I][:,[0,2,1]]*np.array([1,1,-1],np.float32),u=u.reshape(-1,2)[I],mi=MI)
        if lum: w=np.empty(len(m.loops)*2,np.float32); m.uv_layers['Lum'].data.foreach_get('uv',w); d['w']=w.reshape(-1,2)[I]
        else: d['v']=V
        return d
    info=dict(sondes=L.sondes,nom=L.nom,feux=L.feux,points=L.points,archi={},objets={})
    for g,o in L.archi.items(): d=maille(o,True); [R.__setitem__(f'GA|{g}|{k}',v) for k,v in d.items()]; info['archi'][g]=dict(px=L.px[g],mats=[dict(tuile=m['tuile'],teinte=list(m['teinte'])) for m in o.data.materials])
    os.makedirs('/home/claude/b26/tex',exist_ok=True)
    for g,o in OB.items():
        d=maille(o,False); [R.__setitem__(f'GO|{g}|{k}',v) for k,v in d.items()]; M=[]
        for m in o.data.materials:
            t=None; al=False
            if m:
                bs=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None); s=bs.inputs['Base Color'].links[0].from_node if bs and bs.inputs['Base Color'].links else None
                for _ in range(4):
                    if s is None or s.type=='TEX_IMAGE': break
                    s=next((i.links[0].from_node for i in s.inputs if i.links and i.links[0].from_node.type in('TEX_IMAGE','MIX','MIX_RGB','SEPARATE_COLOR','GAMMA','HUE_SAT')),None)
                al=bool(bs and bs.inputs['Alpha'].links)
                if s is not None and s.type=='TEX_IMAGE' and s.image and s.image.size[0]:
                    t=re.sub(r'[^A-Za-z0-9]+',' ',(m.get('objet') or 'x')+' '+re.sub(r'\.\d+$','',s.image.name)).strip()[:60]; f=f'/home/claude/b26/tex/{t}.png'
                    if not os.path.exists(f): i=s.image; i2=i.copy(); i2.scale(*[min(1024,int(q*min(1,1024/max(i.size)))) for q in i.size]); i2.filepath_raw=f; i2.file_format='PNG'; i2.save()
            M.append(dict(tex=t,base=list(m.get('base',(1,1,1))) if m else [1,1,1],teinte=list(m.get('teinte',(1,1,1))) if m else [1,1,1],alpha=al,metal=m.get('metal',0) if m else 0))
        info['objets'][g]=dict(mats=M)
    os.makedirs('/home/claude/b26/cuit',exist_ok=True); np.savez('/home/claude/b26/cuit/'+L.nom+'.npz',info=json.dumps(info),**R); print(f'CUIT {L.nom} en {time.time()-T0:.0f} s',flush=True)
if __name__=='__main__':
    nom,mod=sys.argv[1],sys.argv[2]; m=importlib.import_module(mod); L=getattr(m,nom)(); px=getattr(L,'taille',2048); L.batir(px); q=int(sys.argv[3]) if len(sys.argv)>3 else 128; cuire(L,q,max(110,int(q*1.5)))
