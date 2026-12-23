/* Les films du farfadet : une fonction par film, tout est fonction du temps (rendu image par image par rendu.py).
   Les repères de la voix (V + temps dans la réplique) viennent de labial.json. */
(function () {
  'use strict';
  const Th = Theatre, { cl, mix, lisse, sortie, entree, entre, ressort, hasard, bruit } = Th.f, { mul, Tr, Ro, Ec, app, poserMat } = Th.mat, L = Th.LIEU, U = 3105;
  const FILMS = window.FILMS = {};
  // place dans le décor : [t, x, sol, hauteur, courbe]
  const chemin = (K) => (T) => { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= T) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const f = B[4] || lisse, u = B[0] > A[0] ? f(cl((T - A[0]) / (B[0] - A[0]), 0, 1)) : 0; return { x: mix(A[1], B[1], u), sol: mix(A[2], B[2], u), h: mix(A[3], B[3], u) }; };
  const piste = (K) => (T) => { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= T) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)], f = B[2] || lisse; return B[0] > A[0] ? mix(A[1], B[1], f(cl((T - A[0]) / (B[0] - A[0]), 0, 1))) : A[1]; };
  // pas sautillés, de face : les pieds se lèvent l'un après l'autre
  const trotte = (T, P, a, b, f, amp) => { if (T <= a || T >= b) return; const k = (amp || 1) * Math.min(1, (T - a) / 0.12, (b - T) / 0.14), ph = (T - a) * Math.PI * f, s = Math.sin(ph); P.racine.y = (P.racine.y || 0) - Math.abs(s) * U * 0.030 * k; P.racine.rot += s * 3.4 * k; P.torse.rot -= s * 2 * k; P.tete.rot -= s * 2.2 * k;
    P['cuisse G'].rot += 15 * s * k; P['cuisse D'].rot += 15 * s * k; P['cuisse G'].y = -U * 0.022 * Math.max(0, s) * k; P['cuisse D'].y = -U * 0.022 * Math.max(0, -s) * k; P['pied G'].rot += 14 * Math.max(0, s) * k; P['pied D'].rot -= 14 * Math.max(0, -s) * k; P['bras haut G'].rot += 12 * s * k; P['bras haut D'].rot += 12 * s * k; };
  const tasse = (P, k) => { P.racine.sy = (P.racine.sy || 1) * (1 - k); P.racine.sx = (P.racine.sx || 1) * (1 + k * 0.6); };
  const boum = (T, t0, f, d) => T < t0 ? 0 : Math.exp(-(T - t0) * (d || 6)) * Math.sin((T - t0) * f);
  const COUTURE = 938;     // fente du rideau fermé
  const N_RIDEAU = 98;
  FILMS.outils = { chemin, piste, trotte, tasse, boum };

  // ============================================================ 1.4 partie A : la corde, le rideau, le livre
  // Première image = dernière image du 1.3 (le bouton Lancer vient de disparaître). Il parle sans blanc : V1 puis V2.
  FILMS['1.4 A'] = (modele, lab) => {
    const V1 = 0.12, V2 = 2.27, D = 9.4, TIR1 = V2 + 0.06, TIR2 = V2 + 0.60, FERME = TIR2 + 0.10, F13 = Th.FIN13, ZO = V2 + 4.72;
    const tire = (T) => { let y = 0; y += 46 * Math.max(0, Math.sin(Math.PI * entre(T, TIR1, TIR1 + 0.32))) ** 0.8; if (T > TIR2) y += 176 * ressort((T - TIR2) * 2.4, 3.4, 5.4) - 900 * entree(entre(T, V2 + 1.75, V2 + 2.6)); return y; };
    const tombe = (T) => -760 * (1 - ressort((T - 0.42) * 2.0, 3.6, 6.0));      // la corde descend des cintres
    const prise = piste([[1.9, 486], [TIR2 - 0.2, 486], [TIR2 - 0.03, 392, sortie]]);
    const pl = chemin([[0, F13.x, F13.sol, F13.h], [0.16, F13.x, F13.sol, F13.h], [1.02, 868, 914, 640], [1.42, 868, 914, 640], [2.08, 1298, 905, 640], [TIR2 - 0.24, 1298, 905, 640], [TIR2 - 0.03, 1306, 828, 640, sortie], [TIR2 + 0.2, 1306, 912, 640, entree], [V2 + 1.12, 1306, 912, 640], [V2 + 2.42, 960, 1452, 1350, (u) => u * u * (3 - 2 * u)], [D, 960, 1452, 1350]]);
    const livreY = piste([[V2 + 2.86, 1500], [V2 + 3.44, 858, (u) => ressort(u * 1.5, 4, 4)], [ZO, 858]]), ouvre = piste([[V2 + 4.18, 0], [V2 + 4.78, 1]]), encreK = piste([[ZO + 0.06, 0], [ZO + 0.5, 0.15], [ZO + 1.42, 1.7, entree]]);
    const jeu = {
      calme: (T) => lisse(entre(T, 0, 0.7)),
      voix: [[V1, '01'], [V2, '02']],
      poses: [[0, 'lancer'], [0.02, 'bravo', 0.32], [V1 + 0.66, 'frotte', 0.32], [V1 + 1.34, 'commence', 0.26, { ant: 0.1 }], [1.72, 'neutre', 0.26], [1.98, { torse: 3, tete: 8, chapeau: -6, 'cuisse G': 5, 'cuisse D': -5 }, 0.24], [TIR1, { torse: 7, racine: 3, tete: 9, 'cuisse G': 12, 'tibia G': -12, 'cuisse D': -10, 'tibia D': 12 }, 0.2], [TIR2 - 0.28, 'accroupi', 0.14], [TIR2 - 0.14, { torse: -2, tete: 4, 'cuisse G': 16, 'tibia G': 30, 'pied G': 24, 'cuisse D': -16, 'tibia D': -30, 'pied D': -24 }, 0.14], [TIR2 + 0.12, { torse: 8, racine: 4, tete: 5, 'cuisse G': 26, 'tibia G': -30, 'cuisse D': -24, 'tibia D': 32 }, 0.2],
        [V2 + 1.06, { racine: -2, torse: -3, tete: -5, chapeau: 7, 'bras haut G': 30, 'avant bras G': -60, 'bras haut D': -40, 'avant bras D': 40 }, 0.3], [V2 + 1.30, 'grand', 0.46, { ant: 0.08 }], [V2 + 2.20, 'coeur', 0.36], [V2 + 2.86, { torse: 6, racine: -2, tete: 10, chapeau: -8, 'bras haut G': 18, 'avant bras G': -16, 'bras haut D': -14, 'avant bras D': 20 }, 0.28], [V2 + 3.35, { torse: 0, tete: -5, chapeau: 4 }, 0.4], [V2 + 3.98, { torse: 2, tete: 6, chapeau: -5 }, 0.4], [V2 + 4.66, { torse: 1, tete: 3, chapeau: -3 }, 0.4]],
      expressions: [[0, 'sourire'], [0.06, 'vif'], [V1 + 0.66, 'malice'], [V1 + 1.36, 'vif'], [1.98, 'malice'], [TIR1 + 0.04, 'etonne'], [TIR2 - 0.2, 'effort'], [TIR2 + 0.42, 'joie'], [V2 + 1.28, 'vif'], [V2 + 2.2, 'tendre'], [V2 + 2.9, 'malice'], [V2 + 3.5, 'moqueur'], [V2 + 3.96, 'vif'], [V2 + 4.62, 'clin d oeil'], [V2 + 5.0, 'malice']],
      mains: [[0, null, null], [0.08, 'ouverte paume', 'ouverte paume'], [V1 + 0.66, 'plate tranche', 'plate tranche'], [V1 + 1.34, 'ouverte paume', 'index'], [1.74, 'poing', 'poing'], [V2 + 1.06, 'ouverte paume', 'ouverte paume'], [V2 + 2.86, 'poing', 'poing']],
      clignes: [0.7, 1.7, V2 + 0.36, V2 + 1.24, V2 + 2.8, V2 + 3.9],
      place: (T) => { const p = pl(T); p.plan = 'devant'; p.plat = 1 - lisse(entre(T, 0, 0.7));
        if (T > V2 + 2.84) { const o = ouvre(T), y = livreY(T), h = 486, w = h * 620 / 820, rot = -4 * Math.sin(Math.PI * entre(T, V2 + 2.9, V2 + 3.6)) + 1.2 * bruit(T, 21) * (1 - o) - 1.5 * (1 - o); p.livre = { x: 960, y: y + 5 * bruit(T, 17) * (1 - o), h, w, rot, ouv: o, encre: encreK(T), lueur: 0.8 * entre(T, V2 + 4.3, V2 + 4.7) * (1 - entre(T, ZO + 0.15, ZO + 0.5)), tEncre: T * 2.4 }; p.brasDerriere = o > 0.04; p.objets = (b) => ({ 'main G': (c) => { poserMat(c, b); Th.livre(c, p.livre, T); } }); }
        p.ombre = mix(0.42, 0.55, entre(T, V2 + 1.2, V2 + 2.4)) * (1 - p.plat); return p; },
      plus: (T, P) => { trotte(T, P, 0.3, 1.02, 5.0, 0.8); trotte(T, P, 1.44, 2.08, 5.6, 1); trotte(T, P, V2 + 1.12, V2 + 2.4, 4.6, 0.6);
        if (T > V1 + 0.02 && T < V1 + 0.5) P.racine.y = (P.racine.y || 0) - U * 0.06 * Math.sin(Math.PI * entre(T, V1 + 0.02, V1 + 0.42)); },
    };
    const act = new Th.Acteur(modele, jeu, lab); act.m.joues = 0.35; const cx = piste([[0, 960], [1.5, 960], [2.1, 1190], [TIR2 + 0.25, 1190], [TIR2 + 1.15, 960]]), cy = piste([[0, 540], [1.5, 545], [2.1, 560], [TIR2 + 0.25, 560], [TIR2 + 1.15, 540]]), cz = piste([[0, 1.0], [1.5, 1.05], [2.1, 1.38], [TIR2 + 0.25, 1.40], [TIR2 + 1.2, 1.03], [V2 + 3.6, 1.04], [ZO, 1.10], [ZO + 1.48, 9.5, (u) => u * u * (0.35 + 0.65 * u)]]);
    const rid = piste([[FERME, N_RIDEAU], [FERME + 1.26, 0, (u) => 1 - Math.pow(1 - u, 1.3)]]), FF = FERME + 1.26;
    return { duree: D, acteur: act, S: (T) => {
      act.maj(T); const S = Th.etat0(); S.t = T; const ti = tire(T);
      if (T > 1.9 && T < V2 + 1.16) for (const [c, dy] of [['D', 0], ['G', 66]]) { const k = lisse(entre(T, 1.9 + (c === 'G' ? 0.06 : 0), 2.1 + (c === 'G' ? 0.06 : 0))) * (1 - lisse(entre(T, V2 + 0.98, V2 + 1.14))); act.saisir(c, L.corde.x + (c === 'G' ? -4 : 2), prise(T) + ti + dy, k, 1, 0, 60); }
      if (T > V1 + 0.6 && T < V1 + 1.5) { const k = Math.min(lisse(entre(T, V1 + 0.62, V1 + 0.82)), 1 - lisse(entre(T, V1 + 1.3, V1 + 1.46))), s = Math.sin((T - V1) * 30) * 13, p = act.pl, y = p.sol - p.h * 0.475; act.saisir('G', p.x - 16, y + s, k, 1, 62, 40); act.saisir('D', p.x + 20, y - s, k, -1, -62, 40); }     // il se frotte les mains
      if (act.pl.livre) { const Q = act.pl.livre, k = lisse(entre(T, V2 + 2.86, V2 + 3.1)), dx = Q.w * (0.5 + 0.5 * Q.ouv) + 4; act.saisir('G', Q.x - dx, Q.y + 62, k, 1, 34, 70); act.saisir('D', Q.x + dx, Q.y + 62, k, -1, -34, 70); }
      if (T > 0.42 && ti > -880) S.corde = { x: L.corde.x, bas: L.corde.bas + ti + tombe(T), dx: 12 * boum(T, 0.6, 7, 1.6) + 6 * boum(T, TIR1 + 0.3, 9, 2.4) + 9 * boum(T, V2 + 1.1, 8, 0.9), gland: 5 * bruit(T, 3) + 20 * boum(T, 0.7, 9, 1.8) + 16 * boum(T, TIR1 + 0.1, 12, 2.6) + 24 * boum(T, TIR2 + 0.1, 11, 1.2) };
      S.rideau = T < FERME ? null : rid(T) + (T > FF ? 3.2 * Math.abs(boum(T, FF, 7, 2.2)) : 0);
      S.cam = { x: cx(T), y: cy(T), z: cz(T), rot: 0, sy: 8 * boum(T, FF - 0.05, 34, 7) + 5 * boum(T, TIR2 + 0.18, 30, 9) };
      if (T > ZO) { const u = lisse(entre(T, ZO - 0.04, ZO + 0.75)); S.cam.libre = true; S.cam.x = 960; S.cam.y = mix(540, 858, u); S.cam.sy = mix(0, 318, u) * (1 - lisse(entre(T, ZO + 0.46, ZO + 1.2))); }
      const n = lisse(entre(T, FF - 0.7, FF + 0.7)); S.ambiance = [mix(1, 0.42, n), mix(1, 0.37, n), mix(1, 0.42, n)]; S.spots = [{ x: mix(act.pl.x, 960, lisse(entre(T, V2 + 1.4, V2 + 2.4))), y: 520, rx: 820, ry: 760, f: 0.66 * n, c: [1, 0.93, 0.80], cone: 0.4 * n * (1 - lisse(entre(T, V2 + 1.7, V2 + 2.5))) }];
      S.flou = 5.5 * lisse(entre(T, V2 + 1.7, V2 + 2.6)); S.vignette = 0.35 * lisse(entre(T, 0, 0.8));
      S.particules = [{ type: 'poussiere', t0: 0.62, x: 1410, y: 40, n: 6, f: 0.3, g: 2, an: 1.57, ouv: 1.6, r: 0.5, vie: 1.2 }, { type: 'poussiere', t0: FF - 0.1, x: 960, y: 1040, l: 1700, n: 22, f: 0.5, g: 5, an: -1.57, ouv: 2.2, r: 1.0, vie: 1.2 }, { type: 'etoiles', t0: V2 + 3.2, x: 960, y: 850, l: 260, n: 16, f: 0.9, g: 9, vie: 1.2 }, { type: 'etoiles', t0: V2 + 4.36, x: 960, y: 800, l: 500, n: 20, f: 0.8, g: 12, an: -1.57, ouv: 2.4, vie: 1.1 }];
      S.noir = entre(T, ZO + 1.34, ZO + 1.5); return S;
    } };
  };

  // ============================================================ 1.4 partie B : retour du livre, rideau, la roue et les deux portes
  FILMS['1.4 B'] = (modele, lab) => {
    const V3 = 0.62, OUV = V3 + 2.98, F = L.farfadet, D = 7.8, CLAP = V3 + 0.88, JET = V3 + 2.02;
    const pl = chemin([[0, 960, 1452, 1350], [OUV - 0.05, 960, 1452, 1350], [OUV + 1.35, 1180, 900, 560], [OUV + 1.95, F.x, F.sol, F.h], [D, F.x, F.sol, F.h]]);
    const ouvre = piste([[CLAP - 0.32, 1], [CLAP, 0, (u) => u * u]]), encreK = piste([[0.12, 1.7], [0.62, 0.16, sortie], [0.95, 0]]), rid = piste([[OUV, 0], [OUV + 0.4, 7], [OUV + 2.35, N_RIDEAU, (u) => u * (0.55 + 0.45 * u)]]);
    const jeu = {
      voix: [[V3, '03']], vie: (T) => T - D,
      poses: [[0, { torse: 1, tete: 5, chapeau: -4 }], [V3 + 0.0, { torse: -1, tete: -5, chapeau: 5 }, 0.36], [CLAP - 0.06, { torse: 5, tete: 7, chapeau: -9 }, 0.16], [V3 + 1.14, { torse: 1, tete: -4, chapeau: 4 }, 0.4], [JET - 0.24, { racine: 3, torse: 8, tete: 8, chapeau: -6, 'bras haut D': -16, 'avant bras D': 60 }, 0.2], [JET, { racine: -4, torse: -9, tete: -10, chapeau: 12, 'bras haut G': 40, 'avant bras G': -30, 'bras haut D': -112, 'avant bras D': -8, 'main D': -26 }, 0.2], [V3 + 2.52, 'aVous', 0.26, { ant: 0.1 }], [V3 + 2.88, 'tourne', 0.3], [V3 + 3.55, 'grand', 0.36, { ant: 0.12 }], [V3 + 4.33, 'montreG', 0.36, { ant: 0.1 }], [V3 + 4.84, 'montreD', 0.36, { ant: 0.1 }], [V3 + 5.26, 'grand', 0.36], [V3 + 5.98, 'attente', 0.4]],
      expressions: [[0, 'malice'], [V3, 'joie'], [CLAP - 0.02, 'etonne'], [V3 + 1.12, 'moqueur'], [V3 + 1.55, 'fierte'], [JET - 0.2, 'malice'], [V3 + 2.5, 'vif'], [V3 + 3.0, 'moqueur'], [V3 + 3.56, 'vif'], [V3 + 4.33, 'conte'], [V3 + 4.84, 'etonne'], [V3 + 5.28, 'joie'], [V3 + 6.0, 'sourire']],
      mains: [[0, 'poing', 'poing'], [JET + 0.04, null, 'ouverte paume'], [V3 + 2.5, null, 'pointe'], [V3 + 2.88, null, 'index'], [V3 + 3.55, 'ouverte paume', 'ouverte paume'], [V3 + 4.33, 'index', null], [V3 + 4.84, null, 'index'], [V3 + 5.26, 'ouverte paume', 'ouverte paume'], [V3 + 5.98, null, null]],
      clignes: [CLAP + 0.02, V3 + 1.5, V3 + 2.42, V3 + 3.5, V3 + 4.8, V3 + 5.95],
      place: (T) => { const p = pl(T); p.plan = 'devant'; const o = ouvre(T), h = 486; p.ombre = 0.5;
        if (T < JET + 0.06) { const s = boum(T, CLAP, 40, 14); p.livre = { x: 960, y: 858 + 4 * bruit(T, 17) + 9 * s, h, w: h * 620 / 820, rot: 1.4 * bruit(T, 21) * (1 - o) - 1.5 * (1 - o) + 14 * entre(T, JET - 0.2, JET + 0.05), ouv: o, encre: encreK(T), lueur: 0.6 * entre(T, 0.6, 0.95) * (1 - entre(T, CLAP - 0.3, CLAP - 0.1)), tEncre: 20.2 - T * 2.4 }; p.brasDerriere = o > 0.04; if (T > JET - 0.2) { const u = entre(T, JET - 0.2, JET + 0.06); p.livre.x += 150 * u; p.livre.y += -90 * u; } p.objets = (b) => ({ 'main G': (c) => { poserMat(c, b); Th.livre(c, p.livre, T); } }); }
        else if (T < JET + 0.62) { const u = (T - JET - 0.06), q = { x: 1110 + 760 * u, y: 768 - 2700 * u + 1500 * u * u, h: h * (1 - 0.75 * u), rot: 12 + 620 * u, ouv: 0 }; p.derriere = (c, b) => { poserMat(c, b); Th.livre(c, q, T); }; }     // il le jette par-dessus son épaule
        return p; },
      plus: (T, P) => { trotte(T, P, OUV, OUV + 2.0, 4.6, 0.8);
        if (T > V3 + 3.0 && T < V3 + 3.6) { P['avant bras D'].rot += 26 * Math.sin((T - V3) * 17); P['main D'].rot += 22 * Math.sin((T - V3) * 17 - 1.2); }      // « tourner » : le doigt fait la roue
        P.tete.rot += 5 * boum(T, CLAP, 30, 9); if (T > V3 + 1.52 && T < V3 + 2.0) P.tete.rot += 5 * Math.sin((T - V3) * 24) * Math.sin(Math.PI * entre(T, V3 + 1.52, V3 + 2.0)); },
    };
    const act = new Th.Acteur(modele, jeu, lab), cz = piste([[0, 9.5], [0.1, 9.5], [1.3, 1.10, (u) => 1 - Math.pow(1 - u, 2.6)], [2.0, 1.06], [OUV, 1.05], [OUV + 1.9, 1.0]]);
    return { duree: D, acteur: act, S: (T) => {
      act.maj(T); const S = Th.scene15(); S.t = T; const p = act.pl;
      if (p.livre) { const Q = p.livre, dx = Q.w * (0.5 + 0.5 * Q.ouv) + 4, kg = 1 - lisse(entre(T, JET - 0.3, JET - 0.08)); act.saisir('G', Q.x - dx, Q.y + 62, kg, 1, 34, 70); act.saisir('D', Q.x + dx, Q.y + 62, 1 - lisse(entre(T, JET - 0.02, JET + 0.06)), -1, -34, 70); if (T > V3 + 1.05 && T < V3 + 1.7) act.saisir('D', Q.x + 40, Q.y - 40 + 34 * Math.sin((T - V3) * 19), Math.sin(Math.PI * entre(T, V3 + 1.05, V3 + 1.7)) ** 0.5, -1, 20, 60); }
      S.rideau = T < OUV ? 2.4 * Math.abs(boum(T, JET + 0.92, 9, 3)) : (rid(T) >= N_RIDEAU ? null : rid(T));
      S.cam = { x: 960, y: mix(858, 540, lisse(entre(T, 0.32, 1.25))), z: cz(T), rot: 0, sy: 6 * boum(T, CLAP, 36, 9) + 4 * boum(T, JET + 0.9, 34, 8) }; if (T < 1.3) { S.cam.libre = true; S.cam.sy = 318 * lisse(entre(T, 0.1, 0.7)) * (1 - lisse(entre(T, 0.5, 1.25))); }
      const n = 1 - lisse(entre(T, OUV + 0.3, OUV + 2.0)); S.ambiance = [mix(1, 0.42, n), mix(1, 0.37, n), mix(1, 0.42, n)]; S.spots = [{ x: 960, y: 520, rx: 820, ry: 760, f: 0.66 * n, c: [1, 0.93, 0.80], cone: 0 }]; S.flou = 5.5 * (1 - lisse(entre(T, OUV + 0.1, OUV + 1.2)));
      S.roue.eclaire = { soleil: lisse(entre(T, V3 + 4.35, V3 + 4.6)) * (1 - lisse(entre(T, V3 + 5.0, V3 + 5.9))), lune: lisse(entre(T, V3 + 4.86, V3 + 5.1)) * (1 - lisse(entre(T, V3 + 5.4, V3 + 6.3))) }; S.roue.ang = 9 * boum(T, OUV + 1.0, 3.2, 1.2) * (1 - entre(T, D - 1.1, D - 0.15)); S.roue.languette = 0;
      S.particules = [{ type: 'poussiere', t0: CLAP, x: 960, y: 760, l: 380, n: 24, f: 0.8, g: 31, r: 0.9, vie: 1.3 }, { type: 'etoiles', t0: OUV + 1.2, x: 960, y: 452, l: 200, n: 26, f: 1.0, g: 14, vie: 1.4 }];
      S.noir = 1 - entre(T, 0.12, 0.3); return S;
    } };
  };

  // ============================================================ d'un chapitre à l'autre : « Voilà, chapitre terminé. Faites place… »
  const passage = (cible) => (modele, lab) => {
    const S0 = cible === 'soleil', fait = S0 ? 'lune' : 'soleil', V6 = 0.36, V7 = 2.08, TAPE = 1.62, D = 7.2, cote = S0 ? 1 : -1, sg = S0 ? -1 : 1, XF = S0 ? L.farfadet.x : 632, XP = L.porte[cible], OUV = V7 + 2.0;
    const pl = chemin([[0, 960, 985, 760], [V6 + 0.44, 960, 985, 760], [TAPE - 0.12, 960 + cote * 296, 884, 540], [V7 - 0.02, 960 + cote * 296, 884, 540], [V7 + 0.7, XF, L.farfadet.sol, L.farfadet.h], [D, XF, L.farfadet.sol, L.farfadet.h]]);
    const a0 = fait === 'lune' ? 78 : -78, a1 = (S0 ? -84 : 84) + (S0 ? -720 : 720), ang = (T) => T < TAPE ? a0 : a0 + (a1 - a0) * (1 - Math.pow(1 - entre(T, TAPE, TAPE + 1.5), 2.7)) - sg * 5 * boum(T, TAPE + 1.5, 13, 5);
    const montre = S0 ? 'pointeG' : 'pointeD', pres = S0 ? 'montreG' : 'montreD', porteA = piste([[OUV, 0], [OUV + 0.5, 9, (u) => u * u], [OUV + 1.9, 74]]);
    const jeu = {
      voix: [[V6, '06'], [V7, S0 ? '07' : '08']],
      poses: [[0, 'neutre'], [V6 + 0.44, 'neutre', 0.24], [TAPE - 0.28, { racine: cote * 5, torse: cote * 9, tete: cote * 5, chapeau: -6 }, 0.2], [TAPE - 0.04, { racine: -cote * 4, torse: -cote * 9, tete: -cote * 6, chapeau: 8 }, 0.14], [V7 + 0.02, S0 ? 'balaie2' : 'balaie', 0.3, { ant: 0.12 }], [V7 + 0.36, S0 ? 'balaie' : 'balaie2', 0.34, { ant: 0.1 }], [V7 + 0.98, montre, 0.3, { ant: 0.16 }], [V7 + 1.58, pres, 0.36], [OUV + 0.12, { torse: 1, tete: sg * -4, 'bras haut G': 30, 'avant bras G': -100, 'bras haut D': -28, 'avant bras D': 60 }, 0.4], [OUV + 0.62, 'salue', 0.34, { ant: 0.1 }]],
      expressions: [[0, 'sourire'], [V6, 'vif'], [V6 + 0.5, 'moqueur'], [TAPE - 0.3, 'malice'], [TAPE + 0.1, 'etonne'], [V7 + 0.02, 'vif'], [V7 + 0.98, 'conte'], [V7 + 1.56, 'joie'], [OUV + 0.1, 'etonne'], [OUV + 0.6, 'sourire']],
      mains: [[0, 'plate tranche', 'plate tranche'], [V6 + 0.46, null, null], [TAPE - 0.34, S0 ? 'ouverte paume' : null, S0 ? null : 'ouverte paume'], [V7 + 0.02, 'ouverte paume', 'ouverte paume'], [V7 + 0.98, S0 ? 'index' : null, S0 ? null : 'index'], [V7 + 1.58, S0 ? 'ouverte paume' : null, S0 ? null : 'ouverte paume'], [OUV + 0.12, null, null], [OUV + 0.62, null, 'ouverte paume']],
      clignes: [V6 + 0.42, TAPE + 0.06, V7 + 0.94, OUV + 0.08],
      place: (T) => { const p = pl(T); p.plan = 'devant'; p.ombre = 0.42; return p; },
      plus: (T, P) => { trotte(T, P, V6 + 0.46, TAPE - 0.12, 5.4, 0.9); trotte(T, P, V7, V7 + 0.7, 4.6, 0.4); if (T > OUV + 0.7) { P['avant bras D'].rot += 20 * Math.sin((T - OUV) * 13); P['main D'].rot += 12 * Math.sin((T - OUV) * 13 - 1); } },
    };
    const act = new Th.Acteur(modele, jeu, lab), cx = piste([[0, 960], [OUV + 0.35, 960], [OUV + 2.35, XP, (u) => u * u * (3 - 2 * u)]]), cy = piste([[0, 540], [OUV + 0.35, 540], [OUV + 2.35, 520]]), cz = piste([[0, 1.14], [V6 + 0.5, 1.12], [TAPE + 0.3, 1.015], [OUV + 0.35, 1.02], [OUV + 2.5, 8, (u) => Math.pow(u, 3.1)]]);
    return { duree: D, acteur: act, S: (T) => {
      act.maj(T); const S = Th.scene15(), p = act.pl; S.t = T; S.portes[fait] = { ang: Th.PORTES[fait].ref, lueur: 0.35 * (1 - lisse(entre(T, V6 + 0.6, V6 + 1.6))) + 0.02 };
      if (T < V6 + 0.52) { const k = 1 - lisse(entre(T, V6 + 0.4, V6 + 0.52)), c = Math.abs(Math.sin(Math.max(0, T - V6 + 0.2) * Math.PI / 0.2)), y = p.sol - p.h * 0.49; act.saisir('G', p.x - 14 - 34 * c, y + 20 * c, k, 1, 60, 40); act.saisir('D', p.x + 18 + 34 * c, y - 20 * c, k, -1, -60, 40); }   // il s'époussette les mains
      if (T > TAPE - 0.3 && T < V7 + 0.04) { const k = Math.min(lisse(entre(T, TAPE - 0.26, TAPE - 0.06)), 1 - lisse(entre(T, V7 - 0.12, V7 + 0.04))), u = entre(T, TAPE - 0.08, TAPE + 0.16); act.saisir(S0 ? 'G' : 'D', 960 + cote * (226 + 6 - 60 * u * u), mix(330, 610, u), k, S0 ? 1 : -1, S0 ? -10 : 10, 90); }     // la claque à la roue
      S.roue.ang = ang(T); const vit = Math.abs(ang(T) - ang(T - 0.04)); S.roue.languette = -sg * Math.min(26, vit * 1.8) * (0.6 + 0.4 * Math.sin(T * 60));
      const ok = lisse(entre(T, V7 + 0.98, V7 + 1.3)); S.roue.eclaire = { [cible]: ok }; S.portes[cible] = { ang: porteA(T), lueur: lisse(entre(T, OUV + 0.05, OUV + 0.7)) * (1 - 0.9 * lisse(entre(T, OUV + 1.45, OUV + 2.3))) };
      const b = 1 - 0.52 * ok; S.ambiance = [b, b * 0.97, b]; S.spots = [{ x: XP, y: 540, rx: 330, ry: 470, f: 0.62 * ok, c: S0 ? [1, 0.88, 0.6] : [0.72, 0.84, 1], cone: 0.8 }, { x: p.x, y: 660, rx: 190, ry: 330, f: 0.34 * ok }];
      S.cam = { x: cx(T), y: cy(T), z: cz(T), rot: 0, sy: 4 * boum(T, OUV + 0.02, 40, 9) };
      S.particules = [{ type: 'etoiles', t0: TAPE + 0.02, x: 960 + cote * 206, y: 560, n: 9, f: 0.6, g: 3, vie: 0.9 }, { type: 'etoiles', t0: TAPE + 1.5, x: 960 + sg * 200, y: 452, n: 20, f: 0.8, g: 6, vie: 1.2 }, { type: 'etoiles', t0: OUV + 0.25, x: XP, y: 560, l: 60, lv: 420, n: 42, f: 1.0, g: 11, an: Math.PI / 2 - Math.PI / 2, ouv: 6.28, vie: 2.2, c: S0 ? [255, 206, 104] : [176, 206, 255] }, { type: 'poussiere', t0: OUV + 0.02, x: XP, y: 815, l: 300, lv: 20, n: 10, f: 0.45, g: 15, an: -1.57, ouv: 2.4, r: 0.6, vie: 1.4 }];
      S.noir = Math.max(1 - lisse(entre(T, 0.0, 0.4)), lisse(entre(T, OUV + 1.95, OUV + 2.45))); return S;
    } };
  };
  FILMS['Vers le Soleil'] = passage('soleil'); FILMS['Vers la Lune'] = passage('lune');

  // ============================================================ 4.1 : la fausse fin, puis la troisième porte
  FILMS['4.1'] = (modele, lab) => {
    const V9 = 0.45, V10 = 3.86, V11 = 6.06, V12 = 8.76, POP = 3.56, POUSSE = V11 + 0.56, LUM = V11 + 0.68, GRIP = V11 + 1.42, ARRACHE = V11 + 1.62, TRAPPE = V11 + 1.86, MONTE = V11 + 1.96, POSE = V12 + 0.34, D = 13.2, F = L.farfadet;
    const pl = chemin([[0, 960, 1900, 1150], [3.1, 960, 1700, 1150], [3.3, 978, 1492, 1150, sortie], [POP - 0.02, 978, 1500, 1150], [POP + 0.32, 960, 1196, 1150, (u) => ressort(u * 1.6, 4, 5)], [LUM - 0.06, 960, 1196, 1150], [GRIP - 0.04, 1262, 893, 600], [ARRACHE - 0.02, 1266, 893, 600], [ARRACHE + 0.24, 1346, 893, 600, sortie], [V12 - 0.3, 1330, 889, 580], [V12 + 0.6, F.x, F.sol, F.h], [D, F.x, F.sol, F.h]]);
    const lettres = [{ c: 'F', x: 786, d: -1, v: 0.0 }, { c: 'i', x: 950, d: 0.25, v: 0.10 }, { c: 'n', x: 1112, d: 1, v: 0.04 }];
    const jeu = {
      voix: [[V9, '09'], [V10, '10'], [V11, '11'], [V12, '12']], vie: (T) => T - D,
      poses: [[0, 'neutre'], [3.08, { racine: 5, tete: 6, chapeau: 5 }, 0.2], [POP, { racine: 0, torse: 0, tete: -4, chapeau: 8 }, 0.28], [V10 + 0.3, { torse: 3, racine: 3, tete: 9, chapeau: -6 }, 0.34], [V10 + 0.98, { torse: -3, racine: -3, tete: -9, chapeau: 7 }, 0.4], [V10 + 1.7, { torse: 1, tete: 7, chapeau: -4 }, 0.34], [V11 + 0.03, 'nonNon', 0.26, { ant: 0.1 }], [POUSSE - 0.24, { torse: 4, tete: 4, 'bras haut G': 26, 'avant bras G': -100, 'bras haut D': -24, 'avant bras D': 100 }, 0.18], [POUSSE, 'grand', 0.24], [LUM + 0.1, { racine: 2, torse: 2, tete: -3, 'bras haut G': 40, 'avant bras G': -20, 'bras haut D': -40, 'avant bras D': 20 }, 0.3], [GRIP - 0.12, { racine: -6, torse: -8, tete: -8, 'cuisse G': 14, 'cuisse D': -4 }, 0.2], [ARRACHE - 0.02, { racine: 9, torse: 10, tete: 11, chapeau: -14, 'bras haut G': 116, 'avant bras G': 20, 'bras haut D': -112, 'avant bras D': -30, 'cuisse G': 30, 'tibia G': 10, 'pied G': 20, 'cuisse D': -8 }, 0.2], [ARRACHE + 0.36, 'indexHaut', 0.3, { ant: 0.1 }], [MONTE + 0.34, 'montreG', 0.34], [POSE - 0.36, { racine: 4, torse: 6, tete: 8, 'bras haut G': 70, 'avant bras G': 20, 'bras haut D': -80, 'avant bras D': -30, 'cuisse G': 16, 'tibia G': -22, 'cuisse D': -16, 'tibia D': 22 }, 0.2], [V12 + 0.06, 'montreG', 0.36, { ant: 0.12 }], [V12 + 0.52, 'tempe', 0.36], [V12 + 1.16, 'grand', 0.34, { ant: 0.08 }], [V12 + 2.0, 'montreG', 0.34], [V12 + 2.42, 'reverence', 0.42], [V12 + 3.45, 'attente', 0.45]],
      expressions: [[0, 'sourire'], [3.0, 'malice'], [POP, 'etonne'], [V10 + 0.3, 'moqueur'], [V10 + 0.98, 'faux'], [V10 + 1.72, 'malice'], [V11 + 0.03, 'moqueur'], [V11 + 0.62, 'joie'], [GRIP - 0.1, 'effort'], [ARRACHE, 'etonne'], [ARRACHE + 0.36, 'vif'], [POSE - 0.36, 'etonne'], [V12 + 0.0, 'conte'], [V12 + 0.52, 'tendre'], [V12 + 1.16, 'vif'], [V12 + 2.4, 'fierte'], [V12 + 3.4, 'sourire']],
      mains: [[0, 'poing', 'poing'], [V11 + 0.03, 'poing', 'index'], [POUSSE - 0.24, 'ouverte paume', 'ouverte paume'], [GRIP - 0.2, 'poing', 'poing'], [ARRACHE, 'ouverte paume', 'ouverte paume'], [ARRACHE + 0.36, null, 'index'], [MONTE + 0.34, 'ouverte paume', null], [POSE - 0.36, 'ouverte paume', 'ouverte paume'], [V12 + 0.06, 'ouverte paume', null], [V12 + 0.52, null, 'index'], [V12 + 1.16, 'ouverte paume', 'ouverte paume'], [V12 + 2.0, 'ouverte paume', null], [V12 + 3.45, null, null]],
      clignes: [3.34, V10 + 0.28, V10 + 0.94, V11 + 0.9, ARRACHE + 0.3, V12 + 0.5, V12 + 1.1, V12 + 2.5, V12 + 3.42],
      place: (T) => { const p = pl(T); p.plan = 'devant'; p.ombre = T < LUM ? 0 : 0.42; p.pied = T < LUM + 0.4 ? 0 : 1; if (T < 3.08) p.cache = true; if (T < LUM + 0.5) { const u = lisse(entre(T, LUM, LUM + 0.4)); p.fondu = [mix(600, 1500, u), mix(760, 1900, u)]; } return p; },
      plus: (T, P) => { trotte(T, P, LUM + 0.05, GRIP - 0.05, 5.4, 0.9); trotte(T, P, V12 - 0.2, V12 + 0.6, 4.4, 0.4); if (T > V11 + 0.06 && T < V11 + 0.42) { const s = Math.sin((T - V11) * 27); P['avant bras D'].rot += 15 * s; P['main D'].rot += 12 * s; P.tete.rot += 5 * Math.sin((T - V11) * 27 + 1); }
        if (T > GRIP && T < ARRACHE - 0.02) { P.racine.rot += 1.4 * Math.sin(T * 40); P.tete.rot += 2 * Math.sin(T * 47); } if (T > MONTE && T < POSE) { const k = 0.8 * Math.sin(Math.PI * entre(T, MONTE, POSE)); P.racine.y = (P.racine.y || 0) - Math.abs(Math.sin(T * 26)) * 30 * k; } },
    };
    const act = new Th.Acteur(modele, jeu, lab), CR = {}; const sorti = (T) => { const u = entre(T, MONTE, POSE); return u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 1.55) * (1 + 0.012 * Math.sin(T * 60)); };
    // la roue : décrochée, elle tombe sur la tranche, rebondit et s'en va en roulant vers la gauche
    const ROL = ARRACHE + 0.30, yBas = L.sol + 14 - L.roue.r;
    const posRoue = (T) => { if (T < ARRACHE) return { x: L.roue.x + (T > GRIP ? 2.4 * Math.sin(T * 52) * entre(T, GRIP, ARRACHE) : 0), y: L.roue.y, roule: 0 }; const t = T - ARRACHE; let y = L.roue.y - 90 * t + 2300 * t * t; if (y > yBas) { const t1 = 0.285, b = t - t1; y = yBas - Math.max(0, 210 * b - 1500 * b * b > 0 && b < 0.14 ? 210 * b - 1500 * b * b : 0); } const r = Math.max(0, T - ROL), x = L.roue.x - 70 * t * (t < 0.3 ? 1 : 0.3 / t) - (260 * r + 520 * r * r); return { x, y, roule: (x - L.roue.x) / L.roue.r / Math.PI * 180 }; };
    const dessLettres = (T) => (g) => { const v0 = lisse(entre(T, V9 + 1.75, V9 + 2.45)); if (T > POUSSE + 1.5 || v0 <= 0) return; g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '340px Parchemin';
      const bas = 742, tr = T < POP ? 0 : boum(T, POP + 0.02, 30, 5); lettres.forEach((l, i) => { const t = Math.max(0, T - POUSSE - l.v); let x = l.x, y = bas - 105, rot = tr * (i - 1) * 2.4 + (T > V10 + 0.3 && T < POUSSE ? 1.6 * Math.sin(T * 5 + i) * (i === 1 ? 0 : 1) : 0); if (t > 0) { x += l.d * 560 * t; y += -430 * t + 1650 * t * t; rot += l.d * 260 * t + (i === 1 ? 190 * t : 0); }
        g.save(); g.globalAlpha = v0 * (1 - 0.18 * entre(T, 3.2, 3.5) * (T < POP ? 1 : 0)); g.translate(x, y + 105 * 0); g.rotate(rot * Math.PI / 180); for (let k = 9; k >= 0; k--) { if (k) g.fillStyle = k > 6 ? '#2a1606' : '#6a4315'; else { const q = g.createLinearGradient(0, -230, 0, 110); q.addColorStop(0, '#fff0c4'); q.addColorStop(0.45, '#e2b258'); q.addColorStop(0.56, '#a86f24'); q.addColorStop(1, '#f3d68c'); g.fillStyle = q; } g.fillText(l.c, k * 0.9, 105 + k * 1.1); } g.restore(); }); };
    return { duree: D, acteur: act, S: (T) => {
      act.maj(T); const S = Th.scene42(), p = act.pl; S.t = T; const Q = posRoue(T), clair = lisse(entre(T, LUM, LUM + 0.55)), fin = lisse(entre(T, POSE - 0.4, POSE + 0.5)); S.sansDecor = T < LUM - 0.02;
      if (T > POP + 0.05 && T < POUSSE - 0.1) { const k = lisse(entre(T, POP + 0.08, POP + 0.26)), w = T > V10 + 0.3 ? 5 * Math.sin(T * 5) : 0; act.saisir('G', 742 + w, 486 - 0.2 * w, k * (1 - lisse(entre(T, POUSSE - 0.22, POUSSE - 0.1))), -1, 0, 60); if (T < V11 + 0.12) act.saisir('D', 1170 + w, 520, k * (1 - lisse(entre(T, V11 - 0.05, V11 + 0.12))), 1, 0, 60); }
      if (T > GRIP - 0.16 && T < ARRACHE + 0.1) { const k = Math.min(lisse(entre(T, GRIP - 0.16, GRIP)), 1 - lisse(entre(T, ARRACHE, ARRACHE + 0.1))); act.saisir('G', Q.x + 208, Q.y + 88, k, 1, 0, 60); act.saisir('D', Q.x + 178, Q.y + 166, k, 1, 0, 60); }
      if (T > V12 + 0.5 && T < V12 + 1.2) { const k = Math.min(lisse(entre(T, V12 + 0.5, V12 + 0.72)), 1 - lisse(entre(T, V12 + 1.06, V12 + 1.2))); act.saisir('D', p.x + p.h * 0.098, p.sol - p.h * 0.70 + 5 * Math.sin((T - V12) * 22), k, 1, -34, 190); }     // « des souvenirs » : le doigt sur la tempe
      // les deux portes, la roue, la trappe, la porte des souvenirs
      S.roue = { x: Q.x, y: Q.y, py: L.roue.y, r: L.roue.r, ang: 84, roule: Q.roule, pied: 1 - lisse(entre(T, TRAPPE - 0.16, TRAPPE + 0.12)), posee: T < ARRACHE, languette: T < ARRACHE ? 0 : undefined, visible: Q.x > -400, ombre: T < ARRACHE ? 1 : 0.75 }; if (Q.x < -380) S.roue = null;
      const so = sorti(T), tremble = T > MONTE && T < POSE ? 1 : 0; S.souvenirs = { sorti: so, dx: tremble * 2.6 * Math.sin(T * 71), ang: 0, lueur: 0, trappe: T < TRAPPE ? 0 : T < POSE ? lisse(entre(T, TRAPPE + 0.02, TRAPPE + 0.2)) : 1 - lisse(entre(T, POSE, POSE + 0.3)) };
      const E = Th.scene42(); S.ambiance = E.ambiance.map((v, i) => clair * mix(1, v, fin)); S.spots = [Object.assign({}, E.spots[0], { f: E.spots[0].f * fin })]; if (T < LUM + 0.6) { const n = 1 - clair; S.ambiance = [mix(0.10, S.ambiance[0], clair), mix(0.09, S.ambiance[1], clair), mix(0.11, S.ambiance[2], clair)]; S.spots.push({ x: 960, y: 330, rx: 560, ry: 430, f: 0.95 * n * lisse(entre(T, 3.06, 3.56)), c: [1, 0.95, 0.86], cone: 0 }); }
      if (!S.sansDecor && T < LUM + 0.6) S.spots.push({ x: 960, y: 500, rx: 900, ry: 600, f: 0.0 });
      S.cam = { x: 960, y: 540, z: piste([[0, 1], [LUM, 1], [GRIP, 1.12], [ARRACHE, 1.12], [ARRACHE + 0.45, 1.02], [POSE + 0.35, 1.02], [POSE + 1.4, 1.0]])(T), rot: 0, sx: tremble * 3.4 * Math.sin(T * 61), sy: tremble * 3.8 * Math.sin(T * 53 + 1) + 12 * boum(T, POSE, 36, 7) + 6 * boum(T, ARRACHE + 0.285, 38, 9) };
      S.particules = [{ type: 'etoiles', t0: ARRACHE, x: 1090, y: 470, l: 120, n: 18, f: 0.9, g: 21, vie: 1.0 }, { type: 'poussiere', t0: ARRACHE + 0.28, x: 930, y: 838, l: 180, lv: 10, n: 12, f: 0.5, g: 23, an: -1.57, ouv: 2.8, r: 0.6, vie: 1.2 }, ...[0, 0.22, 0.44, 0.66, 0.88].map((d, i) => ({ type: 'poussiere', t0: MONTE + d, x: 960, y: 842, l: 560, lv: 14, n: 13, f: 0.55, g: 30 + i, an: -1.57, ouv: 2.6, r: 0.75, vie: 1.5 })), { type: 'poussiere', t0: POSE, x: 960, y: 846, l: 700, lv: 14, n: 22, f: 0.9, g: 41, an: -1.57, ouv: 3, r: 0.9, vie: 1.8 }, { type: 'etoiles', t0: POSE + 0.05, x: 960, y: 480, l: 420, lv: 420, n: 36, f: 1.0, g: 43, vie: 1.7 }];
      if (T < 3.06) S.spots = []; S.devant = T < POUSSE + 1.6 ? dessLettres(T) : null; S.vignette = T < LUM ? 0 : 0.35 * clair; S.noir = 0; return S;
    } };
  };
})();
