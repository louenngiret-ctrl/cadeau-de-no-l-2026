/* =====================================================================
   Clips des marionnettes de la forêt (niveaux 3.2 et 3.3)
   - Roromanus : allongée après sa chute (tête relevée), se relève, en garde,
     fouille un buisson, tend les mains, coup de bâton
   - Golem (face) : assis en panne, parle, mange un caillou, se relève, debout,
     tend la main, montre la droite ; (profil) marche lourde
   - Loup et sanglier (profil, dessinés regard à gauche) : repos, marche et
     course, hurlement, attaque, touché
   Conventions du moteur : en profil, pour une marionnette dessinée regard à
   gauche, une rotation + amène un membre « vers l'avant ».
   ===================================================================== */
(function () {
  'use strict';
  const M = window.Marionnette, C = M.CLIPS;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const out = (u) => { u = cl(u, 0, 1); return 1 - (1 - u) * (1 - u); };
  const rebond = (u) => { u = cl(u, 0, 1); const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const vers = (A, B, w) => M.melangerPoses(A, B, w);

  // ------------------------------------------------------------ ROROMANUS
  /** Allongée sur le ventre après sa chute, tête relevée, en appui sur les avant-bras. p.peur : petit tremblement */
  function allongee(t, m, p) {
    const H = m.m.hauteur, tr = (p.peur ? 1.2 : 0.4) * Math.sin(t * 31);
    return {
      racine: { rot: -86, x: -H * 0.02, y: -H * 0.035 },
      torse: { rot: 16 + Math.sin(t * 2.2) * 1.2 }, tete: { rot: p.tete === undefined ? 46 + tr : p.tete },
      'bras haut D': { rot: 100 }, 'avant bras D': { rot: 80 }, 'main D': { geste: 'ouverte dos' },
      'bras haut G': { rot: 92 }, 'avant bras G': { rot: 88 }, 'main G': { geste: 'ouverte dos' },
      'cuisse D': { rot: -6 }, 'tibia D': { rot: 10 + 8 * Math.max(0, Math.sin(t * 1.4)) }, 'pied D': { rot: -82 },
      'cuisse G': { rot: 4 }, 'tibia G': { rot: 4 }, 'pied G': { rot: -80 },
    };
  }
  C.allongee = (t, m, p) => allongee(t, m, p);
  /** En garde : un peu fléchie, poings levés devant (sur ses gardes, mais pas méchante) */
  C.garde = (t, m, p, vue) => {
    const H = m.m.hauteur, b = Math.sin(t * 2.6) * 0.5;
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    return {
      racine: { y: H * 0.018 }, torse: { rot: 7 + b }, tete: { rot: -4 - b },
      'bras haut D': { rot: 32 }, 'avant bras D': { rot: 112 }, 'main D': { geste: 'poing cote' },
      'bras haut G': { rot: 12 }, 'avant bras G': { rot: 120 }, 'main G': { geste: 'poing cote' },
      'cuisse D': { rot: 14 }, 'tibia D': { rot: -16 }, 'cuisse G': { rot: -9 }, 'tibia G': { rot: -8 }, 'pied G': { rot: 9 },
    };
  };
  /** Se relève : d'allongée à debout en garde (1,3 s) : elle pousse sur les bras, ramène un genou, se redresse, petit dépassement */
  C.releve = (t, m, p, vue) => {
    const A = allongee(t, m, {}), Gd = C.garde(t, m, p, 'profil');
    if (t < 0.22) {   // elle pousse sur ses bras, le buste se soulève
      const k = out(t / 0.22), P = vers(A, A, 0);
      P.torse = { rot: lerp(16, 34, k) }; P.tete = { rot: lerp(46, 30, k) }; P['bras haut D'] = { rot: lerp(100, 70, k) }; P['avant bras D'] = { rot: lerp(80, 20, k) }; P['bras haut G'] = { rot: lerp(92, 64, k) }; P['avant bras G'] = { rot: lerp(88, 26, k) };
      return P;
    }
    // coupe masquée par le mouvement : accroupie, mains au sol… puis debout, en garde, avec un petit dépassement
    const K = C.ramasse(0.55, m, {}, 'profil');
    return vers(K, Gd, rebond((t - 0.22) / 0.55));
  };
  /** Fouille un buisson : penchée en avant, le bras qui fouille, la main qui remue. Boucle. */
  C.fouille = (t, m, p, vue) => {
    const H = m.m.hauteur, w = Math.sin(t * 13), k = sm(t / 0.25);
    if (vue !== 'profil') return C.repos(t, m, p, vue);
    return {
      racine: { y: H * 0.05 * k }, torse: { rot: 24 * k }, tete: { rot: -8 * k + 3 * w },
      'bras haut D': { rot: (78 + 8 * w) * k }, 'avant bras D': { rot: (10 + 18 * Math.sin(t * 13 + 1)) * k }, 'main D': { geste: 'ouverte dos' },
      'bras haut G': { rot: 30 * k }, 'avant bras G': { rot: 40 * k },
      'cuisse D': { rot: 26 * k }, 'tibia D': { rot: -30 * k }, 'cuisse G': { rot: -8 * k }, 'tibia G': { rot: -14 * k },
    };
  };
  /** Tend les deux mains en avant (donner les cailloux, recevoir l'artefact) */
  C.tend = (t, m, p, vue) => {
    const k = out(t / 0.3), P = C.repos(t, m, p, vue);
    if (vue !== 'profil') return P;
    P['bras haut D'] = { rot: 70 * k }; P['avant bras D'] = { rot: 25 * k }; P['main D'] = { geste: 'ouverte dos' };
    P['bras haut G'] = { rot: 62 * k }; P['avant bras G'] = { rot: 32 * k }; P['main G'] = { geste: 'ouverte dos' };
    P.torse = { rot: 5 * k }; P.tete = { rot: 4 * k };
    return P;
  };
  /** Coup de bâton : le bâton monte derrière la tête, s'abat devant en arc, suit son élan, revient. 0,42 s */
  C['coup baton'] = (t, m, p, vue) => {
    const H = m.m.hauteur, P = C.repos(t, m, p, vue);
    if (vue !== 'profil') return P;
    let h, a, tr;
    if (t < 0.12) { const k = out(t / 0.12); h = lerp(10, 165, k); a = lerp(20, 40, k); tr = lerp(0, -10, k); }
    else if (t < 0.19) { const k = sm((t - 0.12) / 0.07); h = lerp(165, 40, k); a = lerp(40, 5, k); tr = lerp(-10, 16, k); }
    else { const k = sm((t - 0.24) / 0.18); h = lerp(40, 10, k); a = lerp(5, 20, k); tr = lerp(16, 0, k); }
    P['bras haut D'] = { rot: h }; P['avant bras D'] = { rot: a }; P['main D'] = { geste: 'poing cote' };
    P['bras haut G'] = { rot: lerp(-10, 30, sm(t / 0.2)) }; P['avant bras G'] = { rot: 60 };
    P.torse = { rot: tr }; P.tete = { rot: -tr * 0.4 }; P.racine = { x: -H * 0.03 * Math.max(0, tr) / 16 };
    P['cuisse D'] = { rot: 14 }; P['tibia D'] = { rot: -10 }; P['cuisse G'] = { rot: -10 };
    return P;
  };

  // ------------------------------------------------------------ GOLEM
  // En jeu il est vu de profil (dessiné regard à gauche : + = vers l'avant) ; la vue de face sert aux vidéos.
  // p.e : énergie 0..1 (en panne : dos rond, tête basse) ; p.parle : il fait un geste en parlant
  function assisF(t, m, p) {
    const H = m.m.hauteur, e = cl(p.e || 0, 0, 1), r = Math.sin(t * (1.1 + e)), bas = 1 - e * 0.6, g = p.parle ? Math.sin(t * 3.2) : 0;
    return {
      racine: { y: H * 0.255 }, 'jambe G': { rot: 9, sy: 0.42 }, 'jambe D': { rot: -9, sy: 0.42 },
      torse: { rot: 1.5 * r * bas, sy: 1 - 0.02 * bas + 0.008 * r, y: H * 0.02 * bas },
      tete: { rot: 6 * bas + 4 * g, y: H * 0.035 * bas - H * 0.01 * Math.abs(g) },
      'epaule G': { rot: -6 * bas }, 'coude G': { rot: lerp(18, 6, e) + 4 * r }, 'main G': { rot: lerp(14, 4, e) },
      'epaule D': { rot: 6 * bas - 10 * Math.max(0, -g) }, 'coude D': { rot: -lerp(18, 6, e) - 30 * Math.max(0, -g) }, 'main D': { rot: -lerp(14, 4, e) - 20 * Math.max(0, -g) },
    };
  }
  function assisP(t, m, p) {
    const H = m.m.hauteur, e = cl(p.e || 0, 0, 1), r = Math.sin(t * (1.1 + e)), bas = 1 - e * 0.7, g = p.parle ? Math.sin(t * 3.4) : 0;
    return {
      racine: { y: H * 0.285 }, jambe: { rot: 84 }, 'jambe arriere': { rot: 78 },
      torse: { rot: -16 * bas - 2 + 1.2 * r, sy: 1 + 0.006 * r }, tete: { rot: -14 * bas + 4 * e + 3 * g + 2 * Math.sin(t * 0.7) },
      bras: { rot: 18 + 8 * bas }, 'avant bras': { rot: 18 + 4 * r + (p.parle ? 40 * Math.max(0, g) : 0) },
      'bras arriere': { rot: 12 + 8 * bas }, 'avant bras arriere': { rot: 16 },
    };
  }
  function deboutF(t, m) {
    const H = m.m.hauteur, r = Math.sin(t * 1.6);
    return { torse: { rot: 1 * r, sy: 1 + 0.006 * r }, tete: { rot: 2 * Math.sin(t * 0.9) }, 'epaule G': { rot: 4 }, 'coude G': { rot: 4 + 2 * r }, 'epaule D': { rot: -4 }, 'coude D': { rot: -4 - 2 * r }, bassin: { y: -H * 0.003 * r } };
  }
  function deboutP(t, m, p) {
    const r = Math.sin(t * 1.6), g = p && p.parle ? Math.sin(t * 3.4) : 0;
    return { torse: { rot: 2 + r }, tete: { rot: 2 * Math.sin(t * 0.9) + 3 * g }, bras: { rot: 4 + 3 * r }, 'avant bras': { rot: 8 + (p && p.parle ? 40 * Math.max(0, g) : 0) }, 'bras arriere': { rot: -3 * r }, 'avant bras arriere': { rot: 6 } };
  }
  C['g assis'] = (t, m, p, vue) => vue === 'profil' ? assisP(t, m, p) : assisF(t, m, p);
  C['g debout'] = (t, m, p, vue) => vue === 'profil' ? deboutP(t, m, p) : deboutF(t, m);
  C['g repos profil'] = (t, m, p) => deboutP(t, m, p);
  /** Mange un caillou : la main monte à la bouche, la tête croque. Un cycle = 0,9 s */
  C['g mange'] = (t, m, p, vue) => {
    const u = (t % 0.9) / 0.9, mont = Math.sin(cl(u / 0.55, 0, 1) * Math.PI), cr = u > 0.45 ? Math.abs(Math.sin((u - 0.45) * 40)) * (1 - u) : 0, H = m.m.hauteur;
    if (vue === 'profil') {
      const P = assisP(t, m, p);
      P.bras = { rot: lerp(P.bras.rot, 62, mont) }; P['avant bras'] = { rot: lerp(P['avant bras'].rot, 128, mont) };
      P.tete = { rot: P.tete.rot + 12 * mont, y: H * 0.01 * cr };
      return P;
    }
    const P = assisF(t, m, p);
    P['epaule D'] = { rot: -40 * mont }; P['coude D'] = { rot: 150 * mont }; P['main D'] = { rot: 40 * mont };
    P.tete = { rot: P.tete.rot - 4 * mont, y: P.tete.y + H * 0.012 * cr };
    return P;
  };
  /** Se relève (1,9 s) : il se penche, pousse sur ses mains, se redresse d'un coup et dépasse un peu */
  C['g leve'] = (t, m, p, vue) => {
    const H = m.m.hauteur;
    if (vue === 'profil') {
      const A = assisP(t, m, { e: 1 }), D = deboutP(t, m);
      if (t < 0.6) { const k = sm(t / 0.6), P = vers(A, A, 0); P.torse = { rot: lerp(A.torse.rot, -30, k) }; P.bras = { rot: lerp(A.bras.rot, -10, k) }; P['avant bras'] = { rot: lerp(A['avant bras'].rot, 5, k) }; P['bras arriere'] = { rot: lerp(A['bras arriere'].rot, -12, k) }; P.racine = { y: H * (0.285 + 0.01 * k) }; return P; }
      const k = rebond((t - 0.6) / 1.2), P = vers(A, D, cl(k, 0, 1.1));
      P.racine = { y: H * 0.295 * (1 - k) }; P.jambe = { rot: 84 * (1 - k) }; P['jambe arriere'] = { rot: 78 * (1 - k) };
      return P;
    }
    const A = assisF(t, m, { e: 1 }), D = deboutF(t, m);
    if (t < 0.6) { const k = sm(t / 0.6), P = vers(A, A, 0); P.torse = { rot: 0, y: H * 0.05 * k, sy: 1 - 0.03 * k }; P.tete = { rot: 10 * k }; P['coude G'] = { rot: 30 * k }; P['coude D'] = { rot: -30 * k }; P.racine = { y: H * (0.255 + 0.02 * k) }; return P; }
    const k = rebond((t - 0.6) / 1.2), P = vers(A, D, cl(k, 0, 1.1));
    P.racine = { y: H * 0.275 * (1 - k) }; P['jambe G'] = { rot: 9 * (1 - k), sy: lerp(0.42, 1, cl(k, 0, 1)) }; P['jambe D'] = { rot: -9 * (1 - k), sy: lerp(0.42, 1, cl(k, 0, 1)) };
    return P;
  };
  /** Tend la main vers l'avant (donner l'artefact) */
  C['g donne'] = (t, m, p, vue) => {
    const k = out(t / 0.5);
    if (vue === 'profil') { const P = deboutP(t, m); P.bras = { rot: 78 * k }; P['avant bras'] = { rot: 18 * k }; P.tete = { rot: -4 * k }; P.torse = { rot: 2 - 5 * k }; return P; }
    const P = deboutF(t, m); P['epaule G'] = { rot: 62 * k }; P['coude G'] = { rot: 28 * k }; P['main G'] = { rot: 10 * k }; P.tete = { rot: 6 * k }; P.torse = { rot: 3 * k }; return P;
  };
  /** Montre le chemin (de profil : le bras levé devant lui) */
  C['g pointe'] = (t, m, p, vue) => {
    const k = rebond(t / 0.45);
    if (vue === 'profil') { const P = deboutP(t, m); P.bras = { rot: 112 * k }; P['avant bras'] = { rot: -6 * k }; P.tete = { rot: -6 * k }; return P; }
    const P = deboutF(t, m); P['epaule D'] = { rot: -85 * k }; P['coude D'] = { rot: -12 * k }; P['main D'] = { rot: -8 * k }; P.tete = { rot: -8 * k }; return P;
  };
  /** Marche lourde (profil) */
  C['g marche'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 4.2); const f = m.phase, H = m.m.hauteur;
    return {
      jambe: { rot: 18 * Math.sin(f) }, 'jambe arriere': { rot: -18 * Math.sin(f) },
      bassin: { y: -H * 0.015 * Math.abs(Math.cos(f)) }, torse: { rot: 3 + 2 * Math.sin(f * 2) }, tete: { rot: 2 * Math.sin(f * 2 + 0.6) },
      bras: { rot: -16 * Math.sin(f) }, 'avant bras': { rot: 12 + 8 * Math.sin(f - 0.5) }, 'bras arriere': { rot: 16 * Math.sin(f) }, 'avant bras arriere': { rot: 12 - 8 * Math.sin(f - 0.5) },
    };
  };

  // ------------------------------------------------------------ QUADRUPÈDES (loup, sanglier) : profil, dessinés regard à gauche
  // décalages de repos propres à chaque bête (pattes dessinées en mouvement sur la planche du loup)
  const REPOS = { Loup: {}, Sanglier: { 'patte avant loin': 12, 'patte arriere': -10 } };
  const off = (m, k) => (REPOS[m.m.rig.nom] || {})[k] || 0;
  function pattes(m, f, A) {
    const L = (k, o, s) => ({ rot: off(m, k) + (s || 1) * 26 * A * Math.sin(f + o) });
    return { 'patte avant': L('patte avant', 0), 'patte avant loin': L('patte avant loin', Math.PI * 0.85), 'patte arriere': L('patte arriere', Math.PI * 0.55, 1.1), 'patte arriere loin': L('patte arriere loin', Math.PI * 1.45, 1.1) };
  }
  const tetes = (cri, rot, y) => ({ 'tete calme': { opacite: cri ? 0 : 1, rot, y: y || 0 }, 'tete cri': { opacite: cri ? 1 : 0, rot, y: y || 0 } });
  /** Marche ou course : p.cadence (rad/s), p.amplitude (0..1), p.cri (gueule ouverte) */
  C['qd marche'] = (t, m, p, vue, dt) => {
    m.phase += dt * (p.cadence || 9); const f = m.phase, A = p.amplitude === undefined ? 0.8 : p.amplitude, H = m.m.hauteur;
    return Object.assign(pattes(m, f, A), {
      corps: { rot: 2 * A * Math.sin(f * 2), y: -H * 0.025 * A * Math.abs(Math.sin(f)) },
      queue: { rot: 10 * Math.sin(t * 4) + 8 * A * Math.sin(f) },
    }, tetes(p.cri, -3 * A * Math.sin(f * 2) + (p.tete || 0)));
  };
  /** Immobile, aux aguets : la tête tourne un peu, la queue bat lentement ; p.flaire : museau vers le sol */
  C['qd repos'] = (t, m, p) => Object.assign(pattes(m, 0, 0), {
    corps: { rot: 0.6 * Math.sin(t * 1.5) }, queue: { rot: 9 * Math.sin(t * 1.7) },
  }, tetes(p.cri, (p.flaire ? 22 + 5 * Math.sin(t * 7) : 4 * Math.sin(t * 0.8)) + (p.tete || 0)));
  /** Hurle (loup) : la tête se lève, gueule ouverte, tenue ; 2 s */
  C['qd hurle'] = (t, m) => { const k = sm(t / 0.5) * (1 - sm((t - 1.6) / 0.4)); return Object.assign(pattes(m, 0, 0), { corps: { rot: -4 * k }, queue: { rot: -10 * k } }, tetes(t > 0.3 && t < 1.8, -40 * k + 2 * Math.sin(t * 20) * k)); };
  /** Attaque : se ramasse, bondit en avant, gueule ouverte (0,55 s) ; la morsure est active entre 0,22 et 0,36 s */
  C['qd attaque'] = (t, m) => {
    const H = m.m.hauteur; let x, r;
    if (t < 0.2) { const k = out(t / 0.2); x = -H * 0.06 * k; r = 6 * k; } else if (t < 0.36) { const k = sm((t - 0.2) / 0.16); x = lerp(-H * 0.06, H * 0.22, k); r = lerp(6, -8, k); } else { const k = sm((t - 0.36) / 0.2); x = lerp(H * 0.22, 0, k); r = lerp(-8, 0, k); }
    const P = pattes(m, 0, 0); P['patte avant'].rot += r * 3; P['patte avant loin'].rot += r * 3;
    return Object.assign(P, { racine: { x }, corps: { rot: r }, queue: { rot: 20 * Math.sin(t * 10) } }, tetes(t > 0.12, -6));
  };
  /** Touché : recul, tête rejetée */
  C['qd touche'] = (t, m) => { const k = Math.sin(cl(t / 0.35, 0, 1) * Math.PI), H = m.m.hauteur; return Object.assign(pattes(m, 0, 0), { racine: { x: -H * 0.08 * k }, corps: { rot: 8 * k }, queue: { rot: -25 * k } }, tetes(true, 18 * k)); };
})();
