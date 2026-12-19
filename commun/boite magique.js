/* =====================================================================
   La boîte magique de Cacasouille (artefact du niveau 2.3) : une arme
   réutilisable dans les niveaux suivants (2.6, 4.4…).
   Elle s'ouvre devant elle et libère une onde : un cercle de lumière de lune
   qui grandit, avec les motifs peints sur la boîte (lunes, soleils, étoiles).
     const boite = J2D.boiteMagique();
     boite.lancer(x, y, { rayon: 640 });
     boite.maj(dt, (onde, r0, r1) => …)   // appelé à chaque pas : l'onde vient de passer de r0 à r1
     boite.eclairer(lum, cam) ; boite.dessiner(ctx, cam) ;
     boite.dessinerBoite(ctx, IMG, x, y, largeur, ouverture 0..1, sens)   // la boîte vue de côté, tenue en main
   Depuis le 19 décembre : J2D.boiteMagique('soleil') donne la boîte jumelle
   de Roromanus (boîte du Soleil, niveaux 3.2 et 3.3) : même onde, lumière
   d'or et de feu, motifs de soleils et d'étoiles, images « boite soleil … ».
   Sans argument : la boîte de la Lune de Cacasouille, inchangée.
   ===================================================================== */
(function () {
  'use strict';
  const { cl, lerp, W } = J2D;
  const sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  // motifs dorés, dessinés une fois (64 × 64)
  const MOTIFS = ['lune', 'soleil', 'etoile'].map(n => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.fillStyle = '#ffe3a0'; g.shadowColor = 'rgba(255,210,120,0.9)'; g.shadowBlur = 8;
    if (n === 'lune') { g.beginPath(); g.arc(0, 0, 19, 0.75, 5.53); g.arc(8, 0, 15, 5.2, 1.08, true); g.closePath(); g.fill(); }
    if (n === 'etoile') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8.5 : 21; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
    if (n === 'soleil') { g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 9.5 : (i % 4 ? 17 : 22); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
    return c;
  });
  // couleurs de l'onde : [souffle intérieur, milieu, liseré], trois anneaux, halo de la lumière, éclat du départ, intérieur de la boîte ouverte
  const THEMES = {
    lune: { c: ['90,130,255', '130,170,255', '225,236,255'], anneaux: ['235,242,255', '255,224,160', '170,195,255'], halo: '120,160,255', eclat: ['235,242,255', '150,185,255'], dedans: ['215,228,255', '120,150,255'], motifs: [0, 1, 2], prefixe: 'boite' },
    soleil: { c: ['255,140,30', '255,180,70', '255,244,205'], anneaux: ['255,246,214', '255,210,110', '255,150,60'], halo: '255,180,90', eclat: ['255,246,214', '255,190,90'], dedans: ['255,236,180', '255,160,60'], motifs: [1, 2, 1], prefixe: 'boite soleil' },
  };
  J2D.boiteMagique = function (theme) {
    const TH = THEMES[theme] || THEMES.lune;
    const B = { ondes: [], theme: theme || 'lune', prefixe: TH.prefixe };
    B.lancer = (x, y, o) => {
      o = o || {}; const n = o.motifs || 18;
      B.ondes.push({ x, y, t: 0, rayon: o.rayon || 640, duree: o.duree || 0.85, r: 0, touches: new Set(), motifs: Array.from({ length: n }, (_, i) => ({ a: i / n * 6.283 + Math.random() * 0.2, m: TH.motifs[i % 3], k: 0.7 + Math.random() * 0.7, v: 0.82 + Math.random() * 0.24, s: Math.random() < 0.5 ? -1 : 1 })) });
    };
    B.maj = (dt, f) => {
      for (const o of B.ondes) { const r0 = o.r; o.t += dt; o.r = o.rayon * sortie(o.t / o.duree); if (f && r0 < o.r) f(o, r0, o.r); }
      B.ondes = B.ondes.filter(o => o.t < o.duree + 0.5);
    };
    B.eclairer = (lum, cam) => { for (const o of B.ondes) { const a = cl(1 - o.t / (o.duree + 0.45), 0, 1), z = cam.z || 1; lum.ajouter(cam.sx(o.x) * z, cam.sy(o.y) * z, (o.r * 2.3 + 260) * z, 0.98 * a, `rgba(${TH.halo},${(0.34 * a).toFixed(3)})`); } };
    B.dessiner = (ctx, cam) => {
      for (const o of B.ondes) {
        const u = cl(o.t / o.duree, 0, 1), a = cl((o.duree + 0.5 - o.t) / 0.7, 0, 1), x = cam.sx(o.x), y = cam.sy(o.y), r = Math.max(1, o.r);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        // souffle intérieur, puis trois liserés
        const e = lerp(150, 60, u), r0 = Math.max(0, r - e), g = ctx.createRadialGradient(x, y, r0, x, y, r + 8);
        g.addColorStop(0, `rgba(${TH.c[0]},0)`); g.addColorStop(0.7, `rgba(${TH.c[1]},${0.2 * a})`); g.addColorStop(0.95, `rgba(${TH.c[2]},${0.6 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, Math.PI * 2); ctx.closePath(); ctx.moveTo(x + r0, y); ctx.arc(x, y, r0, 0, Math.PI * 2, true); ctx.closePath(); ctx.fill('evenodd');
        for (const [k, l, c] of [[1, 5, TH.anneaux[0]], [0.9, 2.5, TH.anneaux[1]], [0.74, 1.5, TH.anneaux[2]]]) { ctx.strokeStyle = `rgba(${c},${(k * 0.8 * a).toFixed(3)})`; ctx.lineWidth = l; ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.stroke(); }
        // éclat au départ
        if (o.t < 0.35) { const b = 1 - o.t / 0.35, gb = ctx.createRadialGradient(x, y, 0, x, y, 260); gb.addColorStop(0, `rgba(${TH.eclat[0]},${0.8 * b})`); gb.addColorStop(0.3, `rgba(${TH.eclat[1]},${0.4 * b})`); gb.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gb; ctx.fillRect(x - 260, y - 260, 520, 520); }
        for (const m of o.motifs) { const d = r * m.v * 0.95, an = m.a + m.s * o.t * 0.5, s = 64 * m.k; ctx.globalAlpha = a * 0.95; ctx.save(); ctx.translate(x + Math.cos(an) * d, y + Math.sin(an) * d); ctx.rotate(m.s * o.t * 2.4); ctx.drawImage(MOTIFS[m.m], -s / 2, -s / 2, s, s); ctx.restore(); }
        ctx.restore();
      }
    };
    /** La boîte vue de côté (charnière vers l'héroïne), dessous au point (x, y). ouv 0 = fermée, 1 = ouverte ; sens 1 = elle s'ouvre vers la droite */
    B.dessinerBoite = (ctx, IMG, x, y, w, ouv, sens) => {
      const F = IMG[TH.prefixe + ' cote'], Ba = IMG[TH.prefixe + ' cote base'], L = IMG[TH.prefixe + ' cote couvercle'], k = w / F.width;
      ctx.save(); ctx.translate(x, y); ctx.scale(sens || 1, 1);
      if (ouv <= 0.02) ctx.drawImage(F, -w / 2, -F.height * k, w, F.height * k);
      else {
        const wb = Ba.width * k, hb = Ba.height * k, xb = -wb / 2, yb = -hb, xc = xb + wb * 0.035, yc = yb + hb * 0.3, lw = L.width * k, lh = L.height * k;
        const couv = () => { ctx.save(); ctx.translate(xc, yc); ctx.rotate((1 - Math.min(1, ouv)) * 1.5); ctx.drawImage(L, -lw * 0.62, -lh * 0.98, lw, lh); ctx.restore(); };
        couv();
        ctx.drawImage(Ba, xb, yb, wb, hb);
        ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(xb + wb * 0.5, yb + hb * 0.15, 0, xb + wb * 0.5, yb + hb * 0.15, w * 1.1); g.addColorStop(0, `rgba(${TH.dedans[0]},${0.85 * cl(ouv, 0, 1)})`); g.addColorStop(1, `rgba(${TH.dedans[1]},0)`); ctx.fillStyle = g; ctx.fillRect(xb - w, yb - w, wb + 2 * w, w * 1.45);
      }
      ctx.restore();
    };
    B.motifs = MOTIFS;
    return B;
  };
})();
