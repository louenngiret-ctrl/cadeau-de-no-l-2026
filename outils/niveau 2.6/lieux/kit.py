"""Atelier 3D du niveau 2.6 : on construit chaque lieu dans Blender (sans fenêtre), on calcule sa lumière avec Cycles,
puis on range le tout dans un petit fichier que le jeu sait lire. Repère du jeu : x vers la gauche de l'image (sens de la marche),
y vers le haut, z au fond (la caméra est du côté z négatif). Trois familles de lumière par lieu, réglables en jeu : R, V, B."""
import bpy, math, json, os, random, struct, base64, re, sys, time
import numpy as np
from mathutils import Matrix, Vector, Euler
ICI='/home/claude/b26/'; L3='/home/claude/src/l3d/'; PH='/home/claude/prod/dossier/Assets/Modèles 3D/'
TX={}   # matière : fichier, fichier relief, taille d'un carreau en m, teinte
def matiere(nom,f,r,m,teinte=(1,1,1),relief=1,lisse=.1): TX[nom]=dict(f=f,r=r,m=m,t=teinte,relief=relief,lisse=lisse)
D25='/home/claude/depot/assets/Le miroir de la Lune/'; DM='/home/claude/prod/dossier/Assets/Matières/'
for n,f,m,t,rl,li in [('mur','mur',2.6,(1,1,1),1.2,.1),('pierre','pierre',2.2,(1,1,1),1,.12),('dalles','dalles',3.6,(.86,.88,.96),1,.7),('dalles sombres','dalles sombres',3.2,(1,1,1),1,.6),('planches','planches',1.6,(1,1,1),1,.12),('mur os','mur d os',3.0,(1,1,1),1.1,.2)]: matiere(n,D25+f+'.webp',D25+f+' relief.webp',m,t,rl,li)
for n,m,li in [('ardoises de toit',2.4,.2),('blocs du château',3.0,.1),('bois médiéval',2.0,.15),('brique du château',2.2,.08),('brique noircie',2.2,.1),('dalles de pierre',3.0,.25),('jacquard à fleurs',1.2,.1),('marbre',2.4,.9),('mur de défense',4.0,.08),('mur en ardoises',2.6,.1),('mur médiéval',3.0,.08),('métal rouillé',1.6,.5),('papier peint défraîchi',1.6,.06),('pavés',2.4,.2),('tomettes',2.0,.35),('tuiles de terre cuite',2.4,.1)]: matiere(n,DM+n+'.webp',DM+n+' relief.webp',m,(1,1,1),1,li)
D35="/home/claude/depot/assets/L'arbre et la bibliothèque/"
for n,m,t,rl,li in [('parquet',1.7,(1,1,1),1,.5),('velours',.8,(1,1,1),1,.12),('jacquard',.9,(1,1,1),1,.12),('vieux bois',1.4,(1,1,1),1,.2),('tranches',1.0,(1,1,1),1,.3),('cuir',.6,(1,1,1),1,.3)]: matiere(n,D35+n+'.webp',D35+n+' relief.webp',m,t,rl,li)
DK='/home/claude/depot/assets/La chambre de la reine/'
for n,m,li in [('damas',1.15,.12),('dorure',.9,.8),('courtepointe',.9,.2),('fourrure',.8,.05)]: matiere(n,DK+n+'.webp',DK+n+' relief.webp',m,(1,1,1),1,li)
B=lambda p:(p[0],-p[2],p[1])
def alea(g): return random.Random(g)
class Lieu:
    def __init__(s,nom,graine=1,sondes=None):
        s.nom=nom; bpy.ops.wm.read_factory_settings(use_empty=True); s.sc=bpy.context.scene; s.S=[]; s.obj=[]; s.lampes=[]; s.feux=[]; s.points={}; s.mats={}; s.cache={}; s.r=alea(graine); s.t0=time.time(); s.isol={}; s.sondes=sondes
        w=bpy.data.worlds.new('w'); s.sc.world=w; w.use_nodes=True; s.fond=w.node_tree.nodes['Background']; s.fond.inputs[0].default_value=(0,0,0,1)
    # ---------------------------------------------------------------- matières (pour Cycles)
    def mat(s,nom,teinte=None):
        cle=nom+(str(teinte) if teinte else ''); 
        if cle in s.mats: return s.mats[cle]
        d=TX[nom]; m=bpy.data.materials.new(cle); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.8; b.inputs['Specular IOR Level'].default_value=.2
        i=N.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(d['f'],check_existing=True); mx=N.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; t=teinte or d['t']; t=[t[k]*(d['t'][k] if teinte else 1) for k in range(3)]; mx.inputs[7].default_value=(*t,1); N.links.new(i.outputs[0],mx.inputs[6]); N.links.new(mx.outputs[2],b.inputs['Base Color'])
        u=N.nodes.new('ShaderNodeUVMap'); u.uv_map='UVMap'; N.links.new(u.outputs[0],i.inputs[0]); m['tuile']=nom; m['teinte']=t; s.mats[cle]=m; return m
    # ---------------------------------------------------------------- surfaces : f(u,v) -> point ; w, h en mètres
    def surf(s,f,w,h,mat,nu=1,nv=1,teinte=None,uv0=(0,0),dens=1,tourne=False,groupe='',uvw=None):
        s.S.append(dict(f=f,w=max(.01,w),h=max(.01,h),nu=max(1,int(nu)),nv=max(1,int(nv)),m=(mat,teinte),uv0=uv0,d=dens,t=tourne,g=groupe,uvw=uvw)); return s
    def plan(s,p,eu,ev,mat,**k):   # rectangle : coin p, deux côtés eu, ev ; face visible du côté eu × ev
        w=math.dist((0,0,0),eu); h=math.dist((0,0,0),ev); nx=abs(eu[1]*ev[2]-eu[2]*ev[1]); ny=abs(eu[2]*ev[0]-eu[0]*ev[2]); nz=abs(eu[0]*ev[1]-eu[1]*ev[0])
        if 'uv0' not in k:
            e=(eu[0]/w,eu[1]/w,eu[2]/w); g=(ev[0]/h,ev[1]/h,ev[2]/h); k['uv0']=(sum(p[i]*e[i] for i in range(3)),sum(p[i]*g[i] for i in range(3)))
        return s.surf(lambda u,v:(p[0]+eu[0]*u+ev[0]*v,p[1]+eu[1]*u+ev[1]*v,p[2]+eu[2]*u+ev[2]*v),w,h,mat,**k)
    def boite(s,x0,x1,y0,y1,z0,z1,mat,faces='aAbBcC',**k):   # a -x, A +x, b -y, B +y, c -z (vers nous), C +z
        if 'a' in faces: s.plan((x0,y0,z0),(0,0,z1-z0),(0,y1-y0,0),mat,**k)
        if 'A' in faces: s.plan((x1,y0,z1),(0,0,z0-z1),(0,y1-y0,0),mat,**k)
        if 'b' in faces: s.plan((x0,y0,z0),(x1-x0,0,0),(0,0,z1-z0),mat,**k)
        if 'B' in faces: s.plan((x0,y1,z1),(x1-x0,0,0),(0,0,z0-z1),mat,**k)
        if 'c' in faces: s.plan((x1,y0,z0),(x0-x1,0,0),(0,y1-y0,0),mat,**k)
        if 'C' in faces: s.plan((x0,y0,z1),(x1-x0,0,0),(0,y1-y0,0),mat,**k)
        return s
    def sol(s,x0,x1,z0,z1,mat,y=0,**k): return s.plan((x0,y,z1),(x1-x0,0,0),(0,0,z0-z1),mat,**k)
    def plafond(s,x0,x1,z0,z1,mat,y,**k): return s.plan((x0,y,z0),(x1-x0,0,0),(0,0,z1-z0),mat,**k)
    def mur(s,x0,x1,y0,y1,z,mat,face=-1,trous=(),prof=.4,mb=None,**k):
        """Mur parallèle à la marche, à la profondeur z ; face -1 = vu par nous. trous : (xc, largeur, y0, y1, 'droit'|'plein'|'ogive')"""
        def rect(a,b,c,d):
            if b-a<.004 or d-c<.004: return
            if face<0: s.plan((b,c,z),(a-b,0,0),(0,d-c,0),mat,**k)
            else: s.plan((a,c,z),(b-a,0,0),(0,d-c,0),mat,**k)
        mb=mb or mat; e=-face*prof; sx=face; W=lambda p:(sx*p[0],p[1])
        def percer(xc,l,a,b,g):
            g0,g1=xc-l/2,xc+l/2; n=14; H=0 if g=='droit' else l/2 if g=='plein' else l*.866; ys=b-H; nu=1 if g=='droit' else n
            def prf(t):
                if g=='droit': return (xc+(t-.5)*l,b)
                if g=='plein': return (xc-math.cos(t*math.pi)*l/2,ys+math.sin(t*math.pi)*l/2)
                return (g1-l*math.cos(t*2*math.pi/3),ys+l*math.sin(t*2*math.pi/3)) if t<=.5 else (g0+l*math.cos((1-t)*2*math.pi/3),ys+l*math.sin((1-t)*2*math.pi/3))
            def des(u,v): px,py=prf(u if face>0 else 1-u); return (px,py+(y1-py)*v,z)
            if y1-b>.002 or H: s.surf(des,l,max(.02,y1-ys),mat,nu=nu,uvw=W,**k)
            z0,z1=min(z,z+e),max(z,z+e)
            for xx,sg in ((g0,1),(g1,-1)): s.plan((xx,a,z1 if sg>0 else z0),(0,0,(z0-z1)*sg),(0,ys-a,0),mb,**k)
            s.surf(lambda u,v:(prf(u)[0],prf(u)[1],z+e*(v if face<0 else 1-v)),l*1.4,abs(e),mb,nu=nu,**k)
            if a>y0+.001: s.surf(lambda u,v:(g0+l*u,a,z+e*((1-v) if face<0 else v)),l,abs(e),mb,**k)
        x=x0
        for t in sorted(trous,key=lambda t:t[0]): rect(x,t[0]-t[1]/2,y0,y1); rect(t[0]-t[1]/2,t[0]+t[1]/2,y0,t[2]); percer(*t); x=t[0]+t[1]/2
        rect(x,x1,y0,y1); return s
    def tour(s,prof,x,z,mat,seg=18,a0=0,a1=2*math.pi,**k):   # solide de révolution : [(rayon, y), …] de bas en haut
        for (r0,y0),(r1,y1) in zip(prof,prof[1:]):
            h=math.hypot(r1-r0,y1-y0)
            if h<1e-4: continue
            s.surf(lambda u,v,r0=r0,r1=r1,y0=y0,y1=y1:(x+math.cos(a0+(a1-a0)*(1-u))*(r0+(r1-r0)*v)*-1,y0+(y1-y0)*v,z-math.sin(a0+(a1-a0)*(1-u))*(r0+(r1-r0)*v)),(a1-a0)*max(r0,r1),h,mat,nu=seg,uv0=(0,y0),**k)
        return s
    def colonne(s,x,z,r,y0,y1,mat,seg=16,**k): h=y1-y0; b=min(.35,h*.12); return s.tour([(r*1.55,y0),(r*1.55,y0+b*.35),(r*1.3,y0+b*.5),(r*1.3,y0+b*.8),(r*1.02,y0+b),(r*.96,y1-b*1.1),(r*1.15,y1-b*.9),(r*1.2,y1-b*.6),(r*1.6,y1-b*.2),(r*1.6,y1)],x,z,mat,seg,**k)
    def balaye(s,prof,pts,mat,ferme=False,**k):
        """Moulure : profil [(décalage, hauteur)] balayé le long de pts [(point, normale, haut)]"""
        L=[0]
        for a,b in zip(pts,pts[1:]): L.append(L[-1]+math.dist(a[0],b[0]))
        P=list(zip(prof,prof[1:]))+([(prof[-1],prof[0])] if ferme else [])
        def pt(i,d,h): (p,n,t)=pts[i]; return tuple(p[j]+n[j]*d+t[j]*h for j in range(3))
        for (d0,h0),(d1,h1) in P:
            w=math.hypot(d1-d0,h1-h0)
            if w<1e-4: continue
            n=len(pts)-1
            s.surf(lambda u,v,d0=d0,d1=d1,h0=h0,h1=h1:pt(int(round(u*n)),d0+(d1-d0)*v,h0+(h1-h0)*v),L[-1],w,mat,nu=n,**k)
        return s
    def corniche(s,x0,x1,y,z,mat,face=-1,e=1.0,**k):   # le long de la marche
        P=[(0,-.34*e),(.05*e,-.34*e),(.05*e,-.24*e),(.12*e,-.16*e),(.20*e,-.10*e),(.20*e,0),(0,0)]; n=(0,0,face); pts=[((x1,y,z),n,(0,1,0)),((x0,y,z),n,(0,1,0))]; return s.balaye(P,pts if face<0 else pts[::-1],mat,**k)
    def arc(s,x,z0,z1,y0,r,ep,lar,mat,n=14,moitie=None,**k):
        """Arc doubleau en travers du passage, entre z0 et z1, naissance y0 ; ep : épaisseur, lar : largeur le long de x"""
        zc=(z0+z1)/2; R=(z1-z0)/2; f=lambda t,q:(zc-math.cos((t+dt)/2*math.pi)*(R-q),y0+math.sin((t+dt)/2*math.pi)*(r-q))
        if moitie is None: s.arc(x,z0,z1,y0,r,ep,lar,mat,n//2,moitie=0,**dict(k,groupe='proche')); return s.arc(x,z0,z1,y0,r,ep,lar,mat,n//2,moitie=1,**k)
        dt=moitie; s.surf(lambda u,v:(x-lar/2+lar*v,f(u,ep)[1],f(u,ep)[0]),math.pi*R/2,lar,mat,nu=n,**k)
        for sg in (-1,1): s.surf(lambda u,v,sg=sg:(x+sg*lar/2,f(u if sg>0 else 1-u,ep*v)[1],f(u if sg>0 else 1-u,ep*v)[0]),math.pi*R/2,ep,mat,nu=n,**k)
        return s
    def voute(s,x0,x1,z0,z1,y0,r,mat,n=14,**k): zc=(z0+z1)/2; R=(z1-z0)/2; return s.surf(lambda u,v:(x0+(x1-x0)*u,y0+math.sin(v*math.pi)*r,zc-math.cos(v*math.pi)*R),x1-x0,math.pi*(R+r)/2,mat,nu=max(1,int((x1-x0)/4)),nv=n,**k)
    # ---------------------------------------------------------------- objets importés
    def modele(s,cle,f=None,h=None,l=None,tri=None,garde=None,ote=None,rot=(0,0,0),teinte=None,centre=True,p=None):
        """Charge un modèle une seule fois ; h : hauteur voulue, l : largeur voulue. Base au sol, centre en x et z."""
        if cle in s.cache: return s.cache[cle]
        f=f or (L3+cle+'.glb'); av=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); N=[o for o in bpy.data.objects if o not in av]; M=[o for o in N if o.type=='MESH']
        if garde: M=[o for o in M if any(re.search(g,o.name) for g in garde)]
        if ote: M=[o for o in M if not any(re.search(g,o.name) for g in ote)]
        bpy.context.view_layer.update(); Q=[]
        for o in M:
            m=o.data.copy(); m.transform(o.matrix_world); q=bpy.data.objects.new(cle,m); s.sc.collection.objects.link(q); Q.append(q)
        for o in N: bpy.data.objects.remove(o)
        bpy.ops.object.select_all(action='DESELECT')
        for q in Q: q.select_set(True)
        bpy.context.view_layer.objects.active=Q[0]
        if len(Q)>1: bpy.ops.object.join()
        q=bpy.context.view_layer.objects.active; q.name=cle; q.data.transform(Euler(rot).to_matrix().to_4x4()); n=sum(len(p.vertices)-2 for p in q.data.polygons)
        if tri and n>tri: d=q.modifiers.new('d','DECIMATE'); d.ratio=tri/n; bpy.ops.object.modifier_apply(modifier='d')
        s.normer(q,h,l,centre,p); s.simples(q,'donjon' if 'arkkane' in f else cle,teinte); q.hide_render=True; q.hide_viewport=True; q.hide_set(True); s.cache[cle]=q; return q
    def normer(s,q,h=None,l=None,centre=True,p=None):
        c=np.empty(len(q.data.vertices)*3); q.data.vertices.foreach_get('co',c); c=c.reshape(-1,3); a,b=c.min(0),c.max(0); k=h/(b[2]-a[2]) if h else l/(b[0]-a[0]) if l else p/(b[1]-a[1]) if p else 1
        q.data.transform(Matrix.Scale(k,4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]) if centre else (0,0,0))); q['taille']=((b-a)*k).tolist()
    def simples(s,q,cle,teinte=None):   # matières d'objets : la couleur, le relief ; jamais métalliques pour Cycles (la lumière reçue serait nulle)
        for i,m in enumerate(q.data.materials):
            if not m: continue
            if m.get('fait'): continue
            m['fait']=1; m['objet']=cle; b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if b:
                for nm in ('Metallic','Emission Strength','Transmission Weight'):
                    if nm in b.inputs:
                        for l in list(b.inputs[nm].links):
                            if nm=='Metallic': m['mrm']=1
                            m.node_tree.links.remove(l)
                        if nm=='Metallic': m['metal']=b.inputs[nm].default_value if not m.get('mrm') else 1.
                        b.inputs[nm].default_value=0
                if teinte: m['teinte']=list(teinte)
                m['base']=list(b.inputs['Base Color'].default_value)[:3]
    def poser(s,cle,x,y,z,ry=0,e=1,rx=0,rz=0,groupe='',**k):
        """Pose un exemplaire ; ry tourne autour de la verticale (degrés, 0 = tel quel), groupe : partie séparée en jeu"""
        q=s.modele(cle,**k) if cle not in s.cache else s.cache[cle]; o=bpy.data.objects.new(cle,q.data.copy()); s.sc.collection.objects.link(o)
        e3=(e,e,e) if not hasattr(e,'__len__') else (e[0],e[2],e[1]); R=lambda a:a*math.pi/180
        o.matrix_world=Matrix.Translation(B((x,y,z)))@Euler((0,0,R(ry))).to_matrix().to_4x4()@Euler((R(rx),0,0)).to_matrix().to_4x4()@Euler((0,R(rz),0)).to_matrix().to_4x4()@Matrix.Diagonal((*e3,1)); o['g']=groupe; s.obj.append(o); return o
    def image(s,cle,f,h=None,l=None,teinte=None,double=False):
        """Image détourée posée droite, visible de face (côté z négatif) ; base au sol"""
        if cle in s.cache: return s.cache[cle]
        i=bpy.data.images.load(f); i.alpha_mode='CHANNEL_PACKED'; w0,h0=i.size; h=h or l*h0/w0; w=h*w0/h0; me=bpy.data.meshes.new(cle); me.from_pydata([(w/2,0,0),(-w/2,0,0),(-w/2,0,h),(w/2,0,h)],[],[(0,1,2,3)]); u=me.uv_layers.new(name='UVMap')
        for k,c in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[k].uv=c
        m=bpy.data.materials.new(cle); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.8; b.inputs['Specular IOR Level'].default_value=.15; t=N.nodes.new('ShaderNodeTexImage'); t.image=i; N.links.new(t.outputs[0],b.inputs['Base Color']); 
        if i.channels==4 or f.endswith(('.png','.webp')): N.links.new(t.outputs[1],b.inputs['Alpha'])
        me.materials.append(m); q=bpy.data.objects.new(cle,me); s.sc.collection.objects.link(q); s.simples(q,cle,teinte); q['taille']=[w,0,h]; q.hide_render=True; q.hide_viewport=True; q.hide_set(True)
        for _ in range(3):   # quelques sommets de plus pour porter la lumière
            bpy.context.view_layer.update()
        bm=__import__('bmesh').new(); bm.from_mesh(me); __import__('bmesh').ops.subdivide_edges(bm,edges=bm.edges,cuts=5,use_grid_fill=True); bm.to_mesh(me); bm.free(); s.cache[cle]=q; return q
    def eclater(s,cle,f,prefixe,mini=60,**k):   # une collection en un seul bloc : on la sépare en objets (pièces détachées regroupées par proximité)
        raise NotImplementedError
    # ---------------------------------------------------------------- lumières
    def lampe(s,fam,x,y,z,w,taille=.12,couleur=(1,1,1),forme='POINT',vers=None,l2=None,ang=None):
        d=bpy.data.lights.new('l',forme); d.energy=w; d.color=couleur
        if forme in('POINT','SPOT'): d.shadow_soft_size=taille
        if forme=='SPOT': d.spot_size=math.radians(ang or 60); d.spot_blend=.6
        if forme=='AREA': d.shape='RECTANGLE'; d.size=taille; d.size_y=l2 or taille
        if forme=='SUN': d.angle=math.radians(ang or 2)
        o=bpy.data.objects.new('l',d); s.sc.collection.objects.link(o); o.location=B((x,y,z)); o['fam']=fam
        if vers: o.rotation_euler=(Vector(B(vers))-Vector(B((x,y,z)))).to_track_quat('-Z','Y').to_euler()
        s.lampes.append(o); return o
    def torche(s,x,y,z,mz=1,w=90,fam=0,t=.86,nom='',mx=0):   # torche au mur du fond : le bras penche vers nous ; mz : sens du mur
        s.lampe(fam,x-mx*.1,y+.42,z-mz*.10,w,.13); s.feux.append(dict(x=x,y=y,z=z,t=t,mz=mz,mx=mx,f=fam,w=w,nom=nom))
    def flamme(s,x,y,z,t=.14,w=4,fam=0,nom=''): 
        if w: s.lampe(fam,x,y+.05*t/.14,z,w,.03)
        s.feux.append(dict(x=x,y=y,z=z,t=t,mz=0,f=fam,w=w,nom=nom))
    def ciel(s,k=1,couleur=(1,1,1)): s.fond.inputs[0].default_value=(*couleur,1); s.fond.inputs[1].default_value=k; s.fondK=k
    # ---------------------------------------------------------------- construction du maillage d'architecture, avec sa carte de lumière
    def batir(s,px=1024,marge=3):
        G={}
        for q in s.S: G.setdefault(q['g'],[]).append(q)
        s.archi={}; s.px={}
        for g,L in G.items():
            P=px[g] if isinstance(px,dict) else px; lo,hi=1.,400.
            def ranger(k):   # rangement en étagères, du plus haut au plus bas
                R=[(max(2,q['w']*q['d']*k),max(2,q['h']*q['d']*k)) for q in L]; tourne=[a<b and False for a,b in R]; O=sorted(range(len(L)),key=lambda i:-R[i][1]); x=y=marge; hh=0; pos={}
                for i in O:
                    w,h=R[i]; w=math.ceil(w); h=math.ceil(h)
                    if w+2*marge>P: return None
                    if x+w+marge>P: x=marge; y+=hh+2*marge; hh=0
                    if y+h+marge>P: return None
                    pos[i]=(x,y,w,h); x+=w+2*marge; hh=max(hh,h)
                return pos
            # les très longs rubans sont coupés en deux dans leur longueur
            chg=True
            while chg:
                chg=False
                for i,q in enumerate(list(L)):
                    if q['w']>9:
                        n=2; f=q['f']; nu=max(1,math.ceil(q['nu']/2)); 
                        if q['nu']%2 and q['nu']>1: continue
                        for j in range(2): L.append(dict(q,f=(lambda u,v,f=f,j=j:f((u+j)/2,v)),w=q['w']/2,nu=nu,uv0=(q['uv0'][0]+j*q['w']/2,q['uv0'][1])))
                        L.remove(q); chg=True; break
            for _ in range(30):
                m=(lo+hi)/2
                if ranger(m): lo=m
                else: hi=m
            pos=ranger(lo); V=[];F=[];U1=[];U2=[];MI=[]; mats=[]
            for i,q in enumerate(L):
                x,y,w,h=pos[i]; m=s.mat(*q['m']); 
                if m not in mats: mats.append(m)
                mi=mats.index(m); nu,nv=q['nu'],q['nv']; b=len(V); T=TX[q['m'][0]]['m']; ux,uy=q['uv0']
                for a in range(nv+1):
                    for c in range(nu+1): V.append(B(q['f'](c/nu,a/nv)))
                for a in range(nv):
                    for c in range(nu):
                        i0=b+a*(nu+1)+c; F.append((i0,i0+1,i0+nu+2,i0+nu+1)); MI.append(mi)
                        for (cc,aa) in ((c,a),(c+1,a),(c+1,a+1),(c,a+1)):
                            uu,vv=(ux+q['w']*cc/nu)/T,(uy+q['h']*aa/nv)/T
                            if q['uvw']: uu,vv=[t/T for t in q['uvw'](q['f'](cc/nu,aa/nv))]
                            U1.append((vv,uu) if q['t'] else (uu,vv)); U2.append(((x+.5+(w-1)*cc/nu)/P,(y+.5+(h-1)*aa/nv)/P))
            me=bpy.data.meshes.new('archi '+g); me.from_pydata(V,[],F); 
            for m in mats: me.materials.append(m)
            me.polygons.foreach_set('material_index',MI); a=me.uv_layers.new(name='UVMap'); a.data.foreach_set('uv',np.array(U1,dtype=np.float32).ravel()); c=me.uv_layers.new(name='Lum'); c.data.foreach_set('uv',np.array(U2,dtype=np.float32).ravel())
            me.polygons.foreach_set('use_smooth',[len(F)>0 and (L is not None) for _ in F]); me.validate(); me.update(); o=bpy.data.objects.new('archi '+g,me); s.sc.collection.objects.link(o); s.archi[g]=o; s.px[g]=P; print(f'  {s.nom} {g or "archi"} : {len(F)} faces, {len(L)} surfaces, {lo:.0f} px/m sur {P}',flush=True)
        return s
    # ---------------------------------------------------------------- Cycles
    def cycles(s,spp=64,rebonds=4):
        c=s.sc; c.render.engine='CYCLES'; y=c.cycles; y.device='CPU'; y.samples=spp; y.max_bounces=rebonds; y.diffuse_bounces=rebonds; y.glossy_bounces=1; y.transmission_bounces=1; y.caustics_reflective=False; y.caustics_refractive=False; y.sample_clamp_indirect=4; y.use_adaptive_sampling=False; c.render.threads_mode='AUTO'; c.view_settings.view_transform='AgX'
    def famille(s,k):
        for o in s.lampes: o.hide_render=(k is not None and o['fam']!=k)
        s.fond.inputs[1].default_value=getattr(s,'fondK',0) if (k is None or k==getattr(s,'fondF',1)) else 0
    def photo(s,f,p,vers,fov=22.5,w=960,h=540,spp=40,expo=0,cache=(),couleurs=((1,.62,.30),(.55,.70,1),(1,.5,.2))):
        s.cycles(spp); c=s.sc
        for o in s.lampes: o.data.color=couleurs[o['fam']]
        s.famille(None); cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(fov); cam.clip_end=6000; o=bpy.data.objects.new('c',cam); c.collection.objects.link(o); o.location=B(p); o.rotation_euler=(Vector(B(vers))-Vector(B(p))).to_track_quat('-Z','Y').to_euler(); c.camera=o
        c.render.resolution_x=w; c.render.resolution_y=h; c.render.resolution_percentage=100; c.cycles.use_denoising=True; c.view_settings.exposure=expo; c.render.image_settings.file_format='JPEG'; c.render.image_settings.quality=88; c.render.filepath=f
        # le mur qui nous cache la scène : dos invisible, comme en jeu
        for a in s.archi.values():
            for m in a.data.materials:
                if m.get('dos'): continue
                m['dos']=1; N=m.node_tree; g=N.nodes.new('ShaderNodeNewGeometry'); lp=N.nodes.new('ShaderNodeLightPath'); mu=N.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; N.links.new(g.outputs['Backfacing'],mu.inputs[0]); N.links.new(lp.outputs['Is Camera Ray'],mu.inputs[1]); tr=N.nodes.new('ShaderNodeBsdfTransparent'); mi=N.nodes.new('ShaderNodeMixShader'); out=next(n for n in N.nodes if n.type=='OUTPUT_MATERIAL'); src=out.inputs[0].links[0].from_socket; N.links.new(mu.outputs[0],mi.inputs[0]); N.links.new(src,mi.inputs[1]); N.links.new(tr.outputs[0],mi.inputs[2]); N.links.new(mi.outputs[0],out.inputs[0])
        t=time.time(); bpy.ops.render.render(write_still=True); print(f'  photo {os.path.basename(f)} {time.time()-t:.0f} s',flush=True)
        for q in s.lampes: q.data.color=(1,1,1)
    def photo_cote(s,f,x,fov=22.5,dist=13.5,y=1.62,vise=1.70,z=0,**k): s.photo(f,(x,y,z-dist),(x,vise,z),fov,**k)
