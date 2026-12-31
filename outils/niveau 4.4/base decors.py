"""Boîte à outils des décors de « Tout Whippin' » (bpy 5, Cycles) : bruit, matières photo, cartes de végétation, herbe, eau"""
import bpy,math,random,os,sys,time
import numpy as np
from mathutils import Vector,Matrix,Euler
A='/home/claude/depot/assets/'; F=A+'Forêt de Brocèlyendeux/'; T=A+'La traversée de la forêt/'; R=A+'Le refuge de la déesse/'; C=A+'La chambre de la reine/'; B=A+"L'arbre et la bibliothèque/"; M=A+'Le miroir de la Lune/'
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; COL=S.collection; rnd=random.Random(7); RS=np.random.default_rng(7)
_P=RS.permutation(4096); _V=RS.random(4096)
def vn(p):
    i=np.floor(p).astype(np.int64); f=p-i; u=f*f*(3-2*f); o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                h=_V[_P[(_P[(_P[(i[:,0]+a)&4095]+i[:,1]+b)&4095]+i[:,2]+c)&4095]]; o=o+h*(u[:,0] if a else 1-u[:,0])*(u[:,1] if b else 1-u[:,1])*(u[:,2] if c else 1-u[:,2])
    return o*2-1
def fbm(p,oc=5,g=.5,ridge=False):
    s=0;a=1;t=0;p=np.asarray(p,float).copy()
    for k in range(oc): n=vn(p+k*17.3); s=s+a*((1-2*np.abs(n)) if ridge else n); t+=a; a*=g; p*=2.03
    return s/t
def maille(nom,V,Fa,mat=None,lisse=True,uv=None,col=None):
    me=bpy.data.meshes.new(nom); V=np.asarray(V,np.float32); Fa=np.asarray(Fa,np.int32); k=Fa.shape[1]
    me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(Fa.size); me.loops.foreach_set('vertex_index',Fa.ravel()); me.polygons.add(len(Fa)); me.polygons.foreach_set('loop_start',np.arange(0,Fa.size,k)); me.polygons.foreach_set('loop_total',np.full(len(Fa),k))
    me.polygons.foreach_set('use_smooth',np.full(len(Fa),lisse)); 
    if uv is not None: l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',np.asarray(uv,np.float32)[Fa.ravel()].ravel())
    if col is not None: c=me.color_attributes.new('c','FLOAT_COLOR','POINT'); q=np.ones((len(V),4),np.float32); q[:,:3]=col; c.data.foreach_set('color',q.ravel())
    me.update(); me.validate()
    if mat: me.materials.append(mat)
    return me
def objet(me,loc=(0,0,0),rot=(0,0,0),ech=1,nom=None):
    o=bpy.data.objects.new(nom or me.name,me); o.location=loc; o.rotation_euler=rot; o.scale=(ech,)*3 if np.isscalar(ech) else ech; COL.objects.link(o); return o
def grille(nu,nv,f): # f(u,v)->(n,3)
    u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); P=f(u.ravel(),v.ravel()); i=np.arange(nu*nv).reshape(nv,nu); Q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); return P,Q,np.stack([u.ravel(),v.ravel()],1)
_I={}
def img(p,data=False):
    k=(p,data)
    if k not in _I:
        i=bpy.data.images.load(p,check_existing=not data); 
        if data: i.colorspace_settings.name='Non-Color'
        _I[k]=i
    return _I[k]
class Mat:
    def __init__(s,nom): s.m=bpy.data.materials.new(nom); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.out=s.n('OutputMaterial')
    def n(s,typ,**k):
        x=s.t.nodes.new('ShaderNode'+typ)
        for a,v in k.items():
            if a.startswith('i_'): x.inputs[a[2:].replace('_',' ')].default_value=v
            else: setattr(x,a,v)
        return x
    def l(s,a,b): s.t.links.new(a,b)
def tri(m,chemin,ech,data=False,pos=None):
    if pos is None: pos=m.n('NewGeometry').outputs['Position']
    s=m.n('VectorMath',operation='SCALE'); s.inputs['Scale'].default_value=1/ech; m.l(pos,s.inputs[0]); t=m.n('TexImage',projection='BOX',projection_blend=.35); t.image=img(chemin,data); m.l(s.outputs[0],t.inputs[0]); return t.outputs['Color']
