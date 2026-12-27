/* SL*DGE HAPPENS: dose the solids before they reach the weir, and keep the blanket down. */
(function () {
  const box = document.getElementById('sludgeGame'), cv = document.getElementById('sludgeCv'), c = cv.getContext('2d');
  const msg = document.getElementById('sludgeMsg'), go = document.getElementById('sludgeGo'), pumpBtn = document.getElementById('sludgePump');
  const W = 360, H = 520, WEIR = 62, R = 46, KEY = 'sludge-best';
  let s = null, raf = 0, last = 0, pumping = false;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  function size() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
  const END = ['The permit has limits. So do you.', 'Somebody upstream is running “normal.”', 'We are calling it legacy piping fatigue.', 'Good news: there will be a meeting.'];
  function start() {
    s = { t: 0, score: 0, bad: 0, poly: 6, level: 14, solids: [], sink: [], foam: [], pops: [], next: .4, frog: 9, trip: 0, surge: 0, nextSurge: 24, run: true };
    msg.hidden = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  const pop = (x, y, text, col) => s.pops.push({ x, y, text, col, life: 1.1 });
  const blanketY = () => H - 14 - s.level / 100 * (H - WEIR - 40);
  function violation(x, text) { s.bad++; pop(Math.max(80, Math.min(W - 80, x)), WEIR + 26, text, '#c4122f'); if (s.bad >= 3) end(); }
  function end() {
    s.run = false; pumping = false; const b = best(), n = s.score; if (n > b) try { localStorage.setItem(KEY, n); } catch (e) {}
    msg.querySelector('h3').textContent = 'Permit exceeded';
    msg.querySelector('p').textContent = `${n.toLocaleString('en-US')} points${n > b ? ', your best yet' : `. Your best is ${b.toLocaleString('en-US')}`}. ${END[Math.floor(Math.random() * END.length)]}`;
    go.textContent = 'Run it again'; msg.hidden = false; go.focus({ preventScroll: true });
  }
  function dose(x, y) {
    if (!s || !s.run || y < WEIR) return;
    if (s.poly < 1) { pop(x, y, 'polymer’s empty', '#12211b'); return; }
    s.poly--;
    const hit = s.solids.filter(o => Math.hypot(o.x - x, o.y - y) < R + o.r);
    s.sink.push({ x, y, r: 4, ring: R, life: .35 });
    if (!hit.length) { s.foam.push({ x, life: 5 }); pop(x, y, 'foam', '#0a4c9e'); return; }
    s.solids = s.solids.filter(o => !hit.includes(o));
    const frogs = hit.filter(o => o.frog).length, n = hit.length - frogs;
    if (frogs) { s.score = Math.max(0, s.score - 100); pop(x, y - 22, 'leave the frogs alone', '#c4122f'); }
    if (n) { const pts = n * n * 10; s.score += pts; pop(x, y, '+' + pts, '#12211b'); s.sink.push({ x, y, r: 7 + n * 3, n }); }
  }
  function loop(now) {
    if (box.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (s.run) step(dt); draw(); if (s.run || s.pops.length) raf = requestAnimationFrame(loop);
  }
  function step(dt) {
    s.t += dt; s.poly = Math.min(6, s.poly + dt * .95);
    s.nextSurge -= dt; if (s.nextSurge < 0) { s.surge = 6; s.nextSurge = 26; } s.surge = Math.max(0, s.surge - dt);
    s.next -= dt * (s.surge ? 2.3 : 1);
    if (s.next < 0) { s.next = Math.max(.34, 1.05 - s.t * .008); const a = Math.random() * 6.28;
      s.solids.push({ x: 70 + Math.random() * (W - 140), y: blanketY() - 6, r: 9 + Math.random() * 5, v: 24 + Math.random() * 14 + s.t * .22, a, seed: a }); }
    s.frog -= dt; if (s.frog < 0) { s.frog = 9 + Math.random() * 8; s.solids.push({ x: 60 + Math.random() * (W - 120), y: blanketY() - 6, r: 11, v: 34, a: 0, seed: 1, frog: true }); }
    for (const o of s.solids) { o.y -= o.v * dt; o.a += dt; o.x = Math.max(16, Math.min(W - 16, o.x + Math.sin(o.a * 1.6 + o.seed) * 14 * dt)); }
    s.solids = s.solids.filter(o => { if (o.y > WEIR + 4) return true; if (!o.frog && s.run) violation(o.x, 'solids over the weir'); return false; });
    for (const o of s.sink) { if (o.ring) o.life -= dt; else o.y += (70 + o.r * 3) * dt; }
    const by = blanketY();
    s.sink = s.sink.filter(o => { if (o.ring) return o.life > 0; if (o.y < by) return true; s.level += 1.3 * o.n; return false; });
    s.trip = Math.max(0, s.trip - dt);
    if (pumping && !s.trip) { s.level -= 17 * dt; if (s.level < 5) { s.level = 5; s.trip = 3; pop(W / 2, by - 20, 'sucked air, pump tripped', '#c4122f'); } }
    if (s.level > 58) { s.level = 34; violation(W / 2, 'blanket washed out'); }
    s.foam = s.foam.filter(f => (f.life -= dt) > 0);
    s.pops = s.pops.filter(p => { p.y -= 22 * dt; return (p.life -= dt) > 0; });
    pumpBtn.textContent = s.trip ? 'Resetting' : 'Hold to pump sludge'; pumpBtn.disabled = !!s.trip;
  }
  function draw() {
    c.fillStyle = '#cfe3d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#7fbfd0'; c.fillRect(8, WEIR, W - 16, H - WEIR - 8);
    c.fillStyle = '#12211b'; c.fillRect(0, WEIR - 14, 8, H); c.fillRect(W - 8, WEIR - 14, 8, H); c.fillRect(0, H - 8, W, 8);
    for (let x = 8; x < W - 8; x += 16) { c.beginPath(); c.moveTo(x, WEIR + 5); c.lineTo(x + 8, WEIR - 5); c.lineTo(x + 16, WEIR + 5); c.fill(); }
    const by = blanketY(), hi = s.level > 45;
    c.strokeStyle = '#c4122f'; c.setLineDash([6, 6]); c.lineWidth = 2; const ly = H - 14 - .58 * (H - WEIR - 40); c.beginPath(); c.moveTo(10, ly); c.lineTo(W - 10, ly); c.stroke(); c.setLineDash([]);
    c.fillStyle = hi ? '#6b3b1c' : '#5d4632'; c.beginPath(); c.moveTo(8, H - 8); c.lineTo(8, by);
    for (let x = 8; x <= W - 8; x += 12) c.lineTo(x, by + Math.sin(x * .05 + s.t * 1.4) * 3); c.lineTo(W - 8, by); c.lineTo(W - 8, H - 8); c.fill();
    c.save(); c.translate(W / 2, H - 16); c.strokeStyle = '#c9b8a4'; c.lineWidth = 4; const arm = Math.cos(s.t * .9) * 150; c.beginPath(); c.moveTo(-arm, 0); c.lineTo(arm, 0); c.stroke(); c.restore();
    for (const o of s.solids) {
      if (o.frog) { c.fillStyle = '#00734a'; c.beginPath(); c.ellipse(o.x, o.y, 12, 9, 0, 0, 7); c.fill(); c.beginPath(); c.arc(o.x - 6, o.y - 8, 4.5, 0, 7); c.arc(o.x + 6, o.y - 8, 4.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(o.x - 6, o.y - 9, 2.4, 0, 7); c.arc(o.x + 6, o.y - 9, 2.4, 0, 7); c.fill(); continue; }
      c.fillStyle = o.y < WEIR + 90 ? '#c4122f' : '#4a3626'; for (let i = 0; i < 5; i++) { const a = i * 1.257 + o.a * .4, r = o.r * (.42 + .16 * Math.sin(o.seed * 9 + i * 2)); c.beginPath(); c.arc(o.x + Math.cos(a) * o.r * .52, o.y + Math.sin(a) * o.r * .52, r, 0, 7); c.fill(); }
    }
    for (const o of s.sink) { if (o.ring) { c.strokeStyle = `rgba(255,255,255,${o.life * 2.6})`; c.lineWidth = 4; c.beginPath(); c.arc(o.x, o.y, o.ring * (1.1 - o.life), 0, 7); c.stroke(); } else { c.fillStyle = '#5d4632'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(o.x + Math.cos(i * 1.26) * o.r * .6, o.y + Math.sin(i * 1.26) * o.r * .6, o.r * .6, 0, 7); c.fill(); } } }
    c.fillStyle = '#fff'; for (const f of s.foam) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(f.x + i * 13, WEIR + 14 + Math.abs(i) * 2, 13 * Math.min(1, f.life), 0, 7); c.fill(); }
    c.fillStyle = '#12211b'; c.textAlign = 'left'; c.font = '800 22px Archivo,sans-serif'; c.fillText(s.score.toLocaleString('en-US'), 12, 30);
    c.textAlign = 'right'; c.font = '700 15px Archivo,sans-serif'; c.fillText(`${s.bad} of 3 violations`, W - 12, 28);
    c.textAlign = 'center'; c.font = '600 13px Archivo,sans-serif'; c.fillText('Polymer', 146, 14);
    for (let i = 0; i < 6; i++) { const f = Math.max(0, Math.min(1, s.poly - i)); c.fillStyle = '#12211b33'; c.fillRect(95 + i * 17, 20, 14, 16); c.fillStyle = '#0a4c9e'; c.fillRect(95 + i * 17, 20 + 16 * (1 - f), 14, 16 * f); }
    if (s.surge) { c.fillStyle = '#ffc629'; c.fillRect(8, WEIR + 30, W - 16, 28); c.fillStyle = '#12211b'; c.textAlign = 'center'; c.font = '800 15px Archivo,sans-serif'; c.fillText('Mill bypass. They say it’s running normal.', W / 2, WEIR + 49); }
    c.textAlign = 'center'; c.font = '800 16px Archivo,sans-serif'; for (const p of s.pops) { c.strokeStyle = '#ffffffd9'; c.lineWidth = 4; c.strokeText(p.text, p.x, p.y); c.fillStyle = p.col; c.fillText(p.text, p.x, p.y); }
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); dose((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); });
  const off = () => { pumping = false; };
  pumpBtn.addEventListener('pointerdown', e => { e.preventDefault(); pumping = true; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => pumpBtn.addEventListener(n, off));
  pumpBtn.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.key === ' ' && !box.hidden && s && s.run) { e.preventDefault(); pumping = true; } }); addEventListener('keyup', e => { if (e.key === ' ') off(); }); addEventListener('blur', off);
  go.addEventListener('click', start); size();
  window.sludge = { open() { size(); if (!s) { msg.hidden = false; } else if (s.run) { last = performance.now(); raf = requestAnimationFrame(loop); } }, close() { pumping = false; cancelAnimationFrame(raf); }, get state() { return s; } };
})();
