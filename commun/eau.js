/* =====================================================================
   L'eau (niveau 3.3 et suivants) : flaques, ruisseaux, bassins, rivière.
   Une surface vue de côté : le dessus ondule (plusieurs vagues mêlées),
   la texture d'eau de Louenn (« eau », « eau relief ») défile dans le sens
   du courant, aplatie par la perspective ; reflets (le ciel, les lumières,
   et ce qu'on veut refléter, retourné et ondulé par bandes), transparence
   (le fond se voit sous l'eau peu profonde), éclats de lumière, ronds dans
   l'eau, écume le long des berges et des coques.
   Toutes les coordonnées sont en pixels écran (le niveau convertit).
     const EAU = Eau.creer(ctx, IMG);              // IMG.eau, IMG['eau relief']
     EAU.surface(x0, x1, y, profondeur, t, o)       // bassin, rivière, mare
     EAU.flaque(x, y, largeur, t, o)                // flaque posée sur le sol
     EAU.ruisseau(x0, x1, y, largeur, t, o)         // filet d'eau sur le sol
     EAU.rond(xMonde, yMonde, force) ; EAU.maj(dt) ; EAU.ronds(cam, t)
     EAU.refleter(dessin, yAxe, x0, x1, y0, y1, t, o) // reflet ondulé d'un dessin
   ===================================================================== */
