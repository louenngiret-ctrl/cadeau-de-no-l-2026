"""Le château et la capitale abandonnée, vus de l'extérieur : sert au panorama des remparts (soir) et au dézoom de la fenêtre (nuit).
Repère : x, y vers le haut, z ; le château est au centre, sur sa colline ; la fenêtre de la chambre regarde vers -z."""
from kit import *
import bmesh
PI=math.pi; VILLE_Y=-46; CH_Y=74.0; CH=(0.,-6.)   # sol de la chambre, centre de la tour
def nuance(m,mult,seuil=None):   # couleur qui varie d'un exemplaire à l'autre
    N=m.node_tree; b=next(n for n in N.nodes if n.type=='BSDF_PRINCIPLED'); oi=N.nodes.new('ShaderNodeObjectInfo'); r=N.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='LINEAR'; e=r.color_ramp.elements
    while len(e)<len(mult): e.new(.5)
    for i,c in enumerate(mult): e[i].position=i/(len(mult)-1); e[i].color=(*c,1)
    N.links.new(oi.outputs['Random'],r.inputs[0]); l=b.inputs['Base Color'].links
    if l: mx=N.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; s=l[0].from_socket; hs=N.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.12; N.links.new(s,hs.inputs['Color']); N.links.new(hs.outputs[0],mx.inputs[6]); N.links.new(r.outputs[0],mx.inputs[7]); N.links.new(mx.outputs[2],b.inputs['Base Color'])
    else: N.links.new(r.outputs[0],b.inputs['Base Color'])
def maisons(L):
    V=[]
    for i in range(8):
        q=L.modele(f'maison {i}',L3+f'maison/{i:03d}.glb',centre=True); V.append(q)
        for m in q.data.materials:
            if not m or m.get('nu'): continue
            m['nu']=1; n=m.name.upper(); print('mat',i,m.name)
            if 'ROOF' in n: nuance(m,[(.62,.40,.27),(.46,.40,.37),(.74,.46,.30),(.36,.36,.38)])
            elif 'WINDOW' in n: next(b for b in m.node_tree.nodes if b.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.01,.01,.012,1)
            else: nuance(m,[(.62,.55,.46),(.50,.47,.42),(.70,.60,.46),(.42,.40,.38)])
        # une version en ruine : la toiture crevée
        r=alea(i+40); me=q.data.copy(); bm=bmesh.new(); bm.from_mesh(me); zs=[v.co.z for v in bm.verts]; h=max(zs); bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>h*.35],cuts=3,use_grid_fill=True); C=[Vector((r.uniform(-.4,.4)*q['taille'][0],r.uniform(-.4,.4)*q['taille'][1],h*r.uniform(.7,1))) for _ in range(3)]
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if any((f.calc_center_median()-c).length<h*.30+.12*h*math.sin(17*f.calc_center_median().x) for c in C) and f.calc_center_median().z>h*.45],context='FACES'); bm.to_mesh(me); bm.free(); V.append(me)
    return [v if hasattr(v,'polygons') else v.data for v in V]
