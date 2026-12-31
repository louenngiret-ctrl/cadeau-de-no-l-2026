/* =====================================================================
   Interface « parchemin » des niveaux · Cadeau de Noël Whippin World
   Thème décidé par Louenn le 10 décembre : tout en parchemin, police
   « Parchemin » (Andiamo a bruciargli la casa, complétée des accents).
   Kit : assets/Interface parchemin/ (cadre de pensée, rouleau, onglets,
   fonds, touches, vies lune / étoile, bulles de dialogue).

   - pensées façon Undertale : cadre orné en bas de l'écran, visage de
     l'héroïne de face qui parle à gauche, texte qui s'écrit lettre par
     lettre ; le jeu attend (personne ne bouge, personne n'attaque)
     jusqu'à E, Espace, Entrée ou un clic ;
   - vies (lunes pour Cacasouille, étoiles pour Roromanus) ;
   - rouleau « Niveau N » qui se déroule à l'entrée d'un niveau de jeu ;
   - menu pause (Échap) : Reprendre, Réglages, Touches, Recommencer ;
   - icône E au-dessus de ce qu'on peut ouvrir ou examiner ;
   - petits messages sur un onglet de parchemin, bulles de dialogue.
   Réutilisable par tous les niveaux 2D : rien ici n'est propre au 2.2.
   ===================================================================== */
