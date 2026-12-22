/* =====================================================================
   Clips des bêtes à quatre pattes articulées (cerf, biche, faon, roi cerf,
   renard, loup, sanglier, blaireau, ours, lapin)
   Chaque patte a jusqu'à quatre segments : « avant 1 » (épaule), « avant 2 »
   (avant-bras), « avant 3 » (canon), « avant 4 » (sabot ou main) ; pareil
   pour « arriere 1 » à « arriere 4 » (cuisse, jambe, canon, pied) ; « loin »
   à la fin pour les pattes du fond. Une bête qui a moins de segments reçoit
   la somme des angles sur ceux qu'elle a.
   Les allures sont des tables de poses clés (pose à pose, d'après de vraies
   foulées) : p = 0 quand le pied se pose, puis appui, poussée, repli, avancée.
   Conventions du moteur : profil dessiné regard à gauche ; pour un membre qui
   pend, + = vers l'avant ; pour le cou et la tête, + = vers le haut.
   ===================================================================== */
(function () {
  'use strict';
  const M = window.Marionnette, C = M.CLIPS;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const TAU = Math.PI * 2, mod1 = (x) => ((x % 1) + 1) % 1;
  /** interpolation cyclique (Catmull-Rom) d'une table [[p, a1, a2, a3, a4], …] */
  function cycle(K, p) {
    p = mod1(p); const n = K.length; let i = n - 1; for (let k = 0; k < n; k++) if (p < K[k][0]) { i = k - 1; break; }
    if (i < 0) i = n - 1; const at = (k) => K[((k % n) + n) % n], a = at(i), b = at(i + 1), pa = at(i - 1), nb = at(i + 2);
    let t0 = a[0], t1 = b[0]; if (t1 <= t0) t1 += 1; let q = p; if (q < t0) q += 1; const h = t1 - t0, u = (q - t0) / h;
    let tp = pa[0]; while (tp >= t0) tp -= 1; let tn = nb[0]; while (tn <= t1) tn += 1;
    const out = [], u2 = u * u, u3 = u2 * u;
    for (let c = 1; c <= 4; c++) { const m0 = (b[c] - pa[c]) / (t1 - tp) * h, m1 = (nb[c] - a[c]) / (tn - t0) * h; out.push((2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * m1); }
    return out;
  }
  const bosse = (p, c, l) => { let d = Math.abs(mod1(p) - c); d = Math.min(d, 1 - d); return d < l ? Math.pow(Math.cos(d / l * Math.PI / 2), 2) : 0; };
  // ------------------------------------------------------------ allures : [p, épaule ou cuisse, avant-bras ou jambe, canon, pied]
  const A = {
    galop: {
      avant: [[0, 26, 12, 2, 6], [0.1, 8, 4, 0, -6], [0.22, -20, -12, 0, -22], [0.34, -22, 4, -62, -34], [0.5, 2, 34, -104, -40], [0.68, 26, 44, -72, -20], [0.86, 34, 24, -10, 4]],
      arriere: [[0, 30, 8, -8, 2], [0.1, 10, 6, -10, -4], [0.23, -20, -12, -2, -20], [0.34, -22, -26, 10, -36], [0.5, 8, -40, 36, -34], [0.7, 40, -26, 32, -14], [0.88, 42, -2, 2, 4]],
      deca: { avant: 0.44, 'avant loin': 0.56, arriere: 0.02, 'arriere loin': -0.1 },
      // hauteur du corps (suspension groupée puis étendue), tangage : l'avant monte à la poussée, plonge à la réception
      corps: (p) => ({ haut: 0.055 * bosse(p, 0.86, 0.13) + 0.045 * bosse(p, 0.36, 0.13), rot: 5.5 * Math.sin((p - 0.06) * TAU), cou: -9 - 7 * Math.sin((p - 0.16) * TAU), tete: 6 + 5 * Math.sin((p - 0.24) * TAU) }),
    },
    trot: {
      avant: [[0, 20, 6, 0, 4], [0.2, 2, 0, 0, -4], [0.42, -20, -8, 0, -18], [0.55, -16, 10, -52, -30], [0.72, 8, 30, -66, -24], [0.88, 24, 18, -14, 0]],
      arriere: [[0, 22, 4, -8, 2], [0.2, 4, 2, -8, -2], [0.42, -16, -10, 0, -16], [0.55, -14, -20, 14, -28], [0.72, 12, -26, 28, -20], [0.88, 28, -6, 6, 0]],
      deca: { avant: 0, 'avant loin': 0.5, arriere: 0.48, 'arriere loin': -0.02 },
      corps: (p) => ({ haut: 0.012 * Math.max(0, Math.sin(p * TAU * 2 - 2.4)), rot: 1.2 * Math.sin(p * TAU * 2), cou: -1.5 * Math.sin(p * TAU * 2 - 0.6), tete: 1.5 * Math.sin(p * TAU * 2 - 1.2) }),
    },
    pas: {
      avant: [[0, 15, 3, 0, 4], [0.3, 0, 0, 0, 0], [0.6, -16, -5, 0, -12], [0.7, -12, 8, -34, -22], [0.82, 6, 20, -42, -16], [0.93, 16, 10, -8, 2]],
      arriere: [[0, 16, 4, -7, 2], [0.3, 3, 1, -5, 0], [0.6, -12, -8, 0, -12], [0.7, -10, -15, 10, -20], [0.82, 8, -18, 18, -12], [0.93, 18, -4, 2, 2]],
      deca: { arriere: 0, avant: 0.75, 'arriere loin': 0.5, 'avant loin': 0.25 },
      corps: (p) => ({ haut: 0, rot: 0.6 * Math.sin(p * TAU * 2), cou: 3 * Math.sin(p * TAU * 2 - 0.4), tete: -2 * Math.sin(p * TAU * 2 - 1) }),
    },
  };
  // pose debout : les pattes arrière de la photo sont en fin d'appui, on les ramène sous la croupe ; celles du fond un peu décalées
  const DEBOUT = { avant: [0, 0, 0, 0], 'avant loin': [7, -3, 0, -2], arriere: [9, 3, -9, 3], 'arriere loin': [19, 2, -14, 3] };
  const PAR = { };   // réglages propres à une espèce : rig.bete = { debout, amplitude, tete }
  function patte(P, m, nom, a, k) {   // répartit quatre angles sur les segments que la bête possède
    const parts = m.m.vues.profil.parts, base = nom.replace(' loin', ''), l = nom.endsWith(' loin') ? ' loin' : '';
    const seg = [1, 2, 3, 4].filter(i => parts[base + ' ' + i + l]); if (!seg.length) return;
    let reste = 0; const dern = seg[seg.length - 1];
    for (let i = 1; i <= 4; i++) {
      const v = a[i - 1] * k; if (seg.includes(i)) { P[base + ' ' + i + l] = { rot: v + reste }; reste = 0; } else if (i > dern) { P[base + ' ' + dern + l].rot += v * (i === 4 ? 0.15 : 0.35); } else reste += v * 0.8;
    }
  }
  const NOMS = ['avant', 'avant loin', 'arriere', 'arriere loin'];
  function reglage(m) { return Object.assign({ amplitude: 1, haut: 1 }, (m.m.rig.bete || {})); }
  function debout(m, w) { const R = reglage(m), P = { corps: { rot: -(R.assiette === undefined ? 1.7 : R.assiette) } }; for (const n of NOMS) patte(P, m, n, (R.debout || DEBOUT)[n], w === undefined ? 1 : w); return P; }
  function allure(nom, p, m, amp) {
    const T = A[nom], R = reglage(m), P = {}, k = (amp === undefined ? 1 : amp) * R.amplitude, H = m.m.hauteur;
    for (const n of NOMS) patte(P, m, n, cycle(T[n.replace(' loin', '')], p - T.deca[n]), k);
    const c = T.corps(p); P.corps = { rot: c.rot * k }; P.cou = { rot: c.cou * k }; P.tete = { rot: c.tete * k }; void H; return auSol(P, m, c.haut * k * R.haut);
  }
  function tetes(P, m, cri, face) {   // gueule fermée ou ouverte (mêmes mouvements) ; tête de face (roi des cerfs : il tourne la tête vers nous, en pliage de papier)
    if (m.m.vues.profil.parts['tete face']) { const f = cl(face || 0, 0, 1), t0 = P.tete || { rot: 0 }; P['tete face'] = { rot: t0.rot * 0.5, opacite: f >= 0.5 ? 1 : 0, sx: f >= 0.5 ? lerp(0.35, 1, sm((f - 0.5) * 2)) : 1 }; P.tete = { rot: t0.rot, opacite: f < 0.5 ? 1 : 0, sx: f < 0.5 ? lerp(1, 0.35, sm(f * 2)) : 1 }; }
    const t = P.tete || { rot: 0 }, pp = m.m.vues.profil.parts; if (pp['tete calme']) { P['tete calme'] = Object.assign({}, t, { opacite: cri ? 0 : 1 }); P['tete cri'] = Object.assign({}, t, { opacite: cri ? 1 : 0 }); }
    if (!pp.cou && P.cou) { for (const n of ['tete', 'tete calme', 'tete cri', 'tete face']) if (P[n]) P[n].rot = (P[n].rot || 0) + P.cou.rot * (n === 'tete face' ? 0.4 : 0.7); }
    return P;
  }
  /** Où est le bas d'une patte, en repère du rig (corps compris) */
  function pied(P, m, n) {
    const parts = m.m.vues.profil.parts, B = parts.corps, base = n.replace(' loin', ''), l = n.endsWith(' loin') ? ' loin' : ''; let a = ((P.corps || {}).rot || 0) * Math.PI / 180, ox = B.pivot[0], oy = B.pivot[1], X = ox, Y = oy, der = null;
    for (let i = 1; i <= 4; i++) { const p = parts[base + ' ' + i + l]; if (!p) continue; const dx = p.pivot[0] - ox, dy = p.pivot[1] - oy, c = Math.cos(a), s = Math.sin(a); X += c * dx - s * dy; Y += s * dx + c * dy; ox = p.pivot[0]; oy = p.pivot[1]; a += ((P[p.id] || {}).rot || 0) * Math.PI / 180; der = p; }
    const c = Math.cos(a), s = Math.sin(a), fx = der.x + der.w * 0.4, fy = der.y + der.h * 0.98; return [X + c * (fx - ox) - s * (fy - oy), Y + s * (fx - ox) + c * (fy - oy)];
  }
  /** Garde les pieds arrière plantés là où ils sont au repos (se dresser, se tasser) */
  function planter(P, m, n) { const r = pied(debout(m), m, n || 'arriere'), q = pied(P, m, n || 'arriere'); P.racine = { x: r[0] - q[0], y: m.m.vues.profil.V.sol - q[1] }; return P; }
  /** Pose la bête au sol : calcule où sont ses quatre pieds et règle la hauteur pour que le plus bas touche terre (moins « haut », en part de sa taille) */
  function auSol(P, m, haut) {
    const I = m.m.vues.profil, parts = I.parts, S = I.V.sol, rc = ((P.corps || {}).rot || 0) * Math.PI / 180, B = parts.corps, bx = B.pivot[0], by = B.pivot[1] + ((P.corps || {}).y || 0); let bas = -1e9;
    if (P.corps) P.corps.y = 0;
    for (const n of NOMS) {
      const base = n.replace(' loin', ''), l = n.endsWith(' loin') ? ' loin' : ''; let a = rc, ox = B.pivot[0], oy = B.pivot[1], X = bx, Y = B.pivot[1], der = null;
      for (let i = 1; i <= 4; i++) { const p = parts[base + ' ' + i + l]; if (!p) continue; const dx = p.pivot[0] - ox, dy = p.pivot[1] - oy, c = Math.cos(a), s = Math.sin(a); X += c * dx - s * dy; Y += s * dx + c * dy; ox = p.pivot[0]; oy = p.pivot[1]; a += ((P[p.id] || {}).rot || 0) * Math.PI / 180; der = p; }
      if (!der) continue; const c = Math.cos(a), s = Math.sin(a);
      for (const [fx, fy] of [[der.x + der.w * 0.06, der.y + der.h * 0.96], [der.x + der.w * 0.35, der.y + der.h * 0.985], [der.x + der.w * 0.8, der.y + der.h * 0.94]]) bas = Math.max(bas, Y + s * (fx - ox) + c * (fy - oy));
    }
    void by; if (bas > -1e8) P.racine = Object.assign(P.racine || {}, { y: S - bas - (haut || 0) * m.m.hauteur });
    return P;
  }
  /** Course : galop bondissant. p.cadence : foulées par seconde ; p.amplitude ; p.cri */
  C['bete galop'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 2.3) * TAU; const f = mod1(m.phase / TAU), P = allure('galop', f, m, p.amplitude);
    P.queue = { rot: -30 - 14 * Math.sin(f * TAU - 1.2) }; if (p.cou) P.cou.rot += p.cou; if (p.tete) P.tete.rot += p.tete; return tetes(P, m, p.cri, p.face);
  };
  C['bete trot'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 1.9) * TAU; const f = mod1(m.phase / TAU), P = allure('trot', f, m, p.amplitude);
    P.queue = { rot: -10 - 6 * Math.sin(f * TAU * 2 - 1) }; if (p.cou) P.cou.rot += p.cou; if (p.tete) P.tete.rot += p.tete; return tetes(P, m, p.cri, p.face);
  };
  C['bete pas'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 0.95) * TAU; const f = mod1(m.phase / TAU), P = allure('pas', f, m, p.amplitude);
    P.queue = { rot: 4 * Math.sin(t * 1.9) }; if (p.cou) P.cou.rot += p.cou; if (p.tete) P.tete.rot += p.tete; return tetes(P, m, p.cri, p.face);
  };
  /** Lapin : bonds. Les deux grandes pattes arrière poussent ensemble, les deux petites de devant reçoivent. p.cadence : bonds par seconde */
  C['bete lapin'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 2.6) * TAU; const f = mod1(m.phase / TAU), P = {}, k = p.amplitude === undefined ? 1 : p.amplitude;
    const AR = [[0, 26, 0, 10, 0], [0.14, 4, 0, -14, 0], [0.26, -44, 0, -52, 0], [0.42, -50, 0, -58, 0], [0.6, -14, 0, -20, 0], [0.8, 34, 0, 20, 0]], AV = [[0, 28, 0, -16, 0], [0.18, 6, 0, -34, 0], [0.36, 34, 0, -30, 0], [0.5, 52, 0, 0, 0], [0.62, 34, 0, 6, 0], [0.8, -26, 0, -20, 0]];
    patte(P, m, 'arriere', cycle(AR, f), k); patte(P, m, 'arriere loin', cycle(AR, f - 0.04), k); patte(P, m, 'avant', cycle(AV, f), k); patte(P, m, 'avant loin', cycle(AV, f - 0.07), k);
    P.corps = { rot: k * 15 * Math.sin((f - 0.1) * TAU) }; P.tete = { rot: -k * 9 * Math.sin((f - 0.16) * TAU) }; auSol(P, m, k * 0.3 * bosse(f, 0.42, 0.28)); return tetes(P, m, p.cri);
  };
  /** Immobile : respire, change d'appui, oreilles et queue ; p.broute 0..1 (tête au sol, elle arrache l'herbe), p.alerte 0..1 (cou haut),
      p.agite 0..1 (piétine, secoue la tête), p.regarde (degrés de tête) */
  C['bete repos'] = (t, m, p) => {
    const g = (m._gr = m._gr === undefined ? Math.random() * 100 : m._gr), b = p.broute || 0, al = p.alerte || 0, ag = p.agite || 0, P = debout(m), T = t + g;
    const br = Math.sin(T * 1.25), ap = Math.sin(T * 0.23) * (1 - al), arr = b > 0.5 ? Math.max(0, Math.sin(T * 1.9)) * Math.sin(T * 11) : 0;
    P.corps = { rot: 0.35 * br - 4 * b + 0.8 * al - (reglage(m).assiette === undefined ? 1.7 : reglage(m).assiette) };
    P.cou = { rot: 1.2 * Math.sin(T * 0.7) - 66 * b + 11 * al + ag * 2.5 * Math.sin(T * 5.3) };
    P.tete = { rot: 2 * Math.sin(T * 0.53 + 1) + 12 * b - 4 * al + 3 * arr + ag * 5 * Math.sin(T * 6.1 + 1) + (p.regarde || 0) };
    P.queue = { rot: 5 * Math.sin(T * 1.7) + (Math.sin(T * 0.37) > 0.8 ? 14 * Math.sin(T * 14) : 0) - 12 * al };
    if (b > 0.01) { patte(P, m, 'avant', [-13 * b, -3 * b, 0, 4 * b], 1); patte(P, m, 'avant loin', [7 + 12 * b, -3, 0, -2], 1); }
    if (ag > 0.01) { const s = Math.max(0, Math.sin(T * 5)); patte(P, m, 'avant', [16 * s * ag, 26 * s * ag, -52 * s * ag, -18 * s * ag], 1); }
    void ap; return tetes(auSol(P, m, 0), m, p.cri, p.face);
  };
  /** Bond au-dessus d'un obstacle : p.u de 0 (appel) à 1 (réception) */
  C['bete bond'] = (t, m, p) => {
    const u = cl(p.u === undefined ? t / 0.8 : p.u, 0, 1), P = {}; const L = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    const av = u < 0.35 ? L([-6, 10, -40, -10], [24, 46, -112, -40], sm(u / 0.35)) : u < 0.7 ? [24, 46, -112, -40] : L([24, 46, -112, -40], [34, 14, -4, 6], sm((u - 0.7) / 0.28));
    const ar = u < 0.3 ? L([10, 10, -6, 0], [-30, -20, 4, -30], sm(u / 0.3)) : u < 0.65 ? L([-30, -20, 4, -30], [-26, -44, 26, -44], sm((u - 0.3) / 0.35)) : L([-26, -44, 26, -44], [30, -30, 34, -10], sm((u - 0.65) / 0.35));
    patte(P, m, 'avant', av, 1); patte(P, m, 'avant loin', av.map((v, i) => v * (i ? 0.9 : 0.8)), 1); patte(P, m, 'arriere', ar, 1); patte(P, m, 'arriere loin', ar.map(v => v * 0.88), 1);
    P.corps = { rot: lerp(16, -15, sm(u)) }; P.cou = { rot: lerp(-8, 10, sm(u)) }; P.tete = { rot: lerp(-2, 6, sm(u)) }; P.queue = { rot: -40 }; return tetes(P, m, p.cri, p.face);
  };
  // ------------------------------------------------------------ gestes
  const outC = (u) => { u = cl(u, 0, 1); return 1 - (1 - u) * (1 - u); };
  /** Se dresse sur ses pattes arrière (th en degrés), les pattes avant levées, griffes en avant */
  function cabre(m, th, g, d) {
    const P = {}, k = th / 52;
    patte(P, m, 'arriere', [-0.62 * th, -0.3 * th, 0.05 * th, 0], 1); patte(P, m, 'arriere loin', [-0.42 * th, -0.44 * th, 0, 0], 1);
    patte(P, m, 'avant', [(16 + g) * k, (30 + g * 0.5) * k, -34 * k, 0], 1); patte(P, m, 'avant loin', [(26 + d) * k, (34 + d * 0.5) * k, -30 * k, 0], 1);
    P.corps = { rot: th }; return P;
  }
  const NEUF = {
    'ours dresse': (t, m, p) => { const k = sm(t / 0.5) * (p.hauteur === undefined ? 1 : p.hauteur), tr = Math.sin(t * 25) * 1.2 * k, P = cabre(m, 54 * k, 16 * Math.sin(t * 6), -16 * Math.sin(t * 6)); P.corps.rot += tr; P.tete = { rot: -34 * k + tr + 6 * Math.sin(t * 3) * k }; planter(P, m); return tetes(P, m, t > 0.25); },
    'ours frappe': (t, m) => { let th, g; if (t < 0.45) { th = 46 * outC(t / 0.45); g = 34 * outC(t / 0.45); } else if (t < 0.62) { const k = sm((t - 0.45) / 0.17); th = lerp(46, -3, k); g = lerp(34, -10, k); } else { const k = sm((t - 0.62) / 0.48); th = lerp(-3, 0, k); g = lerp(-10, 0, k); }
      const P = th > 4 ? cabre(m, th, g, g * 0.7) : Object.assign(debout(m), { corps: { rot: th } }); P.tete = { rot: -th * 0.6 }; if (th > 4) planter(P, m); else auSol(P, m, 0); return tetes(P, m, t > 0.2 && t < 0.9); },
    'ours halete': (t, m) => { const r = Math.sin(t * 7), P = debout(m); P.corps = { rot: -2 + 1.2 * r }; P.tete = { rot: -25 + 4 * r }; auSol(P, m, 0.004 * r); return tetes(P, m, r > 0.2); },
    'ours peur': (t, m) => { const tr = Math.sin(t * 30) * 1.3, P = debout(m); patte(P, m, 'avant', [12, -10, 4, 0], 1); patte(P, m, 'avant loin', [20, -12, 4, 0], 1); P.corps = { rot: -3 + tr * 0.4 }; P.tete = { rot: -22 + tr }; auSol(P, m, 0); P.racine.x = tr; return tetes(P, m, false); },
    'qd marche': (t, m, p, vue, dt) => { const c0 = p.cadence || 9, k = p.amplitude === undefined ? 0.8 : p.amplitude, q = Object.assign({}, p, { cadence: c0 / TAU }); if (c0 >= 12) { q.amplitude = k; q.cadence = c0 / TAU * 0.92; return C['bete galop'](t, m, q, vue, dt); } if (c0 >= 7.5) { q.amplitude = Math.min(1, k * 1.15); return C['bete trot'](t, m, q, vue, dt); } q.amplitude = Math.min(1, k * 1.3); return C['bete pas'](t, m, q, vue, dt); },
    'qd repos': (t, m, p) => { const f = p.flaire ? 1 : 0, P = C['bete repos'](t, m, { cri: p.cri, broute: f * 0.42, regarde: (p.tete || 0) }); if (f) for (const n of ['tete calme', 'tete cri']) if (P[n]) P[n].rot += 3 * Math.sin(t * 7) * (Math.sin(t * 0.9) > 0 ? 1 : 0); return P; },
    'qd hurle': (t, m) => { const k = sm(t / 0.5) * (1 - sm((t - 1.6) / 0.4)), P = debout(m); P.corps.rot += 2 * k; P.tete = { rot: 40 * k + 2 * Math.sin(t * 20) * k }; P.queue = { rot: -14 * k }; auSol(P, m, 0); return tetes(P, m, t > 0.3 && t < 1.8); },
    'qd attaque': (t, m) => { const H = m.m.hauteur; let x, r, a; if (t < 0.2) { const k = outC(t / 0.2); x = H * 0.08 * k; r = -7 * k; a = -14 * k; } else if (t < 0.36) { const k = sm((t - 0.2) / 0.16); x = lerp(H * 0.08, -H * 0.26, k); r = lerp(-7, 12, k); a = lerp(-14, 44, k); } else { const k = sm((t - 0.36) / 0.2); x = lerp(-H * 0.26, 0, k); r = lerp(12, 0, k); a = lerp(44, 0, k); }
      const P = debout(m); patte(P, m, 'avant', [a, Math.max(0, a) * 0.3, -Math.abs(a) * 0.5, 0], 1); patte(P, m, 'avant loin', [a * 0.7 + 6, Math.max(0, a) * 0.4, -Math.abs(a) * 0.4, 0], 1); P.corps = { rot: r }; P.tete = { rot: r * 0.8 }; P.queue = { rot: -18 }; auSol(P, m, 0); P.racine.x = x; return tetes(P, m, t > 0.12); },
    'qd touche': (t, m) => { const k = Math.sin(cl(t / 0.35, 0, 1) * Math.PI), H = m.m.hauteur, P = debout(m); patte(P, m, 'avant', [14 * k, 0, -10 * k, 0], 1); P.corps = { rot: -7 * k }; P.tete = { rot: 22 * k }; P.queue = { rot: 24 * k }; auSol(P, m, 0); P.racine.x = H * 0.09 * k; return tetes(P, m, true); },
    'lapin bond': (t, m, p, vue, dt) => C['bete lapin'](t, m, p, vue, dt),
    'lapin repos': (t, m, p) => { const P = debout(m), n = Math.sin(t * 0.7) > 0.4 ? 1 : 0; P.corps = { rot: 0.6 * Math.sin(t * 2) }; P.tete = { rot: (p.flaire ? -8 : 0) + 2.5 * Math.sin(t * 9) * n }; auSol(P, m, 0); return tetes(P, m, false); },
    'cerf aguets': (t, m, p) => C['bete repos'](t, m, { alerte: p.alerte, agite: p.agite, broute: p.tete ? cl(p.tete / 20, 0, 1) : 0 }),
  };
  // les anciennes animations restent pour les marionnettes d'avant ; une bête articulée joue la version neuve
  for (const n in NEUF) { const vieux = C[n], neuf = NEUF[n]; C[n] = (t, m, p, vue, dt) => (m.m.vues.profil && m.m.vues.profil.parts['avant 1']) || !vieux ? neuf(t, m, p, vue, dt) : vieux(t, m, p, vue, dt); }
  C._betes = { pied, planter, cabre, auSol, patte, debout, allure, tetes, reglage, cycle, A, DEBOUT, PAR };
})();
