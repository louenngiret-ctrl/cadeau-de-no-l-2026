/* =====================================================================
   NIVEAU 3.6 · clips ajoutés pour Roromanus, en 2D (v0.2)
   Au repos elle n'est plus figée : elle respire, change de jambe d'appui, lève les yeux vers la voûte, range une mèche,
   s'étire, tape du pied. En marchant, les pas naissent et meurent avec la vitesse, et le corps suit la pente.
   ===================================================================== */
'use strict';
(function () {
  const C = Marionnette.CLIPS, sin = Math.sin, cl = (v) => Math.max(0, Math.min(1, v)), sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, aj = (P, k, o) => { const q = (P[k] = Object.assign({}, P[k])); for (const c in o) q[c] = c === 'geste' ? o[c] : c === 'sx' || c === 'sy' ? (q[c] === undefined ? 1 : q[c]) * o[c] : (q[c] || 0) + o[c]; };
  const bras = (P, c, h, a, k, g) => { const A = P['bras haut ' + c] || {}, B = P['avant bras ' + c] || {}; P['bras haut ' + c] = { rot: (A.rot || 0) * (1 - k) + h * k }; P['avant bras ' + c] = { rot: (B.rot || 0) * (1 - k) + a * k }; if (g && k > 0.5) P['main ' + c] = { geste: g }; };
  C.ACTES = { regarde: 3.6, meche: 2.2, etire: 2.8, pied: 2.4, epaules: 1.8, main: 2.6 };   // durée de chaque petit geste
  C['repos vivant'] = (t, m, p, vue) => {
    const P = C.repos(t, m, p, vue), H = m.m.hauteur, b = sin(t * 1.55), s = sin(t * 0.41), pr = vue === 'profil', pe = p.pente || 0;
    aj(P, 'torse', { rot: 0.9 * b * 0.5 + 0.8 * s - pe * 5, y: -H * 0.0016 * b }); aj(P, 'tete', { rot: -0.7 * b * 0.5 + 1.6 * sin(t * 0.63 + 1) + 0.9 * sin(t * 1.9) * 0.4, y: -H * 0.0010 * b }); aj(P, 'bras haut D', { rot: 1.8 * sin(t * 1.55 - 0.7) }); aj(P, 'avant bras D', { rot: 4 + 2.4 * sin(t * 1.55 - 1.1) }); aj(P, 'bras haut G', { rot: -1.6 * sin(t * 1.55 - 0.7) }); aj(P, 'avant bras G', { rot: 4 + 2.0 * sin(t * 1.55 - 1.2) });
    if (pr) { const j = 3.2 * (0.5 + 0.5 * s); aj(P, 'cuisse D', { rot: j }); aj(P, 'tibia D', { rot: -1.7 * j }); aj(P, 'pied D', { rot: 0.7 * j }); aj(P, 'cuisse G', { rot: -1.2 }); aj(P, 'pied G', { rot: 1.2 }); }
    const d = C.ACTES[p.acte], u = p.ta; if (!d || u === undefined || u > d) return P; const k = sm(u / 0.45) * sm((d - u) / 0.5), v = u / d; if (!pr) return P;
    if (p.acte === 'regarde') { aj(P, 'tete', { rot: -15 * k + 5 * k * sin(v * 6.28) }); aj(P, 'torse', { rot: 3.5 * k }); bras(P, 'D', 8, 14, k * 0.5); }
    else if (p.acte === 'meche') { const a = sm((v - 0.18) / 0.22) * sm((0.86 - v) / 0.22); bras(P, 'D', 74 + 8 * a, 150 + 7 * sin(v * 14) * a, k, 'plate dos'); aj(P, 'tete', { rot: 7 * k }); }
    else if (p.acte === 'etire') { bras(P, 'D', 172, 8, k, 'poing dos'); bras(P, 'G', 164, 14, k, 'poing dos'); aj(P, 'torse', { rot: 5 * k, sy: 1 + 0.018 * k }); aj(P, 'tete', { rot: -12 * k }); aj(P, 'racine', { y: -H * 0.010 * k }); aj(P, 'pied D', { rot: -14 * k }); aj(P, 'pied G', { rot: -14 * k }); }
    else if (p.acte === 'pied') { const q = Math.max(0, sin(u * 10.5)); aj(P, 'pied D', { rot: 13 * q * k }); aj(P, 'cuisse D', { rot: 6 * k }); aj(P, 'tibia D', { rot: -7 * k }); bras(P, 'D', -40, 84, k, 'poing cote'); aj(P, 'tete', { rot: 3 * sin(u * 5.2) * k }); }
    else if (p.acte === 'epaules') { const q = sin(v * Math.PI); aj(P, 'torse', { y: -H * 0.008 * q }); aj(P, 'tete', { rot: 8 * sin(v * 9.4) * k }); bras(P, 'D', -14 * q, 26, k); bras(P, 'G', -10 * q, 24, k); }
    else if (p.acte === 'main') { bras(P, 'D', 62 + 6 * sin(u * 2.2), 46 + 14 * sin(u * 1.7), k, 'ouverte paume'); aj(P, 'tete', { rot: 9 * k }); aj(P, 'torse', { rot: -3 * k }); }
    return P;
  };
  /** Marche et course avec la pente : elle se penche en montant, se retient en descendant ; l'amplitude suit la vitesse */
  for (const n of ['marche', 'course']) { const f = C[n]; C[n + ' pente'] = (t, m, p, vue, dt) => { const P = f(t, m, p, vue, dt), e = p.pente || 0; if (vue === 'profil') { aj(P, 'torse', { rot: -e * 11 }); aj(P, 'tete', { rot: e * 7 }); aj(P, 'pied D', { rot: e * 12 }); aj(P, 'pied G', { rot: e * 12 }); if (p.freine) { aj(P, 'torse', { rot: 5 * p.freine }); } } return P; }; }
})();
