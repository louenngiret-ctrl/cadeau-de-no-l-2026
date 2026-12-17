/* =====================================================================
   Clips du niveau 2.3 « La fresque des héros »
   - Héroïnes (profil, regard à gauche : + = vers l'avant) : souleve (essaie de
     lever la cage), onde (ouvre la boîte magique devant elle), tend main,
     manivelle
   - Squelette : un seul clip piloté par le jeu (eveil, bouche, rire)
   ===================================================================== */
(function () {
  'use strict';
  const M = window.Marionnette, C = M.CLIPS;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const out = (u) => { u = cl(u, 0, 1); return 1 - (1 - u) * (1 - u); };

  /** Soulever une charge trop lourde : elle plie les genoux, attrape les barreaux, tire de toutes ses forces (p.force 0..1), tremble */
  C.souleve = (t, m, p, vue) => {
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    const H = m.m.hauteur, k = sm(t / 0.3), f = cl(p.force || 0, 0, 1), tr = f * Math.sin(t * 47) * 1.6;
    return {
      racine: { y: H * lerp(0.075, 0.035, f) * k, x: H * 0.02 * f },
      torse: { rot: lerp(22, -6, f) * k + tr }, tete: { rot: lerp(-4, 14, f) * k - tr },
      'bras haut D': { rot: lerp(62, 46, f) * k + tr }, 'avant bras D': { rot: lerp(6, 26, f) * k }, 'main D': { geste: 'poing cote' },
      'bras haut G': { rot: lerp(54, 38, f) * k - tr }, 'avant bras G': { rot: lerp(10, 30, f) * k }, 'main G': { geste: 'poing cote' },
      'cuisse D': { rot: 40 * k }, 'tibia D': { rot: -62 * k }, 'pied D': { rot: 22 * k },
      'cuisse G': { rot: 8 * k }, 'tibia G': { rot: -52 * k }, 'pied G': { rot: 44 * k },
    };
  };
  /** Boîte magique : elle la ramène contre elle (0,14 s), la présente devant, bras tendus, encaisse le souffle, puis la range. 0,95 s */
  C.onde = (t, m, p, vue) => {
    const H = m.m.hauteur, P = C.repos(t, m, p, vue);
    if (vue !== 'profil') return P;
    let h, a, tr, rec;
    if (t < 0.14) { const k = out(t / 0.14); h = lerp(0, 26, k); a = lerp(8, 104, k); tr = lerp(0, 5, k); rec = 0; }
    else if (t < 0.28) { const k = sm((t - 0.14) / 0.14); h = lerp(26, 66, k); a = lerp(104, 26, k); tr = lerp(5, -7, k); rec = 0; }
    else if (t < 0.74) { const k = t - 0.28; h = 66 + 1.5 * Math.sin(t * 60) * Math.exp(-k * 5); a = 26; tr = -7 + 13 * out(k / 0.12) * Math.exp(-k * 2.2); rec = out(k / 0.1) * Math.exp(-k * 3); }
    else { const k = sm((t - 0.74) / 0.21); h = lerp(66, 4, k); a = lerp(26, 10, k); tr = lerp(-1, 0, k); rec = 0; }
    P['bras haut D'] = { rot: h }; P['avant bras D'] = { rot: a }; P['main D'] = { geste: 'ouverte dos' };
    P['bras haut G'] = { rot: h - 5 }; P['avant bras G'] = { rot: a + 6 }; P['main G'] = { geste: 'ouverte dos' };
    P.torse = { rot: tr }; P.tete = { rot: -tr * 0.5 }; P.racine = { x: H * 0.03 * rec };
    P['cuisse D'] = { rot: 13 }; P['tibia D'] = { rot: -8 }; P['cuisse G'] = { rot: -12 }; P['pied G'] = { rot: 11 };
    return P;
  };
  /** Tend une main devant elle (tourner une clé, toucher) */
  C['tend main'] = (t, m, p, vue) => {
    const P = C.repos(t, m, p, vue), k = out(t / 0.25); if (vue !== 'profil') return P;
    P['bras haut D'] = { rot: 74 * k }; P['avant bras D'] = { rot: 12 * k }; P['main D'] = { geste: 'poing cote' }; P.torse = { rot: -3 * k };
    return P;
  };
  /** Tient la poignée d'une porte vue de côté : bras tendu à hauteur de poignée, main fermée dessus ; p.tire 0..1 : elle tire (le buste recule, le coude plie) */
  C.poignee = (t, m, p, vue) => {
    const P = C.repos(t, m, p, vue), k = out(t / 0.28), y = p.tire || 0; if (vue !== 'profil') return P;
    P['bras haut D'] = { rot: lerp(70, 67, y) * k }; P['avant bras D'] = { rot: lerp(24, 40, y) * k }; P['main D'] = { geste: 'poing cote' }; P.torse = { rot: lerp(3, -4, y) * k }; P.tete = { rot: 4 * k };
    P['cuisse D'] = { rot: 9 * k }; P['cuisse G'] = { rot: -9 * k }; P['pied G'] = { rot: 8 * k };
    return P;
  };
  /** Tourne la manivelle : les bras suivent l'angle donné par le jeu (p.angle, en radians) */
  C.manivelle = (t, m, p, vue) => {
    const P = C.repos(t, m, p, vue), a = p.angle || 0; if (vue !== 'profil') return P;
    P['bras haut D'] = { rot: 52 + 16 * Math.cos(a) }; P['avant bras D'] = { rot: 30 + 20 * Math.sin(a) }; P['main D'] = { geste: 'poing cote' };
    P['bras haut G'] = { rot: 46 + 16 * Math.cos(a) }; P['avant bras G'] = { rot: 34 + 20 * Math.sin(a) }; P['main G'] = { geste: 'poing cote' };
    P.torse = { rot: -5 + 4 * Math.cos(a) }; P['cuisse D'] = { rot: 12 }; P['cuisse G'] = { rot: -12 }; P['pied G'] = { rot: 11 };
    return P;
  };

  /** Squelette à genoux. p.eveil 0 (tête pendante) .. 1 (il regarde devant lui) ; p.bouche 0..1 ; p.las : il baisse un peu la tête (souvenirs) */
  C.squelette = (t, m, p) => {
    const e = cl(p.eveil || 0, 0, 1.15), b = cl(p.bouche || 0, 0, 1), las = p.las || 0, v = Math.min(1, e);
    return {
      corps: { rot: v * (0.5 * Math.sin(t * 1.3)) },
      cou: { rot: lerp(-4, 22, e) - 9 * las + v * 1.2 * Math.sin(t * 0.9) },
      tete: { rot: lerp(-80, -14, e) - 16 * las + v * 2.2 * Math.sin(t * 1.15 + 1) + 2.2 * b },
      machoire: { rot: -lerp(9, 2, v) - 17 * b },
      chaine: { rot: 1.2 * Math.sin(t * 1.7) * (0.3 + b) },
    };
  };
})();
