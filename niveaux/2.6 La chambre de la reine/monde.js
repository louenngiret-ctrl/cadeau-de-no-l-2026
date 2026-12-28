/* =====================================================================
   NIVEAU 2.6 · le monde en 3D
   Chaque lieu (couloir, salle d'armes, cachots…) a été construit et éclairé d'avance
   (outils/niveau 2.6/) : trois familles de lumière par lieu, réglables en jeu, aucune
   lampe calculée en temps réel, donc fluide même sur une petite carte graphique.
     S = MONDE26.creer(toile, IMG) ; S.poserLieu(nom, x, y, z) ; S.montrer(['couloir']) ;
     S.lumiere('couloir', 0, 1, 2) règle la famille 0 à 1 en 2 secondes ; S.maj(dt) ; S.rendre()
   Repère : x vers la gauche de l'image (le sens de la marche), y vers le haut, z vers le fond.
   ===================================================================== */
(function () {
  'use strict';
  const T = THREE, cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, NV = 6, PI = Math.PI;
  const octets = (b64) => { if (typeof b64 !== 'string') return b64; const b = atob(b64), n = b.length, t = new Uint8Array(n); for (let i = 0; i < n; i++) t[i] = b.charCodeAt(i); return t.buffer; };
  const KIT = 'assets/La chambre de la reine/', K25 = 'assets/Le miroir de la Lune/', K35 = 'assets/L\'arbre et la bibliothèque/';
  // matière : [fichier, dossier, taille d'un carreau en mètres, relief, brillance]
  const TUILES = { mur: ['mur', K25, 2.6, 1.2, 0.1], pierre: ['pierre', K25, 2.2, 1, 0.12], dalles: ['dalles', K25, 3.6, 1, 0.8], 'dalles sombres': ['dalles sombres', K25, 3.2, 1, 0.6], planches: ['planches', K25, 1.6, 1, 0.12],
    parquet: ['parquet', K35, 2, 1, 0.45], velours: ['velours', K35, 1, 0.8, 0.05], jacquard: ['jacquard', K35, 1, 0.8, 0.08], 'vieux bois': ['vieux bois', K35, 1.2, 1, 0.25], tranches: ['tranches', K35, 1, 1, 0.08], cuir: ['cuir', K35, 1, 1, 0.3] };
  const LISSES = { dorure: 1.0, damas: 0.14, courtepointe: 0.22, fourrure: 0.04, 'dalles de pierre': 0.3, marbre: 1.1, tomettes: 0.4, 'métal rouillé': 0.9, pavés: 0.25, 'ardoises de toit': 0.25, 'bois médiéval': 0.15 };
  const COMMUN = `uniform vec3 cBrume; uniform float uT, uBrume; uniform vec4 uVifP[${NV}]; uniform vec3 uVifC[${NV}];
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  vec3 vifs(vec3 p, vec3 n){ vec3 s=vec3(0.); for(int i=0;i<${NV};i++){ float k=uVifP[i].w; if(k<=0.) continue; vec3 d=uVifP[i].xyz-p; float r2=dot(d,d); s+=uVifC[i]*k*(max(dot(n,d)/sqrt(r2+1e-4),0.)*.85+.15)/(1.+r2*.55); } return s; }
  vec3 brume(vec3 c, vec3 p){ float d=distance(p,cameraPosition); return mix(c,cBrume,1.-exp(-max(0.,d-14.)*uBrume)); }`;
  const VS = `attribute vec2 aW; attribute vec3 aC; uniform vec3 uLo, uEt; uniform float uUs; varying vec3 vP, vN, vL; varying vec2 vU, vW; void main(){ vec4 w=modelMatrix*vec4(uLo+position*uEt,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vU=uv*uUs; vW=aW; vL=aC; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const FS = `uniform float uRG; varying vec3 vP, vN, vL; varying vec2 vU, vW; uniform sampler2D tC, tR, tL; uniform vec3 uF[3], uTeinte; uniform float uRelief, uLisse, uEmis, uMetal; uniform vec4 uTC[8]; uniform vec3 uLueur;
  vec3 normale(vec3 n, vec2 uv, out float rug){ vec3 r=texture2D(tR,uv).rgb; rug=r.b; vec2 q=(r.xy*2.-1.)*uRelief*uRG; vec3 a=dFdx(vP), b=dFdy(vP); vec2 c=dFdx(uv), d=dFdy(uv); vec3 p=cross(b,n), s=cross(n,a); vec3 t=p*c.x+s*d.x, bt=p*c.y+s*d.y; float m=inversesqrt(max(max(dot(t,t),dot(bt,bt)),1e-12)); return normalize(t*m*q.x+bt*m*q.y+n*sqrt(max(.05,1.-dot(q,q)))); }
  void main(){ vec3 g=normalize(gl_FrontFacing?vN:-vN);
    #ifdef ARCHI
    vec3 l=texture2D(tL,vW).rgb+(h2(gl_FragCoord.xy)-.5)*.006; l=max(l,0.);
    #else
    vec3 l=vL;
    #endif
    l*=l; vec3 lum=uF[0]*l.x+uF[1]*l.y+uF[2]*l.z; vec4 t=texture2D(tC,vU);
    #ifndef ARCHI
    { float m=max(lum.r,max(lum.g,lum.b)); if(m>.9) lum*=(.9+(m-.9)/(1.+(m-.9)*.9))/m; }
    #endif
    #ifdef ALPHA
    if(t.a<.5) discard;
    #endif
    vec3 al=t.rgb*uTeinte, n=g; float rug=.8, spec=0.; vec3 v=normalize(cameraPosition-vP), som=vec3(0.); float pds=.0001;
    #ifdef ARCHI
    n=normale(g,vU,rug); al*=mix(.80,1.12,br(vP.xz*.55+vP.y*.4)*.6+br(vP.xy*1.7+vP.z)*.4);
    #endif
    for(int i=0;i<8;i++){ float k=uTC[i].w; if(k<=0.) continue; vec3 d=uTC[i].xyz-vP; float r2=dot(d,d); if(r2>160.) continue; vec3 u=d*inversesqrt(r2+1e-4); float f=k/(1.+r2)*max(dot(g,u)+.15,0.); som+=u*f; pds+=f; if(uLisse+uMetal>.01){ vec3 h=normalize(v+u); spec+=f*pow(max(dot(n,h),0.),mix(70.,10.,rug)); } }
    #ifdef ARCHI
    { float F=length(som)/pds; vec3 u=normalize(som+g*.0002); float q=clamp(dot(n,u)/max(dot(g,u),.32),0.,2.2); lum*=mix(1.,q,.85*F*step(.001,pds-.0001)); lum*=mix(1.,.55+.45*max(dot(n,g),0.),.5); }
    #endif
    vec3 c=al*lum+al*vifs(vP,n); c+=(uLisse*(1.-rug)*vec3(1.)+uMetal*al*3.)*spec*uF[0]*1.4;
    float fre=pow(1.-max(dot(n,v),0.),4.); c+=lum*fre*(uLisse*.35*(1.-rug)+uMetal*.5*al); c+=al*uEmis+uLueur; gl_FragColor=vec4(brume(c,vP),1.); }`;

  function creer(toile, RACINE, o) {
    o = o || {}; const R = new T.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: !!window.TEST26 }); R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.autoClear = false; R.info.autoReset = false;
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, 0.12, 900), S = { R, scene: sc, cam, T, qualite: 1, anims: [], temps: 0, lieux: {}, vus: [] };
    const G = (S.G = { uT: { value: 0 }, uRG: { value: 1 }, uBrume: { value: 0.006 }, cBrume: { value: new T.Vector3(0.006, 0.010, 0.018) }, uVifP: { value: Array.from({ length: NV }, () => new T.Vector4(0, -50, 0, 0)) }, uVifC: { value: Array.from({ length: NV }, () => new T.Vector3()) } }); S.uExpo = { value: 1.5 };
    // ------------------------------------------------------------ textures
    const TX = {}, VER = () => '?v=' + J2D.VERSION, FILE = []; let enCours = 0;
    // images encore attendues pour ce qu'on voit (celles demandées d'avance pour plus loin ne comptent pas)
    Object.defineProperty(S, 'nCharge', { get: () => { let n = 0; for (const k in TX) if (!TX[k].pret && !TX[k].rate && !TX[k].loin) n++; return n; } });
    // dix téléchargements à la fois, les plus urgents d'abord ; une image qui rate est redemandée, jusqu'à huit fois
    const suivante = () => { while (enCours < 10 && FILE.length) { let i = FILE.findIndex(t => !t.loin); if (i < 0) i = 0; const t = FILE.splice(i, 1)[0], im = new Image(); enCours++; t.im = im; const fini = () => { enCours--; suivante(); }; im.onload = () => { t.image = im; t.needsUpdate = true; t.pret = true; fini(); }; im.onerror = () => { t.essais = (t.essais || 0) + 1; if (t.essais < 8) setTimeout(() => { FILE.push(t); suivante(); }, 400 * t.essais); else { t.rate = true; console.error('image absente : ' + t.chemin); } fini(); }; const u = chercher(t.chemin); im.src = t.essais && !u.startsWith('data:') && !u.startsWith('blob:') ? u + '&essai=' + t.essais : u; } };
    const chercher = (chemin) => (window.PAQUET && PAQUET[chemin]) || RACINE + chemin.split('/').map(encodeURIComponent).join('/') + VER();
    S.chercher = chercher;
    /** Texture chargée à la demande ; o.brut : données (relief, lumière), o.serre : pas de répétition, o.droit : image à l'endroit */
    const tex = (S.tex = (chemin, q) => { q = q || {}; const cle = chemin + (q.brut ? '|b' : '') + (q.serre ? '|s' : '') + (q.droit ? '|d' : ''); if (TX[cle]) { if (!S.auLoin) TX[cle].loin = false; return TX[cle]; } const t = new T.Texture(); t.colorSpace = q.brut ? T.NoColorSpace : T.SRGBColorSpace; t.wrapS = t.wrapT = q.serre ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = q.aniso || 6; t.minFilter = q.net ? T.LinearFilter : T.LinearMipmapLinearFilter; t.generateMipmaps = !q.net; t.flipY = q.droit !== undefined ? q.droit : true; t.chemin = chemin; t.loin = !!S.auLoin; TX[cle] = t; FILE.push(t); suivante(); return t; });
    const uni = (r, g, b, a) => { const t = new T.DataTexture(new Uint8Array([r, g, b, a === undefined ? 255 : a]), 1, 1); t.needsUpdate = true; return t; }, plat = uni(128, 128, 200), blanc = uni(255, 255, 255); S.blanc = blanc; S.plat = plat;
    // ------------------------------------------------------------ les lieux
    const vide8 = () => Array.from({ length: 8 }, () => new T.Vector4(0, -90, 0, 0));
    /** Pose un lieu dans le monde (le maillage n'est créé qu'au premier affichage) */
    S.poserLieu = (nom, x, y, z) => { const L = LIEUX26[nom]; if (!L) throw new Error('lieu absent : ' + nom); const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); g.visible = false; sc.add(g); const Q = (S.lieux[nom] = { nom, tete: L.tete, g, x: x || 0, y: y || 0, z: z || 0, lots: {}, pret: false, fam: [0, 1, 2].map(k => ({ k: 1, but: 1, v: 1, c: [1, 1, 1], tremble: k === 0 ? 1 : 0 })), uF: { value: [new T.Vector3(), new T.Vector3(), new T.Vector3()] }, uTC: { value: vide8() }, cote: true, gain: 1, feux: {} }); return Q; };
    S.couleurs = { feu: [1.0, 0.56, 0.22], lune: [0.50, 0.66, 1.0], jour: [1.0, 0.72, 0.46], blanc: [1, 1, 1] };
    /** Règle une famille de lumière : intensité k (1 = telle que calculée), durée, couleur */
    S.lumiere = (nom, f, k, duree, couleur) => { const F = S.lieux[nom].fam[f]; F.but = k; F.v = duree ? Math.abs(k - F.k) / duree : 1e9; if (!duree) F.k = k; if (couleur) F.c = couleur; };
    S.lot = (nom, g) => S.lieux[nom].lots[g];
    const TON = { 'chambre|métal rouillé': [0.10, 0.10, 0.12], 'ascenseurs|métal rouillé': [0.66, 0.80, 1.25] };
    function matiere(Q, l, s) {
      const d = {}, u = Object.assign({ tC: { value: blanc }, tR: { value: plat }, tL: { value: blanc }, uF: { value: l.uFl }, uTeinte: { value: new T.Vector3(...s.teinte.map((v, i) => v * (TON[Q.nom + '|' + s.tuile] || [1, 1, 1])[i])) }, uRelief: { value: 1 }, uLisse: { value: 0 }, uMetal: { value: 0 }, uEmis: { value: 0 }, uLueur: { value: new T.Vector3() }, uTC: Q.uTC, uLo: { value: new T.Vector3(...l.lo) }, uEt: { value: new T.Vector3(l.hi[0] - l.lo[0], l.hi[1] - l.lo[1], l.hi[2] - l.lo[2]) }, uUs: { value: l.us } }, G);
      if (l.genre === 'archi') { d.ARCHI = 1; const t = TUILES[s.tuile] || [s.tuile, KIT, 2, 1, LISSES[s.tuile] || 0.08]; u.tC.value = tex(t[1] + t[0] + '.webp', { droit: true }); u.tR.value = tex(t[1] + t[0] + ' relief.webp', { brut: 1, droit: true }); u.uRelief.value = t[3]; u.uLisse.value = t[4]; u.tL.value = tex(KIT + 'lumiere ' + Q.nom + (l.g ? ' ' + l.g : '') + '.webp', { brut: 1, serre: 1, net: 1, droit: true }); }
      else { if (s.tex) u.tC.value = tex(KIT + 'objet ' + s.tex + '.webp', { droit: true }); u.uMetal.value = s.metal ? 0.55 : 0; u.uLisse.value = 0.10; if (s.alpha) d.ALPHA = 1; }
      return new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: COMMUN + FS, defines: d, side: l.genre === 'archi' ? T.FrontSide : T.DoubleSide });
    }
    /** Demande d'avance les images d'un lieu, pour ne pas les attendre au moment d'y entrer */
    S.precharger = (nom) => { const Q = S.lieux[nom]; if (!Q || Q.pret || Q.precharge) return; Q.precharge = true; S.auLoin = true; for (const l of Q.tete.lots) { l.uFl = l.uFl || [new T.Vector3(), new T.Vector3(), new T.Vector3()]; for (const s of l.sub) matiere(Q, l, s).dispose(); } S.auLoin = false; };
    /** Fabrique les maillages d'un lieu (à faire pendant un noir) */
    S.preparer = (nom) => {
      const Q = S.lieux[nom]; if (Q.pret) return Q; Q.pret = true; const D = octets(LIEUX26[nom].donnees), t = Q.tete;
      for (const l of t.lots) {
        l.uFl = [new T.Vector3(), new T.Vector3(), new T.Vector3()]; const M = l.genre === 'archi' ? t.lum[l.g] : l.M, ext = { position: new T.BufferAttribute(new Uint16Array(D, l.p, l.n * 4), 4, true), normal: new T.BufferAttribute(new Int8Array(D, l.nn, l.n * 4), 4, true), uv: new T.BufferAttribute(new Int16Array(D, l.u, l.n * 2), 2, true) }; if (l.w !== undefined) ext.aW = new T.BufferAttribute(new Uint16Array(D, l.w, l.n * 2), 2, true); if (l.c !== undefined) ext.aC = new T.BufferAttribute(new Uint8Array(D, l.c, l.n * 4), 4, true);
        const idx = new T.BufferAttribute(l.i32 ? new Uint32Array(D, l.i, l.ni) : new Uint16Array(D, l.i, l.ni), 1), cx = l.lo.map((a, i) => (a + l.hi[i]) / 2), ray = Math.hypot(...l.hi.map((a, i) => a - l.lo[i])) / 2, cle = l.g, O = Q.lots[cle] || (Q.lots[cle] = { g: new T.Group(), mailles: [], nom: cle }); if (!O.g.parent) Q.g.add(O.g); l.M = M; (Q.reg = Q.reg || []).push(l);
        for (const s of l.sub) { const g = new T.BufferGeometry(); for (const a in ext) g.setAttribute(a, ext[a]); g.setIndex(idx); g.setDrawRange(s.d, s.n); g.boundingSphere = new T.Sphere(new T.Vector3(...cx), ray); const m = new T.Mesh(g, matiere(Q, l, s)); m.nomTex = s.tex || s.tuile; m.frustumCulled = ray < 60; O.g.add(m); O.mailles.push(m); }
      }
      if (Q.lots.coupe) Q.lots.coupe.g.visible = true; S.vueCote(nom, Q.cote); if (t.feux.length) { Q.flammes = S.flammes(t.feux.map(f => [f.x + Q.x, f.y + Q.y + (f.t > 0.5 ? 0.10 : 0), f.z + Q.z, f.t]), true); Q.fk = t.feux.map(() => 1); Q.vf = t.feux.map(() => -1); torches(Q); Q.flammes.visible(false); }
      return Q;
    };
    S.COMMUN = COMMUN; S.blanc = blanc;
    S.simple = (o2) => new T.ShaderMaterial({ uniforms: Object.assign({ uC: { value: new T.Vector3(...(o2.c || [1, 1, 1])) }, uL: { value: new T.Vector3(...(o2.l || [0.1, 0.1, 0.1])) }, tC: { value: o2.tC || blanc } }, G), side: o2.side || T.FrontSide, vertexShader: 'varying vec3 vP, vN; varying vec2 vU; void main(){ vec4 w=vec4(position,1.); vec3 n=normal;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w; n=mat3(instanceMatrix)*n;\n#endif\nw=modelMatrix*w; vP=w.xyz; vN=normalize(mat3(modelMatrix)*n); vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: COMMUN + 'varying vec3 vP, vN; varying vec2 vU; uniform vec3 uC, uL; uniform sampler2D tC; void main(){ vec3 n=normalize(gl_FrontFacing?vN:-vN); vec3 a=texture2D(tC,vU).rgb*uC; vec3 c=a*uL*(.55+.45*n.y+.35*max(0.,-n.z))+a*vifs(vP,n); gl_FragColor=vec4(brume(c,vP),1.); }' });
    /** Les torchères : la photo de fer forgé du niveau 2.2, posée contre le mur, éclairée par sa propre flamme */
    const gTo = new T.PlaneGeometry(0.34, 0.34 * 255 / 93); gTo.translate(0, -0.205, 0);
    function torches(Q) {
      const L = Q.tete.feux.map((f, i) => [f, i]).filter(a => a[0].mz || a[0].mx); if (!L.length) return; const g = gTo.clone(), aT = new T.InstancedBufferAttribute(new Float32Array(L.length * 4), 4); g.setAttribute('aT', aT);
      const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: Object.assign({ t: { value: tex('assets/Sous-sols de Chad City/torche.webp', { serre: 1, droit: true }) } }, G), transparent: true, vertexShader: 'attribute vec4 aT; varying vec2 u; varying vec4 vT; varying vec3 vP; void main(){ u=uv; vT=aT; vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])+vec3(1e-5)); vec3 p=c+r*position.x+vec3(0.,1.,0.)*position.y; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
        fragmentShader: COMMUN + 'uniform sampler2D t; varying vec2 u; varying vec4 vT; varying vec3 vP; void main(){ vec4 c=texture2D(t,u); if(c.a<.35) discard; float h=smoothstep(.15,1.,u.y); vec3 l=vT.rgb*1.5+vec3(1.55,.80,.34)*vT.a*(.16+1.05*h*h)*(.94+.06*sin(uT*11.+vP.x*3.)); vec3 k=c.rgb*l*1.25+c.rgb*vifs(vP,normalize(cameraPosition-vP))*.8; gl_FragColor=vec4(brume(k,vP),c.a); }' }), L.length); L.forEach(([f], i) => { M4.makeTranslation(f.x + (f.mx || 0) * 0.02, f.y, f.z + (f.mz || 0) * 0.02); m.setMatrixAt(i, M4); }); m.frustumCulled = false; m.renderOrder = 2; Q.g.add(m); Q.torches = { L, aT, n: 0 };
    }
    function majTorches(Q) { const W2 = Q.torches; if (!W2 || W2.n-- > 0) return; W2.n = 6; W2.L.forEach(([f, i], j) => { const s = S.sonde(f.x + Q.x, f.y + Q.y - 0.4, f.z + Q.z - (f.mz || 0) * 0.4) || [0.1, 0.1, 0.1, 0, 0, 0]; const v = (k) => (s[k] + (s[3 + k] || 0) + (s[15 + k] || 0) * 2 + (s[12 + k] || 0)) / 5; W2.aT.setXYZW(j, v(0), v(1), v(2), cl(Q.fk[i] * Math.min(1, Q.fam[f.f].k * 1.6), 0, 1)); }); W2.aT.needsUpdate = true; }
    /** Vue de côté : ce qui est entre nous et la scène disparaît ; en vue 3D, tout revient */
    S.vueCote = (nom, oui) => { const Q = S.lieux[nom]; Q.cote = oui; if (Q.lots.proche) Q.lots.proche.g.visible = !oui; if (Q.lots.coupe) Q.lots.coupe.g.visible = oui; };
    S.montrer = (noms) => { noms = noms.filter(n => S.lieux[n]); S.vus = noms; for (const n in S.lieux) { const Q = S.lieux[n], v = noms.includes(n); if (v) S.preparer(n); Q.g.visible = v; if (Q.flammes) Q.flammes.visible(v); } };
    /** Allume ou éteint une flamme précise (indice dans la liste du lieu) */
    S.flamme = (nom, i, k) => { const Q = S.lieux[nom]; S.preparer(nom); Q.fk[i] = k; };
    function majLieux(dt) {
      const t = S.temps; for (const n of S.vus) {
        const Q = S.lieux[n]; for (let f = 0; f < 3; f++) { const F = Q.fam[f]; if (F.k !== F.but) { const d = F.but - F.k, p = F.v * dt; F.k = Math.abs(d) <= p ? F.but : F.k + Math.sign(d) * p; } const v = F.tremble ? 1 + F.tremble * (0.030 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) + 0.022 * Math.sin(t * 17.3 + 2)) : 1; F.i = F.k * v * Q.gain; }
        for (const l of Q.reg || []) for (let f = 0; f < 3; f++) { const F = Q.fam[f], m = l.M[f] * F.i; l.uFl[f].set(F.c[0] * m, F.c[1] * m, F.c[2] * m); }
        majTorches(Q); const L = Q.tete.feux; if (L.length) { const c = cam.position, q = S.axe || c; const P = L.map((f, i) => [i, Q.fk[i] * Q.fam[f.f].k * f.w, Math.hypot(f.x + Q.x - q.x, (f.y + Q.y - q.y) * 0.5)]).filter(a => a[1] > 0.5).sort((a, b) => a[2] - b[2]).slice(0, 8); for (let i = 0; i < 8; i++) { const v = Q.uTC.value[i], p = P[i]; if (p) { const f = L[p[0]]; v.set(f.x + Q.x - (f.mx || 0) * 0.1, f.y + Q.y + 0.42, f.z + Q.z - (f.mz || 0) * 0.1, p[1] / 100); } else v.w = 0; } for (let i = 0; i < L.length; i++) { const k = cl(Q.fk[i] * Math.min(1, Q.fam[L[i].f].k * 1.6), 0, 1); if (Math.abs(k - Q.vf[i]) > 0.004) { Q.vf[i] = k; Q.flammes.regler(i, k); } } }
      }
    }
    /** Lumière reçue en un point : couleur dans six directions (+x, -x, +y, -y, +z, -z), d'après les sondes du lieu */
    const SO = new Float32Array(18); S.sonde = (x, y, z) => {
      SO.fill(0); let Q = null; for (const n of S.vus) { const q = S.lieux[n], s = q.tete.sondes; if (s && x >= q.x + s.x0 - 0.6 && x <= q.x + s.x0 + (s.nx - 1) * s.dx + 0.6 && (!Q || Math.abs(z - q.z) < Math.abs(z - Q.z)) && Math.abs(y - q.y) < 60) Q = q; } if (!Q) return null; const s = Q.tete.sondes; if (!Q.so) Q.so = new Uint8Array(octets(LIEUX26[Q.nom].donnees), s.p, s.n * 3);
      const f = (v, n) => cl(v, 0, n - 1.0001), X = f((x - Q.x - s.x0) / s.dx, s.nx), Y = f((y - Q.y - s.y0) / s.dy, s.ny), Z = f((z - Q.z - s.z0) / s.dz, s.nz), i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), u = X - i, v = Y - j, w = Z - k;
      for (let a = 0; a < 8; a++) { const I = Math.min(s.nx - 1, i + (a & 1)), J = Math.min(s.ny - 1, j + (a >> 1 & 1)), K = Math.min(s.nz - 1, k + (a >> 2)), p = ((a & 1) ? u : 1 - u) * ((a >> 1 & 1) ? v : 1 - v) * ((a >> 2) ? w : 1 - w); if (p < 1e-4) continue; const o0 = ((K * s.ny + J) * s.nx + I) * 18; for (let d = 0; d < 6; d++) for (let q = 0; q < 3; q++) { const F = Q.fam[q], l = Q.so[o0 + d * 3 + q] / 255, e = l * l * s.M[q] * (F.i === undefined ? F.k : F.i) * p; SO[d * 3] += F.c[0] * e; SO[d * 3 + 1] += F.c[1] * e; SO[d * 3 + 2] += F.c[2] * e; } }
      return SO;
    };
    S.INVERSE = `vec3 defaire(vec3 y){ y=pow(clamp(y,0.,.93),vec3(2.2)); vec3 a=2.43*y-2.51, b=.59*y-.03, c=.14*y; return max(vec3(0.),(-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a)); }`;
    const place = new T.Matrix4(), ve = new T.Vector3();
    const gF = new T.PlaneGeometry(0.75, 1.35); gF.translate(0, 0.42, 0); const M4 = new T.Matrix4();
    const VF = 'attribute vec2 aI; varying vec2 vU; varying float vK, vS; void main(){ vU=uv; vK=aI.x; vec3 c=instanceMatrix[3].xyz; vS=c.x*1.7+c.z*2.3+aI.y; float e=instanceMatrix[0][0]; vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); r=normalize(r+vec3(1e-5)); vec3 p=c+r*position.x*e*(.4+.6*vK)+vec3(0.,1.,0.)*position.y*e*(.2+.8*vK); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }';
    const FF = `uniform float uT; varying vec2 vU; varying float vK, vS; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ if(vK<.02) discard; vec2 p=vec2(vU.x*2.-1.,vU.y); float n=br(vec2(p.x*2.2+vS,p.y*3.4-uT*2.7))*.65+br(vec2(p.x*5.+vS*2.,p.y*7.-uT*4.6))*.35; p.x+=(n-.5)*.75*p.y; float w=.46*pow(max(0.,1.-p.y),.75)*smoothstep(-.02,.2,p.y+.05)+.02; float d=abs(p.x)/w; float f=smoothstep(1.,.15,d)*smoothstep(1.,.55,p.y+n*.35)*smoothstep(0.,.1,p.y); vec3 c=mix(vec3(1.,.24,.04),vec3(1.,.72,.26),smoothstep(.15,.75,f)); c=mix(c,vec3(1.,.95,.75),smoothstep(.72,1.,f)*smoothstep(.65,.1,p.y)); gl_FragColor=vec4(c*c*f*3.4*vK,1.); }`;
    const VH = VF.replace('vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); r=normalize(r+vec3(1e-5)); vec3 p=c+r*position.x*e*(.4+.6*vK)+vec3(0.,1.,0.)*position.y*e*(.2+.8*vK); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);', 'vec4 q=viewMatrix*vec4(c+vec3(0.,.3*e,0.),1.); q.xy+=position.xy*e; q.z+=.25*e; gl_Position=projectionMatrix*q;');
    const FH = 'uniform float uT; varying vec2 vU; varying float vK, vS; void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),2.6)*(.9+.1*sin(uT*11.+vS)*sin(uT*6.+vS*2.)); gl_FragColor=vec4(vec3(1.,.42,.12)*a*.22*vK,1.); }', gH = new T.PlaneGeometry(5.0, 5.0);
    /** Un lot de flammes : liste de [x, y, z, taille] ; regler(i, k) */
    S.flammes = (liste, haloOui, parent) => {
      const n = liste.length, a = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2), F = []; for (const [g, vs, fs, ord] of [[gF, VF, FF, 5], ...(haloOui === false ? [] : [[gH, VH, FH, 6]])]) { const g2 = g.clone(); g2.setAttribute('aI', a); const m = new T.InstancedMesh(g2, new T.ShaderMaterial({ uniforms: { uT: G.uT }, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), n); m.frustumCulled = false; m.renderOrder = ord; (parent || sc).add(m); F.push(m); }
      const placer = () => { liste.forEach(([x, y, z, t], i) => { M4.makeScale(t || 1, t || 1, t || 1); M4.setPosition(x, y, z); for (const m of F) m.setMatrixAt(i, M4); }); for (const m of F) m.instanceMatrix.needsUpdate = true; }; placer(); for (let i = 0; i < n; i++) { a.array[2 * i] = 1; a.array[2 * i + 1] = i * 1.7; }
      return { meshes: F, liste, placer, regler(i, k) { a.array[2 * i] = k; a.needsUpdate = true; }, visible(o) { for (const m of F) m.visible = o; } };
    };

    function halo(t, c) { const m = new T.Mesh(new T.PlaneGeometry(t * 2, t * 2), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Vector3(...c) }, uK: { value: 1 }, uS: { value: -9999 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vU; varying float vY; void main(){ vU=uv; vY=(modelMatrix*vec4(position,1.)).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 uC; uniform float uK,uS; varying vec2 vU; varying float vY; void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),2.4)*smoothstep(uS,uS+.42,vY); gl_FragColor=vec4(uC*a*uK,1.); }' })); m.renderOrder = 6; sc.add(m); return m; } S.creerHalo = halo;
    /** Une image posée dans le monde (détourée ou non), qui prend la lumière du lieu ; o = { h ou l, face : suit la caméra, k : luminosité } */
    S.image = (chemin, o2) => { o2 = o2 || {}; const t = typeof chemin === 'string' ? tex(chemin, { serre: 1, droit: true, brut: 1 }) : chemin, m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: Object.assign({ t: { value: t }, uL: { value: new T.Vector3(1, 1, 1) }, uA: { value: 1 }, uK: { value: o2.k || 1 }, uExpo: S.uExpo }, G), transparent: true, side: T.DoubleSide, depthWrite: !!o2.ecrit, vertexShader: 'varying vec2 u; varying vec3 vP; void main(){ u=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: COMMUN + 'uniform float uExpo; ' + S.INVERSE + ' uniform sampler2D t; uniform vec3 uL; uniform float uA,uK; varying vec2 u; varying vec3 vP; void main(){ vec4 c=texture2D(t,u); if(c.a<.02) discard; vec3 k=c.rgb*uL*uK+c.rgb*vifs(vP,normalize(cameraPosition-vP))*.6; gl_FragColor=vec4(defaire(k)/uExpo,c.a*uA); }' })); const im = t.im || t.image; m.dimensionner = () => { const i = t.im || t.image, r = i.width / i.height || 1; if (o2.h) m.scale.set(o2.h * r, o2.h, 1); else m.scale.set(o2.l, o2.l / r, 1); }; if (im && im.complete && im.width) m.dimensionner(); else if (im && im.addEventListener) im.addEventListener('load', m.dimensionner); m.renderOrder = o2.ordre || 3; sc.add(m); return m; };
    // --- ombres douces au sol (taches) pour les personnages et les objets
    const nO = 60, taches = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 vU; varying float vK; attribute float aK; void main(){ vU=uv; vK=aK; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; varying float vK; void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),1.5)*vK; gl_FragColor=vec4(.01,.012,.03,a); }' }), nO); taches.frustumCulled = false; taches.renderOrder = 1; const aK = new T.InstancedBufferAttribute(new Float32Array(nO), 1); taches.geometry.setAttribute('aK', aK); sc.add(taches); let kO = 0; const rx = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), vs = new T.Vector3();
    S.tache = (x, y, z, r, k) => { if (kO >= nO) return; place.compose(ve.set(x, y + 0.035, z), rx, vs.set(r * 2, r * 2, 1)); taches.setMatrixAt(kO, place); aK.array[kO] = k; kO++; };

    // --- particules : quelques centaines de petites images qui se placent face à la caméra
    const nQ = 900, gQ = new T.PlaneGeometry(1, 1), part = new T.InstancedMesh(gQ, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 aC; attribute vec4 aF; varying vec4 vC; varying vec4 vF; varying vec2 vU; void main(){ vC=aC; vF=aF; vU=uv; vec4 q=viewMatrix*vec4(instanceMatrix[3].xyz,1.); float s=instanceMatrix[0][0], a=aF.y; vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*vec2(s,s*aF.w)); q.xy+=p; gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform float uT; varying vec4 vC; varying vec4 vF; varying vec2 vU; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float br(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); } void main(){ vec2 p=vU*2.-1.; float d=length(p), a; if(vF.x<.5){ float n=br(p*1.7+vF.z*30.)*.7+br(p*4.+vF.z*70.)*.3; a=smoothstep(1.,.2,d+n*.55-.2)*vC.a; gl_FragColor=vec4(vC.rgb*a,a); } else if(vF.x<1.5){ a=pow(max(0.,1.-d),2.2)*vC.a; gl_FragColor=vec4(vC.rgb*a*1.6,0.); } else { a=smoothstep(1.,.0,abs(p.x))*smoothstep(1.,.3,abs(p.y))*vC.a; gl_FragColor=vec4(vC.rgb*a*1.8,0.); } }' }), nQ); part.frustumCulled = false; part.renderOrder = 9; const aC = new T.InstancedBufferAttribute(new Float32Array(nQ * 4), 4), aF = new T.InstancedBufferAttribute(new Float32Array(nQ * 4), 4); part.geometry.setAttribute('aC', aC); part.geometry.setAttribute('aF', aF); aC.setUsage(T.DynamicDrawUsage); aF.setUsage(T.DynamicDrawUsage); sc.add(part); let PQ = [];
    /** type : 'fumee', 'lueur', 'trait' ; o = { n, v (vitesse), dv, g (gravité), vie, r (taille), dr (grandit), c [r,g,b], a, disp (dispersion), monte, frein } */
    S.emettre = (type, x, y, z, o) => { o = o || {}; for (let i = 0; i < (o.n || 1); i++) { if (PQ.length >= nQ) PQ.shift(); const an = Math.random() * 6.283, v = (o.v || 0) * (0.35 + Math.random() * 0.8), el = o.plat ? 0.12 : Math.random(), D = o.disp || 0; PQ.push({ t: 0, type: type === 'fumee' ? 0 : type === 'lueur' ? 1 : 2, x: x + (Math.random() - 0.5) * D, y: y + (Math.random() - 0.5) * D * (o.dispY === undefined ? 1 : o.dispY), z: z + (Math.random() - 0.5) * D, vx: Math.cos(an) * v + (o.dx || 0), vy: (o.monte || 0) + v * el * (o.haut === undefined ? 1 : o.haut), vz: Math.sin(an) * v + (o.dz || 0), g: o.g || 0, vie: (o.vie || 0.8) * (0.7 + Math.random() * 0.6), r: (o.r || 0.3) * (0.6 + Math.random() * 0.8), dr: o.dr || 0, c: o.c || [1, 1, 1], a: o.a === undefined ? 1 : o.a, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.2, gr: Math.random(), frein: o.frein || 0, cible: o.cible, sol: o.sol, all: o.all || 1 }); } };
    function majPart(dt) {
      let k = 0; for (const p of PQ) { p.t += dt; if (p.t >= p.vie) continue; if (p.cible) { const f = cl(p.t / p.vie, 0, 1) * 9 * dt; p.vx += (p.cible.x - p.x) * f; p.vy += (p.cible.y - p.y) * f; p.vz += (p.cible.z - p.z) * f; } p.vy -= p.g * dt; const fr = Math.max(0, 1 - p.frein * dt); p.vx *= fr; p.vy *= fr; p.vz *= fr; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const ps = p.sol === undefined ? 0.02 : p.sol; if (p.g > 0 && p.y < ps) { p.y = ps; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; } p.rot += p.vr * dt; const u = p.t / p.vie, s = p.r * (1 + p.dr * u), a = p.a * Math.min(1, u * 9) * (1 - u) * (p.type ? 1 : 1);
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


    // ------------------------------------------------------------ personnages
    S.enPapier = (m) => { m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform float uExpo; ' + S.INVERSE + ' void main(){').replace('gl_FragColor=vec4(k,a);', 'gl_FragColor=vec4(defaire(k)/uExpo,a);'); m.uniforms.uExpo = S.uExpo; m.needsUpdate = true; };
    S.pantins = []; S.ajouterPantin = (p) => { S.enPapier(p.objet.material); sc.add(p.objet); p.objet.renderOrder = 2; S.pantins.push(p); return p; };
    const vD = new T.Vector3(), vD2 = new T.Vector3();
    S.vifAu = (x, y, z) => { let r = 0, g = 0, b = 0, X = 0, Y = 0, Z = 0; for (let i = 0; i < NV; i++) { const q = G.uVifP.value[i], w = q.w; if (w <= 0) continue; const ax = q.x - x, ay = q.y - y, az = q.z - z, r2 = ax * ax + ay * ay + az * az, f = w / (1 + r2 * 0.55), c = G.uVifC.value[i], d = Math.sqrt(r2) + 0.01; r += c.x * f; g += c.y * f; b += c.z * f; X += ax / d * f; Y += ay / d * f; Z += az / d * f; } return { c: [r, g, b], d: [X, Y, Z] }; };
    /** Lumière d'un point en couleur d'écran, pour tout ce qui est en papier */
    S.papier = (x, y, z) => { const s = S.sonde(x, y, z), k = S.uExpo.value; if (!s) return { c: [0.42, 0.42, 0.46], d: [0, 0.3, -0.5], f: 0.1 }; const lu = (d) => s[d * 3] * 0.3 + s[d * 3 + 1] * 0.59 + s[d * 3 + 2] * 0.11, c = [0, 1, 2].map(i => (s[i] + s[3 + i] + s[6 + i] * 1.2 + s[9 + i] * 0.4 + s[12 + i] * 0.4 + s[15 + i] * 2.0) / 6 * k); const D = [lu(0) - lu(1), lu(2) - lu(3), lu(4) - lu(5)], n = lu(0) + lu(1) + lu(2) + lu(3) + lu(4) + lu(5) + 1e-4; let q = c.map((v, i) => cl(Math.pow(v * 0.40 + 0.014 + [0, 0.001, 0.004][i], 0.42), (S.ombreMin || 0.45) * [0.92, 0.98, 1.16][i], 0.90)); const mo = (q[0] + q[1] + q[2]) / 3; q = q.map(v => lerp(mo, v, 0.72)); return { c: q, d: D.map(v => v / n * 2.2), f: mo }; };
    function eclairer(dt) {
      kO = 0; const e = cam.matrixWorldInverse.elements; for (const p of S.pantins) {
        if (!p.visible) continue; const L = S.papier(p.pos.x, p.pos.y + p.taille * 0.6, p.pos.z), k = p.eclaire0 ? cl(dt * 6, 0, 1) : 1; p.eclaire0 = true;
        const sx = e[0] * L.d[0] + e[4] * L.d[1] + e[8] * L.d[2], sz = e[2] * L.d[0] + e[6] * L.d[1] + e[10] * L.d[2]; p.U.uDir.value.lerp(vD2.set(cl(sx * 1.2, -1, 1), cl(0.25 + L.d[1] * 0.5, 0, 0.8), 0), k);
        { const mx = Math.max(L.c[0], L.c[1], L.c[2]) * (1 + 0.46 * Math.min(1, Math.abs(sx) * 1.2 + 0.2)), f = mx > 0.96 ? 0.96 / mx : 1; p.U.uLum.value.lerp(vD.set(...L.c).multiplyScalar(f * (p.clarte || 1)), k); }   // le côté éclairé ne brûle jamais
        const V = S.vifAu(p.pos.x, p.pos.y + p.taille * 0.6, p.pos.z), m = (v) => Math.pow(v * 0.45, 0.75), vx = e[0] * V.d[0] + e[4] * V.d[1] + e[8] * V.d[2], n = Math.hypot(vx, V.d[1]) || 1;
        if (p.U.uVif) { p.U.uVif.value.set(m(V.c[0]), m(V.c[1]), m(V.c[2])); p.U.uVifD.value.set(vx / n, V.d[1] / n); const der = cl(0.45 - sz, 0, 1); p.U.uLise.value.set(sx > 0 ? 2.2 : -2.2, -1.6, (p.liseK === undefined ? 1 : p.liseK) * (0.10 + 0.40 * der), 0); p.U.uLiseC.value.lerp(vD.set(L.c[0] * 0.9, L.c[1] * 0.80, L.c[2] * 0.70), k); } else p.U.uLum.value.add(vD.set(m(V.c[0]) * 0.8, m(V.c[1]) * 0.8, m(V.c[2]) * 0.8).multiplyScalar(k));
        const y = p.solY === undefined ? 0 : p.solY; if (p.U.uEsprit.value < 0.5 && !p.sansTache) { const f = 0.8 * p.U.uOpac.value * Math.max(0, 1 - (p.pos.y - y) / 3.5), r = 0.50 * p.taille / 1.8 * (p.echelle || 1) * (1 + Math.max(0, p.pos.y - y) * 0.3); S.tache(p.pos.x, y, p.pos.z, r, f); } }
      for (const f of S.taches || []) f(S.tache); }
    // ------------------------------------------------------------ lumières vives : six lampes mobiles (chat, miroir, esprit, chocs)
    const VIFS = [];
    /** o = { x, y, z ou suivre(v), c [r,g,b], k, vie (s, facultatif) } ; rend l'objet, à éteindre par .fin = true */
    S.vif = (o) => { const v = Object.assign({ x: 0, y: 1, z: 0, c: [1, 1, 1], k: 1, t: 0 }, o); VIFS.push(v); return v; };
    function majVifs(dt) { for (const v of VIFS) { v.t += dt; if (v.suivre) v.suivre(v); v.f = v.k * (v.vie ? Math.pow(Math.max(0, 1 - v.t / v.vie), 1.6) : 1); if (v.vie && v.t >= v.vie) v.fin = true; } for (let i = VIFS.length - 1; i >= 0; i--) if (VIFS[i].fin) VIFS.splice(i, 1); const L = VIFS.length > NV ? VIFS.slice().sort((a, b) => b.f - a.f) : VIFS; for (let i = 0; i < NV; i++) { const v = L[i], P = G.uVifP.value[i]; if (v && v.f > 0.001) { P.set(v.x, v.y, v.z, v.f); G.uVifC.value[i].set(...v.c); } else P.w = 0; } }
    S.oterVifs = () => { VIFS.length = 0; };

    // ------------------------------------------------------------ image : grande dynamique, halo des lumières, étalonnage
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const scP = new T.Scene(), camP = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), ecr = new T.Mesh(tri); ecr.frustumCulled = false; scP.add(ecr);
    const VP = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', passe = (fs, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: VP, fragmentShader: fs, depthTest: false, depthWrite: false }), jouer = (m, cible) => { ecr.material = m; R.setRenderTarget(cible); R.render(scP, camP); };
    let RT = null, CH = [], CM = []; const NC = 5;
    const mBas = passe('varying vec2 vU; uniform sampler2D tI; uniform vec2 uPix; void main(){ vec4 s=texture2D(tI,vU)*4.; s+=texture2D(tI,vU+uPix*vec2(1.,1.)); s+=texture2D(tI,vU+uPix*vec2(-1.,1.)); s+=texture2D(tI,vU+uPix*vec2(1.,-1.)); s+=texture2D(tI,vU+uPix*vec2(-1.,-1.)); gl_FragColor=min(s/8.,vec4(24.)); }', { tI: { value: null }, uPix: { value: new T.Vector2() } });
    const mHaut = passe('varying vec2 vU; uniform sampler2D tI,tJ; uniform vec2 uPix; uniform float uM; void main(){ vec4 s=texture2D(tI,vU+uPix*vec2(-2.,0.))+texture2D(tI,vU+uPix*vec2(2.,0.))+texture2D(tI,vU+uPix*vec2(0.,2.))+texture2D(tI,vU+uPix*vec2(0.,-2.))+2.*(texture2D(tI,vU+uPix*vec2(-1.,1.))+texture2D(tI,vU+uPix*vec2(1.,1.))+texture2D(tI,vU+uPix*vec2(1.,-1.))+texture2D(tI,vU+uPix*vec2(-1.,-1.))); gl_FragColor=mix(texture2D(tJ,vU),s/12.,uM); }', { tI: { value: null }, tJ: { value: null }, uPix: { value: new T.Vector2() }, uM: { value: 0.62 } });
    const FIN = (S.FIN = { tC: { value: null }, tB: { value: null }, tF: { value: null }, uExpo: S.uExpo, uHalo: { value: 0.09 }, uFlou: { value: 0 }, uSat: { value: 1.05 }, uCont: { value: 1.06 }, uOmbres: { value: new T.Vector3(0.004, 0.009, 0.017) }, uTeinte: { value: new T.Vector3(1.01, 1.0, 0.98) }, uVign: { value: 0.36 }, uT: G.uT, uFlash: { value: new T.Vector4(1, 0.9, 0.7, 0) }, uGrain: { value: 0.022 }, uAber: { value: 0 } });
    const mFin = passe(`varying vec2 vU; uniform sampler2D tC,tB,tF; uniform vec4 uFlash; uniform float uExpo,uHalo,uFlou,uSat,uCont,uVign,uT,uGrain,uAber; uniform vec3 uOmbres,uTeinte; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      vec3 courbe(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec3 c=texture2D(tC,vU).rgb; if(uAber>0.){ vec2 d=(vU-.5)*uAber; c.r=texture2D(tC,vU+d).r; c.b=texture2D(tC,vU-d).b; } if(uFlou>0.) c=mix(c,texture2D(tF,vU).rgb,uFlou);
      c=mix(c,texture2D(tB,vU).rgb,uHalo); c=courbe(c*uExpo); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat)*uTeinte; c=pow(max(c,0.),vec3(1./2.2)); c=mix(vec3(.46),c,uCont); c+=uOmbres*(1.-smoothstep(0.,.45,l))*smoothstep(.0,.012,l)*4.; vec2 q=(vU-.5)*vec2(1.12,1.); c*=1.-uVign*smoothstep(.28,.95,length(q)*1.35); c+=(h2(vU*vec2(1711.,977.)+fract(uT*7.3))-.5)*uGrain*(1.1-l); c=mix(c,uFlash.rgb,uFlash.a); gl_FragColor=vec4(c,1.); }`, FIN);
    S.dim = (w, h) => { S.w = w; S.h = h; R.setPixelRatio(1); const W2 = Math.round(w * S.qualite), H2 = Math.round(h * S.qualite); R.setSize(W2, H2, false); cam.aspect = w / h; cam.updateProjectionMatrix(); for (const t of [RT, ...CH, ...CM]) if (t) t.dispose(); RT = new T.WebGLRenderTarget(W2, H2, { type: T.HalfFloatType, samples: S.lissage === undefined ? 4 : S.lissage, depthBuffer: true }); CH = []; CM = []; let a = W2, b = H2; for (let i = 0; i < NC; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); CH.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); if (i < NC - 1) CM.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); } };
    S.maj = (dt) => { S.temps += dt; G.uT.value += dt; majLieux(dt); majVifs(dt); for (const a of S.anims) { a.t += dt; a.fin = a.f(a.t, dt); } S.anims = S.anims.filter(a => !a.fin); majPart(dt); majAnneaux(dt); };
    S.animer = (f) => { const a = { t: 0, f }; S.anims.push(a); return a; };
    S.fond = new T.Color(0x000000);
    S.rendre = () => {
      cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); eclairer(S.dtR || 0.016); taches.count = kO; taches.instanceMatrix.needsUpdate = true; aK.needsUpdate = true; R.info.reset(); R.setRenderTarget(RT); R.setClearColor(S.fond, 1); R.clear(); R.render(sc, cam);
      let src = RT.texture, a = RT.width, b = RT.height; for (const c of CH) { mBas.uniforms.tI.value = src; mBas.uniforms.uPix.value.set(1 / a, 1 / b); jouer(mBas, c); src = c.texture; a = c.width; b = c.height; } for (let i = NC - 2; i >= 0; i--) { mHaut.uniforms.tI.value = src; mHaut.uniforms.tJ.value = CH[i].texture; mHaut.uniforms.uPix.value.set(1 / a, 1 / b); jouer(mHaut, CM[i]); src = CM[i].texture; a = CM[i].width; b = CM[i].height; }
      FIN.tC.value = RT.texture; FIN.tB.value = CM[0].texture; FIN.tF.value = CM[1].texture; jouer(mFin, null); S.info = { appels: R.info.render.calls, tris: R.info.render.triangles };
    };
    /** place à l'écran (1920 × 1080) d'un point du monde */
    S.ecran = (v) => { vD.copy(v).project(cam); return { x: (vD.x * 0.5 + 0.5) * 1920, y: (-vD.y * 0.5 + 0.5) * 1080, devant: vD.z < 1 }; };
    return S;
  }
  window.MONDE26 = { creer, KIT };
})();
