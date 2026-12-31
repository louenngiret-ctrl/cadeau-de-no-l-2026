/* =====================================================================
   NIVEAU 4.4 · les deux colliers portés
   Le collier est une pièce de la marionnette, posée sur son buste : il penche, tourne et respire avec elle, il ne peut ni flotter ni la traverser.
   De face, la chaîne sort de sous les cheveux, passe sur le cou puis sur le pull, et le demi médaillon pend au milieu de la poitrine,
   accroché au-dessus de son centre de gravité : il reste droit. De profil, il pend devant la poitrine, vu par la tranche. De dos, on ne le voit pas.
   ===================================================================== */
'use strict';
window.COLLIERS44 = (() => {
  const hyp = Math.hypot, PI = Math.PI, toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  /** Des maillons le long d'une courbe ; e : longueur d'un maillon */
  function maillons(g, pts, e, c1, c2) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1], n = Math.round(T / (e * 0.80)); let k = 0;
    for (let i = 0; i <= n; i++) { const d = T * i / n; while (k < L.length - 2 && L[k + 1] < d) k++; const u = (d - L[k]) / (L[k + 1] - L[k] || 1), x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, a = Math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0]), pl = i % 2, v = Math.min(1, d / 26); g.save(); g.globalAlpha = v; g.translate(x, y); g.rotate(a); g.lineWidth = e * 0.27; g.strokeStyle = c2; g.beginPath(); g.ellipse(0, e * 0.05, e * 0.58, pl ? e * 0.13 : e * 0.33, 0, 0, 2 * PI); g.stroke(); g.lineWidth = e * 0.14; g.strokeStyle = c1; g.beginPath(); g.ellipse(0, -e * 0.03, e * 0.58, pl ? e * 0.11 : e * 0.31, 0, 0, 2 * PI); g.stroke(); g.restore(); }
  }
  const courbe = (a, b, c) => { const P = []; for (let i = 0; i <= 40; i++) { const u = i / 40, v = 1 - u; P.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]); } return P; };
  /** Le demi médaillon, sa bélière et son anneau ; (x, y) : le point où il pend */
  function pendre(g, im, lune, x, y, h, plat, c1, c2) {
    const s0 = 134, sh = im.height - s0, k = h / sh, w = im.width * k * plat, cx = 0.5, haut = 0.040 * h; /* sans l'anneau du dessin, qui était coupé en deux : le bijou a le sien */ g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 9; g.shadowOffsetX = 2; g.shadowOffsetY = 6; g.drawImage(im, 0, s0, im.width, sh, x - w * cx, y + 13 - haut, w, h); g.shadowColor = lune ? 'rgba(170,205,255,.55)' : 'rgba(255,205,110,.55)'; g.shadowBlur = 14; g.shadowOffsetX = g.shadowOffsetY = 0; g.drawImage(im, 0, s0, im.width, sh, x - w * cx, y + 13 - haut, w, h); g.restore();
    if (plat < 0.6) { const b = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); b.addColorStop(0, 'rgba(0,0,0,.35)'); b.addColorStop(0.5, 'rgba(255,255,255,.10)'); b.addColorStop(1, 'rgba(0,0,0,.35)'); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = b; g.fillRect(x - w / 2, y + 10, w, h); g.restore(); }
    for (const [r, q, yy] of [[9.5 * (plat < 0.6 ? 0.6 : 1), 9.5, 4]]) { g.lineWidth = 6; g.strokeStyle = c2; g.beginPath(); g.ellipse(x, y + yy, r, q, 0, 0, 2 * PI); g.stroke(); g.lineWidth = 3; g.strokeStyle = c1; g.beginPath(); g.ellipse(x - 0.5, y + yy - 1, r, q, 0, 0, 2 * PI); g.stroke(); }
  }
  /* points comptés depuis le pivot du cou, dans les unités du dessin : o = où la chaîne sort de sous les cheveux ; b = où elle pend ; h = hauteur du bijou */
  const PLACE = {
    Cacasouille: { lune: true, face: { o: [[-112, -34], [112, -34]], c: [[-92, 150], [92, 150]], b: [2, 232], h: 250 }, profil: { o: [112, 28], c: [-30, 96], b: [-108, 256], h: 236 } },
    Roromanus: { lune: false, face: { o: [[-90, -58], [80, -58]], c: [[-76, 110], [72, 110]], b: [-2, 190], h: 240 }, profil: { o: [-6, -60], c: [-90, 50], b: [-186, 186], h: 226 } },
  };
  /** À appeler avant de faire l'atlas : ajoute les pièces au modèle ; rend la fonction qui met ou ôte le collier */
  return (modele, nom, im) => {
    const Q = PLACE[nom], [c1, c2] = Q.lune ? ['#eef2f8', '#59606c'] : ['#ffe3a0', '#74480f'], F = modele.vues.face.parts, P = modele.vues.profil.parts;
    // le col du pull rejoint le buste (même image à l'écran) : sa place est libre pour le collier
    if (F.col && !F.col.collier) { const t = F.torse, c = F.col, it = modele.imgs[t.image], ic = modele.imgs[c.image], k = it.width / t.w, x0 = Math.min(t.x, c.x), y0 = Math.min(t.y, c.y), x1 = Math.max(t.x + t.w, c.x + c.w), y1 = Math.max(t.y + t.h, c.y + c.h), a = toile((x1 - x0) * k, (y1 - y0) * k), g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(it, (t.x - x0) * k, (t.y - y0) * k, t.w * k, t.h * k); g.drawImage(ic, (c.x - x0) * k, (c.y - y0) * k, c.w * k, c.h * k); modele.imgs['buste et col'] = a; F.torse = Object.assign({}, t, { image: 'buste et col', x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); delete F.col; }
    const faire = (image, pv, f, z) => { const x0 = -230, y0 = -90, w = 460, h = 660, c = toile(w, h), g = c.getContext('2d'); g.translate(-x0, -y0); f(g); modele.imgs[image] = c; return { image, x: pv[0] + x0, y: pv[1] + y0, w, h, z, pivot: pv, collier: true }; };
    const pf = faire('collier face', F.tete.pivot, (g) => { const q = Q.face; g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 3; for (const i of [0, 1]) maillons(g, courbe(q.o[i], q.c[i], q.b), 11.5, c1, c2); g.restore(); pendre(g, im, Q.lune, q.b[0], q.b[1], q.h, 1, c1, c2); }, 1250);
    const pp = faire('collier profil', P.tete.pivot, (g) => { const q = Q.profil; g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 3; maillons(g, courbe(q.o, q.c, q.b), 11.5, c1, c2); g.restore(); pendre(g, im, Q.lune, q.b[0], q.b[1], q.h, 0.36, c1, c2); }, 0);
    return (oui) => { if (oui) { F.col = pf; P.col = pp; } else { delete F.col; delete P.col; } };
  };
})();