def mel(m,f,a,b,mode='MIX'):
    x=m.n('Mix',data_type='RGBA',blend_type=mode); 
    for i,v in ((0,f),(6,a),(7,b)):
        if hasattr(v,'node'): m.l(v,x.inputs[i])
        else: x.inputs[i].default_value=v if i==0 else (tuple(v)+(1,) if len(v)==3 else v)
    return x.outputs[2]
def rampe(m,v,a,b):
    x=m.n('MapRange',interpolation_type='SMOOTHSTEP'); m.l(v,x.inputs[0]); x.inputs[1].default_value=a; x.inputs[2].default_value=b; return x.outputs[0]
def matiere(nom,tex,ech,teinte=(1,1,1),bump=.5,rug=.9,mousse=None,seuil=(.35,.75),tm=(1,1,1),em=2.,fiss=0,humide=0,obj=False,grand=.35,calme=0,moyen=(.42,.41,.38)):
    """texture photo projetée en boîte + mousse sur ce qui regarde le ciel + grandes variations"""
    m=Mat(nom); g=m.n('NewGeometry'); pos=m.n('TexCoord').outputs['Object'] if obj else g.outputs['Position']; c=mel(m,1,tri(m,tex,ech,pos=pos),teinte,'MULTIPLY'); no=m.n('TexNoise',i_Scale=.22/ech*2,i_Detail=5.); m.l(pos,no.inputs[0])
    v=m.n('MapRange'); m.l(no.outputs[0],v.inputs[0]); v.inputs[1].default_value=.3; v.inputs[2].default_value=.7; v.inputs[3].default_value=1-grand; v.inputs[4].default_value=1+grand; vc=m.n('CombineColor'); [m.l(v.outputs[0],vc.inputs[i]) for i in range(3)]; c=mel(m,1,c,vc.outputs[0],'MULTIPLY')
    if calme: c=mel(m,calme,c,tuple(a*b for a,b in zip(moyen,teinte)))
    h=tri(m,tex,ech,True,pos); H=m.n('RGBToBW'); m.l(h,H.inputs[0]); ht=H.outputs[0]
    if fiss:
        w=m.n('TexVoronoi',feature='DISTANCE_TO_EDGE',i_Scale=1/fiss); nn=m.n('TexNoise',i_Scale=2.2/fiss,i_Detail=4.); m.l(pos,nn.inputs[0]); ad=m.n('VectorMath',operation='MULTIPLY_ADD'); m.l(nn.outputs[1],ad.inputs[0]); ad.inputs[1].default_value=(fiss*.7,)*3; m.l(pos,ad.inputs[2]); m.l(ad.outputs[0],w.inputs[0]); fr=rampe(m,w.outputs[0],0,.016); c=mel(m,fr,mel(m,1,c,(.22,.26,.22),'MULTIPLY'),c); mu=m.n('Math',operation='MULTIPLY'); m.l(ht,mu.inputs[0]); m.l(fr,mu.inputs[1]); ht=mu.outputs[0]
    b=m.n('Bump',i_Strength=bump,i_Distance=ech*.05); m.l(ht,b.inputs['Height'])
    if mousse:
        s=m.n('SeparateXYZ'); m.l(b.outputs[0],s.inputs[0]); n2=m.n('TexNoise',i_Scale=1.3/em,i_Detail=8.,i_Roughness=.65); m.l(pos,n2.inputs[0]); a=m.n('Math',operation='MULTIPLY_ADD'); m.l(n2.outputs[0],a.inputs[0]); a.inputs[1].default_value=1.1; a.inputs[2].default_value=-.55; q=m.n('Math',operation='ADD'); m.l(a.outputs[0],q.inputs[0]); m.l(s.outputs[2],q.inputs[1]); k=rampe(m,q.outputs[0],*seuil); c=mel(m,k,c,mel(m,1,tri(m,mousse,em,pos=pos),tm,'MULTIPLY'))
    p=m.n('BsdfPrincipled'); m.l(c,p.inputs['Base Color']); p.inputs['Roughness'].default_value=rug-humide*.5; p.inputs['Specular IOR Level'].default_value=.3+humide*.4; m.l(b.outputs[0],p.inputs['Normal']); m.l(p.outputs[0],m.out.inputs[0]); m.c=c; m.p=p; return m.m
