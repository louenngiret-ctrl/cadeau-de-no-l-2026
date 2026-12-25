/* =====================================================================
   NIVEAU 3.5 · le Miroir du Soleil change de mains
   Même déroulé que le Miroir de la Lune au 2.5 : il s'éveille, ce qui le retenait cède maille par maille, il tremble,
   il s'envole en long détour, elle tend les mains, il s'y pose, et sa lumière éclaire son visage. Ici, ce qui le retient
   n'est pas de la pierre : ce sont les fils d'or qui le liaient au cœur de la déesse. En vol, il renvoie le jour sur les murs.
   Ensuite, elle le porte vraiment (à deux mains, comme au 2.5) et les ornements dorés s'éveillent à son approche.
   ===================================================================== */
'use strict';
N35.creations.push(function () {
  const N = N35, { S, J, AW, IMG } = N, { T, G } = S, { cl, lerp } = J2D, h = J.h, V = (x, y, z) => new T.Vector3(x, y, z), MI = (N.MIR = { porte: false, k: 0 });
  // ------------------------------------------------------------ les quatre fils d'or, du cadre du miroir au cœur
  const fils = [], RIM = [2.5, 0.75, 3.75, -0.55];
  for (let i = 0; i < 4; i++) {
    const g = new T.PlaneGeometry(1, 1, 24, 1); g.translate(0.5, 0, 0);
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { A: { value: V(0, 0, 0) }, B: { value: V(0, 0, 0) }, uK: { value: 0 }, uR: { value: 0 }, uT: G.uT, uI: { value: i * 1.7 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'uniform vec3 A,B; uniform float uR,uT,uI; varying vec2 vU; vec3 q(float u){ vec3 p=mix(A,B,u); float s=u*(1.-u)*4.; p.y-=s*(.07+.05*sin(uI)+uR*.35); p.x+=s*(.10*sin(uI*2.3)+.012*sin(uT*2.+uI+u*7.)); p.z+=s*.10; return p; } void main(){ vU=uv; vec4 a=modelViewMatrix*vec4(q(uv.x),1.), b=modelViewMatrix*vec4(q(uv.x+.02),1.); vec2 d=normalize(b.xy-a.xy+vec2(1e-5)); a.xy+=vec2(-d.y,d.x)*position.y*.036; gl_Position=projectionMatrix*a; }',
      fragmentShader: 'uniform float uK,uR,uT,uI; varying vec2 vU; void main(){ float d=abs(vU.y-.5)*2., c=abs(vU.x-.5); if(c<uR*.5) discard; float l=pow(1.-d,3.)*1.6+pow(1.-d,1.2)*.22; float p=.75+.6*pow(max(0.,sin(vU.x*9.-uT*3.+uI)),6.); gl_FragColor=vec4(vec3(1.9,1.25,.50)*l*p*uK*smoothstep(0.,.06,c-uR*.5+.06),1.); }' }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 8; S.scene.add(m); fils.push({ m, u: m.material.uniforms, t: -1, k: 0, kC: 0 });
  }
  MI.lier = (on) => { fils.forEach(f => { f.kC = on ? 1 : 0; f.t = -1; f.u.uR.value = 0; if (on) f.m.visible = true; }); };
  MI.rompre = (i) => { const f = fils[i]; f.t = 0; const a = f.u.A.value, b = f.u.B.value; S.emettre('lueur', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { n: 14, v: 0.9, vie: 1.3, r: 0.035, c: [1.7, 1.15, 0.45], g: 0.5 }); };
  // ------------------------------------------------------------ le jour renvoyé sur les murs (projeté dans les nuanceurs de la scène)
  MI.reflets = 0; let ref = 0, tour = 0;
  // ------------------------------------------------------------ elle le porte
  const TENU = { im: IMG['miroir du soleil'], large: 0.44, plat: 1, ecart: 0.30, prise: { x: 0.2, y: 0.95 }, l: 1.1, k: 1 }, a = V(), b = V(), halo = S.halo(0.62, [1.5, 1.0, 0.42], 'GS'); halo.visible = false; S.scene.add(halo); let vif = null;
  MI.prendre = (net) => { MI.porte = true; MI.rangeT = -1; MI.k = net ? 1 : 0.6; TENU.k = 1; h.p.tenu = TENU; AW.mir.vu = false; if (!vif || vif.fin) vif = S.vif({ c: [1.45, 0.98, 0.46], k: 1.3, suivre: (w) => { if (!MI.porte) { w.fin = true; return; } w.x = h.pos.x + Math.sin(h.p.cap) * 0.55; w.y = h.pos.y + 1.15; w.z = h.pos.z + Math.cos(h.p.cap) * 0.55; w.k = (1.3 + 0.10 * Math.sin(N.temps * 2.3)) * MI.k * TENU.k; } }); };
  /** Elle le range : il se replie en lumière contre elle (il reste dans l'inventaire) */
  MI.ranger = () => { if (!MI.porte || MI.rangeT >= 0) return; MI.rangeT = 0; N.bruit('magie', 0.35, 1.5); };
  // ------------------------------------------------------------ le soleil de bronze et les ors de la grande porte s'éveillent
  const soleil = S.halo(1.5, [1.7, 1.12, 0.45], 'GS'), cadreP = S.halo(3.4, [0.9, 0.55, 0.22], 'GS'); soleil.position.set(0, 2.16, -11.0); cadreP.position.set(0, 2.3, -10.9); soleil.visible = cadreP.visible = false; S.scene.add(soleil); S.scene.add(cadreP); let kP = 0, chante = false; const vP = { x: 0, y: 2.2, z: -10.6, c: [1.5, 1.0, 0.45], k: 0 }; let vPorte = null;
  N.modules.push({ maj(dt) {
    fils.forEach((f, i) => { if (!f.m.visible) return; f.k += (f.kC - f.k) * cl(dt * 2.2, 0, 1); if (f.t >= 0) { f.t += dt; f.u.uR.value = cl(f.t / 0.55, 0, 1); if (f.t > 0.55) f.m.visible = false; } else if (f.kC === 0 && f.k < 0.01) f.m.visible = false; f.u.uK.value = f.k * (f.t >= 0 ? 1 - f.t / 0.55 : 1); const M = AW.mir.pos, r = (AW.mir.large || 0.44) * 0.44, an = RIM[i], cx = S.cam.position.x - M.x, cz = S.cam.position.z - M.z, l = Math.hypot(cx, cz) || 1; f.u.A.value.set(M.x + Math.cos(an) * r * cz / l, M.y + Math.sin(an) * r, M.z - Math.cos(an) * r * cx / l); f.u.B.value.set(AW.pos.x, (AW.pos.y || 0) + 1.62, AW.pos.z + 0.10); });
    ref += (MI.reflets - ref) * cl(dt * 1.8, 0, 1); tour += dt * 0.55; const M = AW.mir.pos; G.uRef.value.set(M.x, M.y, M.z, ref < 0.004 ? 0 : ref); G.uRefA.value = tour;
    if (MI.rangeT >= 0) { MI.rangeT += dt; TENU.k = cl(1 - MI.rangeT / 0.45, 0, 1); if (MI.rangeT > 0.45) { const p = h.p.point('torse', a); S.emettre('lueur', p.x, p.y, p.z, { n: 26, v: 0.9, vie: 0.9, r: 0.04, c: [1.6, 1.1, 0.45] }); MI.porte = false; MI.rangeT = -1; h.p.tenu = null; } }
    if (MI.porte) { MI.k += (1 - MI.k) * cl(dt * 2, 0, 1); if (Math.random() < dt * 7) { const p = h.p.point('paR', a); S.emettre('lueur', p.x, p.y + 0.1, p.z, { n: 1, v: 0.16, vie: 1.5, r: 0.028, c: [1.5, 1.05, 0.45], disp: 0.4, monte: 0.25 }); } }
    // l'approche de la porte : l'or répond à l'or
    const but = MI.porte && !MI.eteint ? cl(1.12 - Math.hypot(h.pos.x, h.pos.z + 10.4) / 9.5, 0, 1) : MI.porteAllumee ? 1 : 0; kP += (but - kP) * cl(dt * 1.6, 0, 1); soleil.visible = cadreP.visible = kP > 0.01; soleil.material.uniforms.uK.value = kP * (0.22 + 0.04 * Math.sin(N.temps * 2.1)); cadreP.material.uniforms.uK.value = kP * 0.16; if (kP > 0.02 && !vPorte) vPorte = S.vif(vP); vP.k = kP * 1.2; if (kP > 0.55 && !chante) { chante = true; N.bruit('carillon lent', 0.4, 1.2); S.emettre('lueur', 0, 2.16, -11.0, { n: 30, v: 0.8, vie: 1.8, r: 0.05, c: [1.6, 1.1, 0.45], disp: 1.2 }); }
  }, placer() { halo.visible = MI.porte && h.p.visible !== false; if (!halo.visible) return; h.p.point('paL', a); h.p.point('paR', b); halo.position.copy(a).add(b).multiplyScalar(0.5); halo.quaternion.copy(S.cam.quaternion); halo.material.uniforms.uK.value = (h.p.vue === 'dos' ? 0.16 : 0.34) * MI.k * TENU.k * cl(S.cam.position.distanceTo(halo.position) / 3.2 - 0.15, 0.1, 1); } });
  MI.eteindre = () => { MI.porte = false; MI.eteint = false; MI.porteAllumee = false; h.p.tenu = null; MI.reflets = 0; fils.forEach(f => { f.m.visible = false; }); };
});