(function () {
  'use strict';
  const { W, H, cl, lerp } = J2D;
  const POLICE = 'Parchemin';
  const ENCRE = '#3a2615', ENCRE_DOUCE = '#6b4a2c', BEIGE = '#ead8b6';
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  const rebond = (u) => { u = cl(u, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const f = (taille) => `${taille}px ${POLICE}, Georgia, serif`;

  const UI = { IMG: {}, pret: false };
  const FICHIERS = ['cadre pensee', 'rouleau', 'onglet', 'fond feuilles', 'fond parchemin', 'touche E', 'touche A', 'touche vierge 1', 'touche vierge 2',
    'vie lune', 'vie lune vide', 'vie etoile', 'vie etoile vide', 'lune grande', 'bulle carton', 'bulle papier', 'bulle froissee',
    'bulle beige', 'bulle grise', 'bulle blanche', 'bulle moutarde', 'bulle terre'];   // 20 déc. : la grise (filigranée) est remplacée par « terre » pour le passeur   // 3.3 : Nomène (beige), le passeur (grise), deux de réserve

  // ------------------------------------------------------------ chargement (images décodées d'avance, police prête)
  UI.charger = async function (racine, version) {
    const base = racine + 'assets/Interface parchemin/';
    const v = version ? '?v=' + version : '';
    const src = window.POLICE_PARCHEMIN ? `url(${window.POLICE_PARCHEMIN})` : `url("${encodeURI(base + 'police parchemin.ttf')}${v}")`;
    const face = new FontFace(POLICE, src);
    const [police] = await Promise.all([face.load(), (async () => {
      const liste = {}; for (const n of FICHIERS) liste[n] = n + '.webp' + v;
      UI.IMG = await J2D.images(liste, base);
    })()]);
    document.fonts.add(police);
    UI.pret = true;
    return UI;
  };

  // ------------------------------------------------------------ outils de dessin
  function img(n, x, y, w, h) { const im = UI.IMG[n]; if (h === undefined) h = im.height * w / im.width; return [x, y, w, h, im]; }
  function texteOmbre(ctx, t, x, y, couleur, ombre) {
    if (ombre) { ctx.fillStyle = ombre; ctx.fillText(t, x + 2, y + 3); }
    ctx.fillStyle = couleur; ctx.fillText(t, x, y);
  }
  UI.texte = function (ctx, t, x, y, o) {   // texte dans la police, o = {taille, couleur, align, ombre}
    o = o || {}; ctx.font = f(o.taille || 40); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
    texteOmbre(ctx, t, x, y, o.couleur || ENCRE, o.ombre);
  };
  UI.couper = function (ctx, texte, largeur) {
    const out = []; for (const para of texte.split('\n')) {
      const mots = para.split(' '); let l = '';
      for (const m of mots) { const e = l ? l + ' ' + m : m; if (ctx.measureText(e).width > largeur && l) { out.push(l); l = m; } else l = e; }
      out.push(l);
    } return out;
  };

  /** Touche dessinée sur un carreau ancien. lettre : 'E', 'A' (carreaux de Louenn) ou n'importe quel texte */
  UI.touche = function (ctx, lettre, x, y, taille, o) {
    o = o || {};
    if (lettre === 'E' || lettre === 'A') { ctx.drawImage(UI.IMG['touche ' + lettre], x - taille / 2, y - taille / 2, taille, taille); return; }
    const large = lettre.length > 2;
    if (large) {   // touche longue (Maj, Espace, Échap) : un petit onglet de parchemin
      ctx.font = f(taille * 0.42); const w = Math.max(taille * 1.5, ctx.measureText(lettre).width + taille * 0.7);
      ctx.drawImage(UI.IMG.onglet, x - w / 2, y - taille * 0.36, w, taille * 0.72);
      ctx.textAlign = 'center'; ctx.fillStyle = ENCRE; ctx.fillText(lettre, x, y + taille * 0.14);
      return w;
    }
    const v = o.vierge || ((lettre.charCodeAt(0) % 2) ? 1 : 2);
    ctx.drawImage(UI.IMG['touche vierge ' + v], x - taille / 2, y - taille / 2, taille, taille);
    ctx.font = f(taille * 0.62); ctx.textAlign = 'center';
    ctx.lineWidth = Math.max(2, taille * 0.05); ctx.strokeStyle = 'rgba(30,18,8,0.85)'; ctx.strokeText(lettre, x, y + taille * 0.2);
    ctx.fillStyle = '#fbf6ea'; ctx.fillText(lettre, x, y + taille * 0.2);
    return taille;
  };

  /** une rangée de touches alignée à gauche sur xg (les touches longues débordaient du parchemin et se chevauchaient) ; renvoie la largeur */
  UI.touches = function (ctx, liste, xg, y, taille) {
    let x = xg; ctx.save();
    for (const k of liste) { ctx.font = f(taille * 0.42); const w = k.length > 2 ? Math.max(taille * 1.5, ctx.measureText(k).width + taille * 0.7) : taille; UI.touche(ctx, k, x + w / 2, y, taille); x += w + 10; }
    ctx.restore(); return x - xg;
  };

  // ------------------------------------------------------------ vies (lunes ou étoiles) en haut à gauche
  UI.vies = function (ctx, vie, max, type, t, coup) {
    const n = type === 'etoile' ? 'vie etoile' : 'vie lune', T = 66;
    for (let i = 0; i < max; i++) {
      const x = 56 + i * 64, y = 58, plein = i < vie;
      let k = 1, a = 1;
      if (coup && i === vie && coup.t < 0.6) { const u = coup.t / 0.6; k = 1 + 0.5 * Math.sin(u * Math.PI); a = 1; }   // la lune qu'on vient de perdre gonfle puis s'éteint
      const flotte = plein ? Math.sin(t * 2 + i * 0.9) * 2.5 : 0;
      ctx.globalAlpha = a;
      ctx.drawImage(UI.IMG[plein ? n : n + ' vide'], x - T * k / 2, y - T * k / 2 + flotte, T * k, T * k);
      if (coup && i === vie && coup.t < 0.6) { ctx.globalAlpha = 1 - coup.t / 0.6; ctx.drawImage(UI.IMG[n], x - T * k / 2, y - T * k / 2, T * k, T * k); }
      ctx.globalAlpha = 1;
    }
  };

  // ------------------------------------------------------------ icône E qui flotte au-dessus d'une chose à ouvrir ou examiner
  UI.iconeAgir = function (ctx, x, y, t, apparition) {
    const k = Math.max(0.01, rebond(apparition === undefined ? 1 : apparition)), s = 78 * k;
    ctx.save(); ctx.globalAlpha = cl(apparition === undefined ? 1 : apparition * 3, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 52, 30 * k, 7 * k, 0, 0, 7); ctx.fill();
    ctx.drawImage(UI.IMG['touche E'], x - s / 2, y - s / 2 + Math.sin(t * 4) * 6, s, s);
    ctx.restore();
  };

  // ------------------------------------------------------------ petits messages sur un onglet de parchemin (en haut, au centre)
  UI.messages = function () {
    const M = { liste: [], haut: 60 };   // haut : ligne du premier message (un niveau la descend quand une barre de combat occupe le haut de l'écran)
    M.dire = (texte, duree) => { M.liste = M.liste.filter(m => m.texte !== texte); M.liste.push({ texte, t: 0, duree: duree || 2.4 }); };
    M.maj = (dt) => { for (const m of M.liste) m.t += dt; M.liste = M.liste.filter(m => m.t < m.duree); };
    M.dessiner = (ctx) => {
      M.liste.forEach((m, i) => {
        const a = Math.min(1, m.t * 5, (m.duree - m.t) * 3), dy = (1 - sortie(m.t * 4)) * -40;
        ctx.save(); ctx.globalAlpha = cl(a, 0, 1);
        ctx.font = f(40); const w = Math.max(420, ctx.measureText(m.texte).width + 170), hh = w * 0.2;
        const y = M.haut + i * (Math.min(hh, 110) + 10) + dy;
        ctx.drawImage(UI.IMG.onglet, W / 2 - w / 2, y, w, Math.min(hh, 110));
        ctx.textAlign = 'center'; ctx.fillStyle = ENCRE; ctx.fillText(m.texte, W / 2, y + Math.min(hh, 110) * 0.62);
        ctx.restore();
      });
    };
    return M;
  };

  // ------------------------------------------------------------ pensées façon Undertale
  /*  const P = UI.pensees({ modele: MOD.Cacasouille, son });
      P.dire('Un cercueil ?', { expression: 'surprise', apres: () => … });
      P.active   → vrai tant qu'une pensée est affichée (le niveau gèle alors l'action)
      P.maj(dt, entrees) ; P.dessiner(ctx)                                        */
  /** Équipement, en bas à gauche : un onglet par objet, avec sa touche. objets = [{ icone, touche, recharge (0 à 1), tenu, l (largeur de l'icône) }] ; a = opacité */
  UI.equipement = function (ctx, objets, a) {
    let x = 30; const y = H - 112, hh = 82; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const o of objets) {
      const I = o.icone, lt = o.touche.length > 2 ? 122 : 54, hi = Math.min(56, (o.l || 100) * I.height / I.width), li = hi * I.width / I.height, w = 26 + li + 20 + lt + 24, r = cl(o.recharge || 0, 0, 1), dy = o.tenu ? -6 : 0;
      ctx.globalAlpha = (a === undefined ? 1 : a) * (r > 0 ? 0.75 : 1); ctx.drawImage(UI.IMG.onglet, x, y + dy, w, hh);
      if (o.tenu) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.16; ctx.fillStyle = '#ffb050'; ctx.fillRect(x + 8, y + dy + 8, w - 16, hh - 16); ctx.restore(); }
      ctx.drawImage(I, x + 26, y + dy + (hh - hi) / 2, li, hi); UI.touche(ctx, o.touche, x + 26 + li + 20 + lt / 2, y + dy + hh / 2, 54);
      if (r > 0) { ctx.fillStyle = 'rgba(58,38,21,0.35)'; ctx.fillRect(x + 10, y + dy + 8, (w - 20) * r, hh - 16); }
      x += w + 12;
    }
    ctx.restore();
  };
  /** Écriteau de parchemin qui se déplie au-dessus d'un objet quand on s'en approche. x, y = milieu du bas ; a = 0 (replié) à 1 */
  UI.ecriteau = function (ctx, texte, x, y, a, taille) {
    if (a <= 0) return; const t = taille || 42; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = f(t); const w = ctx.measureText(texte).width + t * 2.6, hh = t * 2.1, u = sortie(a); x = cl(x, w / 2 + 20, W - w / 2 - 20);
    ctx.globalAlpha = Math.min(1, a * 2); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.drawImage(UI.IMG.onglet, x - w * u / 2, y - hh, w * u, hh); ctx.shadowBlur = 0;
    ctx.globalAlpha = cl((a - 0.45) / 0.45, 0, 1); UI.texte(ctx, texte, x, y - hh * 0.33, { taille: t }); ctx.restore();
  };
  UI.pensees = function (o) {
    const P = { file: [], actuelle: null, active: false, deja: new Set() };
    const portrait = o.modele ? o.modele.creer({ vue: 'face' }) : null;
    if (portrait) portrait.jouer('repos', {}, 0);
    const vue = portrait ? portrait.m.vues.face : null;
    const CAD = { w: 1720, h: 347 };   // cadre au ras du bas de l'écran
    CAD.x = (W - CAD.w) / 2; CAD.y = H - CAD.h;
    const ZT = { x: CAD.x + 440, y: CAD.y + 190, w: 1050, ligne: 64, taille: 50 };
    let mesure = null;
    P.dire = (texte, opt) => {
      opt = opt || {}; if (opt.une && P.deja.has(opt.une)) return; if (opt.une) P.deja.add(opt.une);
      P.file.push({ texte, expression: opt.expression || 'neutre', apres: opt.apres, vitesse: opt.vitesse || 38 });
      if (!P.actuelle) suivante();
    };
    function suivante() {
      const e = P.file.shift(); P.actuelle = e || null; P.active = !!e;
      if (!e) return;
      e.t = 0; e.n = 0; e.fin = false; e.sortie = 0; e.lignes = null; e.blip = 0;
      if (o.son && o.sonPensee !== false) o.son.jouer('pensee');
      if (portrait) { portrait.expression(e.expression); portrait.dire(e.texte.replace(/[…?!.]/g, ' '), e.texte.length / e.vitesse); }
    }
    P.maj = (dt, E) => {
      const e = P.actuelle; if (portrait) portrait.maj(dt);
      if (!e) return;
      e.t += dt;
      if (e.sortie > 0) { e.sortie += dt; if (e.sortie > 0.22) { const ap = e.apres; suivante(); if (ap) ap(); } return; }
      const total = e.texte.length, avant = Math.floor(e.n);
      if (e.t > 0.28) e.n = Math.min(total, e.n + dt * e.vitesse * (/[.…,?!]/.test(e.texte[Math.floor(e.n)] || '') ? 0.35 : 1));
      if (Math.floor(e.n) > avant && o.son) { const c = e.texte[Math.floor(e.n) - 1]; if (c && c !== ' ' && (e.blip++ % 2 === 0)) o.son.jouer('blip', o.voix); }
      if (e.n >= total) e.fin = true;
      if (E && E.appuye('passer') && e.t > 0.15) { P.toutPasser(); return; }   // M : toute la série de pensées d'un coup
      const continuer = E && (E.appuye('agir') || E.appuye('saut') || E.appuye('frapper'));
      if (continuer && e.t > 0.3) {
        if (!e.fin) { e.n = total; e.fin = true; if (portrait) portrait.labiale = null; }
        else { e.sortie = 0.0001; if (o.son) o.son.jouer('page'); }
      }
    };
    P.passer = () => { const e = P.actuelle; if (!e) return; if (!e.fin) { e.n = e.texte.length; e.fin = true; } else e.sortie = 0.0001; };
    P.toutPasser = () => {
      const suites = [P.actuelle, ...P.file].filter(Boolean).map(e => e.apres).filter(Boolean);
      P.file.length = 0; P.actuelle = null; P.active = false; if (portrait) portrait.labiale = null; if (o.son) o.son.jouer('page');
      suites.forEach(f => f());
    };
    P.dessiner = (ctx) => {
      const e = P.actuelle; if (!e) return;
      const entree = sortie(e.t / 0.28), sor = e.sortie > 0 ? doux(e.sortie / 0.22) : 0;
      const dy = (1 - entree) * 90 + sor * 120, a = cl(entree * (1 - sor), 0, 1);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
      // voile en bas de l'écran pour détacher le cadre
      const g = ctx.createLinearGradient(0, H - 470, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, H - 470, W, 470);
      ctx.drawImage(UI.IMG['cadre pensee'], CAD.x, CAD.y, CAD.w, CAD.h + 6);
      // le visage, de face, qui parle
      if (portrait) {
        const s = 0.27, haut = vue.V.sol - vue.hauteur, cx = CAD.x + 245, yTete = CAD.y + 74;
        ctx.save(); ctx.beginPath(); ctx.rect(CAD.x + 70, CAD.y + 60, 360, CAD.h - 60); ctx.clip();
        // médaillon : halo d'encre très doux derrière le visage
        const gm = ctx.createRadialGradient(cx, CAD.y + 210, 20, cx, CAD.y + 210, 190); gm.addColorStop(0, 'rgba(120,80,40,0.18)'); gm.addColorStop(1, 'rgba(120,80,40,0)'); ctx.fillStyle = gm; ctx.fillRect(cx - 200, CAD.y + 20, 400, 400);
        const respire = Math.sin(e.t * 2.2) * 2;
        portrait.dessiner(ctx, cx, yTete + (vue.V.sol - haut) * s + respire, s, { base: [1, 0, 0, 1, 0, dy] });
        ctx.setTransform(1, 0, 0, 1, 0, dy); ctx.restore();
        // trait de séparation à l'encre
        ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(CAD.x + 400, CAD.y + 130); ctx.lineTo(CAD.x + 400, H - 30); ctx.stroke();
      }
      // le texte qui s'écrit
      ctx.font = f(ZT.taille); ctx.textAlign = 'left';
      if (!e.lignes) e.lignes = UI.couper(ctx, e.texte, ZT.w);
      let reste = Math.floor(e.n);
      e.lignes.forEach((l, i) => { const vis = l.slice(0, Math.max(0, reste)); reste -= l.length + 1; if (vis) { ctx.fillStyle = ENCRE; ctx.fillText(vis, ZT.x, ZT.y + i * ZT.ligne); } });
      // invite à continuer
      if (e.fin) { ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(e.t * 6)); ctx.drawImage(UI.IMG['touche E'], CAD.x + CAD.w - 190, H - 118 + Math.sin(e.t * 5) * 4, 62, 62); }
      if (P.file.length) UI.passer(ctx, CAD.x + CAD.w - 470, H - 62, a * 0.85);
      ctx.restore();
    };
    return P;
  };

  /** Petit rappel « M : tout passer » (séries de pensées, dialogues) */
  UI.passer = function (ctx, x, y, a, couleur) {
    ctx.save(); ctx.globalAlpha = a; UI.touche(ctx, 'M', x, y, 46); ctx.font = f(30); ctx.textAlign = 'left'; ctx.fillStyle = couleur || ENCRE_DOUCE; ctx.fillText('Tout passer', x + 34, y + 10); ctx.restore();
  };

  /** Compteur de papier (cailloux du golem, engrenages, compte à rebours) : un onglet, une image, un texte.
      o = { x, y (coin haut gauche), w, k (grossissement), icone (image), texte, couleur, lueur } */
  UI.compteur = function (ctx, o) {
    const k = o.k || 1, w = (o.w || 300) * k, hh = w * 74 / 300, I = o.icone, hi = hh * 0.74, wi = I ? hi * (I.width / I.height) : 0;
    ctx.save(); ctx.drawImage(UI.IMG.onglet, o.x, o.y, w, hh);
    if (o.lueur) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.lueur; ctx.fillStyle = o.lueurCouleur || '#ffb050'; ctx.fillRect(o.x + w * 0.03, o.y + hh * 0.1, w * 0.94, hh * 0.8); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (I) { ctx.translate(o.x + w * 0.16, o.y + hh * 0.5); if (o.rot) ctx.rotate(o.rot); ctx.drawImage(I, -wi / 2, -hi / 2, wi, hi); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    UI.texte(ctx, o.texte, o.x + w * (I ? 0.62 : 0.5), o.y + hh * 0.7, { taille: hh * 0.6, couleur: o.couleur });
    ctx.restore();
  };

  // ------------------------------------------------------------ rouleau « Niveau N » à l'entrée d'un niveau
  UI.rouleau = function (titre, sousTitre, o) {
    o = o || {};
    const R = { t: 0, fini: false, titre, sousTitre, duree: o.duree || 3.6 };
    const im = () => UI.IMG.rouleau;
    R.maj = (dt, E) => {
      if (R.fini) return; R.t += dt;
      if (R.t === dt && o.son) o.son.jouer('page');
      if (E && R.t > 0.8 && R.t < R.duree - 0.6 && (E.appuye('agir') || E.appuye('saut') || E.appuye('passer'))) R.t = R.duree - 0.6;
      if (Math.abs(R.t - (R.duree - 0.6)) < dt && o.son) o.son.jouer('page');
      if (R.t >= R.duree) R.fini = true;
    };
    R.dessiner = (ctx) => {
      if (R.fini) return; const I = im();
      const w = 1500, h = I.height * w / I.width, x0 = (W - w) / 2, y0 = (H - h) / 2 - 30;
      const rl = 0.062 * w;   // largeur d'un rouleau (bout de bois enroulé)
      const ouvre = sortie((R.t - 0.15) / 0.85), ferme = doux((R.t - (R.duree - 0.6)) / 0.55);
      const k = R.t < R.duree - 0.6 ? ouvre : 1 - ferme;
      const demi = (w / 2 - rl) * k;   // demi-largeur de papier visible
      const a = Math.min(1, R.t / 0.2, (R.duree - R.t) / 0.15);
      ctx.save(); ctx.globalAlpha = cl(a, 0, 1);
      ctx.fillStyle = `rgba(0,0,0,${0.35 * cl(a, 0, 1)})`; ctx.fillRect(0, 0, W, H);
      // papier : on montre le milieu de l'image, sur la largeur déroulée
      const sw = I.width * demi / w;
      if (demi > 1) ctx.drawImage(I, I.width / 2 - sw, 0, sw * 2, I.height, W / 2 - demi, y0, demi * 2, h);
      // ombre portée des rouleaux sur le papier
      for (const s of [-1, 1]) {
        const xr = W / 2 + s * demi, g = ctx.createLinearGradient(xr, 0, xr - s * 60, 0);
        g.addColorStop(0, 'rgba(60,35,10,0.35)'); g.addColorStop(1, 'rgba(60,35,10,0)'); ctx.fillStyle = g;
        ctx.fillRect(Math.min(xr, xr - s * 60), y0 + h * 0.08, 60, h * 0.84);
      }
      // les deux rouleaux (bouts de l'image), qui s'écartent du centre
      const rs = I.width * rl / w;
      ctx.drawImage(I, 0, 0, rs, I.height, W / 2 - demi - rl, y0, rl, h);
      ctx.drawImage(I, I.width - rs, 0, rs, I.height, W / 2 + demi, y0, rl, h);
      // texte, qui apparaît quand le rouleau est assez ouvert
      const ta = cl((k - 0.55) / 0.35, 0, 1);
      if (ta > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - demi, y0, demi * 2, h); ctx.clip(); ctx.globalAlpha = cl(a, 0, 1) * ta;
        UI.texte(ctx, R.titre, W / 2, y0 + h * 0.56, { taille: 150, couleur: ENCRE });
        if (R.sousTitre) UI.texte(ctx, R.sousTitre, W / 2, y0 + h * 0.76, { taille: 56, couleur: ENCRE_DOUCE });
        ctx.restore();
      }
      ctx.restore();
    };
    return R;
  };

  // ------------------------------------------------------------ menu pause : Reprendre, Réglages, Touches, Recommencer
  /*  const M = UI.menuPause({ son, touches: [...], recommencer: () => …, reglages });
      M.ouvert ; M.ouvrir() ; M.maj(dt, entrees) ; M.dessiner(ctx)                 */
  UI.menuPause = function (o) {
    const M = { ouvert: false, page: 'pause', choix: 0, t: 0, survol: -1 };
    const REG = o.reglages;
    const PAGES = {
      pause: () => [
        { t: 'Reprendre', f: () => fermer() },
        ...(o.plus ? o.plus() : []),   // 3.5 : « Recommencer l'épreuve », « Quitter l'épreuve » pendant une épreuve
        { t: 'Réglages', f: () => aller('reglages') },
        { t: 'Touches', f: () => aller('touches') },
        { t: 'Recommencer le niveau', f: () => { if (o.recommencer) o.recommencer(); } },
      ],
      reglages: () => [
        { t: 'Volume : ' + Math.round(REG.volume * 10) + ' sur 10', g: (d) => { REG.volume = cl(Math.round((REG.volume + d * 0.1) * 10) / 10, 0, 1); o.appliquer && o.appliquer(); }, f: () => { REG.volume = REG.volume >= 1 ? 0 : cl(REG.volume + 0.1, 0, 1); o.appliquer && o.appliquer(); } },
        { t: 'Aide des touches : ' + (REG.aide ? 'oui' : 'non'), f: () => { REG.aide = !REG.aide; o.appliquer && o.appliquer(); }, g: () => { REG.aide = !REG.aide; o.appliquer && o.appliquer(); } },
        { t: 'Plein écran', f: () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* refusé */ } } },
        { t: 'Retour', f: () => aller('pause') },
      ],
      touches: () => [{ t: 'Retour', f: () => aller('pause') }],
    };
    function aller(p) { M.page = p; M.choix = 0; M.t2 = 0; if (o.son) o.son.jouer('page'); }
    function fermer() { M.ouvert = false; if (o.son) o.son.jouer('page'); if (o.ferme) o.ferme(); }
    M.ouvrir = () => { M.ouvert = true; M.page = 'pause'; M.choix = 0; M.t = 0; M.t2 = 0; if (o.son) o.son.jouer('page'); };
    M.fermer = fermer;
    let zones = [];
    M.maj = (dt, E) => {
      if (!M.ouvert) return; M.t += dt; M.t2 = (M.t2 || 0) + dt;
      const items = PAGES[M.page]();
      if (E.appuye('pause')) { if (M.page === 'pause') fermer(); else aller('pause'); return; }
      if (E.appuye('haut') || E.appuye('bas')) { M.choix = (M.choix + (E.appuye('haut') ? -1 : 1) + items.length) % items.length; if (o.son) o.son.jouer('clic'); }
      const it = items[M.choix];
      if ((E.appuye('gauche') || E.appuye('droite')) && it && it.g) { it.g(E.appuye('gauche') ? -1 : 1); if (o.son) o.son.jouer('clic'); }
      // souris : survol et clic
      const S = E.souris; M.survol = -1;
      if (S && S.vue) zones.forEach((z, i) => { if (S.x > z.x0 && S.x < z.x1 && S.y > z.y0 && S.y < z.y1) M.survol = i; });
      if (M.survol >= 0 && M.survol !== M.choix && M.bougee !== S.x + ',' + S.y) { M.choix = M.survol; }
      M.bougee = S ? S.x + ',' + S.y : '';
      const clic = E.appuye('clic') && M.survol >= 0;
      if ((E.appuye('valider') || clic) && it) { if (o.son) o.son.jouer('clic'); it.f(); }
    };
    M.dessiner = (ctx) => {
      if (!M.ouvert) return;
      const a = sortie(M.t / 0.25), a2 = sortie((M.t2 || 0) / 0.25);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(6,4,10,${0.62 * a})`; ctx.fillRect(0, 0, W, H);
      // la pile de feuilles, qui glisse depuis le bas
      const F = UI.IMG['fond feuilles'], fw = 1060, fh = F.height * fw / F.width, fx = (W - fw) / 2, fy = (H - fh) / 2 + 60 + (1 - a) * 260;
      ctx.globalAlpha = a; ctx.drawImage(F, fx, fy, fw, fh);
      // grande lune posée dans le coin des feuilles
      if (o.astre === 'soleil') {   // 20 déc. : Roromanus : un soleil doré, ses rayons qui tournent lentement et une douce lueur
        ctx.save(); ctx.translate(fx + fw - 70, fy + 40); const tt = (M.t || 0);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 170); gl.addColorStop(0, 'rgba(255,214,120,0.55)'); gl.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = gl; ctx.fillRect(-170, -170, 340, 340); ctx.restore();
        ctx.rotate(tt * 0.15);
        for (let i = 0; i < 16; i++) { ctx.save(); ctx.rotate(i * Math.PI / 8); const L = i % 2 ? 92 : 118; ctx.beginPath(); ctx.moveTo(-11, -52); ctx.quadraticCurveTo(-4, -L * 0.75, 0, -L); ctx.quadraticCurveTo(4, -L * 0.75, 11, -52); ctx.closePath();
          const gr = ctx.createLinearGradient(0, -52, 0, -L); gr.addColorStop(0, '#e9a53a'); gr.addColorStop(1, '#fbe3a0'); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = 'rgba(120,70,20,0.55)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
        const gd = ctx.createRadialGradient(-14, -16, 6, 0, 0, 60); gd.addColorStop(0, '#fff3c4'); gd.addColorStop(0.55, '#f2bf55'); gd.addColorStop(1, '#c97d26'); ctx.fillStyle = gd; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 6.28); ctx.fill();
        ctx.strokeStyle = 'rgba(120,70,20,0.6)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(255,245,210,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 44, -2.6, -1.2); ctx.stroke();
        ctx.restore();
      } else { ctx.save(); ctx.translate(fx + fw - 70, fy + 40); ctx.rotate(0.25 + Math.sin(M.t * 1.3) * 0.04); ctx.drawImage(UI.IMG['lune grande'], -80, -85, 160, 170); ctx.restore(); }
      // titre, en beige, au-dessus des feuilles
      const titre = { pause: 'Pause', reglages: 'Réglages', touches: 'Touches' }[M.page];
      UI.texte(ctx, titre, W / 2, fy - 20, { taille: 150, couleur: BEIGE, ombre: 'rgba(0,0,0,0.55)' });
      const items = PAGES[M.page](); zones = [];
      ctx.globalAlpha = a * a2;
      if (M.page === 'touches') {
        const L = (typeof o.touches === 'function' ? o.touches() : o.touches) || []; const x0 = fx + 150, y0 = fy + 120, pasT = Math.min(74, (fh - 342) / Math.max(1, L.length - 1)), tT = Math.min(62, pasT * 0.86);
        L.forEach((l, i) => {
          const y = y0 + i * pasT; let x = x0;
          UI.touches(ctx, l.touches, x, y, tT);
          ctx.font = f(38); ctx.textAlign = 'left'; ctx.fillStyle = ENCRE; ctx.fillText(l.action, x0 + 330, y + 13);
        });
      }
      const baseY = M.page === 'touches' ? fy + fh - 120 : fy + (items.length > 5 ? 132 : 150), pas = Math.min(108, (fh - 262) / Math.max(1, items.length - 1));   // plus de cinq lignes : on resserre pour rester sur les feuilles
      items.forEach((it, i) => {
        const y = baseY + i * pas, choisi = i === M.choix, w = choisi ? 700 : 660, hh = Math.min(104, pas * 0.98);
        const x = W / 2 - w / 2 + (choisi ? Math.sin(M.t * 5) * 3 : 0);
        ctx.save(); if (!choisi) ctx.globalAlpha *= 0.82;
        ctx.drawImage(UI.IMG.onglet, x, y - hh / 2, w, hh);
        ctx.font = f(choisi ? 48 : 44); ctx.textAlign = 'center'; ctx.fillStyle = ENCRE; ctx.fillText(it.t, W / 2, y + 15);
        if (choisi) { if (o.astre === 'soleil') { ctx.save(); ctx.translate(x - 34, y); ctx.rotate(M.t * 0.4); ctx.fillStyle = '#e39a34'; for (let k = 0; k < 10; k++) { ctx.rotate(Math.PI / 5); ctx.beginPath(); ctx.moveTo(-5, -15); ctx.lineTo(0, -27); ctx.lineTo(5, -15); ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.28); ctx.fillStyle = '#f7cf6b'; ctx.fill(); ctx.strokeStyle = 'rgba(120,70,20,.7)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } else ctx.drawImage(UI.IMG['vie lune'], x - 64, y - 28, 56, 56); }
        ctx.restore();
        zones.push({ x0: x, x1: x + w, y0: y - hh / 2, y1: y + hh / 2 });
      });
      if (M.page === 'reglages') { ctx.font = f(30); ctx.textAlign = 'center'; ctx.fillStyle = ENCRE_DOUCE; ctx.fillText('Flèches gauche et droite pour changer une valeur', W / 2, fy + fh - 60); }
      ctx.restore();
    };
    return M;
  };

  // ------------------------------------------------------------ carte de parchemin (écran de fin, carte du cadeau…)
  UI.carte = function (ctx, lignes, a, o) {
    o = o || {};
    const P = UI.IMG['fond parchemin'], w = o.largeur || 1000, h = P.height * w / P.width, x = (W - w) / 2, y = (H - h) / 2 + (1 - sortie(a)) * 120;
    ctx.save(); ctx.globalAlpha = cl(a, 0, 1); ctx.drawImage(P, x, y, w, h);
    let yy = y + h * 0.3; if (o.centre) { const n = lignes.reduce((q, l) => q + (l.taille || 44) * (l.pas || 1.45), 0); yy = y + h * 0.5 - n / 2 + (lignes[0].taille || 44) * 0.95; }   // 31 déc. : page de fin centrée sur le parchemin
    for (const l of lignes) { UI.texte(ctx, l.t, W / 2, yy, { taille: l.taille || 44, couleur: l.couleur || ENCRE }); yy += (l.taille || 44) * (l.pas || 1.45); }
    ctx.restore();
  };

  // ------------------------------------------------------------ bulle de dialogue au-dessus d'une tête (niveaux suivants)
  // style : 'carton' (queue à droite), 'papier' ou 'froissee' (queue à gauche) ; x, y = pointe de la queue
  // o.n : nombre de lettres visibles (texte qui s'écrit ; la bulle a tout de suite sa taille finale) ; o.haut : la bulle ne monte pas plus haut
  // o.invite : touche E qui clignote dans le coin (on peut continuer) ; renvoie le cadre de la bulle
  // La bulle se met en page pour tenir au-dessus de la pointe : si elle est trop haute, le texte rapetisse un peu
  // et la bulle s'élargit (elle ne descend jamais sur le visage de celui qui parle).
  // o.centre (carton) : x du centre voulu de la bulle (par exemple le milieu du personnage) ; la queue reste sur la pointe.
  // o.repli = { x, y, cote } : si la bulle ne tient pas au-dessus de la pointe à sa taille normale, elle se met à côté de ce point
  // 3.3 : bulles dont la queue part du bas (pointe = place de la pointe dans l'image, corps = bas du corps, aspect = hauteur / largeur
  // la plus petite, zone = part du corps occupée par le texte) ; la bulle se pose au-dessus de la pointe, la queue sur (x, y)
  const BAS = { terre: { pointe: [0.811, 0.997], corps: 0.76, aspect: 0.55, zone: 0.62 }, beige: { pointe: [0.462, 0.995], corps: 0.843, aspect: 0.66, zone: 0.62 }, grise: { pointe: [0.79, 0.974], corps: 0.886, aspect: 0.4, zone: 0.6 },
    blanche: { pointe: [0.488, 0.994], corps: 0.834, aspect: 0.6, zone: 0.62 }, moutarde: { pointe: [0.591, 0.976], corps: 0.699, aspect: 0.5, zone: 0.6 },
    violetta: { pointe: [0.118, 0.99], corps: 0.87, aspect: 0.5, zone: 0.66 },
    // 3.5 : une bulle par habitant de la bibliothèque (images de Louenn, données à UI.IMG par le niveau) ; cx = milieu du texte, lar = part de la largeur pour le texte (à gauche de l'icône)
    encrier: { pointe: [0.985, 0.985], corps: 0.75, aspect: 0.40, zone: 0.66, cx: 0.42, lar: 0.66 }, loupe: { pointe: [0.496, 0.99], corps: 0.72, aspect: 0.40, zone: 0.68, cx: 0.44, lar: 0.72 }, escabeau: { pointe: [0.508, 0.99], corps: 0.68, aspect: 0.44, zone: 0.68, cx: 0.45, lar: 0.70 },
    plume: { pointe: [0.774, 0.99], corps: 0.69, aspect: 0.43, zone: 0.66, cx: 0.48, lar: 0.70 }, globe: { pointe: [0.815, 0.99], corps: 0.72, aspect: 0.46, zone: 0.70, cx: 0.45, lar: 0.74 }, comte: { pointe: [0.861, 0.988], corps: 0.677, aspect: 0.40, zone: 0.68, cx: 0.495, lar: 0.60, invite: 0.735 }, arwenou: { pointe: [0.815, 0.99], corps: 0.72, aspect: 0.46, zone: 0.70, cx: 0.44, lar: 0.74 } };   // 2.5 : la bulle de Violetta (image du kit « Le miroir de la Lune », donnée à UI.IMG par le niveau)
  UI.bulle = function (ctx, texte, x, y, style, a, o) {
    o = o || {};
    if (BAS[style] && UI.IMG['bulle ' + style]) return bulleBas(ctx, texte, x, y, style, a, o);
    const carton = style === 'carton', I = UI.IMG['bulle ' + (style || 'papier')];
    const T0 = o.taille || 36, L0 = o.largeur || 420, haut = o.haut === undefined ? -1e9 : o.haut;
    // carton : le corps (au-dessus de la queue) s'étire, la queue garde sa forme
    const CORPS = 0.81, Q = { x0: 0.62, x1: 0.79, y0: 0.78, pointe: [0.656, 0.973] };
    const mise = (k) => {
      const taille = Math.round(T0 * k[0]); ctx.save(); ctx.font = f(taille);
      const lignes = UI.couper(ctx, texte, L0 * k[1]), tw = Math.max(...lignes.map(l => ctx.measureText(l).width)); ctx.restore();
      const li = taille * 1.22, bloc = lignes.length * li;
      let w, hc, hq, kq;
      if (carton) { w = Math.max(320, tw / 0.74 + 40); hc = Math.max(0.42 * w, bloc / 0.62 + 26); kq = cl(w / I.width, 0.75, 1.25); hq = (1 - Q.y0) * I.height * kq; }
      else { w = Math.max(320, tw / 0.74 + 30); hc = Math.max(0.52 * w, bloc / 0.58 + 30); hq = 0; }
      return { taille, lignes, li, w, hc, hq, kq, total: carton ? hc + hq * 0.86 : hc };
    };
    let m = null, tient = false;
    for (const k of [[1, 1], [0.93, 1.04], [0.86, 1.08], [0.8, 1.1], [0.74, 1.12]]) {
      m = mise(k);
      if (o.cote || y - m.total >= haut) { tient = true; break; }
    }
    if (!tient && carton && o.repli) { m = mise([1, 1]); o = Object.assign({}, o, { cote: o.repli.cote }); x = o.repli.x; y = o.repli.y; }   // pas la place au-dessus : à côté du visage
    const { taille, lignes, li, w, hc, kq } = m;
    ctx.save(); ctx.font = f(taille); ctx.globalAlpha = cl(a === undefined ? 1 : a, 0, 1);
    let bx, by, cy;
    if (carton && o.cote) {
      // à côté de la tête (o.cote = -1 : la bulle à gauche de la pointe, 1 : à droite) ; la queue, couchée, pointe vers le visage
      const qw = (Q.x1 - Q.x0) * I.width * kq, qh = (1 - Q.y0) * I.height * kq;
      const px = (Q.pointe[0] - Q.x0) * I.width * kq, py = (Q.pointe[1] - Q.y0) * I.height * kq, bord = (CORPS - Q.y0) * I.height * kq;
      const L = py - bord;   // longueur de la queue hors du corps
      bx = o.cote < 0 ? x - L - w + 2 : x + L - 2; by = cl(y - 30 * kq - hc / 2, haut, H - hc - 12);
      bx = cl(bx, 12, W - w - 12);
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.cote < 0 ? -Math.PI / 2 : Math.PI / 2);
      if (o.cote > 0) ctx.scale(-1, 1);   // la queue penche vers le bas des deux côtés
      ctx.drawImage(I, Q.x0 * I.width, Q.y0 * I.height, (Q.x1 - Q.x0) * I.width, (1 - Q.y0) * I.height, -px, -py, qw, qh);
      ctx.restore();
      ctx.drawImage(I, 0, 0, I.width, CORPS * I.height, bx, by, w, hc);
      cy = by + hc * 0.5 - (lignes.length - 1) * li / 2;
      m.queue = [x, y]; m.hq = 0;
    } else if (carton) {
      // queue : sa pointe sur (x, y) ; le corps au-dessus, centré sur o.centre si on le donne
      const qw = (Q.x1 - Q.x0) * I.width * kq, qh = (1 - Q.y0) * I.height * kq;
      const px = (Q.pointe[0] - Q.x0) * I.width * kq, py = (Q.pointe[1] - Q.y0) * I.height * kq;
      const qy = Math.max(y - py, haut + hc - (CORPS - Q.y0) * I.height * kq);
      by = qy + (CORPS - Q.y0) * I.height * kq - hc;
      const c = o.centre === undefined ? x - w * 0.16 : o.centre;
      bx = cl(c - w / 2, x - w * 0.82, x - w * 0.18); bx = cl(bx, 12, W - w - 12);
      const miroir = x < bx + w / 2;   // queue à gauche du centre : on retourne la bulle pour que la queue penche du bon côté
      const dp = miroir ? qw - px : px;
      const qx = cl(x - dp, bx + w * 0.1, bx + w * 0.9 - qw);
      ctx.save();
      if (miroir) { ctx.translate(bx * 2 + w, 0); ctx.scale(-1, 1); }
      const qxl = miroir ? bx * 2 + w - qx - qw : qx;
      ctx.drawImage(I, Q.x0 * I.width, Q.y0 * I.height, (Q.x1 - Q.x0) * I.width, (1 - Q.y0) * I.height, qxl, qy, qw, qh);
      ctx.drawImage(I, 0, 0, I.width, CORPS * I.height, bx, by, w, hc);
      ctx.restore();
      cy = by + hc * 0.5 - (lignes.length - 1) * li / 2;
      m.queue = [qx + dp, qy + py];
    } else {
      const q = style === 'froissee' ? 0.11 : 0.02;   // place de la pointe dans l'image ; o.miroir : la bulle part vers la gauche
      bx = o.miroir ? x - w * (1 - q) : x - w * q; by = y - hc * 0.97;
      if (by < haut) by = haut;
      bx = cl(bx, 12, W - w - 12);
      if (o.miroir) { ctx.save(); ctx.translate(bx * 2 + w, 0); ctx.scale(-1, 1); ctx.drawImage(I, bx, by, w, hc); ctx.restore(); }
      else ctx.drawImage(I, bx, by, w, hc);
      cy = by + hc * 0.44 - (lignes.length - 1) * li / 2;
    }
    const cx = bx + w * 0.5; ctx.fillStyle = ENCRE; ctx.textAlign = 'left';
    let reste = o.n === undefined ? 1e9 : Math.floor(o.n);
    lignes.forEach((l, i) => { const vis = l.slice(0, Math.max(0, reste)); reste -= l.length + 1; if (vis) { const lw = ctx.measureText(l).width; ctx.fillText(vis, cx - lw / 2, cy + taille * 0.34 + i * li); } });
    if (o.invite) {   // touche E qui clignote, sur le coin bas de la bulle, à l'opposé de la queue
      const ex = carton ? (m.queue[0] > cx ? bx + w * 0.12 : bx + w * 0.88) : bx + w * (o.miroir ? 0.14 : 0.86), ey = carton ? by + hc - 16 : by + hc * 0.78;
      // (bulle à côté : la touche E au coin bas, à l'opposé de la queue, comme au-dessus)
      ctx.globalAlpha *= 0.6 + 0.4 * Math.sin(o.invite * 6); ctx.drawImage(UI.IMG['touche E'], ex - 24, ey - 24 + Math.sin(o.invite * 5) * 3, 48, 48);
    }
    ctx.restore();
    return { x: bx, y: by, w, h: hc + (carton ? m.hq : 0), taille, lignes: lignes.length, queue: m.queue };
  };

  function bulleBas(ctx, texte, x, y, style, a, o) {
    const S = BAS[style], I = UI.IMG['bulle ' + style], T0 = o.taille || 34, L0 = o.largeur || 420, haut = o.haut === undefined ? -1e9 : o.haut;
    let m = null;
    for (const k of [[1, 1], [0.93, 1.05], [0.86, 1.1], [0.8, 1.14]]) {
      const taille = Math.round(T0 * k[0]); ctx.save(); ctx.font = f(taille);
      const lignes = UI.couper(ctx, texte, L0 * k[1]), tw = Math.max(...lignes.map(l => ctx.measureText(l).width)); ctx.restore();
      const li = taille * 1.22, bloc = lignes.length * li, w = Math.max(300, tw / (S.lar || 0.72) + 40), hc = Math.max(S.aspect * w, (bloc + 34) / (S.zone * S.corps));
      m = { taille, lignes, li, w, hc }; if (y - hc >= haut) break;
    }
    const { taille, lignes, li, w, hc } = m;
    // la queue sur la pointe ; si la bulle sort de l'écran, elle glisse et on la retourne (la queue reste sur la pointe)
    let miroir = !!o.miroir, bx = x - w * (miroir ? 1 - S.pointe[0] : S.pointe[0]);
    if (bx < 12 && !miroir && x - w * (1 - S.pointe[0]) >= 12 && S.pointe[0] > 0.6) { miroir = true; bx = x - w * (1 - S.pointe[0]); }
    if (bx + w > W - 12 && !miroir && S.pointe[0] < 0.4) { miroir = true; bx = x - w * (1 - S.pointe[0]); }
    bx = cl(bx, 12, W - w - 12); const by = Math.max(haut, y - hc * S.pointe[1]);
    ctx.save(); ctx.globalAlpha = cl(a === undefined ? 1 : a, 0, 1);
    if (miroir) { ctx.save(); ctx.translate(bx * 2 + w, 0); ctx.scale(-1, 1); ctx.drawImage(I, bx, by, w, hc); ctx.restore(); }
    else ctx.drawImage(I, bx, by, w, hc);
    ctx.font = f(taille); ctx.fillStyle = ENCRE; ctx.textAlign = 'left';
    const cx = bx + w * (S.cx ? (miroir ? 1 - S.cx : S.cx) : 0.5), cy = by + hc * S.corps * 0.5 - (lignes.length - 1) * li / 2;
    let reste = o.n === undefined ? 1e9 : Math.floor(o.n);
    lignes.forEach((l, i) => { const vis = l.slice(0, Math.max(0, reste)); reste -= l.length + 1; if (vis) { const lw = ctx.measureText(l).width; ctx.fillText(vis, cx - lw / 2, cy + taille * 0.34 + i * li); } });
    if (o.invite) { const e0 = S.invite || 0.86, ex = bx + w * (miroir ? 1 - e0 : e0), ey = by + hc * S.corps * 0.86; ctx.globalAlpha *= 0.6 + 0.4 * Math.sin(o.invite * 6); ctx.drawImage(UI.IMG['touche E'], ex - 24, ey - 24 + Math.sin(o.invite * 5) * 3, 48, 48); }
    ctx.restore();
    return { x: bx, y: by, w, h: hc, taille, lignes: lignes.length, queue: [x, y] };
  }

  // ------------------------------------------------------------ choix de réponse (cliquables) : onglets de parchemin en bas de l'écran
  /*  const Q = UI.choix(['« Oui »', '« Non »'], { son });  Q.maj(dt, E) → renvoie l'indice choisi (ou -1) ; Q.dessiner(ctx)  */
  UI.choix = function (options, o) {
    o = o || {};
    const Q = { options, sel: 0, t: 0, zones: [], souris: '' };
    Q.maj = (dt, E) => {
      Q.t += dt; if (Q.t < 0.35) return -1;
      const n = options.length;
      if (E.appuye('haut') || E.appuye('gauche')) { Q.sel = (Q.sel + n - 1) % n; if (o.son) o.son.jouer('clic'); }
      if (E.appuye('bas') || E.appuye('droite')) { Q.sel = (Q.sel + 1) % n; if (o.son) o.son.jouer('clic'); }
      const S = E.souris; let survol = -1;
      if (S && S.vue) Q.zones.forEach((z, i) => { if (S.x > z.x0 && S.x < z.x1 && S.y > z.y0 && S.y < z.y1) survol = i; });
      const pos = S ? S.x + ',' + S.y : '';
      if (survol >= 0 && pos !== Q.souris) { if (survol !== Q.sel && o.son) o.son.jouer('clic'); Q.sel = survol; }
      Q.souris = pos;
      if (E.appuye('valider') || (E.appuye('clic') && survol >= 0)) { if (o.son) o.son.jouer('page'); return Q.sel; }
      return -1;
    };
    Q.dessiner = (ctx) => {
      const a = sortie(Q.t / 0.3), n = options.length, hh = 96, pas = 108, y0 = H - 40 - n * pas;
      ctx.save();
      const g = ctx.createLinearGradient(0, y0 - 140, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.55 * a})`); ctx.fillStyle = g; ctx.fillRect(0, y0 - 140, W, H - y0 + 140);
      Q.zones = [];
      options.forEach((t, i) => {
        const choisi = i === Q.sel; ctx.font = f(choisi ? 46 : 42);
        const w = Math.max(760, ctx.measureText(t).width + 220) + (choisi ? 30 : 0), y = y0 + i * pas + (1 - a) * 80, x = W / 2 - w / 2 + (choisi ? Math.sin(Q.t * 5) * 3 : 0);
        const lu = o.lus && o.lus[i];   // réponse déjà choisie : plus pâle
        ctx.globalAlpha = a * (choisi ? 1 : 0.85) * (lu ? 0.72 : 1);
        ctx.drawImage(UI.IMG.onglet, x, y, w, hh);
        ctx.textAlign = 'center'; ctx.fillStyle = ENCRE; ctx.fillText(t, W / 2, y + hh * 0.62);
        if (choisi) ctx.drawImage(UI.IMG[o.icone || 'vie etoile'], x - 70, y + hh / 2 - 30, 60, 60);
        Q.zones.push({ x0: x, x1: x + w, y0: y, y1: y + hh });
      });
      ctx.restore();
    };
    return Q;
  };

  // ------------------------------------------------------------ bandeau (quête acceptée, objet obtenu…) : parchemin qui descend du haut
  /*  const B = UI.bandeau(); B.montrer('Quête acceptée', 'Trouver des cailloux', { touches: ['A', 'Clic'] }); B.maj(dt); B.dessiner(ctx)  */
  UI.bandeau = function (o) {
    o = o || {};
    const B = { liste: [] };
    B.montrer = (titre, sous, opt) => { B.liste.push(Object.assign({ titre, sous, t: 0, duree: 4.2 }, opt || {})); if (o.son) o.son.jouer('page'); };
    B.maj = (dt) => { const b = B.liste[0]; if (!b) return; b.t += dt; if (b.t > b.duree) B.liste.shift(); };
    B.dessiner = (ctx) => {
      const b = B.liste[0]; if (!b) return;
      const ent = sortie(b.t / 0.45), sor = doux((b.t - b.duree + 0.5) / 0.5), w = 1180, hh = 230, x = W / 2 - w / 2, y = 150 - (1 - ent) * 260 - sor * 260;
      ctx.save(); ctx.globalAlpha = cl(Math.min(ent * 1.5, 1 - sor), 0, 1);
      ctx.drawImage(UI.IMG.onglet, x, y, w, hh);
      UI.texte(ctx, b.titre, W / 2, y + 108, { taille: 70 });
      if (b.sous) UI.texte(ctx, b.sous, W / 2, y + 170, { taille: 40, couleur: ENCRE_DOUCE });
      ctx.restore();
    };
    return B;
  };

  window.UI = UI;
})();
