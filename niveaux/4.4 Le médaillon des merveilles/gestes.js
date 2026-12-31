/* =====================================================================
   NIVEAU 4.4 · les gestes de cinéma de Violetta, d'Arwenou et des héroïnes
   Mêmes réglages que « commun/clips 3d.js » : R et L = mains (x vers l'extérieur, y, z vers l'avant), w = direction de l'arme,
   tr tl tw = buste (penché, incliné, tourné), hr hl hw = tête, p = bassin, f = pieds.
   ===================================================================== */
'use strict';
N44.creations.push(function (N) {
  const K = CLIPS3D.armure, H = CLIPS3D.heroine, S = Math.sin, met = Object.assign, { cl, lerp } = J2D, doux = N.doux, N0 = SQUELETTE.NEUTRE;
  const val = (a, k) => (a[k] === undefined ? N0[k] : a[k]), meler = (P, a, b, u) => { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) P[k] = lerp(val(a, k), val(b, k), u); };
  /** Suite de poses : [[seconde, pose, 'a' accélère, 'f' freine], …] */
  const suite = (P, t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) { met(P, L[i][1]); return; } const u = (t - L[i][0]) / (L[i + 1][0] - L[i][0]), m = L[i + 1][2]; meler(P, L[i][1], L[i + 1][1], m === 'a' ? Math.pow(u, 2.6) : m === 'f' ? 1 - Math.pow(1 - u, 3) : doux(u)); };
  const TRAINE = { Rx: 0.42, Ry: -0.80, Rz: -0.36, wx: 0.14, wy: -0.66, wz: -0.74, mR: 1, Lx: 0.20, Ly: -0.90, Lz: 0.06, hr: 0.40, tr: 0.10, tw: -0.20, hw: 0.12 };
  const EPAULE = { Rx: 0.10, Ry: -0.32, Rz: 0.44, Re: 0.25, wx: 0.62, wy: 0.56, wz: -0.55, mR: 1, Lx: 0.26, Ly: -0.86, Lz: 0.06, Le: 0.1, tr: -0.05, tw: 0.10, hr: -0.02 };
  /** Elle avance lentement, tête basse, la hache traînée derrière elle */
  K.traine = (P, t, q, p, dt) => { K.marche(P, t, { garde: false }, p, dt); const lz = P.Lz; met(P, TRAINE); P.Lz = lz * 0.6; P.tl = 0.03 * S(t * 2.2); };
  K.traineFixe = (P, t) => { met(P, TRAINE, { fLx: 0.08, fRx: 0.10, fLz: 0.10, fRz: -0.10, py: -0.02 }); P.tr += 0.02 * S(t * 1.6); };
  /** La tête se relève (q.d), puis la hache passe sur l'épaule */
  K.releveTete = (P, t, q) => { const d = q.d || 0.9, a = met({}, TRAINE, { fLx: 0.08, fRx: 0.10, fLz: 0.10, fRz: -0.10, py: -0.02 }); suite(P, t, [[0, a], [d, met({}, a, { hr: -0.10, tr: 0.0 })]]); P.tr += 0.015 * S(t * 1.6); };
  K.hacheEpaule = (P, t, q, p) => { p.raide = 1.2; const a = met({}, TRAINE, { hr: 0.0, fLx: 0.08, fRx: 0.10, fLz: 0.10, fRz: -0.10 }), b = met({}, EPAULE, { fLx: 0.10, fRx: 0.10, fLz: 0.04, fRz: -0.12 }); suite(P, t, [[0, a], [0.20, met({}, a, { Rz: -0.46, tw: -0.40, py: -0.06 })], [0.50, met({}, b, { Rx: 0.44, Ry: 0.50, Rz: 0.40, wx: 0.25, wy: 0.95, wz: 0.10, tw: 0.10, py: 0.0 }), 'a'], [0.72, met({}, b, { py: -0.05, tr: 0.02 }), 'f'], [0.95, b]]); if (t > 0.95) { P.py -= 0.006 + 0.008 * S(t * 1.5); P.hw += q.tete || 0; } };
  /** Hache sur l'épaule : debout ou en marche ; q.tete = tête tournée, q.haut = menton levé */
  K.epaule = (P, t, q) => { met(P, EPAULE, { fLx: 0.10, fRx: 0.10, fLz: 0.04, fRz: -0.12 }); P.py = -0.008 + 0.008 * S(t * 1.5); P.tl = 0.015 * S(t * 0.9); P.hw += q.tete || 0; P.hr += (q.haut || 0) + 0.02 * S(t * 1.1); if (q.parle) { P.hr += 0.04 * S(t * 7.3) * (0.5 + 0.5 * S(t * 2.1)); P.hl = 0.03 * S(t * 2.7); } };
  K.marcheEpaule = (P, t, q, p, dt) => { K.marche(P, t, { garde: false }, p, dt); const lz = P.Lz, tw = P.tw; met(P, EPAULE); P.Lz = lz; P.tw = tw * 0.6 + 0.05; P.hw = q.tete || 0; P.hr = -0.02; };
  /** Le cri : elle se ramasse, puis tout s'ouvre, hache au bout du bras */
  K.rugit = (P, t, q, p) => { p.raide = 1.5; const a = { Rx: 0.10, Ry: -0.40, Rz: 0.40, wx: 0.3, wy: 0.7, wz: 0.5, mR: 1, mL: 1, Lx: 0.05, Ly: -0.40, Lz: 0.42, tr: 0.42, hr: 0.46, py: -0.24, fLz: 0.26, fRz: -0.28, fLx: 0.14, fRx: 0.16 }, b = { Rx: 0.92, Ry: 0.06, Rz: 0.12, wx: 0.86, wy: 0.50, wz: 0.10, mR: 1, mL: 1, Lx: 0.86, Ly: -0.10, Lz: 0.24, tr: -0.26, hr: -0.40, py: -0.12, fLz: 0.30, fRz: -0.30, fLx: 0.20, fRx: 0.22 }; suite(P, t, [[0, K_GARDE], [0.34, a], [0.52, b, 'a'], [q.d || 1.7, b], [(q.d || 1.7) + 0.5, K_GARDE]]); if (t > 0.5 && t < (q.d || 1.7)) { const s = S(t * 46); P.tr += 0.010 * s; P.hr += 0.014 * s; P.Ly += 0.012 * s; P.Ry += 0.012 * s; } };
  const K_GARDE = { Rx: 0.02, Ry: -0.42, Rz: 0.44, wx: 0.42, wy: 0.86, wz: 0.24, mR: 1, mL: 1, dm: 1, tw: -0.34, hw: 0.30, py: -0.14, fLz: 0.30, fRz: -0.30, fRx: 0.18 };
  /** Après l'impact : un genou à terre, la hache plantée, puis elle se relève sans se presser */
  K.apresChoc = (P, t, q, p) => { p.raide = 1.1; const a = { fLz: 0.30, fRz: -0.46, fRr: 1.25, fLx: 0.10, py: -0.48, tr: 0.52, pr: 0.12, hr: 0.30, Rx: 0.02, Ry: -0.46, Rz: 0.66, wx: 0.0, wy: -0.90, wz: 0.44, mR: 1, mL: 1, Lx: 0.50, Ly: -0.62, Lz: 0.30, kL: 0.2 }, d = q.d || 1.0; suite(P, t, [[0, a], [d, a], [d + 0.7, met({}, a, { hr: -0.16, tr: 0.40 })], [d + 1.7, { fLz: 0.10, fRz: -0.16, fLx: 0.10, fRx: 0.10, py: -0.03, tr: 0.06, hr: -0.02, Rx: 0.40, Ry: -0.70, Rz: 0.40, wx: 0.30, wy: -0.80, wz: 0.52, mR: 1, Lx: 0.24, Ly: -0.88, Lz: 0.08 }], [d + 2.3, met({}, EPAULE, { fLx: 0.10, fRx: 0.10, fLz: 0.04, fRz: -0.12 })]]); if (t < d) P.tr += 0.02 * S(t * 3.2); P.hw = lerp(P.hw || 0, q.tete || 0, doux((t - d - 1.2) / 0.8)); };
  // ------------------------------------------------------------ Arwenou : elle regarde ses mains, elle ne comprend pas qu'elle est là ; puis la main sur le cœur
  K.sesMains = (P, t) => { const k = doux(t / 0.8); met(P, { Rx: lerp(0.16, 0.10, k), Ry: lerp(-0.92, -0.40, k) + 0.02 * S(t * 1.6), Rz: lerp(0.1, 0.44, k), Lx: lerp(0.16, 0.12, k), Ly: lerp(-0.92, -0.44, k) + 0.02 * S(t * 1.6 + 0.7), Lz: lerp(0.1, 0.42, k), hr: 0.34 * k, hw: 0.10 * S(t * 0.9), tr: 0.06 * k, fLx: 0.05, fRx: 0.05 }); };
  K.bras_ouvert = (P, t) => { met(P, { Rx: 0.16, Ry: -0.90, Rz: 0.08, Lx: 0.72, Ly: -0.10 + 0.02 * S(t * 1.8), Lz: 0.46, Le: 0.1, tw: 0.22, hw: 0.10, tr: -0.03, fLx: 0.06, fRx: 0.06 }); };
  N.POSES44 = { TRAINE, EPAULE };
  /** Elles ont gagné : les deux poings en l'air, coudes pliés, le corps qui rebondit */
  H.youpi = (P, t, q, p) => { const w = (p.v || 1) * 9.5, b = Math.abs(S(t * w * 0.5)) * Math.max(0.30, 1 - t * 0.32), u = doux(t / 0.22), g = 0.05 * S(t * w * 0.5); met(P, { py: -0.05 + 0.13 * b, fLy: 0.11 * b, fRy: 0.11 * b, fLr: 0.35 * b, fRr: 0.35 * b, fLx: 0.05, fRx: 0.05, tr: -0.07, hr: -0.08, hl: 0.09 * S(t * w * 0.5), tl: 0.06 * S(t * w * 0.5), Rx: lerp(0.2, 0.31, u), Ry: lerp(-0.5, 0.10 + 0.24 * b + g, u), Rz: lerp(0.2, 0.26, u), Re: 0.1, mR: 1, Lx: lerp(0.2, 0.31, u), Ly: lerp(-0.5, 0.10 + 0.24 * b - g, u), Lz: lerp(0.2, 0.26, u), Le: 0.1, mL: 1 }); };
  /** « Yes ! » : le poing monte, puis tire vers le bas d'un coup sec, deux fois */
  H.yes = (P, t, q, p) => { const k = Math.min(1, t / 0.16), c = t < 1.5 ? (t % 0.62) / 0.62 : 1, m = c < 0.3 ? doux(c / 0.3) : 1 - Math.pow(Math.min(1, (c - 0.3) / 0.22), 2); met(P, { py: -0.05 + 0.05 * m, tr: -0.04 + 0.10 * (1 - m), tw: 0.10 * (1 - m), hr: 0.04 * (1 - m) - 0.06 * m, Rx: 0.27, Ry: lerp(-0.4, lerp(-0.12, 0.34, m), k), Rz: lerp(0.2, 0.32, k), Re: 0.1, mR: 1, Lx: 0.20, Ly: -0.82 + 0.03 * m, Lz: 0.10, Le: 0.15, mL: 1, fLx: 0.05, fRx: 0.07 }); };
});
