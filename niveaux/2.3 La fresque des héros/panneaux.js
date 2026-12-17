/* =====================================================================
   NIVEAU 2.3 · les trois interfaces plein écran
   - cadran : placer les six engrenages sur les axes (glisser à la souris)
   - manivelle : attraper la poignée et tourner, le monde reste visible à droite
   - stele : la légende gravée dans la pierre, à faire défiler
   Chaque panneau : maj(dt) renvoie null, 'ferme' ou 'fini' ; dessiner(ctx).
   ===================================================================== */
'use strict';
window.PANNEAUX_23 = function ({ C, IMG, son, E }) {
  const { W, H, cl, lerp } = J2D, T = C.panneaux, BEIGE = '#ead8b6';
  const sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3), doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const S = E.souris, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const main = (v) => { document.getElementById('jeu').style.cursor = v; };
  // bouton « Refermer » commun
  const bouton = { x: 60, y: H - 104, w: 300, h: 66 };
  const surBouton = () => S.vue && S.x > bouton.x && S.x < bouton.x + bouton.w && S.y > bouton.y && S.y < bouton.y + bouton.h;
  function dessinerBouton(ctx, a) {
    ctx.save(); ctx.globalAlpha = a * (surBouton() ? 1 : 0.86); ctx.drawImage(UI.IMG.onglet, bouton.x, bouton.y, bouton.w, bouton.h);
    ctx.drawImage(UI.IMG['touche E'], bouton.x + 16, bouton.y + 9, 48, 48); UI.texte(ctx, T.fermer, bouton.x + 182, bouton.y + 46, { taille: 38 }); ctx.restore();
  }
  const ferme = (P) => P.t > 0.3 && (E.appuye('examiner') || E.appuye('pause') || (E.appuye('clic') && surBouton()));
  const ombre = (ctx, x, y, r, a) => { const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };

  // ------------------------------------------------------------ le cadran aux six axes
  /** etat.sac = numéros des engrenages trouvés ; etat.pose[axe] = numéro posé ou null (gardé d'une visite à l'autre) */
  function cadran(etat) {
    const I = IMG.cadran, w = 900, k = w / I.width, hh = I.height * k, X0 = 1250 - w / 2, Y0 = 578 - hh / 2, q = 0.56 * k;
    const axes = []; for (const y of [631, 1112]) for (const x of [589, 998, 1411]) axes.push({ x: X0 + x * q, y: Y0 + y * q });
    const RG = 270 * q, RP = 180 * q, coeur = 41 * k;
    const voisins = axes.map((_, i) => [i % 3 > 0 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i < 3 ? i + 3 : i - 3].filter(v => v >= 0));
    // rangement : les grands à gauche, les petits à droite
    const place = { g: 0, p: 0 };
    const roues = C.engrenages.map((e, i) => {
      const g = !!e.grand, n = g ? place.g++ : place.p++, hx = g ? 222 : 486, hy = 330 + n * 250;
      const axe = etat.pose.indexOf(i);
      return { i, img: IMG[e.img], g, r: g ? RG : RP, hx, hy, axe, a: etat.sac.includes(i), x: axe >= 0 ? axes[axe].x : hx, y: axe >= 0 ? axes[axe].y : hy, rot: i * 1.3, v: 0 };
    });
    const P = { type: 'cadran', t: 0, tenu: null, message: null, mT: 0, tourne: -1, secousse: 0, etincelles: [], vapeurs: [], axes, roues };
    const dire = (t) => { P.message = t; P.mT = 0; };
    const gratte = (x, y, n, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 380; P.etincelles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vie: 0.25 + Math.random() * 0.25, c }); } };
    function relacher(R) {
      let mieux = -1, d0 = 120; axes.forEach((a, i) => { const d = Math.hypot(a.x - R.x, a.y - R.y); if (d < d0) { d0 = d; mieux = i; } });
      const avant = R.avant; R.axe = -1;
      if (mieux < 0) { son.jouer('ramasse'); return; }
      const gene = R.g && voisins[mieux].map(v => roues.find(o => o !== R && o.axe === v)).find(o => o && o.g);
      if (gene) {   // deux grandes roues se touchent : ça coince, la roue revient à sa place
        son.jouer('clonk'); P.secousse = 0.3; dire(T.coince); gratte((axes[mieux].x + gene.x) / 2, (axes[mieux].y + gene.y) / 2, 16, '255,190,110');
        if (avant >= 0) { R.axe = avant; etat.pose[avant] = R.i; } return;
      }
      const la = roues.find(o => o !== R && o.axe === mieux); if (la) { la.axe = -1; }
      R.axe = mieux; etat.pose[mieux] = R.i; son.jouer('enclenche'); gratte(axes[mieux].x, axes[mieux].y, 7, '255,225,170');
      if (etat.pose.every(p => p !== null)) { P.tourne = 0; main('default'); dire(T.tourne); }
    }
    P.maj = (dt) => {
      P.t += dt; P.mT += dt; P.secousse = Math.max(0, P.secousse - dt);
      for (const e of P.etincelles) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 700 * dt; } P.etincelles = P.etincelles.filter(e => e.t < e.vie);
      for (const v of P.vapeurs) { v.t += dt; v.y -= v.v * dt; v.x += v.d * dt; } P.vapeurs = P.vapeurs.filter(v => v.t < 1.3);
      if (P.tourne >= 0) {   // tout s'emboîte : les six roues partent ensemble, chacune dans son sens
        const av = P.tourne; P.tourne += dt;
        if (av < 0.45 && P.tourne >= 0.45) { son.jouer('rouages'); son.jouer('vapeur'); }
        if (av < 1.5 && P.tourne >= 1.5) son.jouer('rouages');
        const v = 2.1 * doux((P.tourne - 0.4) / 0.9);
        for (const R of roues) R.rot += ((R.axe % 3 + (R.axe / 3 | 0)) % 2 ? -1 : 1) * v * (RP / R.r) * dt;
        if (P.tourne > 0.45 && Math.random() < dt * 26) P.vapeurs.push({ x: X0 + (Math.random() < 0.5 ? 40 : w - 40) + (Math.random() - 0.5) * 60, y: Y0 + 40, t: 0, v: 90 + Math.random() * 120, d: (Math.random() - 0.5) * 60, r: 40 + Math.random() * 50 });
        for (const R of roues) { R.x = lerp(R.x, axes[R.axe].x, cl(dt * 20, 0, 1)); R.y = lerp(R.y, axes[R.axe].y, cl(dt * 20, 0, 1)); }
        return P.tourne > 2.7 ? 'fini' : null;
      }
      const libre = P.t > 0.25; let survol = null;
      if (libre && !P.tenu) for (const R of roues) if (R.a && Math.hypot(S.x - R.x, S.y - R.y) < R.r && (!survol || R.r <= survol.r)) survol = R;
      if (libre && E.appuye('clic') && survol) {
        P.tenu = survol; survol.dx = survol.x - S.x; survol.dy = survol.y - S.y; survol.avant = survol.axe;
        if (survol.axe >= 0) { etat.pose[survol.axe] = null; survol.axe = -1; } son.jouer('caillou');
      }
      if (P.tenu) {
        const R = P.tenu; R.dx *= 1 - cl(dt * 10, 0, 1); R.dy *= 1 - cl(dt * 10, 0, 1); R.x = S.x + R.dx; R.y = S.y + R.dy; R.rot += dt * 0.6;
        if (!E.tenu('clic')) { P.tenu = null; relacher(R); }
      }
      for (const R of roues) if (R !== P.tenu) { const c = R.axe >= 0 ? axes[R.axe] : { x: R.hx, y: R.hy }, f = cl(dt * 14, 0, 1); R.x = lerp(R.x, c.x, f); R.y = lerp(R.y, c.y, f); }
      P.survol = survol; main(P.tenu ? 'grabbing' : survol ? 'grab' : surBouton() ? 'pointer' : 'default');
      if (!P.tenu && ferme(P)) { main('default'); son.jouer('page'); return 'ferme'; }
      return null;
    };
    P.dessiner = (ctx) => {
      const a = sortie(P.t / 0.35), sx = P.secousse > 0 ? Math.sin(P.secousse * 90) * 8 * P.secousse / 0.3 : 0;
      ctx.save(); ctx.fillStyle = `rgba(6,4,8,${0.8 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 120);
      ctx.drawImage(UI.IMG['fond parchemin'], 30, 130, 650, 840);
      // ombres des engrenages encore à trouver
      for (const R of roues) if (!R.a) { ctx.save(); ctx.globalAlpha = a * 0.16; ctx.translate(R.hx, R.hy); ctx.drawImage(R.sombre || (R.sombre = silhouette(R.img)), -R.r, -R.r, 2 * R.r, 2 * R.r); ctx.restore(); }
      ctx.translate(sx, 0); ombre(ctx, 1250, 600, 640, 0.6); ctx.drawImage(I, X0, Y0, w, hh);
      // traces d'usure laissées par les anciens engrenages : trois grandes, trois petites
      ctx.save(); ctx.lineCap = 'round';
      axes.forEach((A, i) => { const g = (i % 3 + (i / 3 | 0)) % 2 === 0, r = (g ? RG : RP) * 0.95; for (let j = 0; j < 9; j++) { const d = j * 0.698 + i * 0.9; ctx.strokeStyle = `rgba(214,160,110,${0.10 + 0.10 * ((j * 7 + i * 3) % 5) / 5})`; ctx.lineWidth = 2 + (j % 3); ctx.beginPath(); ctx.arc(A.x, A.y, r, d, d + 0.42); ctx.stroke(); } });
      ctx.restore();
      const proche = P.tenu ? axes.reduce((m, A, i) => { const d = Math.hypot(A.x - P.tenu.x, A.y - P.tenu.y); return d < 120 && d < m[0] ? [d, i] : m; }, [1e9, -1])[1] : -1;
      if (proche >= 0) { const A = axes[proche]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(A.x, A.y, 0, A.x, A.y, 120); g.addColorStop(0, 'rgba(255,190,90,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(A.x - 120, A.y - 120, 240, 240); ctx.restore(); }
      const ordre = roues.filter(R => R.a).sort((p, r) => (p === P.tenu) - (r === P.tenu) || r.r - p.r);
      for (const R of ordre) {
        const t = R === P.tenu, s = R.r * (t ? 1.08 : R === P.survol ? 1.04 : 1);
        ombre(ctx, R.x + (t ? 16 : 6), R.y + (t ? 26 : 9), s * 1.12, t ? 0.45 : 0.6);
        ctx.save(); ctx.translate(R.x, R.y); ctx.rotate(R.rot); ctx.drawImage(R.img, -s, -s, 2 * s, 2 * s); ctx.restore();
        if (R.axe >= 0) { const A = axes[R.axe], c = coeur, ix = (A.x - X0) / k, iy = (A.y - Y0) / k; ctx.save(); ctx.beginPath(); ctx.arc(R.x, R.y, c, 0, 7); ctx.clip(); ctx.drawImage(I, ix - 41, iy - 41, 82, 82, R.x - c, R.y - c, 2 * c, 2 * c); ctx.restore(); }
      }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const e of P.etincelles) { ctx.strokeStyle = `rgba(${e.c},${1 - e.t / e.vie})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x - e.vx * 0.03, e.y - e.vy * 0.03); ctx.stroke(); } ctx.restore();
      for (const v of P.vapeurs) { const u = v.t / 1.3, r = v.r * (1 + u * 1.6), g = ctx.createRadialGradient(v.x, v.y, 0, v.x, v.y, r); g.addColorStop(0, `rgba(235,228,220,${0.2 * (1 - u)})`); g.addColorStop(1, 'rgba(235,228,220,0)'); ctx.fillStyle = g; ctx.fillRect(v.x - r, v.y - r, 2 * r, 2 * r); }
      UI.texte(ctx, T.cadran, 1250, 122, { taille: 84, couleur: BEIGE, ombre: 'rgba(0,0,0,0.6)' });
      UI.texte(ctx, etat.sac.length + ' / 6', 355, 224, { taille: 60 });
      const msg = P.message && P.mT < 3.2 ? P.message : T.cadranAide; UI.texte(ctx, msg, 1250, H - 42, { taille: 40, couleur: BEIGE, ombre: 'rgba(0,0,0,0.6)' });
      if (P.tourne < 0) dessinerBouton(ctx, a);
      ctx.restore();
    };
    return P;
  }
  function silhouette(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a180c'; g.fillRect(0, 0, c.width, c.height); return c; }

  // ------------------------------------------------------------ la manivelle
  function manivelle() {
    const cx = 560, cy = 588, k = 0.4, Pl = IMG['plaque manivelle'], Ma = IMG.manivelle, moyeu = [145, 163], poignee = [548, 935], axe = [451, 396];
    const dx = poignee[0] - moyeu[0], dy = poignee[1] - moyeu[1], R = Math.hypot(dx, dy) * k, A0 = Math.atan2(dy, dx), but = C.manivelle.tours * 2 * Math.PI;
    const P = { type: 'manivelle', t: 0, rot: 0, sens: 0, tenu: false, cran: 0, progres: 0, cx, cy, R, fini: 0 };
    P.poignee = () => [cx + Math.cos(A0 + P.rot) * R, cy + Math.sin(A0 + P.rot) * R];
    P.maj = (dt) => {
      P.t += dt; const [px, py] = P.poignee(), surP = Math.hypot(S.x - px, S.y - py) < 105;
      if (P.fini) { P.fini += dt; return P.fini > 0.35 ? 'fini' : null; }
      if (P.t > 0.25 && E.appuye('clic') && surP) { P.tenu = true; son.jouer('caillou'); }
      if (!E.tenu('clic')) P.tenu = false;
      if (P.tenu && Math.hypot(S.x - cx, S.y - cy) > 50) {   // la poignée suit le curseur, un cliquet l'empêche de revenir en arrière
        const d = tour(Math.atan2(S.y - cy, S.x - cx) - (A0 + P.rot));
        if (!P.sens && Math.abs(d) > 0.06) P.sens = Math.sign(d);
        if (d * P.sens > 0 && Math.abs(d) < 2.5) P.rot += cl(d, -14 * dt, 14 * dt);
      }
      const cran = Math.floor(Math.abs(P.rot) / (Math.PI / 6)); if (cran > P.cran) { P.cran = cran; son.jouer('cliquet'); if (cran % 4 === 0) son.jouer('chaine'); }
      P.progres = cl(Math.abs(P.rot) / but, 0, 1);
      main(P.tenu ? 'grabbing' : surP ? 'grab' : surBouton() ? 'pointer' : 'default');
      if (P.progres >= 1) { P.fini = 0.001; P.tenu = false; son.jouer('clac'); main('default'); return null; }
      if (!P.tenu && ferme(P)) { main('default'); son.jouer('page'); return 'ferme'; }
      return null;
    };
    P.dessiner = (ctx) => {
      const a = sortie(P.t / 0.35) * (P.fini ? 1 - cl(P.fini / 0.35, 0, 1) : 1); ctx.save();
      const g = ctx.createLinearGradient(0, 0, 1280, 0); g.addColorStop(0, `rgba(6,4,8,${0.88 * a})`); g.addColorStop(0.68, `rgba(6,4,8,${0.72 * a})`); g.addColorStop(1, 'rgba(6,4,8,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, H);
      ctx.globalAlpha = a; ctx.translate((1 - a) * -140, 0);
      const k2 = k * 1.28, pw = Pl.width * k2, ph = Pl.height * k2; ombre(ctx, cx, cy + 16, 430, 0.55); ctx.drawImage(Pl, cx - axe[0] * k2, cy - axe[1] * k2, pw, ph);
      // flèches qui tournent, tant qu'on n'a pas commencé
      if (P.progres < 0.04) { const b = 0.5 + 0.5 * Math.sin(P.t * 4); ctx.save(); ctx.translate(cx, cy); ctx.rotate(P.t * 0.7); ctx.strokeStyle = `rgba(255,214,140,${0.35 + 0.4 * b})`; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 7; ctx.lineCap = 'round';
        for (const d of [0, Math.PI]) { ctx.beginPath(); ctx.arc(0, 0, R + 52, d, d + 1.9); ctx.stroke(); ctx.save(); ctx.rotate(d + 1.9); ctx.translate(R + 52, 0); ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(-19, -4); ctx.lineTo(19, -4); ctx.fill(); ctx.restore(); } ctx.restore(); }
      ctx.save(); ctx.translate(cx + 10, cy + 20); ctx.rotate(P.rot); ctx.globalAlpha = a * 0.4; ctx.drawImage(P.ombre || (P.ombre = silhouette(Ma)), -moyeu[0] * k, -moyeu[1] * k, Ma.width * k, Ma.height * k); ctx.restore();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(P.rot); ctx.drawImage(Ma, -moyeu[0] * k, -moyeu[1] * k, Ma.width * k, Ma.height * k); ctx.restore();
      const [px, py] = P.poignee(); if (!P.tenu) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 90 + 12 * Math.sin(P.t * 5), gl = ctx.createRadialGradient(px, py, 0, px, py, r); gl.addColorStop(0, 'rgba(255,200,110,0.5)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); ctx.restore(); }
      UI.texte(ctx, T.manivelle, cx, 108, { taille: 80, couleur: BEIGE, ombre: 'rgba(0,0,0,0.6)' });
      UI.texte(ctx, T.manivelleAide, cx + 190, H - 42, { taille: 38, couleur: BEIGE, ombre: 'rgba(0,0,0,0.6)' });
      UI.compteur(ctx, { x: 1010, y: 62, w: 270, icone: IMG['engrenage 2'], rot: P.rot * 0.6, texte: Math.min(C.manivelle.tours, Math.floor(P.progres * C.manivelle.tours + 0.001)) + ' / ' + C.manivelle.tours });
      dessinerBouton(ctx, a); ctx.restore();
    };
    return P;
  }

  // ------------------------------------------------------------ la stèle : la légende gravée dans la pierre, lue par la voix off
  // C.legende = [{ texte, heures }] (legende.js) : l'heure de chaque mot dans l'enregistrement. Le mot dit rougeoie, la pierre défile toute seule.
  let gravure = null;
  function graver() {   // la pierre et le texte, dessinés une seule fois
    const L = 1180, marge = 130, taille = 46, ligne = 66, f = `${taille}px Parchemin, Georgia, serif`, m = document.createElement('canvas').getContext('2d'); m.font = f;
    const lignes = [], mots = []; let y = 200;
    C.legende.forEach((p, i) => {
      let n = 0; for (const t of UI.couper(m, p.texte, L - 2 * marge)) {
        const x0 = L / 2 - m.measureText(t).width / 2; let av = ''; lignes.push({ t, y, p: i, m0: mots.length });
        for (const w of t.split(' ')) { mots.push({ t: w, x: x0 + m.measureText(av).width, y, h: p.heures[n++] || 0, l: lignes.length - 1 }); av += w + ' '; } y += ligne;
      } y += 52;
    });
    const Hs = y + 130, c = document.createElement('canvas'); c.width = L; c.height = Hs; const g = c.getContext('2d'), I = IMG.tablette, kx = L / I.width, b = 340;
    const corps = Hs - 2 * b * kx, pas = (I.height - 2 * b) * kx; g.drawImage(I, 0, 0, I.width, b, 0, 0, L, b * kx); for (let k = 0, yy = b * kx - 1; yy < b * kx + corps; k++, yy += pas - 2) { const r = Math.min(1, (b * kx + corps + 2 - yy) / pas); g.drawImage(I, 0, b, I.width, (I.height - 2 * b) * r, 0, yy, L, pas * r); } g.drawImage(I, 0, I.height - b, I.width, b, 0, Hs - b * kx, L, b * kx);
    g.font = f; g.textAlign = 'left';
    const trait = (fn) => { g.save(); g.translate(1.5, 2.2); g.fillStyle = g.strokeStyle = 'rgba(255,214,176,0.42)'; fn(); g.restore(); g.fillStyle = g.strokeStyle = 'rgba(30,10,3,0.97)'; fn(); fn(); };
    for (const w of mots) trait(() => g.fillText(w.t, w.x, w.y));
    // ornements gravés : losange et filets entre les paragraphes, soleil et lune en tête
    const orne = (yy, n) => trait(() => { g.lineWidth = 2.5; g.beginPath(); g.moveTo(L / 2 - n, yy); g.lineTo(L / 2 - 26, yy); g.moveTo(L / 2 + 26, yy); g.lineTo(L / 2 + n, yy); g.stroke(); g.beginPath(); g.moveTo(L / 2, yy - 10); g.lineTo(L / 2 + 14, yy); g.lineTo(L / 2, yy + 10); g.lineTo(L / 2 - 14, yy); g.fill(); });
    orne(112, 260); for (let i = 1; i < lignes.length; i++) if (lignes[i].p !== lignes[i - 1].p) orne((lignes[i].y + lignes[i - 1].y) / 2 - 14, 90); orne(Hs - 124, 260);
    return (gravure = { c, lignes, mots, L, Hs, f });
  }
  function stele(voix) {
    const G = gravure || graver(), X0 = (W - G.L) / 2, haut = 46, bas = H - G.Hs - 46, fini = G.mots[G.mots.length - 1].h + 1.5;
    const P = { type: 'stele', t: 0, y: haut, cible: haut, glisse: null, heure: 0, k: -1, libre: 0, lu: 0, bas };
    if (voix) voix.jouer(C.voixOff.volume, 0.25, 0);
    P.maj = (dt) => {
      P.t += dt;
      // l'heure vient de la voix elle-même ; si le son est indisponible, une horloge au même rythme la remplace
      P.heure = voix && voix.active && voix.temps > 0 ? voix.temps : P.heure + (P.t > 0.5 ? dt : 0);
      while (P.k + 1 < G.mots.length && G.mots[P.k + 1].h <= P.heure) P.k++;
      // défilement à la main (molette, flèches, glisser) ; trois secondes après, la pierre revient à la voix
      const av = P.cible; P.cible -= E.molette * 0.9; if (E.tenu('bas')) P.cible -= 760 * dt; if (E.tenu('haut')) P.cible += 760 * dt;
      if (E.appuye('clic') && !surBouton()) P.glisse = { y: S.y, c: P.cible }; if (!E.tenu('clic')) P.glisse = null; if (P.glisse) P.cible = P.glisse.c + (S.y - P.glisse.y);
      if (P.cible !== av || P.glisse) P.libre = 3; else if (P.libre > 0) P.libre -= dt;
      const w = G.mots[Math.max(0, P.k)], l = G.lignes[w.l], sui = G.lignes[Math.min(G.lignes.length - 1, w.l + 1)], n0 = l.m0, n1 = sui.m0 > n0 ? sui.m0 : G.mots.length, av2 = (Math.max(0, P.k) - n0) / Math.max(1, n1 - n0);
      const suivi = cl(H * 0.46 - lerp(l.y, sui.y, av2), bas, haut); if (P.libre <= 0 && P.heure < fini + 2) P.cible = suivi;
      P.cible = cl(P.cible, bas, haut); P.y = lerp(P.y, P.cible, cl(dt * (P.libre > 0 ? 12 : 2.6), 0, 1)); P.lu = cl((haut - P.y) / (haut - bas), 0, 1);
      main(P.glisse ? 'grabbing' : surBouton() ? 'pointer' : 'grab');
      if (ferme(P) || (P.t > 0.3 && E.appuye('passer'))) { main('default'); son.jouer('pierre'); if (voix) voix.arreter(0.5); return 'ferme'; }
      return null;
    };
    P.dessiner = (ctx) => {
      const a = sortie(P.t / 0.45), y = P.y + (1 - a) * 420, v = 0.9 + 0.1 * Math.sin(P.t * 9) * Math.sin(P.t * 5.3); ctx.save();
      ctx.fillStyle = `rgba(8,4,3,${0.78 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 18; ctx.fillStyle = '#1a0d07'; ctx.fillRect(X0 + 40, Math.max(0, y + 40), G.L - 80, Math.min(H, G.Hs - 80)); ctx.restore(); ctx.drawImage(G.c, X0, y);
      // les mots dits : braise vive pendant qu'ils sont prononcés, puis ils gardent une chaleur sourde
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.font = G.f; ctx.textAlign = 'left';
      for (let i = 0; i <= P.k; i++) {
        const w = G.mots[i], ys = y + w.y; if (ys < -30 || ys > H + 40) continue; const age = P.heure - w.h, ch = Math.max(0, 1 - age / 1.1), reste = 0.30 * Math.max(0, 1 - (age - 1) / 14);
        const f = Math.max(ch * ch, reste); if (f < 0.01) continue; if (ch > 0.35) { ctx.shadowColor = 'rgba(255,140,40,0.9)'; ctx.shadowBlur = 22 * ch; } ctx.fillStyle = `rgba(255,${Math.round(96 + 120 * ch)},${Math.round(30 + 50 * ch)},${f.toFixed(3)})`; ctx.fillText(w.t, X0 + w.x, ys); if (ch > 0.6) ctx.fillText(w.t, X0 + w.x, ys); ctx.shadowBlur = 0;
      }
      ctx.restore();
      // la lumière des deux vasques sur la pierre
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { const gx = W / 2 + s * 620, gr = ctx.createRadialGradient(gx, 420, 0, gx, 420, 900); gr.addColorStop(0, `rgba(255,130,50,${0.17 * v})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); } ctx.restore();
      for (const [y0, y1] of [[0, 120], [H, H - 170]]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(8,4,3,0.9)'); g.addColorStop(1, 'rgba(8,4,3,0)'); ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }
      dessinerBouton(ctx, a); ctx.restore();
    };
    return P;
  }
  return { cadran, manivelle, stele, graver };
};