(function () {
  'use strict';
  const { W, H, cl } = J2D;
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  function creer(ctx, IMG) {
    const E = { liste: [], temps: 0 };
    // motif de l'eau, pré-réduit (aplati) : 3 tailles pour la perspective
    const motifs = [0.5, 0.32, 0.2].map(k => { const c = toile(1024 * k, 1024 * k * 0.42), g = c.getContext('2d'); g.drawImage(IMG.eau, 0, 0, c.width, c.height); return c; });
    const reliefs = [0.5, 0.3].map(k => { const c = toile(1024 * k, 1024 * k * 0.4), g = c.getContext('2d'); g.drawImage(IMG['eau relief'], 0, 0, c.width, c.height); return c; });
    // éclat (petite étoile de lumière)
    const ECLAT = toile(32, 32); { const g = ECLAT.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,240,0.6)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
    const KR = 0.36, TMP = toile(1400, 820), TG = TMP.getContext('2d');   // reflets : à basse résolution (couvre 3900 × 2280 px, la caméra qui recule)

    /** bord supérieur ondulé : plusieurs vagues mêlées, qui avancent */
    function vague(x, t, amp, k) { return amp * (0.55 * Math.sin(x * 0.012 * k + t * 1.7) + 0.3 * Math.sin(x * 0.031 * k - t * 2.3 + 1.3) + 0.15 * Math.sin(x * 0.07 * k + t * 3.1)); }
    function chemin(x0, x1, y, t, amp, k, bas) {
      ctx.beginPath(); ctx.moveTo(x0, bas); ctx.lineTo(x0, y + vague(x0, t, amp, k));
      for (let x = x0; x <= x1 + 16; x += 16) ctx.lineTo(Math.min(x, x1), y + vague(Math.min(x, x1), t, amp, k));
      ctx.lineTo(x1, bas); ctx.closePath();
    }
    /** texture qui défile dans le sens du courant, par bandes (petite au loin, grande devant) */
    function texture(x0, x1, y0, y1, t, o) {
      const n = 6, hb = (y1 - y0) / n, v = o.courant || 0;
      for (let i = 0; i < n; i++) {
        const m = motifs[Math.min(2, Math.floor((1 - i / n) * 3))], yy = y0 + i * hb, dx = ((t * v * (0.5 + i / n) + (o.decal || 0)) % m.width + m.width) % m.width;
        ctx.globalAlpha = (o.texture === undefined ? 0.5 : o.texture) * (0.6 + 0.4 * i / n);
        for (let x = x0 - dx - m.width; x < x1; x += m.width) for (let y = yy; y < yy + hb; y += m.height) ctx.drawImage(m, x, y, m.width, Math.min(m.height, yy + hb - y + 1));
      }
      ctx.globalAlpha = 1;
    }
    /** Un bassin, une rivière ou une mare vue de côté. o = { couleur:[haut, bas], ciel, transparence 0..1, courant (px/s), vagues (px), eclats, reflet (fonction(g) dessine ce qu'on reflète, en pixels écran), ecume } */
    E.surface = function (x0, x1, y, prof, t, o) {
      o = o || {}; const amp = o.vagues === undefined ? 4 : o.vagues, bas = y + prof, c0 = o.couleur ? o.couleur[0] : '#3c6e78', c1 = o.couleur ? o.couleur[1] : '#13262c';
      if (x1 < -50 || x0 > W / (o.zoom || 1) + 50) return;
      ctx.save(); chemin(x0, x1, y, t, amp, 1, bas); ctx.clip();
      // le fond de l'eau (dégradé), plus ou moins transparent
      const g = ctx.createLinearGradient(0, y - amp, 0, bas); g.addColorStop(0, rgba(c0, o.transparence === undefined ? 0.85 : 0.85 - 0.5 * o.transparence)); g.addColorStop(1, rgba(c1, o.transparence === undefined ? 0.97 : 0.97 - 0.6 * o.transparence));
      ctx.fillStyle = g; ctx.fillRect(x0, y - amp - 2, x1 - x0, prof + amp + 4);
      // reflet : le ciel (ou la voûte), puis ce qu'on veut refléter, retourné et ondulé
      if (o.ciel) { const gr = ctx.createLinearGradient(0, y, 0, y + Math.min(prof, 260)); gr.addColorStop(0, rgba(o.ciel, 0.42)); gr.addColorStop(1, rgba(o.ciel, 0)); ctx.fillStyle = gr; ctx.fillRect(x0, y - amp, x1 - x0, Math.min(prof, 260) + amp); }
      if (o.reflet) E.refleter(o.reflet, y, x0, x1, y - amp, bas, t, { alpha: o.refletAlpha || 0.4, ecrase: o.ecrase || 0.9 });
      // texture qui défile
      ctx.globalCompositeOperation = 'overlay'; texture(x0, x1, y - amp, bas, t, o); ctx.globalCompositeOperation = 'source-over';
      // reflets de lumière sur les vaguelettes (le relief, en éclaircissant)
      ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.5; const r = reliefs[0], dx = ((t * (o.courant || 0) * 0.7) % r.width + r.width) % r.width;
      for (let x = x0 - dx - r.width; x < x1; x += r.width) for (let yy = y - amp; yy < Math.min(bas, y + 300); yy += r.height) ctx.drawImage(r, x, yy);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      // assombri vers le fond
      const g2 = ctx.createLinearGradient(0, y + 40, 0, bas); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, `rgba(0,0,0,${o.fond === undefined ? 0.35 : o.fond})`); ctx.fillStyle = g2; ctx.fillRect(x0, y, x1 - x0, prof);
      ctx.restore();
      // le dessus : liseré de lumière qui suit les vagues, écume
      ctx.save(); ctx.lineWidth = 2.2; ctx.strokeStyle = o.lisere || 'rgba(235,250,255,0.55)'; ctx.beginPath();
      for (let x = x0; x <= x1; x += 12) { const yy = y + vague(x, t, amp, 1); if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
      ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = o.lisere2 || 'rgba(200,235,255,0.12)'; ctx.stroke(); ctx.restore();
      // éclats de lumière qui scintillent
      if (o.eclats !== 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const n = Math.round((x1 - x0) / 60 * (o.eclats || 1));
        for (let i = 0; i < n; i++) {
          const ph = (i * 7.31) % 6.28, xx = x0 + ((i * 97.3 + t * (o.courant || 0) * 0.6) % (x1 - x0) + (x1 - x0)) % (x1 - x0), yy = y + 4 + ((i * 53.7) % Math.min(prof, 160)) * (0.3 + 0.7 * ((i * 0.37) % 1));
          const a = Math.max(0, Math.sin(t * (2 + (i % 5) * 0.7) + ph)); if (a < 0.6) continue;
          const s = 10 + 14 * (a - 0.6) / 0.4; ctx.globalAlpha = (a - 0.6) * 1.8 * (o.eclatsForce || 0.8); ctx.drawImage(ECLAT, xx - s / 2, yy + vague(xx, t, amp, 1) - s / 2, s, s * 0.6);
        }
        ctx.restore();
      }
    };
    /** Reflet d'un dessin (fonction(g) en pixels écran, à demi-résolution) retourné autour de la ligne yAxe, ondulé par bandes */
    E.refleter = function (dessin, yAxe, x0, x1, y0, y1, t, o) {
      o = o || {}; TG.setTransform(1, 0, 0, 1, 0, 0); TG.clearRect(0, 0, TMP.width, TMP.height); TG.setTransform(KR, 0, 0, KR, 0, 0); dessin(TG, KR);
      const e = o.ecrase || 0.9, n = Math.ceil((y1 - y0) / 6);
      ctx.save(); ctx.globalAlpha = o.alpha || 0.4;
      for (let i = 0; i < n; i++) {
        const yy = y0 + i * 6, d = (yy - yAxe) / e, ys = yAxe - d, off = Math.sin(yy * 0.09 + t * 2.4) * (2 + i * 0.12) + Math.sin(yy * 0.023 - t * 1.3) * 3;
        if (ys < 0 || ys * KR > TMP.height) continue;
        ctx.globalAlpha = (o.alpha || 0.4) * Math.max(0, 1 - i / n * 0.8);
        const a0 = Math.max(0, x0), a1 = Math.min(x1, TMP.width / KR); if (a1 <= a0) continue;
        ctx.drawImage(TMP, a0 * KR, ys * KR, (a1 - a0) * KR, 6 * KR / e, a0 + off, yy, a1 - a0, 6.5);
      }
      ctx.restore();
    };
    /** Flaque posée sur le sol : une ellipse sombre et luisante, qui reflète la lumière (o.ciel), avec ses ronds */
    E.flaque = function (x, y, w, t, o) {
      o = o || {}; const h = w * (o.aplati || 0.12);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w);
      let g = ctx.createRadialGradient(0, 0, w * 0.1, 0, 0, w / 2); g.addColorStop(0, rgba(o.couleur || '#1a2a2c', 0.75)); g.addColorStop(0.8, rgba(o.couleur || '#1a2a2c', 0.6)); g.addColorStop(1, rgba(o.couleur || '#1a2a2c', 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w / 2, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; g = ctx.createRadialGradient(-w * 0.12, -w * 0.08, 0, -w * 0.12, -w * 0.08, w * 0.42); g.addColorStop(0, rgba(o.ciel || '#cfe6e0', 0.35)); g.addColorStop(1, rgba(o.ciel || '#cfe6e0', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w / 2, 0, 7); ctx.fill();
      // vaguelettes qui passent (anneaux)
      const p = (t * 0.35 + (o.ph || 0)) % 1; ctx.strokeStyle = rgba(o.ciel || '#cfe6e0', 0.35 * (1 - p)); ctx.lineWidth = 3 * w / 300; ctx.beginPath(); ctx.ellipse(w * 0.1, 0, w * 0.35 * p, w * 0.35 * p, 0, 0, 7); ctx.stroke();
      ctx.restore();
    };
    /** Ruisseau : filet d'eau couché sur le sol, de x0 à x1, largeur (vue de côté, aplatie) qui peut grandir (fonction de x) */
    E.ruisseau = function (x0, x1, y, largeur, t, o) {
      o = o || {}; if (x1 < -50 || x0 > W * 2) return; const lw = typeof largeur === 'function' ? largeur : () => largeur;
      ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y);
      for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, y - lw(x) * 0.5 + Math.sin(x * 0.02 + t * 2) * 1.5);
      for (let x = x1; x >= x0; x -= 20) ctx.lineTo(x, y + lw(x) * 0.5 + Math.sin(x * 0.017 - t * 1.6) * 1.5);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = rgba(o.couleur || '#2c5256', 0.78); ctx.fillRect(x0, y - 200, x1 - x0, 400);
      ctx.globalCompositeOperation = 'overlay'; texture(x0, x1, y - 60, y + 60, t, { courant: o.courant === undefined ? 120 : o.courant, texture: 0.7 }); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5; const r = reliefs[1], dx = ((t * (o.courant === undefined ? 120 : o.courant)) % r.width + r.width) % r.width;
      for (let x = x0 - dx - r.width; x < x1; x += r.width) ctx.drawImage(r, x, y - 60, r.width, 120);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.restore();
      // liseré clair sur le bord haut
      ctx.save(); ctx.strokeStyle = rgba(o.ciel || '#d8f0f0', 0.35); ctx.lineWidth = 2; ctx.beginPath();
      for (let x = x0; x <= x1; x += 20) { const yy = y - lw(x) * 0.5 + Math.sin(x * 0.02 + t * 2) * 1.5; if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
      ctx.stroke(); ctx.restore();
    };
    /** Ronds dans l'eau (pas, gouttes, rames, éclaboussures) : en pixels du monde */
    E.rond = (x, y, force) => { E.liste.push({ x, y, t: 0, f: force || 1 }); };
    E.maj = (dt) => { E.temps += dt; for (const r of E.liste) r.t += dt; E.liste = E.liste.filter(r => r.t < 1.6); };
    E.ronds = (cam) => {
      ctx.save(); ctx.lineWidth = 2.5;
      for (const r of E.liste) {
        const u = r.t / 1.6, x = cam.sx(r.x), y = cam.sy(r.y);
        for (const k of [1, 0.62]) { const rr = (20 + 120 * r.f) * u * k; ctx.strokeStyle = `rgba(230,248,255,${(0.5 * (1 - u)).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.22, 0, 0, 7); ctx.stroke(); }
      }
      ctx.restore();
    };
    E.vague = vague;
    return E;
  }
  window.Eau = { creer };
})();
