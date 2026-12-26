/* =====================================================================
   NIVEAU 2.5 · la grande salle en 3D
   Architecture et éclairage calculés d'avance (assets/Le miroir de la Lune/salle.js) :
   aucune lampe en temps réel, donc fluide même sur une petite carte graphique.
   S = SCENE25.creer(toile, IMG) puis S.maj(dt), S.rendre().
   ===================================================================== */
(function () {
  'use strict';
  const T = THREE, cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const SOL = -0.45, ARENE = 14, CASE = 3.5;   // l'arène est une estrade : dessus à y = 0, sol de la salle à -0,45
  const octets = (b64) => { const b = atob(b64), n = b.length, t = new Uint8Array(n); for (let i = 0; i < n; i++) t[i] = b.charCodeAt(i); return t.buffer; };

  // ------------------------------------------------------------ nuanceurs communs
  const COMMUN = `
  uniform vec3 cLune, cTorche, cAmb, cBrume; uniform float uT, uFeux, uLune, uExpo, uBrume, uOmbreK, uCoupe, uBas, uFeuxDirect; uniform sampler2D tOmbre; uniform mat4 mOmbre; uniform vec4 uVifP[4]; uniform vec3 uVifC[4]; uniform vec2 uCote;
  vec3 vifs(vec3 p, vec3 n){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ float k=uVifP[i].w; if(k<=0.) continue; vec3 d=uVifP[i].xyz-p; float r2=dot(d,d); s+=uVifC[i]*k*(max(dot(n,d)/sqrt(r2+1e-4),0.)*.85+.15)/(1.+r2*.55); } return s; }
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  vec3 filmique(vec3 x){ x*=uExpo; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  vec3 finir(vec3 c, vec3 p){ float d=distance(p,cameraPosition); float f=1.-exp(-max(0.,d-6.)*uBrume); c=mix(c,cBrume*(.35+.65*uLune),f*.85); return pow(filmique(c),vec3(1./2.2)); }
  float ombre(vec3 p){ vec4 q=mOmbre*vec4(p,1.); vec3 s=q.xyz*.5+.5; if(s.x<.005||s.x>.995||s.y<.005||s.y>.995) return 0.; float z=s.z-.004, o=0.; vec2 e=vec2(1./1536.); float a=h2(gl_FragCoord.xy)*6.28; vec2 r=vec2(cos(a),sin(a))*e*1.4, t=vec2(-r.y,r.x); o+=step(texture2D(tOmbre,s.xy+r).r,z)+step(texture2D(tOmbre,s.xy-r).r,z)+step(texture2D(tOmbre,s.xy+t).r,z)+step(texture2D(tOmbre,s.xy-t).r,z); return o*.25; }
  float front(vec2 p){ return smoothstep(0.,7.,uFeux-distance(p,vec2(-17.,0.))); }
  float vacille(vec2 p){ float k=floor(p.x*.12)+floor(p.y*.12)*3.; return .93+.05*sin(uT*9.+k)*sin(uT*5.3+k*1.7)+.03*sin(uT*17.+k*2.); }`;
  const VSB = `attribute vec4 aL; attribute vec3 aDL, aDT; varying vec3 vP, vN, vL, vDL, vDT; varying vec2 vU; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vN=normalize(mat3(modelMatrix)*normal); vU=uv; vL=vec3(aL.x*aL.x*float(${'ML'}),aL.y*aL.y*float(${'MT'}),aL.z); vDL=aDL; vDT=aDT; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
  const ECLAIRE = `
  varying vec3 vP, vN, vL, vDL, vDT; varying vec2 vU; uniform sampler2D tC, tR; uniform float uRelief, uLisse, uGain; uniform vec3 uCouleur;
  vec3 normale(vec3 n, vec2 uv, out float rug){ vec3 r=texture2D(tR,uv).rgb; rug=r.b; vec2 q=(r.xy*2.-1.)*uRelief; vec3 a=dFdx(vP), b=dFdy(vP); vec2 c=dFdx(uv), d=dFdy(uv); vec3 p=cross(b,n), s=cross(n,a); vec3 t=p*c.x+s*d.x, bt=p*c.y+s*d.y; float m=inversesqrt(max(max(dot(t,t),dot(bt,bt)),1e-12)); return normalize(t*m*q.x+bt*m*q.y+n*sqrt(max(.05,1.-dot(q,q)))); }
  float part(vec3 n, vec3 g, vec3 d){ float l=length(d); if(l<.02) return 1.; vec3 u=d/l; return mix(1., clamp(dot(n,u)/max(dot(g,u),.3),0.,2.1), min(1.,l*1.15)*.9); }
  vec3 allumer(vec3 al, vec3 n, vec3 g, float rug, float L, float F, float ao, vec3 dL, vec3 dF){
    float fr=front(vP.xz), f=F*fr*vacille(vP.xz)*uFeuxDirect; vec3 v=normalize(cameraPosition-vP); vec3 c=al*(cAmb*ao+cLune*(L/(1.+.42*L))*uLune*part(n,g,dL)+cTorche*f*part(n,g,dF));
    float s=mix(70.,8.,rug), k=(1.-rug)*uLisse; if(k>.01){ vec3 h=normalize(v+normalize(dF+g*.001)); c+=cTorche*f*pow(max(dot(n,h),0.),s)*k*min(1.,length(dF)*1.4); h=normalize(v+normalize(dL+g*.001)); c+=cLune*L*uLune*pow(max(dot(n,h),0.),s)*k*min(1.,length(dL)*1.4); float fre=pow(1.-max(dot(n,v),0.),4.); c+=(cAmb*1.6+cLune*L*.25*uLune+cTorche*f*.10)*fre*k*1.3; } return c+al*vifs(vP,n); }
  #ifdef GALERIE
  uniform vec4 uTC[8]; uniform float uFC[8];
  vec3 galerie(vec3 al, vec3 n, vec3 g, float rug, float ao, float lisse){ vec3 v=normalize(cameraPosition-vP); vec3 cT=cTorche*vec3(.88,1.02,1.18); vec3 c=al*cAmb*vec3(1.35,1.15,1.0)*ao; for(int i=0;i<8;i++){ float k=uFC[i]*uTC[i].w; if(k<=0.) continue; vec3 d=uTC[i].xyz-vP; d.y+=.3; float r2=dot(d,d); if(r2>210.) continue; vec3 l=d*inversesqrt(r2); float j=float(i), f=k*3.9*(.92+.05*sin(uT*9.+j*2.)*sin(uT*5.3+j)+.03*sin(uT*17.+j*4.))/(r2*(.70+.045*r2)+1.3); float nl=max(dot(n,l)*.86+.14,0.)*smoothstep(-.35,.2,dot(g,l)); c+=al*cT*f*nl*mix(.35,1.,ao); if(lisse>.01){ vec3 h=normalize(v+l); c+=cT*f*pow(max(dot(n,h),0.),mix(60.,9.,rug))*(1.-rug)*lisse*step(0.,dot(g,l))*ao; } } return c+al*vifs(vP,n)*mix(.5,1.,ao); }
  #endif
  `;
  const FSB = `
  void main(){ if(uCoupe>0.){ float h=mix(26.,uBas,uCoupe); if((vP.z>14.7&&vP.y>h)||(vP.y>mix(26.,15.2,uCoupe))) discard; }
    vec2 uv=vU; float rug; vec3 g=normalize(gl_FrontFacing?vN:-vN); vec3 n=normale(g,uv,rug); vec3 a=texture2D(tC,uv).rgb*uCouleur;
    float gr=br(vP.xz*.55+vP.y*.4)*.6+br(vP.xy*1.7+vP.z)*.4; a*=mix(.78,1.12,gr);
    #ifdef SOL
    a*=1.-.62*uOmbreK*ombre(vP);
    #endif
    vec3 c=allumer(a,n,g,rug,vL.x,vL.y,vL.z,vDL,vDT); gl_FragColor=vec4(finir(c*uGain,vP),1.); }`;
  // objets posés dans la salle : ils lisent la lumière dans une carte du sol
  const GRILLE = `varying vec3 vI; uniform sampler2D tG, tGD; uniform float ML, MT;
  void lumiere(vec3 p, vec3 n, out float L, out float F, out float ao, out vec3 dL, out vec3 dF){ vec2 q=clamp(p.xz/40.+.5,.004,.996); vec4 a=texture2D(tG,q), d=texture2D(tGD,q); L=a.x*a.x*ML; F=a.y*a.y*MT; ao=a.z; dF=(d.xyz*2.-1.); dL=vec3(-.05,.98,-.10); float hf=clamp(1.-p.y*.03,.6,1.); F*=hf; float nl=dot(n,normalize(dL)), nf=dot(n,normalize(dF+vec3(0.,.15,0.)));
    L*=mix(.42,1.,clamp(nl,0.,1.)); F=F*(.38+.95*clamp(nf*.6+.4,0.,1.)); }`;
  const VSG = `varying vec3 vP, vN; varying vec2 vU; varying vec3 vI; uniform float uSable; uniform vec4 uCarte;
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float dune(vec2 p){ float b=smoothstep(14.,12.6,max(abs(p.x),abs(p.y))); return b*((br(p*.42)-.5)*.16+(br(p*1.35+7.)-.5)*.055); }
  void main(){ vec4 w=vec4(position,1.); vec3 n=normal; vI=vec3(0.);
    #ifdef USE_INSTANCING
    w=instanceMatrix*w; n=mat3(instanceMatrix)*n; vI=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
    #endif
    w=modelMatrix*w; n=normalize(mat3(modelMatrix)*n);
    #ifdef SABLE
    if(position.y>-.01){ vec2 p=w.xz; float e=.12; w.y+=dune(p); if(normal.y>.5) n=normalize(vec3(dune(p-vec2(e,0.))-dune(p+vec2(e,0.)),2.*e,dune(p-vec2(0.,e))-dune(p+vec2(0.,e)))); }
    #endif
    vP=w.xyz; vN=n;
    #ifdef MONDE
    vec3 k=abs(normal); vU=(k.y>.5?w.xz:k.x>.5?w.zy:w.xy)/uCarte.x;
    #else
    vU=uv;
    #endif
    gl_Position=projectionMatrix*viewMatrix*w; }`;
  const FSG = `uniform float uEmis; uniform vec3 uTeinteF; uniform float uForceF, uRugo;
  void main(){ vec2 uv=vU; float rug; vec3 g=normalize(gl_FrontFacing?vN:-vN);
    #ifdef MARBRE
    vec2 q=(vP.xz-vI.xz)/3.5+.5; vec2 ij=floor((vI.xz+14.)/3.5); float noir=mod(ij.x+ij.y,2.); vec2 k=floor(vec2(h2(ij),h2(ij+9.))*2.99)*2.; vec2 b=k+vec2(1.-noir,0.); if(g.y>.5) uv=(b+clamp(q,.02,.98)*.94+.03)/6.; else uv=(b+fract(vU*.4)*.9+.05)/6.; uv.y=1.-uv.y; vec3 a=texture2D(tC,uv).rgb; vec3 n=g; rug=.22; float bj=min(min(q.x,1.-q.x),min(q.y,1.-q.y)); a*=smoothstep(0.,.018,bj)*.65+.35; a=noir>.5?a*vec3(.78,.86,1.02):mix(vec3(dot(a,vec3(.3,.6,.1))),a,.45)*vec3(1.10,1.10,1.12);
    #else
    vec3 n=normale(g,uv,rug); vec3 a=texture2D(tC,uv).rgb*uCouleur;
    #endif
    #ifdef SABLE
    float t1=br(vP.xz*.5)*.6+br(vP.xz*2.3)*.4; vec3 a2=texture2D(tC,mat2(.8,.6,-.6,.8)*uv*.31+.37).rgb*uCouleur; a=mix(a,a2,.25+.5*br(vP.xz*.33+5.)); a*=mix(.66,1.22,t1); rug=1.;
    #endif
    #ifdef GRANDES
    vec2 q=(vP.xz-vI.xz)/3.5+.5; float bj=min(min(q.x,1.-q.x),min(q.y,1.-q.y)); if(g.y>.5) a*=smoothstep(0.,.014,bj)*.72+.28; a*=mix(.8,1.12,h2(floor((vI.xz+14.)/3.5)));
    #endif
    #ifdef GALERIE
    float bas=mix(.62,1.,smoothstep(-.45,.4,vP.y)); vec3 c=galerie(a,n,g,max(rug,uRugo),bas*(1.-.5*ombre(vP+g*.05)*uOmbreK),uLisse);
    #else
    float L,F,ao; vec3 dL,dF; lumiere(vP,n,L,F,ao,dL,dF);
    float o=ombre(vP+g*.05)*uOmbreK; L*=1.-.72*o; F*=1.-.5*o; ao*=1.-.5*o; if(vP.y<-.02) ao*=mix(1.,.35,clamp(-vP.y*1.4,0.,1.));
    vec3 c=allumer(a,n,g,max(rug,uRugo),L,F,ao,dL,dF);
    #endif
    c+=a*uEmis; c=mix(c,uTeinteF,uForceF);
    #ifdef BORD
    float m=max(abs(vP.x),abs(vP.z)); float lig=smoothstep(.055,.02,abs(m-14.22))*step(.5,g.y); c+=vec3(.45,.62,1.25)*lig*uEmis*(.75+.25*sin(uT*2.+vP.x*.6+vP.z*.6));
    #endif
    gl_FragColor=vec4(finir(c*uGain,vP),1.); }`;

  // ------------------------------------------------------------ création
  function creer(toile, IMG) {
    const R = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: !!window.TEST25 }); R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.autoClear = false; R.setClearColor(0x020308, 1);
    const sc = new T.Scene(), scO = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, 0.12, 120), S = { R, scene: sc, scO, cam, T, IMG, qualite: 1, anims: [], torches: [], temps: 0 };
    const H = SALLE25.tete, D = octets(SALLE25.donnees);
    // --- textures
    const TX = {}; const tex = (nom, o) => { o = o || {}; const cle = nom + (o.brut ? '|b' : '') + (o.serre ? '|s' : ''); if (TX[cle]) return TX[cle]; const t = new T.Texture(IMG[nom]); t.colorSpace = o.brut ? T.NoColorSpace : T.SRGBColorSpace; t.wrapS = t.wrapT = o.serre ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = o.aniso || 6; t.minFilter = T.LinearMipmapLinearFilter; t.flipY = !!o.retourne; t.needsUpdate = true; return (TX[cle] = t); };
    S.tex = tex;
    const plat = new T.DataTexture(new Uint8Array([128, 128, 220, 255]), 1, 1); plat.needsUpdate = true;
    const G = (S.G = {   // réglages partagés par tous les matériaux
      cLune: { value: new T.Vector3(0.66, 0.82, 1.08) }, cTorche: { value: new T.Vector3(1.95, 0.92, 0.34) }, cAmb: { value: new T.Vector3(0.030, 0.043, 0.064) }, cBrume: { value: new T.Vector3(0.022, 0.036, 0.060) },
      uT: { value: 0 }, uFeux: { value: 0 }, uLune: { value: 1 }, uExpo: { value: 1.5 }, uBrume: { value: 0.010 }, uOmbreK: { value: 1 }, uVifP: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -50, 0, 0)) }, uVifC: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, uCote: { value: new T.Vector2() }, uCoupe: { value: 0 }, uBas: { value: 1.6 }, uFeuxDirect: { value: 1 }, tOmbre: { value: null }, mOmbre: { value: new T.Matrix4() },
    });
    const gT = new T.DataTexture(new Uint8Array(D, H.g, H.G * H.G * 4), H.G, H.G), gD = new T.DataTexture(new Uint8Array(D, H.gd, H.G * H.G * 4), H.G, H.G); for (const t of [gT, gD]) { t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; }
    const gA = new Uint8Array(D, H.g, H.G * H.G * 4), gB = new Uint8Array(D, H.gd, H.G * H.G * 4);
    /** Lumière reçue au sol en (x, z) : { l : lune, t : torches, ao, d : direction des torches } */
    S.sonde = (x, z) => { const i = cl(Math.floor((x / 40 + 0.5) * H.G), 0, H.G - 1), j = cl(Math.floor((z / 40 + 0.5) * H.G), 0, H.G - 1), k = 4 * (j * H.G + i), l = gA[k] / 255, t = gA[k + 1] / 255; return { l: l * l * H.ML, t: t * t * H.MT, ao: gA[k + 2] / 255, dx: gB[k] / 127.5 - 1, dz: gB[k + 2] / 127.5 - 1 }; };
    const defs = (o) => Object.assign({}, o);
    const uni = (o) => Object.assign({ tC: { value: o.tC }, tR: { value: o.tR || plat }, uRelief: { value: o.relief === undefined ? 1 : o.relief }, uLisse: { value: o.lisse || 0 }, uGain: { value: o.gain || 1 }, uCouleur: { value: new T.Vector3(...(o.couleur || [1, 1, 1])) } }, G);
    const VB = VSB.replace('float(ML)', H.ML.toFixed(3)).replace('float(MT)', H.MT.toFixed(3));
    const matB = (o) => new T.ShaderMaterial({ uniforms: uni(o), vertexShader: VB, fragmentShader: COMMUN + ECLAIRE + (o.fs || FSB), defines: defs(o.def), side: o.side || T.FrontSide });
    const matG = (S.matG = (o) => new T.ShaderMaterial({ uniforms: Object.assign(uni(o), { tG: { value: gT }, tGD: { value: gD }, ML: { value: H.ML }, MT: { value: H.MT }, uEmis: { value: o.emis || 0 }, uSable: { value: 0 }, uCarte: { value: new T.Vector4(o.carte || 2.4, 0, 0, 0) }, uTeinteF: { value: new T.Vector3(0.6, 0.8, 1.4) }, uForceF: { value: 0 }, uRugo: { value: o.rugo || 0 } }), vertexShader: VSG, fragmentShader: COMMUN + ECLAIRE + GRILLE + FSG, defines: defs(o.def), side: o.side || T.FrontSide }));

    // --- l'architecture
    const base = new T.BufferGeometry(), n = H.n, pq = new Int16Array(D, H.p, n * 4), pos = new Float32Array(n * 3), uq = new Int16Array(D, H.u, n * 2), uvs = new Float32Array(n * 2); for (let i = 0; i < n; i++) { pos[3 * i] = pq[4 * i] * H.pe; pos[3 * i + 1] = pq[4 * i + 1] * H.pe; pos[3 * i + 2] = pq[4 * i + 2] * H.pe; uvs[2 * i] = uq[2 * i] * H.ue; uvs[2 * i + 1] = uq[2 * i + 1] * H.ue; }
    const I4 = (o) => new T.BufferAttribute(new Int8Array(D, o, n * 4), 4, true); base.setAttribute('position', new T.BufferAttribute(pos, 3)); base.setAttribute('uv', new T.BufferAttribute(uvs, 2)); base.setAttribute('normal', I4(H.nn)); base.setAttribute('aDL', I4(H.dl)); base.setAttribute('aDT', I4(H.dt)); base.setAttribute('aL', new T.BufferAttribute(new Uint8Array(D, H.l, n * 4), 4, true));
    const groupe = (nom) => { const [o, k] = H.groupes[nom], g = new T.BufferGeometry(); for (const a in base.attributes) g.setAttribute(a, base.attributes[a]); g.setIndex(new T.BufferAttribute(H.i32 ? new Uint32Array(D, o, k) : new Uint16Array(D, o, k), 1)); return g; };
    const ajoute = (nom, m) => { const x = new T.Mesh(groupe(nom), m); x.frustumCulled = false; x.matrixAutoUpdate = false; sc.add(x); return x; };
    S.salle = [ajoute('mur', matB({ tC: tex('mur'), tR: tex('mur relief', { brut: 1 }), relief: 1.1 })), ajoute('pierre', matB({ tC: tex('mur'), tR: tex('mur relief', { brut: 1 }), relief: 0.8, couleur: [1.12, 1.12, 1.16], lisse: 0.12 })), ajoute('voute', matB({ tC: tex('pierre'), tR: tex('pierre relief', { brut: 1 }), relief: 0.8, couleur: [0.62, 0.68, 0.8] })), ajoute('dalles', matB({ tC: tex('dalles'), tR: tex('dalles relief', { brut: 1 }), relief: 1, lisse: 0.55, couleur: [0.8, 0.84, 0.95], def: { SOL: 1 } }))];
    // vitraux : verre de lune, résille de plomb
    const verre = `void main(){ if(uCoupe>0.&&((vP.z>14.7&&vP.y>mix(26.,uBas,uCoupe)))) discard; vec2 p=vec2(vU.x*2.-1.,vU.y*3.4); vec2 d=vec2(p.x*2.6+p.y*2.6,p.x*2.6-p.y*2.6); vec2 q=abs(fract(d)-.5); float pl=smoothstep(.43,.47,max(q.x,q.y)); float mo=smoothstep(.02,.05,abs(p.x)); float id=h2(floor(d)); vec3 t=mix(vec3(.55,.75,1.25),mix(vec3(.42,.55,1.3),vec3(.8,.9,1.2),fract(id*7.)),.6); if(id>.93) t=vec3(1.05,.42,.38); if(id<.06) t=vec3(1.1,.95,.55); float a=.55+.45*br(d*2.+3.); float cote=.45+.55*step(vP.z,-1.)*1.+.2*step(vP.x,-1.); vec3 c=t*a*cote*uLune*.95; c*=mix(1.,.05,pl)*mix(.08,1.,mo); gl_FragColor=vec4(finir(c,vP),1.); }`;
    S.salle.push(ajoute('verre', matB({ tC: tex('pierre'), fs: verre })));
    // --- modèles
    const PK = [MODELES25, DECOR25].map(P => ({ H: P.tete, D: octets(P.donnees) })), GE = {};
    S.geo = (nom) => { if (GE[nom]) return GE[nom]; const { H: MH, D: MD } = PK.find(P => P.H[nom]), h = MH[nom], g = new T.BufferGeometry(), q = new Uint16Array(MD, h.p, h.n * 3), p = new Float32Array(h.n * 3); for (let i = 0; i < h.n; i++) for (let k = 0; k < 3; k++) p[3 * i + k] = h.mn[k] + (h.mx[k] - h.mn[k]) * q[3 * i + k] / 65535; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(MD, h.nn, h.n * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(MD, h.u, h.n * 2), 2)); g.setIndex(new T.BufferAttribute(h.i32 ? new Uint32Array(MD, h.i, h.ni) : new Uint16Array(MD, h.i, h.ni), 1)); g.computeBoundingSphere(); return (GE[nom] = g); };
    const matO = new T.ShaderMaterial({ vertexShader: `void main(){ vec4 w=vec4(position,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\ngl_Position=projectionMatrix*viewMatrix*modelMatrix*w; }`, fragmentShader: `void main(){ gl_FragColor=vec4(1.); }`, side: T.DoubleSide });
    /** Double invisible d'un objet, qui ne sert qu'à porter une ombre */
    S.porteOmbre = (m) => { const o = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, matO, m.count) : new T.Mesh(m.geometry, matO); if (m.isInstancedMesh) o.instanceMatrix = m.instanceMatrix; o.matrixAutoUpdate = false; o.frustumCulled = false; scO.add(o); (S.liens = S.liens || []).push([m, o]); return o; };
    const paire = (nom, o) => matG(Object.assign({ tC: tex(nom), tR: tex(nom + ' relief', { brut: 1 }), lisse: 0.35 }, o || {}));
    S.modele = (geo, mat, x, y, z, ry, e, ombre) => { const m = new T.Mesh(typeof geo === 'string' ? S.geo(geo) : geo, mat); m.position.set(x, y, z); m.rotation.y = ry || 0; if (Array.isArray(e)) m.scale.set(...e); else m.scale.setScalar(e || 1); sc.add(m); if (ombre !== false) S.porteOmbre(m); return m; };

    // --- portes (nord : la sortie ; est : les chevaliers), deux vantaux qui pivotent
    const mPorte = paire('porte', { lisse: 0.3, gain: 1.15 }), eP = [1.27, 1.22, 1.27];
    const porte = (S.creerPorte = (cx, cz, ry, mP) => { mP = mP || mPorte; const g = new T.Group(); g.position.set(cx, SOL, cz); g.rotation.y = ry; sc.add(g); const V = []; for (const [nom, sg] of [['porte G', -1], ['porte D', 1]]) { const pv = new T.Group(); pv.position.set(sg * 1.27, 0, 0); g.add(pv); const m = new T.Mesh(S.geo(nom), mP); m.scale.set(...eP); m.position.set(-sg * 1.27 + 0.055, 0, 0); pv.add(m); V.push([pv, sg]); } const c = new T.Mesh(S.geo('porte cadre'), mP); c.scale.set(...eP); c.position.x = 0.055; g.add(c); const P = { ouverture: 0, groupe: g, regler(k) { P.ouverture = k; for (const [pv, sg] of V) pv.rotation.y = -sg * k * 1.75; } }; return P; });
    S.porteN = porte(0, -(16.6 + 0.45), 0); S.porteE = porte(16.6 + 0.45, 0, -Math.PI / 2);
    // --- statues de part et d'autre du portail nord, lanternes aux coins
    const mStatue = paire('statue', { lisse: 0.2, couleur: [0.82, 0.86, 0.98] }); S.statues = [S.modele('statue', mStatue, -4.7, SOL, -16.0, 0.35, 1.5), S.modele('statue', mStatue, 4.7, SOL, -16.0, -0.35, [-1.5, 1.5, 1.5])]; S.statues[1].material = paire('statue', { lisse: 0.2, couleur: [0.82, 0.86, 0.98], side: T.DoubleSide });
    // --- le miroir de la Lune : l'image de Louenn, vue de face, dans une niche au-dessus de la porte
    const mirU = { tM: { value: tex('miroir de la lune', { serre: 1, retourne: 1, brut: 1 }) }, uK: { value: 0.35 }, uL: { value: new T.Vector3(0.75, 0.75, 0.78) }, uT: G.uT, uGlace: { value: 0 } };
    const mirM = new T.ShaderMaterial({ uniforms: mirU, transparent: true, side: T.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vV; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vV=p.xyz; gl_Position=projectionMatrix*p; }', fragmentShader: `uniform sampler2D tM; uniform float uK,uT,uGlace; uniform vec3 uL; varying vec2 vU; varying vec3 vV; void main(){ vec4 c=texture2D(tM,vU); if(c.a<.02) discard; vec3 k=c.rgb*uL; vec2 q=(vU-vec2(.487,.49))*vec2(1.,1.01); float d=length(q); float gl=smoothstep(.232,.215,d)*step(max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b),.13); float ba=smoothstep(.10,0.,abs(fract((q.x+q.y)*.9-uT*.16+vV.x*.12)-.5)); vec3 lune=mix(vec3(.30,.42,.72),vec3(.92,.96,1.),smoothstep(.25,.0,length(q-vec2(-.03,.04)))); k=mix(k,lune*(.55+.75*uK),gl*(.35+.65*uK)); k+=gl*ba*.35*(.4+uK); k+=vec3(.95,.85,.6)*uK*.16*(1.-gl); gl_FragColor=vec4(k,c.a); }` });
    S.miroir = new T.Mesh(new T.PlaneGeometry(2.3, 2.32), mirM); S.miroirU = mirU; S.miroirPose = new T.Vector3(0, 5.55, -16.36); S.miroir.position.copy(S.miroirPose); S.miroir.renderOrder = 3; sc.add(S.miroir);
    S.halo = halo(3.4, [0.5, 0.68, 1.3]); S.halo.position.copy(S.miroirPose).add(new T.Vector3(0, 0, -0.06)); S.halo.material.uniforms.uK.value = 0.35;
    function halo(t, c) { const m = new T.Mesh(new T.PlaneGeometry(t * 2, t * 2), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Vector3(...c) }, uK: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec2 vU; void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),2.2); gl_FragColor=vec4(uC*a*uK,1.); }' })); sc.add(m); return m; } S.creerHalo = halo;
    // couronne de fer qui tient le miroir (deux griffes de pierre)
    const mFer = matG({ tC: tex('pierre'), couleur: [0.5, 0.48, 0.5], lisse: 0.8 }); S.griffes = []; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, g = new T.Mesh(new T.BoxGeometry(0.16, 0.42, 0.34), mFer); g.position.set(Math.cos(a) * 1.17, 5.55 + Math.sin(a) * 1.17, -16.34); g.rotation.z = a - Math.PI / 2; g.userData = { a, p: g.position.clone() }; sc.add(g); S.griffes.push(g); }

    // --- bannières : la lune de la reine, l'emblème de Violetta
    const toiles = [0, 1].map((k) => { const c = document.createElement('canvas'); c.width = 256; c.height = 768; const g = c.getContext('2d'); const f = g.createLinearGradient(0, 0, 0, 768); f.addColorStop(0, k ? '#4a0f1a' : '#121a3c'); f.addColorStop(1, k ? '#6b1524' : '#1b2858'); g.fillStyle = f; g.fillRect(0, 0, 256, 768);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * 256, Math.random() * 768, 1 + Math.random() * 2, 1 + Math.random() * 14); }
      g.strokeStyle = '#b98f45'; g.lineWidth = 7; g.strokeRect(14, -20, 228, 700); g.lineWidth = 2; g.strokeRect(24, -20, 208, 690); g.save(); g.translate(128, 300); g.fillStyle = '#d9b565';
      if (k) { const E = IMG['embleme']; if (E) { g.drawImage(E, -88, -88 * E.height / E.width, 176, 176 * E.height / E.width); } } else { g.beginPath(); g.arc(0, 0, 74, 0.62, 5.66); g.arc(26, 0, 58, 5.3, 0.98, true); g.closePath(); g.fill(); for (const [x, y, r] of [[34, -4, 20], [58, -58, 9], [60, 48, 7]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } } g.restore();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 700); g.lineTo(128, 768); g.lineTo(256, 700); g.lineTo(256, 768); g.lineTo(0, 768); g.fill(); for (let i = 0; i < 26; i++) { g.beginPath(); const x = Math.random() * 256; g.moveTo(x, 768); g.lineTo(x + 3 + Math.random() * 6, 768 - 40 - Math.random() * 70); g.lineTo(x + 8 + Math.random() * 6, 768); g.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; });
    const gBan = new T.PlaneGeometry(1.5, 4.5, 8, 18); gBan.translate(0, -2.25, 0); const vsBan = VSG.replace('void main(){ vec4 w=vec4(position,1.); vec3 n=normal;', 'uniform float uT; void main(){ vec4 w=vec4(position,1.); vec3 n=normal; { float k=-position.y/4.5; float ph=modelMatrix[3][0]+modelMatrix[3][2]; w.z+=k*(.10*sin(uT*1.1+position.y*1.6+ph)+.05*sin(uT*1.9+position.x*2.+position.y*2.4+ph))+.05*sin(position.x*8.)*(.3+.7*k); n=normalize(vec3(-.4*cos(position.x*8.)*(.3+.7*k),.12*cos(uT*1.1+position.y*1.6+ph)*k,1.)); }');
    S.bannieres = []; for (const s of [0, 1, 2, 3]) for (const i of [1, 2, 3, 4]) { const t = -16.6 + 6.64 * i, k = (i + s) % 2, m = matG({ tC: toiles[k], lisse: 0, side: T.DoubleSide }); m.vertexShader = vsBan; m.fragmentShader = m.fragmentShader.replace('vec3 a=texture2D(tC,uv).rgb*uCouleur;', 'vec4 tt=texture2D(tC,uv); if(tt.a<.4) discard; if(uCoupe>0.&&vP.z>14.7&&vP.y>mix(26.,uBas,uCoupe)) discard; vec3 a=tt.rgb*3.4;'); const b = new T.Mesh(gBan, m), d = 16.02; b.position.set(s === 0 ? t : s === 1 ? -t : s === 2 ? d : -d, 9.7, s === 0 ? -d : s === 1 ? d : s === 2 ? t : -t); b.rotation.y = [0, Math.PI, -Math.PI / 2, Math.PI / 2][s]; sc.add(b); S.bannieres.push(b); }

    // --- torches : support, flamme et halo
    const gF = new T.PlaneGeometry(0.75, 1.35); gF.translate(0, 0.42, 0); const nT = H.torches.length, feu = new T.InstancedMesh(gF, new T.ShaderMaterial({ uniforms: Object.assign({}, G), transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `uniform float uFeux, uCoupe, uBas; varying vec2 vU; varying float vK, vS; void main(){ vU=uv; vec3 c=instanceMatrix[3].xyz; vS=c.x*1.7+c.z*2.3; vK=smoothstep(0.,4.,uFeux-distance(c.xz,vec2(-17.,0.))); if(c.x<-21.) vK=1.; if(uCoupe>0.&&c.z>14.7&&c.y>mix(26.,uBas,uCoupe)) vK=0.; vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); r=normalize(r+vec3(1e-5)); vec3 p=c+r*position.x*(.4+.6*vK)+vec3(0.,1.,0.)*position.y*(.2+.8*vK); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float uT; varying vec2 vU; varying float vK, vS; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ if(vK<.02) discard; vec2 p=vec2(vU.x*2.-1.,vU.y); float n=br(vec2(p.x*2.2+vS,p.y*3.4-uT*2.7))*.65+br(vec2(p.x*5.+vS*2.,p.y*7.-uT*4.6))*.35; p.x+=(n-.5)*.75*p.y; float w=.46*pow(max(0.,1.-p.y),.75)*smoothstep(-.02,.2,p.y+.05)+.02; float d=abs(p.x)/w; float f=smoothstep(1.,.15,d)*smoothstep(1.,.55,p.y+n*.35)*smoothstep(0.,.1,p.y); vec3 c=mix(vec3(1.,.24,.04),vec3(1.,.72,.26),smoothstep(.15,.75,f)); c=mix(c,vec3(1.,.95,.75),smoothstep(.72,1.,f)*smoothstep(.65,.1,p.y)); gl_FragColor=vec4(c*f*1.25*vK,1.); }` }), nT);
    const gHa = new T.PlaneGeometry(5.6, 5.6), haT = new T.InstancedMesh(gHa, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, vertexShader: feu.material.vertexShader.replace('vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); r=normalize(r+vec3(1e-5)); vec3 p=c+r*position.x*(.4+.6*vK)+vec3(0.,1.,0.)*position.y*(.2+.8*vK); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);', 'vec4 q=viewMatrix*vec4(c+vec3(0.,.3,0.),1.); q.xy+=position.xy; q.z+=.35; gl_Position=projectionMatrix*q;'), fragmentShader: 'uniform float uT; varying vec2 vU; varying float vK, vS; void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),2.6)*(.9+.1*sin(uT*11.+vS)*sin(uT*6.+vS*2.)); gl_FragColor=vec4(vec3(1.,.42,.12)*a*.42*vK,1.); }' }), nT);
    const mT = new T.Matrix4(); H.torches.forEach(([x, y, z], i) => { mT.makeTranslation(x, y + 0.12, z); feu.setMatrixAt(i, mT); haT.setMatrixAt(i, mT); }); feu.frustumCulled = haT.frustumCulled = false; feu.renderOrder = 5; haT.renderOrder = 6; sc.add(feu, haT);
    const gB1 = new T.CylinderGeometry(0.075, 0.045, 0.75, 8); gB1.translate(0, -0.32, 0); const gB2 = new T.CylinderGeometry(0.19, 0.09, 0.2, 10); const mBois = matG({ tC: tex('planches'), couleur: [0.5, 0.42, 0.36] }); const bras = new T.InstancedMesh(gB1, mBois, nT), coupe = new T.InstancedMesh(gB2, mFer, nT); H.torches.forEach(([x, y, z], i) => { const m = Math.max(Math.abs(x), Math.abs(z)), dx = x < -21 ? 0 : Math.abs(x) === m ? Math.sign(x) : 0, dz = x < -21 ? -1 : dx ? 0 : Math.sign(z); mT.makeRotationFromEuler(new T.Euler(dz * -0.42, 0, dx * 0.42)); mT.setPosition(x + dx * 0.0, y - 0.05, z + dz * 0.0); bras.setMatrixAt(i, mT); mT.makeTranslation(x, y + 0.02, z); coupe.setMatrixAt(i, mT); }); bras.frustumCulled = coupe.frustumCulled = false; sc.add(bras, coupe);

    // --- poussières en suspension
    const nP = 420, pp = new Float32Array(nP * 3), ps = new Float32Array(nP); for (let i = 0; i < nP; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 17; pp[3 * i] = Math.cos(a) * r; pp[3 * i + 1] = Math.random() * 12; pp[3 * i + 2] = Math.sin(a) * r; ps[i] = Math.random(); }
    const gP = new T.BufferGeometry(); gP.setAttribute('position', new T.BufferAttribute(pp, 3)); gP.setAttribute('aS', new T.BufferAttribute(ps, 1)); const pous = new T.Points(gP, new T.ShaderMaterial({ uniforms: Object.assign({ uH: { value: 1080 } }, G), transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float aS; uniform float uT, uH; varying float vA; void main(){ vec3 p=position; p.y=mod(p.y-uT*(.05+.1*aS),12.); p.x+=.4*sin(uT*.2+aS*40.); p.z+=.4*cos(uT*.17+aS*70.); vec4 q=viewMatrix*vec4(p,1.); vA=(.35+.65*sin(uT*(.6+aS)+aS*90.))*smoothstep(0.,.6,p.y)*smoothstep(1.,3.,-q.z); gl_Position=projectionMatrix*q; gl_PointSize=clamp((.022+.03*aS)*uH/-q.z,1.,7.); }', fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.62,.75,1.)*max(0.,1.-d)*max(0.,vA)*.5,1.); }' })); pous.frustumCulled = false; sc.add(pous); S.poussieres = pous;

    // --- les quatre sols de l'arène : 64 dalles qui montent et descendent
    const gD1 = (seg) => { const g = new T.BoxGeometry(CASE, 1.7, CASE, seg, 1, seg); g.translate(0, -0.85, 0); return g; };
    const SOLS = { dalles: { mat: matG({ tC: tex('dalles'), tR: tex('dalles relief', { brut: 1 }), lisse: 0.55, couleur: [0.8, 0.84, 0.95], def: { MONDE: 1, GRANDES: 1 }, carte: 3.6 }), haut: SOL }, sable: { mat: matG({ tC: tex('sable'), tR: tex('sable relief', { brut: 1 }), relief: 1.3, def: { MONDE: 1, SABLE: 1 }, carte: 1.9, gain: 1.05, couleur: [0.80, 0.86, 0.96] }), haut: 0, seg: 9 }, echecs: { mat: matG({ tC: tex('marbre'), lisse: 0.9, def: { MARBRE: 1 }, gain: 1.05 }), haut: 0 }, pierre: { mat: matG({ tC: tex('dalles sombres'), tR: tex('dalles sombres relief', { brut: 1 }), relief: 1.1, lisse: 0.45, couleur: [0.95, 0.9, 0.95], def: { MONDE: 1, GRANDES: 1 }, carte: 3.2 }), haut: 0 } };
    S.sols = SOLS; const place = new T.Matrix4(), qe = new T.Quaternion(), eu = new T.Euler(), ve = new T.Vector3(), un = new T.Vector3(1, 1, 1);
    for (const k in SOLS) { const s = SOLS[k]; s.mesh = new T.InstancedMesh(gD1(s.seg || 1), s.mat, 64); s.mesh.frustumCulled = false; s.h = new Float32Array(64).fill(s.haut - 6); s.inc = new Float32Array(64); sc.add(s.mesh); s.mesh.visible = false; s.poser = () => { for (let i = 0; i < 64; i++) { const x = -ARENE + CASE * (i % 8 + 0.5), z = -ARENE + CASE * ((i / 8 | 0) + 0.5), t = s.inc[i]; eu.set(t * Math.sin(i * 7.3), 0, t * Math.cos(i * 3.1)); place.compose(ve.set(x, s.h[i], z), qe.setFromEuler(eu), un); s.mesh.setMatrixAt(i, place); } s.mesh.instanceMatrix.needsUpdate = true; }; }
    /** Montre un sol d'un coup */
    S.poserSol = (nom) => { S.anims = S.anims.filter(a => !a.sol); for (const k in SOLS) { const s = SOLS[k]; s.mesh.visible = k === nom; s.h.fill(k === nom ? s.haut : s.haut - 6); s.inc.fill(0); s.poser(); } S.sol = nom; S.bord(nom !== 'dalles', 0); };
    /** Transforme l'arène : les dalles en place s'enfoncent par vagues, les nouvelles montent. o = { duree, centre, choc(i, x, z) } ; rend la durée totale */
    S.changerSol = (nom, o) => {
      o = o || {}; const A = SOLS[S.sol], B = SOLS[nom], D = o.duree || 3.6, c = o.centre || [0, 0]; B.mesh.visible = true; S.sol = nom; let maxi = 0; const ret = new Float32Array(64), fait = new Uint8Array(64); for (let i = 0; i < 64; i++) { const x = -ARENE + CASE * (i % 8 + 0.5), z = -ARENE + CASE * ((i / 8 | 0) + 0.5); ret[i] = Math.hypot(x - c[0], z - c[1]) * 0.075 + Math.random() * 0.16; maxi = Math.max(maxi, ret[i]); }
      const ch = 0.95, mo = 1.25, k = D / (maxi + ch + mo * 0.75 + 0.05); S.bord(nom !== 'dalles', D * 0.8);
      S.anims.push({ sol: 1, t: 0, f(t) { t /= k; for (let i = 0; i < 64; i++) { const u = cl((t - ret[i]) / ch, 0, 1), v = cl((t - ret[i] - ch * 0.55) / mo, 0, 1); A.h[i] = A.haut - 0.10 * Math.sin(Math.min(1, u * 5) * Math.PI) * (u < 0.2 ? -1 : 0) - 6 * u * u * u; A.inc[i] = 0.10 * Math.sin(u * Math.PI); const e = 1 - Math.pow(1 - v, 3), re = v > 0.72 ? Math.sin((v - 0.72) / 0.28 * Math.PI) * 0.10 : 0; B.h[i] = B.haut - 5.5 * (1 - e) + re * (1 - v) * 2; B.inc[i] = 0.12 * (1 - e) * Math.sin(v * 6); if (!fait[i] && v > 0.7) { fait[i] = 1; if (o.choc) o.choc(i, -ARENE + CASE * (i % 8 + 0.5), -ARENE + CASE * ((i / 8 | 0) + 0.5)); } } A.poser(); B.poser(); const fin = t > maxi + ch * 0.55 + mo; if (fin) { A.mesh.visible = A === B; B.h.fill(B.haut); B.inc.fill(0); B.poser(); } return fin; } });
      return D;
    };
    // margelle de l'arène, avec un filet de lune
    const gBo = []; const mBo = matG({ tC: tex('pierre'), tR: tex('pierre relief', { brut: 1 }), relief: 0.6, couleur: [0.8, 0.82, 0.92], lisse: 0.3, def: { MONDE: 1, BORD: 1 }, carte: 2.2 }); S.bordMat = mBo; const gMar = new T.Group(); for (const [x, z, w, d] of [[0, -14.225, 28.9, 0.45], [0, 14.225, 28.9, 0.45], [-14.225, 0, 0.45, 28], [14.225, 0, 0.45, 28]]) { const g = new T.BoxGeometry(w, 0.75, d); const m = new T.Mesh(g, mBo); m.position.set(x, -0.345, z); gMar.add(m); } sc.add(gMar); S.bordG = gMar; let bordY = -0.8;
    S.bord = (oui, d) => { const y1 = oui ? 0 : -0.478, y0 = bordY; if (!d) { bordY = y1; gMar.position.y = y1; mBo.uniforms.uEmis.value = oui ? 0.5 : 0; return; } S.anims.push({ t: 0, f(t) { const u = doux(t / d); bordY = lerp(y0, y1, u); gMar.position.y = bordY; mBo.uniforms.uEmis.value = lerp(mBo.uniforms.uEmis.value, oui ? 0.5 : 0, 0.08); return u >= 1; } }); };
    // fond de la fosse, sous les dalles
    const fosse = new T.Mesh(new T.PlaneGeometry(29, 29), new T.ShaderMaterial({ uniforms: G, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float uT; void main(){ float d=length(vU-.5); vec3 c=vec3(.02,.05,.14)*(1.2-d)*(.8+.2*sin(uT*1.5+d*20.)); gl_FragColor=vec4(pow(c,vec3(.6)),1.); }' })); fosse.rotation.x = -Math.PI / 2; fosse.position.y = -4.2; sc.add(fosse); S.fosse = fosse;

    // --- ombres douces au sol (taches) pour les personnages et les objets
    const nO = 80, taches = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 vU; varying float vK; attribute float aK; void main(){ vU=uv; vK=aK; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; varying float vK; void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),1.5)*vK; gl_FragColor=vec4(.01,.012,.03,a); }' }), nO); taches.frustumCulled = false; taches.renderOrder = 1; const aK = new T.InstancedBufferAttribute(new Float32Array(nO), 1); taches.geometry.setAttribute('aK', aK); sc.add(taches); let kO = 0; const rx = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), vs = new T.Vector3();
    S.tache = (x, y, z, r, k) => { if (kO >= nO) return; place.compose(ve.set(x, y + 0.035, z), rx, vs.set(r * 2, r * 2, 1)); taches.setMatrixAt(kO, place); aK.array[kO] = k; kO++; };

    // --- particules : quelques centaines de petites images qui se placent face à la caméra
    const nQ = 700, gQ = new T.PlaneGeometry(1, 1), part = new T.InstancedMesh(gQ, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 aC; attribute vec4 aF; varying vec4 vC; varying vec4 vF; varying vec2 vU; void main(){ vC=aC; vF=aF; vU=uv; vec4 q=viewMatrix*vec4(instanceMatrix[3].xyz,1.); float s=instanceMatrix[0][0], a=aF.y; vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*vec2(s,s*aF.w)); q.xy+=p; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform float uT; varying vec4 vC; varying vec4 vF; varying vec2 vU; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); } void main(){ vec2 p=vU*2.-1.; float d=length(p), a; if(vF.x<.5){ float n=br(p*1.7+vF.z*30.)*.7+br(p*4.+vF.z*70.)*.3; a=smoothstep(1.,.2,d+n*.55-.2)*vC.a; gl_FragColor=vec4(vC.rgb*a,a); } else if(vF.x<1.5){ a=pow(max(0.,1.-d),2.2)*vC.a; gl_FragColor=vec4(vC.rgb*a*1.6,0.); } else { a=smoothstep(1.,.0,abs(p.x))*smoothstep(1.,.3,abs(p.y))*vC.a; gl_FragColor=vec4(vC.rgb*a*1.8,0.); } }' }), nQ); part.frustumCulled = false; part.renderOrder = 9; const aC = new T.InstancedBufferAttribute(new Float32Array(nQ * 4), 4), aF = new T.InstancedBufferAttribute(new Float32Array(nQ * 4), 4); part.geometry.setAttribute('aC', aC); part.geometry.setAttribute('aF', aF); aC.setUsage(T.DynamicDrawUsage); aF.setUsage(T.DynamicDrawUsage); sc.add(part); let PQ = [];
    /** type : 'fumee', 'lueur', 'trait' ; o = { n, v (vitesse), dv, g (gravité), vie, r (taille), dr (grandit), c [r,g,b], a, disp (dispersion), monte, frein } */
    S.emettre = (type, x, y, z, o) => { o = o || {}; for (let i = 0; i < (o.n || 1); i++) { if (PQ.length >= nQ) PQ.shift(); const an = Math.random() * 6.283, v = (o.v || 0) * (0.35 + Math.random() * 0.8), el = o.plat ? 0.12 : Math.random(), D = o.disp || 0; PQ.push({ t: 0, type: type === 'fumee' ? 0 : type === 'lueur' ? 1 : 2, x: x + (Math.random() - 0.5) * D, y: y + (Math.random() - 0.5) * D * (o.dispY === undefined ? 1 : o.dispY), z: z + (Math.random() - 0.5) * D, vx: Math.cos(an) * v + (o.dx || 0), vy: (o.monte || 0) + v * el * (o.haut === undefined ? 1 : o.haut), vz: Math.sin(an) * v + (o.dz || 0), g: o.g || 0, vie: (o.vie || 0.8) * (0.7 + Math.random() * 0.6), r: (o.r || 0.3) * (0.6 + Math.random() * 0.8), dr: o.dr || 0, c: o.c || [1, 1, 1], a: o.a === undefined ? 1 : o.a, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.2, gr: Math.random(), frein: o.frein || 0, cible: o.cible, all: o.all || 1 }); } };
    function majPart(dt) {
      let k = 0; for (const p of PQ) { p.t += dt; if (p.t >= p.vie) continue; if (p.cible) { const f = cl(p.t / p.vie, 0, 1) * 9 * dt; p.vx += (p.cible.x - p.x) * f; p.vy += (p.cible.y - p.y) * f; p.vz += (p.cible.z - p.z) * f; } p.vy -= p.g * dt; const fr = Math.max(0, 1 - p.frein * dt); p.vx *= fr; p.vy *= fr; p.vz *= fr; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g > 0 && p.y < 0.02) { p.y = 0.02; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; } p.rot += p.vr * dt; const u = p.t / p.vie, s = p.r * (1 + p.dr * u), a = p.a * Math.min(1, u * 9) * (1 - u) * (p.type ? 1 : 1);
        if (p.type === 2) { const e = cam.matrixWorldInverse.elements, vx = e[0] * p.vx + e[4] * p.vy + e[8] * p.vz, vy = e[1] * p.vx + e[5] * p.vy + e[9] * p.vz; p.rot = Math.atan2(-vx, vy); }
        place.makeScale(s, s, s); place.setPosition(p.x, p.y, p.z); part.setMatrixAt(k, place); aC.array.set([p.c[0], p.c[1], p.c[2], a], 4 * k); aF.array.set([p.type, p.rot, p.gr, p.all], 4 * k); k++; }
      PQ = PQ.filter(p => p.t < p.vie); part.count = k; part.visible = k > 0; if (k) { part.instanceMatrix.needsUpdate = true; aC.needsUpdate = aF.needsUpdate = true; }
    }
    S.viderParticules = () => { PQ = []; };
    // --- anneaux au sol (onde de choc, onde de la boîte, cible)
    const anneaux = []; const gA1 = new T.PlaneGeometry(2, 2); gA1.rotateX(-Math.PI / 2);
    S.anneau = (x, z, o) => { const m = new T.Mesh(gA1, new T.ShaderMaterial({ uniforms: { uR: { value: 0.1 }, uE: { value: o.e || 0.12 }, uC: { value: new T.Vector3(...(o.c || [0.6, 0.8, 1.4])) }, uA: { value: 1 }, uT: G.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float uE,uA,uT; uniform vec3 uC; void main(){ float d=length(vU); float an=atan(vU.y,vU.x); float r=smoothstep(1.,1.-uE,d)*smoothstep(1.-uE*2.6,1.-uE,d); float t=smoothstep(1.,.2,d)*.12; float m=.75+.25*sin(an*24.+uT*3.); gl_FragColor=vec4(uC*(r*m+t*step(d,1.))*uA,1.); }' })); m.position.set(x, (o.y === undefined ? 0.06 : o.y), z); m.scale.set(0.1, 1, 0.1); m.renderOrder = 4; sc.add(m); const A = Object.assign({ m, t: 0, x, z, r: 0, rayon: 6, duree: 0.8, fini: false }, o); anneaux.push(A); return A; };
    function majAnneaux(dt) { for (const a of anneaux) { a.t += dt; const u = cl(a.t / a.duree, 0, 1); a.rp = a.r; a.r = a.lineaire ? a.rayon * u : a.fixe ? a.rayon : a.rayon * (1 - Math.pow(1 - u, 2.2)); a.m.scale.set(Math.max(0.05, a.r), 1, Math.max(0.05, a.r)); a.m.material.uniforms.uA.value = a.fixe ? 0.55 + 0.45 * Math.sin(a.t * 14) : Math.min(1, (1 - u) * 2.2); if (a.suivre) { a.m.position.x = a.x = a.suivre.x; a.m.position.z = a.z = a.suivre.z; } if (u >= 1) { a.fini = true; sc.remove(a.m); a.m.material.dispose(); } } for (let i = anneaux.length - 1; i >= 0; i--) if (anneaux[i].fini) anneaux.splice(i, 1); }
    S.oterAnneaux = () => { for (const a of anneaux) { a.fini = true; sc.remove(a.m); } anneaux.length = 0; };

    // --- carte d'ombre
    const cO = new T.OrthographicCamera(-17.5, 17.5, 17.5, -17.5, 1, 60), dO = new T.Vector3(-0.38, 1, -0.5).normalize(); cO.position.copy(dO).multiplyScalar(30); cO.lookAt(0, 0, 0); cO.updateMatrixWorld(); const rO = new T.WebGLRenderTarget(1536, 1536, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true }); rO.depthTexture = new T.DepthTexture(1536, 1536, T.UnsignedIntType); G.tOmbre.value = rO.depthTexture; S.camO = cO; S.yawOmbre = Math.atan2(dO.x, dO.z);
    /** Centre la carte d'ombre (couloir ou arène) */
    S.centrerOmbre = (x, z) => { cO.position.set(x + dO.x * 30, dO.y * 30, z + dO.z * 30); cO.updateMatrixWorld(); }; 
    function rendreOmbre() { cO.updateMatrixWorld(); cO.matrixWorldInverse.copy(cO.matrixWorld).invert(); G.mOmbre.value.multiplyMatrices(cO.projectionMatrix, cO.matrixWorldInverse); for (const [m, o] of S.liens || []) { m.updateWorldMatrix(true, false); let v = m.visible, p = m.parent; while (p && v) { v = p.visible; p = p.parent; } o.visible = v; o.matrix.copy(m.matrixWorld); o.matrixWorld.copy(m.matrixWorld); } R.setRenderTarget(rO); R.clear(); R.render(scO, cO); R.setRenderTarget(null); }

    // ------------------------------------------------------------ personnages
    S.pantins = []; S.ajouterPantin = (p) => { sc.add(p.objet); scO.add(p.ombre); p.yawOmbre = S.yawOmbre; p.objet.renderOrder = 2; S.pantins.push(p); return p; }; S.oterPantin = (p) => { sc.remove(p.objet); scO.remove(p.ombre); S.pantins = S.pantins.filter(q => q !== p); p.dispose(); };
    const vD = new T.Vector3(), vD2 = new T.Vector3();
    function eclairerPantins(dt) {
      kO = 0; const e = cam.matrixWorldInverse.elements; for (const p of S.pantins) {
        if (!p.visible) continue; let l, t, dx, dz; const gal = S.eclairGalerie && S.eclairGalerie(p.pos.x, p.pos.y + 1, p.pos.z);
        if (gal) { l = 0.16; t = gal.t; dx = gal.dx; dz = gal.dz; } else { const s = S.sonde(p.pos.x, p.pos.z), d = Math.hypot(p.pos.x + 17, p.pos.z), fr = doux((G.uFeux.value - d) / 7); l = s.l * G.uLune.value * 1.5; t = s.t * fr * G.uFeuxDirect.value; dx = s.dx; dz = s.dz; }
        const c = [0.20 + 0.42 * Math.min(l, 2.4) * 0.70 + t * 1.55, 0.225 + 0.42 * Math.min(l, 2.4) * 0.82 + t * 0.98, 0.31 + 0.42 * Math.min(l, 2.4) * 1.08 + t * 0.55].map((v, i) => Math.min(1.22, Math.pow(v * 1.05, 0.62) * (p.clarte || 1)));
        const k = p.neuf ? 1 : cl(dt * 5, 0, 1); p.neuf = true; if (!p.eclaire0) { p.eclaire0 = true; p.U.uLum.value.set(...c); } p.U.uLum.value.lerp(vD.set(...c), k);
        vD.set(dx, 0.35, dz); const sx = e[0] * vD.x + e[4] * vD.y + e[8] * vD.z, sz = e[2] * vD.x + e[6] * vD.y + e[10] * vD.z; p.U.uDir.value.lerp(vD2.set(cl(sx * 1.1, -1, 1), 0.35, 0), k);
        if (p.U.uVif) { let vr = 0, vg = 0, vb = 0, vx = 0, vy = 0; for (let i = 0; i < 4; i++) { const q = G.uVifP.value[i], w = q.w; if (w <= 0) continue; const ax = q.x - p.pos.x, ay = q.y - p.pos.y - 1, az = q.z - p.pos.z, r2 = ax * ax + ay * ay + az * az, f = w / (1 + r2 * 0.55), cc = G.uVifC.value[i]; vr += cc.x * f; vg += cc.y * f; vb += cc.z * f; const d1 = Math.sqrt(r2) + 0.01; vx += (e[0] * ax + e[4] * ay + e[8] * az) / d1 * f; vy += ay / d1 * f; } const m = (v) => Math.pow(v * 0.45, 0.75); p.U.uVif.value.set(m(vr), m(vg), m(vb)); const n = Math.hypot(vx, vy) || 1; p.U.uVifD.value.set(vx / n, vy / n);
          const der = cl(0.45 - sz, 0, 1); p.U.uLise.value.set(sx > 0 ? 2.2 : -2.2, -1.6, (p.liseK === undefined ? 1 : p.liseK) * (0.10 + 0.34 * der), 0); p.U.uLiseC.value.lerp(vD.set(0.30 + t * 1.1, 0.36 + t * 0.62, 0.52 + t * 0.30), k); }
        const y = p.solY === undefined ? 0 : p.solY; if (p.U.uEsprit.value < 0.5 && !p.sansTache) S.tache(p.pos.x, y, p.pos.z, 0.62 * p.taille / 1.8 * (1 + Math.max(0, p.pos.y - y) * 0.3), 0.62 * p.U.uOpac.value * Math.max(0, 1 - (p.pos.y - y) / 3.5)); }
      for (const f of S.tachesFixes || []) if (!f.si || f.si()) S.tache(f.x, f.y || 0, f.z, f.r, f.k); }
    // ------------------------------------------------------------ lumières vives : quatre lampes mobiles (chat, miroir, esprit, chocs)
    const VIFS = [];
    /** o = { x, y, z ou suivre(v), c [r,g,b], k, vie (s, facultatif) } ; rend l'objet, à éteindre par .fin = true */
    S.vif = (o) => { const v = Object.assign({ x: 0, y: 1, z: 0, c: [1, 1, 1], k: 1, t: 0 }, o); VIFS.push(v); return v; };
    function majVifs(dt) { for (const v of VIFS) { v.t += dt; if (v.suivre) v.suivre(v); v.f = v.k * (v.vie ? Math.pow(Math.max(0, 1 - v.t / v.vie), 1.6) : 1); if (v.vie && v.t >= v.vie) v.fin = true; } for (let i = VIFS.length - 1; i >= 0; i--) if (VIFS[i].fin) VIFS.splice(i, 1); const L = VIFS.length > 4 ? VIFS.slice().sort((a, b) => b.f - a.f) : VIFS; for (let i = 0; i < 4; i++) { const v = L[i], P = G.uVifP.value[i]; if (v && v.f > 0.001) { P.set(v.x, v.y, v.z, v.f); G.uVifC.value[i].set(...v.c); } else P.w = 0; } }
    S.oterVifs = () => { VIFS.length = 0; };
    // ------------------------------------------------------------ image
    S.dim = (w, h) => { S.w = w; S.h = h; R.setPixelRatio(1); R.setSize(Math.round(w * S.qualite), Math.round(h * S.qualite), false); cam.aspect = w / h; cam.updateProjectionMatrix(); pous.material.uniforms.uH.value = h * S.qualite; };
    S.maj = (dt) => { S.temps += dt; G.uT.value += dt; if (S.majGaleries) S.majGaleries(dt); majVifs(dt); for (const a of S.anims) { a.t += dt; a.fin = a.f(a.t); } S.anims = S.anims.filter(a => !a.fin); majPart(dt); majAnneaux(dt); };
    /** Prépare la carte graphique à l'avance (niveau chargé derrière une vidéo) : compile, envoie les textures une par une, puis une image complète que personne ne voit */
    S.chauffer = async () => {
      const souffle = () => new Promise(r => setTimeout(r, 8)), vus = new Set();
      try { await Promise.race([R.compileAsync(sc, cam), new Promise(r => setTimeout(r, 9000))]); } catch (e) { /* compilé au premier rendu */ }
      const lot = []; sc.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m.uniforms || {}).map(u => u && u.value), ...Object.values(m)]) if (v && v.isTexture && !v.isRenderTargetTexture && v.image && !vus.has(v)) { vus.add(v); lot.push(v); } });
      for (const t of lot) { try { R.initTexture(t); } catch (e) { /* envoyée au premier rendu */ } await souffle(); }
      const etat = []; sc.traverse(o => { etat.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
      try { cam.updateMatrixWorld(); R.clear(); R.render(sc, cam); } catch (e) { /* rien : le niveau démarre quand même */ }
      for (const [o, v, f] of etat) { o.visible = v; o.frustumCulled = f; } R.clear(); await souffle();
    };
    S.rendre = () => { cam.updateMatrixWorld(); eclairerPantins(S.dtR || 0.016); taches.count = kO; taches.instanceMatrix.needsUpdate = true; aK.needsUpdate = true; if (G.uOmbreK.value > 0) rendreOmbre(); R.clear(); R.render(sc, cam); };
    /** place à l'écran (1920 × 1080) d'un point du monde */
    S.ecran = (v) => { vD.copy(v).project(cam); return { x: (vD.x * 0.5 + 0.5) * 1920, y: (-vD.y * 0.5 + 0.5) * 1080, devant: vD.z < 1 }; };
    S.outils = { COMMUN, ECLAIRE, FSB, VB, matB, matG, paire, ajoute, groupe, tex, plat, octets, H, gF, sc, scO, matO, halo }; S.poserSol('dalles'); S.paire = paire; if (window.GALERIES25) GALERIES25.creer(S); S.mats = { mFer, mBois, mPorte }; return S;
  }
  window.SCENE25 = { creer, SOL, ARENE, CASE };
})();
