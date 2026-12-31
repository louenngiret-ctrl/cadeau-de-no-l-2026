"""Le logo de « Questions pour un Whippain » : médaille d'émission (émail violet en rayons, couronne d'ampoules), grandes lettres d'or, et le whippain, la monnaie du royaume.
   Module partagé avec plateau2.py.  Seul : logo.py <embleme|anneau|lettres|piece k n> <largeur> <échantillons> <sortie.png>"""
import bpy,sys,math,random,os
from mathutils import Vector,Matrix
ICI=os.path.dirname(os.path.abspath(__file__)); POL=os.path.join(ICI,'..','polices')
def mat(n,c=(.5,.5,.5),r=.5,m=0,e=None,ek=0,coat=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat
    if e: b.inputs['Emission Color'].default_value=(*e,1); b.inputs['Emission Strength'].default_value=ek
    return M
def degrade(n,haut,bas,z0,z1,r=.22,m=.55,ek=.35):
    """or en dégradé, clair en haut, chaud en bas (selon la hauteur locale de l'objet)"""
    M=mat(n,(1,.6,.2),r,m,coat=.5); nt=M.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); ma=nt.nodes.new('ShaderNodeMapRange'); ma.inputs[1].default_value=z0; ma.inputs[2].default_value=z1; cr=nt.nodes.new('ShaderNodeValToRGB'); E=cr.color_ramp.elements; E[0].color=(*bas,1); E[1].color=(*haut,1); e=E.new(.52); e.color=(*[ (x*.62+y*.38) for x,y in zip(haut,bas)],1); e=E.new(.46); e.color=(*[ (x*.35+y*.65) for x,y in zip(haut,bas)],1)
    nt.links.new(tc.outputs['Object'],se.inputs[0]); nt.links.new(se.outputs['Y'],ma.inputs[0]); nt.links.new(ma.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); nt.links.new(cr.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=ek; return M
class Logo:
    def __init__(s,sc,police=None):
        s.sc=sc; s.P={}; F=bpy.data.fonts.load
        s.fa=F(os.path.join(POL,'alfa-slab-one.ttf')); s.fb=F(os.path.join(POL,'ArchivoBlack-Regular.ttf'))
        s.OR=mat('or vif',(1.0,.60,.16),.20,1,(1,.55,.12),.05); s.ORP=mat('or poli',(1.0,.70,.28),.10,1); s.ORM=mat('or mat',(.80,.42,.10),.42,1); s.EV=mat('email violet',(.10,.018,.30),.14,0,(.20,.03,.62),.35,coat=1); s.EN=mat('email nuit',(.022,.008,.085),.12,0,(.05,.012,.20),.25,coat=1); s.CO=mat('contour',(.030,.006,.085),.18,0,coat=1); s.AMP=mat('ampoules logo',(1,.86,.55),.3,0,(1,.74,.36),9); s.BL=mat('lettres claires',(1,.93,.78),.25,0,(1,.84,.55),.75); s.LET=degrade('or lettres',(1,.80,.22),(.92,.22,.004),-.235,.235,ek=.22); s.LW=degrade('or W',(1,.80,.26),(.95,.30,.02),-.33,.33,ek=.18); s.BAN=mat('bande du texte',(.028,.007,.095),.20,0,(.06,.012,.22),.25,coat=1)
    def ob(s,me,m,M,n='o',lisse=True):
        o=bpy.data.objects.new(n,me); s.sc.collection.objects.link(o); me.materials.clear(); me.materials.append(m); o.matrix_world=M
        if lisse and hasattr(me,'polygons'):
            for p in me.polygons: p.use_smooth=True
        s.L.append(o); return o
    def tore(s,R,r,m,M,seg=128,plat=1.0):
        v=[];f=[];n=16
        for i in range(seg):
            a=2*math.pi*i/seg
            for j in range(n): b=2*math.pi*j/n; q=R+r*math.cos(b); v.append((q*math.cos(a),r*plat*math.sin(b),q*math.sin(a)))
        for i in range(seg):
            for j in range(n): A,B=i*n+j,i*n+(j+1)%n; C,D=((i+1)%seg)*n+(j+1)%n,((i+1)%seg)*n+j; f.append((A,D,C,B))
        me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); return s.ob(me,m,M,'tore')
    def disque(s,R,y,m,M,R0=0,seg=128,ep=.04):
        v=[];f=[]
        for i in range(seg):
            a=2*math.pi*i/seg
            for q,yy in((R0,y),(R,y),(R,y+ep)): v.append((q*math.cos(a),yy,q*math.sin(a)))
        for i in range(seg):
            j=(i+1)%seg; f.append((3*i,3*i+1,3*j+1,3*j)); f.append((3*i+1,3*i+2,3*j+2,3*j+1))
        me=bpy.data.meshes.new('d'); me.from_pydata(v,[],f); return s.ob(me,m,M,'disque',False)
    def rayons(s,R0,R,n,y,M):
        """soleil d'émail : n facettes en toit, claires et sombres"""
        for k,m in((0,s.EV),(1,s.EN)):
            v=[];f=[]
            for i in range(k,2*n,2):
                a0,a1=math.pi*i/n,math.pi*(i+1)/n; am=(a0+a1)/2; h=.030 if k==0 else .012; b=len(v)
                for a,yy in((a0,0),(am,-h),(a1,0)):
                    for q,z in((R0,0),(R,1)): v.append((q*math.cos(a),y+yy*(.25+.75*z),q*math.sin(a)))
                f+=[(b,b+1,b+3,b+2),(b+2,b+3,b+5,b+4)]
            me=bpy.data.meshes.new('r'); me.from_pydata(v,[],f); s.ob(me,m,M,'rayons',False)
    def texte(s,t,f,h,m,M,x=0,y=0,z=0,ext=.05,bev=.012,off=0,rot=0,esp=1.0,res=3):
        c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=f; c.size=h; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=res; c.offset=off; c.space_character=esp; c.materials.append(m); o=bpy.data.objects.new('t',c); s.sc.collection.objects.link(o); o.matrix_world=M@Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Y')@Matrix.Rotation(math.pi/2,4,'X'); s.L.append(o); return o
    def arc(s,t,f,h,m,M,R,y,a0,da,**q):
        """texte posé sur un cercle, centré sur l'angle a0 (pi/2 = en haut)"""
        lar={}; tot=0; W=[]
        for ch in t:
            if ch==' ': w=.34*h
            else:
                c=bpy.data.curves.new('m','FONT'); c.body=ch; c.font=f; c.size=h; o=bpy.data.objects.new('m',c); s.sc.collection.objects.link(o); bpy.context.view_layer.update(); w=o.dimensions.x+.06*h; bpy.data.objects.remove(o)
            W.append(w); tot+=w
        k=da/(tot/R) if da else 1; a=a0+tot*k/R/2
        for ch,w in zip(t,W):
            a-=w*k/R/2
            if ch!=' ': s.texte(ch,f,h,m,M,x=R*math.cos(a),y=y,z=R*math.sin(a),rot=math.pi/2-a,**q)
            a-=w*k/R/2
    def piece(s,R,M,face=1):
        """le whippain : une pièce d'or, un grand W, le soleil d'un côté, la lune de l'autre, un cordon de perles"""
        for d in((1,-1) if face==2 else (1,)):
            Q=M@Matrix.Rotation(0 if d>0 else math.pi,4,'Z'); s.disque(R*.93,-.055*R*1.6,s.ORM,Q,ep=.055*R*1.6); s.tore(R*.93,R*.075,s.ORP,Q@Matrix.Translation((0,-.04*R,0)),plat=1.5); s.disque(R*.66,-.055*R*1.6-.012*R,s.OR,Q,ep=.012*R); s.tore(R*.66,R*.018,s.ORP,Q@Matrix.Translation((0,-.10*R,0)),96)
            s.texte('W',s.fa,R*1.22,s.ORM,Q,y=-.115*R,z=0,ext=.03*R,bev=.02*R,off=.030*R); s.texte('W',s.fa,R*1.22,s.LW,Q,y=-.15*R,z=0,ext=.045*R,bev=.020*R)
            n=30; 
            for i in range(n):
                a=2*math.pi*i/n
                if abs(math.sin(a))<.22: continue
                bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=R*.040); o=bpy.context.object; me=o.data; bpy.data.objects.remove(o); s.ob(me,s.ORP,Q@Matrix.Translation((R*.795*math.cos(a),-.095*R,R*.795*math.sin(a))),'perle')
            # à gauche la lune, à droite le soleil
            for X,quoi in((-.795,'l'),(.795,'s')):
                v=[]; r=.095*R
                if quoi=='l':
                    for i in range(17): a=math.pi*(.5+i/16); v.append((X*R+r*.25+r*math.cos(a),r*math.sin(a)))
                    for i in range(1,16): a=math.pi*(1.5-i/16); v.append((X*R+r*.25+r*.55*math.cos(a),r*math.sin(a)*1.0))
                else:
                    for i in range(24): a=2*math.pi*i/24; q=r*(1.15 if i%3==0 else .68); v.append((X*R+q*math.cos(a),q*math.sin(a)))
                N=len(v); V=[(x,-.125*R,z) for x,z in v]+[(x,-.085*R,z) for x,z in v]; F=[tuple(range(N))]+[(i,i+N,(i+1)%N+N,(i+1)%N) for i in range(N)]; me=bpy.data.meshes.new('q'); me.from_pydata(V,[],F); s.ob(me,s.ORP,Q,'astre',False)
    def embleme(s,M,quoi='tout'):
        s.L=[]
        if quoi in('tout','anneau'):
            s.disque(1.24,.05,s.EN,M,ep=.10); s.rayons(.10,.98,20,-.005,M); s.tore(1.0,.045,s.ORP,M@Matrix.Translation((0,-.02,0))); s.tore(1.235,.050,s.ORP,M@Matrix.Translation((0,-.0,0))); s.disque(1.20,.035,s.CO,M,R0=1.0,ep=.02); s.disque(.935,-.042,s.BAN,M,R0=.625,ep=.03); s.tore(.620,.018,s.ORP,M@Matrix.Translation((0,-.045,0)))
            for i in range(36):
                a=2*math.pi*(i+.5)/36; bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.040); o=bpy.context.object; me=o.data; bpy.data.objects.remove(o); s.ob(me,s.AMP,M@Matrix.Translation((1.118*math.cos(a),-.005,1.118*math.sin(a))),'ampoule')
            s.arc('QUESTIONS POUR UN',s.fb,.205,s.BL,M,.778,-.072,math.pi/2,2.42,ext=.020,bev=.005)
        if quoi in('tout','lettres'):
            for off,y,m,e in((.062,-.10,s.ORP,.05),(.044,-.165,s.CO,.05),(0,-.245,s.LET,.055)): s.texte('WHIPPAIN',s.fa,.64,m,M,y=y,z=-.03,ext=e,bev=.016,off=off,esp=1.045)
            s.piece(.35,M@Matrix.Translation((0,-.20,-.74)))
        return s.L
