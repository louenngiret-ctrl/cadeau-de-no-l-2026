"""Plateau télé (v0.5 : arène à arches lumineuses, logo en médaille, whippain sous cloche) de « Questions pour un Whippain » : la scène ronde et les buzzers de Louenn, plus un rideau de velours, des pupitres et une enseigne à ampoules inventés.
   plateau.py <vue> <couche: fond|pupitres> <largeur> <échantillons> <sortie.png>"""
import bpy,sys,math,random,os
from mathutils import Vector,Matrix
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import logo
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; vue,couche,LARG,N,OUT=A[0],A[1],int(A[2]),int(A[3]),A[4]
P0="/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Niveau Final/Décor Plateau télé/TV+show+stage+Round.obj"; BU="/home/claude/n44/plateau/buzzers/answer buzzers.obj"
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; random.seed(4)
def mat(n,c=(.5,.5,.5),r=.5,m=0,e=None,ek=0,coat=0,sheen=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Tint'].default_value=(.8,.55,1,1)
    if e: b.inputs['Emission Color'].default_value=(*e,1); b.inputs['Emission Strength'].default_value=ek
    return M
LAQ=mat('laque',(.035,.010,.075),.16,0,coat=.6); OR=mat('or',(.95,.62,.22),.22,1); LED=mat('led',(1,.8,.5),.4,0,(1,.62,.24),5); LEDV=mat('led violet',(.6,.3,1),.4,0,(.55,.22,1),7); AMP=mat('ampoule',(1,.8,.45),.3,0,(1,.66,.26),7.5); VEL=mat('velours',(.115,.020,.26),.85,0,sheen=1.0); SOL=mat('sol',(.022,.010,.045),.10,0,coat=.5); BLANC=mat('blanc',(.8,.78,.85),.4)
# ecran étoilé derrière l'animateur
ECR=mat('ecran',(.006,.002,.02),.6); nt=ECR.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeNewGeometry'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Position'],se.inputs[0])
def ma(op,a,b=None,c=None):
    n=nt.nodes.new('ShaderNodeMath'); n.operation=op
    for i,q in enumerate((a,b,c)):
        if q is None: continue
        if isinstance(q,(int,float)): n.inputs[i].default_value=q
        else: nt.links.new(q,n.inputs[i])
    return n.outputs[0]
