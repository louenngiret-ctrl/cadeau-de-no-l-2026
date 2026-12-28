from capitale import *
YF=74.; ZW=-12.06; FEN=(1.35,.62,2.6,3.95)
def cone(x,z,y,r,h,n=14,m=None,fl=1.22,or_=True,a0=0.):   # toit pointu au bas évasé, une pointe dorée
    m=M['ardoise'] if m is None else m; Z.cyl(x,z,y-.5,y+h*.10,r*fl,r*.93,n,m,a0); Z.cyl(x,z,y+h*.10,y+h,r*.93,0,n,m,a0)
    if or_: Z.cyl(x,z,y+h-.6,y+h+1.4+r*.25,.16+.02*r,.04,5,M['or_']); Z.cyl(x,z,y+h+.2,y+h+.9,.34,.30,6,M['or_'],0,True)
def tour(x,z,r,y0,y1,toit=0,n=16,m=None,couronne=True,a0=0.,lum=1):
    m=M['chateau'] if m is None else m; Z.gr=float(R.random()); Z.y0=y0; Z.cyl(x,z,y0,y1-3.0,r,r*.985,n,m,a0); Z.cyl(x,z,y1-3.0,y1-1.7,r*.985,r*1.15,n,M['taille'],a0); Z.cyl(x,z,y1-1.7,y1,r*1.15,r*1.15,n,m,a0,True)
    if couronne and not toit or r>3.4 and couronne: Z.creneaux(x,z,y1,r*1.15,max(7,int(2*PI*r/1.9)),1.35,.55,m)
    if toit: rr=r*1.02 if couronne and r>3.4 else r*1.17; Z.cyl(x,z,y1,y1+1.6,rr*.92,rr*.92,n,m,a0); cone(x,z,y1+1.6,rr*.98,toit,n,a0=a0)
