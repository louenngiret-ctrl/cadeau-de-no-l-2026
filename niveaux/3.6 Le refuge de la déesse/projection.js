/* =====================================================================
   NIVEAU 3.6 · la projection de la déesse Romanus
   Une vraie marionnette : les pièces détourées de Louenn (marionnettes/romanus projection), articulées sur leurs
   pivots ; la jupe, les manches et la tresse sont souples (bandes décalées par une onde qui descend).
   Elle est dessinée à part, puis passée en lumière : lignes de balayage, parasites, halo, faisceau de la stèle.
     N.D.apparaitre(d)  N.D.disparaitre(d)  N.D.geste('analyse')  N.D.tourner('face' | 'profil', sens)
     N.D.dessiner(ctx, sx, sy, k)           sx, sy : du monde vers l'écran ; k : échelle de l'écran
   ===================================================================== */
'use strict';
N35.creations.push(async function () {
  const N = N35, { W, H, cl, lerp } = J2D, { doux, tresDoux, sortie } = N, PI = Math.PI, DEG = PI / 180, P = window.PROJECTION_ROMANUS, IM = {}, sin = Math.sin;
  await Promise.all(Object.entries(P.images).map(([k, u]) => new Promise((ok, non) => { const i = new Image(); i.onload = () => { IM[k] = i; ok(); }; i.onerror = non; i.src = u; })));
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const Q = 0.78, OW = 900, OH = 1080, OX = OW / 2, OY = 1010;           // la toile où elle est montée : Q pixels par unité ; OX, OY = le bas de sa robe
  const VUES = {}; for (const [v, V] of Object.entries(P.rig.vues)) {
    const parts = {}; for (const p of V.parties) { const im = IM[p.image.replace(/^.*\//, '').replace('.webp', '')] || IM[v + ' ' + p.id], c = toile(p.w * Q, p.h * Q); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); parts[p.id] = Object.assign({}, p, { im: c }); if (p.souple) parts[p.id].tmp = toile(c.width + 160, c.height); }
    VUES[v] = { V, parts, ordre: Object.values(parts).sort((a, b) => a.z - b.z) };
  }
  const O = toile(OW, OH), g = O.getContext('2d'), O2 = toile(OW, OH), g2 = O2.getContext('2d'), LU = toile(OW / 6, OH / 6), gl = LU.getContext('2d');
  const LIGNES = toile(4, 5); { const q = LIGNES.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 4, 2); } const motif = g2.createPattern(LIGNES, 'repeat');
  // ------------------------------------------------------------ les poses : des écarts par rapport au repos (degrés, unités)
  const G = {
    repos: {}, face: { tete: -2 }, profil: { tete: 1 },
    analyse: { vue: 'face', tete: -5, brasG: -20, mainG: 14, orbe: 1 },
    severe: { vue: 'face', tete: 0, teteY: -5, brasD: 3, brasG: 5, orbe: 0.2, frappe: 1 },
    emue: { tete: 7, teteY: 4, brasG: -9, mainG: 8, orbe: 0.5, buste: 1 },
    regret: { tete: 10, teteY: 9, buste: 2, brasG: 6, orbe: 0.15, force: 0.74 },
    proche: { vue: 'profil', tete: 4, teteY: 3, buste: 2.4, orbe: 0.5 },
    raconte: { vue: 'face', tete: -5, brasG: -27, mainG: 20, orbe: 0.8, balance: 1 },
    medaillon: { vue: 'face', tete: 4, brasG: -34, mainG: 27, orbe: 1.3, anneau: 1 },
    effacement: { vue: 'face', tete: -3, teteY: 2, brasG: 4, orbe: 0.3, force: 0.86 },
    montre: { vue: 'face', tete: 8, brasG: -46, mainG: 30, orbe: 1.2, buste: 1.2, chemin: 1 },
    douce: { vue: 'face', tete: -7, brasG: -14, mainG: 12, orbe: 0.7, balance: 0.6 },
    salut: { vue: 'profil', tete: 15, teteY: 7, buste: 5, orbe: 0.6 },
    benit: { vue: 'face', tete: 2, teteY: -4, brasG: -40, mainG: 30, brasD: 9, mainDY: -36, orbe: 1.6, pluie: 1, force: 1.12 },
    faiblit: { vue: 'face', tete: 5, brasG: -8, mainG: 6, orbe: 0.3, force: 0.66 },
    gloire: { tete: -2, teteY: -10, brasD: -13, brasG: -36, mainG: 30, mainD: 6, orbe: 2.0, pluie: 1, force: 1.22 },
    dernier: { vue: 'face', tete: -9, teteY: -3, brasG: -6, orbe: 0.2, force: 0.52 },
  };
  const CLES = ['tete', 'teteY', 'buste', 'brasD', 'brasG', 'mainD', 'mainG', 'mainDY', 'orbe', 'anneau', 'chemin', 'pluie', 'balance'], RAIDE = { tete: 5.5, teteY: 5.5, buste: 4, brasD: 5, brasG: 4.6, mainG: 3.6, mainD: 4, mainDY: 6, orbe: 3.2, anneau: 2.4, chemin: 2, pluie: 2, balance: 2 };
  const D = (N.D = { visible: false, x: 0, y: 0, ech: 0.62, vue: 'face', sens: 1, pli: 1, vueA: 'face', sensA: 1, t: 0, r: 0, rC: 0, rV: 1, bas: 0, force: 0, forceC: 1, voix: 0, voixC: 0, parasite: 0, pose: {}, vit: {}, but: {}, nom: 'repos', foule: 0, fouleC: 0, presence: 0, presenceC: 0, echC: 0.62, echV: 1.2, haut: 0, hautC: 0, traine: 0, ax: 0, grains: [], lentille: null });
  for (const k of CLES) D.pose[k] = D.vit[k] = 0;
  D.deFace = false; D.geste = (n, o) => { const q = G[n] || G.repos; D.nom = n; D.but = q; D.forceC = q.force === undefined ? 1 : q.force; if (!(o && o.vue === false)) { if (D.deFace) D.tourner('face', 1); else D.tourner('profil', -1); } if (q.frappe) D.tFrappe = 0.0001; };
  D.tourner = (v, s) => { s = v === 'profil' ? s || -1 : 1; if (v === D.vue && s === D.sens) return; D.vueA = D.vue; D.sensA = D.sens; D.vue = v; D.sens = s; D.pli = 0; };
  D.apparaitre = (d) => { D.visible = true; D.r = 0; D.rC = 1; D.rV = 1 / d; D.sensR = 1; D.force = 0.4; D.parasite = 1; };
  D.disparaitre = (d) => { D.rC = 0; D.rV = 1 / d; D.sensR = -1; D.parasite = 0.6; };
  // ------------------------------------------------------------ montage
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]], T = (x, y) => [1, 0, 0, 1, x, y], R = (a) => { const c = Math.cos(a * DEG), s = sin(a * DEG); return [c, s, -s, c, 0, 0]; };
  function angles(v) {
    const p = D.pose, t = D.t, b = p.balance, r = sin(t * 1.25), pr = { buste: { rot: p.buste * (v === 'profil' ? 1.35 : 1) + 0.6 * sin(t * 0.7) + D.voix * 0.5 * sin(t * 4.3), y: -2.6 * r }, tete: { rot: p.tete + 1.1 * sin(t * 0.8 + 1) + D.voix * 1.0 * sin(t * 7.3), y: p.teteY - 1.0 * r + D.voix * 1.6 * sin(t * 9.1) }, tresse: { rot: -p.tete * 0.6 + 1.6 * sin(t * 1.1) + D.traine * 5 } };
    if (v === 'face') Object.assign(pr, { 'bras D': { rot: p.brasD + 0.9 * sin(t * 0.9 + 2) }, 'main D': { rot: -p.brasD * 0.8 + p.mainD - 0.7 * sin(t * 0.9 + 1.4), y: p.mainDY - 1.5 * r }, 'bras G': { rot: p.brasG + 1.6 * sin(t * 0.95 + 0.6) + b * 6 * sin(t * 0.85) }, 'main G': { rot: p.mainG * 0.9 - 1.2 * sin(t * 0.95) - b * 4 * sin(t * 0.85 - 0.5) }, 'pied D': { rot: 1.8 * sin(t * 1.0 + 0.5), y: 3 * sin(t * 1.25 - 0.6) }, 'pied G': { rot: -1.8 * sin(t * 1.0), y: 3 * sin(t * 1.25 - 0.9) } });
    else Object.assign(pr, { 'main D': { rot: p.brasD * 0.4 + 0.8 * sin(t * 0.9), y: p.mainDY * 0.6 }, 'avant bras G': { rot: p.brasG * 0.55 + 2.6 * sin(t * 0.95) - 2 + b * 7 * sin(t * 0.85) + D.voix * 2.2 * sin(t * 5.1) }, 'main G': { rot: -p.brasG * 0.36 - 2.4 * sin(t * 0.95) + 2 - b * 5 * sin(t * 0.85 - 0.6) }, pieds: { rot: 2.2 * sin(t * 1.0), y: 3 * sin(t * 1.25 - 0.6) } });
    return pr;
  }
  /** Pièce souple : bandes de 3 pixels, décalées par une onde qui descend et grandit */
  function souplesse(p, sens) {
    const w = p.im.width, h = p.im.height, c = p.tmp, q = c.getContext('2d'), t = D.t, k = p.id === 'jupe' ? 13 : p.id === 'tresse' ? 7 : 8, debut = p.souple === 2 ? 0.34 : 0.04, long = p.id === 'jupe' ? 3.1 : 2.4, ph = p.z * 0.37 + (p.id.endsWith('G') ? 1.7 : 0); q.clearRect(0, 0, c.width, h);
    for (let y = 0; y < h; y += 3) { const v = y / h, u = Math.max(0, (v - debut) / (1 - debut)), a = Math.pow(u, 1.45), dx = 80 + a * (k * sin(t * 1.55 - v * long + ph) + k * 0.42 * sin(t * 2.7 - v * long * 2.1 + ph * 2) + D.traine * 46 * sens), l = 1 + (p.id === 'jupe' ? a * 0.055 * sin(t * 1.15 - v * 2 + 1) : 0); q.drawImage(p.im, 0, y, w, Math.min(3, h - y), dx + w * (1 - l) / 2, y, w * l, Math.min(3, h - y)); }
    return c;
  }
  D.points = {};
  function monter(v, sens, sx) {   // sens : -1 = retournée ; sx : largeur pendant le pli
    const VV = VUES[v], V = VV.V, A = angles(v), M = {}, base = [Q * sens * sx, 0, 0, Q, OX, OY], ras = [V.centre, 1213]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, OW, OH);
    const mat = (id) => { if (M[id]) return M[id]; const p = VV.parts[id], pp = p.parent === 'racine' ? ras : VV.parts[p.parent].pivot, W0 = p.parent === 'racine' ? base : mat(p.parent), a = A[id] || {}; return (M[id] = mul(mul(W0, T(p.pivot[0] - pp[0], p.pivot[1] - pp[1] + (a.y || 0))), R((a.rot || 0) + (p.rot0 || 0)))); };
    for (const p of VV.ordre) { const m = mul(mat(p.id), T(p.x - p.pivot[0], p.y - p.pivot[1])); g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); if (p.souple) g.drawImage(souplesse(p, sens), -80 / Q, 0, (p.im.width + 160) / Q, p.h); else g.drawImage(p.im, 0, 0, p.w, p.h); }
    const pt = (id, x, y) => { const p = VV.parts[id], m = mat(id); x -= p.pivot[0]; y -= p.pivot[1]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
    if (v === 'face') D.points = { tete: pt('tete', 2374, 300), orbe: pt('main G', 2612, 562), sceptre: pt('main D', 2140, 372), cou: pt('buste', 2377, 430) }; else D.points = { tete: pt('tete', 2966, 300), orbe: pt('main G', 3130, 528), sceptre: pt('main D', 3060, 372), cou: pt('buste', 2950, 430) };
  }
  // ------------------------------------------------------------ mise à jour
  D.maj = (dt) => {
    if (!D.visible) return; D.t += dt; const p = D.pose; for (const k of CLES) { const w = RAIDE[k], c = D.but[k] || 0, a = w * w * (c - p[k]) - 2 * w * 0.82 * D.vit[k]; D.vit[k] += a * dt; p[k] += D.vit[k] * dt; }
    if (D.pli < 1) D.pli = Math.min(1, D.pli + dt / 0.42); D.r += Math.sign(D.rC - D.r) * Math.min(Math.abs(D.rC - D.r), D.rV * dt); D.force = lerp(D.force, D.forceC, cl(dt * 2.2, 0, 1)); D.voix = lerp(D.voix, D.voixC, cl(dt * 14, 0, 1)); D.voixC *= Math.exp(-dt * 7); D.parasite = Math.max(0, D.parasite - dt * 0.8); D.foule = lerp(D.foule, D.fouleC, cl(dt * 1.6, 0, 1)); D.presence += (D.presenceC - D.presence) * cl(dt * 1.5, 0, 1); D.ech += (D.echC - D.ech) * cl(dt * D.echV, 0, 1); D.haut += (D.hautC - D.haut) * cl(dt * D.echV, 0, 1);
    D.traine = lerp(D.traine, cl(((D.xA === undefined ? D.x : D.xA) - D.x) / Math.max(dt, 1e-3) * 0.004 + (D.pli < 1 ? sin(D.pli * PI) * 0.5 : 0), -1, 1), cl(dt * 3, 0, 1)); D.xA = D.x; if (D.tFrappe) { D.tFrappe += dt; if (D.tFrappe > 1.6) D.tFrappe = 0; const u = D.tFrappe; p.mainDY = u < 0.42 ? -34 * doux(u / 0.42) : u < 0.54 ? -34 * (1 - (u - 0.42) / 0.12) : 0; D.vit.mainDY = 0; if (u >= 0.54 && u - dt < 0.54) { D.choc = 0.001; N.bruit('onde', 0.5, 0.8); if (N.secouer2D) N.secouer2D(0.35); } }
    if (D.choc) { D.choc += dt; if (D.choc > 1.4) D.choc = 0; }
    // grains de lumière : ils montent d'elle ; au moment où elle paraît ou s'efface, ils viennent ou partent en nombre
    const n = (D.r > 0.02 ? 16 : 0) + (D.r > 0 && D.r < 1 ? 150 : 0) + D.pose.pluie * 40; D.reste = (D.reste || 0) + n * dt; while (D.reste > 1) { D.reste--; const bord = D.r < 1, yv = bord ? lerp(-60, 1130, D.r) + (Math.random() - 0.5) * 150 : Math.random() * 1190; D.grains.push({ x: (Math.random() - 0.5) * (bord ? 420 : 520), y: -yv, vx: (Math.random() - 0.5) * 40, vy: -(20 + Math.random() * 70) * (D.sensR < 0 ? 1.8 : 1), t: 0, d: 1.2 + Math.random() * 1.8, r: 1 + Math.random() * 2.6 }); }
    for (const q of D.grains) { q.t += dt; q.x += (q.vx + 14 * sin(D.t * 2 + q.y * 0.02)) * dt; q.y += q.vy * dt; } D.grains = D.grains.filter(q => q.t < q.d); if (D.rC === 0 && D.r <= 0 && !D.grains.length) D.visible = false;
  };
  const LUEUR = (() => { const c = toile(128, 128), q = c.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,130,1)'); r.addColorStop(0.35, 'rgba(255,176,70,.42)'); r.addColorStop(1, 'rgba(255,140,40,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return c; })();
  D.lueur = (c, x, y, r, a) => { if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(LUEUR, x - r, y - r, 2 * r, 2 * r); };
  // ------------------------------------------------------------ une silhouette de lumière (le peuple d'il y a mille ans)
  const FORMES = [   // une femme en robe, un homme en manteau, un enfant, une voyageuse encapuchonnée
    (q) => { q.arc(0, -93, 8.5, 0, 7); q.moveTo(-3, -86); q.bezierCurveTo(-5, -80, -15, -80, -16, -72); q.bezierCurveTo(-18, -60, -19, -50, -17, -40); q.lineTo(-13, -41); q.lineTo(-11, -58); q.bezierCurveTo(-9, -46, -22, -18, -25, 0); q.quadraticCurveTo(0, 5, 25, 0); q.bezierCurveTo(22, -18, 9, -46, 11, -58); q.lineTo(13, -41); q.lineTo(17, -40); q.bezierCurveTo(19, -50, 18, -60, 16, -72); q.bezierCurveTo(15, -80, 5, -80, 3, -86); q.closePath(); },
    (q) => { q.arc(0, -98, 8.5, 0, 7); q.moveTo(-4, -91); q.bezierCurveTo(-6, -85, -19, -86, -20, -76); q.lineTo(-22, -42); q.lineTo(-17, -42); q.lineTo(-14, -62); q.lineTo(-16, -22); q.lineTo(-12, 0); q.lineTo(-3, 0); q.lineTo(-1, -30); q.lineTo(1, -30); q.lineTo(3, 0); q.lineTo(12, 0); q.lineTo(16, -22); q.lineTo(14, -62); q.lineTo(17, -42); q.lineTo(22, -42); q.lineTo(20, -76); q.bezierCurveTo(19, -86, 6, -85, 4, -91); q.closePath(); },
    (q) => { q.arc(0, -56, 7.5, 0, 7); q.moveTo(-3, -50); q.bezierCurveTo(-4, -46, -10, -46, -11, -40); q.lineTo(-13, -22); q.lineTo(-9, -22); q.lineTo(-8, -32); q.lineTo(-12, -10); q.lineTo(-6, -10); q.lineTo(-5, 0); q.lineTo(5, 0); q.lineTo(6, -10); q.lineTo(12, -10); q.lineTo(8, -32); q.lineTo(9, -22); q.lineTo(13, -22); q.lineTo(11, -40); q.bezierCurveTo(10, -46, 4, -46, 3, -50); q.closePath(); },
    (q) => { q.moveTo(0, -106); q.bezierCurveTo(-13, -104, -12, -88, -14, -82); q.bezierCurveTo(-24, -74, -24, -30, -27, 0); q.quadraticCurveTo(0, 5, 27, 0); q.bezierCurveTo(24, -30, 24, -74, 14, -82); q.bezierCurveTo(12, -88, 13, -104, 0, -106); q.closePath(); }];
  function foule(c, x, y, k) { const a = D.foule; if (a < 0.01 && !D.fouleC) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const cote = i % 2 ? 1 : -1, d = 235 + Math.floor(i / 2) * 104 + (i * 37 % 41), X = x + cote * d * k, u = cl(a * 1.7 - (i * 0.618 % 1) * 0.7, 0, 1), ech = k * (2.35 - (d - 235) * 0.0009) * [1, 1.04, 1.0, 1.02][i % 4], s = D.fouleC ? 0 : 1 - u; if (u <= 0.01) continue; c.save(); c.translate(X + s * 40 * cote + 3 * k * sin(D.t * 0.9 + i), y - (14 + 10 * sin(i * 2.1)) * k - s * 70 * k); c.scale(ech, ech * (1 + s * 0.4)); const q = c.createLinearGradient(0, -110, 0, 0); q.addColorStop(0, `rgba(255,214,140,${0.50 * u})`); q.addColorStop(0.55, `rgba(255,190,100,${0.22 * u})`); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.beginPath(); FORMES[(i * 3 + (i >> 2)) % 4](c); c.fill(); c.restore(); if (s > 0.05) for (let j = 0; j < 5; j++) D.lueur(c, X + (j * 22 - 44) * k + s * 90 * cote * k, y - (50 + j * 40 + s * 190) * k, 10 * k, 0.7 * u); } c.restore(); }
  function anneauRunes(c, x, y, r, a, t, n) { c.save(); c.translate(x, y); c.scale(1, 0.26); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,206,120,${a})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, r * 0.86, 0, 7); c.stroke(); c.rotate(t); c.lineWidth = 3.4; for (let i = 0; i < n; i++) { c.rotate(PI * 2 / n); c.beginPath(); const l = i % 3 === 0 ? 0.90 : 0.945; c.moveTo(r * l, 0); c.lineTo(r * 0.99, 0); if (i % 3 === 0) { c.moveTo(r * 0.93, -9); c.lineTo(r * 0.96, 0); c.lineTo(r * 0.93, 9); } c.stroke(); } c.restore(); }
  /** Sa gloire, à l'apparition : un soleil dressé, trois cercles de runes debout, des croissants qui tournent, une colonne de lumière */
  function gloire(c, x, y, u, a, t) {
    if (a < 0.01) return; c.save(); c.globalCompositeOperation = 'lighter'; const col = c.createLinearGradient(x - 330 * u, 0, x + 330 * u, 0); col.addColorStop(0, 'rgba(255,190,96,0)'); col.addColorStop(0.5, `rgba(255,214,140,${0.26 * a})`); col.addColorStop(1, 'rgba(255,190,96,0)'); c.fillStyle = col; c.fillRect(x - 330 * u, 0, 660 * u, y + 700 * u);
    c.translate(x, y); const R = 330 * u, q = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 2.4); q.addColorStop(0, `rgba(255,236,180,${0.55 * a})`); q.addColorStop(0.35, `rgba(255,190,96,${0.26 * a})`); q.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R * 2.4, 0, 7); c.fill();
    for (let i = 0; i < 36; i++) { c.save(); c.rotate(i * PI / 18 + t * 0.045 * (i % 2 ? 1 : -0.6)); const l = R * (i % 2 ? 1.75 : 2.35) * (0.9 + 0.1 * sin(t * 1.3 + i * 1.9)), w = R * (i % 2 ? 0.05 : 0.08), g3 = c.createLinearGradient(0, -R * 1.02, 0, -l); g3.addColorStop(0, `rgba(255,224,150,${0.42 * a})`); g3.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = g3; c.beginPath(); c.moveTo(-w * 0.4, -R * 1.02); c.lineTo(-w, -l); c.lineTo(w, -l); c.lineTo(w * 0.4, -R * 1.02); c.fill(); c.restore(); }
    for (const [r2, v, n, l] of [[1.0, 0.10, 48, 4], [1.22, -0.07, 60, 2.4], [1.52, 0.045, 72, 1.6]]) { c.save(); c.rotate(t * v); c.strokeStyle = `rgba(255,216,136,${0.62 * a})`; c.lineWidth = l * u; c.beginPath(); c.arc(0, 0, R * r2, 0, 7); c.stroke(); c.lineWidth = 2.6 * u; for (let i = 0; i < n; i++) { c.rotate(PI * 2 / n); const h = (i * 7919 % 13) / 13, A = R * r2 + 9 * u, B = A + (10 + 14 * h) * u; c.beginPath(); c.moveTo(0, -A); c.lineTo(0, -B); if (h > 0.4) { c.moveTo(-6 * u, -(A + B) / 2); c.lineTo(6 * u, -(A + B) / 2 - 5 * u * h); } if (h > 0.75) c.arc(0, -B - 4 * u, 4 * u, 0, 7); c.stroke(); } c.restore(); }
    for (let i = 0; i < 6; i++) { c.save(); c.rotate(t * 0.12 + i * PI / 3); c.translate(0, -R * 1.37); c.rotate(PI / 2); const s = (i % 2 ? 26 : 34) * u; c.fillStyle = `rgba(255,232,170,${0.85 * a})`; c.beginPath(); if (i % 2) { c.arc(0, 0, s * 0.5, 0, 7); } else { c.arc(0, 0, s, 0.9, 5.38); c.arc(s * 0.42, 0, s * 0.80, 5.02, 1.26, true); } c.fill(); c.restore(); } c.restore();
  }
  // ------------------------------------------------------------ dessin ; (x, y) écran du sol sous elle, k : pixels écran par pixel du monde
  D.dessiner = (c, x, y, k) => {
    if (!D.visible) return; const e = D.ech * k / Q, t = D.t, u = D.pli, f = cl(D.force * (0.94 + 0.04 * sin(t * 11.3) + 0.03 * sin(t * 23.7)) * (D.parasite > 0.02 && sin(t * 61) > 0.55 ? 0.55 : 1), 0, 1.3), vole = (30 + D.haut) * k + 9 * k * sin(t * 1.05), r = D.r, vis = u < 0.5 ? D.vueA : D.vue, se = u < 0.5 ? D.sensA : D.sens, pl = Math.max(0.05, Math.abs(Math.cos(u * PI))); monter(vis, se, u >= 1 ? 1 : pl);
    const yb = y - vole, pt = (q) => [x + (q[0] - OX) * e, yb + (q[1] - OY) * e]; D.ecran = {}; for (const n in D.points) D.ecran[n] = pt(D.points[n]); D.ecran.k = e * Q;
    // la lumière : lignes de balayage qui montent, bord d'apparition, parasites
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1; g2.clearRect(0, 0, OW, OH);
    const gl0 = D.parasite * 0.7 + (sin(t * 0.83) > 0.985 ? 0.5 : 0); if (gl0 > 0.05) { let Y = 0; while (Y < OH) { const h = 14 + Math.random() * 90, dx = Math.random() < 0.34 ? (Math.random() - 0.5) * 60 * gl0 : 0; g2.drawImage(O, 0, Y, OW, Math.min(h, OH - Y), dx, Y, OW, Math.min(h, OH - Y)); Y += h; } } else g2.drawImage(O, 0, 0);
    g2.globalCompositeOperation = 'destination-out'; g2.globalAlpha = 0.20; g2.save(); g2.translate(0, -(t * 16) % 5); g2.fillStyle = motif; g2.fillRect(0, 0, OW, OH + 8); g2.restore(); g2.globalAlpha = 1;
    { const yB = ((t * 0.17) % 1.25) * OH * 1.0, q = g2.createLinearGradient(0, OH - yB - 60, 0, OH - yB + 60); q.addColorStop(0, 'rgba(255,240,200,0)'); q.addColorStop(0.5, 'rgba(255,244,214,.34)'); q.addColorStop(1, 'rgba(255,240,200,0)'); g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = q; g2.fillRect(0, OH - yB - 60, OW, 120); }
    if (r < 1) { const Yr = lerp(OY + 130 * Q, OY - 1090 * Q, r), q = g2.createLinearGradient(0, Yr - 70, 0, Yr + 70); g2.globalCompositeOperation = 'destination-in'; q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g2.fillStyle = q; g2.fillRect(0, 0, OW, OH); }
    gl.globalCompositeOperation = 'copy'; gl.imageSmoothingEnabled = true; gl.drawImage(O2, 0, 0, LU.width, LU.height);
    const L = OW * e, HH = OH * e, X0 = x - OX * e, Y0 = yb - OY * e; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter';
    // faisceau venu de la lentille de la stèle
    if (D.lentille && r > 0) { const [lx, ly] = D.lentille, a = 0.22 * f * Math.min(1, r * 3), hautY = yb - lerp(0, 1090, r) * e * Q, basY = yb + 90 * e * Q, q = c.createLinearGradient(lx, 0, x + 60 * k, 0); q.addColorStop(0, `rgba(255,208,120,${a * 1.7})`); q.addColorStop(0.45, `rgba(255,190,96,${a * 0.5})`); q.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = q; for (let i = 0; i < 3; i++) { const d = i * 0.13 + 0.03 * sin(t * (2 + i) + i); c.globalAlpha = 0.7; c.beginPath(); c.moveTo(lx, ly); c.lineTo(x + 60 * k, lerp(hautY, basY, d)); c.lineTo(x + 60 * k, lerp(hautY, basY, 1 - d)); c.closePath(); c.fill(); } c.globalAlpha = 1; }
    D.lueur(c, x, yb - 520 * e * Q, 760 * e * Q, 0.30 * f * r); c.globalAlpha = 1;
    if (D.presence > 0.01) { const [gx, gy] = D.ecran.cou; gloire(c, lerp(x, gx, 0.6), gy + 10 * k, e * Q, D.presence * f * cl(r * 1.6, 0, 1), t); }
    // le soleil derrière sa tête
    if (r > 0.8) { const [tx, ty] = D.ecran.tete, a = (r - 0.8) * 5 * f; c.save(); c.translate(tx, ty); c.rotate(t * 0.05); for (let i = 0; i < 24; i++) { c.rotate(PI / 12); const l = (i % 2 ? 250 : 350) * (0.92 + 0.08 * sin(t * 1.6 + i * 1.7)) * e * Q, q = c.createLinearGradient(0, 0, 0, -l); q.addColorStop(0, 'rgba(255,196,100,0)'); q.addColorStop(0.38, `rgba(255,206,120,${0.20 * a})`); q.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-l * 0.05, -l); c.lineTo(l * 0.05, -l); c.lineTo(3, 0); c.fill(); } c.restore(); }
    for (const [rr, a, v, n] of [[215, 0.55, 0.22, 36], [285, 0.26, -0.13, 48]]) anneauRunes(c, x, y + 6 * k, rr * k * Math.min(1, r * 2.2), a * f * Math.min(1, r * 2.5), t * v, n);
    c.globalAlpha = 1; foule(c, x, y + 10 * k, k);
    // elle
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = cl(0.90 * f, 0, 1); c.drawImage(O2, X0, Y0, L, HH); c.globalCompositeOperation = 'lighter'; c.globalAlpha = cl(0.05 + 0.20 * D.voix + 0.08 * (1 - r), 0, 1) * f; c.drawImage(O2, X0, Y0, L, HH); c.globalAlpha = cl((0.24 + 0.20 * D.voix + 0.10 * (1 - r)) * f, 0, 1); c.drawImage(LU, X0, Y0, L, HH);
    if (r > 0 && r < 1) { const Yr = yb + lerp(130, -1090, r) * e * Q, q = c.createLinearGradient(x - 300 * k, 0, x + 300 * k, 0); q.addColorStop(0, 'rgba(255,220,150,0)'); q.addColorStop(0.5, 'rgba(255,246,220,.95)'); q.addColorStop(1, 'rgba(255,220,150,0)'); c.globalAlpha = 1; c.fillStyle = q; c.fillRect(x - 300 * k, Yr - 2 * k, 600 * k, 4 * k); D.lueur(c, x, Yr, 260 * k, 0.55); }
    const p = D.pose; if (r > 0.6) { const [ox, oy] = D.ecran.orbe; D.lueur(c, ox, oy, (90 + 60 * p.orbe) * e * Q * (1 + 0.06 * sin(t * 3)), 0.42 * Math.max(0, p.orbe) * f); D.lueur(c, D.ecran.sceptre[0], D.ecran.sceptre[1], 130 * e * Q, 0.22 * f + 0.4 * (D.tFrappe ? 1 - Math.min(1, D.tFrappe) : 0));
      if (p.anneau > 0.02) { c.globalAlpha = p.anneau * f; c.strokeStyle = 'rgba(255,222,150,.95)'; const R0 = 118 * e * Q; c.lineWidth = 3.4 * k; c.save(); c.translate(ox, oy - 30 * e * Q); for (let i = 0; i < 2; i++) { c.save(); c.rotate(t * (i ? -0.5 : 0.35)); c.scale(1, 0.94 + 0.05 * i); c.beginPath(); c.arc(0, 0, R0 * (1 + i * 0.2), 0.25, PI * (i ? 1.75 : 1.9)); c.stroke(); c.restore(); } for (const [i, S] of [[0, 'soleil'], [1, 'etoile']]) { const a = t * 0.7 + i * PI, X = Math.cos(a) * R0 * 1.2, Y = sin(a) * R0 * 1.2, b = 17 * e * Q * 1.5; c.save(); c.translate(X, Y); c.rotate(t); c.fillStyle = 'rgba(255,232,176,.95)'; c.beginPath(); const n = S === 'soleil' ? 12 : 5; for (let j = 0; j < n * 2; j++) { const q = j / (n * 2) * PI * 2 - PI / 2, d = j % 2 ? b * (n === 5 ? 0.42 : 0.62) : b; c.lineTo(Math.cos(q) * d, sin(q) * d); } c.closePath(); c.fill(); c.restore(); D.lueur(c, X, Y, b * 2.4, 0.4); c.globalAlpha = p.anneau * f; } c.restore(); } }
    if (D.choc) { const q = D.choc / 1.4, R0 = 760 * k * sortie(q); c.globalAlpha = (1 - q) * 0.8; c.strokeStyle = 'rgba(255,214,130,1)'; c.lineWidth = 10 * k * (1 - q) + 1; c.beginPath(); c.ellipse(x, y + 8 * k, R0, R0 * 0.2, 0, 0, 7); c.stroke(); }
    for (const q of D.grains) { const a = sin(PI * Math.min(1, q.t / q.d)) * 0.9 * cl(f + 0.2, 0, 1), X = x + q.x * e * Q, Y = yb + q.y * e * Q; D.lueur(c, X, Y, q.r * 5.5 * k, a); }
    c.restore();
  };
  D.tete = () => { if (!D.visible || !D.ecran || D.r < 0.5) return null; const [x, y] = D.ecran.tete; return { x, y, r: 118 * D.ecran.k, devant: true }; };
  N.orateurs.D = { tete: D.tete, parler: (t, o) => { D.enVoix = true; if (o.plan && G[o.plan]) D.geste(o.plan); }, bouche: () => { D.voixC = 0.75 + Math.random() * 0.35; }, finPhrase: () => { D.enVoix = false; }, seTaire: () => { D.enVoix = false; } };
});