X=se.outputs['X']; Z=ma('SUBTRACT',se.outputs['Z'],2.72); Rr=ma('SQRT',ma('ADD',ma('MULTIPLY',X,X),ma('MULTIPLY',Z,Z))); An=ma('ARCTAN2',Z,X); ray=ma('SMOOTH_MIN' if False else 'MULTIPLY_ADD',ma('SINE',ma('MULTIPLY',An,18)),.5,.5); ray=ma('POWER',ray,3.0); ann=ma('POWER',ma('MULTIPLY_ADD',ma('SINE',ma('MULTIPLY',Rr,17)),.5,.5),10.0); bord=ma('POWER',ma('MULTIPLY',Rr,.52),2.2); val=ma('MULTIPLY',ma('ADD',ma('MULTIPLY',ray,.75),ma('MULTIPLY',ann,1.3)),bord)
r2=nt.nodes.new('ShaderNodeValToRGB'); E=r2.color_ramp.elements; E[0].color=(.010,.003,.040,1); E[1].color=(.95,.42,1,1); e=E.new(.35); e.color=(.20,.035,.62,1); nt.links.new(val,r2.inputs['Fac']); nt.links.new(r2.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.62
def objet(me,m,n='o'):
    o=bpy.data.objects.new(n,me); s.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def lisse(o):
    for p in o.data.polygons: p.use_smooth=True
# ------------------------------------------------------------ sa scène ronde
bpy.ops.wm.obj_import(filepath=P0); PO={'Stage':LAQ,'step_strip':OR,'led_light':LED,'screen':ECR,'light_doom':AMP,'Material.002':LEDV}; k=1.72
for o in list(bpy.context.selected_objects):
    if o.type!='MESH' or o.name.startswith(('stage_back','Plane')): bpy.data.objects.remove(o); continue
    for i,m in enumerate(o.data.materials): o.data.materials[i]=PO.get(m.name.split('.0')[0] if m.name not in PO else m.name,LAQ)
    dais=o.name in('Cylinder','Cylinder.001','Cylinder.002','light'); o.matrix_world=__import__('mathutils').Matrix.Translation((0,1.9,0.0 if dais else .72))@__import__('mathutils').Matrix.Diagonal((k,k,k*(.62 if dais else 1),1))@__import__('mathutils').Matrix.Translation((0,0,.10 if dais else 0))@o.matrix_world
# ------------------------------------------------------------ rideau de velours en plis
def rideau(R,h,a0,a1,plis,m,z0=0,amp=.16):
    import bmesh; NA,NZ=int((a1-a0)*R*16),26; v=[];f=[]
    for j in range(NZ+1):
        t=j/NZ
        for i in range(NA+1):
            a=a0+(a1-a0)*i/NA; u=i/NA*plis*2*math.pi; q=amp*(.55+.45*(1-t))*(math.sin(u+.35*math.sin(u*.37+t*1.2))+.25*math.sin(2.3*u+1)); r=R+q; v.append((math.sin(a)*r,1.9-3.2+math.cos(a)*r,z0+h*t))
    for j in range(NZ):
        for i in range(NA): p=j*(NA+1)+i; f.append((p,p+1,p+NA+2,p+NA+1))
    me=bpy.data.meshes.new('r'); me.from_pydata(v,[],f); o=objet(me,m,'rideau'); lisse(o); return o
rideau(8.9,13.0,-1.85,1.85,80,VEL)
STR=mat('structure',(.028,.012,.06),.28,.6,coat=.4); LB=mat('led bleu',(.3,.45,1),.4,0,(.10,.22,1),3.6); LM=mat('led magenta',(1,.3,.9),.4,0,(1,.10,.55),3.2); LO=mat('led or',(1,.8,.4),.4,0,(1,.46,.09),4.2)
def ruban(pts,l,e,m,nrm):
    """bande plate le long d'une courbe : l = largeur, e = épaisseur"""
    v=[];f=[]
    for i,p in enumerate(pts):
        p=Vector(p); t=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(i-1,0)])).normalized(); n=nrm(p); w=t.cross(n).normalized()*l/2; v+=[p-w,p+w,p+w+n*e,p-w+n*e]
    for i in range(len(pts)-1):
        for j in range(4): a=4*i+j; b=4*i+(j+1)%4; f.append((a,b,b+4,a+4))
    n=4*(len(pts)-1); f+=[(3,2,1,0),(n,n+1,n+2,n+3)]; me=bpy.data.meshes.new('ru'); me.from_pydata([tuple(q) for q in v],[],f); return objet(me,m,'ruban')
CX,CY=0,-1.3
def arche(a,R0,h,m1,m2,l=.52):
    """une côte de l'arène : elle monte du sol, se penche vers le centre et rejoint l'anneau du plafond"""
    d=Vector((math.sin(a),math.cos(a),0)); P=[]
    for i in range(41):
        t=i/40; ang=t*math.pi/2; r=R0-(R0-2.7)*(1-math.cos(ang))**1.25; z=h*math.sin(ang)**.92; P.append((CX+d.x*r,CY+d.y*r,z))
    nr=lambda p:(Vector((CX,CY,2.2))-p).normalized()
    ruban(P,l,.16,STR,nr); Q=[tuple(Vector(p)+nr(Vector(p))*.165) for p in P]
    for k,mm,w in((-1,m1,.055),(1,m1,.055),(0,m2,.022)):
        c=Vector((d.y,-d.x,0))*k*(l/2-.07); ruban([tuple(Vector(q)+c) for q in Q],w,.02,mm,nr)
for i in range(13):
    a=-1.62+3.24*i/12
    if abs(a)<.16: continue
    arche(a,8.35,9.6,LB if i%2 else LM,LO)
# anneaux du plafond, garnis de projecteurs
L0=logo.Logo(s); L0.L=[]
def cerceau(R,z,r,m): L0.tore(R,r,m,Matrix.Translation((CX,CY,z))@Matrix.Rotation(math.pi/2,4,'X'),160)
cerceau(2.7,9.55,.13,STR); cerceau(5.2,8.35,.10,STR); cerceau(5.2,8.22,.035,LO)
LAMPE=mat('lampe',(1,.95,.9),.3,0,(1,.86,.70),16); LAMPV=mat('lampe violette',(.8,.6,1),.3,0,(.62,.30,1),14)
for i in range(22):
    a=-1.75+3.5*i/21; x,y=CX+math.sin(a)*5.2,CY+math.cos(a)*5.2; bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=.17,radius2=.10,depth=.34,location=(x,y,8.02)); o=bpy.context.object; o.data.materials.append(STR); o.rotation_euler=(-.35*math.cos(a),.35*math.sin(a),0); bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.115,location=(x-math.sin(a)*.05,y-math.cos(a)*.05,7.86)); bpy.context.object.data.materials.append(LAMPE if i%2 else LAMPV)