def uni(nom,c,rug=.7,em=None,trans=0,var=.25,attr=False):
    m=Mat(nom); col=m.n('RGB').outputs[0]; col.default_value=tuple(c)+(1,)
    if attr: a=m.n('VertexColor',layer_name='c'); col=a.outputs[0]
    g=m.n('NewGeometry'); mr=m.n('MapRange'); m.l(g.outputs['Random Per Island'],mr.inputs[0]); mr.inputs[3].default_value=1-var; mr.inputs[4].default_value=1+var; vc=m.n('CombineColor'); [m.l(mr.outputs[0],vc.inputs[i]) for i in range(3)]; col=mel(m,1,col,vc.outputs[0],'MULTIPLY')
    p=m.n('BsdfPrincipled',i_Roughness=rug); m.l(col,p.inputs['Base Color']); s=p.outputs[0]; p.inputs['Specular IOR Level'].default_value=.25
    if trans: t=m.n('BsdfTranslucent'); m.l(col,t.inputs[0]); x=m.n('MixShader',i_Fac=trans); m.l(s,x.inputs[1]); m.l(t.outputs[0],x.inputs[2]); s=x.outputs[0]
    if em: p.inputs['Emission Color'].default_value=tuple(em[:3])+(1,); p.inputs['Emission Strength'].default_value=em[3]
    m.l(s,m.out.inputs[0]); return m.m
_K={}
def matcarte(p,teinte=(1,1,1),trans=.35,var=.18):
    k=(p,teinte,trans)
    if k in _K: return _K[k]
    m=Mat('c '+os.path.basename(p)); t=m.n('TexImage',extension='CLIP'); t.image=img(p); o=m.n('ObjectInfo'); mr=m.n('MapRange'); m.l(o.outputs['Random'],mr.inputs[0]); mr.inputs[3].default_value=1-var; mr.inputs[4].default_value=1+var; hs=m.n('HueSaturation'); m.l(mr.outputs[0],hs.inputs['Value']); m.l(mel(m,1,t.outputs[0],teinte,'MULTIPLY'),hs.inputs['Color'])
    d=m.n('BsdfDiffuse'); m.l(hs.outputs[0],d.inputs[0]); tr=m.n('BsdfTranslucent'); m.l(hs.outputs[0],tr.inputs[0]); x=m.n('MixShader',i_Fac=trans); m.l(d.outputs[0],x.inputs[1]); m.l(tr.outputs[0],x.inputs[2]); q=m.n('BsdfTransparent'); y=m.n('MixShader'); th=rampe(m,t.outputs[1],.25,.75); m.l(th,y.inputs[0]); m.l(q.outputs[0],y.inputs[1]); m.l(x.outputs[0],y.inputs[2]); m.l(y.outputs[0],m.out.inputs[0]); _K[k]=m.m; return m.m
_C={}
def carte(p,x,y,z,h,cam=None,teinte=(1,1,1),trans=.35,flip=None,inc=0,enf=.03,haut=False,cap=None,larg=1):
    """photo détourée plantée au sol (ou pendue si haut), tournée vers la caméra"""
    i=img(p); r=i.size[0]/i.size[1]; k=(p,teinte,trans,haut)
    if k not in _C: y0,y1=((-1,0) if haut else (-enf,1-enf)); _C[k]=maille(os.path.basename(p),[(-r/2,0,y0),(r/2,0,y0),(r/2,0,y1),(-r/2,0,y1)],[(0,1,2,3)],matcarte(p,teinte,trans),False,[(0,0),(1,0),(1,1),(0,1)])
    if cap is None: q=S.camera.location if cam is None else cam; cap=math.atan2(x-q[0],-(y-q[1]))*1+math.pi*0; cap=math.atan2(-(x-q[0]),(y-q[1]))*1.0
    f=rnd.random()<.5 if flip is None else flip; return objet(_C[k],(x,y,z),(inc,0,cap+rnd.uniform(-.12,.12)),(h*larg*(-1 if f else 1),h,h))