def nef(c,ux,uz,l,p,y0,h,pen,mur,toit,cb=0,vit=None):   # un vaisseau : murs, contreforts, grand toit ; façade en c, longueur vers uz
    P=lambda x,y,z:(c[0]+ux[0]*x+uz[0]*z,y,c[1]+ux[1]*x+uz[1]*z); L=l/2; Z.gr=float(R.random()); Z.y0=y0; Z.boite(c,ux,uz,-L,L,y0-8,h,0,p,mur,False); f=h+L*pen; Z.tri(P(-L,h,0),P(L,h,0),P(0,f,0),(0,h-y0),(l,h-y0),(L,f-y0),mur); Z.tri(P(L,h,p),P(-L,h,p),P(0,f,p),(0,h-y0),(l,h-y0),(L,f-y0),mur); d=.6; e=d*pen
    Z.pente(P(L+d,h-e,-d),P(L+d,h-e,p+d),P(0,f+.15,p+d),P(0,f+.15,-d),toit); Z.pente(P(-L-d,h-e,p+d),P(-L-d,h-e,-d),P(0,f+.15,-d),P(0,f+.15,p+d),toit)
    n=int(p//5) if cb else 0
    for i in range(n+1):
        z=p*i/max(1,n)
        for s in (-1,1): x0,x1=sorted((s*L,s*(L+1.5))); Z.boite(c,ux,uz,x0,x1,y0-8,h-1.5,z-.55,z+.55,M['taille']); q=P(s*(L+1.),0,z); Z.cyl(q[0],q[2],h-1.5,h+2.2,.55,0,4,M['taille'],PI/4)
        if vit is not None and i<n:
            for s in (-1,1):
                za,zb=z+1.35,z+p/n-1.35; yb,yh=y0+(h-y0)*.30,y0+(h-y0)*.74; x=s*(L+.04); w=zb-za; a=P(x,yb,za); b=P(x,yb,zb); cc=P(x,yh,zb); dd=P(x,yh,za); k=P(x,yh+w*.85,(za+zb)/2); Z.quad(a,b,cc,dd,vit,((0,0),(w,0),(w,yh-yb),(0,yh-yb))); Z.tri(dd,cc,k,(0,yh-yb),(w,yh-yb),(w/2,yh-yb+w*.85),vit)
    return f
def fleche(x,z,y,r,h,n=8): Z.cyl(x,z,y,y+h,r,0,n,M['ardoise'],PI/8); Z.cyl(x,z,y+h-1,y+h+3.4,.16,.05,5,M['or_']); [Z.cyl(x+math.sin(a)*r*1.0,z+math.cos(a)*r*1.0,y-.5,y+h*.26,r*.20,0,4,M['taille']) for a in [PI/4+i*PI/2 for i in range(4)]]
def croissant(x,y,z,r,m,ep=.35,n=20):   # le croissant de lune de la capitale, tourné vers nous
    O=[]; I=[]
    for i in range(n+1): a=PI*.18+(2*PI-PI*.36)*i/n; O.append((x+math.cos(a)*r,y+math.sin(a)*r)); t=PI*.30+(2*PI-PI*.60)*i/n; I.append((x+r*.36+math.cos(t)*r*.74,y+math.sin(t)*r*.74))
    for i in range(n):
        for zz in (z-ep,z+ep): Z.quad((*O[i],zz),(*O[i+1],zz),(*I[i+1],zz),(*I[i],zz),m,((0,0),(1,0),(1,1),(0,1)))
        Z.quad((*O[i],z-ep),(*O[i+1],z-ep),(*O[i+1],z+ep),(*O[i],z+ep),m,((0,0),(1,0),(1,1),(0,1)))
# ================================================================== le château
def chateau():
    X0,Z0=0.,ZW+5.62; n=8; a0=PI/8; C=1/math.cos(PI/8); Z.gr=.31; Z.y0=0
    # la tour de la reine : un fût élancé, un encorbellement sculpté, la chambre, la grande flèche
    Z.cyl(X0,Z0,-6,69.2,4.25*C,4.1*C,8,M['chateau'],a0); 
    for y in (12.,30.,48.,63.): Z.cyl(X0,Z0,y,y+.55,4.42*C,4.42*C,8,M['taille'],a0,True)
    Z.cyl(X0,Z0,69.2,70.2,4.1*C,4.7*C,8,M['taille'],a0); Z.cyl(X0,Z0,70.2,72.6,4.7*C,5.75*C,8,M['chateau'],a0); Z.cyl(X0,Z0,72.6,73.3,5.86*C,5.86*C,8,M['taille'],a0,True)
    for i in range(24):   # corbeaux
        a=2*PI*i/24+.13; Z.boite((X0+math.sin(a)*5.2,Z0+math.cos(a)*5.2),(math.cos(a),-math.sin(a)),(math.sin(a),math.cos(a)),-.22,.22,71.2,72.7,-.2,.85,M['taille'])
    y0,y1=73.3,80.3; A=[a0+2*PI*i/8 for i in range(9)]; r=5.62*C; pt=lambda a,y:(X0+math.sin(a)*r,y,Z0+math.cos(a)*r)
    for i in range(8):
        a,b=A[i],A[i+1]
        if abs((a+b)/2-PI)<.01:   # la face de la fenêtre, percée
            l,q0,qs,q1=FEN; cy=(qs+q1)/2+.28; q=lambda a,b,c,t:(1-t)**2*a+2*t*(1-t)*b+t*t*c; O=[(-l,q0),(-l*.5,q0),(0,q0),(l*.5,q0),(l,q0),(l,(q0+qs)/2),(l,qs)]+[(q(l,l*.94,0,t/10),q(qs,cy,q1,t/10)) for t in range(1,11)]+[(q(0,-l*.94,-l,t/10),q(q1,cy,qs,t/10)) for t in range(1,11)]+[(-l,(q0+qs)/2)]; L=4.656/2; E=[]
            for x,y in O:   # projection radiale sur le cadre de la face
                dx,dy=x,y+YF-(YF+2.2); k=min(L/abs(dx) if abs(dx)>1e-6 else 1e9,((y1-YF-2.2)/dy if dy>0 else (YF+2.2-y0)/-dy) if abs(dy)>1e-6 else 1e9); E.append((dx*k,YF+2.2+dy*k))
            W=lambda p,z:(p[0],p[1],z); n2=len(O); O=[(x,y+YF) for x,y in O]
            for j in range(n2): p,p2,e,e2=O[j],O[(j+1)%n2],E[j],E[(j+1)%n2]; uv=lambda p:(p[0]+20,p[1]); Z.tri(W(p,ZW),W(p2,ZW),W(e2,ZW),uv(p),uv(p2),uv(e2),M['chateau']); Z.tri(W(p,ZW),W(e2,ZW),W(e,ZW),uv(p),uv(e2),uv(e),M['chateau'])
            for cx in ((-L,y0),(L,y0),(-L,y1),(L,y1)): pass
            ex=1.17; F=[(x*ex,YF+2.2+(y-YF-2.2)*(1.09 if y>YF+2 else 1.12)) for x,y in O]
            for j in range(n2):   # l'encadrement en pierre de taille, le tableau, la pièce derrière
                p,p2,f,f2=O[j],O[(j+1)%n2],F[j],F[(j+1)%n2]; Z.quad(W(p,ZW-.22),W(p2,ZW-.22),W(f2,ZW-.22),W(f,ZW-.22),M['taille'],((0,0),(.4,0),(.4,.3),(0,.3))); Z.quad(W(f,ZW-.22),W(f2,ZW-.22),W(f2,ZW),W(f,ZW),M['taille'],((0,0),(.4,0),(.4,.2),(0,.2))); Z.quad(W(p,ZW-.22),W(p2,ZW-.22),W(p2,ZW+.42),W(p,ZW+.42),M['taille'],((0,0),(.4,0),(.4,.6),(0,.6)))
                c=(0,YF+2.2); uv=lambda p:(p[0],p[1]-YF); Z.tri(W(p,ZW+.01),W(p2,ZW+.01),W(c,ZW+.01),uv(p),uv(p2),uv(c),25)
            Z.boite((0,ZW),(1,0),(0,1),-1.85,1.85,YF+.28,YF+.50,-.62,.0,M['taille'])
            for s in (-1,1):   # deux lanternes, des volets ouverts
                Z.boite((s*1.98,ZW),(1,0),(0,1),-.07,.07,YF+2.62,YF+2.86,-.42,-.28,M['lampe']); Z.boite((s*1.98,ZW),(1,0),(0,1),-.11,.11,YF+2.86,YF+2.94,-.46,-.24,M['bois'],True,True); Z.boite((s*1.98,ZW),(1,0),(0,1),-.11,.11,YF+2.55,YF+2.62,-.46,-.24,M['bois'],True,True); Z.boite((s*1.98,ZW),(1,0),(0,1),-.03,.03,YF+2.94,YF+3.0,-.38,0,M['bois'],True,True); lampe(s*1.98,YF+2.74,ZW-.35,.20,.40)
        else:
            Z.quad(pt(a,y0),pt(b,y0),pt(b,y1),pt(a,y1),M['chateau'],((i*4.66,y0),(i*4.66+4.66,y0),(i*4.66+4.66,y1),(i*4.66,y1))); m=(a+b)/2; o=(math.sin(m),math.cos(m)); t=(math.cos(m),-math.sin(m)); c=(X0+o[0]*5.66,Z0+o[1]*5.66); P=lambda x,y:(c[0]+t[0]*x,y,c[1]+t[1]*x)
            if i in (2,4,6,1): Z.quad(P(-.55,75.2),P(.55,75.2),P(.55,77.4),P(-.55,77.4),M['vitrail'],((0,0),(1.1,0),(1.1,2.2),(0,2.2))); Z.tri(P(-.55,77.4),P(.55,77.4),P(0,78.3),(0,2.2),(1.1,2.2),(.55,3.1),M['vitrail'])
    for i in range(8): a=A[i]; Z.cyl(X0+math.sin(a)*r,Z0+math.cos(a)*r,70.8,82.2,.62,.58,8,M['taille'],0,True); cone(X0+math.sin(a)*r,Z0+math.cos(a)*r,82.4,.62,4.2,8)
    Z.cyl(X0,Z0,80.3,81.0,5.95*C,6.35*C,8,M['taille'],a0,True); Z.cyl(X0,Z0,80.9,84.6,6.9*C,4.9*C,8,M['ardoise'],a0); Z.cyl(X0,Z0,84.6,105.5,4.9*C,.16,8,M['ardoise'],a0)
    for i in range(0,8): m=(A[i]+A[i+1])/2; o=(math.sin(m),math.cos(m)); t=(math.cos(m),-math.sin(m)); c=(X0+o[0]*4.55,Z0+o[1]*4.55); Z.boite(c,t,o,-.62,.62,84.2,86.4,-1.2,0,M['vitre'] if i%2 else M['taille']); P=lambda x,y,z:(c[0]+t[0]*x+o[0]*z,y,c[1]+t[1]*x+o[1]*z); Z.pente(P(-.85,86.2,-1.6),P(-.85,86.2,.25),P(0,88,.25),P(0,88,-1.9),M['ardoise']); Z.pente(P(.85,86.2,.25),P(.85,86.2,-1.6),P(0,88,-1.9),P(0,88,.25),M['ardoise']); Z.tri(P(-.85,86.2,.05),P(.85,86.2,.05),P(0,88,.05),m=M['taille'])
    Z.cyl(X0,Z0,105,107.4,.20,.10,6,M['or_']); croissant(X0,109.2,Z0,1.75,M['or_'],.16)
    # le corps du château
    def bat(x,z,ang,l,p,y0,h,pen,cb=0,vit=None,mur='gothique',toit='ardoise'): c,s=math.cos(ang),math.sin(ang); ux=(c,s); uz=(-s,c); return nef((x-uz[0]*p/2,z-uz[1]*p/2),ux,uz,l,p,y0,h,pen,M[mur],M[toit],cb,vit)
    bat(15,17,.0,21,25,0,33,1.45); bat(-23,12,.0,15,42,0,21,1.75,1,M['vitrail']); bat(2,37,PI/2,15,46,0,24,1.5,1,M['vitrail']); bat(29,-15,.0,9.5,24,0,15,1.9,1,M['vitrail']); bat(-20,-31,PI/2,11,24,0,17,1.5); bat(35,22,.35,12,24,0,22,1.5); bat(-42,-4,-.2,11,28,0,16,1.4)
    fleche(29,-15,24,2.4,24)
    for x,z,rr,y,t in [(4.5,4.5,3.0,45,17),(25.5,4.5,3.0,42,16),(4.5,29.5,3.4,52,20),(25.5,29.5,3.0,44,16),(-15.5,-8.5,3.3,39,16),(-31,-9,2.8,30,13),(-14,33,4.8,63,24),(-31,34,3.6,43,17),(28,40,4.4,55,21),(13,-19,3.6,47,18),(-32,-33,3.8,35,15),(-9,-36,3.2,29,13),(42,12,3.4,34,14),(37,34,3.2,38,15),(-48,9,3.4,33,14),(9,46,5.2,72,27)]: tour(x,z,rr,-3,y,t,14)
    # la grande enceinte et sa porte
    N=11; E=[polaire(-PI/N+2*PI*i/N+.02*math.sin(i*3),67+3*math.sin(i*2.1)) for i in range(N)]
    def mur(a,b,y0,h,ep,m='chateau'):
        L=math.dist(a,b); u=((b[0]-a[0])/L,(b[1]-a[1])/L); v=(-u[1],u[0]); Z.gr=float(R.random()); Z.y0=y0; Z.boite(a,u,v,0,L,y0-9,y0+h,-ep/2,ep/2,M[m]); 
        for k in range(int(L/2.9)): x=(k+.5)*L/int(L/2.9); [Z.boite(a,u,v,x-.75,x+.75,y0+h,y0+h+1.4,s*ep/2-.3,s*ep/2+.3,M[m]) for s in (-1,1)]
        return u,v,L
    for i in range(N): mur(E[i],E[(i+1)%N],0,12.5,2.6); tour(*E[i],4.6,-9,20+3*math.sin(i*1.7),(12 if i%2 or i in (0,1) else 0),14); lampe(E[i][0],15,E[i][1],1.4,1.2)
    g=((E[0][0]+E[1][0])/2,(E[0][1]+E[1][1])/2); [tour(g[0]+s*5.4,g[1]-1.5,3.6,-9,22,11,12) for s in (-1,1)]; Z.boite((g[0],g[1]-2),(1,0),(0,1),-3.2,3.2,-4,16.5,-1.6,3,M['chateau']); Z.boite((g[0],g[1]-3.7),(1,0),(0,1),-2.1,2.1,-1,6.4,-.1,.1,M['bois']); [lampe(g[0]+s*2.7,5.4,g[1]-4,1.2,1.4) for s in (-1,1)]
    # la terrasse basse, les jardins, la rampe
    N2=15; E2=[polaire(2*PI*(i+.5)/N2,116+5*math.sin(i*1.9)) for i in range(N2)]; yb=VILLE+22
    for i in range(N2): mur(E2[i],E2[(i+1)%N2],yb,8.5,2.2); tour(*E2[i],3.6,yb-10,yb+13,(8.5 if i%3 else 0),12); lampe(E2[i][0],yb+10,E2[i][1],1.2,1.)
    for k in range(80):   # la route en lacets, de la porte à la ville
        u=k/79; a=.05+(PI*1.05)*u; rr=86+22*u; x,z=polaire(a,rr); y=float(haut(x,z))+1.
        if k%4==0: lampe(x,y+3.2,z,.9,1.); Z.boite((x,z),(1,0),(0,1),-.08,.08,y-3,y+3,-.08,.08,M['bois'])
    for _ in range(700):
        a=R.random()*2*PI; rr=(74+R.random()*78); x,z=polaire(a,rr); ARBRES.append((x,z,2.2+2.0*R.random()))
    for i,(x,z,h) in enumerate([(0,Z0,104),(9,46,101),(-14,33,89),(28,40,78)]): 
        if i: s=3.4; Z.quad((x,h,z),(x+s*.95,h-.35,z+.5),(x+s,h-1.5,z+.3),(x,h-1.3,z),M['drapeau'],((0,0),(1,0),(1,1),(0,1)))
# ================================================================== monuments de la ville
def cathedrale(x,z,ang,k=1.):
    c,s=math.cos(ang),math.sin(ang); ux=(c,s); uz=(-s,c); y=float(haut(x,z)); P=lambda a,b:(x+ux[0]*a+uz[0]*b,z+ux[1]*a+uz[1]*b); f=nef(P(0,-26*k),ux,uz,13*k,58*k,y,y+23*k,1.7,M['gothique'],M['ardoise'],1,M['vitrail'])
    for q in (-1,1): nef(P(q*10*k,-22*k),ux,uz,7*k,50*k,y,y+11*k,.9,M['gothique'],M['ardoise'],1,M['vitrail'])
    nef(P(-18*k,10*k),uz,ux,11*k,36*k,y,y+22*k,1.6,M['gothique'],M['ardoise'],1,M['vitrail'])
    for q in (-1,1): p=P(q*9.5*k,-28*k); Z.gr=.5; Z.y0=y; Z.boite(p,ux,uz,-4.2*k,4.2*k,y-6,y+42*k,-4.2*k,4.2*k,M['gothique']); fleche(p[0],p[1],y+42*k,4.6*k,29*k)
    p=P(0,10*k); Z.boite(p,ux,uz,-2.6*k,2.6*k,y+20*k,y+38*k,-2.6*k,2.6*k,M['gothique']); fleche(p[0],p[1],y+38*k,3.4*k,38*k); p=P(0,-26.35*k); r=3.3*k   # la rosace
    for i in range(16): a,b=2*PI*i/16,2*PI*(i+1)/16; W=lambda a:(p[0]+ux[0]*math.cos(a)*r,y+17*k+math.sin(a)*r,p[1]+ux[1]*math.cos(a)*r); Z.tri(W(a),W(b),(p[0],y+17*k,p[1]),(math.cos(a)*r+30,math.sin(a)*r+30),(math.cos(b)*r+30,math.sin(b)*r+30),(30,30),M['vitrail'])
    for q in range(6): b=P(-14+28*q/5,-36*k); lampe(b[0],y+3.4,b[1],1.1,1.3)
def eglise(x,z,ang,k=.55):
    c,s=math.cos(ang),math.sin(ang); ux=(c,s); uz=(-s,c); y=float(haut(x,z)); P=lambda a,b:(x+ux[0]*a+uz[0]*b,z+ux[1]*a+uz[1]*b); nef(P(0,-14*k),ux,uz,12*k,42*k,y,y+16*k,1.5,M['gothique'],M['ardoise'] if R.random()<.6 else M['tuile'],1,M['vitrail']); p=P(0,-17*k); Z.gr=.4; Z.y0=y; Z.boite(p,ux,uz,-4*k,4*k,y-5,y+34*k,-4*k,4*k,M['gothique']); fleche(p[0],p[1],y+34*k,4.4*k,30*k)
def beffroi():
    y=float(haut(-26,-232)); c=(-30,-232); ux=(0,1); uz=(-1,0); nef((-27,-232),ux,uz,30,13,y,y+12,1.3,M['gothique'],M['ardoise'],0); Z.gr=.6; Z.y0=y; Z.boite((-25,-232),(1,0),(0,1),-3.6,3.6,y-4,y+36,-3.6,3.6,M['gothique']); Z.boite((-25,-232),(1,0),(0,1),-4.2,4.2,y+36,y+37,-4.2,4.2,M['taille']); fleche(-25,-232,y+37,4.6,21)
    for d in (0,1,3): a=d*PI/2; o=(math.sin(a),-math.cos(a)); t=(math.cos(a),math.sin(a)); [Z.tri((-25+o[0]*3.68+t[0]*math.cos(b)*2.1,y+31+math.sin(b)*2.1,-232+o[1]*3.68+t[1]*math.cos(b)*2.1),(-25+o[0]*3.68+t[0]*math.cos(b+.4)*2.1,y+31+math.sin(b+.4)*2.1,-232+o[1]*3.68+t[1]*math.cos(b+.4)*2.1),(-25+o[0]*3.68,y+31,-232+o[1]*3.68),m=M['vitrail']) for b in [i*.3927 for i in range(16)]]
    y=float(haut(0,-228)); Z.cyl(6,-226,y-2,y+1.1,4.2,4.2,18,M['taille'],0,True); Z.cyl(6,-226,y,y+4.2,.7,.4,8,M['taille'],0,True)   # la fontaine, puis le marché
    for i in range(26):
        x,z=-14+36*R.random(),-206-52*R.random()
        if math.hypot(x-6,z+226)<7: continue
        a=R.random()*.5; ux=(math.cos(a),math.sin(a)); uz=(-ux[1],ux[0]); Z.gr=R.random(); Z.y0=y; P=lambda p,q,r:(x+ux[0]*p+uz[0]*r,q,z+ux[1]*p+uz[1]*r); Z.pente(P(-1.6,y+2.1,-1.2),P(1.6,y+2.1,-1.2),P(1.6,y+3.0,0),P(-1.6,y+3.0,0),M['toile']); Z.pente(P(1.6,y+2.1,1.2),P(-1.6,y+2.1,1.2),P(-1.6,y+3,0),P(1.6,y+3,0),M['toile']); Z.boite((x,z),ux,uz,-1.4,1.4,y,y+1,-.8,.8,M['bois']); lampe(x,y+1.9,z,.8,.9)
def pont(i,arches=4,l=9):
    a,b=FLL[i],FLL[i+1]; u=(b-a)/np.hypot(*(b-a)); n=np.array([-u[1],u[0]]); w=larg(a[1])+20; D=VILLE+4.5; c=a; Z.gr=.4; Z.y0=MER; s=2*w/arches
    for k in range(arches):
        x0=-w+k*s; Z.boite(tuple(c),tuple(n),tuple(u),x0-1.6,x0+1.6,MER-6,D,-l/2-.9,l/2+.9,M['chateau']); r=s/2-1.6; xc=x0+s/2; N=12
        for q in (-l/2,l/2):
            for j in range(N): A,B=PI*j/N,PI*(j+1)/N; xa,ya=xc-math.cos(A)*r,min(D-.8,MER+1+math.sin(A)*8.2); xb,yb=xc-math.cos(B)*r,min(D-.8,MER+1+math.sin(B)*8.2); P=lambda x,y:(c[0]+n[0]*x+u[0]*q,y,c[1]+n[1]*x+u[1]*q); Z.quad(P(xa,ya),P(xb,yb),P(xb,D),P(xa,D),M['chateau'],((xa,ya),(xb,yb),(xb,D),(xa,D)))
        lampe(*(lambda p:(p[0],D+3.4,p[1]))(c+n*x0+u*(l/2)),1.1,1.4); lampe(*(lambda p:(p[0],D+3.4,p[1]))(c+n*(x0+s/2)-u*(l/2)),1.1,1.4)
    Z.boite(tuple(c),tuple(n),tuple(u),-w-14,w+14,D-.8,D,-l/2,l/2,M['pave']); [Z.boite(tuple(c),tuple(n),tuple(u),-w-14,w+14,D,D+1.1,q-.3,q+.3,M['chateau']) for q in (-l/2,l/2)]
def navire(x,z,a,k):
    y=MER; u=(math.cos(a),math.sin(a)); v=(-u[1],u[0]); Z.gr=R.random(); Z.y0=y; P=lambda p,q,r:(x+u[0]*p*k+v[0]*r*k,y+q*k,z+u[1]*p*k+v[1]*r*k); S=[(-9,3.6,2.2),(-6,2.6,2.9),(0,2.1,3.2),(6,2.6,2.6),(10.5,4.2,.1)]
    for i in range(4):
        (a0,h0,w0),(a1,h1,w1)=S[i],S[i+1]
        for s in (-1,1): Z.quad(P(a0,-1,s*w0*.6),P(a1,-1,s*w1*.6),P(a1,h1,s*w1),P(a0,h0,s*w0),M['bois'])
        Z.quad(P(a0,h0-.7,-w0),P(a1,h1-.7,-w1),P(a1,h1-.7,w1),P(a0,h0-.7,w0),M['bardeau'])
    for m,h in ((-4,15),(2.5,19),(7,13)):
        q=P(m,0,0); Z.cyl(q[0],q[2],y+k,y+h*k,.22*k,.10*k,5,M['bois'])
        for j in (.45,.72): w=(5.4 if j<.5 else 3.6); Z.quad(P(m,h*j,-w),P(m,h*j,w),P(m+.1,h*j+1.1,w*.9),P(m+.1,h*j+1.1,-w*.9),M['toile'])
    q=P(-8,4.6,0); lampe(q[0],q[1],q[2],.9,1.); q=P(9,5,0); lampe(q[0],q[1],q[2],.7,.8)
def moulin(x,z):
    y=float(haut(x,z)); Z.gr=.3; Z.y0=y; Z.cyl(x,z,y-3,y+10,3.6,2.7,12,M['platre']); cone(x,z,y+10,2.8,4.2,12,M['bardeau'],1.15,False); o=R.random(); 
    for i in range(4): a=o+i*PI/2; u=(math.cos(a),math.sin(a)); w=(-u[1],u[0]); P=lambda s,t:(x+u[0]*s+w[0]*t,y+10.6+u[1]*s+w[1]*t,z-3.6); Z.quad(P(.6,-.1),P(9,-.1),P(9,1.7),P(1.6,1.7),M['toile'])
    lampe(x+1.2,y+3,z-3.9,.9,1.)
def tout():
    lampe(0,YF+2.2,ZW-1.5,2.6,2.4,(1.,.66,.32),3.); chateau(); print('château',len(Z.v),flush=True); cathedrale(-400,250,.12); beffroi()
    # les remparts de la ville
    n=len(rem); 
    for i in range(n):
        a,b=rem[i],rem[(i+1)%n]; L=math.dist(a,b); u=((b[0]-a[0])/L,(b[1]-a[1])/L); v=(-u[1],u[0]); m=((a[0]+b[0])/2,(a[1]+b[1])/2)
        if LineString([a,b]).buffer(3).intersects(eauP) : continue
        y0=float(min(haut(*a),haut(*b))); Z.gr=float(R.random()); Z.y0=y0; Z.boite(a,u,v,0,L,y0-6,y0+11,-1.7,1.7,M['chateau'])
        for k in range(int(L/3)): x=(k+.5)*L/int(L/3); [Z.boite(a,u,v,x-.8,x+.8,y0+11,y0+12.4,s*1.4-.3,s*1.4+.3,M['chateau']) for s in (-1,1)]
        tour(a[0],a[1],4.6,y0-6,y0+17,(9.5 if i%2 else 0),12); lampe(a[0],y0+18.5,a[1],1.3,1.3)
        for l,w in RAY:
            p=l.intersection(LineString([a,b]))
            if not p.is_empty and p.geom_type=='Point': [tour(p.x+u[0]*s*6.5,p.y+u[1]*s*6.5,4.4,y0-6,y0+21,11,12) for s in (-1,1)]; Z.boite((p.x,p.y),u,v,-4,4,y0-3,y0+15,-2.6,2.6,M['chateau']); Z.boite((p.x,p.y),u,v,-2.6,2.6,y0-3,y0+7,-2.75,2.75,M['bois']); [lampe(p.x+u[0]*s*3.4-v[0]*q*3.4,y0+5.5,p.y+u[1]*s*3.4-v[1]*q*3.4,1.4,1.6) for s in (-1,1) for q in (-1,1)]
    # l'observatoire de la Lune, le cabaret, les moulins, le phare
    x,z=760,190; y=float(haut(x,z)); Z.gr=.2; Z.y0=y; Z.cyl(x,z,y-6,y+17,17,16.4,28,M['gothique']); Z.cyl(x,z,y+17,y+18.4,17.6,17.6,28,M['taille'],0,True); [Z.cyl(x,z,y+18.4+15*math.sin(k*PI/16),y+18.4+15*math.sin((k+1)*PI/16),15*math.cos(k*PI/16),15*math.cos((k+1)*PI/16)+1e-2,28,M['ardoise']) for k in range(8)]; Z.cyl(x,z,y+33,y+38,.4,.2,6,M['or_']); croissant(x,y+41.5,z,3.6,M['or_'],.3); [lampe(x+math.sin(a)*21,y+4,z+math.cos(a)*21,1.2,1.3) for a in np.linspace(0,2*PI,12,endpoint=False)]
    x,z=255,-330; y=float(haut(x,z)); Z.gr=.7; Z.y0=y; Z.boite((x,z),(1,0),(0,1),-12,12,y-4,y+11,-8,8,M['pierre']); Z.boite((x,z),(1,0),(0,1),-12.6,12.6,y+11,y+12,-8.6,8.6,M['taille']); Z.cyl(x,z,y+12,y+19,9,4.2,4,M['ardoise'],PI/4); croissant(x,y+24,z-3,4.4,M['lampe'],.35); lampe(x,y+24,z-4,3.2,2.0,(1.,.45,.42)); [lampe(x-10+20*k/7,y+3.4,z-10,1.,1.5,(1.,.42,.30)) for k in range(8)]
    for x,z in [(-820,-430),(-905,-330),(-770,-300),(-960,-470)]: moulin(x,z)
    x=300; z=float(cote(300))+150; Z.gr=.1; Z.y0=MER; Z.boite((255,float(cote(255))-30),(.18,.98),(.98,-.18),0,190,MER-6,MER+3.2,-4,4,M['chateau']); x,z=255+.18*182,float(cote(255))-30+.98*182; Z.cyl(x,z,MER,MER+36,4.6,3.2,14,M['platre']); Z.cyl(x,z,MER+36,MER+36.8,4.4,4.4,14,M['taille'],0,True); Z.cyl(x,z,MER+36.8,MER+40.4,2.1,2.1,10,M['lampe']); cone(x,z,MER+40.4,2.8,4,10); lampe(x,MER+38.6,z,5.,4.,(1.,.80,.50),2.)
    for i in (57,38,76,22): pont(i)
    # le port : quais, pontons, bateaux
    for k in range(9): x=-250+62*k; z=float(cote(x))-26; Z.gr=.5; Z.y0=MER; Z.boite((x,z),(1,0),(0,1),-2.2,2.2,MER-3,MER+1.7,0,74,M['bois']); [lampe(x+1.6,MER+4.2,z+12*j,.8,1.) for j in range(1,7)]; [navire(x+(9 if j%2 else -9),z+22+40*R.random(),PI/2+.1*R.normal(),.8+.5*R.random()) for j in range(1+(k%2))]
    for _ in range(16): navire(-700+1500*R.random(),1500+1500*R.random(),R.random()*6,1.1+.5*R.random())
    for _ in range(9): i=R.integers(10,len(FLL)-14); navire(FLL[i][0],FLL[i][1],math.atan2(*(FLL[i+1]-FLL[i])[::-1])+.1*R.normal(),.62)
    print('monuments',len(Z.v),flush=True)
    # les îlots
    cotier=Polygon([(x,cote(x)-34) for x in range(-1300,1301,50)]+[(1300,-1300),(-1300,-1300)]); D=unary_union([REMP,PL2.buffer(60),unary_union([l.buffer(64) for l,w in RAY]+[LineString([(x,cote(x)-120) for x in range(-420,520,40)]).buffer(90)])]).intersection(Point(0,0).buffer(1130)).intersection(cotier).difference(LIBRE); IL=[]; 
    for g in (D.geoms if hasattr(D,'geoms') else [D]): couper(g,1500,IL)
    print('îlots',len(IL),flush=True); EG=[]
    for P in sorted(IL,key=lambda p:-p.area):
        c=P.centroid
        if len(EG)<9 and P.area>1300 and all(math.dist((c.x,c.y),e)>210 for e in EG) and math.hypot(c.x,c.y)>230 and math.hypot(c.x+400,c.y-250)>200: EG.append((c.x,c.y)); eglise(c.x,c.y,R.random()*6.28,.60); P=P.difference(Point(c.x,c.y).buffer(17))
        for g in (P.geoms if hasattr(P,'geoms') else [P]): ilot(g,quartier(c.x,c.y),math.hypot(c.x,c.y)<720)
    print('maisons',len(Z.v),len(FUMEES),flush=True)
    # les campagnes : fermes et villages
    for k in range(17):
        a=R.random()*2*PI; r=1350+1500*R.random(); x0,z0=math.sin(a)*r,-math.cos(a)*r
        if z0>cote(x0)-150 or dflp(x0,z0)<90: continue
        if k%2==0: eglise(x0,z0,R.random()*6,.45)
        for _ in range(34): x,z=x0+R.normal(0,70),z0+R.normal(0,60); t=R.random()*PI; math.hypot(x-x0,z-z0)>24 and maison((x,z),(math.cos(t),math.sin(t)),(-math.sin(t),math.cos(t)),8+5*R.random(),7+3*R.random(),int(1+2*R.random()),'campagne',float(haut(x,z)),0); 
        [lampe(x0+R.normal(0,70),float(haut(x0,z0))+4,z0+R.normal(0,60),1.,1.) for _ in range(12)]
    # les lanternes le long des rues
    for l,w in RAY+ANN:
        s=0; 
        while s<l.length:
            p=l.interpolate(s); q=l.interpolate(s+1); d=(q.y-p.y,p.x-q.x); e=(w/2-.6)*(1 if int(s/19)%2 else -1); x,z=p.x+d[0]*e,p.y+d[1]*e; s+=19; r=math.hypot(x,z)
            if r>1120 or z>cote(x)-20 or dflp(x,z)<larg(z)+6 or (r>690 and R.random()<.4): continue
            y=float(haut(x,z)); Z.gr=.5; Z.y0=y; Z.boite((x,z),(1,0),(0,1),-.07,.07,y-1,y+3.1,-.07,.07,M['bois'],False); Z.boite((x,z),(1,0),(0,1),-.2,.2,y+3.1,y+3.65,-.2,.2,M['lampe']); lampe(x,y+3.4,z,.85,1.)
    for s in (-1,1):   # les quais du fleuve
        for i in [i for i in range(len(FLL)-1) if FLL[i][1]<cote(FLL[i][0])-40]: a=FLL[i]; b=FLL[i+1]; u=(b-a)/np.hypot(*(b-a)); n=np.array([-u[1],u[0]])*s; p=a+n*(larg(a[1])+4); Z.gr=.4; Z.y0=MER; Z.boite(tuple(p),tuple(u),tuple(n),-1,np.hypot(*(b-a))+1,MER-5,VILLE+3.6 if math.hypot(*a)<700 else MER+2,-.6,.9,M['quai']); math.hypot(*a)<720 and lampe(p[0]+n[0]*2,VILLE+7,p[1]+n[1]*2,.9,1.)
def terrain():
    V=[]
    def grille(d,pas,trou=0):
        g=np.arange(-d,d+pas*.5,pas); X,Zz=np.meshgrid(g,g,indexing='ij'); Y=haut(X,Zz)-(0 if not trou else np.where(np.maximum(abs(X),abs(Zz))<trou+pas*2,pas*.06,0)); P=np.stack([X,Y,Zz],-1).astype(np.float32); a,b,c,e=P[:-1,:-1],P[1:,:-1],P[1:,1:],P[:-1,1:]; T=np.concatenate([np.concatenate([a,b,c],-1).reshape(-1,9),np.concatenate([a,c,e],-1).reshape(-1,9)]); 
        if trou: m=np.maximum(abs(T[:,[0,3,6]]).max(1),abs(T[:,[2,5,8]]).max(1))>trou; T=T[m]
        V.append(T); print('terrain',d,len(T),flush=True)
    grille(168,1.75); grille(720,6,166); grille(2700,30,714); grille(15000,88,2670); return np.concatenate(V)
def arbres():
    # icosaèdre lissé pour les proches, pyramide pour les lointains
    t=(1+5**.5)/2; I=np.array([(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)],float); I/=np.linalg.norm(I[0]); F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]; T=[]
    for f in F: a,b,c=I[list(f)]; n=lambda v:v/np.linalg.norm(v); ab,bc,ca=n(a+b),n(b+c),n(c+a); T+=[(a,ab,ca),(b,bc,ab),(c,ca,bc),(ab,bc,ca)]
    I2=np.array(T); I1=np.array([I[list(f)] for f in F]); A=[]; n=0
    while n<17000:   # les bois, autour de la ville
        a=R.random(9000)*2*PI; r=680+4300*R.random(9000)**1.3; x,z=np.sin(a)*r,-np.cos(a)*r; k=fbm(B2,x/520+9,z/520,3); d=dfl(x,z); ok=(k>.50)&(z<cote(x)-60)&(d>larg(z)+25); pts=np.stack([x,z],-1)[ok]; pr=prepared.prep(OCC); 
        for x,z in pts:
            if pr.contains(Point(x,z)): continue
            A.append((x,z,3.4+3.2*R.random())); n+=1
    V=[];G=[];N=[]
    for i,(x,z,s) in enumerate(ARBRES+A):
        y=float(haut(x,z)); q=I2 if i<len(ARBRES) else I1; b=1+.24*(R.random((len(q),1,1))-.5); e=np.array([s*(.85+.3*R.random()),s*(1.05+.35*R.random()),s*(.85+.3*R.random())]); w=q*b*e+np.array([x,y+s*1.15,z]); V.append(w.reshape(-1,9)); G.append(np.full(len(q),R.random())); N.append(np.full(len(q),y))
    return np.concatenate(V).astype(np.float32),np.concatenate(G).astype(np.float32),np.concatenate(N).astype(np.float32)