# cantonniere : festons en haut
for i in range(11):
    a=-1.35+2.7*i/10; me=bpy.data.meshes.new('f'); v=[];f=[]; n,mz=22,8
    for jj in range(mz+1):
        for ii in range(n+1): u=ii/n*2-1; t=jj/mz; aa=a+u*.145; r=8.05-.10*math.sin(t*9+abs(u)*2.5)-.18*(1-u*u)*t; z=9.9-t*(.35+1.15*(1-u*u)); v.append((math.sin(aa)*r,-1.3+math.cos(aa)*r,z))
    for jj in range(mz):
        for ii in range(n): p=jj*(n+1)+ii; f.append((p,p+1,p+n+2,p+n+1))
    me.from_pydata(v,[],f); o=objet(me,mat('v2',(.20,.030,.36),.8,0,sheen=1),'feston'); lisse(o)
bpy.ops.mesh.primitive_plane_add(size=40); so=bpy.context.object; so.data.materials.append(SOL); so.location.z=-.002
# sol : cercles et rayons de lumière incrustés, centrés sur l'animateur
def cercle(R,l,m,z=.004,seg=180):
    v=[];f=[]
    for i in range(seg):
        q=2*math.pi*i/seg
        for w in(R-l/2,R+l/2): v.append((w*math.cos(q),1.9+w*math.sin(q),z))
    for i in range(seg): j=(i+1)%seg; f.append((2*i,2*i+1,2*j+1,2*j))
    me=bpy.data.meshes.new('ce'); me.from_pydata(v,[],f); return objet(me,m,'cercle')
SB=mat('sol bleu',(.2,.3,1),.3,0,(.10,.18,1),2.0); SO=mat('sol or',(1,.7,.3),.3,0,(1,.45,.10),2.2); SV=mat('sol violet',(.6,.3,1),.3,0,(.42,.10,1),1.6)
for R,l,m in((3.15,.05,SO),(3.42,.018,SV),(4.6,.030,SB),(6.3,.035,SV),(6.55,.012,SO),(8.4,.03,SB),(10.8,.03,SV)): cercle(R,l,m)
for i in range(48):
    q=2*math.pi*i/48; g=i%4==0; R0,R1=(3.55,10.6) if g else (6.7,8.3); l=.016 if g else .010; c,sn=math.cos(q),math.sin(q); me=bpy.data.meshes.new('ry'); me.from_pydata([(R0*c-l*sn,1.9+R0*sn+l*c,.0045),(R0*c+l*sn,1.9+R0*sn-l*c,.0045),(R1*c+l*sn,1.9+R1*sn-l*c,.0045),(R1*c-l*sn,1.9+R1*sn+l*c,.0045)],[],[(0,1,2,3)]); objet(me,SV if g else SB,'rayon')
# ------------------------------------------------------------ enseigne à ampoules
def ampoules(pts,r=.055,m=AMP):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=7,radius=r); b0=bpy.context.object; b0.data.materials.append(m); lisse(b0); b0.location=pts[0]
    for p in pts[1:]: c=b0.copy(); c.location=p; s.collection.objects.link(c)
def boite(x,y,z,lx,ly,lz,m,bev=.05,rz=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,rz)); o=bpy.context.object; o.scale=(lx,ly,lz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=4; o.data.materials.append(m); lisse(o); return o
Fo=bpy.data.fonts.load('/home/claude/n44/plateau/parchemin.ttf')
def texte(t,x,y,z,h,m,ext=.05,bev=.012):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=Fo; c.size=h; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=2; o=bpy.data.objects.new('t',c); s.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,0); o.data.materials.append(m); return o
YE,ZE,KE=4.35,6.62,1.42; L0.AMP=AMP; L0.embleme(Matrix.Translation((0,YE,ZE))@Matrix.Rotation(-.10,4,'X')@Matrix.Scale(KE,4))
# deux grandes ailes de lumière derrière la médaille
for sg in(-1,1):
    for k in range(5):
        x0=sg*(1.95+.10*k); z0=ZE+.72-.36*k; L1=2.9-.42*k; boite(x0+sg*L1/2,YE+.22,z0+.10*k,L1,.05,.055,LO if k%2==0 else LM,.02)