def glb(p,ech=None,mat=None,haut=None):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); N=[o for o in bpy.data.objects if o not in a]; Ms=[o for o in N if o.type=='MESH']; bpy.context.view_layer.update(); V=[];Fs=[]
    for o in Ms: o.data.transform(o.matrix_world); o.parent=None; o.matrix_world=Matrix()
    for o in N:
        if o.type!='MESH': bpy.data.objects.remove(o)
    for o in Ms[1:]: pass
    ctx=bpy.context.copy(); ctx['active_object']=Ms[0]; ctx['selected_editable_objects']=Ms; ctx['selected_objects']=Ms
    if len(Ms)>1:
        with bpy.context.temp_override(**{k:ctx[k] for k in ('active_object','selected_editable_objects','selected_objects')}): bpy.ops.object.join()
    o=Ms[0]; me=o.data; n=len(me.vertices); v=np.empty(n*3,np.float32); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); mi,ma=v.min(0),v.max(0); v-=((mi[0]+ma[0])/2,(mi[1]+ma[1])/2,mi[2]); 
    if haut: v*=haut/(ma[2]-mi[2])
    me.vertices.foreach_set('co',v.ravel()); me.update()
    if mat: me.materials.clear(); me.materials.append(mat)
    bpy.data.objects.remove(o); return me
