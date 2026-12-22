/* =====================================================================
   Clips des marionnettes du niveau 3.3 « La traversée de la forêt »
   - Roromanus : assise (barque), suspendue à une liane, apaise (main tendue),
     regarde au loin (de dos)
   - Nomène, la fée (profil, face, dos) : vole sur place, parle, s'éveille
     (bâille et s'étire en sortant de l'eau), lance sa magie, salue
   - Squelette mineur (profil) : marche, coup de poing, pioche (lève, frappe,
     coincée dans le sol), touché, effondrement
   - Ours : dressé (rugit), frappe le sol, halète (épuisé) ; lapin : bond ;
     cerf : aux aguets ; passeur : rame, repos, parle
   Conventions du moteur : en profil (dessiné regard à gauche), une rotation
   + amène un membre vers l'avant ; pour la racine, + relève l'avant du corps.
   ===================================================================== */
(function () {
  'use strict';
  const M = window.Marionnette, C = M.CLIPS;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const out = (u) => { u = cl(u, 0, 1); return 1 - (1 - u) * (1 - u); };

  // ------------------------------------------------------------ ROROMANUS
  /** Assise (sur le banc de la barque), de profil : cuisses à l'horizontale, mains sur les genoux, petit balancement (p.houle 0..1) */
  C.assise = (t, m, p, vue) => {
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    const H = m.m.hauteur, b = Math.sin(t * 1.7) * (p.houle || 0.5);
    return {
      racine: { y: H * 0.205 + b * 2 }, torse: { rot: 4 + b * 1.5 }, tete: { rot: -3 + Math.sin(t * 0.6) * 3 + (p.tete || 0) },
      'cuisse D': { rot: 86 }, 'tibia D': { rot: -84 }, 'pied D': { rot: 4 }, 'cuisse G': { rot: 80 }, 'tibia G': { rot: -78 }, 'pied G': { rot: 2 },
      'bras haut D': { rot: 22 }, 'avant bras D': { rot: 48 }, 'main D': { geste: 'ouverte dos' }, 'bras haut G': { rot: 16 }, 'avant bras G': { rot: 54 }, 'main G': { geste: 'ouverte dos' },
    };
  };
  /** Suspendue à une liane : bras levés qui tiennent la liane, jambes groupées qui suivent l'élan (p.elan -1..1) */
  C.liane = (t, m, p, vue) => {
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    const e = cl(p.elan || 0, -1, 1);
    return {
      torse: { rot: -4 - e * 6 }, tete: { rot: 8 + e * 4 },
      'bras haut D': { rot: 168 }, 'avant bras D': { rot: 8 }, 'main D': { geste: 'poing cote' }, 'bras haut G': { rot: 160 }, 'avant bras G': { rot: 14 }, 'main G': { geste: 'poing cote' },
      'cuisse D': { rot: 22 + e * 26 }, 'tibia D': { rot: -38 - e * 10 }, 'pied D': { rot: 20 }, 'cuisse G': { rot: 8 + e * 20 }, 'tibia G': { rot: -26 }, 'pied G': { rot: 16 },
    };
  };
  /** Apaise une bête : un pas, la main tendue paume ouverte, la tête un peu penchée, très lentement */
  C.apaise = (t, m, p, vue) => {
    const P = C.repos(t, m, p, vue); if (vue !== 'profil') return P;
    const k = sm(t / 0.6), r = Math.sin(t * 1.4);
    P['bras haut D'] = { rot: 58 * k + r * 2 }; P['avant bras D'] = { rot: 14 * k }; P['main D'] = { geste: 'ouverte dos' };
    P['bras haut G'] = { rot: 10 * k }; P['avant bras G'] = { rot: 30 * k };
    P.torse = { rot: 6 * k }; P.tete = { rot: 7 * k + r }; P['cuisse D'] = { rot: 12 * k }; P['tibia D'] = { rot: -6 * k }; P['cuisse G'] = { rot: -8 * k };
    return P;
  };
  /** Se protège, accroupie, les bras au-dessus de la tête (un cerf bondit par-dessus elle) */
  C.protege = (t, m, p, vue) => {
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    const H = m.m.hauteur, k = sm(t / 0.16), tr = Math.sin(t * 27) * 0.8;
    return { racine: { y: H * 0.115 * k }, torse: { rot: 30 * k + tr }, tete: { rot: 20 * k },
      'bras haut D': { rot: 128 * k }, 'avant bras D': { rot: 74 * k }, 'main D': { geste: 'ouverte dos' }, 'bras haut G': { rot: 112 * k }, 'avant bras G': { rot: 88 * k }, 'main G': { geste: 'ouverte dos' },
      'cuisse D': { rot: 66 * k }, 'tibia D': { rot: -82 * k }, 'pied D': { rot: 14 * k }, 'cuisse G': { rot: 34 * k }, 'tibia G': { rot: -78 * k }, 'pied G': { rot: 34 * k } };
  };
  /** Recule, effrayée : la marche à l'envers, petits pas, buste rejeté en arrière, mains devant elle. p.phase fournie par la scène (diminue quand elle recule) */
  C['recule peur'] = (t, m, p, vue, dt) => {
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    const k = sm(t / 0.25), tr = Math.sin(t * 31) * 0.7 * (p.tremble === undefined ? 1 : p.tremble), q = p.marche === undefined ? 1 : p.marche, P = C.marche(t, m, { phase: p.phase || 0 }, vue, dt) || {}, R = {};
    for (const n of ['cuisse D', 'tibia D', 'pied D', 'cuisse G', 'tibia G', 'pied G']) if (P[n]) R[n] = Object.assign({}, P[n], { rot: (P[n].rot || 0) * 0.62 * q + (1 - q) * ({ 'cuisse D': 16, 'tibia D': -20, 'pied D': 4, 'cuisse G': -12, 'tibia G': -14, 'pied G': 14 }[n] || 0) });
    const H = m.m.hauteur; return Object.assign(R, { racine: { y: H * 0.014 * k }, torse: { rot: -8 * k + tr }, tete: { rot: 7 * k - tr },
      'bras haut D': { rot: 58 * k + tr * 2 }, 'avant bras D': { rot: 78 * k }, 'main D': { geste: 'ouverte dos' }, 'bras haut G': { rot: 38 * k - tr }, 'avant bras G': { rot: 96 * k }, 'main G': { geste: 'ouverte dos' } });
  };
  /** De dos, elle regarde au loin (scène des cerfs, statue) : respiration lente, tête qui suit (p.tete) */
  C.contemple = (t, m, p, vue) => { const P = C.repos(t, m, p, vue); P.tete = { rot: (p.tete || 0) + Math.sin(t * 0.5) * 1.5 }; return P; };

  // ------------------------------------------------------------ NOMÈNE (fée) : profil (regard à gauche), face, dos
  function ailes(t, vue, f, amp) {   // battement : les ailes tournent autour de leur attache, vite
    const a = Math.sin(t * f), b = Math.sin(t * f + 0.6);
    if (vue === 'profil') return { aile: { rot: -14 * amp * a, sx: 1 - 0.18 * amp * (0.5 + 0.5 * a) }, 'aile loin': { rot: 14 * amp * b, sx: 1 - 0.22 * amp * (0.5 + 0.5 * b) } };
    return { 'aile G': { rot: -16 * amp * a, sx: 1 - 0.3 * amp * (0.5 + 0.5 * a) }, 'aile D': { rot: 16 * amp * a, sx: 1 - 0.3 * amp * (0.5 + 0.5 * a) } };
  }
  function corpsFee(t, m, vue, p) {
    const H = m.m.hauteur, b = Math.sin(t * 2.4);
    const P = Object.assign({ racine: { y: -H * 0.04 * b }, bouche: { opacite: 0 } }, ailes(t, vue, p.battement || 26, p.amplitude === undefined ? 1 : p.amplitude));
    // 20 déc. : jambes qui pendent et suivent le vol avec du retard (balancier lent), bras plus souples
    const v = Math.sin(t * 2.4 - 0.9), w2 = Math.sin(t * 1.7);
    if (vue === 'profil') Object.assign(P, { robe: { rot: 3 * Math.sin(t * 1.3) + 2 * v }, tete: { rot: 3 * Math.sin(t * 0.9) + (p.tete || 0) }, jambe: { rot: 10 + 9 * v + 3 * w2 }, 'jambe loin': { rot: -2 + 9 * Math.sin(t * 2.4 - 1.5) - 3 * w2 }, bras: { rot: 12 + 7 * Math.sin(t * 2.4 - 0.4) }, main: { rot: 8 + 6 * Math.sin(t * 2.4 - 0.9) } });
    else Object.assign(P, { robe: { rot: 2 * Math.sin(t * 1.1) }, tete: { rot: 2 * Math.sin(t * 0.8) + (p.tete || 0) }, 'jambe G': { rot: 5 + 6 * v }, 'jambe D': { rot: -5 - 6 * Math.sin(t * 2.4 - 0.2) }, 'bras G': { rot: 9 + 5 * Math.sin(t * 2 - 0.3) }, 'main G': { rot: 6 * Math.sin(t * 2 - 0.8) }, 'bras D': { rot: -9 - 5 * Math.sin(t * 2 + 0.2) }, 'main D': { rot: -6 * Math.sin(t * 2 - 0.3) } });
    return P;
  }
  C['fee vole'] = (t, m, p, vue) => corpsFee(t, m, vue, p);
  /** Parle : petits gestes du bras, la tête qui hoche */
  C['fee parle'] = (t, m, p, vue) => {
    const P = corpsFee(t, m, vue, p), g = Math.sin(t * 5), o = Math.max(0, Math.sin(t * 15) * (0.6 + 0.4 * Math.sin(t * 4.7)));
    P.bouche = { opacite: o > 0.12 ? 1 : 0, sy: 0.45 + 0.75 * o };   // 20 déc. : la bouche s'ouvre en parlant
    if (vue === 'profil') { P.bras = { rot: 40 + 25 * Math.max(0, g) }; P.main = { rot: 20 }; P.tete = { rot: 4 * Math.sin(t * 3.1) }; }
    else { P['bras D'] = { rot: -40 - 30 * Math.max(0, g) }; P.tete = { rot: 3 * Math.sin(t * 3.1) }; }
    return P;
  };
  /** Éveil : elle sort de l'eau en bâillant et s'étire (2,4 s), les ailes s'ouvrent peu à peu */
  C['fee eveil'] = (t, m, p, vue) => {
    const k = sm(t / 2.4), et = Math.sin(cl((t - 0.6) / 1.2, 0, 1) * Math.PI), P = corpsFee(t, m, vue, { amplitude: 0.2 + 0.8 * k, battement: 10 + 16 * k });
    if (vue === 'profil') { P.bras = { rot: 150 * et }; P.tete = { rot: -14 * et }; P.robe = { rot: -6 * et }; }
    else { P['bras G'] = { rot: 140 * et }; P['bras D'] = { rot: -140 * et }; P.tete = { rot: 6 * Math.sin(t * 1.5) * et }; P.robe = { sy: 1 + 0.03 * et }; }
    return P;
  };
  /** Magie : le bras se tend d'un coup vers l'avant (0,5 s) */
  C['fee magie'] = (t, m, p, vue) => {
    const P = corpsFee(t, m, vue, { battement: 34 }), k = t < 0.15 ? out(t / 0.15) : 1 - sm((t - 0.35) / 0.25);
    if (vue === 'profil') { P.bras = { rot: 95 * k }; P.main = { rot: -20 * k }; P.robe = { rot: -8 * k }; } else { P['bras D'] = { rot: -100 * k }; }
    return P;
  };
  /** Salue (au revoir) : la main s'agite */
  C['fee salue'] = (t, m, p, vue) => {
    const P = corpsFee(t, m, vue, p), w = Math.sin(t * 11);
    if (vue === 'profil') { P.bras = { rot: 150 + 18 * w }; P.main = { rot: 20 * w }; } else { P['bras D'] = { rot: -150 - 16 * w }; P['main D'] = { rot: 20 * w }; }
    return P;
  };

  // ------------------------------------------------------------ SQUELETTE MINEUR (profil, regard à gauche)
  function jambesSq(f, A) {
    return { cuisse: { rot: 24 * A * Math.sin(f) }, tibia: { rot: -20 * A * Math.max(0, Math.sin(f + 1.2)) }, 'cuisse loin': { rot: -24 * A * Math.sin(f) }, 'tibia loin': { rot: -20 * A * Math.max(0, -Math.sin(f + 1.2)) } };
  }
  /** Marche raide (p.cadence, p.pioche : il tient sa pioche à deux mains) */
  C['sq marche'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 6); const f = m.phase, H = m.m.hauteur, cl2 = Math.sin(t * 23) * 1.2;
    const P = Object.assign(jambesSq(f, p.amplitude === undefined ? 1 : p.amplitude), { bassin: { y: -H * 0.012 * Math.abs(Math.cos(f)) }, torse: { rot: 4 + 2 * Math.sin(f * 2) }, tete: { rot: -4 + 4 * Math.sin(f * 2 + 1) + cl2 } });
    if (p.pioche) Object.assign(P, { bras: { rot: 48 }, 'avant bras': { rot: 62 }, 'bras loin': { rot: 40 }, 'avant bras loin': { rot: 70 } });
    else Object.assign(P, { bras: { rot: -22 * Math.sin(f) }, 'avant bras': { rot: 18 + 10 * Math.sin(f - 0.5) }, 'bras loin': { rot: 22 * Math.sin(f) }, 'avant bras loin': { rot: 18 - 10 * Math.sin(f - 0.5) } });
    return P;
  };
  C['sq repos'] = (t, m, p) => {
    const P = { torse: { rot: 3 + Math.sin(t * 1.3) }, tete: { rot: -3 + 5 * Math.sin(t * 0.7) + Math.sin(t * 31) * 0.8 }, bras: { rot: 6 }, 'avant bras': { rot: 14 }, 'bras loin': { rot: -4 }, 'avant bras loin': { rot: 12 } };
    if (p.pioche) Object.assign(P, { bras: { rot: 40 }, 'avant bras': { rot: 70 }, 'bras loin': { rot: 34 }, 'avant bras loin': { rot: 76 } });
    return P;
  };
  /** Coup de poing osseux (0,6 s) : il arme, frappe devant ; la frappe compte entre 0,26 et 0,38 s */
  C['sq attaque'] = (t, m) => {
    let h, a, tr;
    if (t < 0.24) { const k = out(t / 0.24); h = lerp(6, -40, k); a = lerp(14, 90, k); tr = lerp(3, -6, k); }
    else if (t < 0.36) { const k = sm((t - 0.24) / 0.12); h = lerp(-40, 95, k); a = lerp(90, 0, k); tr = lerp(-6, 12, k); }
    else { const k = sm((t - 0.36) / 0.24); h = lerp(95, 6, k); a = lerp(0, 14, k); tr = lerp(12, 3, k); }
    return { bras: { rot: h }, 'avant bras': { rot: a }, torse: { rot: tr }, tete: { rot: -tr * 0.5 }, cuisse: { rot: 14 }, 'cuisse loin': { rot: -12 }, 'bras loin': { rot: -10 }, 'avant bras loin': { rot: 30 } };
  };
  /** Coup de pioche (1,5 s) : il la lève haut au-dessus de sa tête (lent, on le voit venir), l'abat devant lui (0,72 à 0,82 s),
      la pioche reste plantée dans le sol jusqu'à 1,3 s (c'est le moment de le frapper), puis il l'arrache */
  C['sq pioche'] = (t, m) => {
    let h, a, tr;
    if (t < 0.62) { const k = sm(t / 0.62); h = lerp(48, 190, k); a = lerp(62, 20, k); tr = lerp(4, -14, k); }
    else if (t < 0.8) { const k = sm((t - 0.62) / 0.18); h = lerp(190, 70, k); a = lerp(20, 8, k); tr = lerp(-14, 30, k); }
    else if (t < 1.3) { const s = Math.sin(t * 40) * 2 * (t < 1.2 ? 1 : 0); h = 70 + s; a = 8; tr = 30 - s; }
    else { const k = sm((t - 1.3) / 0.2); h = lerp(70, 48, k); a = lerp(8, 62, k); tr = lerp(30, 4, k); }
    return { bras: { rot: h }, 'avant bras': { rot: a }, 'bras loin': { rot: h - 8 }, 'avant bras loin': { rot: a + 6 }, torse: { rot: tr }, tete: { rot: -tr * 0.4 }, cuisse: { rot: 18 + tr * 0.3 }, tibia: { rot: -10 }, 'cuisse loin': { rot: -14 }, bassin: { y: m.m.hauteur * 0.01 * Math.max(0, tr) / 30 } };
  };
  C['sq touche'] = (t, m) => { const k = Math.sin(cl(t / 0.35, 0, 1) * Math.PI); return { torse: { rot: -16 * k }, tete: { rot: 22 * k }, bras: { rot: -30 * k }, 'bras loin': { rot: -20 * k }, racine: { x: -m.m.hauteur * 0.04 * k } }; };

  // ------------------------------------------------------------ OURS, LAPIN, CERF (quadrupèdes de profil, regard à gauche)
  const tetes = (cri, rot, y) => ({ 'tete calme': { opacite: cri ? 0 : 1, rot, y: y || 0 }, 'tete cri': { opacite: cri ? 1 : 0, rot, y: y || 0 } });
  function dresse(m, th) {   // se dresse sur ses pattes arrière : rotation autour des pieds arrière (qui restent au sol)
    const I = m.m.vues.profil, pa = I.parts['patte arriere'], L = pa ? pa.pivot[0] - I.V.centre : 300, r = th * Math.PI / 180;
    return { rot: th, x: L - L * Math.cos(r), y: -L * Math.sin(r) };
  }
  /** Ours dressé : il se lève, rugit (gueule ouverte), pattes avant en l'air (p.hauteur 0..1) */
  C['ours dresse'] = (t, m, p) => {
    const k = sm(t / 0.5) * (p.hauteur === undefined ? 1 : p.hauteur), tr = Math.sin(t * 25) * 1.2 * k;
    return Object.assign({ racine: dresse(m, 48 * k + tr), 'patte avant': { rot: 40 * k + 10 * Math.sin(t * 6) * k }, 'patte avant loin': { rot: 30 * k - 10 * Math.sin(t * 6) * k }, 'patte arriere': { rot: -30 * k }, 'patte arriere loin': { rot: -26 * k } }, tetes(t > 0.25, -20 * k + tr));
  };
  /** Frappe le sol (1,1 s) : il se dresse, retombe de tout son poids sur ses pattes avant (impact à 0,62 s) */
  C['ours frappe'] = (t, m) => {
    let th, pa;
    if (t < 0.45) { th = 42 * out(t / 0.45); pa = 50 * out(t / 0.45); }
    else if (t < 0.62) { const k = sm((t - 0.45) / 0.17); th = lerp(42, -6, k); pa = lerp(50, -12, k); }
    else { const k = sm((t - 0.62) / 0.48); th = lerp(-6, 0, k); pa = lerp(-12, 0, k); }
    return Object.assign({ racine: dresse(m, th), 'patte avant': { rot: pa }, 'patte avant loin': { rot: pa * 0.8 }, 'patte arriere': { rot: -th * 0.6 }, 'patte arriere loin': { rot: -th * 0.5 } }, tetes(t > 0.2 && t < 0.9, -th * 0.4));
  };
  /** Épuisé : tête basse, il halète (le corps se soulève), tremble un peu */
  C['ours halete'] = (t, m) => { const H = m.m.hauteur, r = Math.sin(t * 7); return Object.assign({ corps: { rot: 1.5 * r, y: -H * 0.012 * r }, racine: { y: H * 0.02 } }, tetes(r > 0.3, 26 + 3 * r)); };
  /** Recule, apeuré : tête basse et tremblements */
  C['ours peur'] = (t, m) => { const tr = Math.sin(t * 30) * 1.5; return Object.assign({ corps: { rot: tr * 0.5 }, racine: { x: tr } }, tetes(false, 30 + tr)); };
  /** Lapin : un bond (p.cadence bonds par seconde) */
  C['lapin bond'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 2.6) * Math.PI * 2; const u = (m.phase / (Math.PI * 2)) % 1, H = m.m.hauteur, s = Math.sin(u * Math.PI);
    return Object.assign({ racine: { y: -H * 0.35 * s, rot: 10 * Math.cos(u * Math.PI) }, 'patte arriere': { rot: -50 * s }, 'patte arriere loin': { rot: -44 * s }, 'patte avant': { rot: 40 * s }, 'patte avant loin': { rot: 34 * s } }, tetes(false, -6 * s));
  };
  C['lapin repos'] = (t, m, p) => Object.assign({ corps: { rot: 0.6 * Math.sin(t * 2) } }, tetes(false, (p.flaire ? 14 : 0) + 3 * Math.sin(t * 9) * (Math.sin(t * 0.7) > 0.4 ? 1 : 0)));
  /** Cerf aux aguets : tête haute (p.alerte 0..1), oreilles qui bougent, piétine (p.agite) */
  C['cerf aguets'] = (t, m, p) => {
    const a = p.alerte || 0, g = p.agite || 0, P = C['qd repos'](t, m, { tete: -14 * a + 6 * g * Math.sin(t * 3.3) });
    if (g) { P['patte avant'] = { rot: 10 * g * Math.max(0, Math.sin(t * 6)) }; P.corps = { rot: 1.5 * g * Math.sin(t * 4) }; }
    return P;
  };

  // ------------------------------------------------------------ LE PASSEUR DEBOUT (22 déc.) : une longue robe qui touche le sol ; on ne voit pas ses pieds,
  // tout se lit dans le tissu : le poids qui passe d'un côté à l'autre, le bas de la robe et la capuche qui suivent avec du retard.
  /** Debout, immobile : il respire, la capuche dodeline. p.leve 0..1 : il se redresse (0 = encore tassé) ; p.salue 0..1 : il incline la capuche */
  C['debout repos'] = (t, m, p, vue) => {
    const H = m.m.hauteur, u = p.leve === undefined ? 1 : cl(p.leve, 0, 1), k = 1 - Math.pow(1 - u, 3), dep = Math.sin(u * Math.PI) * 0.035, b = Math.sin(t * 1.3), sg = p.salue || 0;
    const P = { corps: { sy: 0.74 + 0.26 * k + dep + 0.006 * b, sx: 1.1 - 0.1 * k - dep * 0.7, rot: (vue === 'profil' ? 9 * (1 - k) + 7 * sg : 0) + 0.4 * Math.sin(t * 0.7) }, capuche: { rot: (vue === 'profil' ? 16 * (1 - k) + 20 * sg : 0) + 1.6 * Math.sin(t * 0.9 - 0.6), y: H * (0.004 * b + (vue === 'profil' ? 0 : 0.012 * sg)) } };
    if (vue === 'profil') { P.robe = { rot: -0.6 * Math.sin(t * 0.7 - 0.5) - 4 * (1 - k) }; P.bras = { rot: 30 + 2 * Math.sin(t * 1.3 - 0.8) + 20 * (1 - k) + (p.bras || 0) }; }
    return P;
  };
  /** Marche : deux temps par cycle (p.vitesse en unités du rig par seconde) ; le corps monte sur l'appui, la robe et la capuche traînent */
  C['debout marche'] = (t, m, p, vue, dt) => {
    const H = m.m.hauteur, fou = H * 0.52; m.phase += dt * ((p.vitesse || H * 0.6) / fou) * Math.PI * 2; const f = m.phase, s = Math.sin(f), h = Math.abs(Math.cos(f)), k = sm(t / 0.3);
    if (vue !== 'profil') return { corps: { rot: 1.6 * s * k, y: -H * 0.014 * h * k }, capuche: { rot: -1.4 * Math.sin(f - 0.7) * k } };
    return { corps: { rot: (4.2 + 1.1 * Math.sin(f * 2 - 0.4)) * k, y: -H * 0.017 * h * k }, robe: { rot: (-3.4 + 4.6 * Math.sin(f * 2 - 1.5)) * k, sx: 1 + 0.05 * s * k }, capuche: { rot: (3 + 2.6 * Math.sin(f * 2 - 1.1)) * k }, bras: { rot: 30 + (-6 + 13 * Math.sin(f - 0.5)) * k + (p.bras || 0) } };
  };
  // ------------------------------------------------------------ LE PASSEUR (assis, regard à gauche) : il rame
  /** Rame : le bras tire vers lui (p.cadence) ; p.force 0..1 */
  C['passeur rame'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 1.6); const f = m.phase, k = p.force === undefined ? 1 : p.force;
    // 20 déc. : la zone peut piloter le bras et le buste (p.bras, p.corps, en degrés) pour que la main suive vraiment la poignée de la rame
    return { bras: { rot: p.bras !== undefined ? p.bras : (-18 + 30 * Math.sin(f)) * k }, corps: { rot: p.corps !== undefined ? p.corps : 3 * Math.sin(f) * k }, capuche: { rot: -2 * Math.sin(f) * k + Math.sin(t * 0.4) + (p.parle ? 3 * Math.sin(t * 3.4) : 0) + 20 * (p.salue || 0) } };
  };
  C['passeur repos'] = (t, m, p) => ({ bras: { rot: -6 + Math.sin(t * 0.8) }, capuche: { rot: (p.tete || 0) + Math.sin(t * 0.5) * 2 }, corps: { rot: Math.sin(t * 0.9) * 0.6 + (p.penche || 0) } });
  C['passeur parle'] = (t, m, p) => ({ bras: { rot: 4 + 12 * Math.max(0, Math.sin(t * 2.6)) }, capuche: { rot: (p.tete || 0) + 3 * Math.sin(t * 3.4) }, corps: { rot: Math.sin(t * 0.9) * 0.8 } });
})();