# le whippain à gagner, sous sa cloche de verre, devant l'estrade
VER=mat('verre',(1,1,1),.02); VER.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=1; VER.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.12
def cyl(x,y,z,r,h,m,seg=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg,radius=r,depth=h,location=(x,y,z+h/2)); o=bpy.context.object; o.data.materials.append(m); q=o.modifiers.new('b','BEVEL'); q.width=min(.03,h*.3); q.segments=3; lisse(o); return o
PX,PY=0,-1.72; cyl(PX,PY,0,.40,.08,OR); cyl(PX,PY,.08,.24,.62,LAQ); cyl(PX,PY,.70,.36,.07,OR); cyl(PX,PY,.77,.31,.03,mat('coussin',(.30,.02,.12),.8,0,sheen=1)); L0.L=[]; L0.piece(.17,Matrix.Translation((PX,PY,1.01))@Matrix.Rotation(.35,4,'Z'),2)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.30,location=(PX,PY,.98)); g=bpy.context.object; g.scale=(1,1,1.05); g.data.materials.append(VER); lisse(g)
# ------------------------------------------------------------ pupitres et buzzers
PUP=[]
bpy.ops.wm.obj_import(filepath=BU); bz=bpy.context.selected_objects[0]; bz.name='bz'
NOIR=mat('socle buzzer',(.02,.02,.025),.25,0,coat=.6); lisse(bz)
def pupitre(cx,cy,rz,coul,dom):
    deb=len(bpy.data.objects); avant=set(bpy.data.objects); M=__import__('mathutils').Matrix.Translation((cx,cy,0))@__import__('mathutils').Matrix.Rotation(rz,4,'Z'); W=3.0; R=[]
    def b(x,y,z,lx,ly,lz,m,bev): o=boite(0,0,0,lx,ly,lz,m,bev); o.matrix_world=M@__import__('mathutils').Matrix.Translation((x,y,z)); R.append(o); return o
    b(0,0,.50,W,.62,.94,LAQ,.10); b(0,-.02,1.0,W+.16,.80,.07,OR,.03); b(0,-.02,1.045,W+.06,.72,.05,mat('dessus',(.05,.015,.10),.12,0,coat=.7),.025); b(0,0,.05,W+.12,.74,.08,OR,.03); b(0,-.325,.53,W-.42,.03,.66,mat('face',coul,.25,0,tuple(coul),.10),.03)
    CL=mat('led equipe',coul,.4,0,tuple(min(1,q*5) for q in coul),3.6); b(0,-.345,.885,W-.40,.02,.022,CL,.008); b(0,-.345,.175,W-.40,.02,.022,CL,.008); b(0,-.36,.012,W+.05,.03,.02,CL,.006)
    for x in(-1,1): b(x*(W/2-.20),-.345,.53,.022,.02,.73,CL,.008); b(x*(W/2-.06),-.27,.52,.10,.22,.90,OR,.03); b(x*(W/2-.06),-.385,.52,.030,.02,.82,LED,.01); b(x*(W/2+.12),-.02,.42,.16,.50,.76,LAQ,.05); b(x*(W/2+.12),-.275,.42,.022,.02,.66,CL,.008)
    for x in(-.75,.75):
        # un seul buzzer de son modèle, par tête
        c=bz.copy(); c.data=bz.data.copy(); s.collection.objects.link(c); c.data.materials.clear(); c.data.materials.append(NOIR); dc=dom[0 if x<0 else 1]; c.data.materials.append(mat('dome',dc,.16,0,dc,.55,coat=.8))
        for p in c.data.polygons: p.material_index=1 if p.index in DOME else 0
        q=.040; c.matrix_world=M@__import__('mathutils').Matrix.Translation((x,-.04,1.07))@__import__('mathutils').Matrix.Scale(q,4)@bz0; c['bz']=1; R.append(c)
    return R
bz0=bz.matrix_world.copy()
# séparer les buzzers du modèle : on garde celui du milieu gauche (îlots par abscisse)
import bmesh; bm=bmesh.new(); bm.from_mesh(bz.data); vus=set(); ilots=[]
for v in bm.verts:
    if v.index in vus: continue
    st=[v]; vus.add(v.index); L=[]
    while st:
        w=st.pop(); L.append(w)
        for e in w.link_edges:
            u=e.other_vert(w)
            if u.index not in vus: vus.add(u.index); st.append(u)
    ilots.append(L)
