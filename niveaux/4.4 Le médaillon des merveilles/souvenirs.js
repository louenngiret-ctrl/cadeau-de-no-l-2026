/* =====================================================================
   NIVEAU 4.4 · les éclats de souvenirs : des morceaux de la légende flottent le long de la traversée
   Chacun s'allume quand on approche, puis se brise en poussière de lumière quand on l'a dépassé.
   Pour en changer : le tableau ECLATS ([z, côté, image du dossier « tableaux », hauteur]).
   ===================================================================== */
'use strict';
N44.creations.push(function (N) {
  const { S, IMG, doux } = N, T = THREE, { cl, lerp } = J2D, G = S.G, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const ECLATS = [[-30, 1, 'univers', 2.6], [-62, -1, 'recits', 2.4], [-92, 1, 'famille', 2.5], [-138, -1, 'ronde 1', 2.6], [-170, 1, 'ronde 2', 2.6], [-214, -1, 'ronde 3', 2.6], [-248, 1, 'fresque', 2.9], [-286, -1, 'noms oublies', 2.7]];
  const texture = (im) => { const t = new T.Texture(im); t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const L = ECLATS.map(([z, c, nom, h], i) => { const im = IMG[nom], l = 4.2, U = { t: { value: texture(im) }, uT: G.uT, uA: { value: 0 }, uB: { value: 0 }, uG: { value: i * 5.3 + 1 } }, x = S.axe(z) + c * 6.2; const m = new T.Mesh(new T.PlaneGeometry(l, l * im.height / im.width), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D t; uniform float uT,uA,uB,uG; ${S.outils.BRUIT}
      vec2 g2(vec2 p){ return vec2(h2(p+uG),h2(p.yx+uG*1.7+3.)); }
      void main(){ vec2 p=(vU-.5)*vec2(1.78,1.); vec2 q=p*3.1,iq=floor(q),fq=fract(q); float d1=9.,d2=9.; vec2 id=vec2(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 b=vec2(float(i),float(j)); vec2 r=b+g2(iq+b)*.86-fq; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=iq+b; } else if(d<d2) d2=d; }
        float bord=sqrt(d2)-sqrt(d1); vec2 ce=(id+.5)/3.1; float loin=length(ce*vec2(.82,1.35))+.13*h2(id+uG*2.); float seuil=mix(-.05,.80,uA)-uB*1.1*(.5+h2(id*1.3)); if(loin>seuil) discard; float fi=smoothstep(.10,.03,bord), eclat=smoothstep(.16,.0,seuil-loin);
        vec2 dec=(g2(id)-.5)*.018; vec3 c=texture2D(t,clamp(vU+dec,0.,1.)).rgb; c=pow(c,vec3(1.7))*2.5; float on=.85+.15*sin(uT*1.3+vU.y*7.+h2(id)*6.); c*=on; c=mix(c,vec3(.45,.70,1.5),.06); c+=vec3(.55,.85,1.9)*(fi*.42+eclat*(.10+.9*(1.-smoothstep(.55,.98,uA))+uB)); float a=smoothstep(0.,.25,uA)*(1.-uB); gl_FragColor=vec4(c*(1.+uB*2.),a*.95); }` })); m.renderOrder = 4; m.frustumCulled = true; m.visible = false; S.monde.add(m); const ha = S.creerHalo(3.4, [0.30, 0.45, 0.95]); ha.visible = false; ha.renderOrder = 3.9; return { z, c, x, h, m, U, ha, etat: 0, t: 0, i }; });
  N.eclats = L; N.remettreEclats = (z) => { for (const e of L) { e.etat = z !== undefined && e.z > z + 2 ? 3 : 0; e.t = 0; e.U.uA.value = 0; e.U.uB.value = 0; e.m.visible = e.ha.visible = false; } };
  N.majs.push((dt) => {
    const la = N.etat.chapitre === 'traversee' && N.A.mode === 'jeu', h = N.A.h; for (const e of L) {
      if (!la) { if (e.m.visible) { e.m.visible = e.ha.visible = false; } continue; } if (e.etat === 3) { e.m.visible = e.ha.visible = false; continue; } const dz = h.pos.z - e.z, d = hyp(h.pos.x - e.x, dz); if (dz > 46) { e.m.visible = e.ha.visible = false; continue; }
      if (e.etat === 0 && d < 24) { e.etat = 1; N.bruitA('clochettes', e.x, e.z, 0.5, 0.8); N.bruitA('note ' + (1 + e.i % 7), e.x, e.z, 0.5); } if (e.etat === 1 && dz < -4.5) { e.etat = 2; e.t = 0; N.bruitA('scintille', e.x, e.z, 0.45); S.emettre('lueur', e.x, e.m.position.y, e.z, { n: 34, v: 1.5, vie: 2.2, r: 0.09, c: [0.7, 1.0, 1.9], disp: 3, monte: 0.5, frein: 0.8 }); }
      e.t += dt; const t = N.temps; e.U.uA.value += ((e.etat === 0 ? 0.30 : 1) - e.U.uA.value) * cl(dt * 1.9, 0, 1); if (e.etat === 2) { e.U.uB.value = cl(e.t / 1.1, 0, 1); if (e.t > 1.15) e.etat = 3; }
      const y = S.sol(e.x, e.z) + e.h + 0.16 * sin(t * 0.8 + e.i * 2); e.m.position.set(e.x, y, e.z); const a = Math.atan2(K0().x - e.x, K0().z - e.z); e.m.rotation.set(0.04 * sin(t * 0.6 + e.i), a * 0.85 + 0.05 * sin(t * 0.5 + e.i), 0.05 * sin(t * 0.7 + e.i * 1.3)); e.m.visible = true; e.ha.visible = true; e.ha.position.set(e.x, y, e.z - 0.4); e.ha.material.uniforms.uK.value = 0.30 * e.U.uA.value * (1 - e.U.uB.value);
      if (Math.random() < dt * 3) S.emettre('lueur', e.x, y, e.z, { n: 1, v: 0.2, vie: 2.2, r: 0.05, c: [0.7, 1.0, 1.8], disp: 3.4, dispY: 0.6, monte: 0.25 });
    }
  });
  const K0 = () => N.cam.p;
});
