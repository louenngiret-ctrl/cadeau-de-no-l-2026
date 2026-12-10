/* =====================================================================
   Clips de jeu pour le moteur des marionnettes (v2.1)
   - Héroïnes : frappe (coup de poing alterné), tir (lance-pierre), touche (dégâts)
   - Ennemis : chauve-souris, rat, zombie
   Conventions (voir moteur) : en profil, la rotation + d'un bras amène la main
   « vers l'avant » quand la marionnette est dessinée regard à gauche ; pour les
   marionnettes dessinées regard à droite (zombie, rat), l'avant est −.
   ===================================================================== */
(function () {
  'use strict';
  const M = window.Marionnette, C = M.CLIPS;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const out = (u) => { u = cl(u, 0, 1); return 1 - (1 - u) * (1 - u); };
  // sens « vers l'avant » d'une marionnette en profil : +1 si dessinée regard à gauche
  const sens = (m) => ((m.m.vues.profil && m.m.vues.profil.V.regard) || 'gauche') === 'gauche' ? 1 : -1;
  // mélange une pose vers une autre (poids w de la seconde)
  function vers(A, B, w) {
    const P = {}; const ks = new Set([...Object.keys(A), ...Object.keys(B)]);
    for (const k of ks) {
      const a = A[k] || {}, b = B[k] || {}; const o = {};
      for (const c of ['rot', 'x', 'y']) o[c] = lerp(a[c] || 0, b[c] || 0, w);
      for (const c of ['sx', 'sy']) if (a[c] !== undefined || b[c] !== undefined) o[c] = lerp(a[c] === undefined ? 1 : a[c], b[c] === undefined ? 1 : b[c], w);
      const g = w > 0.5 ? b.geste : a.geste; if (g) o.geste = g;
      P[k] = o;
    }
    return P;
  }

  // ------------------------------------------------------------ HÉROÏNES
  /** Coup de poing : p.cote 'D' (bras côté caméra) ou 'G'. Anticipation, frappe en 2 images, tenue, retour. Durée 0,34 s. */
  C.frappe = (t, m, p, vue) => {
    const c = p.cote || 'D', o = c === 'D' ? 'G' : 'D', H = m.m.hauteur, s = sens(m);
    const R = C.repos(t, m, p, vue);
    if (vue !== 'profil') return R;
    const arm = (h, a) => ({ ['bras haut ' + c]: { rot: s * h }, ['avant bras ' + c]: { rot: s * a } });
    let P;
    if (t < 0.07) { const k = out(t / 0.07); P = Object.assign(arm(-30 * k, 115 * k), { torse: { rot: s * 6 * k }, tete: { rot: -s * 3 * k } }); }
    else if (t < 0.11) { const k = sm((t - 0.07) / 0.04); P = Object.assign(arm(lerp(-30, 94, k), lerp(115, 2, k)), { torse: { rot: s * lerp(6, -13, k) }, tete: { rot: s * lerp(-3, 5, k) }, bassin: { rot: -s * 4 * k }, racine: { x: -s * H * 0.035 * k } }); }
    else { const k = 1 - sm((t - 0.2) / 0.14); const h = lerp(94, 86, sm((t - 0.11) / 0.09)); P = Object.assign(arm(h * k, 2 + 8 * (1 - k)), { torse: { rot: -s * 13 * k }, tete: { rot: s * 5 * k }, bassin: { rot: -s * 4 * k }, racine: { x: -s * H * 0.035 * k } }); }
    P['main ' + c] = { geste: 'poing cote' };
    P['bras haut ' + o] = { rot: s * -14 }; P['avant bras ' + o] = { rot: s * 70 }; P['main ' + o] = { geste: 'poing cote' };
    const k2 = t < 0.07 ? 0 : t < 0.2 ? 1 : 1 - sm((t - 0.2) / 0.14);
    P['cuisse D'] = { rot: 16 * k2 }; P['tibia D'] = { rot: -10 * k2 }; P['cuisse G'] = { rot: -12 * k2 }; P['pied G'] = { rot: 10 * k2 };
    for (const k of Object.keys(R)) if (!P[k]) P[k] = R[k];
    return P;
  };
  /** Lance-pierre : p.charge 0..1 (tension), p.lache = temps depuis le lâcher (ou -1). Bras côté caméra tient le bois, l'autre tire l'élastique. */
  C.tir = (t, m, p, vue) => {
    const s = sens(m), P = C.repos(t, m, p, vue);
    if (vue !== 'profil') return P;
    const ch = cl(p.charge || 0, 0, 1), k = out(t / 0.1);
    let hD = 88 * k, aD = 2;
    let hG = lerp(60, -10, ch) * k, aG = lerp(40, 135, ch) * k;
    if (p.lache >= 0) { const r = out(p.lache / 0.08); hG = lerp(hG, 70, r); aG = lerp(aG, 15, r); }
    P['bras haut D'] = { rot: s * hD }; P['avant bras D'] = { rot: s * aD }; P['main D'] = { geste: 'poing cote' };
    P['bras haut G'] = { rot: s * hG }; P['avant bras G'] = { rot: s * aG }; P['main G'] = { geste: 'poing pouce' };
    P.torse = { rot: s * 4 * ch * k }; P.tete = { rot: -s * 2 * ch };
    P['cuisse D'] = { rot: 10 * k }; P['cuisse G'] = { rot: -10 * k }; P['pied G'] = { rot: 8 * k };
    return P;
  };
  /** Touchée : recul, bras qui protègent. 0,3 s */
  C.touche = (t, m, p, vue) => {
    const s = sens(m), H = m.m.hauteur, k = Math.sin(cl(t / 0.3, 0, 1) * Math.PI);
    const P = C.repos(t, m, p, vue);
    if (vue === 'profil') {
      P.torse = { rot: s * 16 * k }; P.tete = { rot: s * 10 * k }; P.racine = { x: s * H * 0.04 * k, y: H * 0.01 * k };
      P['bras haut D'] = { rot: s * 55 * k }; P['avant bras D'] = { rot: s * 95 * k }; P['bras haut G'] = { rot: s * 40 * k }; P['avant bras G'] = { rot: s * 90 * k };
    } else { P.racine = { y: H * 0.02 * k }; P.tete = { rot: 6 * Math.sin(t * 40) * (1 - t / 0.3) }; }
    return P;
  };

  // ------------------------------------------------------------ CHAUVE-SOURIS (vue de face)
  /** Vol : p.cri (0/1) bouche ouverte, p.battement (Hz) */
  C['cs vol'] = (t, m, p) => {
    const f = p.battement || 7, w = Math.sin(t * 2 * Math.PI * f), H = m.m.hauteur;
    const a = 34 * w + 6;
    return {
      'aile G': { rot: a, sx: 0.78 + 0.22 * Math.cos(t * 2 * Math.PI * f) }, 'aile D': { rot: -a, sx: 0.78 + 0.22 * Math.cos(t * 2 * Math.PI * f) },
      corps: { rot: 3 * Math.sin(t * 2.1) }, racine: { y: -H * 0.05 * w },
      'tete calme': { opacite: p.cri ? 0 : 1, rot: 4 * Math.sin(t * 3.3) }, 'tete cri': { opacite: p.cri ? 1 : 0, rot: 4 * Math.sin(t * 3.3) },
    };
  };
  /** Endormie, suspendue (le jeu la retourne) : ailes repliées, petit balancement */
  C['cs dort'] = (t) => ({
    'aile G': { rot: -78, sx: 0.42 }, 'aile D': { rot: 78, sx: 0.42 }, racine: { rot: 3 * Math.sin(t * 1.3) },
    'tete calme': { opacite: 1 }, 'tete cri': { opacite: 0 },
  });
  /** Chute (morte) : ailes molles */
  C['cs chute'] = (t) => ({ 'aile G': { rot: -40 + 20 * Math.sin(t * 9), sx: 0.6 }, 'aile D': { rot: 40 - 20 * Math.sin(t * 9), sx: 0.6 }, racine: { rot: t * 520 }, 'tete calme': { opacite: 0 }, 'tete cri': { opacite: 1 } });

  // ------------------------------------------------------------ RAT (profil, regard à droite)
  C['rat court'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 11); const f = m.phase, A = p.amplitude === undefined ? 1 : p.amplitude, H = m.m.hauteur;
    const L = (o, k) => ({ rot: -k * 28 * A * Math.sin(f + o) });
    return {
      'patte avant D': L(0, 1), 'patte avant G': L(Math.PI, 1), 'patte arriere D': L(Math.PI * 0.9, 1.1), 'patte arriere G': L(-0.1, 1.1),
      corps: { rot: 2.5 * A * Math.sin(f * 2), y: -H * 0.03 * A * Math.abs(Math.sin(f)) },
      queue: { rot: 8 * Math.sin(t * 5) + 6 * A * Math.sin(f) },
      'tete calme': { opacite: p.cri ? 0 : 1, rot: -3 * A * Math.sin(f * 2) }, 'tete cri': { opacite: p.cri ? 1 : 0, rot: -3 * A * Math.sin(f * 2) },
    };
  };
  C['rat mord'] = (t, m, p) => {
    const k = Math.sin(cl(t / 0.32, 0, 1) * Math.PI), H = m.m.hauteur;
    return { corps: { rot: -6 * k, x: H * 0.25 * k }, 'tete cri': { opacite: 1, rot: -12 * k }, 'tete calme': { opacite: 0 }, queue: { rot: 20 * k }, 'patte avant D': { rot: -30 * k }, 'patte avant G': { rot: -20 * k } };
  };

  // ------------------------------------------------------------ ZOMBIE
  /** Sortie du cercueil (face) : bras qui pendent, tête qui roule, petit déhanché */
  C['z face'] = (t, m) => ({
    torse: { rot: 3 * Math.sin(t * 1.7) }, tete: { rot: 10 * Math.sin(t * 1.3) + 4 }, 'bras G': { rot: 6 + 5 * Math.sin(t * 2.1) }, 'bras D': { rot: -6 - 5 * Math.sin(t * 2.3 + 1) },
    'jambe G': { rot: 2 * Math.sin(t * 2) }, 'jambe D': { rot: -2 * Math.sin(t * 2) },
  });
  /** Marche traînante, bras tendus. p.vitesse règle la cadence. */
  C['z marche'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 3.2); const f = m.phase, H = m.m.hauteur;
    const pas = 20 * Math.sin(f);
    return {
      jambe: { rot: -pas }, 'jambe arriere': { rot: pas },
      bassin: { y: -H * 0.012 * Math.abs(Math.cos(f)) },
      torse: { rot: 9 + 3 * Math.sin(f * 2) }, tete: { rot: 8 + 6 * Math.sin(f + 1) },
      bras: { rot: -78 + 7 * Math.sin(f * 2 + 0.5) }, 'bras arriere': { rot: -70 + 7 * Math.sin(f * 2 + 2) },
    };
  };
  /** Attaque : bras levés (0,45 s), griffe (0,12 s), retour. Coup actif entre 0,45 et 0,6 s. */
  C['z attaque'] = (t) => {
    let b, tr;
    if (t < 0.45) { const k = out(t / 0.45); b = lerp(-78, -165, k); tr = lerp(9, -6, k); }
    else if (t < 0.57) { const k = sm((t - 0.45) / 0.12); b = lerp(-165, -40, k); tr = lerp(-6, 22, k); }
    else { const k = sm((t - 0.57) / 0.5); b = lerp(-40, -78, k); tr = lerp(22, 9, k); }
    return { bras: { rot: b }, 'bras arriere': { rot: b + 12 }, torse: { rot: tr }, tete: { rot: tr * 0.5 }, jambe: { rot: -8 }, 'jambe arriere': { rot: 10 } };
  };
  /** Touché : recul */
  C['z touche'] = (t, m) => {
    const k = Math.sin(cl(t / 0.35, 0, 1) * Math.PI), H = m.m.hauteur;
    return { torse: { rot: -14 * k }, tete: { rot: -20 * k }, bras: { rot: -50 + 30 * k }, 'bras arriere': { rot: -40 + 30 * k }, racine: { x: -H * 0.03 * k } };
  };
  /** Mort : tombe en arrière */
  C['z mort'] = (t, m) => {
    const k = out(t / 0.6), H = m.m.hauteur;
    return { racine: { rot: -82 * k, y: H * 0.05 * k, x: -H * 0.1 * k }, bras: { rot: -110 * k }, 'bras arriere': { rot: -90 * k }, tete: { rot: -15 * k }, jambe: { rot: 10 * k } };
  };
  M.melangerPoses = vers;
})();