cs=[(sum((bz0@v.co).x for v in L)/len(L),L) for L in ilots]; print('ilots',len(cs),[round(c[0],1) for c in cs][:16]); xs=sorted(c[0] for c in cs); gauche=min(xs); garde=[v for x,L in cs if abs(x-gauche)<5.5 for v in L]; gs=set(v.index for v in garde); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index not in gs],context='VERTS'); xm=sum((bz0@v.co).x for v in bm.verts)/len(bm.verts); ym=sum((bz0@v.co).y for v in bm.verts)/len(bm.verts); bm.to_mesh(bz.data); bm.free(); zz=[(p.index,(bz0@p.center).z) for p in bz.data.polygons]; print('hauteurs',min(z for _,z in zz),max(z for _,z in zz)); DOME=set(k for k,z in zz if z>3.4); bz0=__import__('mathutils').Matrix.Translation((-xm,-ym,0))@bz0
PUP+=pupitre(-4.05,-.55,math.radians(24),(.05,.05,.20),((.10,.28,.95),(1,.62,.04))); PUP+=pupitre(4.05,-.55,math.radians(-24),(.18,.02,.10),((.85,.05,.05),(.10,.62,.18))); bz.hide_render=True
# ------------------------------------------------------------ projecteurs
def spot(p,c,e,col=(1,1,1),ang=40,r=.25):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.color=col; l.spot_size=math.radians(ang); l.spot_blend=.5; l.shadow_soft_size=r; o=bpy.data.objects.new('s',l); s.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(c)-Vector(p)).to_track_quat('-Z','Y').to_euler()
spot((0,-9,8.5),(0,1.9,.6),1300,(1,.90,.78),26); spot((0,-6.0,7.5),(0,-1.72,1),420,(1,.86,.62),11); spot((0,-7,9),(0,4.4,6.6),2600,(1,.92,.85),22); spot((-7,-7,8),(-4,-.4,.9),1100,(1,.92,.84),34); spot((7,-7,8),(4,-.4,.9),1100,(1,.92,.84),34)
for x,c in((-7,(.62,.30,1)),(-3.5,(.9,.35,.9)),(3.5,(.9,.35,.9)),(7,(.62,.30,1)),(-10.5,(.5,.25,.9)),(10.5,(.5,.25,.9))): spot((x*.8,1.0,.3),(x*1.02,6.6,5.0),700,c,58)
spot((-5,3,8.2),(-3.8,-.6,1),900,(.60,.38,1),40); spot((5,3,8.2),(3.8,-.6,1),900,(.60,.38,1),40); spot((0,4.2,8),(0,1.8,1),700,(.7,.45,1),40)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.025,.10,1); w.node_tree.nodes['Background'].inputs[1].default_value=1.3
# ------------------------------------------------------------ caméras (mêmes nombres que plateau.js, y vers le haut là-bas)
V={'large':((0,-11.2,2.5),(0,1,3.05),44),'grue':((5.4,-9.6,6.2),(0,.6,1.9),44),'animateur':((.35,-4.0,1.9),(0,1.9,2.0),34),'candidates':((-2.2,-5.0,1.75),(-4.15,-.1,1.50),34),'adversaires':((2.2,-5.0,1.75),(4.15,-.1,1.55),34),'contre':((-7.4,-3.2,2.0),(.6,1.2,1.55),40)}
p,c,f=V[vue]; cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); s.collection.objects.link(co); co.location=p; co.rotation_euler=(Vector(c)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cd.sensor_fit='VERTICAL'; cd.angle=math.radians(f); s.camera=co
s.render.engine='CYCLES'; s.cycles.samples=N; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.render.resolution_x=LARG; s.render.resolution_y=LARG*9//16; s.render.threads_mode='AUTO'; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.35
if couche=='pupitres':
    s.render.film_transparent=True; keep=set(o.name for o in PUP)
    for o in s.objects:
        if o.type in('MESH','FONT','CURVE') and o.name not in keep: o.visible_camera=False
elif couche=='fond':
    for o in PUP: o.visible_camera=False
s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=OUT; s.render.use_persistent_data=False; bpy.ops.render.render(write_still=True)
