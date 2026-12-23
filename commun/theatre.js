/* Le théâtre du farfadet (commun aux vidéos 1.4, transitions, 4.1 et aux jeux 1.5 et 4.2).
   Tout se dessine à partir d'un état « S » : la dernière image d'une vidéo et la première d'un jeu sont donc identiques.
   Théâtre.charger(base, options) puis new Theatre.Acteur(modele, jeu) et Theatre.dessiner(ctx, S). */
(function (G) {
  'use strict';
  const W = 1920, H = 1080, DEG = Math.PI / 180;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const lisse = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3), entree = (u) => Math.pow(cl(u, 0, 1), 3);
  const entre = (t, a, b) => cl((t - a) / (b - a), 0, 1);
  // ressort amorti : part doucement, dépasse un peu, se pose
  const ressort = (u, a, b) => u <= 0 ? 0 : 1 - Math.exp(-a * u) * (Math.cos(b * u) + a / b * Math.sin(b * u));
  const hasard = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const bruit = (t, g) => Math.sin(t * 1.13 + g) * 0.5 + Math.sin(t * 0.47 + g * 2.3) * 0.35 + Math.sin(t * 2.21 + g * 0.7) * 0.15;   // dérive lente, jamais régulière
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const Tr = (x, y) => [1, 0, 0, 1, x, y], Ro = (d) => { const c = Math.cos(d * DEG), s = Math.sin(d * DEG); return [c, s, -s, c, 0, 0]; }, Ec = (x, y) => [x, 0, 0, y === undefined ? x : y, 0, 0];
  const app = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  // ------------------------------------------------------------ mesures du décor (pixels 1920 × 1080)
  const LIEU = {
    sol: 832,                                              // pied des portes et de la roue
    porte: { h: 640, soleil: 326, lune: 1594 },
    roue: { x: 960, y: 452, r: 226 },
    souvenirs: { x: 960, h: 700 },
    farfadet: { x: 1288, sol: 872, h: 500 },               // sa place pendant les jeux
    corde: { x: 1410, bas: 610 },
  };
  const IMG = {}, CACHE = {};
  const NOMS = ['scene', 'porte soleil fermee', 'porte soleil ouverte', 'porte soleil cadre', 'porte soleil vantail G', 'porte soleil vantail D', 'porte lune fermee', 'porte lune ouverte', 'porte lune cadre', 'porte lune vantail G', 'porte lune vantail D',
    'porte souvenirs fermee', 'porte souvenirs cadre', 'porte souvenirs masque', 'porte souvenirs vantail G', 'porte souvenirs vantail D', 'roue cadran', 'roue anneau', 'roue aiguille', 'roue pied', 'roue socle', 'corde', 'gland', 'livre couverture', 'livre dos', 'livre page G', 'livre page D'];
  let suffixe = '';
  function charger(base, ext, noms, version) {
    suffixe = version ? '?v=' + version : '';
    return Promise.all((noms || NOMS).map(n => new Promise((ok) => { const i = new Image(); i.onload = () => { IMG[n] = i; (i.decode ? i.decode().catch(() => 0) : Promise.resolve()).then(ok); }; i.onerror = () => { console.warn('image manquante', n); ok(); };
      i.src = (G.THEATRE_IMAGES && G.THEATRE_IMAGES[n]) || base + n + ext + suffixe; })));
  }
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  // ------------------------------------------------------------ portes
  // charnière au bord du chambranle ; le vantail tourne vers le fond. Angles des images « ouverte » de Louenn : soleil 16,6°, lune 30,8°.
  const PORTES = {
    soleil: { w: 831, h: 1237, x0: 43, x1: 788, mil: 415.5, haut: 47, yc: 630, f: 987, ref: 16.6, teinte: [255, 172, 74], coeur: [255, 222, 158], bois: '#3a1206' },
    lune: { w: 831, h: 1237, x0: 43, x1: 788, mil: 415.5, haut: 47, yc: 640, f: 1560, ref: 30.8, teinte: [140, 172, 255], coeur: [226, 234, 255], bois: '#0c1626' },
    souvenirs: { w: 1000, h: 1273, x0: 205, x1: 792, mil: 498, haut: 190, yc: 760, f: 1300, ref: 999, teinte: [255, 192, 116], coeur: [255, 224, 168], bois: '#2c1a0e', bas: 1210 },
  };
  function vantail(g, im, P, cote, ang) {
    const w = cote === 'G' ? P.mil - P.x0 : P.x1 - P.mil, th = ang * DEG, c = Math.cos(th), s = Math.sin(th), n = Math.max(24, Math.round(w * c / 3)), bas = P.bas || P.h;
    const X = (q) => q * c * P.f / (P.f + q * s), K = (q) => P.f / (P.f + q * s), sg = cote === 'G' ? 1 : -1, ox = cote === 'G' ? P.x0 : P.x1;
    for (let i = 0; i < n; i++) {
      const q0 = w * i / n, q1 = w * (i + 1) / n, k = (K(q0) + K(q1)) / 2, xa = X(q0), xb = X(q1), y = P.yc + (P.haut - P.yc) * k, h = (bas - P.haut) * k;
      const sx = cote === 'G' ? q0 : w - q1; g.drawImage(im, sx * im.width / w, 0, (q1 - q0) * im.width / w, im.height, cote === 'G' ? ox + xa : ox - xb, y, xb - xa + 0.7, h);
    }
    const kf = K(w), xf = ox + sg * X(w), yf0 = P.yc + (P.haut - P.yc) * kf, yf1 = P.yc + (bas - P.yc) * kf;
    if (s > 0.02) {   // tranche du vantail, puis l'ombre qui le gagne en s'ouvrant
      const ep = 30 * s * kf; g.fillStyle = P.bois; g.beginPath(); g.moveTo(xf, yf0); g.lineTo(xf + sg * ep, yf0 + 4); g.lineTo(xf + sg * ep, yf1 - 4); g.lineTo(xf, yf1); g.fill();
      const gr = g.createLinearGradient(ox, 0, xf, 0); gr.addColorStop(0, `rgba(0,0,0,${0.10 * s})`); gr.addColorStop(1, `rgba(0,0,0,${cl(0.75 * s, 0, 0.7)})`); g.fillStyle = gr;
      g.beginPath(); g.moveTo(ox, P.haut); g.lineTo(xf, yf0); g.lineTo(xf, yf1); g.lineTo(ox, bas); g.fill();
    }
  }
  function interieur(g, P, lueur, t) {
    const bas = P.bas || P.h; g.fillStyle = '#000'; g.fillRect(P.x0, P.haut - 6, P.x1 - P.x0, bas - P.haut + 6);
    if (lueur > 0.003) { const [r, v, b] = P.teinte, cx = P.mil, cy = P.haut + (bas - P.haut) * 0.55, R = (bas - P.haut) * 0.62;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, `rgba(${(P.coeur || [255, 236, 186]).join(',')},${0.95 * lueur})`); gr.addColorStop(0.35, `rgba(${r},${v},${b},${0.42 * lueur})`); gr.addColorStop(1, `rgba(${r},${v},${b},0)`); g.fillStyle = gr; g.fillRect(P.x0, P.haut - 6, P.x1 - P.x0, bas - P.haut + 6); }
  }
  /** dessine une porte ; ang = ouverture en degrés, lueur = lumière à l'intérieur (0..1) */
  function porte(g, nom, x, sol, h, ang, lueur, o) {
    o = o || {}; const P = PORTES[nom], k = h / P.h, w = P.w * k; g.save(); g.translate(x - w / 2, sol - h); g.scale(k, k);
    if (!(ang > 0.05)) { if (!o.sansOmbre) ombrePortee(g, IMG['porte ' + nom + ' fermee'], k); g.drawImage(IMG['porte ' + nom + ' fermee'], 0, 0, P.w, P.h); g.restore(); return; }
    if (nom === 'souvenirs') {
      const c = CACHE.souv || (CACHE.souv = toile(P.w, P.h)), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, P.w, P.h);
      interieur(q, P, lueur); vantail(q, IMG['porte souvenirs vantail G'], P, 'G', ang); vantail(q, IMG['porte souvenirs vantail D'], P, 'D', ang);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(IMG['porte souvenirs masque'], 0, 0, P.w, P.h);
      if (!o.sansOmbre) ombrePortee(g, IMG['porte souvenirs fermee'], k); g.drawImage(c, 0, 0); g.drawImage(IMG['porte souvenirs cadre'], 0, 0, P.w, P.h); g.restore(); return;
    }
    if (!o.sansOmbre) ombrePortee(g, IMG['porte ' + nom + ' fermee'], k);
    const fo = cl(1 - Math.abs(ang - P.ref) / 5, 0, 1);      // autour de l'angle de l'image « ouverte » de Louenn, c'est elle qu'on voit
    if (fo < 1) { interieur(g, P, lueur); vantail(g, IMG['porte ' + nom + ' vantail G'], P, 'G', ang); vantail(g, IMG['porte ' + nom + ' vantail D'], P, 'D', ang); g.drawImage(IMG['porte ' + nom + ' cadre'], 0, 0, P.w, P.h); }
    if (fo > 0) { g.globalAlpha *= lisse(fo); g.drawImage(IMG['porte ' + nom + ' ouverte'], 0, 0, P.w, P.h);
      if (lueur > 0.003) { const [r, v, b] = P.teinte; g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(P.mil, 690, 0, P.mil, 690, 520); gr.addColorStop(0, `rgba(${r},${v},${b},${0.75 * lueur})`); gr.addColorStop(0.16, `rgba(${r},${v},${b},${0.34 * lueur})`); gr.addColorStop(0.5, `rgba(${r},${v},${b},0)`); g.fillStyle = gr; const l = P === PORTES.soleil ? 50 : 86; g.fillRect(P.mil - l, 60, 2 * l, 1130); } }
    g.restore();
  }
  function ombrePortee(g, im, k) {   // ombre douce sur le carton du fond et au pied (petite image floue, étirée)
    let c = CACHE['o ' + im.src.slice(-60) + im.width]; if (!c) { const m = 40, w = 160, h = Math.round(160 * im.height / im.width); c = CACHE['o ' + im.src.slice(-60) + im.width] = toile(w + 2 * m, h + 2 * m); const q = c.getContext('2d'); q.filter = 'blur(6px)'; q.drawImage(im, m, m, w, h); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#120802'; q.fillRect(0, 0, c.width, c.height); c.m = m; c.w0 = w; }
    const e = im.width / c.w0; g.save(); g.globalAlpha *= 0.62; g.drawImage(c, -c.m * e + 16 / k * 1.4, -c.m * e + 12 / k * 1.4, c.width * e, c.height * e); g.restore();
  }

  // ------------------------------------------------------------ roue
  /** r : { x, y, r, ang (degrés, 0 = aiguille en haut, 90 = à droite), pied: 0..1 (1 = sortie du sol), posee, roule } */
  function roue(g, R) {
    const sol = LIEU.sol + 6, k = R.r / 250;
    if (R.pied > 0.001) {   // montant et socle (peuvent rentrer dans le plancher)
      const hb = 34, enfonce = (1 - R.pied) * (sol - R.py + 60); g.save(); g.beginPath(); g.rect(0, 0, W, sol + 2); g.clip();
      g.fillStyle = 'rgba(20,8,2,0.45)'; g.beginPath(); g.ellipse(960, sol, 170 * R.pied, 9, 0, 0, 7); g.fill();
      g.drawImage(IMG['roue pied'], 960 - 21, R.py + enfonce, 42, sol - R.py); const gr = g.createLinearGradient(939, 0, 981, 0); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(0.35, 'rgba(255,220,170,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = gr; g.fillRect(939, R.py + enfonce, 42, sol - R.py);
      g.drawImage(IMG['roue socle'], 960 - 118, sol - hb + enfonce, 236, hb); g.drawImage(IMG['roue socle'], 960 - 84, sol - hb - 18 + enfonce, 168, 20); g.restore();
    }
    if (R.visible === false) return;
    const om = CACHE.oroue || (() => { const c = CACHE.oroue = toile(160, 160), q = c.getContext('2d'), gr = q.createRadialGradient(80, 80, 40, 80, 80, 80); gr.addColorStop(0, 'rgba(15,6,2,0.85)'); gr.addColorStop(0.62, 'rgba(15,6,2,0.7)'); gr.addColorStop(1, 'rgba(15,6,2,0)'); q.fillStyle = gr; q.fillRect(0, 0, 160, 160); return c; })();
    g.save(); g.globalAlpha *= 0.62 * (R.ombre === undefined ? 1 : R.ombre); g.drawImage(om, R.x - R.r * 1.28 + 14, R.y - R.r * 1.28 + 16, R.r * 2.56, R.r * 2.56); g.restore();
    g.save(); g.translate(R.x, R.y); g.rotate((R.roule || 0) * DEG);
    const d = R.r * 0.862; g.drawImage(IMG['roue cadran'], -d, -d, 2 * d, 2 * d);
    if (R.eclaire) for (const [n, v] of Object.entries(R.eclaire)) if (v > 0.004) { const c = PORTES[n].teinte, s = n === 'soleil' ? -1 : 1; g.save(); g.beginPath(); g.arc(0, 0, d, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? 3 * Math.PI / 2 : Math.PI / 2); g.clip(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(s * d * 0.47, 0, 0, s * d * 0.47, 0, d * 0.9); gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${0.55 * v})`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},${0.08 * v})`); g.fillStyle = gr; g.fillRect(-d, -d, 2 * d, 2 * d); g.restore(); }
    g.save(); g.rotate(R.ang * DEG); g.drawImage(IMG['roue anneau'], -R.r, -R.r, 2 * R.r, 2 * R.r); g.restore();
    // aiguille (grand rayon et coeur du soleil), avec son ombre
    const a = R.r * 0.80 / 288 * 300; for (const [dx, dy, al] of [[5, 7, 0.45], [0, 0, 1]]) { g.save(); g.translate(dx, dy); g.rotate(R.ang * DEG); if (al < 1) { g.globalAlpha *= al; g.drawImage(noir('roue aiguille'), -a, -a, 2 * a, 2 * a); } else g.drawImage(IMG['roue aiguille'], -a, -a, 2 * a, 2 * a); g.restore(); }
    g.restore();
    if (R.languette !== undefined && R.posee !== false) {   // languette de cuir qui claque sur les fleurons
      g.save(); g.translate(R.x, R.y - R.r - 16); g.rotate(R.languette * DEG); g.fillStyle = '#120a06'; g.beginPath(); g.moveTo(-9, -12); g.lineTo(9, -12); g.lineTo(3.4, 27); g.lineTo(-3.4, 27); g.fill(); const gr = g.createLinearGradient(-9, 0, 9, 0); gr.addColorStop(0, '#6d3f1c'); gr.addColorStop(0.45, '#b87938'); gr.addColorStop(1, '#51280f'); g.fillStyle = gr; g.beginPath(); g.moveTo(-7.5, -11); g.lineTo(7.5, -11); g.lineTo(2.4, 25); g.lineTo(-2.4, 25); g.fill();
      g.restore(); g.save(); g.translate(R.x, R.y - R.r - 24); const q = g.createRadialGradient(-3, -3, 1, 0, 0, 10); q.addColorStop(0, '#ffe7a6'); q.addColorStop(0.5, '#c58e35'); q.addColorStop(1, '#5d3a10'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore();
    }
  }
  function noir(n) { const k = 'n ' + n; if (!CACHE[k]) { const c = CACHE[k] = toile(IMG[n].width / 2, IMG[n].height / 2), q = c.getContext('2d'); q.drawImage(IMG[n], 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#120802'; q.fillRect(0, 0, c.width, c.height); } return CACHE[k]; }

  // ------------------------------------------------------------ corde à gland : { x, bas, tire (px), dx (balancement), main: y de la prise }
  function corde(g, C) {
    const im = IMG['corde'], l = C.l || 20, hS = l * im.height / im.width, n = Math.ceil((C.bas + 60) / hS) + 2, bas = C.bas, dx = C.dx || 0;
    g.save(); const X = (y) => C.x + dx * Math.pow(cl((y + 40) / (bas + 40), 0, 1.3), 1.8);
    for (const om of [1, 0]) for (let i = 0; i < n; i++) {
      const y0 = bas - (i + 1) * hS; if (y0 < -hS) break; const xa = X(y0), xb = X(y0 + hS), a = Math.atan2(xb - xa, hS); g.save(); g.translate((xa + xb) / 2 + (om ? 13 : 0), y0 + hS / 2 + (om ? 9 : 0)); g.rotate(-a); if (om) { g.globalAlpha *= 0.28; g.drawImage(noir('corde'), -l / 2, -hS / 2 - 0.8, l, hS + 1.6); } else g.drawImage(im, -l / 2, -hS / 2 - 0.8, l, hS + 1.6); g.restore();
    }
    const gl = IMG['gland'], w = l * 3.1, h = w * gl.height / gl.width, a = (C.gland || 0) * DEG; for (const om of [1, 0]) { g.save(); g.translate(X(bas) + (om ? 13 : 0), bas - 6 + (om ? 9 : 0)); g.rotate(a); if (om) g.globalAlpha *= 0.28; g.drawImage(om ? noir('gland') : gl, -w / 2, -4, w, h); g.restore(); }
    g.restore();
  }

  // ------------------------------------------------------------ livre noir : { x, y (centre), h, rot, ouv: 0..1, encre: 0..1, lueur, face: 1 }
  function livre(g, L, t) {
    const h = L.h, w = h * 620 / 820, u = cl(L.ouv || 0, 0, 1), th = u * Math.PI, dec = u * w / 2;
    g.save(); g.translate(L.x, L.y); g.rotate((L.rot || 0) * DEG); if (L.sx) g.scale(L.sx, L.sy || 1);
    const m = h * 0.026, pw = w - m * 1.3, ph = h - 2 * m, x0 = -w / 2 + dec;       // x0 = le dos du livre
    g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = h * 0.09; g.shadowOffsetY = h * 0.035; g.shadowOffsetX = h * 0.02;
    g.drawImage(IMG['livre dos'], x0, -h / 2, w, h); g.restore();
    if (u > 0) {
      for (let i = 4; i >= 0; i--) { g.fillStyle = i % 2 ? '#cdb588' : '#a98f62'; g.fillRect(x0 + 2 + i * h * 0.0022, -ph / 2 + i * h * 0.0016, pw, ph); }
      g.drawImage(IMG['livre page D'], x0, -ph / 2, pw, ph);
      // couverture qui tourne autour du dos (lamelles en perspective)
      const c = Math.cos(th), s = Math.sin(th), f = h * 2.3, n = 60, im = c > 0 ? IMG['livre couverture'] : null, X = (q) => q * c * f / (f - q * s), K = (q) => f / (f - q * s);
      const plan = (img, lw, lh, mir) => { for (let i = 0; i < n; i++) { const q0 = lw * i / n, q1 = lw * (i + 1) / n, xa = X(q0), xb = X(q1), k = (K(q0) + K(q1)) / 2, sw = img.width / n; g.drawImage(img, mir ? img.width - (i + 1) * sw : i * sw, 0, sw, img.height, x0 + Math.min(xa, xb) - 0.3, -lh / 2 * k, Math.abs(xb - xa) + 0.7, lh * k); } };
      if (im) plan(im, w, h, false); else { plan(IMG['livre dos'], w, h, true); plan(IMG['livre page G'], pw, ph, true); }
      if (c > 0 && s > 0.05) { g.fillStyle = `rgba(0,0,0,${0.35 * s})`; g.fillRect(x0, -ph / 2, pw, ph); }
      if (L.lueur > 0.003) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x0, 0, 0, x0, 0, w * 1.5); gr.addColorStop(0, `rgba(255,226,150,${0.5 * L.lueur})`); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(x0 - w * 1.6, -h, w * 3.2, h * 2); g.globalCompositeOperation = 'source-over'; }
      if (L.encre > 0) encre(g, x0, 0, L.encre * h * 0.95, L.tEncre || 0);
    } else g.drawImage(IMG['livre couverture'], x0, -h / 2, w, h);
    g.restore();
  }
  function encre(g, x, y, r, t) {   // tache d'encre vivante : bord irrégulier, filets, gouttes
    g.save(); g.translate(x, y); g.fillStyle = '#020203'; const n = 90; g.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, z = 1 + 0.10 * Math.sin(a * 3 + t * 1.3) + 0.07 * Math.sin(a * 7 - t * 1.9 + 1) + 0.045 * Math.sin(a * 13 + t * 2.3) + 0.16 * Math.pow(Math.max(0, Math.sin(a * 5 + 0.6 + 0.3 * Math.sin(t))), 9); g.lineTo(Math.cos(a) * r * z, Math.sin(a) * r * z); } g.fill();
    for (let i = 0; i < 16; i++) { const a = hasard(i + 3) * 6.283, d = r * (1.12 + 0.38 * hasard(i + 40)), s = r * (0.012 + 0.035 * hasard(i + 80)); g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, s * 1.5, s, a, 0, 7); g.fill(); }
    const gr = g.createRadialGradient(-r * 0.25, -r * 0.3, 0, -r * 0.25, -r * 0.3, r * 0.5); gr.addColorStop(0, 'rgba(120,130,170,0.10)'); gr.addColorStop(1, 'rgba(120,130,170,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.85, 0, 7); g.fill(); g.restore();
  }

  // ------------------------------------------------------------ l'acteur : poses clés, décalages, dépassements, inertie du bonnet, lèvres
  const OS = ['racine', 'bassin', 'torse', 'tete', 'chapeau', 'bras haut G', 'avant bras G', 'main G', 'bras haut D', 'avant bras D', 'main D', 'cuisse G', 'tibia G', 'pied G', 'cuisse D', 'tibia D', 'pied D'];
  const RETARD = { racine: 0, bassin: 0, torse: 0.02, tete: 0.055, chapeau: 0.10, 'bras haut G': 0.03, 'avant bras G': 0.075, 'main G': 0.12, 'bras haut D': 0.05, 'avant bras D': 0.095, 'main D': 0.14, 'cuisse G': 0, 'tibia G': 0.03, 'pied G': 0.06, 'cuisse D': 0.02, 'tibia D': 0.05, 'pied D': 0.08 };
  // angles en degrés ; G = bras à gauche de l'écran ; pour G, + écarte et lève le bras ; pour D, c'est −
  const POSES = {
    // dernière pose du 1.3 = première de la 1.4 (à garder identique dans l'écran du bouton)
    lancer: { racine: 1, torse: -1, tete: 3, chapeau: 2, 'bras haut G': 22, 'avant bras G': -34, 'main G': 0, 'bras haut D': -20, 'avant bras D': 34, 'main D': 0, 'cuisse G': 4, 'pied G': 4, 'cuisse D': -4, 'pied D': -4 },
    attente: { torse: 1, tete: -3, 'bras haut G': 36, 'avant bras G': -112, 'main G': -14, 'bras haut D': -13, 'avant bras D': 20, 'cuisse G': 5, 'pied G': 7, 'cuisse D': -7, 'pied D': -4 },
    neutre: { tete: 1, 'bras haut G': 12, 'avant bras G': -20, 'bras haut D': -14, 'avant bras D': 26, 'cuisse G': 3, 'cuisse D': -3 },
    bravo: { racine: 1, torse: -2, tete: -6, chapeau: 5, 'bras haut G': 128, 'avant bras G': 34, 'main G': 8, 'bras haut D': -142, 'avant bras D': -22, 'main D': -10, 'cuisse G': 14, 'tibia G': -8, 'pied G': 12, 'cuisse D': -10, 'tibia D': 12, 'pied D': -10 },
    frotte: { racine: 2, torse: 4, tete: 5, chapeau: -4, 'bras haut G': 24, 'avant bras G': -96, 'main G': -26, 'bras haut D': -22, 'avant bras D': 98, 'main D': 24, 'cuisse G': 4, 'tibia G': 6, 'cuisse D': -6, 'tibia D': 8 },
    commence: { racine: 2, torse: 3, tete: 7, chapeau: -5, 'bras haut G': 30, 'avant bras G': -84, 'bras haut D': -98, 'avant bras D': -18, 'main D': -6, 'cuisse G': 8, 'cuisse D': -12, 'tibia D': 10 },
    indexHaut: { torse: -2, tete: 6, chapeau: -4, 'bras haut G': 22, 'avant bras G': -62, 'bras haut D': -44, 'avant bras D': -112, 'main D': 4, 'cuisse G': 4, 'cuisse D': -5 },
    plonge: { racine: 3, torse: 5, tete: 9, chapeau: -8, 'bras haut G': 40, 'avant bras G': -60, 'bras haut D': -120, 'avant bras D': 62, 'main D': 34 },
    grand: { torse: -2, tete: -5, chapeau: 5, 'bras haut G': 104, 'avant bras G': 16, 'main G': 10, 'bras haut D': -92, 'avant bras D': -26, 'main D': -12, 'cuisse G': 8, 'cuisse D': -8 },
    coeur: { torse: 2, tete: 7, chapeau: -5, 'bras haut G': 16, 'avant bras G': -24, 'bras haut D': -30, 'avant bras D': 128, 'main D': 10 },
    epaules: { racine: 0, torse: 1, tete: -11, chapeau: 7, 'bras haut G': 40, 'avant bras G': 52, 'main G': 26, 'bras haut D': -34, 'avant bras D': -62, 'main D': -28, 'cuisse G': 5, 'cuisse D': -5 },
    aVous: { racine: 1, torse: 3, tete: 3, chapeau: -4, 'bras haut G': 30, 'avant bras G': -70, 'main G': -10, 'bras haut D': -48, 'avant bras D': 78, 'main D': 14 },
    tourne: { torse: -1, tete: 4, 'bras haut G': 30, 'avant bras G': -86, 'bras haut D': -58, 'avant bras D': -74 },
    montreG: { racine: -2, torse: -3, tete: -9, chapeau: 6, 'bras haut G': 98, 'avant bras G': -10, 'main G': 4, 'bras haut D': -28, 'avant bras D': 96, 'cuisse G': 9, 'cuisse D': -4 },
    montreD: { racine: 2, torse: 3, tete: 9, chapeau: -6, 'bras haut G': 26, 'avant bras G': -98, 'bras haut D': -100, 'avant bras D': 8, 'main D': -4, 'cuisse G': 4, 'cuisse D': -9 },
    pointeG: { racine: -3, torse: -4, tete: -10, chapeau: 8, 'bras haut G': 108, 'avant bras G': -14, 'main G': 0, 'bras haut D': -20, 'avant bras D': 40, 'cuisse G': 12, 'tibia G': 4, 'cuisse D': -4 },
    pointeD: { racine: 3, torse: 4, tete: 10, chapeau: -8, 'bras haut G': 20, 'avant bras G': -40, 'bras haut D': -108, 'avant bras D': 14, 'main D': 0, 'cuisse G': 4, 'cuisse D': -12, 'tibia D': -4 },
    poing: { racine: -2, torse: -3, tete: -5, chapeau: 7, 'bras haut G': 34, 'avant bras G': -104, 'bras haut D': -118, 'avant bras D': -46, 'main D': 0, 'cuisse G': 10, 'tibia G': 6, 'cuisse D': -14, 'tibia D': 22, 'pied D': -14 },
    balaie: { racine: -2, torse: -5, tete: -4, chapeau: 8, 'bras haut G': 86, 'avant bras G': 20, 'main G': 16, 'bras haut D': -24, 'avant bras D': 108, 'main D': 20, 'cuisse G': 12, 'cuisse D': -5 },
    balaie2: { racine: 2, torse: 5, tete: 5, chapeau: -8, 'bras haut G': 40, 'avant bras G': -92, 'main G': -10, 'bras haut D': -92, 'avant bras D': -14, 'main D': -16, 'cuisse G': 5, 'cuisse D': -12 },
    nonNon: { torse: -2, tete: -7, chapeau: 5, 'bras haut G': 36, 'avant bras G': -112, 'bras haut D': -40, 'avant bras D': -116, 'main D': 0 },
    tempe: { torse: 2, tete: 8, chapeau: -5, 'bras haut G': 62, 'avant bras G': -6, 'bras haut D': -76, 'avant bras D': -128, 'main D': -30, 'cuisse G': 5, 'cuisse D': -6 },
    reverence: { racine: 0, bassin: 0, torse: 13, tete: 14, chapeau: -14, 'bras haut G': 96, 'avant bras G': 14, 'main G': 12, 'bras haut D': -26, 'avant bras D': 124, 'main D': 14, 'cuisse G': -8, 'cuisse D': -2, 'tibia D': 10 },
    accroupi: { racine: 0, torse: 6, tete: -10, chapeau: 5, 'bras haut G': 46, 'avant bras G': -40, 'bras haut D': -46, 'avant bras D': 40, 'cuisse G': 26, 'tibia G': -34, 'pied G': 8, 'cuisse D': -26, 'tibia D': 34, 'pied D': -8 },
    saut: { racine: -2, torse: -4, tete: -6, chapeau: 10, 'bras haut G': 138, 'avant bras G': 20, 'bras haut D': -138, 'avant bras D': -20, 'cuisse G': 22, 'tibia G': 26, 'pied G': 22, 'cuisse D': -18, 'tibia D': -30, 'pied D': -22 },
    regarde: { torse: -2, tete: -9, chapeau: 6, 'bras haut G': 38, 'avant bras G': -114, 'main G': -12, 'bras haut D': -36, 'avant bras D': 116, 'main D': 12, 'cuisse G': 6, 'cuisse D': -6 },
    salue: { torse: 1, tete: -5, chapeau: 4, 'bras haut G': 16, 'avant bras G': -26, 'bras haut D': -74, 'avant bras D': -76, 'main D': 0, 'cuisse G': 4, 'cuisse D': -5 },
  };
  // regards en plus de ceux de la marionnette (yeux grands ouverts, un sourcil levé…)
  const REGARDS = {
    vif: { oeilG: 'grand', sourcilG: 'haut', oeilD: 'grand', sourcilD: 'haut', humeur: 'sourire', joues: 0.45 },
    conte: { oeilG: 'grand', sourcilG: 'neutre', oeilD: 'grand', sourcilD: 'haut', humeur: 'neutre', joues: 0.2 },
    etonne: { oeilG: 'grand', sourcilG: 'haut', oeilD: 'grand', sourcilD: 'haut', humeur: 'neutre', joues: 0 },
    moqueur: { oeilG: 'ouvert', sourcilG: 'haut', oeilD: 'mi clos', sourcilD: 'bas', humeur: 'sourire', joues: 0.5 },
    effort: { oeilG: 'ferme', sourcilG: 'colere', oeilD: 'ferme', sourcilD: 'colere', humeur: 'boude', joues: 0.8 },
    faux: { oeilG: 'grand', sourcilG: 'triste', oeilD: 'grand', sourcilD: 'haut', humeur: 'boude', joues: 0 },
    tendre: { oeilG: 'mi clos', sourcilG: 'triste', oeilD: 'mi clos', sourcilD: 'haut', humeur: 'sourire', joues: 0.5 },
  };
  const clone = (p) => { const o = {}; for (const b of OS) o[b] = p[b] || 0; return o; };
  /** jeu = { poses: [[t, nom ou objet, durée, { ant, mou }]], expressions: [[t, nom]], mains: [[t, G, D]], voix: [[t, réplique]], clignes: [t], place: fn(t) } */
  class Acteur {
    constructor(modele, jeu, labial) {
      modele.rig.expressions = Object.assign({}, REGARDS, modele.rig.expressions || {}, REGARDS);
      this.m = modele.creer({ vue: 'face' }); this.m.clignAuto = false; this.m.vie = 0; this.modele = modele; this.jeu = jeu; this.lab = labial || {}; this.P = {}; this.bon = { a: 0, v: 0, pli: 0, vp: 0 }; this.ax = null; this.t = null; this.extra = null;
      Marionnette.CLIPS['acteur'] = () => this.P0; const moi = this; this.m.jouer('pose', {}, 0); this.m.clip = { nom: 'acteur ' + (Acteur.n = (Acteur.n || 0) + 1), t: 0, p: {} }; Marionnette.CLIPS[this.m.clip.nom] = () => moi.P; this.info = modele.vues.face; this.expr = null; this.mg = [undefined, undefined]; this.parle = 0; this.accent = 0;
    }
    canal(b, T) {   // valeur d'un os au temps T : chaque pose repart de là où l'os était vraiment
      const K = this.jeu.poses, val = (p) => { const q = typeof p === 'string' ? POSES[p] : p; return q[b] || 0; }; let v = val(K[0][1]);
      for (let i = 1; i < K.length; i++) {
        const [t0, p, d, o] = K[i], r = RETARD[b] * (o && o.mou !== undefined ? o.mou : 1) * Math.min(1, d / 0.35), a = t0 + r; if (T <= a) break;
        const fin = i + 1 < K.length ? Math.min(T, K[i + 1][0] + RETARD[b] * Math.min(1, K[i + 1][2] / 0.35)) : T, cible = val(p), u = (fin - a) / d, an = o && o.ant ? o.ant : 0;
        const e = ressort((u - 0.18 * (an ? 1 : 0)) * 1.55, 4.4, o && o.dur ? 2.2 : 4.6) - an * Math.pow(Math.sin(Math.PI * cl(u / 0.42, 0, 1)), 2); v = v + (cible - v) * e;
      } return v;
    }
    /** pour les jeux : enchaîne une pose, une expression, des mains à partir de maintenant */
    jouer(T, pose, d, o) { const K = this.jeu.poses; while (K.length > 1 && K[K.length - 1][0] > T) K.pop(); K.push([T, pose, d || 0.35, o]); while (K.length > 9 && K[3][0] < T - 2.5) { const g = K[1][1]; K.splice(0, 2, [0, g]); } return this; }
    mine(T, e) { const Q = this.jeu.expressions; while (Q.length > 1 && Q[Q.length - 1][0] > T) Q.pop(); this.jeu.expressions.push([T, e]); if (this.jeu.expressions.length > 12) this.jeu.expressions.shift(); return this; }
    gestes(T, g, d) { const Q = this.jeu.mains; while (Q.length > 1 && Q[Q.length - 1][0] > T) Q.pop(); this.jeu.mains.push([T, g, d]); if (this.jeu.mains.length > 12) this.jeu.mains.shift(); return this; }
    voixA(T) { let r = null; for (const [t0, n, dec] of this.jeu.voix || []) { const L = this.lab[n]; if (L && T >= t0 && T < t0 + L.duree) r = [L, T - t0]; } return r; }
    maj(T) {   // T peut avancer de 1/25 (films) ou au rythme de l'écran (jeux)
      const dt = this.t === null ? 0 : cl(T - this.t, 0, 0.1); this.t = T; const J = this.jeu, P = {}; const tv = J.vie ? J.vie(T) : T;
      for (const b of OS) P[b] = { rot: this.canal(b, T) };
      // moments tenus : dérive lente et irrégulière
      const A = J.calme ? J.calme(T) : 1; P.tete.rot += 1.5 * A * bruit(tv, 1); P.torse.rot += 0.8 * A * bruit(tv * 0.9, 4); for (const [b, g, a] of [['bras haut G', 2, 1.8], ['avant bras G', 5, 2.4], ['main G', 9, 3], ['bras haut D', 3, 1.8], ['avant bras D', 7, 2.4], ['main D', 11, 3]]) P[b].rot += a * A * bruit(tv * 1.1, g);
      const re = A * Math.sin(tv * 2 * Math.PI / 3.4); P.torse.sy = 1 + 0.006 * re; P['bras haut G'].rot += 0.7 * re; P['bras haut D'].rot -= 0.7 * re;
      // il parle : la tête marque les syllabes fortes
      const vx = this.voixA(T); let niv = 0; if (vx) { const L = vx[0], k = Math.floor(vx[1] * 25); niv = L.niveau[k] || 0; this.bouche = L.bouche[k] || 'repos'; } else this.bouche = null;
      this.parle += ((niv > 0.55 ? 1 : 0) - this.parle) * Math.min(1, dt * 14); P.tete.rot += this.parle * 2.2 * Math.sin(tv * 5.1); P.tete.y = -this.parle * 14 + (vx ? 6 : 0) * this.parle; P.torse.sy += 0.008 * this.parle;
      if (J.plus) J.plus(T, P, this);
      const pl = J.place(T); this.pl = pl;
      // bonnet : inertie de la pointe (accélération de la tête et du corps)
      const ax = (P.racine.rot + P.torse.rot + P.tete.rot) * 1.0 + pl.x * 0.05, ay = pl.sol * 0.06 + (P.racine.y || 0) * 0.02; const n = Math.max(1, Math.round(dt / 0.01));
      if (this.ax === null) { this.ax = ax; this.ay = ay; this.vx0 = 0; this.vy0 = 0; } const vxn = dt ? (ax - this.ax) / dt : 0, vyn = dt ? (ay - this.ay) / dt : 0; this.ax = ax; this.ay = ay; const acc = dt ? cl((vxn - this.vx0) / dt, -9000, 9000) : 0; this.vx0 = vxn; this.vy0 = vyn;
      for (let i = 0; i < n && dt; i++) { const h = dt / n; this.bon.v += (-150 * this.bon.a - 9 * this.bon.v - acc * 0.055 - vxn * 0.55 + vyn * 0.35) * h; this.bon.a = cl(this.bon.a + this.bon.v * h, -34, 34); }
      P.chapeau.rot += this.bon.a * 0.22; P.chapeau.pli = this.bon.a * 5.2; this.P = P;
      // expression, mains, clignements
      const ex = (J.expressions.filter(e => e[0] <= T).pop() || J.expressions[0])[1]; if (ex !== this.expr) { this.expr = ex; this.m.expression(ex); }
      const mn = J.mains ? (J.mains.filter(e => e[0] <= T).pop() || [0, null, null]) : [0, null, null]; if (mn[1] !== this.mg[0]) { this.m.main('G', mn[1]); this.mg[0] = mn[1]; } if (mn[2] !== this.mg[1]) { this.m.main('D', mn[2]); this.mg[1] = mn[2]; }
      this.m.maj(dt); this.frais = true; this.dtMaj = dt; this.ferme = (J.clignes || []).some(c => T >= c && T < c + 0.13); this.m.clignement.fin = this.ferme ? this.m.t + 1 : -1;
      if (this.bouche) this.m.visage.bouche = this.bouche;
      this.ech = pl.h / this.modele.hauteur; return this;
    }
    matTorse() { const p = this.pl, q = this.m._pose, r = q.racine || {}, V = this.info.V, B = this.info.parts['bassin'], T0 = this.info.parts['torse'], e = this.ech; let M = mul(Tr(p.x, p.sol), Ec(e * (r.sx || 1) * (p.sx || 1), e * (r.sy || 1))); M = mul(M, Tr(r.x || 0, r.y || 0)); M = mul(M, Ro(r.rot || 0)); const b = q.bassin || {}; M = mul(M, Tr(B.pivot[0] - V.centre + (b.x || 0), B.pivot[1] - V.sol + (b.y || 0))); M = mul(M, Ro(b.rot || 0)); const t = q.torse || {}; M = mul(M, Tr(T0.pivot[0] - B.pivot[0], T0.pivot[1] - B.pivot[1])); M = mul(M, Ro(t.rot || 0)); return mul(M, Ec(1, t.sy || 1)); }
    /** amène la paume (côté G ou D) sur un point du décor ; k = dosage 0..1 ; coude = sens du pli */
    saisir(cote, x, y, k, coude, angleMain, paume) {
      if (!(k > 0)) return; const I = this.info.parts, T0 = I['torse'].pivot, S = I['bras haut ' + cote].pivot, E = I['avant bras ' + cote].pivot, Wp = I['main ' + cote].pivot, M = this.matTorse(), q = this.m._pose;
      const det = M[0] * M[3] - M[1] * M[2], dx = x - M[4], dy = y - M[5], lx = (M[3] * dx - M[2] * dy) / det - (S[0] - T0[0]), ly = (-M[1] * dx + M[0] * dy) / det - (S[1] - T0[1]);
      const L1 = Math.hypot(E[0] - S[0], E[1] - S[1]), L2 = Math.hypot(Wp[0] - E[0], Wp[1] - E[1]) + (paume === undefined ? 120 : paume), a1 = Math.atan2(E[1] - S[1], E[0] - S[0]), a2 = Math.atan2(Wp[1] - E[1], Wp[0] - E[0]);
      const d = cl(Math.hypot(lx, ly), Math.abs(L1 - L2) + 5, L1 + L2 - 2), dir = Math.atan2(ly, lx), ca = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), s = coude || (cote === 'G' ? 1 : -1);
      const b1 = dir + s * ca, ex = Math.cos(b1) * L1, ey = Math.sin(b1) * L1, b2 = Math.atan2(Math.sin(dir) * d - ey, Math.cos(dir) * d - ex), N = (v) => { v = v / DEG; while (v > 180) v -= 360; while (v < -180) v += 360; return v; };
      const r1 = N(b1 - a1), r2 = N(b2 - a2 - (b1 - a1)), h = q['bras haut ' + cote], f = q['avant bras ' + cote], m = q['main ' + cote], prox = (a, b) => { while (b - a > 180) b -= 360; while (b - a < -180) b += 360; return b; };
      h.rot = mix(h.rot, prox(h.rot, r1), k); f.rot = mix(f.rot, prox(f.rot, r2), k); if (angleMain !== undefined) m.rot = mix(m.rot || 0, angleMain, k);
    }
    /** un bras ne traverse jamais l'image d'un coup : vitesse d'angle bornée, après les prises de main */
    borner() {
      if (!this.frais) return; this.frais = false; const q = this.m._pose, dt = this.dtMaj, av = this.avant || (this.avant = {});
      for (const [o, v] of [['bras haut G', 1250], ['bras haut D', 1250], ['avant bras G', 1500], ['avant bras D', 1500], ['main G', 1700], ['main D', 1700]]) { const c = q[o]; if (!c) continue; let r = c.rot || 0; const b = av[o]; if (b !== undefined && dt > 0 && dt < 0.2) { while (r - b > 180) r -= 360; while (r - b < -180) r += 360; r = b + cl(r - b, -v * dt, v * dt); c.rot = r; } av[o] = r; }
    }
    dessiner(g, base, opt) { this.borner(); const p = this.pl; if (!this.info.ordre0) { this.info.ordre0 = this.info.ordre; const z = (q) => q.id === 'avant bras G' ? 78 : q.id === 'avant bras D' ? 79 : q.z; this.info.ordre1 = this.info.ordre.slice().sort((a, b) => z(a) - z(b)); } this.info.ordre = p.brasDerriere ? this.info.ordre1 : this.info.ordre0;   // livre ouvert : les manches passent derrière, les mains devant
      this.m.dessiner(g, p.x, p.sol, this.ech, Object.assign({ base: p.sx ? mul(base, mul(Tr(p.x, 0), mul(Ec(p.sx, 1), Tr(-p.x, 0)))) : base }, opt || {})); g.setTransform(1, 0, 0, 1, 0, 0); }
  }

  // ------------------------------------------------------------ image complète
  const etat0 = () => ({ cam: { x: 960, y: 540, z: 1, rot: 0 }, flou: 0, portes: null, roue: null, corde: null, rideau: null, acteurs: [], devant: null, ambiance: [1, 1, 1], spots: [], halo: [], noir: 0, particules: [], livre: null, vignette: 0.35, t: 0 });
  const matCam = (c0, par) => { const z = 1 + (c0.z - 1) * (par || 1), c = c0.libre ? c0 : Object.assign({}, c0, { x: cl(c0.x, 960 / z, W - 960 / z), y: cl(c0.y, 540 / z, H - 540 / z) }); return mul(mul(Tr(960 + (c.sx || 0), 540 + (c.sy || 0)), mul(Ec(z), Ro(c.rot || 0))), Tr(-c.x, -c.y)); };
  const poserMat = (g, m) => g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  function decorFixe(g, S) {   // carton, plancher, portes, corde derrière
    g.drawImage(IMG['scene'], 0, 0, W, H); const L = LIEU.porte;
    if (S.portes) {
      if (S.portes.soleil) porte(g, 'soleil', L.soleil, LIEU.sol, L.h, S.portes.soleil.ang, S.portes.soleil.lueur);
      if (S.portes.lune) porte(g, 'lune', L.lune, LIEU.sol, L.h, S.portes.lune.ang, S.portes.lune.lueur);
    }
  }
  function lueurSol(g, nom, x, h, ang, lueur) {   // la lumière de la porte déborde sur le plancher et dans l'air
    const P = PORTES[nom]; if (!(lueur > 0.003) || !(ang > 0.5)) return; const [r, v, b] = P.teinte, ou = cl(ang / 60, 0, 1), l = h * 0.27 * (0.25 + 0.75 * ou); g.save(); g.globalCompositeOperation = 'lighter';
    let gr = g.createLinearGradient(0, LIEU.sol - 6, 0, LIEU.sol + 190); gr.addColorStop(0, `rgba(${r},${v},${b},${0.55 * lueur})`); gr.addColorStop(1, `rgba(${r},${v},${b},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(x - l * 0.8, LIEU.sol - 4); g.lineTo(x + l * 0.8, LIEU.sol - 4); g.lineTo(x + l * 2.3, LIEU.sol + 190); g.lineTo(x - l * 2.3, LIEU.sol + 190); g.fill();
    gr = g.createRadialGradient(x, LIEU.sol - h * 0.5, 0, x, LIEU.sol - h * 0.5, h * 0.85); gr.addColorStop(0, `rgba(${r},${v},${b},${0.30 * lueur * (0.4 + 0.6 * ou)})`); gr.addColorStop(1, `rgba(${r},${v},${b},0)`); g.fillStyle = gr; g.fillRect(x - h, LIEU.sol - h * 1.5, 2 * h, h * 1.8); g.restore();
  }
  let P1 = null, P2 = null, LM = null;
  function peindreActeur(g, S, A, base, o) {
    o = o || {}; const p = A.pl; if (!p || p.h <= 0 || p.cache) return; const k = o.def || 1;
    P1 = P1 || toile(W * k, H * k); P2 = P2 || toile(W / 6, H / 6); const q = P1.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, P1.width, P1.height);
    const bk = k === 1 ? base : mul(Ec(k), base); if (p.derriere) p.derriere(q, bk); A.dessiner(q, bk, p.objets ? { avant: p.objets(bk) } : null); q.setTransform(1, 0, 0, 1, 0, 0); if (p.dessus) { p.dessus(q, bk); q.setTransform(1, 0, 0, 1, 0, 0); }
    if (p.clip) { q.globalCompositeOperation = 'destination-in'; p.clip(q, bk); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; }
    // lumière de scène sur le papier : chaude d'en haut, sombre vers le bas
    q.globalCompositeOperation = 'source-atop'; const haut = app(bk, p.x, p.sol - p.h)[1], bas = app(bk, p.x, p.sol)[1]; let gr = q.createLinearGradient(0, haut, 0, bas); gr.addColorStop(0, 'rgba(255,232,190,0.13)'); gr.addColorStop(0.35, 'rgba(255,225,180,0.02)'); gr.addColorStop(0.6, 'rgba(40,16,4,0.08)'); gr.addColorStop(1, 'rgba(40,16,4,0.34)'); q.fillStyle = gr; q.globalAlpha = 1 - (p.plat || 0); q.fillRect(0, 0, P1.width, P1.height); q.globalAlpha = 1;
    if (p.fondu) { gr = q.createLinearGradient(0, p.fondu[0] * k, 0, p.fondu[1] * k); q.globalCompositeOperation = 'destination-out'; gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = gr; q.fillRect(0, 0, P1.width, P1.height); }
    q.globalCompositeOperation = 'source-over';
    // ombres : au sol, et la silhouette sur ce qu'il y a derrière
    const om = p.ombre === undefined ? 0.4 : p.ombre;
    if (om > 0) { const z = P2.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'source-over'; z.clearRect(0, 0, P2.width, P2.height); z.drawImage(P1, 0, 0, P2.width, P2.height); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#140703'; z.fillRect(0, 0, P2.width, P2.height); const e = p.h * base[0] / 1000; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = om * 0.5; for (const [a, b] of [[26, 20], [34, 26], [30, 32]]) { g.globalAlpha = om * 0.36; g.drawImage(P2, a * e, b * e, W, H); } g.restore(); }
    if (p.pied !== 0) { poserMat(g, base); const s = p.h / 500, pi = (p.pied === undefined ? 1 : p.pied), pt = p.plat || 0, y = p.solOmbre || p.sol; if (pt > 0) { g.fillStyle = `rgba(30,15,5,${0.35 * pt})`; g.beginPath(); g.ellipse(p.x, y + 4 * p.h / 470, 95 * p.h / 470, 14 * p.h / 470, 0, 0, 7); g.fill(); }
      if (pt < 1) for (const [a, rx, ry] of [[0.34, 90, 10], [0.34, 64, 6]]) { g.fillStyle = `rgba(24,9,2,${a * pi * (1 - pt)})`; g.beginPath(); g.ellipse(p.x, y - 3 * s, rx * s, ry * s, 0, 0, 7); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); }
    g.drawImage(P1, 0, 0, W, H);
  }
  function eclairage(g, S, base) {
    const a = S.ambiance; if (a[0] > 0.995 && a[1] > 0.995 && a[2] > 0.995 && !S.spots.length) return; LM = LM || toile(W / 5, H / 5); const q = LM.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.fillStyle = `rgb(${a.map(v => Math.round(cl(v, 0, 1) * 255)).join(',')})`; q.fillRect(0, 0, LM.width, LM.height); q.globalCompositeOperation = 'lighter'; const m = mul(Ec(0.2), base);
    for (const s of S.spots) { if (!(s.f > 0.003)) continue; q.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); q.translate(s.x, s.y); q.scale(s.rx, s.ry); const c = s.c || [1, 0.95, 0.86], gr = q.createRadialGradient(0, 0, 0, 0, 0, 1), v = (f) => `rgba(${c.map(x => Math.round(x * 255)).join(',')},${cl(f, 0, 1)})`; gr.addColorStop(0, v(s.f)); gr.addColorStop(0.55, v(s.f * 0.82)); gr.addColorStop(0.82, v(s.f * 0.25)); gr.addColorStop(1, v(0)); q.fillStyle = gr; q.fillRect(-1, -1, 2, 2); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(LM, 0, 0, W, H); g.restore();
    for (const s of S.spots) if (s.cone && s.f > 0.01) { g.save(); poserMat(g, base); g.globalCompositeOperation = 'lighter'; const c = s.c || [1, 0.92, 0.75], y0 = -60, x0 = s.x0 === undefined ? s.x : s.x0, gr = g.createLinearGradient(0, y0, 0, s.y + s.ry); gr.addColorStop(0, `rgba(${c.map(x => Math.round(x * 255)).join(',')},${0.20 * s.f * s.cone})`); gr.addColorStop(1, `rgba(${c.map(x => Math.round(x * 255)).join(',')},0)`); g.fillStyle = gr; for (const e of [1, 0.8, 0.58]) { g.globalAlpha = 0.45; g.beginPath(); g.moveTo(x0 - 40 * e, y0); g.lineTo(x0 + 40 * e, y0); g.lineTo(s.x + s.rx * 0.86 * e, s.y + s.ry * 0.8); g.lineTo(s.x - s.rx * 0.86 * e, s.y + s.ry * 0.8); g.fill(); } g.restore(); }
  }
  function etoile(g, x, y, r, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; const k = c || [255, 214, 120], q = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.6); q.addColorStop(0, `rgba(${k},0.75)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(-r * 2.6, -r * 2.6, r * 5.2, r * 5.2); g.fillStyle = 'rgba(255,250,232,0.95)'; g.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.26 : r, an = i * Math.PI / 4; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.fill(); g.restore(); }
  const POUF = () => CACHE.pouf || (CACHE.pouf = (() => { const c = toile(128, 128), q = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = hasard(i) * 6.28, d = 34 * hasard(i + 50), r = 12 + 24 * hasard(i + 90), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(214,190,150,0.16)'); gr.addColorStop(1, 'rgba(214,190,150,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); } return c; })());
  /** gerbes : { type: 'etoiles' ou 'poussiere', t0, x, y, n, f (force), g (graine), c } dessinées en fonction du temps seul */
  function gerbes(g, S, type) { for (const e of S.particules) { if (e.type !== type) continue; const dt = S.t - e.t0; if (dt < 0 || dt > (e.vie || 1.6)) continue;
    for (let i = 0; i < e.n; i++) { const h = (k) => hasard(e.g * 977 + i * 13.7 + k), an = e.an === undefined ? h(1) * 6.283 : e.an + (h(1) - 0.5) * (e.ouv || 1), v = (120 + 420 * h(2)) * e.f, fr = (1 - Math.exp(-2.4 * dt)) / 2.4, x = e.x + (h(5) - 0.5) * (e.l || 0) + Math.cos(an) * v * fr, y = e.y + (h(7) - 0.5) * (e.lv === undefined ? (e.l || 0) * 0.45 : e.lv) + Math.sin(an) * v * fr + (e.type === 'poussiere' ? -14 : 190) * dt * dt, vie = 1 - dt / ((e.vie || 1.6) * (0.55 + 0.45 * h(3))); if (vie <= 0) continue;
      if (e.type === 'poussiere') { const r = (60 + 120 * h(4)) * (0.5 + 1.3 * fr * 2) * (e.r || 1); g.save(); g.globalAlpha = 0.62 * vie * vie * Math.min(1, dt * 9); g.translate(x, y); g.rotate(h(6) * 6 + dt * 0.4); g.drawImage(POUF(), -r, -r, 2 * r, 2 * r); g.restore(); }
      else etoile(g, x, y, (3.5 + 8 * h(4)) * vie * (0.72 + 0.28 * Math.sin(S.t * 19 + i)) * (e.r || 1), S.t * 2.6 + i, e.c); } } }
  /** dessine tout ; o.def = définition de la marionnette (0,5 à 1), o.rideau(i) = image du rideau */
  function dessiner(g, S, o) {
    o = o || {}; const base = matCam(S.cam); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (S.noir >= 1 && !S.devant) return;
    if (!S.sansDecor) {
      if (S.flou > 0.2) g.filter = `blur(${S.flou.toFixed(1)}px)`; poserMat(g, base);
      if (o.cache) { const cle = JSON.stringify(S.portes); if (o.cache.cle !== cle) { o.cache.c = o.cache.c || toile(W, H); const q = o.cache.c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); decorFixe(q, S); o.cache.cle = cle; } g.drawImage(o.cache.c, 0, 0); } else decorFixe(g, S);
      if (S.roue) roue(g, S.roue);
      if (S.souvenirs && S.souvenirs.sorti > 0) { const Q = S.souvenirs, h = LIEU.souvenirs.h, sol = LIEU.sol + 8; g.save(); g.beginPath(); g.rect(0, -900, W, sol + 900); g.clip(); porte(g, 'souvenirs', LIEU.souvenirs.x + (Q.dx || 0), sol + (1 - Q.sorti) * (h + 30), h, Q.ang || 0, Q.lueur || 0); g.restore(); if (Q.sorti < 1 || Q.trappe) { g.fillStyle = 'rgba(8,3,1,0.9)'; g.beginPath(); g.ellipse(960, sol + 1, 268 * cl(Q.trappe === undefined ? 1 : Q.trappe, 0, 1), 9, 0, 0, 7); g.fill(); } }
      if (S.portes) for (const n of ['soleil', 'lune']) if (S.portes[n]) lueurSol(g, n, LIEU.porte[n], LIEU.porte.h, S.portes[n].ang, S.portes[n].lueur); if (S.souvenirs && S.souvenirs.sorti >= 1) lueurSol(g, 'souvenirs', LIEU.souvenirs.x, LIEU.souvenirs.h, S.souvenirs.ang || 0, S.souvenirs.lueur || 0);
      if (S.corde) corde(g, S.corde); g.filter = 'none';
    }
    for (const A of S.acteurs) if (A.pl && A.pl.plan === 'derriere') peindreActeur(g, S, A, base, o);
    if (S.rideau !== null && S.rideau !== undefined && o.rideau) { const im = o.rideau(S.rideau); if (im) { g.save(); poserMat(g, base); if (S.flou > 0.2) g.filter = `blur(${S.flou.toFixed(1)}px)`; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 38; g.shadowOffsetX = 10; g.shadowOffsetY = 12; g.drawImage(im, 0, 0, W, H); g.restore(); } }
    for (const A of S.acteurs) if (A.pl && A.pl.plan !== 'derriere') peindreActeur(g, S, A, base, o);
    if (S.livre) { poserMat(g, base); livre(g, S.livre, S.t); }
    if (S.particules.length) { poserMat(g, base); gerbes(g, S, 'poussiere'); }
    eclairage(g, S, base);
    if (S.particules.length) { poserMat(g, base); gerbes(g, S, 'etoiles'); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (S.vignette > 0) { const v = CACHE.vig || (() => { const c = CACHE.vig = toile(192, 108), q = c.getContext('2d'); q.scale(1, 108 / 192); const r = q.createRadialGradient(96, 96, 52, 96, 96, 132); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = r; q.fillRect(0, 0, 192, 192); return c; })(); g.globalAlpha = S.vignette; g.drawImage(v, 0, 0, W, H); g.globalAlpha = 1; }
    if (S.devant) S.devant(g, base);
    if (S.noir > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(0,0,0,${cl(S.noir, 0, 1)})`; g.fillRect(0, 0, W, H); }
  }

  // ------------------------------------------------------------ états de raccord (vidéo <-> jeu)
  const ROUE0 = () => ({ x: LIEU.roue.x, y: LIEU.roue.y, py: LIEU.roue.y, r: LIEU.roue.r, ang: 0, pied: 1, languette: 0 });
  /** 1.5 : la scène de la roue, au repos */
  function scene15() { const S = etat0(); S.portes = { soleil: { ang: 0, lueur: 0 }, lune: { ang: 0, lueur: 0 } }; S.roue = ROUE0(); return S; }
  /** 4.2 : les deux portes ouvertes et la porte des souvenirs */
  function scene42() { const S = etat0(); S.portes = { soleil: { ang: PORTES.soleil.ref, lueur: 0.25 }, lune: { ang: PORTES.lune.ref, lueur: 0.25 } }; S.souvenirs = { sorti: 1, ang: 0, lueur: 0 }; S.ambiance = [0.62, 0.58, 0.60]; S.spots = [{ x: 960, y: 520, rx: 620, ry: 620, f: 0.5, c: [1, 0.9, 0.68], cone: 0.7 }]; return S; }
  G.Theatre = { FIN13: { x: 545, sol: 800, h: 470 }, W, H, LIEU, IMG, NOMS, PORTES, POSES, OS, charger, dessiner, Acteur, etat0, scene15, scene42, ROUE0, porte, roue, livre, corde, encre, etoile, mat: { mul, Tr, Ro, Ec, app, poserMat, matCam }, f: { cl, mix, lisse, sortie, entree, entre, ressort, hasard, bruit, clone }, CACHE };
})(window);