def arbres(L):
    A=[]; r=alea(9)
    for k in range(5):
        bm=bmesh.new(); 
        for j in range(9): M=Matrix.Translation((r.uniform(-1.7,1.7),r.uniform(-1.7,1.7),2.4+r.uniform(0,3.4)))@Matrix.Scale(r.uniform(.7,1.5),4); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1,matrix=M)
        for v in bm.verts: n=v.co.normalized(); s=math.sin(v.co.x*7.1+k)*math.sin(v.co.y*6.3+2*k)*math.sin(v.co.z*8.7); v.co+=Vector((r.uniform(-.16,.16),r.uniform(-.16,.16),r.uniform(-.16,.16)))+n*.28*s
        bmesh.ops.create_cone(bm,cap_ends=False,segments=6,radius1=.22,radius2=.12,depth=3,matrix=Matrix.Translation((0,0,1.5))); me=bpy.data.meshes.new(f'arbre {k}'); bm.to_mesh(me); bm.free()
        m=bpy.data.materials.new('feuillage'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1; nuance(m,[(.34,.10,.025),(.46,.22,.03),(.22,.17,.05),(.52,.30,.05),(.28,.07,.03)]); me.materials.append(m); A.append(me)
    return A
def inst(L,me,x,y,z,ry,e,col=None):
    o=bpy.data.objects.new('i',me); o.location=(x,-z,y); o.rotation_euler=(0,0,ry); o.scale=(e,e,e) if not hasattr(e,'__len__') else (e[0],e[2],e[1]); L.sc.collection.objects.link(o); return o
def fenetres(L,x,y,z,r,n,h=2.2,l=.8,a0=0,lueur=False):
    for i in range(n):
        a=a0+2*PI*i/n; cx,cz=x+math.sin(a)*r,z+math.cos(a)*r; ux,uz=math.cos(a),-math.sin(a); L.surf(lambda u,v,cx=cx,cz=cz,ux=ux,uz=uz:(cx+ux*(u-.5)*l*(1 if v<.6 else max(0.02,1-((v-.6)/.4)**2)**.5),y+h*v,cz+uz*(u-.5)*l),l,h,'ardoises de toit',nv=6,teinte=(.02,.022,.03))
def tourelle(L,x,z,r,y0,h,toit=1.9,mat='blocs du château',crene=True,t=(.80,.83,.90),seg=20,fen=3):
    L.tour([(r*1.12,y0),(r,y0+min(6,h*.15)),(r*.97,y0+h-3),(r*1.16,y0+h-1.7),(r*1.16,y0+h)],x,z,mat,seg,teinte=t); a=L.r.uniform(0,6)
    for k in range(fen): fenetres(L,x,y0+h*(.35+.2*k),z,r*1.0+.03,3,h=min(2.4,h*.08),l=.75,a0=a+k*.7)
    if toit: L.tour([(r*1.30,y0+h-.25),(r*1.22,y0+h+.3),(r*.62,y0+h+r*toit*.95),(.04,y0+h+r*toit*2.1)],x,z,'ardoises de toit',seg,teinte=(.52,.56,.66)); fenetres(L,x,y0+h-1.45,z,r*1.17+.02,8,h=1.0,l=.5)
    else:
        L.tour([(r*1.16,y0+h),(0.01,y0+h-.02)],x,z,'dalles de pierre',seg)
        for i in range(12): a=2*PI*i/12; L.boite(x+math.sin(a)*r*1.08-.5,x+math.sin(a)*r*1.08+.5,y0+h,y0+h+1.5,z+math.cos(a)*r*1.08-.5,z+math.cos(a)*r*1.08+.5,mat,'aAcCB',teinte=t)
def corps(L,x0,x1,z0,z1,y0,h,toit,axe='x',mat='blocs du château',t=(.82,.85,.92),fen=True):   # un corps de logis à pignons
    L.boite(x0,x1,y0,y0+h,z0,z1,mat,'aAcC',teinte=t); e=.7; Y=y0+h; T='ardoises de toit'; tt=(.50,.54,.64); xm,zm=(x0+x1)/2,(z0+z1)/2
    if axe=='x':
        L.plan((x1+e,Y-.6,z0-e),(x0-x1-2*e,0,0),(0,toit+.6,zm-z0+e),T,teinte=tt); L.plan((x0-e,Y-.6,z1+e),(x1-x0+2*e,0,0),(0,toit+.6,zm-z1-e),T,teinte=tt)
        for x,s in ((x0,-1),(x1,1)): L.surf(lambda u,v,x=x,s=s:(x,Y+toit*v,zm+(u-.5)*(z1-z0)*(1-v)*s*-1),z1-z0,toit,mat,nv=2,teinte=t)
        if fen:
            n=int((x1-x0)/4.2)
            for yy in [y0+h-4.2-5.2*k for k in range(max(1,int(h/5.5)))]:
                for i in range(n):
                    for zz,s in ((z0-.03,-1),(z1+.03,1)): c=x0+(x1-x0)*(i+.5)/n; L.surf(lambda u,v,c=c,zz=zz,s=s,yy=yy:(c+(u-.5)*1.1*(1 if v<.6 else max(.02,1-((v-.6)/.4)**2)**.5)*s,yy+2.7*v,zz),1.1,2.7,T,nv=6,teinte=(.02,.022,.03))
        for i in range(max(1,int((x1-x0)/9))): c=x0+(x1-x0)*(i+.5)/max(1,int((x1-x0)/9)); L.boite(c-.6,c+.6,Y+toit*.4,Y+toit+2.0,zm-(z1-z0)*.22-.5,zm-(z1-z0)*.22+.5,mat,'aAcCB',teinte=t)
    else:
        L.plan((x0-e,Y-.6,z0-e),(0,0,z1-z0+2*e),(xm-x0+e,toit+.6,0),T,teinte=tt); L.plan((x1+e,Y-.6,z1+e),(0,0,z0-z1-2*e),(xm-x1-e,toit+.6,0),T,teinte=tt)
        for z,s in ((z0,1),(z1,-1)): L.surf(lambda u,v,z=z,s=s:(xm+(u-.5)*(x1-x0)*(1-v)*s*-1,Y+toit*v,z),x1-x0,toit,mat,nv=2,teinte=t)
        if fen:
            n=max(1,int((z1-z0)/4.2))
            for yy in [y0+h-4.2-5.2*k for k in range(max(1,int(h/5.5)))]:
                for i in range(n):
                    for xx,s in ((x0-.03,1),(x1+.03,-1)): c=z0+(z1-z0)*(i+.5)/n; L.surf(lambda u,v,c=c,xx=xx,s=s,yy=yy:(xx,yy+2.7*v,c+(u-.5)*1.1*(1 if v<.6 else max(.02,1-((v-.6)/.4)**2)**.5)*s),1.1,2.7,T,nv=6,teinte=(.02,.022,.03))
def courtine(L,x0,z0,x1,z1,y0,h,ep=2.6,mat='mur de défense',t=(.95,.90,.82)):
    l=math.hypot(x1-x0,z1-z0); ux,uz=(x1-x0)/l,(z1-z0)/l; nx,nz=uz,-ux
    for s in (1,-1): L.plan((x1+nx*ep/2*s if s>0 else x0+nx*ep/2*s,y0,z1+nz*ep/2*s if s>0 else z0+nz*ep/2*s),((x0-x1)*s,0,(z0-z1)*s),(0,h,0),mat,teinte=t)
    L.plan((x0+nx*ep/2,y0+h,z0+nz*ep/2),(x1-x0,0,z1-z0),(-nx*ep,0,-nz*ep),'dalles de pierre'); n=int(l/2.3)
    for i in range(n):
        a=(i+.5)/n; cx,cz=x0+(x1-x0)*a+nx*ep*.42,z0+(z1-z0)*a+nz*ep*.42; w=.62; q=lambda du,dn:(cx+ux*du+nx*dn,cz+uz*du+nz*dn); P=[q(-w,-.3),q(w,-.3),q(w,.3),q(-w,.3)]
        for j in range(4): a_,b_=P[j],P[(j+1)%4]; L.plan((b_[0],y0+h,b_[1]),(a_[0]-b_[0],0,a_[1]-b_[1]),(0,1.35,0),mat,teinte=t)
        L.plan((P[3][0],y0+h+1.35,P[3][1]),(P[2][0]-P[3][0],0,P[2][1]-P[3][1]),(P[0][0]-P[3][0],0,P[0][1]-P[3][1]),mat,teinte=t)
def octo(L,x,z,ap,y0,y1,mat,**k):
    R=ap/math.cos(PI/8)
    for i in range(8): a0,a1=PI/8+i*PI/4,PI/8+(i+1)*PI/4; p=(x+math.sin(a0)*R,y0,z+math.cos(a0)*R); L.plan(p,(math.sin(a1)*R-math.sin(a0)*R,0,math.cos(a1)*R-math.cos(a0)*R),(0,y1-y0,0),mat,**k)
def chateau(L,lueur=True):
    X,Z=CH; t=(.82,.85,.92); B_='blocs du château'
    # la plus haute tour : fût rond, puis la chambre à huit pans en encorbellement, toit très pointu
    L.tour([(8.2,-4),(7.0,6),(5.4,18),(5.0,CH_Y-9),(5.0,CH_Y-7),(6.6,CH_Y-1.2)],X,Z,B_,28,teinte=t)
    for k,(y,a) in enumerate(((26,.4),(36,1.9),(46,3.3),(56,4.9),(63,.2))): fenetres(L,X,y,Z,5.12,1,h=2.6,l=.9,a0=a+PI)
    octo(L,X,Z,6.05,CH_Y-1.2,CH_Y+5.3,B_,teinte=t); octo(L,X,Z,6.35,CH_Y-1.4,CH_Y-.7,B_,teinte=t); octo(L,X,Z,6.45,CH_Y+4.7,CH_Y+5.3,B_,teinte=t)
    L.tour([(7.6,CH_Y+5.0),(7.1,CH_Y+5.7),(3.6,CH_Y+13),(1.5,CH_Y+20.5),(.05,CH_Y+27)],X,Z,'ardoises de toit',8,a0=PI/8,a1=2*PI+PI/8,teinte=(.50,.54,.66))
    for s in (-1,1): tourelle(L,X+s*6.6,Z+3.2,1.35,CH_Y-7,14.5,2.2,seg=12,fen=1)
    # le donjon et les logis
    corps(L,-16,-3,-2,22,0,31,15,'z'); corps(L,4,30,4,20,0,27,14,'x'); corps(L,-34,-14,6,21,0,22,13,'x'); corps(L,-6,6,20,46,0,24,17,'z'); corps(L,14,26,18,40,0,19,12,'z'); corps(L,-28,-18,20,38,0,17,11,'z')
    for a in ((-16,-2,3.0,0,42),(16,4,2.8,0,38),(30,12,3.4,0,36),(-34,13,3.2,0,33),(-6,46,2.4,0,34),(6,46,2.4,0,34),(26,40,3.0,0,28),(-28,38,3.0,0,26),(-3,22,2.0,20,30),(4,20,1.8,20,26)): tourelle(L,*a,fen=2)
    # l'enceinte et ses tours
    P=[(-52,-26),(-24,-40),(0,-44),(26,-40),(50,-24),(58,8),(50,44),(24,62),(-10,66),(-40,52),(-58,18)]
    for i,(a,b) in enumerate(P):
        c,d=P[(i+1)%len(P)]; courtine(L,c,d,a,b,-12,24); tourelle(L,a,b,4.4 if i%2 else 5.4,-16,34 if i%2 else 38,0 if i%3==1 else 1.7,mat='mur de défense',fen=2,t=(.95,.9,.82))
    L.tour([(50,-12),(0.1,-.1)],0,10,'pavés',24)
    if lueur:   # la fenêtre de la chambre, seule lumière du château
        m=bpy.data.materials.new('lueur'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(1,.60,.26,1); b.inputs['Emission Strength'].default_value=9
        bm=bmesh.new(); v=[]; w=1.35; h=3.0
        for i in range(9): a=PI*i/8; v.append(bm.verts.new(B((X-math.cos(a)*w,CH_Y+.55+h-w+math.sin(a)*w,Z-6.09))))
        v+=[bm.verts.new(B((X+w,CH_Y+.55,Z-6.09))),bm.verts.new(B((X-w,CH_Y+.55,Z-6.09)))]; bm.faces.new(v); me=bpy.data.meshes.new('lueur'); bm.to_mesh(me); bm.free(); me.materials.append(m); o=bpy.data.objects.new('lueur',me); L.sc.collection.objects.link(o)
        for dx in (-.45,.45): L.boite(X+dx-.05,X+dx+.05,CH_Y+.55,CH_Y+3.5,Z-6.16,Z-6.1,'métal rouillé','caA',teinte=(.2,.2,.2))
        for dy in (1.4,2.2): L.boite(X-1.35,X+1.35,CH_Y+dy-.04,CH_Y+dy+.04,Z-6.16,Z-6.1,'métal rouillé','cbB',teinte=(.2,.2,.2))
        L.sc['lueur']=1
def riviere(x): return 330+90*math.sin(x/420)+40*math.sin(x/170+1)
def capitale(L,n=6500,graine=5,rayon=1080):
    from mathutils import noise as BR
    r=alea(graine); V=maisons(L); A=arbres(L); HV={}; y=VILLE_Y
    # terrain : la colline, la plaine, les monts
    N=300; T=9000; bm=bmesh.new(); G=[]
    def haut(x,z):
        d=math.hypot(x,z-10); h=y+ (46-13)*max(0,min(1,(150-d)/85))**1.0
        if d>1250:
            u=(d-1250)/1000; f=BR.fractal(Vector((x/900,z/900,3.1)),1.,2.1,7); g=1-abs(BR.noise(Vector((x/1300+7,z/1300,1.7)))); k2=min(1.,max(0.,(u-.9)/1.2)); h+=u*16+k2*(170*g*g*g+80*f+20)*(.45 if x<-abs(z)*.6 else 1)
        h+=2.2*BR.noise(Vector((x/60,z/60,.3)))
        if abs(z-riviere(x))<46 and d>160: h-=7
        return h
    for i in range(N+1):
        for j in range(N+1): u=(i/N*2-1); v=(j/N*2-1); x=math.copysign(abs(u)**1.9,u)*T/2*1.6; z=math.copysign(abs(v)**1.9,v)*T/2*1.6; G.append(bm.verts.new(B((x,haut(x,z),z))))
    for i in range(N):
        for j in range(N): a=i*(N+1)+j; bm.faces.new((G[a],G[a+1],G[a+N+2],G[a+N+1])).smooth=True
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('terre'); bm.to_mesh(me); bm.free(); m=bpy.data.materials.new('terre'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=1; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.012; no.inputs['Detail'].default_value=9; g=nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'],no.inputs['Vector']); cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.035,.040,.018,1); cr.color_ramp.elements[1].color=(.13,.085,.038,1); cr.color_ramp.elements[0].position=.38; cr.color_ramp.elements[1].position=.62; no.inputs['Scale'].default_value=.03; no.inputs['Roughness'].default_value=.7; nt.links.new(no.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); me.materials.append(m); o=bpy.data.objects.new('terre',me); L.sc.collection.objects.link(o)
    # le fleuve
    me=bpy.data.meshes.new('eau'); me.from_pydata([B(p) for p in ((-7000,y-4.4,-7000),(7000,y-4.4,-7000),(7000,y-4.4,7000),(-7000,y-4.4,7000))],[],[(0,3,2,1)]); m=bpy.data.materials.new('eau'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.012,.020,.026,1); b.inputs['Roughness'].default_value=.12; b.inputs['Specular IOR Level'].default_value=.6; me.materials.append(m); L.sc.collection.objects.link(bpy.data.objects.new('eau',me))
    # les maisons suivent des rues en anneaux et en rayons ; les places restent vides
    k=0; pris=0; rues=[]
    places=((210,-260,44),(-330,-180,50),(120,640,48),(-560,520,40),(-90,-520,40),(640,300,46),(-700,-420,38))
    anneau=168
    while anneau<rayon and k<n:
        nb=max(12,int(2*PI*anneau/10.6)); dedans=1-.55*max(0,(anneau-700)/(rayon-700))
        for i in range(nb):
            a=2*PI*i/nb+.0007*anneau; x,z=math.sin(a)*anneau+r.uniform(-1.8,1.8),math.cos(a)*anneau+10+r.uniform(-1.8,1.8); av=((a+.25*math.sin(anneau/300))/(2*PI)*(9 if anneau<420 else 18 if anneau<800 else 27))%1
            if av<(5.5 if anneau<420 else 4.5)/(2*PI*anneau/(9 if anneau<420 else 18 if anneau<800 else 27)) or abs(z-riviere(x))<58: continue
            if any(math.hypot(x-px,z-pz)<pr for px,pz,pr in places): continue
            y0=haut(x,z)-.5
            if r.random()>dedans*.93:   # la nature a repris la parcelle
                inst(L,r.choice(A),x,y0,z,r.uniform(0,6),r.uniform(1.4,2.6)); continue
            s=1.55+r.random()*.55; me=r.choice(V[0::2]) if r.random()<.60 else r.choice(V[1::2]); inst(L,me,x,y0,z,a+(PI if r.random()<.5 else 0)+r.uniform(-.06,.06)+(PI/2 if r.random()<.2 else 0),(s,s*r.uniform(1.0,1.6),s)); k+=1
            if r.random()<.30: inst(L,r.choice(A),x+r.uniform(-7,7),y0,z+r.uniform(-7,7),r.uniform(0,6),r.uniform(.8,1.9))
        anneau+=r.choice((17.5,19,24))
    for q in range(15000):   # la forêt a repris la plaine et les bords de l'eau
        d=1170+3000*r.random()**1.7 if q%6 else r.uniform(92,158); a=r.uniform(0,2*PI); x,z=math.sin(a)*d,math.cos(a)*d+10
        if abs(z-riviere(x))<48: continue
        e=r.uniform(1.7,3.2) if d>400 else r.uniform(1,1.9); inst(L,r.choice(A),x,haut(x,z)-.5,z,r.uniform(0,6),e)
    # églises, tours de guet, ponts, remparts de la ville
    t=L.modele('maison a tour',L3+'maison a tour.glb',h=34,centre=True)
    for m in t.data.materials:
        if m: nuance(m,[(.6,.55,.5),(.5,.48,.46)])
    for x,z,a,e in ((250,-300,.6,1.2),(-380,-230,2.1,1.0),(170,690,3.9,1.15),(-600,560,1.2,1),(-120,-560,5,1.1),(760,-200,2.8,1),(-900,-80,.3,.95),(560,740,4.4,1),(-260,880,1.9,1),(480,-760,3.1,1.0),(880,420,.2,.9)): inst(L,t.data,x,haut(x,z)-.5,z,a,e)
    for x in (-520,-60,430):
        z=riviere(x)
        for i in range(7): zz=z-54+18*i; L.boite(x-4.5,x+4.5,y-6,y+1.0,zz-2.4,zz+2.4,'mur de défense','aAcC')
        for s in (1,-1): L.surf(lambda u,v,x=x,z=z,s=s:(x+4.5*s,(y+2.6)*v+(1-v)*(y+1.4 if abs(((u*6)%1)-.5)>.42 else y+1.4-5*(.25-(((u*6)%1)-.5)**2)**.5*0+3.2*0),z+(u-.5)*122*(-s)),122,2,'mur de défense',nu=24)
        L.plan((x-4.5,y+2.6,z+61),(9,0,0),(0,0,-122),'pavés'); 
        for s in (1,-1): L.boite(x+s*4.5-.3,x+s*4.5+.3,y+2.6,y+3.7,z-61,z+61,'mur de défense','aAcCB')
    R=1135; n2=34
    for i in range(n2):
        a,b=2*PI*i/n2,2*PI*(i+1)/n2; x0,z0,x1,z1=math.sin(a)*R,math.cos(a)*R+10,math.sin(b)*R,math.cos(b)*R+10
        if min(abs(z0-riviere(x0)),abs(z1-riviere(x1)))<70: continue
        if i%9!=4: courtine(L,x1,z1,x0,z0,y-3,13,ep=3)
        tourelle(L,x0,z0,5.5,haut(x0,z0)-3,23,1.5 if i%2 else 0,mat='mur de défense',fen=0,seg=10)
    print('maisons',k); return haut
def ciel_soir(L):
    N=L.sc.world.node_tree; bg=L.fond; tc=N.nodes.new('ShaderNodeTexCoord'); s=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(tc.outputs['Generated'],s.inputs[0]); cr=N.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.0; e[0].color=(.95,.42,.13,1); e[1].position=.5; e[1].color=(.10,.13,.24,1); q=e.new(.045); q.color=(.80,.36,.15,1); q=e.new(.16); q.color=(.42,.27,.24,1); N.links.new(s.outputs[2],cr.inputs[0]); no=N.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3.2; no.inputs['Detail'].default_value=8; mp=N.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,7); N.links.new(tc.outputs['Generated'],mp.inputs[0]); N.links.new(mp.outputs[0],no.inputs['Vector']); c2=N.nodes.new('ShaderNodeValToRGB'); c2.color_ramp.elements[0].position=.46; c2.color_ramp.elements[0].color=(1,1,1,1); c2.color_ramp.elements[1].position=.72; c2.color_ramp.elements[1].color=(2.1,1.5,1.25,1); N.links.new(no.outputs[0],c2.inputs[0]); mx=N.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; N.links.new(cr.outputs[0],mx.inputs[6]); N.links.new(c2.outputs[0],mx.inputs[7]); N.links.new(mx.outputs[2],bg.inputs[0]); L.fondK=1.0
def brume(L,k=.00042,couleur=(.62,.40,.30),force=1.0,depart=120):
    """La brume du lointain : chaque matière se fond dans l'air avec la distance (pour la caméra seulement)"""
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('brume') or m.name=='lueur': continue
        m['brume']=1; N=m.node_tree; out=next((n for n in N.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if not out or not out.inputs[0].links: continue
        src=out.inputs[0].links[0].from_socket; lp=N.nodes.new('ShaderNodeLightPath'); a=N.nodes.new('ShaderNodeMath'); a.operation='SUBTRACT'; a.inputs[1].default_value=depart; a.use_clamp=False; mx=N.nodes.new('ShaderNodeMath'); mx.operation='MAXIMUM'; mx.inputs[1].default_value=0; b=N.nodes.new('ShaderNodeMath'); b.operation='MULTIPLY'; b.inputs[1].default_value=-k; e=N.nodes.new('ShaderNodeMath'); e.operation='EXPONENT'; o=N.nodes.new('ShaderNodeMath'); o.operation='SUBTRACT'; o.inputs[0].default_value=1; c=N.nodes.new('ShaderNodeMath'); c.operation='MULTIPLY'
        N.links.new(lp.outputs['Ray Length'],a.inputs[0]); N.links.new(a.outputs[0],mx.inputs[0]); N.links.new(mx.outputs[0],b.inputs[0]); N.links.new(b.outputs[0],e.inputs[0]); N.links.new(e.outputs[0],o.inputs[1]); N.links.new(o.outputs[0],c.inputs[0]); N.links.new(lp.outputs['Is Camera Ray'],c.inputs[1])
        em=N.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(*couleur,1); em.inputs[1].default_value=force; mi=N.nodes.new('ShaderNodeMixShader'); N.links.new(c.outputs[0],mi.inputs[0]); N.links.new(src,mi.inputs[1]); N.links.new(em.outputs[0],mi.inputs[2]); N.links.new(mi.outputs[0],out.inputs[0])
def ciel_nuit(L):
    N=L.sc.world.node_tree; bg=L.fond; tc=N.nodes.new('ShaderNodeTexCoord'); s=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(tc.outputs['Generated'],s.inputs[0]); cr=N.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.055,.075,.13,1); e[1].position=.5; e[1].color=(.006,.010,.026,1); q=e.new(.12); q.color=(.026,.040,.085,1); N.links.new(s.outputs[2],cr.inputs[0])
    vo=N.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=190; N.links.new(tc.outputs['Generated'],vo.inputs['Vector']); lt=N.nodes.new('ShaderNodeMath'); lt.operation='LESS_THAN'; lt.inputs[1].default_value=.055; N.links.new(vo.outputs['Distance'],lt.inputs[0]); wn=N.nodes.new('ShaderNodeSeparateColor'); N.links.new(vo.outputs['Color'],wn.inputs[0]); pw=N.nodes.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=6; N.links.new(wn.outputs[0],pw.inputs[0]); mu=N.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; N.links.new(lt.outputs[0],mu.inputs[0]); N.links.new(pw.outputs[0],mu.inputs[1]); lp=N.nodes.new('ShaderNodeLightPath'); m2=N.nodes.new('ShaderNodeMath'); m2.operation='MULTIPLY'; N.links.new(mu.outputs[0],m2.inputs[0]); N.links.new(lp.outputs['Is Camera Ray'],m2.inputs[1]); ad=N.nodes.new('ShaderNodeMix'); ad.data_type='RGBA'; ad.blend_type='ADD'; ad.inputs[0].default_value=1; cc=N.nodes.new('ShaderNodeCombineColor'); [N.links.new(m2.outputs[0],cc.inputs[i]) for i in range(3)]; N.links.new(cr.outputs[0],ad.inputs[6]); N.links.new(cc.outputs[0],ad.inputs[7]); N.links.new(ad.outputs[2],bg.inputs[0]); L.fondK=1.0
