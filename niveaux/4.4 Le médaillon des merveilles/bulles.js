/* =====================================================================
   NIVEAU 4.4 · les bulles
   Chacun garde le papier de son propre niveau : papier (Cacasouille et Roromanus), carton (le golem, 3.2), beige (Nomène, 3.3),
   papier froissé à l'étoile (Arwenou, 3.5), parchemin (Violetta, 2.5). Le farfadet n'en a pas : on entend sa voix.
   La queue est découpée à chaque image dans le même papier et va jusqu'à celui qui parle, où que soit la bulle ; quand les deux
   héroïnes parlent ensemble, il y a deux queues. Même mise en page que « bulles.js » du 3.5.
   ===================================================================== */
'use strict';
N44.IMAGES.push([['bulle arwenou'], 'L\'arbre et la bibliothèque']);
N44.creations.push(function (N) {
  const { ctx, IMG } = N, { W, H, cl, lerp } = J2D, F = (n) => n + 'px Parchemin, Georgia, serif', ENCRE = '#2e1c10'; UI.IMG['bulle arwenou'] = IMG['bulle arwenou'];
  /* bas : où finit le papier dans l'image ; texte : la zone libre, en parts du papier [gauche, droite, haut, bas] ; ote : l'ancienne queue ;
     forme : largeur sur hauteur souhaitée ; plat : la plus allongée ; tex : un coin de papier propre pour tailler la queue ; droit : jamais en miroir */
  const S = {
    papier: { bas: 0.872, texte: [0.135, 0.865, 0.17, 0.83], forme: 1.75, plat: 2.3, tex: [0.35, 0.30, 0.3, 0.25], trait: '#17110d', droit: 1, ote: [[[-0.02, 0.80], [0.098, 0.690], [0.196, 0.800], [0.19, 0.90], [-0.02, 1.0]]] },
    carton: { bas: 0.803, texte: [0.15, 0.87, 0.13, 0.88], forme: 2.0, plat: 2.9, tex: [0.30, 0.20, 0.4, 0.45], trait: 'rgba(110,72,28,.65)' },
    beige: { bas: 0.853, texte: [0.13, 0.87, 0.16, 0.86], forme: 1.6, plat: 2.3, tex: [0.35, 0.25, 0.3, 0.3], trait: 'rgba(130,95,60,.5)' },
    blanche: { bas: 0.845, texte: [0.11, 0.89, 0.16, 0.86], forme: 1.9, plat: 2.6, tex: [0.40, 0.30, 0.3, 0.25], trait: '#5a0d0d', droit: 1, moitie: 0.52 },   // papier déchiré au bord rouge sang : Drakulah
    arwenou: { bas: 0.708, texte: [0.075, 0.835, 0.11, 0.90], forme: 2.5, plat: 3.4, tex: [0.10, 0.18, 0.28, 0.35], trait: 'rgba(60,95,130,.55)' },
    violetta: { bas: 0.862, texte: [0.14, 0.86, 0.17, 0.84], forme: 1.9, plat: 2.6, tex: [0.32, 0.28, 0.36, 0.34], trait: 'rgba(120,70,30,.75)', ote: [[[0.0, 0.70], [0.094, 0.716], [0.190, 0.752], [0.318, 0.812], [0.33, 0.92], [0.0, 1.0]]] },
  }, STYLE = { C: 'papier', R: 'papier', D: 'papier', G: 'carton', N: 'beige', A: 'arwenou', V: 'violetta', H1: 'beige', H2: 'beige', K: 'blanche' };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function preparer(n) { const s = S[n]; if (s.corps) return s; const I = UI.IMG['bulle ' + n], c = toile(I.width, I.height * s.bas), g = c.getContext('2d'); if (s.moitie) { const x = Math.round(I.width * s.moitie), w = I.width - x; c.width = w * 2; g.drawImage(I, x, 0, w, I.height, w, 0, w, I.height); g.save(); g.scale(-1, 1); g.drawImage(I, x, 0, w, I.height, -w - 0.5, 0, w, I.height); g.restore(); } else g.drawImage(I, 0, 0); for (const zo of s.ote || []) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); zo.forEach((p, i) => (i ? g.lineTo(p[0] * I.width, p[1] * I.height) : g.moveTo(p[0] * I.width, p[1] * I.height))); g.closePath(); g.fill(); } s.corps = c; const [x, y, w, h] = s.tex, t = toile(I.width * w, I.height * h); t.getContext('2d').drawImage(I, -I.width * x, -I.height * y); s.motif = t; return s; }
  // ------------------------------------------------------------ la mise en page
  const pages = new Map();
  function mettre(texte, style, o) {
    o = o || {}; const T = o.taille || 36, cle = style + '|' + T + '|' + (o.max || 0) + '|' + texte; if (pages.has(cle)) return pages.get(cle); const s = preparer(style), [a, b, c, d] = s.texte; let m = null; ctx.save();
    for (const k of [1, 0.92, 0.85]) { const t = Math.round(T * k), li = t * 1.24; ctx.font = F(t); for (let L = 210; L <= 660; L += 25) { const lignes = UI.couper(ctx, texte, L), lw = lignes.map(l => ctx.measureText(l).width), tw = Math.max(...lw), bloc = (lignes.length - 1) * li + t * 0.95; let w = Math.max(250, tw / (b - a) + 26), h = Math.max(112, bloc / (d - c) + 16); if (w / h > s.plat) h = w / s.plat; if (o.max && w > o.max) continue; const der = lw[lw.length - 1] / tw, r = w / h, q = Math.abs(Math.log(r / s.forme)) * 1.1 + (lignes.length > 1 && der < 0.40 ? 0.45 : 0) + (lignes.length > 1 ? (1 - lw.reduce((x, y) => x + y, 0) / lw.length / tw) * 0.8 : 0) + Math.max(0, lignes.length - 4) * 0.35 + (1 - k) * 2.6 + w * h / 9e5; if (!m || q < m.q) m = { q, t, li, lignes, lw, w, h }; } }
    ctx.restore(); m = Object.assign(m || {}, { texte, style }); pages.set(cle, m); if (pages.size > 60) pages.delete(pages.keys().next().value); return m;
  }
  // ------------------------------------------------------------ la queue : une languette de papier, pliée sous la bulle
  function queue(g, s, x, y, w, h, c, trait) {
    const X = c.x, Y = c.y; let bx, by, nx, ny; const dessous = Y > y + h - 4, dessus = Y < y + 4; if (dessous || dessus) { bx = cl(lerp(X, x + w / 2, 0.28), x + w * 0.17, x + w * 0.83); by = dessous ? y + h * 0.94 : y + h * 0.07; nx = 0; ny = dessous ? 1 : -1; } else { const g2 = X < x + w / 2; bx = g2 ? x + w * 0.045 : x + w * 0.955; by = cl(Y, y + h * 0.34, y + h * 0.66); nx = g2 ? -1 : 1; ny = 0; }
    let dx = X - bx, dy = Y - by, l = Math.hypot(dx, dy); if (l < 20) return; const L = l > 260 ? 190 : l; dx /= l; dy /= l; const tx = bx + dx * L, ty = by + dy * L, e = cl(h * 0.15, 21, 34) * (nx ? 0.92 : 1), ax = ny ? e : 0, ay = nx ? e : 0, co = (dx * -ny + dy * nx) * 0.10 * L, mx = (bx + tx) / 2 + (-dy) * co * 0.5, my = (by + ty) / 2 + dx * co * 0.5;
    const trace = () => { g.beginPath(); g.moveTo(bx - ax, by - ay); g.quadraticCurveTo(mx - ax * 0.42, my - ay * 0.42, tx, ty); g.quadraticCurveTo(mx + ax * 0.42, my + ay * 0.42, bx + ax, by + ay); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 12; g.shadowOffsetY = 4; if (!s.pat) s.pat = g.createPattern(s.motif, 'repeat'); g.translate(bx, by); g.fillStyle = s.pat; g.translate(-bx, -by); trace(); g.fill(); g.shadowColor = 'transparent'; const q = g.createLinearGradient(bx, by, tx, ty); q.addColorStop(0, 'rgba(50,28,10,.34)'); q.addColorStop(0.35, 'rgba(50,28,10,.06)'); q.addColorStop(1, 'rgba(50,28,10,0)'); g.fillStyle = q; trace(); g.fill(); g.lineJoin = 'round'; g.lineWidth = trait === '#17110d' ? 2.4 : trait === '#5a0d0d' ? 4.5 : 1.4; g.strokeStyle = trait; g.beginPath(); g.moveTo(bx - ax, by - ay); g.quadraticCurveTo(mx - ax * 0.42, my - ay * 0.42, tx, ty); g.quadraticCurveTo(mx + ax * 0.42, my + ay * 0.42, bx + ax, by + ay); g.stroke(); g.restore();
  }
  /** Dessine la page en (x, y), coin haut gauche ; cible : le point que la queue montre */
  function dessiner(g, m, o) {
    const s = preparer(m.style), { w, h } = m, x = o.x, y = o.y, mi = !!o.miroir, [a, b, c, d] = s.texte; g.save(); g.globalAlpha *= cl(o.a === undefined ? 1 : o.a, 0, 1); for (const k of o.cibles || (o.cible ? [o.cible] : [])) queue(g, s, x, y, w, h, k, s.trait);
    g.save(); g.shadowColor = 'rgba(0,0,0,.50)'; g.shadowBlur = 16; g.shadowOffsetY = 5; if (mi) { g.translate(x * 2 + w, 0); g.scale(-1, 1); } g.drawImage(s.corps, x, y, w, h); g.restore();
    const zx = x + w * (mi ? 1 - (a + b) / 2 : (a + b) / 2), zy = y + h * (c + d) / 2, y0 = zy - (m.lignes.length - 1) * m.li / 2 + m.t * 0.335; g.font = F(m.t); g.textAlign = 'left'; g.fillStyle = ENCRE; let r = o.n === undefined ? 1e9 : Math.floor(o.n); m.lignes.forEach((l, i) => { const v = l.slice(0, Math.max(0, r)); r -= l.length + 1; if (v) g.fillText(v, zx - m.lw[i] / 2, y0 + i * m.li); });
    if (o.invite) { const X = mi ? x + 14 : x + w - 14, Y = y + h - 4 + Math.sin(o.invite * 5) * 3; g.globalAlpha *= 0.72 + 0.28 * Math.sin(o.invite * 6); UI.touche(g, 'E', X, Y, 48); } g.restore();
  }
  // celui qui parle n'est pas à l'image : la bulle se pose dans un coin du bas, celui qui ne cache personne
  const loin = (m, bas) => { const y = bas - m.h - (N.A && N.A.mode === 'jeu' ? 118 : 34), cout = (x) => N.tetes().reduce((c, t) => { const b = boite(t), ox = Math.min(x + m.w, b[2]) - Math.max(x, b[0]), oy = Math.min(y + m.h, b[3]) - Math.max(y, b[1]); return c + (ox > 0 && oy > 0 ? ox * oy : 0); }, 0), g = 84, d = W - 84 - m.w, droite = cout(g) > 400 && cout(d) < cout(g) * 0.5; return { x: droite ? d : g, y, hors: true, droite, miroir: false, c: 0 }; };
  // ------------------------------------------------------------ où la poser : au-dessus de lui d'abord, sinon à côté ; jamais sur un visage, ni sur l'interface
  const chevauche = (x, y, w, h, b, m) => { const ox = Math.min(x + w, b[2] + m) - Math.max(x, b[0] - m), oy = Math.min(y + h, b[3] + m) - Math.max(y, b[1] - m); return ox > 0 && oy > 0 ? Math.min(ox, oy) : 0; };
  const boite = (t) => { const r = Math.max(30, t.r) * 1.10; return t.boite || [t.x - r, t.y - r * 1.15, t.x + r, t.y + r * 1.15]; };
  /** Le bord du visage du côté de la bulle : c'est là que la queue s'arrête */
  function bout(t, x, y, w, h) { const B = boite(t), cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, rx = (B[2] - B[0]) / 2 + 2, ry = (B[3] - B[1]) / 2 + 2, px = cl(cx, x + w * 0.2, x + w * 0.8), py = cl(cy, y, y + h), dx = px - cx, dy = py - cy, k = 1 / Math.max(Math.abs(dx) / rx, Math.abs(dy) / ry, 1e-3); return k >= 1 ? { x: px, y: py } : { x: cx + dx * k * 0.96, y: cy + dy * k * 0.96 }; }
  function placer(m, moi, o) {
    o = Object.assign({}, o, { tetes: (o.tetes || []).filter(t => { const b = boite(t); return b[2] - b[0] > 72; }) });   // les autres pièces ne comptent pas : on ne s'écarte que des visages qu'on voit
    const { w, h } = m, B = boite(moi), G0 = o.gauche === undefined ? 26 : o.gauche, G1 = o.droite === undefined ? W - 26 : o.droite, cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, E = 54; let mieux = null;
    const essai = (bx, by, malus) => { const x = cl(bx, G0, Math.max(G0, G1 - w)), y = cl(by, o.haut, Math.max(o.haut, o.bas - h)); let c = malus + Math.hypot(x - bx, y - by) * 0.35; const e = bout(moi, x, y, w, h), qx = cl(e.x, x, x + w), qy = cl(e.y, y, y + h), l = Math.hypot(e.x - qx, e.y - qy); c += Math.max(0, l - 90) * 0.8 + (l < 30 ? 40 : 0); for (const t of o.tetes || []) { const v = chevauche(x, y, w, h, boite(t), t === moi || Math.abs(t.x - moi.x) + Math.abs(t.y - moi.y) < 3 ? 4 : 10); if (v) c += 260 + v * 3; } for (const z of o.zones || []) { const v = chevauche(x, y, w, h, z, 6); if (v) c += 160 + v * 2.2; } if (!mieux || c < mieux.c - 0.5) mieux = { c, x, y }; };
    for (const u of [0.5, 0.36, 0.64, 0.22, 0.78, 0.08, 0.92]) essai(cx - w * u, B[1] - E - h, Math.abs(u - 0.5) * 34); for (const v of [0.80, 0.55, 0.30, 1.05]) { essai(B[0] - E - w, cy - h * v, 46 + Math.abs(v - 0.8) * 24); essai(B[2] + E, cy - h * v, 46 + Math.abs(v - 0.8) * 24); } for (const u of [0.5, 0.2, 0.8]) essai(cx - w * u, B[3] + E, 120); for (const [x, y] of [[G0, o.haut], [G1 - w, o.haut], [G0, o.bas - h], [G1 - w, o.bas - h]]) essai(x, y, 95);
    if (o.actuel) { const M0 = mieux; mieux = null; essai(o.actuel.x, o.actuel.y, 20); if (mieux.c < M0.c + 70) mieux = Object.assign(mieux, { garde: true }); else mieux = M0; }   // elle ne bouge que si elle gêne vraiment
    mieux.miroir = S[m.style].droit ? false : mieux.garde ? o.actuel.miroir : cx > mieux.x + w * 0.62; return mieux;
  }
  /** Ce que l'interface occupe pendant le jeu : les vies, le message du haut, les armes, la feuille des commandes */
  const zones = () => (N.A && N.A.mode === 'jeu' ? [[0, 0, 440, 170], [540, 100, 1380, 200], [0, 950, 980, 1080], ...(N.aide > 0 ? [[1290, 120, 1920, 560]] : [])] : []);
  const tete = (q) => { const o = N.orateurs[q], t = o && o.tete && o.tete(); return t && t.devant && t.x > -20 && t.x < W + 20 && t.y > -40 && t.y < H + 40 ? t : null; };
  N.bulles = { S, STYLE, mettre, dessiner, placer, bout, boite, tete };
  N.dessinerBulle = () => {
    const D = N.dialogue, L = D && D.ligne; if (!L || L.o.geant) return; const a0 = Math.min(1, L.t / 0.15); if (L.voix || L.qui === 'F') { if (!D.o.fixe) UI.passer(ctx, W - 250, H - 40, 0.9 * a0, '#ead8b6'); return; }
    const style = STYLE[L.qui] || 'papier', T = tete(L.qui === 'D' ? 'C' : L.qui), T2 = L.qui === 'D' ? tete('R') : null, moi = T && T2 ? { x: (T.x + T2.x) / 2, y: Math.min(T.y, T2.y), r: Math.min(T.r, T2.r) * 0.8, devant: true } : T || T2, m = L.page || (L.page = mettre(L.texte, style, { taille: 37 })), haut = 78 * N.bandesC + 16, bas = H - 78 * N.bandesC - 26, saut = !L.place || L.coupe !== N.nCoupe;
    if (saut || N.temps - L.tPlace > 0.45) { const P = moi ? placer(m, moi, { tetes: N.tetes ? N.tetes() : [], haut, bas, zones: zones(), actuel: saut || !L.but || L.but.hors ? null : L.but }) : loin(m, bas); if (!P.garde) L.but = P; if (saut) L.place = { x: L.but.x, y: L.but.y }; L.coupe = N.nCoupe; L.tPlace = N.temps; }
    const p = L.place, B = L.but; p.x += (B.x - p.x) * 0.14; p.y += (B.y - p.y) * 0.14; const V = T && T2 ? [T, T2] : [moi], court = (q, i) => { if (V.length < 2) return q; const x0 = p.x + m.w * (i ? 0.66 : 0.34), y0 = p.y + m.h * 0.86, d = Math.hypot(q.x - x0, q.y - y0), k = Math.min(1, 250 / d); return { x: x0 + (q.x - x0) * k, y: y0 + (q.y - y0) * k }; }, e = moi && !B.hors ? V.map((t, i) => court(bout(t, p.x, p.y, m.w, m.h), i)) : [{ x: B.droite ? p.x + m.w - 26 : p.x + 26, y: p.y + m.h + 46 }]; if (!p.c || saut || p.c.length !== e.length) p.c = e.map(q => ({ x: q.x, y: q.y })); else e.forEach((q, i) => { p.c[i].x += (q.x - p.c[i].x) * 0.3; p.c[i].y += (q.y - p.c[i].y) * 0.3; });
    const u = Math.min(1, L.t / 0.22), z = 0.88 + 0.12 * u + 0.05 * Math.sin(u * Math.PI), c = p.c[0]; ctx.save(); if (u < 1) { ctx.translate(c.x, c.y); ctx.scale(z, z); ctx.translate(-c.x, -c.y); } dessiner(ctx, m, { x: p.x, y: p.y, cibles: p.c, n: L.n, a: a0, miroir: B.miroir, invite: L.fin && !D.o.auto && !L.o.auto ? N.temps : 0 }); ctx.restore(); L.rect = [p.x, p.y, m.w, m.h]; if (!D.o.auto && !D.o.fixe) UI.passer(ctx, W - 250, H - 40, 0.9 * a0, '#ead8b6');
  };
});