def studio(sc,ex=0):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; tc=nt.nodes.new('ShaderNodeTexCoord'); se=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); ma=nt.nodes.new('ShaderNodeMapRange'); ma.inputs[1].default_value=-1; nt.links.new(tc.outputs['Generated'],se.inputs[0]); nt.links.new(se.outputs['Z'],ma.inputs[0]); nt.links.new(ma.outputs[0],cr.inputs[0]); E=cr.color_ramp.elements; E[0].color=(.05,.015,.12,1); E[1].color=(1.0,.86,.70,1)
    for p,c in((.40,(.10,.03,.25,1)),(.47,(.75,.42,.20,1)),(.53,(1.3,.95,.62,1)),(.60,(.22,.10,.30,1)),(.74,(.9,.7,.6,1))): e=E.new(p); e.color=c
    nt.links.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.9
    def aire(p,e,c,t):
        l=bpy.data.lights.new('a','AREA'); l.energy=e; l.color=c; l.size=t; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
    aire((-2.6,-3.6,3.2),190,(1,.93,.84),1.6); aire((3.2,-3.0,1.0),70,(.78,.62,1),1.4); aire((0,-3.4,-3.0),40,(1,.55,.85),2.0); aire((0,3,3),120,(.7,.45,1),2)
if __name__=='__main__':
    A=sys.argv[1:]; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; L=Logo(sc); quoi=A[0]; studio(sc)
    if quoi=='piece':
        k,n=int(A[1]),int(A[2]); A=[A[0]]+A[3:]; L.L=[]; L.piece(1,Matrix.Rotation(math.pi*k/n,4,'Z')@Matrix.Identity(4),2); lar=2.12; rap=1
    else: L.embleme(Matrix.Identity(4),{'embleme':'tout'}.get(quoi,quoi)); lar=3.5; rap=2.72/3.5
    cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); sc.camera=co; cd.lens=85; D=lar/(36/85); co.location=(0,-D,0); co.rotation_euler=(math.pi/2,0,0)
    sc.render.engine='CYCLES'; sc.cycles.samples=int(A[2]); sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.render.film_transparent=True; sc.render.resolution_x=int(A[1]); sc.render.resolution_y=int(int(A[1])*rap); sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-.35; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=A[3]; bpy.ops.render.render(write_still=True)