def boites(L,mat,nom='boites',jeu=0):   # L : (centre, demi-dimensions, matrice 3x3 ou None) ; un seul maillage, chaque boîte = un îlot
    c=np.array([(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)],float); f=np.array([(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); V=[];Q=[]
    for i,(p,d,r) in enumerate(L): v=c*np.array(d); v=v+RS.uniform(-1,1,v.shape)*jeu; v=v@np.array(r).T if r is not None else v; V.append(v+np.array(p)); Q.append(f+8*i)
    return maille(nom,np.concatenate(V),np.concatenate(Q),mat,False)
def rot(x=0,y=0,z=0): return np.array(Euler((x,y,z)).to_matrix())
def herbe(mat,n=2600,h=.32,l=1.,w=.007,rond=False):   # une touffe carrée de brins, à répéter
    x,y=RS.normal(0,l*.36,(2,n)) if rond else RS.uniform(-l/2,l/2,(2,n)); H=h*RS.uniform(.45,1.15,n); a=RS.uniform(0,2*np.pi,n); b=H*RS.uniform(.15,.75,n); V=np.zeros((n,7,3)); ca,sa=np.cos(a),np.sin(a)
    for k,(t,ww) in enumerate(((0,1),(.4,.9),(.75,.6))):
        cx=x+ca*b*t**2; cy=y+sa*b*t**2; V[:,2*k]=np.stack([cx-sa*w*ww,cy+ca*w*ww,H*t*(1-.12*t)],1); V[:,2*k+1]=np.stack([cx+sa*w*ww,cy-ca*w*ww,H*t*(1-.12*t)],1)
    V[:,6]=np.stack([x+ca*b,y+sa*b,H*.88],1); f=np.array([(0,1,3),(0,3,2),(2,3,5),(2,5,4),(4,5,6)]); return maille('herbe',V.reshape(-1,3),(f[None]+7*np.arange(n)[:,None,None]).reshape(-1,3),mat)
def matherbe(nom='brins',a=(.075,.13,.022),b=(.19,.22,.055),trans=.45):
    m=Mat(nom); g=m.n('NewGeometry'); o=m.n('ObjectInfo'); c=mel(m,g.outputs['Random Per Island'],a,b); ps=m.n('TexNoise',i_Scale=.35,i_Detail=2.); m.l(g.outputs['Position'],ps.inputs[0]); c=mel(m,rampe(m,ps.outputs[0],.4,.65),c,mel(m,1,c,(1.35,1.12,.75),'MULTIPLY')); d=m.n('BsdfPrincipled',i_Roughness=.55); m.l(c,d.inputs['Base Color']); d.inputs['Specular IOR Level'].default_value=.3; t=m.n('BsdfTranslucent'); m.l(c,t.inputs[0]); x=m.n('MixShader',i_Fac=trans); m.l(d.outputs[0],x.inputs[1]); m.l(t.outputs[0],x.inputs[2]); m.l(x.outputs[0],m.out.inputs[0]); return m.m
def eau(nom,c=(.02,.07,.065),rug=.05,vag=1.2,force=.12,trans=0.):
    m=Mat(nom); g=m.n('NewGeometry'); n=m.n('TexNoise',i_Scale=1/vag,i_Detail=6.,i_Roughness=.55,i_Distortion=.6); s=m.n('VectorMath',operation='MULTIPLY'); s.inputs[1].default_value=(1,2.2,1); m.l(g.outputs['Position'],s.inputs[0]); m.l(s.outputs[0],n.inputs[0]); b=m.n('Bump',i_Strength=force,i_Distance=.25); m.l(n.outputs[0],b.inputs['Height']); p=m.n('BsdfPrincipled',i_Roughness=rug,i_IOR=1.33); p.inputs['Base Color'].default_value=tuple(c)+(1,); p.inputs['Transmission Weight'].default_value=trans; p.inputs['Specular IOR Level'].default_value=.6; m.l(b.outputs[0],p.inputs['Normal']); m.l(p.outputs[0],m.out.inputs[0]); return m.m
def camera(p,c,focale=32,flou=None,f=5.6): 
    k=bpy.data.cameras.new('cam'); k.lens=focale; o=bpy.data.objects.new('cam',k); o.location=p; o.rotation_euler=(Vector(c)-Vector(p)).to_track_quat('-Z','Y').to_euler(); COL.objects.link(o); S.camera=o; k.clip_end=3000
    if flou: k.dof.use_dof=True; k.dof.focus_distance=flou; k.dof.aperture_fstop=f
    bpy.context.view_layer.update(); return o
def soleil(az,el,force,c=(1,.9,.75),ang=.6):
    l=bpy.data.lights.new('soleil','SUN'); l.energy=force; l.color=c; l.angle=math.radians(ang); o=bpy.data.objects.new('soleil',l); a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); COL.objects.link(o); return o
def lampe(p,w,c,r=.2): l=bpy.data.lights.new('l','POINT'); l.energy=w; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('l',l); o.location=p; COL.objects.link(o); return o
def ciel(haut,bas,force=1,hdr=None,tour=0):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); b=t.nodes.new('ShaderNodeBackground'); b.inputs[1].default_value=force; t.links.new(b.outputs[0],o.inputs[0]); tc=t.nodes.new('ShaderNodeTexCoord')
    if hdr: mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2]=math.radians(tour); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(hdr); t.links.new(tc.outputs['Generated'],mp.inputs[0]); t.links.new(mp.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],b.inputs[0]); return
    s=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Generated'],s.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.0; r.color_ramp.elements[0].color=tuple(bas)+(1,); r.color_ramp.elements[1].position=.6; r.color_ramp.elements[1].color=tuple(haut)+(1,); t.links.new(s.outputs[2],r.inputs[0]); t.links.new(r.outputs[0],b.inputs[0])
def rendu(sortie,l=640,h=360,spp=16,expo=0,boites_=10):
    S.render.engine='CYCLES'; c=S.cycles; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=4; c.transparent_max_bounces=28; c.sample_clamp_indirect=6; c.caustics_reflective=c.caustics_refractive=False; c.use_auto_tile=False
    S.render.resolution_x,S.render.resolution_y,S.render.resolution_percentage=l,h,100; S.render.use_persistent_data=False; S.view_settings.view_transform='Raw' if 0 else 'AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=expo; S.render.threads_mode='AUTO'
    vl=bpy.context.view_layer; vl.use_pass_z=True; vl.cycles.denoising_store_passes=False
    t=time.time(); vl.use_pass_mist=True; bpy.ops.render.render(); q=bpy.data.images['Render Result']; I=S.render.image_settings; I.file_format='PNG'; I.color_mode='RGB'; I.color_depth='16'; q.save_render(sortie,scene=S)
    try: I.media_type='MULTI_LAYER_IMAGE'
    except Exception: pass
    I.file_format='OPEN_EXR_MULTILAYER'; I.color_depth='16'; q.save_render(sortie[:-4]+'.exr',scene=S); print('RENDU',sortie,round(time.time()-t),'s',flush=True)

