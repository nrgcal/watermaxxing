/* Moving pictures on the page: sample bottles and arcade screens. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const seen = new Set(), items = [];
  const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }); if (calm) requestAnimationFrame(tick); }, { rootMargin: '80px' });
  function scene(el, draw) { items.push({ el, draw }); io.observe(el); }
  function fit(cv, w, h, most = 2) { const k = Math.min(devicePixelRatio || 1, most), W = Math.round(w * k), H = Math.round(h * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); return c; }

  /* How hard the reader is shaking the page */
  let push = 0, ly = scrollY, lx = null;
  addEventListener('scroll', () => { push += Math.max(-60, Math.min(60, scrollY - ly)) * .0016; ly = scrollY; }, { passive: true });
  addEventListener('pointermove', e => { if (lx !== null) push += Math.max(-60, Math.min(60, e.clientX - lx)) * .0005; lx = e.clientX; }, { passive: true });

  /* ---- sample bottles: one picture per issue, with a little life added inside the glass ---- */
  const KIND = {  // top of the liquid, how many bits, their size, which way they drift, their colours
    fines: { top: 146, n: 60, size: [.5, 1.5], drift: 7, col: ['#4a3822', '#8a6b45', '#f0e2c0'], floor: 268 },
    probe: { top: 150, n: 22, size: [.7, 1.9], drift: -16, col: ['#ffe0c4'], floor: 326 },
    foam: { top: 188, n: 26, size: [.7, 2], drift: -20, col: ['#eaffff'], floor: 326 }
  };
  document.querySelectorAll('canvas[data-bottle]').forEach(cv => {
    const name = cv.dataset.bottle, k = KIND[name], img = new Image(); img.src = `photos/bottle-${name}.webp`;
    const bits = k ? Array.from({ length: k.n }, () => ({ x: 30 + Math.random() * 140, y: k.top + Math.random() * (k.floor - k.top), r: k.size[0] + Math.random() * (k.size[1] - k.size[0]), c: k.col[Math.random() * k.col.length | 0], s: .5 + Math.random(), p: Math.random() * TAU })) : [];
    let a = 0, va = 0; const host = cv.closest('a') || cv; host.addEventListener('pointerenter', () => { va += .35; });
    img.onload = () => scene(cv, (t, dt) => {
      const w = cv.clientWidth, c = fit(cv, w, w * 480 / 280, 3), z = w / 280; c.scale(z, z);
      va += (-a * 60 - va * 3.2) * dt + push * .5; a = Math.max(-.045, Math.min(.045, a + va * dt));
      c.translate(140, 420); c.rotate(name === 'fines' || name === 'probe' ? a : 0); c.translate(-140, -420); c.drawImage(img, 0, 0, 280, 480);
      c.translate(40, 80);
      bits.forEach(b => {
        b.y += k.drift * b.s * dt; b.x += (Math.sin(t * 1.1 + b.p) * 4 + va * 60) * dt; b.x = Math.max(30, Math.min(170, b.x));
        if (b.y < k.top) b.y = k.floor; else if (b.y > k.floor) b.y = k.top;
        if (b.x > 36 && b.x < 172 && b.y > 220 && b.y < 278) return; // behind the label
        const edge = Math.min(1, (b.y - k.top) / 14, (k.floor - b.y) / 14); c.globalAlpha = .55 * Math.max(0, edge); c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU);
        if (k.drift < 0) { c.strokeStyle = b.c; c.lineWidth = .7; c.stroke(); } else { c.fillStyle = b.c; c.fill(); }
      }); c.globalAlpha = 1;
    });
  });

  /* ---- arcade screens: each game plays itself ---- */
  const PLAY = {
    'pipe-panic'(c, t) {
      c.fillStyle = '#04101f'; c.fillRect(0, 0, 160, 120); const S = 24, ox = 8, oy = 0;
      const path = [[0, 1], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [4, 1], [5, 1]], cyc = t % 9, set = Math.min(path.length, cyc * 2.6), flow = Math.max(0, (cyc - 4) * 3);
      c.strokeStyle = '#0f3557'; c.lineWidth = 1; for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) c.strokeRect(ox + x * S + 1.5, oy + y * S + 1.5, S - 3, S - 3);
      const mid = ([x, y]) => [ox + x * S + S / 2, oy + y * S + S / 2];
      const run = (n, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, mid(path[0])[1]); for (let i = 0; i < path.length && i <= n; i++) { const m = mid(path[i]); c.lineTo(m[0], m[1]); if (i + 1 > n && path[i + 1]) { const q = mid(path[i + 1]), f = n - i; c.lineTo(m[0] + (q[0] - m[0]) * f, m[1] + (q[1] - m[1]) * f); } } if (n >= path.length) c.lineTo(160, mid(path[9])[1]); c.stroke(); };
      path.forEach((p, i) => { if (i < set) return; const m = mid(p); c.save(); c.translate(m[0], m[1]); c.rotate((i * 1.57) + Math.floor(t * 2 + i) * 1.5708); c.strokeStyle = '#2b567c'; c.lineWidth = 9; c.beginPath(); c.moveTo(-10, 0); c.lineTo(0, 0); c.lineTo(0, 10); c.stroke(); c.restore(); });
      if (set > 0) run(Math.floor(set), '#2f6d99', 11); if (flow > 0) { run(Math.min(flow, 10), '#0fa9d6', 9); run(Math.min(flow, 10), '#8ff3ff', 4); }
      if (cyc > 7.6) { c.fillStyle = (t * 6 | 0) % 2 ? '#fff' : '#39e6ff'; c.font = '900 15px Anybody, sans-serif'; c.textAlign = 'center'; c.fillText('PRESSURE HELD', 80, 116); }
    },
    'flowstate-rpg'(c, t) {
      if (!this.room) { this.room = new Image(); this.room.src = 'rpg/attract.webp'; this.man = new Image(); this.man.src = 'rpg/attract-grady.webp'; }
      const u = (t * .11) % 2, x = u < 1 ? 14 + u * 132 : 146 - (u - 1) * 132; c.imageSmoothingEnabled = true; c.fillStyle = '#3c5a52'; c.fillRect(0, 0, 160, 120);
      if (this.room.naturalWidth) c.drawImage(this.room, 0, 0, 160, 120); if (this.man.naturalWidth) { c.save(); c.translate(x, 112); c.scale(u < 1 ? 1 : -1, 1); c.drawImage(this.man, (t * 10 | 0) % 8 * 100, 0, 100, 142, -19, -45, 38, 54); c.restore(); }
    },
    'sludge-happens'(c, t) {
      const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#8fe0e6'); g.addColorStop(1, '#1c6f80'); c.fillStyle = g; c.fillRect(0, 0, 160, 120);
      c.fillStyle = '#0f2229'; for (let i = 0; i < 17; i++) { c.beginPath(); c.moveTo(i * 10, 12); c.lineTo(i * 10 + 5, 5); c.lineTo(i * 10 + 10, 12); c.fill(); }
      for (let i = 0; i < 9; i++) { const f = (t * .16 + i * .371) % 1, x = 14 + (i * 53) % 134 + Math.sin(t + i) * 4, y = 104 - f * 88, hit = i % 3 === 0 && f > .55; if (hit) { const d = (f - .55) * 2.2; if (d < .5) { c.strokeStyle = `rgba(255,255,255,${1 - d * 2})`; c.lineWidth = 3; c.beginPath(); c.arc(x, 104 - .55 * 88 + d * 0, 6 + d * 40, 0, TAU); c.stroke(); } const fy = 104 - .55 * 88 + (f - .55) * 120; blob(c, x, fy, 6, i); } else blob(c, x, y, 4.5, i); }
      c.fillStyle = '#4a3220'; c.beginPath(); c.moveTo(0, 120); for (let x = 0; x <= 160; x += 8) c.lineTo(x, 101 + Math.sin(x * .06 + t) * 3); c.lineTo(160, 120); c.fill();
      const fx = 80 + Math.sin(t * .6) * 44, fy = 60 + Math.sin(t * 1.1) * 14; c.fillStyle = '#2fbf4a'; c.beginPath(); c.ellipse(fx, fy, 11, 8, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(fx - 6, fy - 7, 4, 0, TAU); c.arc(fx + 6, fy - 7, 4, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(fx - 6, fy - 8, 2, 0, TAU); c.arc(fx + 6, fy - 8, 2, 0, TAU); c.fill();
    },
    'operator-exam'(c, t) {
      c.fillStyle = '#1a1206'; c.fillRect(0, 0, 160, 120); const q = [['IF IT HUMS', ['Tighten it', 'Leave it', 'Report it'], 1], ['THE LEAK IS', ['New', 'Upstream', 'Load-bearing'], 2], ['SCADA SAYS OK', ['Good', 'Go and look', 'Nap'], 1]][(t / 4 | 0) % 3], k = t % 4;
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffcf3a'; c.font = '900 14px Anybody, sans-serif'; c.fillText(q[0].slice(0, Math.floor(k * 22)), 10, 16);
      q[1].forEach((a, i) => { const y = 32 + i * 27, on = k > 2.3 && i === q[2], tr = k > 1 && k < 2.3 && (k * 5 | 0) % 3 === i; c.fillStyle = on ? '#2fd06a' : tr ? '#ffcf3a' : '#3a2a0c'; c.fillRect(10, y, 140, 22); c.fillStyle = on || tr ? '#1a1206' : '#ffe6a0'; c.font = '700 12px Archivo, sans-serif'; c.fillText(a, 18, y + 12); });
    }
  };
  function blob(c, x, y, r, s) { c.fillStyle = '#4a3220'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.6 + s) * r * .6, y + Math.sin(i * 1.6 + s) * r * .6, r * .62, 0, TAU); c.fill(); } }
  document.querySelectorAll('canvas[data-game]').forEach((cv, i) => { cv.width = 480; cv.height = 360; const c = cv.getContext('2d'), glow = cv.parentElement.querySelector('.spill'), gc = glow && glow.getContext('2d'); scene(cv, t => { c.setTransform(3, 0, 0, 3, 0, 0); PLAY[cv.dataset.game](c, t + i * 1.7 + 2); if (gc) gc.drawImage(cv, 0, 0, glow.width, glow.height); }); });

  let prev = 0, off = false;
  function tick(now) { if (off) return; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; if (!document.hidden && !document.body.classList.contains('playing')) { items.forEach(i => { if (seen.has(i.el)) i.draw(now / 1000, dt); }); push *= .6; } if (!calm) requestAnimationFrame(tick); }
  addEventListener('water-pause', e => { off = e.detail; document.documentElement.classList.toggle('still', off); if (!off) requestAnimationFrame(tick); });
  const pb = document.getElementById('pause'); if (pb) pb.addEventListener('click', () => { const on = !off; dispatchEvent(new CustomEvent('water-pause', { detail: on })); pb.textContent = on ? 'Start the motion' : 'Pause the motion'; });
  const go = () => { if (calm) setInterval(() => tick(performance.now()), 1500); requestAnimationFrame(tick); };
  document.fonts ? Promise.all([document.fonts.load('25px "Permanent Marker"', 'Issue'), document.fonts.load('900 14px Anybody')]).then(go, go) : go();
})();
