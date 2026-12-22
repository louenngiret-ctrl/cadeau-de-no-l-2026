/* =====================================================================
   Clips du niveau 2.5 « Le miroir de la Lune » (moteur des marionnettes v2.2)
   - Armures (Violetta et les cinq chevaliers), quatre vues : face, 3-4, profil, dos
   - Cacasouille à l'épée, aux poings, au lance-pierre et à la boîte, dans toutes ses vues
   - Le chat fantôme (profil)
   Une arme tenue est une pièce « arme » accrochée à la main : un clip donne seulement
   son inclinaison à l'écran, P.arme = { a } (0 = lame vers le haut, 90 = vers l'avant en
   profil, vers l'extérieur de face et de dos, 180 = vers le bas) ; CLIPS25.apres(m) fait
   le reste après chaque m.maj(dt) : main fermée, arme orientée, épaulières qui suivent.
   ===================================================================== */
(function () {
  'use strict';
  const M = window.Marionnette, C = M.CLIPS;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, out = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3), inn = (u) => Math.pow(cl(u, 0, 1), 2.4);
  const COURBE = { s: sm, o: out, i: inn, l: (u) => cl(u, 0, 1), r: (u) => { u = cl(u, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); } };
  /** Suite de poses clés : K(t, [[temps, {canal: valeur…}, courbe vers cette clé], …]) → valeurs au temps t */
  function K(t, cles) {
    if (t <= cles[0][0]) return cles[0][1];
    for (let i = 1; i < cles.length; i++) if (t < cles[i][0]) {
      const A = cles[i - 1], B = cles[i], u = COURBE[B[2] || 's']((t - A[0]) / (B[0] - A[0])), o = {};
      for (const k of new Set([...Object.keys(A[1]), ...Object.keys(B[1])])) o[k] = lerp(A[1][k] || 0, B[1][k] || 0, u);
      return o;
    }
    return cles[cles.length - 1][1];
  }
  const coteArme = (m, vue) => { const V = m.m.vues[vue]; return (V && V.V.arme) || (vue === 'face' || vue === '3-4' ? 'G' : 'D'); };
  const autre = (c) => (c === 'G' ? 'D' : 'G');
  const signe = (vue, c) => (vue === 'profil' ? 1 : c === 'G' ? 1 : -1);   // + = vers l'avant (profil) ou vers l'extérieur (face, dos)
  function bras(P, vue, c, haut, avant, main) { const s = signe(vue, c); P['bras haut ' + c] = { rot: s * haut }; P['avant bras ' + c] = { rot: s * avant }; if (main !== undefined) P['main ' + c] = Object.assign(P['main ' + c] || {}, { rot: s * main }); }
  /** jambes : v = {ad, tb…} en profil : cuisse et tibia de devant (D) et de derrière (G), h = descente du bassin (part de la hauteur) */
  function appui(P, m, vue, e, h) {   // position de combat, e = écart 0 à 1
    const H = m.m.hauteur;
    if (vue === 'profil') { P['cuisse D'] = { rot: 26 * e }; P['tibia D'] = { rot: -30 * e }; P['pied D'] = { rot: 4 * e }; P['cuisse G'] = { rot: -14 * e }; P['tibia G'] = { rot: -16 * e }; P['pied G'] = { rot: 26 * e }; }
    else for (const c of ['G', 'D']) { const s = c === 'G' ? 1 : -1; P['cuisse ' + c] = { rot: s * 8 * e }; P['tibia ' + c] = { rot: -s * 7 * e }; }
    P.racine = Object.assign(P.racine || {}, { y: H * (h === undefined ? 0.018 : h) * e });
  }
  const penche = (P, vue, t, te) => { P.torse = { rot: vue === 'profil' ? -t : 0, sy: vue === 'profil' ? 1 : 1 - Math.abs(t) * 0.0022 }; P.tete = { rot: vue === 'profil' ? (te === undefined ? t * 0.7 : te) : 0 }; };

  // ------------------------------------------------------------ après chaque m.maj(dt)
  function apres(m) {
    const P = m._pose; if (!P) return m; const vue = m.vue, A = coteArme(m, vue), I = m.m.vues[vue]; if (!I) return m;
    const rot = (id) => ((P[id] && P[id].rot) || 0) + ((I.parts[id] && I.parts[id].rot0) || 0);
    for (const c of ['G', 'D']) if (I.parts['epaule ' + c]) { const r = rot('bras haut ' + c); P['epaule ' + c] = Object.assign(P['epaule ' + c] || {}, { rot: cl(r * 0.62, -88, 88) }); }
    if (!I.parts.arme) return m;
    const tient = !!m.tient, L = 'main ' + A;
    if (!tient) { P.arme = { opacite: 0 }; if (I.parts.poing) P.poing = { opacite: 0 }; return m; }
    let a = P.arme && P.arme.a; if (a === undefined) a = m.armeRepos === undefined ? (vue === 'profil' ? 128 : 158) : m.armeRepos;
    const monde = vue === 'profil' ? -a : A === 'G' ? -a : a;
    const chaine = rot('racine') + rot('bassin') + rot('torse') + rot('bras haut ' + A) + rot('avant bras ' + A) + rot(L);
    const g = (P.arme && P.arme.g) || 0, ra = monde - chaine, rr = ra * Math.PI / 180;   // g : la main glisse le long du manche
    P.arme = { a, g, rot: ra, opacite: 1, x: Math.sin(rr) * g, y: -Math.cos(rr) * g };
    if (I.parts.poing) { P.poing = { opacite: 1 }; P[L] = Object.assign({}, P[L] || {}, { opacite: 0 }); }
    else P[L] = Object.assign({}, P[L] || {}, { geste: vue === 'dos' ? 'poing dos' : vue === 'profil' ? 'poing cote' : 'poing paume' });
    return m;
  }

  // ------------------------------------------------------------ ARMURES
  /** Debout, l'arme dressée (p.haut) ou basse ; léger balancement de vieux métal */
  C['a repos'] = (t, m, p, vue) => {
    const P = {}, A = coteArme(m, vue), B = autre(A), o = Math.sin(t * 1.1), o2 = Math.sin(t * 0.73 + 1);
    if (p.haut) { bras(P, vue, A, vue === 'profil' ? 26 : 12, vue === 'profil' ? 38 : -46 + o); P.arme = { a: vue === 'profil' ? 17 + o : (m.armeG ? 13 : 5) + o, g: m.armeG || 0 }; }
    else { bras(P, vue, A, 4 + o, vue === 'profil' ? 8 : -4); }
    bras(P, vue, B, 3 - o2, vue === 'profil' ? 7 : -4 + o2); P.torse = { rot: 0.5 * o }; P.tete = { rot: (p.tete || 0) + 1.4 * o2 }; P.racine = { y: m.m.hauteur * 0.0016 * o };
    return P;
  };
  /** Elle parle : la main libre accompagne, la tête marque les mots */
  C['a parle'] = (t, m, p, vue) => {
    const P = C['a repos'](t, m, p, vue), B = autre(coteArme(m, vue)), g = 0.5 + 0.5 * Math.sin(t * 1.55), h = 0.5 + 0.5 * Math.sin(t * 0.93 + 2);
    if (vue === 'profil') bras(P, vue, B, 14 + 34 * g, 34 + 40 * h); else bras(P, vue, B, 16 + 12 * g, -(66 + 34 * h));
    P.tete = { rot: 2.4 * Math.sin(t * 1.3) + (p.parle ? 1.8 * Math.sin(t * 8.3) : 0) }; P.torse = { rot: 1.4 * Math.sin(t * 0.8) }; return P;
  };
  /** Elle désigne (p.angle : hauteur du bras) */
  C['a montre'] = (t, m, p, vue) => { const P = C['a repos'](t, m, p, vue), B = autre(coteArme(m, vue)), k = COURBE.r(t / 0.45), H = p.angle || 84; bras(P, vue, B, lerp(3, H, k), lerp(-4, vue === 'profil' ? 4 : 6, k)); P.tete = { rot: vue === 'profil' ? 3 * k : 0 }; return P; };
  C['a garde'] = (t, m, p, vue) => {
    const P = {}, A = coteArme(m, vue), B = autre(A), o = Math.sin(t * 2.3), k = p.entree === false ? 1 : sm(t / 0.25);
    appui(P, m, vue, k, 0.02 + 0.004 * o); penche(P, vue, 7 * k + o);
    if (vue === 'profil') { bras(P, vue, A, 24 + 3 * o, 58 + 3 * o); bras(P, vue, B, 30 - 3 * o, 66); P.arme = { a: 38 + 4 * o }; }
    else { bras(P, vue, A, 24 + 2 * o, -52 + 3 * o); bras(P, vue, B, 18 - 2 * o, -62); P.arme = { a: 24 + 4 * o }; }
    return P;
  };
  C['a marche'] = (t, m, p, vue, dt) => {
    const P = C.marche(t, m, p, vue, dt), A = coteArme(m, vue), B = autre(A), f = Math.sin(m.phase);
    P.torse = { rot: vue === 'profil' ? -4 : 1.6 * f };
    if (p.garde) { if (vue === 'profil') { bras(P, vue, A, 24 + 4 * f, 56); bras(P, vue, B, 26 - 5 * f, 62); P.arme = { a: 40 + 4 * f }; } else { bras(P, vue, A, 22 + 3 * f, -52); bras(P, vue, B, 16 - 3 * f, -60); P.arme = { a: 24 + 4 * f }; } }
    else if (p.haut) { if (vue === 'profil') { bras(P, vue, A, 24 + 4 * f, 40); P.arme = { a: 17 + 3 * f, g: m.armeG || 0 }; } else { bras(P, vue, A, 12 + 2 * f, -46); P.arme = { a: (m.armeG ? 13 : 5) + 3 * f, g: m.armeG || 0 }; } }
    return P;
  };
  /** Charge : course lourde, l'arme pointée devant */
  C['a charge'] = (t, m, p, vue, dt) => {
    const P = C.course(t, m, p, vue, dt), A = coteArme(m, vue), B = autre(A), f = Math.sin(m.phase);
    if (vue === 'profil') { P.torse = { rot: -17 }; P.tete = { rot: 11 }; bras(P, vue, A, 74 + 3 * f, 8); bras(P, vue, B, 52, 34); P.arme = { a: 90 + 2 * f }; }
    else { bras(P, vue, A, 32, -88); bras(P, vue, B, 34, -70); P.arme = { a: 18 + 4 * f }; }
    return P;
  };
  /** Coup de taille : p.a = durée de l'armement (annonce), puis frappe en 0,13 s, puis retour. Le coup porte entre p.a + 0,03 et p.a + 0,16 s. */
  C['a taille'] = (t, m, p, vue) => {
    const a = p.a || 0.5, P = {}, A = coteArme(m, vue), B = autre(A), tr = t > a * 0.55 && t < a ? Math.sin(t * 60) * 1.2 : 0; let v;
    if (vue === 'profil') {
      v = K(t, [[0, { h: 24, f: 58, a: 38, tr: 7, b: 30, e: 1 }], [a * 0.62, { h: 158, f: 62, a: -58, tr: -9, b: 58, e: 0.7 }, 's'], [a, { h: 166, f: 66, a: -66, tr: -11, b: 62, e: 0.6 }, 'l'], [a + 0.08, { h: 92, f: 10, a: 74, tr: 18, b: -20, e: 1.5 }, 'i'], [a + 0.15, { h: 40, f: 6, a: 136, tr: 24, b: -28, e: 1.7 }, 'o'], [a + 0.34, { h: 34, f: 10, a: 142, tr: 22, b: -20, e: 1.6 }, 's'], [a + 0.62, { h: 24, f: 58, a: 38, tr: 7, b: 30, e: 1 }, 's']]);
      bras(P, vue, B, v.b, 60);
    } else {
      v = K(t, [[0, { h: 24, f: -52, a: 24, tr: 5, b: 18, e: 1 }], [a * 0.62, { h: 128, f: 40, a: 58, tr: 0, b: 40, e: 0.8 }, 's'], [a, { h: 138, f: 46, a: 66, tr: 0, b: 44, e: 0.8 }, 'l'], [a + 0.08, { h: 74, f: -46, a: -52, tr: 12, b: 26, e: 1.3 }, 'i'], [a + 0.15, { h: 10, f: -52, a: -128, tr: 14, b: 34, e: 1.4 }, 'o'], [a + 0.34, { h: 6, f: -46, a: -134, tr: 13, b: 32, e: 1.4 }, 's'], [a + 0.62, { h: 24, f: -52, a: 24, tr: 5, b: 18, e: 1 }, 's']]);
      bras(P, vue, B, v.b, -58);
    }
    appui(P, m, vue, v.e, 0.02); penche(P, vue, v.tr); bras(P, vue, A, v.h + tr, v.f); P.arme = { a: v.a + tr }; return P;
  };
  /** Coup écrasant (Violetta) : hache levée à deux mains, abattue au sol, tenue, arrachée. L'impact est à p.a + 0,12 s. */
  C['a ecrase'] = (t, m, p, vue) => {
    const a = p.a || 0.8, P = {}, A = coteArme(m, vue), B = autre(A); let v;
    if (vue === 'profil') { v = K(t, [[0, { h: 24, f: 58, a: 38, tr: 7, e: 1, y: 0.02 }], [a * 0.35, { h: 60, f: 70, a: 20, tr: 14, e: 1.5, y: 0.06 }, 's'], [a * 0.8, { h: 172, f: 34, a: -42, tr: -13, e: 0.6, y: 0 }, 'o'], [a, { h: 176, f: 38, a: -52, tr: -15, e: 0.6, y: 0 }, 'l'], [a + 0.12, { h: 62, f: 4, a: 112, tr: 34, e: 1.9, y: 0.09 }, 'i'], [a + 0.62, { h: 58, f: 6, a: 114, tr: 33, e: 1.9, y: 0.09 }, 'l'], [a + 1.05, { h: 24, f: 58, a: 38, tr: 7, e: 1, y: 0.02 }, 's']]); bras(P, vue, B, v.h - 4, v.f + 4); }
    else { v = K(t, [[0, { h: 24, f: -52, a: 24, e: 1, y: 0.02 }], [a * 0.35, { h: 20, f: -80, a: 10, e: 1.4, y: 0.06 }, 's'], [a * 0.8, { h: 158, f: -26, a: 8, e: 0.7, y: 0 }, 'o'], [a, { h: 162, f: -28, a: 4, e: 0.7, y: 0 }, 'l'], [a + 0.12, { h: 14, f: -40, a: -172, e: 1.8, y: 0.09 }, 'i'], [a + 0.62, { h: 14, f: -38, a: -174, e: 1.8, y: 0.09 }, 'l'], [a + 1.05, { h: 24, f: -52, a: 24, e: 1, y: 0.02 }, 's']]); bras(P, vue, B, v.h, v.f - 6); }
    appui(P, m, vue, v.e, v.y / Math.max(0.3, v.e)); penche(P, vue, v.tr || 0); bras(P, vue, A, v.h, v.f); P.arme = { a: v.a }; return P;
  };
  /** Tourbillon : l'arme à l'horizontale (le jeu fait tourner la marionnette d'une vue à l'autre) */
  C['a tourne'] = (t, m, p, vue) => { const P = {}, A = coteArme(m, vue), B = autre(A); appui(P, m, vue, 1.2, 0.03); if (vue === 'profil') { bras(P, vue, A, 84, 4); bras(P, vue, B, -34, 20); P.arme = { a: 90 }; penche(P, vue, 10); } else { bras(P, vue, A, 78, 12); bras(P, vue, B, 46, -20); P.arme = { a: 84 }; } return P; };
  C['a touche'] = (t, m, p, vue) => {
    const P = {}, A = coteArme(m, vue), B = autre(A), k = Math.sin(cl(t / 0.42, 0, 1) * Math.PI), H = m.m.hauteur; appui(P, m, vue, 1 - 0.3 * k, 0.02);
    if (vue === 'profil') { P.torse = { rot: 20 * k }; P.tete = { rot: 14 * k }; bras(P, vue, A, 24 + 70 * k, 58 - 30 * k); bras(P, vue, B, 30 + 60 * k, 40); P.arme = { a: 38 - 60 * k }; P.racine.rot = 5 * k; }
    else { P.torse = { rot: (p.sens || 1) * 9 * k, sy: 1 - 0.03 * k }; P.tete = { rot: (p.sens || 1) * -14 * k }; bras(P, vue, A, 24 + 42 * k, -52 + 40 * k); bras(P, vue, B, 18 + 46 * k, -40); P.arme = { a: 24 + 40 * k }; }
    P.racine.y += H * 0.01 * k; return P;
  };
  /** Étourdi : il titube, l'arme traîne */
  C['a etourdi'] = (t, m, p, vue) => { const P = {}, A = coteArme(m, vue), B = autre(A), a = Math.sin(t * 5.2), b = Math.sin(t * 3.7 + 1); appui(P, m, vue, 0.8, 0.03); P.torse = { rot: 9 * a + (vue === 'profil' ? -10 : 0) }; P.tete = { rot: 16 * b }; bras(P, vue, A, 10 + 8 * b, vue === 'profil' ? 10 : -6); bras(P, vue, B, 14 - 10 * a, vue === 'profil' ? 90 : -118); P.racine.rot = 3 * b; P.arme = { a: 150 + 8 * a }; return P; };
  /** Projeté hors de l'arène : membres écartés qui battent */
  C['a ejecte'] = (t, m, p, vue) => { const P = {}, w = Math.sin(t * 17), A = coteArme(m, vue); for (const c of ['G', 'D']) { bras(P, vue, c, 96 + 16 * w * (c === 'G' ? 1 : -1), vue === 'profil' ? 30 : 24); const s = signe(vue, c); P['cuisse ' + c] = { rot: vue === 'profil' ? (c === 'D' ? 52 : 14) + 9 * w : s * (16 + 6 * w) }; P['tibia ' + c] = { rot: vue === 'profil' ? -34 : -s * 18 }; } P.torse = { rot: 6 * w }; P.tete = { rot: -10 * w }; P.arme = { a: 60 + 40 * Math.sin(t * 11) }; return P; };
  /** Salut du chevalier : l'épée devant le visage, puis abaissée sur le côté */
  C['a salut'] = (t, m, p, vue) => {
    const P = {}, A = coteArme(m, vue), B = autre(A), o = Math.sin(t * 1.1);
    const v = vue === 'profil' ? K(t, [[0, { h: 22, f: 42, a: 4 }], [0.45, { h: 46, f: 104, a: 2, te: -3 }, 'o'], [1.15, { h: 46, f: 104, a: 2, te: -3 }, 'l'], [1.5, { h: 60, f: 8, a: 128, te: 6 }, 'i'], [1.62, { h: 40, f: 6, a: 140, te: 8 }, 'o']])
      : K(t, [[0, { h: 12, f: -46, a: 5 }], [0.45, { h: 16, f: -124, a: -2, te: 0 }, 'o'], [1.15, { h: 16, f: -124, a: -2, te: 0 }, 'l'], [1.5, { h: 58, f: 6, a: 120 }, 'i'], [1.62, { h: 34, f: 4, a: 148 }, 'o']]);
    bras(P, vue, A, v.h, v.f); bras(P, vue, B, 4 + o, vue === 'profil' ? 8 : -4); P.arme = { a: v.a }; P.tete = { rot: v.te || 0 }; P.torse = { rot: 0.4 * o }; return P;
  };
  /** À genoux : p.k = 0 (debout) à 1 ; p.souffle : respiration lourde ; p.bas : tête basse */
  C['a genou'] = (t, m, p, vue) => {
    const P = {}, H = m.m.hauteur, k = p.k === undefined ? sm(t / 0.9) : sm(p.k), b = Math.sin(t * 2.6) * (p.souffle === undefined ? 1 : p.souffle), A = coteArme(m, vue), B = autre(A), bas = p.bas === undefined ? 1 : p.bas;
    if (vue === 'profil') {
      P.racine = { y: H * 0.257 * k }; P['cuisse D'] = { rot: 122 * k }; P['tibia D'] = { rot: -122 * k }; P['cuisse G'] = { rot: -6 * k }; P['tibia G'] = { rot: -84 * k }; P['pied G'] = { rot: -34 * k };
      P.torse = { rot: (-15 * bas - 2.4 * b) * k }; P.tete = { rot: (-17 * bas + 2 * b) * k }; bras(P, vue, A, 26 * k, 30 * k); bras(P, vue, B, 58 * k, 34 * k); P.arme = { a: lerp(128, 180, k), g: -430 * k };
    } else {
      const s = 'G', o = 'D', c1 = lerp(1, 0.14, k), c2 = lerp(1, 0.12, k);
      P.racine = { y: H * 0.257 * k }; P['cuisse ' + s] = { sy: c1 }; P['tibia ' + s] = { sy: lerp(1, 0.75, k) / c1 }; P['pied ' + s] = { sy: 1 / lerp(1, 0.75, k) };
      P['cuisse ' + o] = { sy: lerp(1, 0.98, k), rot: -6 * k }; P['tibia ' + o] = { sy: c2 }; P['pied ' + o] = { opacite: 1 - cl(k * 3 - 1.4, 0, 1) };
      P.torse = { rot: 1.2 * b * k, sy: 1 - (0.05 * bas + 0.012 * b) * k }; P.tete = { rot: 3 * bas * k, y: H * 0.018 * bas * k }; bras(P, vue, A, 20 * k, -34 * k); bras(P, vue, B, 12 * k, -52 * k); P.arme = { a: lerp(158, 178, k), g: -430 * k };
    }
    return P;
  };
  C['a chancelle'] = (t, m, p, vue) => { const P = C['a etourdi'](t * 0.7, m, p, vue); P.racine.y += m.m.hauteur * 0.012 * Math.max(0, Math.sin(t * 3)); return P; };

  // ------------------------------------------------------------ CACASOUILLE en 3D (toutes les vues)
  C['h garde'] = (t, m, p, vue) => {
    const P = {}, A = coteArme(m, vue), B = autre(A), o = Math.sin(t * 2.6); appui(P, m, vue, 0.7, 0.014 + 0.003 * o); penche(P, vue, 4 + 0.8 * o);
    if (vue === 'profil') { bras(P, vue, A, 16 + 2 * o, 62); bras(P, vue, B, 24 - 2 * o, 74); P.arme = { a: 40 + 3 * o }; } else { bras(P, vue, A, 20 + 2 * o, m.tient ? -44 : -84); bras(P, vue, B, 16 - 2 * o, -78); P.arme = { a: 22 + 3 * o }; }
    if (!m.tient) for (const c of ['G', 'D']) P['main ' + c] = Object.assign(P['main ' + c] || {}, { geste: vue === 'dos' ? 'poing dos' : 'poing cote' }); return P;
  };
  C['h marche'] = (t, m, p, vue, dt) => {
    const P = (p.court ? C.course : C.marche)(t, m, p, vue, dt), A = coteArme(m, vue), f = Math.sin(m.phase);
    if (m.tient) { if (vue === 'profil') { bras(P, vue, A, 18 + 8 * f, p.court ? 60 : 40); P.arme = { a: p.court ? 112 : 104 }; } else { bras(P, vue, A, 20 + 3 * f, -34); P.arme = { a: 40 + 5 * f }; } }
    return P;
  };
  /** Poings (p.n alterne les bras) : 0,3 s, touche entre 0,07 et 0,17 s */
  C['h poing'] = (t, m, p, vue) => {
    const P = {}, c = p.n % 2 ? 'G' : 'D', o = autre(c), u = t < 0.07 ? -out(t / 0.07) : t < 0.11 ? lerp(-1, 1, sm((t - 0.07) / 0.04)) : 1 - sm((t - 0.17) / 0.14); appui(P, m, vue, 0.8 + 0.4 * Math.max(0, u), 0.016);
    if (vue === 'profil') { bras(P, vue, c, u < 0 ? 20 * u : 92 * u, u < 0 ? 70 - 45 * u : lerp(70, 2, u)); bras(P, vue, o, 20, 82); penche(P, vue, 4 + 12 * Math.max(0, u)); }
    else { bras(P, vue, c, u < 0 ? 26 - 20 * u : lerp(26, 8, u), u < 0 ? -92 : lerp(-92, -168, u)); bras(P, vue, o, 20, -100); P.torse = { rot: (c === 'G' ? 1 : -1) * 6 * u, sy: 1 - 0.02 * Math.max(0, u) }; P['avant bras ' + c].sy = 1 - 0.38 * Math.max(0, u); }
    for (const k of ['G', 'D']) P['main ' + k] = Object.assign(P['main ' + k] || {}, { geste: vue === 'dos' ? 'poing dos' : 'poing cote' }); return P;
  };
  /** Épée : trois coups enchaînés (p.n = 0, 1, 2) ; 0,42 s ; touche entre 0,09 et 0,22 s */
  C['h taille'] = (t, m, p, vue) => {
    const P = {}, A = coteArme(m, vue), B = autre(A), n = (p.n || 0) % 3; let v;
    if (vue === 'profil') {
      v = n === 0 ? K(t, [[0, { h: 40, f: 60, a: 10, tr: 2 }], [0.08, { h: 150, f: 60, a: -60, tr: -7 }, 'o'], [0.15, { h: 84, f: 6, a: 92, tr: 14 }, 'i'], [0.22, { h: 34, f: 6, a: 142, tr: 18 }, 'o'], [0.42, { h: 20, f: 50, a: 60, tr: 5 }]])
        : n === 1 ? K(t, [[0, { h: 34, f: 6, a: 142, tr: 12 }], [0.08, { h: -24, f: 20, a: 168, tr: 10 }, 'o'], [0.15, { h: 82, f: 6, a: 84, tr: 4 }, 'i'], [0.22, { h: 142, f: 12, a: 10, tr: -5 }, 'o'], [0.42, { h: 30, f: 60, a: 30, tr: 4 }]])
          : K(t, [[0, { h: 60, f: 60, a: 0, tr: 0 }], [0.13, { h: 172, f: 50, a: -58, tr: -12 }, 'o'], [0.2, { h: 80, f: 0, a: 100, tr: 24 }, 'i'], [0.3, { h: 44, f: 0, a: 132, tr: 28 }, 'o'], [0.52, { h: 20, f: 50, a: 60, tr: 5 }]]);
      bras(P, vue, B, -20, 60);
    } else {
      v = n === 0 ? K(t, [[0, { h: 40, f: -20, a: 40 }], [0.08, { h: 132, f: 34, a: 64 }, 'o'], [0.15, { h: 72, f: -50, a: -50 }, 'i'], [0.22, { h: 8, f: -56, a: -124 }, 'o'], [0.42, { h: 20, f: -48, a: 10 }]])
        : n === 1 ? K(t, [[0, { h: 8, f: -56, a: -124 }], [0.08, { h: -6, f: -66, a: -140 }, 'o'], [0.15, { h: 62, f: -20, a: 20 }, 'i'], [0.22, { h: 104, f: 22, a: 96 }, 'o'], [0.42, { h: 24, f: -40, a: 40 }]])
          : K(t, [[0, { h: 60, f: -20, a: 20 }], [0.13, { h: 164, f: -24, a: 14 }, 'o'], [0.2, { h: 70, f: -60, a: -86 }, 'i'], [0.3, { h: 10, f: -50, a: -164 }, 'o'], [0.52, { h: 20, f: -48, a: 10 }]]);
      bras(P, vue, B, 30, -50); P.torse = { rot: (A === 'G' ? 1 : -1) * (v.h - 60) * 0.07 };
    }
    appui(P, m, vue, 1.1, 0.018); if (vue === 'profil') penche(P, vue, v.tr); bras(P, vue, A, v.h, v.f); P.arme = { a: v.a }; return P;
  };
  /** Lance-pierre : p.charge 0 à 1, p.lache = temps depuis le tir (ou -1) */
  C['h tir'] = (t, m, p, vue) => {
    if (vue === 'profil') return C.tir(t, m, p, vue); const P = { 'main D': {}, 'main G': {} }, k = out(t / 0.12), ch = cl(p.charge || 0, 0, 1), l = p.lache >= 0 ? out(p.lache / 0.08) : 0; appui(P, m, vue, 0.7 * k, 0.012);
    bras(P, vue, 'D', 34 * k, -138 * k); bras(P, vue, 'G', lerp(20, 46 + 10 * ch, k) * (1 - 0.3 * l), lerp(-20, -132 + 18 * ch, k)); P.torse = { rot: 2 * ch }; for (const c of ['G', 'D']) P['main ' + c].geste = vue === 'dos' ? 'poing dos' : 'poing cote'; return P;
  };
  /** La boîte de la Lune : levée devant elle, puis ouverte (onde à 0,3 s) */
  C['h onde'] = (t, m, p, vue) => {
    const P = {}, v = K(t, [[0, { k: 0 }], [0.22, { k: -0.25, y: 0.02 }, 'o'], [0.34, { k: 1, y: -0.006 }, 'r'], [0.75, { k: 0.92 }, 'l'], [1.0, { k: 0 }]]), k = v.k; appui(P, m, vue, 0.8, 0.016);
    if (vue === 'profil') { bras(P, vue, 'D', 34 + 50 * k, 60 - 44 * k); bras(P, vue, 'G', 30 + 50 * k, 62 - 44 * k); penche(P, vue, 4 - 9 * k); } else { bras(P, vue, 'D', 20 + 66 * k, -96 + 30 * k); bras(P, vue, 'G', 20 + 66 * k, -96 + 30 * k); P.torse = { sy: 1 + 0.012 * k }; }
    P.racine.y += m.m.hauteur * (v.y || 0); return P;
  };
  /** Elle tend les mains pour recevoir le miroir (p.k 0 à 1) */
  C['h recoit'] = (t, m, p, vue) => { const P = {}, k = p.k === undefined ? sm(t / 0.7) : p.k, o = Math.sin(t * 1.8); if (vue === 'profil') { bras(P, vue, 'D', 72 * k + o, 26 * k); bras(P, vue, 'G', 62 * k - o, 32 * k); P.torse = { rot: 3 * k }; P.tete = { rot: 8 * k }; } else { bras(P, vue, 'D', 30 * k + o, -(96 * k) + 10 * k); bras(P, vue, 'G', 30 * k - o, -(96 * k) + 10 * k); P.tete = { rot: 1.5 * o }; } P['main D'] = Object.assign(P['main D'] || {}, { geste: vue === 'profil' ? 'ouverte dos' : 'ouverte paume' }); P['main G'] = Object.assign(P['main G'] || {}, { geste: vue === 'profil' ? 'ouverte dos' : 'ouverte paume' }); P.racine = { y: 0 }; return P; };

  // ------------------------------------------------------------ CHAT FANTÔME (profil, dessiné regard à gauche : l'avant est +)
  C['chat court'] = (t, m, p, vue, dt) => {   // galop bondissant : arrière, arrière, avant, avant, puis suspension
    m.phase += dt * (p.cadence || 11); const f = m.phase, A = p.amplitude === undefined ? 1 : p.amplitude, H = m.m.hauteur, L = (o, k) => ({ rot: k * 40 * A * Math.sin(f + o) + 4 }), s = Math.sin(f + 0.6);
    return { corps: { rot: 6 * A * s, y: -H * 0.10 * A * Math.max(0, Math.sin(f + 1.2)) }, 'patte avant D': L(0, 1), 'patte avant G': L(0.55, 1), 'patte arriere D': L(2.7, 1.05), 'patte arriere G': L(3.2, 1.05), queue: { rot: -10 - 12 * A * Math.sin(f - 0.9) + 5 * Math.sin(t * 2) }, tete: { rot: -5 * A * s - 2 } };
  };
  C['chat marche'] = (t, m, p, vue, dt) => { m.phase += dt * (p.cadence || 5); const f = m.phase, L = (o) => ({ rot: 17 * Math.sin(f + o) }); return { corps: { y: -m.m.hauteur * 0.012 * Math.abs(Math.sin(f)) }, 'patte avant D': L(0), 'patte arriere G': L(0.5), 'patte avant G': L(Math.PI), 'patte arriere D': L(Math.PI + 0.5), queue: { rot: 9 * Math.sin(t * 2.2) }, tete: { rot: 2.5 * Math.sin(f * 2) } }; };
  C['chat repos'] = (t, m, p) => ({ corps: { y: 0 }, queue: { rot: 12 * Math.sin(t * 1.6) + 4 * Math.sin(t * 3.9) }, tete: { rot: (p.tete || 0) + 2 * Math.sin(t * 1.1) }, 'patte avant D': { rot: 1.5 * Math.sin(t) } });

  /** Ajoute une arme (image) dans la main d'une héroïne : à appeler avant Marionnette.charger. taille = longueur en unités du rig, prise = [x, y] de 0 à 1 dans l'image */
  function armer(paquet, src, taille, ratio, prise) {
    const cle = 'pieces/arme.webp', R = paquet.rig; if (R.vues.profil.parties.some(p => p.id === 'arme')) return; paquet.images = paquet.images || {}; paquet.images[cle] = src;
    for (const [v, V] of Object.entries(R.vues)) { const c = v === 'face' ? 'G' : 'D', M_ = V.parties.find(p => p.id === 'main ' + c); if (!M_) continue; V.arme = c; const px = M_.pivot[0] + (v === 'profil' ? -18 : c === 'G' ? -8 : 8), py = M_.pivot[1] + 150, w = taille * ratio; V.parties.push({ id: 'arme', image: cle, x: px - prise[0] * w, y: py - prise[1] * taille, w, h: taille, pivot: [px, py], parent: 'main ' + c, z: M_.z - 0.5 }); }
  }
  window.CLIPS25 = { apres, armer, coteArme, K };
})();