def brume(d,f): S.world.mist_settings.start=d; S.world.mist_settings.depth=f; S.world.mist_settings.falloff='LINEAR'
def toucher(o,p,d):   # premier point touché en monde
    dg=bpy.context.evaluated_depsgraph_get(); k,h,n,i=o.ray_cast(o.matrix_world.inverted()@Vector(p),(o.matrix_world.inverted().to_3x3()@Vector(d)).normalized()); return (o.matrix_world@h,(o.matrix_world.to_3x3()@n).normalized()) if k else (None,None)
def matchute(nom='chute',serre=.35,dens=.62,c=(.80,.93,.95),bri=.25):   # filets d'eau blanche étirés vers le bas
    m=Mat(nom); u=m.n('UVMap',uv_map='uv'); s=m.n('VectorMath',operation='MULTIPLY'); s.inputs[1].default_value=(1/serre,.16,1); m.l(u.outputs[0],s.inputs[0]); n=m.n('TexNoise',i_Scale=1.,i_Detail=7.,i_Roughness=.62,i_Distortion=.25); m.l(s.outputs[0],n.inputs[0]); s2=m.n('VectorMath',operation='MULTIPLY'); s2.inputs[1].default_value=(.45/serre,.05,1); m.l(u.outputs[0],s2.inputs[0]); n2=m.n('TexNoise',i_Scale=1.,i_Detail=3.); m.l(s2.outputs[0],n2.inputs[0]); a=m.n('Math',operation='MULTIPLY_ADD'); m.l(n.outputs[0],a.inputs[0]); a.inputs[1].default_value=.55; b=m.n('Math',operation='MULTIPLY'); m.l(n2.outputs[0],b.inputs[0]); b.inputs[1].default_value=.55; m.l(b.outputs[0],a.inputs[2]); v=m.n('VertexColor',layer_name='c'); q=m.n('Math',operation='MULTIPLY'); m.l(a.outputs[0],q.inputs[0]); m.l(v.outputs[0],q.inputs[1]); f=rampe(m,q.outputs[0],.60-dens*.42,.74-dens*.28)
    d=m.n('BsdfDiffuse'); d.inputs[0].default_value=tuple(c)+(1,); t=m.n('BsdfTranslucent'); t.inputs[0].default_value=tuple(c)+(1,); x=m.n('MixShader',i_Fac=.5); m.l(d.outputs[0],x.inputs[1]); m.l(t.outputs[0],x.inputs[2]); e=m.n('Emission',i_Strength=bri); e.inputs[0].default_value=tuple(c)+(1,); ad=m.n('AddShader'); m.l(x.outputs[0],ad.inputs[0]); m.l(e.outputs[0],ad.inputs[1]); tr=m.n('BsdfTransparent'); y=m.n('MixShader'); m.l(f,y.inputs[0]); m.l(tr.outputs[0],y.inputs[1]); m.l(ad.outputs[0],y.inputs[2]); m.l(y.outputs[0],m.out.inputs[0]); return m.m
