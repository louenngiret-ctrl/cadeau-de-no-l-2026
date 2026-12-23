/* =====================================================================
   NIVEAU 3.3 · décor de la caverne (22 décembre, deuxième refonte)
   Une vraie grotte en profondeur. Trois plans de roche peints une fois
   (plafond ET sol d'un seul tenant, avec leurs aiguilles qui sortent de la
   masse : rien ne peut flotter), séparés par une brume colorée ; la voûte
   du premier plan ; les cristaux en bouquets, enracinés dans la pierre, dont
   la couleur change au fil de la galerie ; la salle de la fontaine, un
   ancien sanctuaire éclairé par une trouée dans la voûte.
   window.DECOR_CAVERNE(N, Z, S) : S = { MINE, GAL, VEG, FON, SORTIE, D }
   ===================================================================== */
'use strict';
window.DECOR_CAVERNE = function (N, Z, S) {
  const { cam, ctx, cl, SOL, LUM } = N, W = N.W, H = N.H, { MINE, GAL, VEG, FON, SORTIE, D } = S;
  const X = {}, hasard = Foret.hasard, sm = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
  const img = (n) => N.IMG[n] || (N.F1 && N.F1.IMG[n]);
  const HAUT = -800, BAS = SOL + 110, HB = BAS - HAUT;   // hauteurs peintes (la caméra recule jusqu'à 0,6)
  const rv = (x, p) => W / 2 + (x - W / 2 - cam.x) * p;
  const mod = (a, n) => ((a % n) + n) % n;

  // ------------------------------------------------------------ la couleur de l'air, salle par salle (elle se fond d'une salle à l'autre)
  const HAL = FON.profondeur, TEINTES = {
    grotte: [84, 98, 122], mine: [150, 98, 56], bleu: [52, 92, 190], eau: [34, 140, 150], violet: [104, 72, 186], rose: [176, 66, 122], or: [186, 122, 52], jardin: [74, 118, 92], salle: [104, 172, 176], jour: [186, 204, 178],
  };
  const g0 = GAL.x0, gl = GAL.x1 - GAL.x0;
  const AIR = [[0, 'jour'], [1500, 'grotte'], [MINE.x0 - 500, 'grotte'], [MINE.x0 + 700, 'mine'], [MINE.x1 - 600, 'mine'], [g0 + 500, 'bleu'], [g0 + gl * 0.22, 'bleu'], [g0 + gl * 0.33, 'eau'], [g0 + gl * 0.42, 'eau'], [g0 + gl * 0.53, 'violet'], [g0 + gl * 0.63, 'violet'], [g0 + gl * 0.74, 'rose'], [g0 + gl * 0.82, 'rose'], [g0 + gl * 0.93, 'or'], [GAL.x1 + 200, 'or'], [GAL.x1 + 1500, 'grotte'], [VEG.x0 + 600, 'jardin'], [HAL[0] - 1300, 'jardin'], [HAL[0] + 300, 'salle'], [HAL[1] - 300, 'salle'], [HAL[1] + 1400, 'jardin'], [SORTIE - 2600, 'jardin'], [SORTIE - 300, 'jour']];
  function air(x) {
    let i = 0; while (i < AIR.length - 1 && AIR[i + 1][0] < x) i++; const a = AIR[i], b = AIR[Math.min(AIR.length - 1, i + 1)], u = a === b ? 0 : sm((x - a[0]) / (b[0] - a[0])), A = TEINTES[a[1]], B = TEINTES[b[1]];
    return [lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)];
  }
  const rgb = (c, k, a) => `rgba(${Math.round(cl(c[0] * k, 0, 255))},${Math.round(cl(c[1] * k, 0, 255))},${Math.round(cl(c[2] * k, 0, 255))},${a})`;
  X.air = air;

  // ------------------------------------------------------------ fabrication d'une bande de roche (se raccorde à elle-même)
  const AIGUILLES = ['roche cave 02', 'roche cave 03', 'roche cave 04', 'roche cave 05', 'roche cave 08', 'roche cave 11', 'roche cave 07', 'pic rocheux'];
  const MASSES = ['roche cave 01', 'roche cave 09', 'roche cave 10', 'roche cave 12', 'rocher cave 01', 'roche cave 06', 'dalle cave', 'roche cave 07'];
  const REDUIT = new Map();
  function reduit(nom, lum) {   // photo réduite et assombrie, une fois pour toutes
    const cle = nom + '|' + lum; if (REDUIT.has(cle)) return REDUIT.get(cle); const im = img(nom); if (!im) return null; const k = Math.min(1, 420 / Math.max(im.width, im.height));
    const c = Z.toile(im.width * k, im.height * k), g = c.getContext('2d'); g.filter = `brightness(${lum}) saturate(0.55)`; g.drawImage(im, 0, 0, c.width, c.height); g.filter = 'none'; REDUIT.set(cle, c); return c;
  }
  /** P : { L largeur, q résolution, haut(u) bas(u) profils en x, ech, plafond, sol, graine, longues } */
  function bande(P) {
    const r = hasard(P.graine), c = Z.toile(P.L * P.q, HB * P.q), g = c.getContext('2d'); g.scale(P.q, P.q); const Y = (y) => y - HAUT;
    const pose = (im, x, y, hh, o) => { const w = hh * im.width / im.height * (o.large || 1); for (const dx of [-P.L, 0, P.L]) { if (x + dx + w < 0 || x + dx - w > P.L) continue; g.save(); g.translate(x + dx, y); if (o.rot) g.rotate(o.rot); g.scale(o.m ? -1 : 1, o.sens); g.drawImage(im, -w / 2, -hh, w, hh); g.restore(); } };
    for (const cote of [P.plafond && 'haut', P.sol && 'bas']) {
      if (!cote) continue; const ht = cote === 'haut', f = ht ? P.haut : P.bas, sens = ht ? -1 : 1, bord = ht ? 0 : HB;
      // 1. les aiguilles : leur pied est enfoncé dans la masse (dessinée ensuite par-dessus)
      for (let x = r() * 200; x < P.L; x += (150 + r() * 260) * P.ech) {
        const longue = r() < (P.longues || 0.3), hh = (longue ? 330 + r() * 330 : 120 + r() * 170) * P.ech, im = reduit(AIGUILLES[Math.floor(r() * AIGUILLES.length)], P.lum); if (im) pose(im, x, Y(f(x)) - sens * -hh * 0.2, hh, { sens, m: r() < 0.5, large: longue ? 0.7 + r() * 0.35 : 0.95 + r() * 0.5, rot: (r() - 0.5) * 0.12 });
      }
      // 2. la masse : la roche, d'un seul tenant jusqu'au bord de l'image
      const chemin = () => { g.beginPath(); g.moveTo(0, bord); for (let x = 0; x <= P.L; x += 30) g.lineTo(x, Y(f(x) + 9 * Math.sin(x * 6.2832 / P.L * 37) + 6 * Math.sin(x * 6.2832 / P.L * 91))); g.lineTo(P.L, bord); g.closePath(); };
      g.save(); chemin(); g.clip(); g.fillStyle = '#15161a'; g.fillRect(0, 0, P.L, HB);
      const ext = ht ? [0, Y(f(0)) + 260] : [Y(f(0)) - 160, HB];
      for (let y = ext[0]; y < ext[1] + 100; y += 120 * P.ech) for (let x = r() * 90; x < P.L; x += (150 + r() * 120) * P.ech) { const im = reduit(MASSES[Math.floor(r() * MASSES.length)], P.lum * 0.82); if (im) pose(im, x, y + 60 * r(), (190 + r() * 150) * P.ech, { sens: r() < 0.5 ? 1 : -1, m: r() < 0.5, rot: (r() - 0.5) * 0.7 }); }
      g.restore();
      // 3. le bord : des pierres à cheval, qui cassent la ligne et cachent le pied des aiguilles
      for (let x = r() * 60; x < P.L; x += (85 + r() * 90) * P.ech) { const im = reduit(MASSES[Math.floor(r() * MASSES.length)], P.lum * (0.86 + r() * 0.2)); if (im) { const hh = (80 + r() * 110) * P.ech; pose(im, x, Y(f(x)) + sens * hh * 0.5, hh, { sens, m: r() < 0.5, rot: (r() - 0.5) * 0.35 }); } }
      // 4. la profondeur : la roche s'enfonce dans le noir vers le bord de l'image
      g.globalCompositeOperation = 'source-atop'; const yb = Y(f(P.L * 0.3)), gr = ht ? g.createLinearGradient(0, yb + 60, 0, yb - 420) : g.createLinearGradient(0, yb - 40, 0, yb + 260);
      gr.addColorStop(0, 'rgba(6,6,9,0)'); gr.addColorStop(0.55, 'rgba(6,6,9,0.55)'); gr.addColorStop(1, 'rgba(6,6,9,0.94)'); g.fillStyle = gr; if (ht) g.fillRect(0, 0, P.L, yb + 60); else g.fillRect(0, yb - 40, P.L, HB); g.globalCompositeOperation = 'source-over';
    }
    // 5. quelques piliers entiers, soudés au plafond et au sol
    if (P.piliers) { g.globalCompositeOperation = 'destination-over'; const im = reduit('colonne', P.lum * 1.25); if (im) for (let i = 0; i < P.piliers; i++) { const x = (i + 0.2 + r() * 0.6) / P.piliers * P.L, yh = Y(P.haut(x)) - 120, yb = Y(P.bas(x)) + 60; for (const dx of [-P.L, 0, P.L]) { const w = (yb - yh) * im.width / im.height * (0.7 + r() * 0.1) * P.ech; if (x + dx + w < 0 || x + dx - w > P.L) continue; g.drawImage(im, x + dx - w / 2, yh, w, yb - yh); } } g.globalCompositeOperation = 'source-over'; }
    return { c, P };
  }
  const onde = (L, a) => (x) => { const u = x / L * 6.2832; return a[0] * Math.sin(u * a[1] + a[2]) + a[3] * Math.sin(u * a[4] + a[5]) + a[6] * Math.abs(Math.sin(u * a[7] / 2 + a[8])); };
  const B1 = onde(3400, [58, 2, 0.4, 34, 5, 1.2, 60, 6, 0.3]), B1b = onde(3400, [30, 3, 2, 18, 7, 0.2, -34, 4, 1]);
  const B2 = onde(3800, [74, 2, 2.1, 40, 5, 0.6, 70, 8, 1.1]), B2b = onde(3800, [30, 3, 0.7, 16, 8, 2, -40, 6, 0.4]);
  const B3 = onde(4600, [84, 3, 1.3, 44, 7, 0.1, 80, 8, 0.6]), B3b = onde(4600, [20, 3, 2.7, 12, 9, 1, -26, 8, 0.2]);
  const BV = onde(5200, [44, 3, 0.2, 30, 7, 1.7, 46, 10, 0.9]);
  const LV = 5200;
  /** la voûte du premier plan (hauteur du bord de la roche en x) */
  X.voute = (x) => 66 + BV(mod(x, LV)) - 330 * dansSalle(x);
  function dansSalle(x) { return sm((x - (HAL[0] - 250)) / 700) * sm(((HAL[1] + 250) - x) / 700); }
  let PL = null, VOUTE = null;
  X.preparer = () => {
    if (PL) return;
    PL = [
      Object.assign(bande({ L: 3400, q: 0.34, ech: 0.62, lum: 0.78, graine: 5101, haut: (x) => 210 + B1(x), bas: (x) => SOL - 200 + B1b(x), plafond: true, sol: true, longues: 0.42, piliers: 5 }), { p: 0.2, brume: 0.46 }),
      Object.assign(bande({ L: 3800, q: 0.42, ech: 0.86, lum: 0.66, graine: 5202, haut: (x) => 118 + B2(x), bas: (x) => SOL - 128 + B2b(x), plafond: true, sol: true, longues: 0.34, piliers: 3 }), { p: 0.38, brume: 0.27 }),
      Object.assign(bande({ L: 4600, q: 0.5, ech: 1.08, lum: 0.52, graine: 5303, haut: (x) => 26 + B3(x), bas: (x) => SOL - 40 + B3b(x), plafond: true, sol: true, longues: 0.26 }), { p: 0.64, brume: 0.1 }),
    ];
    VOUTE = bande({ L: LV, q: 0.5, ech: 1, lum: 0.4, graine: 5404, haut: (x) => 66 + BV(x), plafond: true, sol: false, longues: 0.16 });
  };
  function poserBande(B, p, dy, alpha) {
    const L = B.P.L, q = B.P.q, Wv = W / cam.z, off = mod(cam.x * p + (1 - p) * -W / 2 + 0, L), y = cam.sy(HAUT) + (dy || 0); if (alpha !== undefined) ctx.globalAlpha = alpha;
    for (let x = -off; x < Wv; x += L) { const v0 = Math.max(0, -x), v1 = Math.min(L, Wv - x); if (v1 > v0) ctx.drawImage(B.c, v0 * q, 0, (v1 - v0) * q, B.c.height, x + v0, y, v1 - v0 + 0.5, HB); }
    ctx.globalAlpha = 1;
  }
  // la lueur des trouées : une petite image, refaite seulement quand la couleur de l'air change
  let LUE = null, lueCle = ''; function lueur(A) { const cle = A.map(v => Math.round(v / 4)).join(); if (cle === lueCle) return LUE; lueCle = cle; if (!LUE) LUE = Z.toile(96, 96); const g = LUE.getContext('2d'), h = g.createRadialGradient(48, 48, 0, 48, 48, 48); h.addColorStop(0, rgb(A, 0.62, 1)); h.addColorStop(1, rgb(A, 0.62, 0)); g.clearRect(0, 0, 96, 96); g.fillStyle = h; g.fillRect(0, 0, 96, 96); return LUE; }
  /** la grotte, du fond vers nous ; entre(k) est appelé après le plan k (pour glisser des cristaux ou une salle entre deux plans) */
  X.fond = function (entre) {
    X.preparer(); const cx = cam.x + W / cam.z / 2, A = air(cx), Wv = W / cam.z, y0 = cam.sy(HAUT), y1 = cam.sy(BAS + 400), plein = (st) => { ctx.fillStyle = st; ctx.fillRect(0, y0, Wv, y1 - y0); };
    let g = ctx.createLinearGradient(0, cam.sy(-250), 0, cam.sy(SOL)); g.addColorStop(0, rgb(A, 0.24, 1)); g.addColorStop(0.45, rgb(A, 0.86, 1)); g.addColorStop(0.72, rgb(A, 1.06, 1)); g.addColorStop(1, rgb(A, 0.5, 1)); plein(g);
    // des trouées de lumière au fond : l'air n'est pas uniforme
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = Math.floor((cam.x * 0.12 - 900) / 1300); k < (cam.x * 0.12 + Wv + 900) / 1300; k++) { const q = Math.abs(Math.sin(k * 91.7) * 4375.5) % 1, x = k * 1300 + 700 * q - cam.x * 0.12, y = cam.sy(SOL - 430 - 160 * q), R = 620 + 320 * q; ctx.drawImage(lueur(A), x - R, y - R, R * 2, R * 2); } ctx.restore();
    PL.forEach((B, k) => {
      const ds = k === 2 ? 1 - dansSalle(cx) : 1; if (ds > 0.01) poserBande(B, B.p, 0, ds);   // dans la salle de la fontaine, le plan proche s'efface : la vue s'ouvre
      // la brume entre deux plans : elle éclaircit ce qui est loin, surtout près du sol
      g = ctx.createLinearGradient(0, cam.sy(-200), 0, cam.sy(SOL + 60)); g.addColorStop(0, rgb(A, 0.55, B.brume * 0.55)); g.addColorStop(0.6, rgb(A, 0.95, B.brume)); g.addColorStop(1, rgb(A, 1.1, B.brume * 1.25)); plein(g);
      if (entre) entre(k, A);
    });
  };
  X.dessinerVoute = function () {
    X.preparer(); const L = LV, q = 0.5, Wv = W / cam.z, pas = 100;
    const xa = cam.x - 20, xb = cam.x + Wv + 20;
    if (xb < HAL[0] - 300 || xa > HAL[1] + 300) { poserBande(VOUTE, 1); return; }
    // près de la salle : la voûte monte, tranche par tranche
    for (let x = Math.floor(xa / pas) * pas; x < xb; x += pas) { const d = dansSalle(x + pas / 2); if (d > 0.985) continue; const u = mod(x, L), n = Math.min(pas, L - u); ctx.drawImage(VOUTE.c, u * q, 0, n * q, VOUTE.c.height, cam.sx(x), cam.sy(HAUT) - 330 * d, n + 0.6, HB); }
  };

  // ------------------------------------------------------------ les cristaux : des bouquets enracinés dans la roche ; la couleur avance avec elle
  const PALETTE = [
    { c: '#58a6ff', noms: ['cristal 01', 'cristal 09', 'cristal 10', 'cristal 07', 'cristal 08'], g: ['cristal 09', 'cristal 01', 'cristal 10'] },
    { c: '#3fe0c0', noms: ['cristal 14', 'cristal 15', 'cristal 14', 'cristal 07'], g: ['cristal 14', 'cristal 14', 'cristal 09'] },
    { c: '#a67cff', noms: ['cristal 06', 'cristal 10', 'cristal 02', 'cristal 06'], g: ['cristal 06', 'cristal 10', 'cristal 06'] },
    { c: '#ff70b4', noms: ['cristal 02', 'cristal 03', 'cristal 05', 'cristal 02'], g: ['cristal 06', 'cristal 05', 'cristal 06'] },
    { c: '#ffbe4d', noms: ['cristal 13', 'cristal 04', 'cristal 13', 'cristal 05'], g: ['cristal 13', 'cristal 04', 'cristal 13'] },
  ];
  const BORNES = [0.27, 0.47, 0.68, 0.87, 1.01];
  const couleurEn = (u) => { for (let i = 0; i < 5; i++) if (u < BORNES[i]) return i; return 4; };
  const hexa = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`; };
  const VAR = new Map();
  /** variantes d'un cristal : 0 éteint, 1 allumé ; loin : voilé par l'air de la salle */
  function cristal(nom, allume, loin, coul) {
    const cle = nom + allume + loin + (loin ? coul : ''); if (VAR.has(cle)) return VAR.get(cle); const im = img(nom), c = Z.toile(im.width, im.height), g = c.getContext('2d');
    g.filter = allume ? (loin ? 'brightness(0.92) saturate(1)' : 'brightness(1.16) saturate(1.1)') : 'brightness(0.34) saturate(0.7)'; g.drawImage(im, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-atop';
    if (loin) { g.globalAlpha = allume ? 0.42 : 0.4; g.fillStyle = coul; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; if (!allume) { g.fillStyle = 'rgba(8,10,22,0.5)'; g.fillRect(0, 0, c.width, c.height); } }
    if (allume) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(im.width / 2, im.height * 0.72, 0, im.width / 2, im.height * 0.72, im.height * 0.8); gr.addColorStop(0, hexa(coul, 0.5)); gr.addColorStop(1, hexa(coul, 0)); const t = Z.toile(im.width, im.height), gt = t.getContext('2d'); gt.drawImage(im, 0, 0); gt.globalCompositeOperation = 'source-in'; gt.fillStyle = gr; gt.fillRect(0, 0, t.width, t.height); g.drawImage(t, 0, 0); }
    VAR.set(cle, c); return c;
  }
  const ROC = new Map();
  function roc(nom, coul, allume, fonce) { const cle = nom + coul + allume + fonce; if (ROC.has(cle)) return ROC.get(cle); const im = img(nom), k = Math.min(1, 520 / im.width), c = Z.toile(im.width * k, im.height * k), g = c.getContext('2d'); g.filter = `brightness(${allume ? 0.8 : fonce}) saturate(0.5)`; g.drawImage(im, 0, 0, c.width, c.height); g.filter = 'none';
    if (allume) { g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, hexa(coul, 0.55)); gr.addColorStop(1, hexa(coul, 0.05)); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); } ROC.set(cle, c); return c; }
  const HALOS = {}; function halo(coul) { if (HALOS[coul]) return HALOS[coul]; const c = Z.toile(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, hexa(coul, 0.62)); gr.addColorStop(0.35, hexa(coul, 0.24)); gr.addColorStop(1, hexa(coul, 0)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return (HALOS[coul] = c); }
  const GROUPES = [];
  {
    const r = hasard(9090), un = (L) => L[Math.floor(r() * L.length)], PIERRES = ['roche cave 10', 'roche cave 01', 'roche cave 10', 'rocher cave 01'];
    const bouquet = (type, x, p, base, hh, sens) => {
      const u = (x - GAL.x0) / (GAL.x1 - GAL.x0), T = PALETTE[couleurEn(u + (r() - 0.5) * 0.035)], L = [], n = type === 'geant' ? 3 : 3 + Math.floor(r() * 2);
      const im0 = img(T.noms[0]), l0 = hh * 0.72; void im0;
      for (let i = 0; i < n; i++) { const c = i === 0 ? 0 : (i % 2 ? 1 : -1) * (0.42 + 0.26 * Math.floor((i - 1) / 2) + r() * 0.12), k = i === 0 ? 1 : (0.72 - 0.16 * Math.floor((i - 1) / 2)) * (0.8 + r() * 0.35); L.push({ nom: type === 'geant' ? T.g[(i + GROUPES.length) % 3] : i === 0 ? T.noms[Math.floor(r() * 2)] : un(T.noms), dx: c * l0, hh: hh * k, rot: c * 0.42 + (r() - 0.5) * 0.08, m: r() < 0.5 }); }
      L.sort((a, b) => b.hh - a.hh);
      const R = []; for (let i = 0; i < 3; i++) R.push({ nom: un(PIERRES), dx: (i - 1) * l0 * 0.62 + (r() - 0.5) * 40, w: l0 * (1.05 + r() * 0.35), m: r() < 0.5 });
      GROUPES.push({ type, x, p, base, sens: sens || 1, hh, L, R, c: T.c, allume: 0, ph: r() * 6, demi: l0 * 1.4 });
    };
    // au loin : quelques cristaux géants, du sol et du plafond
    for (let x = GAL.x0 + 500, i = 0; x < GAL.x1 - 200; x += 900 + r() * 420, i++) { if (i % 3 === 2) bouquet('geant', x, 0.5, 60, 420 + r() * 160, -1); else bouquet('geant', x, 0.5, SOL - 80, 520 + r() * 330, 1); }
    // la rive d'en face
    for (let x = GAL.x0 + 250; x < GAL.x1; x += 620 + r() * 380) { const lac = x > GAL.lac[0] + 60 && x < GAL.lac[1] - 60; bouquet('rive', x, 0.8, lac ? SOL - 128 : SOL - 26, 200 + r() * 150, 1); }
    // tout près : au pied de la paroi, et pendus à la voûte
    for (let x = GAL.x0 + 420; x < GAL.x1 - 100; x += 1050 + r() * 650) bouquet('sol', x, 1, SOL + 6, 170 + r() * 90, 1);
    for (let x = GAL.x0 + 800; x < GAL.x1 - 100; x += 950 + r() * 700) bouquet('voute', x, 1, null, 170 + r() * 110, -1);
  }
  X.groupes = GROUPES;
  X.majCristaux = function (dt) {
    let n = 0, s = 0; const hx = N.h.x;
    for (const c of GROUPES) {
      if (c.allume < 1 && hx > c.x - (c.type === 'geant' ? 900 : 420)) { if (c.allume === 0 && c.type !== 'geant') { N.son.jouer('mineral', 0.34); const px = c.p === 1 ? c.x : hx + (c.x - hx) * c.p, py = c.base === null ? X.voute(c.x) + c.hh * 0.6 : c.base - c.hh * 0.5; N.part.emettre('etincelle', px, py, 10, { vitesse: 190, vie: 0.9, couleur: c.c, gravite: -30 }); } c.allume = Math.min(1, c.allume + dt / (c.type === 'geant' ? 2.6 : 1.3)); }
      n++; s += c.allume;
    }
    return n ? s / n : 0;
  };
  X.dessinerCristaux = function (type) {
    const t = N.temps, Wv = W / cam.z;
    for (const G of GROUPES) {
      if (G.type !== type) continue; const x = G.p === 1 ? cam.sx(G.x) : rv(G.x, G.p); if (x < -G.demi - 300 || x > Wv + G.demi + 300) continue;
      const y = cam.sy(G.base === null ? X.voute(G.x) - 26 : G.base), loin = type === 'geant', a = G.allume, p = a * (0.86 + 0.14 * Math.sin(t * 1.5 + G.ph));
      if (a > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (loin ? 0.36 : 0.6) * p; const R = G.hh * (loin ? 1.25 : 1.5); ctx.drawImage(halo(G.c), x - R, y - G.sens * G.hh * 0.5 - R, R * 2, R * 2); ctx.restore(); }
      ctx.save(); ctx.beginPath(); if (G.sens > 0) ctx.rect(x - G.demi - 400, y - 4000, G.demi * 2 + 800, 4000 + (loin ? 40 : -2)); else ctx.rect(x - G.demi - 400, y, G.demi * 2 + 800, 4000); ctx.clip();   // rien ne dépasse sous la pierre
      const pose = (e, im, al) => { if (al <= 0.01) return; const w = e.hh * im.width / im.height; ctx.save(); ctx.globalAlpha = al; ctx.translate(x + e.dx, y); ctx.scale(1, G.sens); ctx.rotate(e.rot); if (e.m) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -e.hh * 0.88, w, e.hh); ctx.restore(); };
      for (const e of G.L) { if (a < 1) pose(e, cristal(e.nom, 0, loin, G.c), 1); pose(e, cristal(e.nom, 1, loin, G.c), a); }
      ctx.restore();
      // la pierre d'où ils sortent : posée devant leur pied
      if (!loin) for (const e of G.R) for (const [im, al] of [[roc(e.nom, G.c, 0, type === 'rive' ? 0.42 : 0.5), 1], [roc(e.nom, G.c, 1, 0), a * 0.8]]) { if (al <= 0.01) continue; const h2 = e.w * im.height / im.width, hv = Math.min(h2, G.hh * 0.42); ctx.save(); ctx.globalAlpha = al; ctx.translate(x + e.dx, y + G.sens * 16); ctx.scale(e.m ? -1 : 1, G.sens); ctx.drawImage(im, -e.w / 2, -hv * 0.86, e.w, hv); ctx.restore(); }
      if (a > 0.05) LUM.ajouter(x * cam.z, (y - G.sens * G.hh * 0.45) * cam.z, (loin ? 1500 : 620 + G.hh * 2) * cam.z, (loin ? 0.5 : 0.66) * a, hexa(G.c, (loin ? 0.06 : 0.13) * a));
    }
  };
  /** pour le reflet du lac : les cristaux d'en face et du fond, sans leur pierre */
  X.reflets = function (g) { for (const G of GROUPES) { if (G.p === 1 || G.sens < 0 || G.allume <= 0.02) continue; const x = rv(G.x, G.p); if (x < -500 || x > W / cam.z + 500) continue; for (const e of G.L) { const im = cristal(e.nom, 1, G.type === 'geant', G.c), w = e.hh * im.width / im.height; g.save(); g.globalAlpha = G.allume * 0.9; g.translate(x + e.dx, cam.sy(G.base)); g.rotate(e.rot); if (e.m) g.scale(-1, 1); g.drawImage(im, -w / 2, -e.hh * 0.88, w, e.hh); g.restore(); } } };

  // ------------------------------------------------------------ pierres au pied de la paroi, juste derrière le chemin (bien posées, enfoncées dans le sol)
  const PIED = []; { const r = hasard(6161); for (let x = 500; x < D.x1; x += 330 + r() * 620) { if (x > HAL[0] - 300 && x < HAL[1] + 300) continue; const gr = r() < 0.3, n = gr ? AIGUILLES[Math.floor(r() * AIGUILLES.length)] : ['roche cave 10', 'roche cave 01', 'roche cave 07', 'rocher cave 01', 'roche cave 11', 'roche cave 12'][Math.floor(r() * 6)]; PIED.push({ x, n, hh: gr ? 210 + r() * 200 : n === 'roche cave 10' ? 70 + r() * 50 : 100 + r() * 110, m: r() < 0.5 }); } }
  X.dessinerPied = function () { for (const e of PIED) { if (!N.vis(e.x - 500, e.x + 500)) continue; const im = reduit(e.n, 0.5), w = e.hh * im.width / im.height; N.ombre(cam.sx(e.x), cam.sy(SOL - 6), w * 1.15, 0.6); ctx.save(); ctx.translate(cam.sx(e.x), cam.sy(SOL + 14)); if (e.m) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -e.hh, w, e.hh); ctx.restore(); } };

  // ------------------------------------------------------------ LA SALLE DE LA FONTAINE : un sanctuaire oublié, sous une trouée de la voûte
  const SA = { x0: HAL[0] - 900, x1: HAL[1] + 900, q: 0.5 }; let LOIN = null, PRES = null, SOLP = null;
  const YB = SOL - 262, YF = SOL + 60;   // le fond et le devant du dallage
  function calque(p, f) {   // une toile couvrant la salle pour un plan p (rendez-vous au centre)
    const L = (SA.x1 - SA.x0) * (p < 1 ? p : 1) + (p < 1 ? W * (1 - p) * 1.7 : 0), c = Z.toile(L * SA.q, HB * SA.q), g = c.getContext('2d'); g.scale(SA.q, SA.q); f(g, L, L / 2, (y) => y - HAUT); return { c, L, p };
  }
  const imgT = (g, nom, x, y, hh, o) => { o = o || {}; const im = img(nom); if (!im) return; const w = (o.w || hh * im.width / im.height); g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(o.m ? -1 : 1, o.sens || 1); if (o.f) g.filter = o.f; g.drawImage(im, -w / 2, -hh, w, hh); g.restore(); };
  function preparerSalle() {
    if (LOIN) return; const r = hasard(7272);
    // ---- le fond : la trouée de lumière, les ruines du temple dans la brume, la végétation qui descend du jour
    LOIN = calque(0.5, (g, L, xc, Y) => {
      const CY = 60, RX = 560, RY = 470;   // la trouée : au-delà de la roche, la forêt et le jour
      let gr = g.createLinearGradient(0, Y(-420), 0, Y(SOL - 180)); gr.addColorStop(0, '#b4cfae'); gr.addColorStop(0.42, '#86ad98'); gr.addColorStop(0.75, '#4b8280'); gr.addColorStop(1, '#29585c'); g.fillStyle = gr; g.fillRect(0, 0, L, HB);
      const voile = (coul) => { g.fillStyle = coul; g.fillRect(0, 0, L, HB); };
      for (let i = 0; i < 9; i++) imgT(g, 'arbre loin ' + String(1 + (i * 5) % 19).padStart(2, '0'), xc - 620 + i * 155 + 40 * Math.sin(i * 3), Y(430 + 20 * Math.sin(i)), 560 + 120 * Math.sin(i * 2.3), { f: 'saturate(0.6)' });
      voile('rgba(168,200,160,0.44)');
      g.globalCompositeOperation = 'lighter'; gr = g.createRadialGradient(xc, Y(CY - 120), 0, xc, Y(CY - 60), 760); gr.addColorStop(0, 'rgba(255,240,186,0.5)'); gr.addColorStop(0.45, 'rgba(190,206,140,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, L, HB); g.globalCompositeOperation = 'source-over';
      // les ruines du temple, dans la vapeur de l'eau
      const FR = 'brightness(0.7) saturate(0.45)'; imgT(g, 'abbaye ruine', xc - 700, Y(SOL - 170), 820, { f: FR }); imgT(g, 'ruine tour escalier', xc + 690, Y(SOL - 170), 800, { f: FR, m: true }); voile('rgba(134,190,180,0.3)');
      imgT(g, 'ruine fenetre', xc - 420, Y(SOL - 165), 600, { f: FR }); imgT(g, 'ruine fenetre', xc + 430, Y(SOL - 165), 580, { m: true, f: FR }); imgT(g, 'ruine basse', xc, Y(SOL - 160), 190, { f: FR, w: 900 }); voile('rgba(118,176,168,0.2)');
      // la roche autour : la grotte continue, percée d'un grand trou
      const dedans = (x, y, k) => { const u = (x - xc) / (RX * k), v = (y - CY) / (RY * k); return u * u + v * v < 1; };
      for (let i = 0; i < 420; i++) { const x = r() * L, y = -780 + r() * (SOL + 560), im = reduit([...MASSES, ...AIGUILLES][Math.floor(r() * 16)], 0.6), hh = 130 + r() * 190, w = hh * im.width / im.height; if (y > 330 && Math.abs(x - xc) < 980) continue; if (dedans(x, y - 40, 1.16 + 0.1 * Math.sin(x * 0.021) + 0.07 * Math.sin(y * 0.033))) continue; g.save(); g.translate(x, Y(y)); g.rotate((r() - 0.5) * 0.6); g.scale(r() < 0.5 ? -1 : 1, y < 200 ? -1 : 1); g.drawImage(im, -w / 2, -hh * 0.5, w, hh); g.restore(); }
      gr = g.createRadialGradient(xc, Y(CY + 90), 480, xc, Y(CY + 90), 1500); gr.addColorStop(0, 'rgba(110,170,160,0)'); gr.addColorStop(0.3, 'rgba(52,100,98,0.3)'); gr.addColorStop(1, 'rgba(8,20,22,0.88)'); g.fillStyle = gr; g.fillRect(0, 0, L, HB);
      for (let i = 0; i < 14; i++) { const k = i % 2 ? 1 : -1, a = 0.25 + (i >> 1) * 0.17, x = xc + k * RX * 1.02 * Math.sin(a), y = CY - RY * 1.04 * Math.cos(a); imgT(g, 'lierre 0' + [5, 1, 2, 5, 7, 1][i % 6], x, Y(y) - 20, -(190 + r() * 210), { w: 250 + r() * 130, f: 'brightness(0.66)', m: k > 0 }); }
      for (let i = 0; i < 20; i++) { const x = (i + r()) / 20 * L; imgT(g, ['fougere 03', 'buisson 05', 'fougere 02', 'roche mousse 03', 'fougere touffe 01'][i % 5], x, Y(SOL - 150 + r() * 26), 80 + r() * 100, { m: r() < 0.5, f: 'brightness(0.55) saturate(0.75)' }); }
      gr = g.createLinearGradient(0, Y(SOL - 420), 0, Y(SOL - 120)); gr.addColorStop(0, 'rgba(150,206,196,0)'); gr.addColorStop(1, 'rgba(150,206,196,0.4)'); g.fillStyle = gr; g.fillRect(0, Y(SOL - 420), L, 700);
      // bords fondus dans la grotte
      g.globalCompositeOperation = 'destination-in'; gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.16, 'rgba(0,0,0,1)'); gr.addColorStop(0.84, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, L, HB);
    });
    // ---- le dallage : des pierres usées peintes à plat, puis couchées en perspective
    const TL = 1024, tu = Z.toile(TL, TL), gt = tu.getContext('2d'); { const im = img('tex calcaire'); gt.drawImage(im, 0, 0, TL, TL); gt.fillStyle = 'rgba(70,96,92,0.5)'; gt.fillRect(0, 0, TL, TL);
      const n = 5, s = TL / n; for (let j = 0; j < n; j++) for (let i = -1; i <= n; i++) { const x = i * s + (j % 2) * s / 2, y = j * s, v = r(); gt.fillStyle = v < 0.5 ? `rgba(14,26,26,${0.28 * r()})` : `rgba(214,226,204,${0.16 * r()})`; gt.fillRect(x + 4, y + 4, s - 8, s - 8); gt.strokeStyle = 'rgba(10,20,18,0.72)'; gt.lineWidth = 7; gt.strokeRect(x, y, s, s); gt.strokeStyle = 'rgba(230,238,214,0.16)'; gt.lineWidth = 3; gt.strokeRect(x + 7, y + 7, s - 14, s - 14); }
      for (let i = 0; i < 90; i++) { const x = r() * TL, y = r() < 0.75 ? Math.round(r() * n) * s + (r() - 0.5) * 26 : r() * TL, R = 14 + r() * 52, k = gt.createRadialGradient(x, y, 0, x, y, R); k.addColorStop(0, 'rgba(92,128,46,0.62)'); k.addColorStop(1, 'rgba(92,128,46,0)'); gt.fillStyle = k; gt.fillRect(x - R, y - R, R * 2, R * 2); } }
    { const LS = HAL[1] - HAL[0] + 700, hs = YF - YB, c = Z.toile(LS * 0.6, hs * 0.6), g = c.getContext('2d'); g.scale(0.6, 0.6);
      for (let y = 0; y < hs; y += 1.6) { const v = y / hs, z = 1 / (0.42 + 0.58 * v), ty = mod((z - 1) * 2.1 * TL + 5000 * TL, TL), e = 0.98 / z; for (let x = LS / 2 - Math.ceil(LS / 2 / (TL * e)) * TL * e; x < LS; x += TL * e) g.drawImage(tu, 0, ty, TL, 2, x, y, TL * e + 0.6, 2.2); }
      let gr = g.createRadialGradient(LS / 2, 40, 0, LS / 2, 60, LS * 0.5); gr.addColorStop(0, 'rgba(210,240,226,0.3)'); gr.addColorStop(0.4, 'rgba(60,100,98,0)'); gr.addColorStop(1, 'rgba(4,12,14,0.72)'); g.fillStyle = gr; g.fillRect(0, 0, LS, hs);
      g.globalCompositeOperation = 'destination-in'; gr = g.createLinearGradient(0, 0, LS, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.07, 'rgba(0,0,0,1)'); gr.addColorStop(0.93, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, LS, hs);
      SOLP = { c, LS, hs }; }
    // ---- le sanctuaire : l'arche et les anges sur leur terrasse, noyés de lierre, de mousse et de fleurs
    PRES = calque(1, (g, L, xc, Y) => {
      const F = 'brightness(0.74) saturate(0.72)', yb = Y(YB + 22);
      imgT(g, 'arche pierre', xc, yb, 1220, { f: F }); g.globalCompositeOperation = 'source-over';
      for (const c of [-1, 1]) {
        imgT(g, c < 0 ? 'ruine arche mousse' : 'ruine arche ocre', xc + c * 1520, yb + 14, 800, { m: c > 0, f: 'brightness(0.62) saturate(0.6)' });
        imgT(g, 'pierre carree', xc + c * 860, yb + 22, 158, { w: 330, f: 'brightness(0.62) saturate(0.6)' }); imgT(g, 'pierre plate', xc + c * 860, yb - 108, 54, { w: 372, f: 'brightness(0.7) saturate(0.4)' }); imgT(g, c < 0 ? 'statue ange 02' : 'statue ange 01', xc + c * 860, yb - 138, 680, { m: c > 0, f: 'brightness(0.86) saturate(0.7)' });
        imgT(g, 'lierre 02', xc + c * 470, yb - 1130, -360, { w: 520, m: c > 0, f: 'brightness(0.62)' }); imgT(g, 'lierre 05', xc + c * 560, yb - 940, -520, { w: 330, m: c < 0, f: 'brightness(0.7)' }); imgT(g, 'lierre 01', xc + c * 130, yb - 1210, -330, { w: 480, m: c > 0, f: 'brightness(0.66)' });
        imgT(g, 'touffe mousse', xc + c * 960, yb - 140, 62, { f: 'brightness(0.7)' }); imgT(g, 'lierre 08', xc + c * 870, yb - 150, -110, { w: 380, m: c > 0, f: 'brightness(0.62)' });
        imgT(g, 'lierre 01', xc + c * 1560, yb - 700, -330, { w: 560, m: c > 0, f: 'brightness(0.55)' });
        const J = [[620, 150, 'fougere 03'], [700, 90, 'roche fleurs'], [1010, 160, 'fougere touffe 01'], [1080, 120, 'roche mousse 03'], [1170, 210, 'fougere 02'], [1290, 170, 'buisson 05'], [1400, 130, 'roche fleurs'], [1500, 190, 'roche mousse 04'], [1640, 230, 'fougere 03'], [1780, 260, 'roche cave 08'], [1900, 330, 'roche cave 03'], [505, 90, 'touffe mousse'], [960, 80, 'touffe mousse'], [760, 74, 'touffe mousse'], [860, 60, 'touffe mousse'], [680, 120, 'fougere touffe 01'], [1340, 80, 'roche champignons']];
        for (const [dx, hh, n] of J) imgT(g, n, xc + c * (dx + 14 * Math.sin(dx)), yb + 26 + (dx % 7) * 3, hh, { m: (dx % 2 === 0) === (c > 0), f: /cave|pic/.test(n) ? 'brightness(0.5) saturate(0.6)' : 'brightness(0.72) saturate(0.85)' });
      }
      // la lumière de la trouée, posée sur les pierres
      g.globalCompositeOperation = 'source-atop'; let gr = g.createRadialGradient(xc, Y(-240), 80, xc, Y(100), 1900); gr.addColorStop(0, 'rgba(236,246,214,0.34)'); gr.addColorStop(0.35, 'rgba(120,170,164,0.12)'); gr.addColorStop(1, 'rgba(4,14,18,0.74)'); g.fillStyle = gr; g.fillRect(0, 0, L, HB); g.globalCompositeOperation = 'source-over';
    });
    // ---- les herbes et les pierres au bord du dallage, devant elle quand elle est au fond : non, à ses pieds
  }
  const visSalle = () => N.vis(HAL[0] - 1500, HAL[1] + 1500);
  X.salleLoin = function () {   // entre le deuxième et le troisième plan de roche
    if (!visSalle()) return; preparerSalle(); const x = rv(FON.x, 0.5) - LOIN.L / 2; ctx.drawImage(LOIN.c, x, cam.sy(HAUT), LOIN.L, HB);
  };
  let RAI = null;
  X.faisceau = function (force) {   // la lumière qui tombe de la trouée sur la fontaine
    if (!visSalle()) return; const xc = cam.sx(FON.x), top = cam.sy(-240), bas = cam.sy(YB + 120); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (!RAI) { RAI = Z.toile(96, 256); const g = RAI.getContext('2d'), im = g.createImageData(96, 256), d = im.data; for (let y = 0; y < 256; y++) for (let x = 0; x < 96; x++) { const u = (x - 48) / 48, v = y / 255, a = Math.exp(-u * u * 4.2) * Math.min(1, v / 0.1) * Math.pow(1 - v, 1.1), k = (y * 96 + x) * 4; d[k] = 236; d[k + 1] = 244; d[k + 2] = 206; d[k + 3] = 255 * a; } g.putImageData(im, 0, 0); }
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, w = 250 + 90 * Math.sin(i * 2.4), a = (0.15 + 0.06 * Math.sin(N.temps * 0.45 + i * 1.7)) * (1 - 0.35 * Math.abs(u)) * force, xh = xc + 60 + u * 260, xb = xc - 60 + u * 620; ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.transform(1, 0, (xb - xh) / (bas - top), 1, xh - top * (xb - xh) / (bas - top), 0); ctx.drawImage(RAI, -w / 2, top, w, bas - top); ctx.restore(); }
    ctx.restore(); LUM.ajouter(xc * cam.z, cam.sy(SOL - 700) * cam.z, 3000 * cam.z, 0.62 * force, 'rgba(210,240,215,0.06)'); LUM.ajouter(xc * cam.z, cam.sy(SOL - 160) * cam.z, 2300 * cam.z, 0.5 * force, 'rgba(170,225,220,0.05)');
  };
  X.sallePres = function () { if (!visSalle()) return; preparerSalle(); ctx.drawImage(PRES.c, cam.sx(FON.x) - PRES.L / 2, cam.sy(HAUT), PRES.L, HB); };
  const BORD = []; { const rb = hasard(3737); for (let x = HAL[0] - 240; x < HAL[1] + 240; x += 260 + rb() * 420) { const n = 2 + Math.floor(rb() * 4); for (let i = 0; i < n; i++) { const g = rb(), nom = g < 0.42 ? 'touffe mousse' : g < 0.6 ? 'roche fleurs' : g < 0.74 ? 'fougere 03' : g < 0.88 ? 'fougere touffe 01' : 'roche mousse 03'; BORD.push({ x: x + (rb() - 0.5) * 230, n: nom, hh: (nom === 'touffe mousse' ? 44 : 70) + rb() * 40, dy: 26 + rb() * 22, m: rb() < 0.5 }); } } BORD.sort((a, b) => a.dy - b.dy); }
  X.nuit = function (k) { if (k < 0.01 || !visSalle()) return; ctx.fillStyle = `rgba(3,12,20,${(0.72 * k).toFixed(3)})`; ctx.fillRect(0, cam.sy(HAUT) - 400, W / cam.z, cam.sy(YB) - cam.sy(HAUT) + 400); };
  X.salleSol = function () {
    if (!visSalle()) return; preparerSalle(); const x = cam.sx(FON.x) - SOLP.LS / 2; ctx.drawImage(SOLP.c, x, cam.sy(YB), SOLP.LS, SOLP.hs);
    // le devant du dallage : une marche usée, mangée par la mousse et les herbes
    const xa = x + SOLP.LS * 0.05, xb = x + SOLP.LS * 0.95; let g = ctx.createLinearGradient(0, cam.sy(YF) - 6, 0, cam.sy(YF) + 54); g.addColorStop(0, 'rgba(150,168,150,0.25)'); g.addColorStop(0.1, 'rgba(58,70,60,0.95)'); g.addColorStop(0.2, 'rgba(38,48,42,0.95)'); g.addColorStop(0.6, 'rgba(18,28,26,0.95)'); g.addColorStop(1, 'rgba(8,12,12,0)'); ctx.fillStyle = g; ctx.fillRect(xa, cam.sy(YF) - 6, xb - xa, 60);
    for (const e of BORD) if (N.vis(e.x - 200, e.x + 200)) N.poser(e.n, e.x, YF + e.dy, e.hh, { sombre: 0.3, miroir: e.m });
    for (const [xe, c] of [[HAL[0] - 330, 1], [HAL[1] + 330, -1]]) { for (const [dx, n, h2, dy] of [[-40, 'pic rocheux', 760, 30], [110, 'roche cave 02', 560, 34], [-210, 'roche cave 05', 620, 36], [230, 'roche cave 08', 330, 50]]) N.poser(n, xe + c * dx, SOL + dy, h2, { sombre: 0.5, miroir: (dx > 0) === (c > 0) }); N.poser('roche cave 12', xe - c * 60, SOL + 70, 330, { sombre: 0.45, miroir: c < 0 }); N.poser('roche mousse 04', xe + c * 150, SOL + 74, 170, { sombre: 0.3, miroir: c < 0 }); N.poser('fougere 03', xe + c * 260, SOL + 70, 150, { sombre: 0.25 }); }
  };
  const DESSOUS = {};
  X.sousSol = function () {
    const bas = cam.y + H / cam.z + 40; if (bas < SOL + 200) return; const cx = cam.x + W / cam.z / 2, nom = cx > VEG.x0 ? 'sol humide' : cx > MINE.x0 && cx < MINE.x1 ? 'sol mine' : 'sol caverne', S0 = N.IMG[nom]; if (!S0) return;
    if (!DESSOUS[nom]) { const c = Z.toile(S0.width, 520), g = c.getContext('2d'), h1 = 180; for (let y = 0, k = 0; y < 520; y += h1, k++) { g.save(); if (k % 2) { g.translate(0, y); } else { g.translate(0, y + h1); g.scale(1, -1); } g.drawImage(S0, 0, S0.height - h1, S0.width, h1, 0, 0, S0.width, h1); g.restore(); } const gr = g.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, 'rgba(6,5,7,0.1)'); gr.addColorStop(0.4, 'rgba(6,5,7,0.72)'); gr.addColorStop(1, 'rgba(6,5,7,1)'); g.fillStyle = gr; g.fillRect(0, 0, c.width, 520); DESSOUS[nom] = c; }
    const c = DESSOUS[nom], y = cam.sy(SOL - 150 + S0.height - 2); ctx.fillStyle = '#060507'; ctx.fillRect(-20, y + 500, W / cam.z + 40, 1400); for (let x = Math.floor(cam.x / c.width) * c.width; x < cam.x + W / cam.z; x += c.width) ctx.drawImage(c, cam.sx(x), y);
  };
  X.YB = YB; X.YF = YF;
  return X;
};