if __name__=='__main__':
    tout(); OCC=unary_union([REMP.buffer(30)]+[l.buffer(74) for l,w in RAY]); v,u,m,g,b=Z.tableaux(); tv=terrain(); av,ag,ab=arbres(); print('arbres',len(av)); E=MER; W=np.array([[-15000,E,-15000,15000,E,-15000,15000,E,15000],[-15000,E,-15000,15000,E,15000,-15000,E,15000]],np.float32)
    V=np.concatenate([v,tv,av,W]); n=len(V); U=np.zeros((n,6),np.float32); U[:len(u)]=u; k=len(v)+len(tv); U[len(v):]=V[len(v):][:,[0,2,3,5,6,8]]; Mm=np.concatenate([m,np.zeros(len(tv),np.uint8),np.full(len(av),13,np.uint8),np.full(2,12,np.uint8)]); G=np.concatenate([g,np.zeros(len(tv),np.float32),ag,np.zeros(2,np.float32)]); Bb=np.concatenate([b,np.zeros(len(tv),np.float32),ab,np.zeros(2,np.float32)])
    with open('ville.bin','wb') as f: f.write(struct.pack('iii',n,len(LAMPES),len(FUMEES))); V.tofile(f); U.tofile(f); Mm.tofile(f); G.tofile(f); Bb.tofile(f); np.array(LAMPES,np.float32).tofile(f); np.array(FUMEES,np.float32).tofile(f)
    print('triangles',n,'lampes',len(LAMPES),'fumées',len(FUMEES))
