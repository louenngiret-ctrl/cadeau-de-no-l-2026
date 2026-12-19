/* =====================================================================
   NIVEAU 3.3 · les bêtes
   Les animaux paisibles (lapins, renards, hérissons, sangliers, cerfs au
   loin, papillons, nuées d'oiseaux) et les bêtes hostiles (blaireaux,
   loups, chauves-souris de la caverne, squelettes mineurs, squelette à la
   pioche). Roromanus ne tue jamais un animal : un coup de bâton, l'onde de
   la boîte du Soleil ou la magie de Nomène les éloignent et ils s'enfuient.
   Les squelettes sont l'exception : ils s'effondrent en un tas d'os.
   Chaque bête : maj(dt), dessiner(), et pour les hostiles boite(),
   frapper(d), onde(o), effraie(), actif().
   ===================================================================== */
'use strict';
window.BETES_33 = function (N) {
  const { cam, cl, part, son, ctx } = N, W = N.W;
  const sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const T = document.createElement('canvas'); T.width = 1000; T.height = 1000; const TG = T.getContext('2d');
  /** dessine une marionnette, fondue dans la lumière de la zone (Z.acteur) ou teintée (o.teinte : chauves-souris plus sombres) */
  function dessinerM(e, o) {
    o = o || {}; const k = e.ech * (e.k || 1), sx = cam.sx(e.x), sy = cam.sy(e.y);
    if (e.alpha <= 0) return null;
    if (e.ombre !== false && e.auSol !== false) N.ombre(sx, sy, e.m.m.hauteur * k * (e.largeurOmbre || 1.3), 0.75 * e.alpha);
    const d = (g, base) => e.m.dessiner(g, sx, sy, k, { base, opacite: e.alpha });
    if (o.teinte) {   // petite toile : la bête, puis une teinte posée seulement sur elle
      const ox = Math.round(sx - 500), oy = Math.round(sy - 700);
      TG.setTransform(1, 0, 0, 1, 0, 0); TG.globalCompositeOperation = 'source-over'; TG.clearRect(0, 0, 1000, 1000);
      d(TG, [1, 0, 0, 1, -ox, -oy]); TG.setTransform(1, 0, 0, 1, 0, 0); TG.globalCompositeOperation = 'source-atop'; TG.fillStyle = e.flash > 0 ? 'rgba(255,246,232,0.7)' : o.teinte; TG.fillRect(0, 0, 1000, 1000);
      ctx.drawImage(T, ox, oy); return { ox, oy, k: 1 };
    }
    if (N.Z.acteur && !o.direct) return N.Z.acteur(d, sx, sy, e, { blanc: e.flash > 0 ? 'rgba(255,246,232,0.7)' : null });
    d(ctx, N.base()); return { ox: 0, oy: 0, k: cam.z };
  }
  function boiteDe(e, lx, ly) { const k = e.ech * (e.k || 1) * e.m.m.hauteur; return { x0: e.x - k * (lx || 0.75), x1: e.x + k * (lx || 0.75), y0: e.y - k * (ly || 0.95), y1: e.y }; }
  const solA = (x) => { const s = N.Z.solA(x); return s > 1e8 ? N.SOL : s; };
  const proche = (e, d) => Math.abs(N.h.x - e.x) < d && Math.abs(N.h.y - e.y) < 400;
  function fuir(e, vitesse) { e.etat = 'fuit'; e.t = 0; e.dir = Math.sign(e.x - N.h.x) || 1; e.m.tourner('profil', e.dir); e.vFuite = vitesse || 640; e.hostile = false; }
  function majFuite(e, dt, clipNom, p) {
    if (e.m.clip.nom !== clipNom) e.m.jouer(clipNom, p || { cadence: 16, amplitude: 1 }, 0.1);
    e.x += e.dir * e.vFuite * dt; e.alpha = Math.max(0, 1 - e.t / 1.6); if (e.alpha <= 0) e.etat = 'parti';
  }

  // ============================================================ ANIMAUX PAISIBLES
  /** lapin ou sanglier craintif : il s'enfuit quand elle approche ; renard curieux : il la regarde, puis file dans les fourrés */
  function animal(espece, o) {
    const M = N.MOD[espece]; if (!M) return null;
    const m = M.creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1);
    const taille = { Lapin: 120, Renard: 210, Sanglier: 230, Cerf: 520, Blaireau: 150 }[espece] * (o.taille || 1);
    const e = { type: espece.toLowerCase(), espece, m, ech: taille / m.m.hauteur, x: o.x, y: N.SOL, etat: 'calme', t: Math.random() * 3, alpha: 1, dir: -1, comportement: o.comportement, plan: o.plan || 1, flash: 0 };
    if (espece === 'Lapin') m.jouer('lapin repos', { flaire: 1 }, 0); else if (espece === 'Cerf') m.jouer('cerf aguets', { alerte: 0 }, 0); else m.jouer('qd repos', { flaire: 1 }, 0);
    e.maj = (dt) => {
      e.t += dt; if (e.etat === 'parti') return;
      if (e.plan < 1) return majFond(e, dt);
      if (e.etat === 'calme') {
        e.y = solA(e.x);
        if (e.comportement === 'curieux') {   // le renard tourne la tête vers elle
          const d = Math.sign(N.h.x - e.x) || -1; if (Math.abs(N.h.x - e.x) < 1500 && e.m.regard !== d) e.m.tourner('profil', d);
          if (proche(e, 520)) { fuir(e, 560); son.jouer('feuilles'); }
        } else if (proche(e, espece === 'Lapin' ? 560 : 640)) { fuir(e, espece === 'Lapin' ? 520 : 600); son.jouer('feuilles'); if (espece === 'Sanglier') son.jouer('sanglier', 0.5); }
      } else if (e.etat === 'fuit') {
        if (espece === 'Lapin') { if (e.m.clip.nom !== 'lapin bond') e.m.jouer('lapin bond', { cadence: 2.8 }, 0.05); e.x += e.dir * e.vFuite * dt; e.alpha = Math.max(0, 1 - Math.max(0, e.t - 0.8) / 1.2); if (e.alpha <= 0) e.etat = 'parti'; }
        else majFuite(e, dt, 'qd marche', { cadence: espece === 'Renard' ? 13 : 15, amplitude: 1 });
        e.y = solA(e.x);
      }
      e.m.maj(dt);
    };
    e.dessiner = () => { if (e.etat === 'parti' || !N.vis(e.x - 400, e.x + 400) || e.plan < 1) return; dessinerM(e); };
    e.dessinerFond = () => { if (e.etat === 'parti' || e.plan >= 1) return; dessinerFond(e); };
    return e;
  }
  // cerf au loin (plan < 1) : il broute ; s'il la voit approcher, il lève la tête, puis s'éloigne au trot
  function majFond(e, dt) {
    const xs = e.x - cam.x * e.plan, xh = N.h.x - cam.x;   // positions à l'écran (même parallaxe que la couche du fond)
    if (e.etat === 'calme') { e.m.parametres({ alerte: 0, tete: 18 + 6 * Math.sin(e.t * 0.6) }); if (Math.abs(xs - xh) < 650) { e.etat = 'alerte'; e.t = 0; } }
    else if (e.etat === 'alerte') { e.m.parametres({ alerte: 1 }); if (e.t > 1.4) { e.etat = 'fuit'; e.t = 0; e.dir = xs > xh ? 1 : -1; e.m.tourner('profil', e.dir); e.m.jouer('qd marche', { cadence: 9, amplitude: 0.8 }, 0.2); } }
    else if (e.etat === 'fuit') { e.x += e.dir * 260 * dt; e.alpha = Math.max(0, 1 - e.t / 3); if (e.alpha <= 0) e.etat = 'parti'; }
    e.m.maj(dt);
  }
  function dessinerFond(e) {
    const xs = e.x - cam.x * e.plan, k = e.ech * e.plan, ys = N.SOL - 90 * (1 - e.plan) * 1.6;
    if (xs < -400 || xs > W / cam.z + 400) return;
    N.ombre(xs, ys, e.m.m.hauteur * k * 1.2, 0.35 * e.alpha);
    e.m.dessiner(ctx, xs, ys - cam.y + cam.oy, k, { base: N.base(), opacite: e.alpha * 0.85 });
  }
  /** hérisson : il reste dans sa pose ; elle approche, il trottine se cacher */
  function herisson(o) {
    const e = { type: 'herisson', x: o.x, y: N.SOL, pose: o.pose || 1, etat: 'calme', t: 0, alpha: 1, dir: 1 };
    e.maj = (dt) => { e.t += dt; if (e.etat === 'calme' && proche(e, 380)) { e.etat = 'fuit'; e.t = 0; e.dir = Math.sign(e.x - N.h.x) || 1; } if (e.etat === 'fuit') { e.x += e.dir * 180 * dt; e.alpha = Math.max(0, 1 - Math.max(0, e.t - 1) / 1); if (e.alpha <= 0) e.etat = 'parti'; } e.y = solA(e.x); };
    e.dessiner = () => {
      if (e.etat === 'parti' || !N.vis(e.x - 200, e.x + 200)) return;
      const im = N.IMG['herisson ' + (e.etat === 'fuit' ? 1 : e.pose)], hh = { 1: 62, 2: 120, 3: 128, 4: 96 }[e.etat === 'fuit' ? 1 : e.pose];
      N.ombre(cam.sx(e.x), cam.sy(e.y), hh * 1.6, 0.6 * e.alpha);
      N.poser(e.etat === 'fuit' ? 'herisson 1' : 'herisson ' + e.pose, e.x, e.y + 6 - (e.etat === 'fuit' ? Math.abs(Math.sin(e.t * 18)) * 5 : 0), hh, { miroir: e.etat === 'fuit' ? e.dir < 0 : false, alpha: e.alpha });
      void im;
    };
    return e;
  }
  /** papillons : ils volettent entre x0 et x1, et s'écartent quand elle passe */
  function papillons(o) {
    const L = []; const especes = ['jaune', 'orange', 'clair'];
    for (let i = 0; i < o.n; i++) L.push({ x: o.x0 + Math.random() * (o.x1 - o.x0), y: N.SOL - 160 - Math.random() * ((o.haut || 520) - 160), e: especes[i % 3], ph: Math.random() * 6.28, v: 30 + Math.random() * 40, f: Math.random() * 5, ecart: 0 });
    const e = { type: 'papillons', L };
    e.maj = (dt) => {
      for (const p of L) {
        p.ph += dt; p.f += dt * (9 + (p.ecart > 0 ? 8 : 0));
        p.x += Math.sin(p.ph * 0.7) * p.v * dt + (p.ecart > 0 ? p.dir * 120 * dt : 0); p.y += Math.cos(p.ph * 1.3) * 40 * dt - (p.ecart > 0 ? 160 * dt : 0);
        if (p.ecart > 0) p.ecart -= dt; else if (Math.abs(p.x - N.h.x) < 170 && Math.abs(p.y - (N.h.y - 200)) < 260) { p.ecart = 1.6; p.dir = Math.sign(p.x - N.h.x) || 1; }
        p.x = cl(p.x, o.x0, o.x1); p.y = cl(p.y, N.SOL - (o.haut || 620) - 200, N.SOL - 90);
      }
    };
    e.dessiner = () => {
      for (const p of L) {
        if (!N.vis(p.x - 40, p.x + 40)) continue;
        const im = N.IMG['papillon ' + p.e + ' ' + (1 + Math.floor(p.f) % 5)]; if (!im) continue; const s = 42;
        ctx.save(); ctx.translate(cam.sx(p.x), cam.sy(p.y)); ctx.rotate(Math.sin(p.ph * 2) * 0.25); ctx.drawImage(im, -s / 2, -s / 2 * im.height / im.width, s, s * im.height / im.width); ctx.restore();
      }
    };
    return e;
  }
  /** nuée d'oiseaux cachés dans les herbes : ils s'envolent d'un coup quand elle arrive */
  function nuee(o) {
    const n = o.n || 7, sens = { pie: -1, hirondelle: -1, pigeon: 1 }[o.espece] || -1, nb = { pie: 5, hirondelle: 4, pigeon: 5 }[o.espece] || 5;
    const e = { type: 'nuee', x: o.x, etat: 'cache', t: 0, L: [] };
    e.maj = (dt) => {
      e.t += dt;
      if (e.etat === 'cache' && Math.abs(N.h.x - o.x) < 520) {
        e.etat = 'vole'; e.t = 0; const d = Math.sign(o.x - N.h.x) || 1;
        for (let i = 0; i < n; i++) e.L.push({ x: o.x + (Math.random() - 0.5) * 260, y: N.SOL - 30 - Math.random() * 40, vx: d * (240 + Math.random() * 260), vy: -(380 + Math.random() * 260), f: Math.random() * nb, r: 0.7 + Math.random() * 0.5, retard: Math.random() * 0.4 });
        son.jouer('oiseau'); son.jouer('buisson'); setTimeout(() => son.jouer('oiseau'), 180);
      }
      if (e.etat === 'vole') for (const b of e.L) { if (b.retard > 0) { b.retard -= dt; continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 60 * dt; b.f += dt * 14; }
      if (e.etat === 'vole' && e.t > 6) e.etat = 'parti';
    };
    e.dessiner = () => {
      if (e.etat !== 'vole') return;
      for (const b of e.L) {
        if (b.retard > 0) continue; const im = N.IMG[o.espece + ' ' + (1 + Math.floor(b.f) % nb)]; if (!im) continue;
        const s = 70 * b.r, flip = Math.sign(b.vx) !== sens;
        ctx.save(); ctx.translate(cam.sx(b.x), cam.sy(b.y)); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -s / 2, -s / 2 * im.height / im.width, s, s * im.height / im.width); ctx.restore();
      }
    };
    return e;
  }

  // ============================================================ BÊTES HOSTILES
  function hostile(espece, o, taille) {
    const m = N.MOD[espece].creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1);
    return { espece, m, ech: taille / m.m.hauteur, x: o.x, y: N.SOL, dir: -1, t: 0, alpha: 1, flash: 0, recul: 0, cd: 0, hostile: true, zone: o.zone || [o.x - 900, o.x + 900], x0: o.x };
  }
  function commun(e) {
    e.actif = () => !['parti', 'fuit', 'mort', 'os'].includes(e.etat) && e.alpha > 0.3;
    e.boite = () => boiteDe(e);
    e.dessiner = () => { if (e.etat === 'parti' || !N.vis(e.x - 500, e.x + 500)) return; dessinerM(e); };
    e.reset = () => { if (e.etat !== 'parti' && e.etat !== 'fuit') { e.x = e.x0; e.etat = e.depart || 'guette'; e.t = 0; } };
  }
  /** blaireau : il grogne, puis charge en ligne droite ; deux coups de bâton et il s'enfuit */
  function blaireau(o, espece) {   // 20 déc. : plus petit ; sert aussi au renard qui attaque (rarement)
    const e = hostile(espece || 'Blaireau', o, espece === 'Renard' ? 205 : 122); e.type = espece === 'Renard' ? 'renard' : 'blaireau'; e.etat = 'guette'; e.vie = 2; e.m.jouer('qd repos', { flaire: 1 }, 0); commun(e);
    e.maj = (dt) => {
      if (e.etat === 'parti') return; e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.cd > 0) e.cd -= dt;
      const h = N.h, dx = h.x - e.x, loin = Math.abs(dx);
      if (e.recul) { const k = e.recul * Math.min(1, dt * 8); e.x += k; e.recul -= k; if (Math.abs(e.recul) < 1) e.recul = 0; }
      if (e.etat === 'guette') { if (loin < 820 && h.etat !== 'ko') { e.etat = 'grogne'; e.t = 0; e.dir = Math.sign(dx) || -1; e.m.tourner('profil', e.dir); e.m.jouer('qd hurle', {}, 0.15); son.jouer('grogne', 0.7); } }
      else if (e.etat === 'grogne') { if (e.t > 0.9) { e.etat = 'charge'; e.t = 0; e.dir = Math.sign(dx) || e.dir; e.m.tourner('profil', e.dir); e.m.jouer('qd marche', { cadence: 17, amplitude: 1, cri: 1 }, 0.08); } }
      else if (e.etat === 'charge') {
        e.x += e.dir * 560 * dt;
        if (N.recouvre(N.boiteH(), e.boite()) && h.inv <= 0) { if (N.blesser(e.x)) { e.etat = 'recul'; e.t = 0; } }
        if (e.t > 1.5 || (Math.sign(h.x - e.x) !== e.dir && loin > 260)) { e.etat = 'souffle'; e.t = 0; e.m.jouer('qd repos', { flaire: 1 }, 0.15); }
      } else if (e.etat === 'souffle') { if (e.t > 0.9) { e.etat = 'grogne'; e.t = 0.3; e.dir = Math.sign(dx) || 1; e.m.tourner('profil', e.dir); e.m.jouer('qd hurle', {}, 0.15); son.jouer('grogne', 0.5); } }
      else if (e.etat === 'recul') { e.x -= e.dir * 200 * dt; if (e.t > 0.7) { e.etat = 'souffle'; e.t = 0; e.m.jouer('qd repos', {}, 0.15); } }
      else if (e.etat === 'touche') { if (e.t > 0.4) { if (e.vie <= 0) { fuir(e, 620); son.jouer('jappe'); } else { e.etat = 'souffle'; e.t = 0; e.m.jouer('qd repos', {}, 0.1); } } }
      else if (e.etat === 'fuit') majFuite(e, dt, 'qd marche');
      if (e.etat !== 'fuit') e.x = cl(e.x, e.zone[0], e.zone[1]);
      e.y = solA(e.x); e.m.maj(dt);
    };
    e.frapper = (d) => { e.vie--; e.flash = 0.1; e.recul = d * 130; e.etat = 'touche'; e.t = 0; e.m.jouer('qd touche', {}, 0.03); son.jouer('jappe'); son.jouer('impact'); };
    e.onde = () => { e.flash = 0.15; fuir(e, 700); son.jouer('jappe'); };
    e.effraie = () => { e.flash = 0.2; fuir(e, 660); son.jouer('jappe'); };
    return e;
  }
  /** loup : il s'approche, mord, recule ; trois coups et il s'enfuit dans la forêt */
  function loup(o) {
    const e = hostile('Loup', o, 300); e.type = 'loup'; e.etat = 'guette'; e.vie = 3; e.m.jouer('qd repos', {}, 0); commun(e);
    e.maj = (dt) => {
      if (e.etat === 'parti') return; e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.cd > 0) e.cd -= dt;
      const h = N.h, dx = h.x - e.x, loin = Math.abs(dx);
      if (e.recul) { const k = e.recul * Math.min(1, dt * 8); e.x += k; e.recul -= k; if (Math.abs(e.recul) < 1) e.recul = 0; }
      if (e.etat === 'guette') {
        e.m.parametres({ tete: 4 * Math.sin(e.t * 0.7) });
        if (!e.vu && loin < 1400) { e.vu = true; e.etat = 'hurle'; e.t = 0; e.m.tourner('profil', Math.sign(dx) || -1); e.m.jouer('qd hurle', {}, 0.2); son.jouer('hurle'); N.bruit('loup hurle', 0.55); }
        else if (loin < 900 && h.etat !== 'ko') { e.etat = 'approche'; e.t = 0; son.jouer('grogneLoup'); }
      } else if (e.etat === 'hurle') { if (e.t > 2.1) { e.etat = 'guette'; e.m.jouer('qd repos', {}, 0.3); } }
      else if (e.etat === 'approche') {
        e.dir = Math.sign(dx) || e.dir; e.m.tourner('profil', e.dir); if (e.m.clip.nom !== 'qd marche') e.m.jouer('qd marche', {}, 0.15);
        e.m.parametres({ cadence: 9, amplitude: 0.8, cri: Math.sin(e.t * 3) > 0.6 ? 1 : 0 });
        if (loin > 140) e.x += e.dir * 300 * dt;
        if (loin < 230 && e.cd <= 0 && Math.abs(h.y - e.y) < 140) { e.etat = 'attaque'; e.t = 0; e.m.jouer('qd attaque', {}, 0.05); son.jouer('grogneLoup'); }
        if (loin > 1500) { e.etat = 'guette'; e.m.jouer('qd repos', {}, 0.3); }
      } else if (e.etat === 'attaque') { if (e.t > 0.22 && e.t < 0.36 && N.recouvre(N.boiteH(), e.boite())) N.blesser(e.x); if (e.t > 0.6) { e.etat = 'recul'; e.t = 0; e.cd = 1.6; e.m.jouer('qd marche', {}, 0.1); } }
      else if (e.etat === 'recul') { e.m.parametres({ cadence: 8, amplitude: 0.6, cri: 0 }); e.x -= e.dir * 160 * dt; if (e.t > 0.8) { e.etat = 'approche'; e.t = 0; } }
      else if (e.etat === 'touche') { if (e.t > 0.4) { if (e.vie <= 0) { fuir(e, 640); son.jouer('jappe'); } else { e.etat = 'recul'; e.t = 0; e.m.jouer('qd marche', {}, 0.1); } } }
      else if (e.etat === 'fuit') majFuite(e, dt, 'qd marche');
      if (e.etat !== 'fuit') e.x = cl(e.x, e.zone[0], e.zone[1]);
      e.y = solA(e.x); e.m.maj(dt);
    };
    e.frapper = (d) => { e.vie--; e.flash = 0.1; e.recul = d * 120; e.etat = 'touche'; e.t = 0; e.m.jouer('qd touche', {}, 0.03); son.jouer('jappe'); son.jouer('impact'); };
    e.onde = () => { e.flash = 0.15; fuir(e, 680); son.jouer('jappe'); };
    e.effraie = () => { e.flash = 0.2; fuir(e, 660); son.jouer('jappe'); };
    return e;
  }
  /** chauve-souris (plus sombre que celles de Chad City) : accrochée au plafond ; elle se réveille et pique sur Roromanus */
  function chauveSouris(o) {
    const m = N.MOD['Chauve-souris'].creer({ vue: 'face' }); m.jouer('cs dort', {}, 0);
    const e = { type: 'chauve-souris', m, ech: 64 / m.m.hauteur, x: o.x, y: N.SOL - 760, y0: N.SOL - 760, x0: o.x, etat: 'dort', t: Math.random(), alpha: 1, flash: 0, hostile: true, auSol: false, ombre: false, vie: 1 };
    e.actif = () => !['parti', 'fuit'].includes(e.etat);
    e.boite = () => ({ x0: e.x - 45, x1: e.x + 45, y0: e.y - 70, y1: e.y });
    e.maj = (dt) => {
      if (e.etat === 'parti') return; e.t += dt; if (e.flash > 0) e.flash -= dt;
      const h = N.h;
      if (e.etat === 'dort') { if (Math.abs(h.x - e.x) < 760) { N.bruit('chauve-souris ' + (1 + Math.floor(Math.random() * 2)), 0.5); e.etat = 'reveil'; e.t = 0; e.m.jouer('cs vol', {}, 0.1); son.jouer('couic'); } }
      else if (e.etat === 'reveil' || e.etat === 'vole') {
        e.etat = 'vole'; const cx = h.x + Math.sin(e.t * 1.3) * 260, cy = h.y - 520 + Math.sin(e.t * 2.6) * 70;
        e.x += (cx - e.x) * Math.min(1, dt * 1.6); e.y += (cy - e.y) * Math.min(1, dt * 1.6);
        if (e.t > 2.2) { e.etat = 'pique'; e.t = 0; e.cx = h.x; e.cy = h.y - 170; e.sx = e.x; e.sy = e.y; son.jouer('couic'); }
      } else if (e.etat === 'pique') {
        const u = sm(e.t / 0.55); e.x = e.sx + (e.cx - e.sx) * u; e.y = e.sy + (e.cy - e.sy) * u + Math.sin(u * Math.PI) * 60;
        if (N.recouvre(N.boiteH(), e.boite())) { N.blesser(e.x); e.etat = 'remonte'; e.t = 0; }
        if (e.t > 0.6) { e.etat = 'remonte'; e.t = 0; }
      } else if (e.etat === 'remonte') { e.y -= 420 * dt; e.x += (e.x < N.h.x ? -1 : 1) * 160 * dt; if (e.t > 0.8) { e.etat = 'vole'; e.t = 0; } }
      else if (e.etat === 'fuit') { e.x += e.dir * 520 * dt; e.y -= 380 * dt; e.alpha = Math.max(0, 1 - e.t / 1.2); if (e.alpha <= 0) e.etat = 'parti'; }
      e.m.maj(dt);
    };
    const partir = () => { e.etat = 'fuit'; e.t = 0; e.dir = Math.sign(e.x - N.h.x) || 1; e.hostile = false; son.jouer('couic'); };
    e.frapper = () => { e.flash = 0.12; son.jouer('impact'); partir(); };
    e.onde = () => { e.flash = 0.15; partir(); };
    e.effraie = () => { e.flash = 0.2; partir(); };
    e.reset = () => { if (e.etat !== 'parti' && e.etat !== 'fuit') { e.etat = 'dort'; e.x = e.x0; e.y = e.y0; e.m.jouer('cs dort', {}, 0); } };
    e.dessiner = () => {
      if (e.etat === 'parti' || !N.vis(e.x - 300, e.x + 300)) return;
      if (e.etat === 'dort') { ctx.save(); const sx = cam.sx(e.x), sy = cam.sy(e.y); ctx.translate(sx, sy - 100); ctx.scale(1, -1); ctx.translate(-sx, -(sy - 100)); dessinerM(e, { teinte: 'rgba(16,8,24,0.55)' }); ctx.restore(); }
      else dessinerM(e, { teinte: 'rgba(16,8,24,0.55)' });
    };
    return e;
  }
  // ---- squelettes : tas d'os quand ils tombent (chaque pièce de la marionnette part de son côté)
  const UN = document.createElement('canvas').getContext('2d');
  function enOs(e) {
    const m = e.m, sx = e.x - cam.x, sy = e.y - cam.y; m.dessiner(UN, sx, sy, e.ech, { base: [1, 0, 0, 1, 0, 0] });
    const info = m._info, os = [];
    for (const p of info.ordre) {
      if (p.type === 'main') continue; const M = m._mats[p.id]; if (!M) continue;
      const D = [M[0], M[1], M[2], M[3], M[0] * (p.x - p.pivot[0]) + M[2] * (p.y - p.pivot[1]) + M[4], M[1] * (p.x - p.pivot[0]) + M[3] * (p.y - p.pivot[1]) + M[5]];
      const cxp = D[0] * p.w / 2 + D[2] * p.h / 2 + D[4], cyp = D[1] * p.w / 2 + D[3] * p.h / 2 + D[5];
      os.push({ im: m.m.imgs[p.image], w: p.w, h: p.h, a: D[0], b: D[1], c: D[2], d: D[3], x: cxp + cam.x, y: cyp + cam.y, vx: (Math.random() - 0.5) * 520 + e.dirCoup * 200, vy: -200 - Math.random() * 420, vr: (Math.random() - 0.5) * 12, r: 0, sol: false });
    }
    if (e.pioche) os.push({ im: N.IMG.pioche, w: 60, h: 120, a: 1, b: 0, c: 0, d: 1, x: e.x + e.dir * 60, y: e.y - 160, vx: e.dirCoup * 300, vy: -500, vr: 8, r: 0, sol: false, pioche: true });
    e.os = os; e.etat = 'os'; e.t = 0; e.hostile = false; son.jouer('os'); son.jouer('os'); N.bruit('roches', 0.25, 1.6);
  }
  function majOs(e, dt) {
    for (const o of e.os) {
      if (o.sol) { o.vx *= Math.max(0, 1 - dt * 6); o.vr *= Math.max(0, 1 - dt * 6); }
      o.vy += 2200 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt;
      const s = solA(o.x) - 6; if (o.y > s) { o.y = s; if (o.vy > 200) { o.vy *= -0.35; son.jouer('os', 0.3); } else o.vy = 0; o.sol = true; }
    }
    if (e.t > 4) e.alpha = Math.max(0, 1 - (e.t - 4) / 2); if (e.alpha <= 0) e.etat = 'parti';
  }
  function dessinerOs(e) {
    for (const o of e.os) {
      if (!N.vis(o.x - 200, o.x + 200)) continue;
      ctx.save(); ctx.globalAlpha = e.alpha; ctx.translate(cam.sx(o.x), cam.sy(o.y)); ctx.rotate(o.r);
      if (o.pioche) ctx.drawImage(o.im, -o.w / 2, -o.h / 2, o.w, o.h);
      else { ctx.transform(o.a, o.b, o.c, o.d, 0, 0); ctx.drawImage(o.im, -o.w / 2, -o.h / 2, o.w, o.h); }
      ctx.restore();
    }
  }
  /** squelette mineur : il se relève dans un cliquetis, avance raide et frappe du poing ; trois coups (ou la lumière du Soleil) et il s'effondre */
  function squelette(o, pioche) {
    const m = N.MOD['Squelette mineur'].creer({ vue: 'profil', regard: -1 }); m.tourner('profil', -1);
    const e = { type: pioche ? 'squelette pioche' : 'squelette', m, ech: 340 / m.m.hauteur, x: o.x, y: N.SOL, x0: o.x, dir: -1, t: 0, alpha: 1, flash: 0, recul: 0, cd: 0, hostile: true, zone: o.zone || [o.x - 900, o.x + 900],
      vie: pioche ? 3 : 3, etat: 'couche', depart: 'couche', pioche: !!pioche, dirCoup: 1, etourdi: 0 };
    m.jouer('sq repos', { pioche: e.pioche }, 0);
    e.actif = () => !['parti', 'os', 'couche'].includes(e.etat);
    e.boite = () => ({ x0: e.x - 70, x1: e.x + 70, y0: e.y - 330, y1: e.y });
    e.maj = (dt) => {
      if (e.etat === 'parti') return; e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.cd > 0) e.cd -= dt; if (e.etourdi > 0) e.etourdi -= dt;
      if (e.etat === 'os') { majOs(e, dt); return; }
      const h = N.h, dx = h.x - e.x, loin = Math.abs(dx);
      if (e.recul) { const k = e.recul * Math.min(1, dt * 8); e.x += k; e.recul -= k; if (Math.abs(e.recul) < 1) e.recul = 0; }
      if (e.etat === 'couche') { if (loin < 900) { e.etat = 'releve'; e.t = 0; son.jouer('os'); N.bruit('roches', 0.2, 1.4); } }
      else if (e.etat === 'releve') { if (e.t > 1.1) { e.etat = 'marche'; e.t = 0; e.m.jouer('sq marche', { pioche: e.pioche, cadence: 6 }, 0.2); } }
      else if (e.etat === 'marche') {
        if (e.etourdi > 0) { e.m.parametres({ amplitude: 0 }); }
        else {
          e.dir = Math.sign(dx) || e.dir; e.m.tourner('profil', e.dir); e.m.parametres({ amplitude: 1, cadence: 6 });
          if (loin > (e.pioche ? 230 : 160)) e.x += e.dir * 150 * dt;
          if (e.t % 1.1 < dt) son.jouer('os', 0.25);
          if (loin < (e.pioche ? 280 : 200) && e.cd <= 0 && Math.abs(h.y - e.y) < 160) { e.etat = e.pioche ? 'pioche' : 'attaque'; e.t = 0; e.m.jouer(e.pioche ? 'sq pioche' : 'sq attaque', {}, 0.05); if (e.pioche) son.jouer('grince', 0.5); }
        }
      } else if (e.etat === 'attaque') {
        if (e.t > 0.26 && e.t < 0.38 && !e.coup && N.recouvre(N.boiteH(), { x0: Math.min(e.x, e.x + e.dir * 210), x1: Math.max(e.x, e.x + e.dir * 210), y0: e.y - 300, y1: e.y - 60 })) { e.coup = true; N.blesser(e.x); }
        if (e.t > 0.6) { e.coup = false; e.etat = 'marche'; e.t = 0; e.cd = 1.1; e.m.jouer('sq marche', { pioche: false }, 0.1); }
      } else if (e.etat === 'pioche') {
        // la pioche s'abat entre 0,72 et 0,82 s, puis reste plantée jusqu'à 1,3 s
        if (e.t > 0.72 && !e.coup) {
          e.coup = true; const xi = e.x + e.dir * 230; son.jouer('impact'); N.bruit(N.choisir(['pioche 1', 'pioche 2', 'pioche 3']), 0.8); cam.secouer(0.3);
          part.emettre('poussiere', xi, solA(xi) - 6, 14, { vitesse: 260, vie: 0.7, taille: 8, couleur: '#7d7563', gravite: 500 }); part.emettre('etincelle', xi, solA(xi) - 10, 10, { vitesse: 420, vie: 0.3, couleur: '#ffd890', gravite: 900 });
          if (Math.abs(N.h.x - xi) < 170 && N.h.y > solA(xi) - 120) N.blesser(xi);
        }
        if (e.t > 0.82 && e.t < 1.3) e.coincee = true; else e.coincee = false;
        if (e.t > 1.5) { e.coup = false; e.coincee = false; e.etat = 'marche'; e.t = 0; e.cd = 1.4; e.m.jouer('sq marche', { pioche: true }, 0.15); }
      } else if (e.etat === 'touche') { if (e.t > 0.35) { if (e.vie <= 0) enOs(e); else { e.etat = 'marche'; e.t = 0; e.cd = 0.6; e.m.jouer('sq marche', { pioche: e.pioche }, 0.1); } } }
      e.x = cl(e.x, e.zone[0], e.zone[1]); e.y = solA(e.x); e.m.maj(dt);
    };
    const blesse = (k, d) => { e.vie -= k; e.flash = 0.12; e.dirCoup = d || -e.dir; e.recul = (d || -e.dir) * 110; e.etat = 'touche'; e.t = 0; e.coup = false; e.coincee = false; e.m.jouer('sq touche', {}, 0.03); son.jouer('os'); son.jouer('impact'); };
    e.frapper = (d) => {
      if (e.etat === 'releve') return; N.bruit('os ' + [0, 4, 8][Math.floor(Math.random() * 3)], 0.7);
      if (e.pioche && !e.coincee && e.etourdi <= 0) {   // il pare avec le manche de sa pioche : il faut frapper quand elle est plantée dans le sol
        e.flash = 0.06; N.bruit('parade', 0.7); part.emettre('etincelle', e.x - e.dir * 10, e.y - 230, 10, { vitesse: 380, vie: 0.25, couleur: '#fff0c0', gravite: 0 }); N.h.vx = -d * 380; e.parades = (e.parades || 0) + 1;
        if (e.parades === 2 && !N.etat.astucePioche) { N.etat.astucePioche = true; N.msg.dire('Il pare ! Frappe quand sa pioche est plantée dans le sol', 4); }
        return;
      }
      blesse(1, d);
    };
    e.onde = (o) => { if (e.etat === 'releve' || e.etat === 'couche') return; blesse(2, Math.sign(e.x - o.x) || 1); };
    e.effraie = () => { e.etourdi = 2.2; e.flash = 0.2; part.emettre('etincelle', e.x, e.y - 300, 12, { vitesse: 200, vie: 0.8, couleur: '#fff2b0', gravite: -40 }); if (e.etat !== 'releve') blesse(1, -e.dir); };
    e.reset = () => { if (!['parti', 'os'].includes(e.etat)) { e.x = e.x0; e.etat = 'couche'; e.vie = 3; e.t = 0; e.m.jouer('sq repos', { pioche: e.pioche }, 0); } };
    e.dessiner = () => {
      if (e.etat === 'parti' || !N.vis(e.x - 500, e.x + 500)) return;
      if (e.etat === 'os') { dessinerOs(e); return; }
      // couché contre la paroi (affaissé), puis il se redresse
      const u = e.etat === 'couche' ? 0 : e.etat === 'releve' ? sm(e.t / 1.1) : 1;
      if (u < 1) {
        const sx = cam.sx(e.x), sy = cam.sy(e.y);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(e.dir * (1 - u) * 1.35); ctx.translate(-sx, -sy + (1 - u) * 40);
        N.ombre(sx, sy, 300, 0.6); e.m.dessiner(ctx, sx, sy, e.ech, { base: ctx.getTransform ? (() => { const t = ctx.getTransform(); return [t.a, t.b, t.c, t.d, t.e, t.f]; })() : N.base() });
        ctx.restore(); dessinerPioche(e, true); return;
      }
      const r = dessinerM(e, { direct: true }); void r;
      dessinerPioche(e);
      if (e.etourdi > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = N.temps * 4 + i * 2.1, x = cam.sx(e.x) + Math.cos(a) * 60, y = cam.sy(e.y - 360) + Math.sin(a) * 16; ctx.fillStyle = 'rgba(255,240,170,0.9)'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); } ctx.restore(); }
      // ses yeux luisent dans le noir
      const t = N.pt(e.m, 'tete'); if (t && N.Z.sombre) N.LUM.ajouter(t[0] * cam.z, (t[1] - 20) * cam.z, 160 * cam.z, 0.25, 'rgba(120,200,255,0.25)');
    };
    return e;
  }
  function dessinerPioche(e, couche) {   // la pioche dans ses mains, dans l'axe de l'avant-bras
    if (!e.pioche || !N.IMG.pioche) return;
    const im = N.IMG.pioche, L = 250, w = L * im.width / im.height;
    if (couche) { N.poser('pioche', e.x + e.dir * 120, e.y + 4, L, { rot: e.dir * 1.3 }); return; }
    const p1 = N.pt(e.m, 'avant bras'), p2 = N.pt(e.m, 'main'); if (!p1 || !p2) return;
    const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
    ctx.save(); ctx.translate(p2[0], p2[1]); ctx.rotate(ang - Math.PI / 2 + (e.dir > 0 ? 1 : -1) * Math.PI); ctx.drawImage(im, -w / 2, -L * 0.88, w, L); ctx.restore();
  }

  N.choisir = (a) => a[Math.floor(Math.random() * a.length)];
  return {
    creer(o) {
      switch (o.t === 'ennemi' ? o.type : o.t) {
        case 'bete': return o.espece === 'herisson' ? herisson(o) : animal(o.espece, o);
        case 'pose': return herisson(o);
        case 'vol': return papillons(o);
        case 'nuee': return nuee(o);
        case 'blaireau': return blaireau(o);
        case 'renard': return blaireau(o, 'Renard');
        case 'loup': return loup(o);
        case 'chauve-souris': return chauveSouris(o);
        case 'squelette': return squelette(o, false);
        case 'squelette pioche': return squelette(o, true);
      }
      return null;
    },
    dessinerM, boiteDe, fuir, majFuite,
  };
};
