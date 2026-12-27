/* Moving pictures on the page: sample bottles, arcade screens, the hanging sign. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const seen = new Set(), items = [];
  const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }); if (calm) requestAnimationFrame(tick); }, { rootMargin: '80px' });
  function scene(el, draw) { items.push({ el, draw }); io.observe(el); }
  function fit(cv, w, h) { const k = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * k), H = Math.round(h * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); return c; }

  /* How hard the reader is shaking the page */
  let push = 0, ly = scrollY, lx = null;
  addEventListener('scroll', () => { push += Math.max(-60, Math.min(60, scrollY - ly)) * .0016; ly = scrollY; }, { passive: true });
  addEventListener('pointermove', e => { if (lx !== null) push += Math.max(-60, Math.min(60, e.clientX - lx)) * .0005; lx = e.clientX; }, { passive: true });

  /* ---- sample bottles: one per issue ---- */
  const KIND = {
    fines: { top: '#c9b48c', low: '#5d4a30', level: .2, n: 150, size: [1, 2.6], sink: 26, col: ['#3f3222', '#6f5a3b', '#e8d8b4'] },
    probe: { top: '#ff8a4c', low: '#c51f1f', level: .24, n: 16, size: [1, 2], sink: -14, col: ['#ffd9b8'] },
    hammer: { top: '#d9822b', low: '#5a2408', level: .22, n: 40, size: [1, 3], sink: 12, col: ['#7a3208', '#f0a355'] },
    foam: { top: '#bfe9ea', low: '#2d8f95', level: .3, n: 34, size: [1.5, 4], sink: -30, col: ['#ffffff'] }
  };
  function bottlePath(c) { c.beginPath(); c.moveTo(72, 40); c.lineTo(72, 66); c.bezierCurveTo(72, 92, 22, 88, 22, 128); c.lineTo(22, 318); c.quadraticCurveTo(22, 340, 44, 340); c.lineTo(156, 340); c.quadraticCurveTo(178, 340, 178, 318); c.lineTo(178, 128); c.bezierCurveTo(178, 88, 128, 92, 128, 66); c.lineTo(128, 40); c.closePath(); }
  document.querySelectorAll('canvas[data-bottle]').forEach(cv => {
    const k = KIND[cv.dataset.bottle], name = cv.dataset.bottle, tape = cv.dataset.tape, yTop = 96 + 244 * k.level;
    const bits = Array.from({ length: k.n }, () => ({ x: 26 + Math.random() * 148, y: yTop + Math.random() * (336 - yTop), r: k.size[0] + Math.random() * (k.size[1] - k.size[0]), c: k.col[Math.random() * k.col.length | 0], s: .5 + Math.random(), p: Math.random() * TAU }));
    const suds = name === 'foam' ? Array.from({ length: 95 }, () => { const u = Math.random(); return { x: 100 + (Math.random() - .5) * (u > .72 ? 50 : 146), y: yTop - 4 - u * 118, r: 5 + Math.random() * 11, p: Math.random() * TAU }; }) : [];
    let a = 0, va = 0, hot = 0; const host = cv.closest('a') || cv;
    host.addEventListener('pointerenter', () => { va += .05; hot = 1; }); host.addEventListener('pointerleave', () => { hot = 0; });
    let shake = 0;
    scene(cv, (t, dt) => {
      const w = cv.clientWidth, h = w * 440 / 280, c = fit(cv, w, h), z = w / 280; c.scale(z, z); c.translate(40, 80);
      va += (-a * 34 - va * 1.9) * dt + push * .9; a = Math.max(-.2, Math.min(.2, a + va * dt)); shake += (Math.min(1, Math.abs(va) * 1.4) - shake) * Math.min(1, dt * 3);
      c.save(); c.translate(100, 340); c.rotate(-a * .12); c.translate(-100, -340);
      const glow = c.createRadialGradient(100, 226, 10, 100, 226, 134); glow.addColorStop(0, k.top + '66'); glow.addColorStop(1, k.top + '00'); c.fillStyle = glow; c.fillRect(-40, 60, 280, 300);
      bottlePath(c); c.fillStyle = 'rgba(255,255,255,.09)'; c.fill();
      c.save(); bottlePath(c); c.clip();
      const surf = x => yTop + Math.tan(a) * (x - 100) + Math.sin(x * .07 + t * 3) * (1 + shake * 5) * .7 + Math.sin(x * .031 - t * 2.1) * (1 + shake * 4) * .6;
      const g = c.createLinearGradient(0, yTop, 0, 340); g.addColorStop(0, k.top); g.addColorStop(1, k.low);
      c.beginPath(); c.moveTo(0, 360); for (let x = 0; x <= 200; x += 5) c.lineTo(x, surf(x)); c.lineTo(200, 360); c.closePath(); c.fillStyle = g; c.globalAlpha = .93; c.fill(); c.globalAlpha = 1;
      const beam = c.createLinearGradient(30, 0, 175, 0); beam.addColorStop(0, 'rgba(255,255,255,.34)'); beam.addColorStop(.3, 'rgba(255,255,255,0)'); beam.addColorStop(.8, 'rgba(0,0,0,.05)'); beam.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = beam; c.fill();
      if (name === 'fines') { const bed = c.createLinearGradient(0, 262, 0, 340); bed.addColorStop(0, 'rgba(48,36,22,0)'); bed.addColorStop(.5, `rgba(48,36,22,${.85 - shake * .5})`); bed.addColorStop(1, 'rgba(38,28,16,1)'); c.fillStyle = bed; c.fillRect(0, 262, 200, 80); }
      bits.forEach(b => {
        const lift = shake * 90 * Math.sin(t * 5 + b.p); b.y += (k.sink * b.s - (k.sink > 0 ? lift : 0)) * dt; b.x += (Math.sin(t * 1.3 + b.p) * 6 + va * 130) * dt;
        const s = surf(b.x) + 3; if (b.x < 26) b.x = 26; if (b.x > 174) b.x = 174;
        if (k.sink > 0) { if (b.y > 336) { b.y = 336 - Math.random() * 6; if (Math.random() < .25 * dt) b.y = s + Math.random() * 30; } if (b.y < s) b.y = s; } else if (b.y < s) { b.y = 336; b.x = 30 + Math.random() * 140; }
        c.fillStyle = b.c; c.globalAlpha = k.sink > 0 ? .85 : .6; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill();
      }); c.globalAlpha = 1;
      if (name === 'hammer') { c.save(); c.translate(108, 262); c.rotate(.5 + a * .8); c.fillStyle = '#c69a5b'; c.fillRect(-6, -128, 12, 150); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(1, -128, 5, 150); c.fillStyle = '#39424a'; c.beginPath(); c.roundRect(-39, 16, 78, 36, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-36, 19, 72, 6); c.restore(); c.fillStyle = 'rgba(150,72,16,.28)'; c.fillRect(0, yTop + 6, 200, 300); }
      suds.forEach(b => { const x = b.x + Math.sin(t * .8 + b.p) * 1.2 + a * 40, r = b.r * (1 + .06 * Math.sin(t * 2 + b.p)); c.beginPath(); c.arc(x, b.y + shake * 6 * Math.sin(b.p + t * 6), r, 0, TAU); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(); c.strokeStyle = 'rgba(80,150,155,.5)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .35, b.y - r * .35, r * .22, 0, TAU); c.fill(); });
      c.beginPath(); for (let x = 0; x <= 200; x += 5) c.lineTo(x, surf(x)); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke();
      c.restore();
      if (name === 'probe') { c.fillStyle = '#1b2430'; c.beginPath(); c.roundRect(91, 2, 18, 192, 7); c.fill(); c.fillStyle = '#e9f3ff'; c.beginPath(); c.arc(100, 202, 9.5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(94, 8, 4, 178); c.strokeStyle = '#1b2430'; c.lineWidth = 5; c.beginPath(); c.moveTo(100, 6); c.bezierCurveTo(100, -40, 170, 10, 200, -24); c.stroke(); }
      else { c.fillStyle = name === 'foam' ? '#e9eef0' : '#20262b'; c.beginPath(); c.roundRect(64, 14, 72, 32, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 9; i++) c.fillRect(68 + i * 7.6, 17, 2.4, 26); }
      if (name === 'foam') { [[58, 30, 13], [70, 12, 15], [92, 3, 17], [116, 7, 16], [136, 24, 14], [146, 46, 11], [52, 52, 12], [44, 74, 9]].forEach(([x, y, r], i) => { c.beginPath(); c.arc(x, y + Math.sin(t + i) * 1.2, r, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.strokeStyle = 'rgba(80,150,155,.35)'; c.lineWidth = 1; c.stroke(); }); }
      c.fillStyle = 'rgba(255,255,255,.30)'; c.beginPath(); c.moveTo(24, 324); c.quadraticCurveTo(100, 338, 176, 324); c.quadraticCurveTo(178, 340, 156, 340); c.lineTo(44, 340); c.quadraticCurveTo(22, 340, 24, 324); c.fill();
      bottlePath(c); c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(35, 140); c.lineTo(35, 292); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(166, 150); c.lineTo(166, 210); c.stroke();
      c.save(); c.translate(100, 290); c.rotate(-.035); c.fillStyle = '#f2ead2'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillRect(-58, -21, 116, 42); c.shadowColor = 'transparent'; c.fillStyle = '#191919'; c.font = '25px "Permanent Marker", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tape, 0, 1); c.restore();
      c.restore();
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
      const s = t * 22; c.fillStyle = '#5b7084'; c.fillRect(0, 0, 160, 120); c.fillStyle = '#2d3c4b'; c.fillRect(0, 0, 160, 40); c.fillStyle = '#7f93a3'; c.fillRect(0, 96, 160, 24);
      for (let i = -1; i < 5; i++) { const x = i * 46 - s % 46; c.fillStyle = '#101c17'; c.fillRect(x, 14, 36, 22); for (let j = 0; j < 6; j++) { const bad = (i + Math.floor(s / 46)) % 4 === 0 && j === 4; c.fillStyle = bad ? ((t * 4 | 0) % 2 ? '#ff3b30' : '#5c1410') : '#4fd36e'; c.fillRect(x + 3 + (j % 3) * 11, 18 + (j / 3 | 0) * 9, 8, 5); } }
      for (let i = -1; i < 4; i++) { const x = i * 70 - (s * 1.4) % 70; c.fillStyle = '#c0532a'; c.fillRect(x, 70, 34, 26); c.fillStyle = '#e8743f'; c.fillRect(x, 70, 34, 6); c.fillStyle = '#39444d'; c.fillRect(x + 34, 78, 36, 9); c.fillStyle = '#ffd23c'; const b = Math.abs(Math.sin(t * 3 + i)) * 5; c.beginPath(); c.arc(x + 52, 62 - b, 4, 0, TAU); c.fill(); }
      const st = (t * 7 | 0) % 2, y = 62 + st; c.fillStyle = '#2f4f86'; c.fillRect(74, y + 24, 5, 13 - st * 3); c.fillRect(82, y + 24, 5, 10 + st * 3); c.fillStyle = '#ff7a00'; c.fillRect(71, y + 10, 19, 15); c.fillStyle = '#fff0b0'; c.fillRect(71, y + 16, 19, 3); c.fillStyle = '#f2bf9f'; c.fillRect(75, y + 1, 12, 10); c.fillStyle = '#ffd400'; c.fillRect(73, y - 3, 17, 5); c.fillRect(76, y - 6, 10, 4);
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

  /* ---- the sign hangs from chains ---- */
  const hang = document.querySelector('.hang');
  if (hang && !calm) { let a = 0, v = 0; hang.addEventListener('pointerdown', () => { v += .5; }); scene(hang, (t, dt) => { v += (-a * 16 - v * .9) * dt + push * 1.1; const lim = innerWidth < 760 ? .05 : .12; a = Math.max(-lim, Math.min(lim, a + v * dt)); hang.style.transform = `rotate(${a + Math.sin(t * .8) * .006}rad)`; }); }

  let prev = 0, off = false;
  function tick(now) { if (off) return; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; if (!document.hidden && !document.body.classList.contains('playing')) { items.forEach(i => { if (seen.has(i.el)) i.draw(now / 1000, dt); }); push *= .6; } if (!calm) requestAnimationFrame(tick); }
  addEventListener('water-pause', e => { off = e.detail; document.documentElement.classList.toggle('still', off); if (!off) requestAnimationFrame(tick); });
  const pb = document.getElementById('pause'); if (pb) pb.addEventListener('click', () => { const on = !off; dispatchEvent(new CustomEvent('water-pause', { detail: on })); pb.textContent = on ? 'Start the motion' : 'Pause the motion'; });
  const go = () => { if (calm) setInterval(() => tick(performance.now()), 1500); requestAnimationFrame(tick); };
  document.fonts ? Promise.all([document.fonts.load('25px "Permanent Marker"', 'Issue'), document.fonts.load('900 14px Anybody')]).then(go, go) : go();
})();