def chute(pts,larg,mat,z1,jet=1.5,ev=.25,nv=40,grav=1.):   # pts : ligne d'où l'eau tombe [(x,y,z)…] ; s'écarte de la roche et s'élargit
    P=np.array(pts,float); n=len(P); V=[];U=[];K=[]; L=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))]; mx=P[:,0].mean(); ph=RS.random()*50
    for j in range(nv):
        t=j/(nv-1); z=P[:,2]+(z1-P[:,2])*t; dz=P[:,2]-z; y=P[:,1]-jet*np.sqrt(np.maximum(dz,0)/9)*1.2-.05+.18*vn(np.stack([L*.9+ph,np.full(n,t*3.),np.zeros(n)],1)); x=mx+(P[:,0]-mx)*(1+ev*t)+.10*vn(np.stack([L*1.7,np.full(n,t*4.),np.ones(n)*3],1)); V.append(np.stack([x,y,z],1)); U.append(np.stack([L+ph,dz],1)); b=np.minimum(np.arange(n),np.arange(n)[::-1])/max(1,n*.16); K.append(np.repeat((np.clip(.35+b,0,1)*(1.12 if t<.06 else 1.))[:,None],3,1))
    i=np.arange(n*nv).reshape(nv,n); Q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); return objet(maille('chute',np.concatenate(V),Q,mat,True,np.concatenate(U),np.concatenate(K)))
def voile(x,y,z,l,h,f=.5,c=(.8,.95,.97)):   # nappe d'embruns
    m=Mat('embruns'); u=m.n('TexCoord'); s=m.n('VectorMath',operation='SUBTRACT'); m.l(u.outputs['UV'],s.inputs[0]); s.inputs[1].default_value=(.5,.5,0); L=m.n('VectorMath',operation='LENGTH'); m.l(s.outputs[0],L.inputs[0]); r=rampe(m,L.outputs['Value'],.5,.05); n=m.n('TexNoise',i_Scale=.35,i_Detail=5.); m.l(m.n('NewGeometry').outputs['Position'],n.inputs[0]); nn=rampe(m,n.outputs[0],.25,.75); q=m.n('Math',operation='MULTIPLY'); m.l(r,q.inputs[0]); m.l(nn,q.inputs[1]); w=m.n('Math',operation='MULTIPLY'); m.l(q.outputs[0],w.inputs[0]); w.inputs[1].default_value=f; d=m.n('BsdfTranslucent'); d.inputs[0].default_value=tuple(c)+(1,); e=m.n('Emission',i_Strength=.22); e.inputs[0].default_value=tuple(c)+(1,); a=m.n('AddShader'); m.l(d.outputs[0],a.inputs[0]); m.l(e.outputs[0],a.inputs[1]); t=m.n('BsdfTransparent'); y_=m.n('MixShader'); m.l(w.outputs[0],y_.inputs[0]); m.l(t.outputs[0],y_.inputs[1]); m.l(a.outputs[0],y_.inputs[2]); m.l(y_.outputs[0],m.out.inputs[0]); o=objet(maille('voile',[(-.5,0,-.5),(.5,0,-.5),(.5,0,.5),(-.5,0,.5)],[(0,1,2,3)],m.m,False,[(0,0),(1,0),(1,1),(0,1)]),(x,y,z),(0,0,0),(l,1,h)); o.visible_shadow=False; return o
_RO={}
def rocs(mat,n=6,cle='r'):   # galets et blocs : sphères rongées, plusieurs formes
    if (mat.name,cle) not in _RO:
        L=[]
        for k in range(n):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); o=bpy.context.object; me=o.data; N=len(me.vertices); v=np.empty(N*3,np.float32); me.vertices.foreach_get('co',v); v=v.reshape(-1,3).astype(float); q=np.array([rnd.uniform(.8,1.3),rnd.uniform(.7,1.),rnd.uniform(.55,.85)]); 
            for _ in range(9): a=RS.normal(size=3); a/=np.linalg.norm(a); d=v@a; c=rnd.uniform(.55,.85); v-=np.maximum(d-c,0)[:,None]*a*.92
            v*=(1+.30*fbm(v*1.1+k*9,3)+.10*fbm(v*3.5+k*9,4))[:,None]*q; me.vertices.foreach_set('co',v.astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.materials.append(mat); me.update(); bpy.data.objects.remove(o); L.append(me)
        _RO[(mat.name,cle)]=L
    return _RO[(mat.name,cle)]
def roc(mat,x,y,z,r): return objet(rnd.choice(rocs(mat)),(x,y,z),(rnd.uniform(-.3,.3),rnd.uniform(-.3,.3),rnd.uniform(0,6.28)),r)
