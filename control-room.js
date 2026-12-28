/* The FLOWSTATE plant's control panel. Opens over the page when the status feed is tapped; pictures are in panel/. */
(function () {
  const PIC = n => `panel/${n}.webp?v=28ca3a72`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, rnd = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
  const pics = {}, pic = (n, src) => { if (!pics[n]) { const i = new Image(); i.decoding = 'async'; i.src = src || PIC(n); pics[n] = i; i.onerror = () => setTimeout(() => { delete pics[n]; }, 2500); } return pics[n]; }, ok = i => i.complete && i.naturalWidth;

  /* ---- words ---- */
  const WINDOWS = [
    { t: 'WET WELL<br>HIGH LEVEL', say: 'Start pump 2. Pump 2 will say no. Start another pump.', on: /WET WELL|FLOW ALERT|RAS FLOW/ },
    { t: 'TURBIDITY<br>8.4 NTU', say: 'Look at the number. Look at the water. Believe the water.', on: /TURBIDITY|TSS|UV INT/ },
    { t: 'CLARIFIER 2<br>TORQUE', say: 'The rake has found something. It may be the missing wrench.', on: /CLARIFIER|SLUDGE/ },
    { t: 'POLYMER<br>FEED HIGH', say: 'Somebody turned the dial. You can turn it back.', on: /POLYMER|CHEMICAL|CAKE/ },
    { t: '<i>p</i>H LOW<br>3.7', say: 'It was already like that.', on: /PH:|CHLORINE|DO PROBE/ },
    { t: 'BLOWER 2<br>185°F', say: 'Point the break room fan at it. Bring the fan back.', on: /BLOWER|DIGESTER|BACKWASH/ },
    { t: 'SCADA<br>COMM DELAY', say: 'This alarm happened twelve seconds ago.', on: /SCADA/ },
    { t: 'RACCOON<br>IN MCC-4', say: 'It was relocated from MCC-3. It considers this a promotion.', on: /raccoon|paw prints|wildlife/ },
    { t: 'GREG', say: 'There is no procedure for Greg.', on: /greg/ }
  ];
  const SAY = {
    ack: ['Acknowledged. Nothing was fixed.', 'Acknowledged. The alarm knows you know.', 'Acknowledged. Grady calls that a start.', 'Acknowledged. That is most of the job.'],
    none: 'Nothing to acknowledge. Enjoy the next nine seconds.',
    lamp: ['Lamp test passed. The lamps are the only part that works.', 'All nine lamps work. That was the good news.'],
    horn: ['Horn off. The alarms are still alarming.', 'Horn on. You asked for this.'],
    pump: { 1: ['Pump 1 stopped. The wet well noticed.', 'Pump 1 is running. It sounds like that on purpose.'], 3: ['Pump 3 stopped. It was humming something reflective.', 'Pump 3 is running. Humming has resumed.'] },
    two: ['Pump 2 declined.', 'Pump 2 has filed a grievance. HR gave it a case number.', 'Pump 2 says the other pumps are too loud.', 'Pump 2 would like that request in writing.', 'Pump 2 is thinking about it.'],
    quiet: 'No pumps are running. It is very peaceful. That is how you know.',
    dose: ['', 'Normal dose. The vendor is proud of you.', 'Double the polymer. The clarifier looks interested.', 'Three times the dose. Micah is laminating something.', 'Four times the dose. Somebody downstairs just said a word.', 'Five times the dose. This is how Issue 1 happened.'],
    flow: ['You tapped the flow meter. It says it is spiritually accurate.', 'The flow meter moved. It was only being polite.', 'You tapped it again. That counts as calibration.'],
    ph: ['You tapped the pH gauge. It went to 7, then thought better of it.', 'Still 3.7. It was already like that.', '3.7. Nobody wants to be the one to write it down.'],
    morale: ['Morale does not respond to tapping. Management has tried.', 'Someone tightened a bolt and morale improved.', 'Morale is fine. Please stop measuring it.'],
    guard: 'You lifted the guard. Greg wrote that note for a reason.',
    red: 'That button is not connected to anything. The power dip was a coincidence.',
    arm: 'The raccoon has been asked to leave. It has been asked before.',
    idle: ['If it ain’t alarming, don’t touch it.', 'SCADA lies. Trust your gut.', 'Tap the glass on a gauge. Everyone does.', 'Loud noises are normal. Silence is bad.', 'Clock out when you’re ready. Nobody ever is.']
  };
  const turn = {}; const next = (k, list) => list[(turn[k] = (turn[k] === undefined ? -1 : turn[k]) + 1) % list.length];

  /* ---- the panel ---- */
  const root = el('div', 'cr'); root.id = 'controlRoom'; root.hidden = true; root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'FLOWSTATE plant control panel');
  const dial = (name, unit, marks, from, to, arcs) => { const A = v => (-128 + 256 * (v - from) / (to - from)) * Math.PI / 180, at = (v, r) => `${(Math.sin(A(v)) * r).toFixed(1)} ${(-Math.cos(A(v)) * r).toFixed(1)}`; let s = '';
    for (const [a, b, c] of arcs) s += `<path d="M${at(a, 36.4)}A36.4 36.4 0 ${A(b) - A(a) > Math.PI ? 1 : 0} 1 ${at(b, 36.4)}" fill="none" stroke="${c}" stroke-width="3.6"/>`;
    for (let i = 0; i <= 40; i++) { const v = from + (to - from) * i / 40, big = i % 10 === 0, mid = i % 5 === 0; s += `<path d="M${at(v, 38.4)}L${at(v, big ? 31 : mid ? 33 : 35)}" stroke="#1d1b17" stroke-width="${big ? 1.5 : .7}"/>`; }
    for (const [v, t] of marks) { const [x, y] = at(v, 25.6).split(' '); s += `<text x="${x}" y="${(+y + 2.6).toFixed(1)}" font-size="7.6">${t}</text>`; }
    return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${s}<text y="29.6" font-size="8.8" font-weight="700">${name}</text><text y="37" font-size="6.4">${unit}</text><g class="needle"><path d="M-1.5 9L-.5-35.5L.5-35.5L1.5 9Z" fill="#c4221f"/><circle r="5" fill="#22282c"/><circle r="1.9" fill="#aab2b5"/></g></svg><i class="glass"></i>`; };
  root.innerHTML = `<div class="steel"></div><div class="stage">
    <div class="head"><p class="plate"><b>FLOWSTATE WWTP</b></p><button type="button" class="key ivory" data-do="out">CLOCK OUT</button></div>
    <div class="ann">${WINDOWS.map((w, i) => `<button type="button" class="win" style="--x:${i % 3};--y:${i / 3 | 0}" data-win="${i}" aria-label="${w.t.replace('<br>', ' ').replace(/<.*?>/g, '')} alarm"><i></i><span>${w.t}</span></button>`).join('')}</div>
    <div class="acks"><button type="button" class="key yellow" data-do="ack">ACKNOWLEDGE</button><button type="button" class="key ivory" data-do="lamp">LAMP TEST</button><button type="button" class="key blue" data-do="horn" aria-pressed="false">HORN</button></div>
    <div class="mon"><div class="crt"><div class="scr"><canvas></canvas><p class="say" aria-hidden="true"></p><i class="lines"></i></div><button type="button" class="poke" aria-label="Tap the screen"></button></div>
      <div class="pages">${['PLANT', 'TRENDS', 'CAMERAS', 'LOG'].map((p, i) => `<button type="button" class="key ivory" data-page="${i}" aria-pressed="${!i}">${p}</button>`).join('')}</div></div>
    <div class="dials"><button type="button" class="dial" data-dial="flow" aria-label="Flow gauge">${dial('FLOW', 'GPM', [[0, '0'], [400, '400'], [800, '800'], [1200, '1200'], [1600, '1600']], 0, 1600, [[600, 1050, '#3f9a5c'], [1300, 1600, '#c4221f']])}</button>
      <button type="button" class="dial" data-dial="ph" aria-label="pH gauge, reading 3.7">${dial('pH', 'supposedly', [[0, '0'], [3.5, '3.5'], [7, '7'], [10.5, '10.5'], [14, '14']], 0, 14, [[6, 9, '#3f9a5c']])}<b class="tape">already like that</b></button>
      <button type="button" class="dial" data-dial="morale" aria-label="Morale gauge">${dial('MORALE', 'per shift', [[0, 'Mon'], [5, 'OK'], [10, 'Fri']], 0, 10, [[0, 2, '#c4221f'], [8, 10, '#3f9a5c']])}</button></div>
    <div class="deck2">${[1, 2, 3].map(n => `<button type="button" class="tog" data-pump="${n}" aria-pressed="${n !== 2}" aria-label="Pump ${n}"><i></i><span class="tag">PUMP ${n}</span></button>`).join('')}
      <button type="button" class="knob" data-do="knob" aria-label="Polymer dose, 1 of 5"><i></i>${[1, 2, 3, 4, 5].map(n => `<em style="--a:${-112 + 56 * (n - 1)}deg">${n}</em>`).join('')}<span class="tag">POLYMER</span></button>
      <button type="button" class="big" data-do="big" aria-label="Large red button under a guard"><i></i><b class="tape">DO NOT TOUCH</b></button></div>
    </div><div class="over"><canvas class="foam" aria-hidden="true"></canvas><button type="button" class="arm" tabindex="-1" aria-label="Raccoon arm"></button><div class="dark" aria-hidden="true"></div></div><p class="vh" role="status"></p>
    <div class="report" hidden></div>`;
  const $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)], stage = $('.stage'), scr = $('.scr canvas'), g = scr.getContext('2d'), sayEl = $('.say'), live = $('[role=status]'), foamCv = $('.foam'), fg = foamCv.getContext('2d'), arm = $('.arm'), report = $('.report');
  const wins = $$('.win'), pumpsEl = $$('.tog'), knob = $('.knob'), big = $('.big'), needles = Object.fromEntries($$('.dial').map(d => [d.dataset.dial, d.querySelector('.needle')]));

  /* ---- state ---- */
  let open = false, S, raf = 0, prev = 0, u = 1, wide = false, feedAt = 0, feedClock = 0, offs = [], track, sound = null;
  const fresh = () => ({ t: 0, page: 0, pump: { 1: true, 2: false, 3: true }, asks: 0, dose: 1, level: 64, flow: 840, alarm: WINDOWS.map(() => 0), clear: [], log: [], hist: [], lift: 0, busy: false, horn: false, said: '', saidAt: 0, idleAt: 12, foam: 0, cam: 0, camAt: 0, trend: 0, trendAt: 0, arm: 24, touched: 0, over: false, morale: 5.2,
    n: { acked: 0, asked: 0, taps: 0, red: 0, coon: 0, foam: 0 }, dial: { flow: { v: 0, s: 0 }, ph: { v: 0, s: 0 }, morale: { v: 0, s: 0 } } });
  const clock = () => { const s = 3 * 3600 + 17 * 60 + Math.floor(S.t); return [s / 3600 | 0, s / 60 % 60 | 0, s % 60].map(v => String(v).padStart(2, '0')); };
  function log(text, mine) { S.log.push({ at: clock().slice(0, 2).join(':'), text, mine }); if (S.log.length > 40) S.log.shift(); }
  function say(text, mine = true, quiet, mute) { S.said = text; S.saidAt = S.t; S.idleAt = S.t + 11; if (!mute) live.textContent = text; if (!quiet) log(text, mine); if (calm) sayEl.textContent = text; }

  /* ---- sound: silent until the horn is switched on ---- */
  function tone(f, len, vol, type = 'square', at = 0) { if (!S.horn || !sound) return; const o = sound.createOscillator(), a = sound.createGain(), l = sound.createBiquadFilter(), t = sound.currentTime + at; o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 1500; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(l).connect(a).connect(sound.destination); o.start(t); o.stop(t + len); }
  const click = () => { tone(1900, .03, .12); tone(240, .05, .14, 'triangle', .012); }, honk = () => { tone(415, .34, .07); tone(311, .34, .06); };

  /* ---- alarms ---- */
  function lamp(i) { wins[i].dataset.on = S.alarm[i]; }
  function raise(i) { if (S.alarm[i] === 1) return; S.alarm[i] = 1; lamp(i); honk(); }
  function settle() { for (let i = 0; i < 9; i++) if (S.alarm[i] === 2 && S.t > S.clear[i]) { S.alarm[i] = i === 4 || i === 0 && S.level > 90 || i === 3 && S.dose > 2 ? 2 : 0; lamp(i); } }
  function feed(text, first) {
    if (!S || !text) return; log(text); const i = WINDOWS.findIndex(w => w.on.test(text)); if (i >= 0 && (!first || first === 'tapped')) raise(i);
  }
  function watchFeed(dt) {                                   // the same feed that runs along the top of the screen sets off the alarms
    feedClock += dt; if (feedClock < .4 || !track) return; feedClock = 0;
    if (calm || document.documentElement.classList.contains('still')) { if (S.t - feedAt > 6) { feedAt = S.t; feed(track.children[rnd() * track.children.length | 0].textContent); } return; }
    const x = -new DOMMatrix(getComputedStyle(track).transform).m41 + innerWidth - 90; let k = watchFeed.k; if (k === undefined || x < offs[k] - 40) { k = offs.findIndex(o => o > x); if (k < 0) return; }
    while (k < offs.length && offs[k] < x) feed(track.children[k++].textContent); watchFeed.k = k;
  }

  /* ---- controls ---- */
  const frame = (e, n) => { e.style.setProperty('--f', n); };
  function setPump(n, on) { S.pump[n] = on; const b = pumpsEl[n - 1]; b.setAttribute('aria-pressed', on); frame(b, 1); setTimeout(() => frame(b, on ? 2 : 0), calm ? 0 : 70); click(); }
  function flip(n) {
    if (n === 2) {
      if (S.pump[2]) { setPump(2, false); return say('Pump 2 stopped. It says this is what it wanted all along.'); }
      S.asks++; S.n.asked++; setPump(2, true); if (S.asks % 6 === 0) { say('Pump 2 is running. Nobody say anything.'); return setTimeout(() => { if (open && S.pump[2]) { setPump(2, false); say('Pump 2 stopped. It has made its point.'); } }, 9000); }
      return setTimeout(() => { if (!open || !S.pump[2]) return; setPump(2, false); say(SAY.two[(S.asks - 1) % 6]); }, 750);
    }
    setPump(n, !S.pump[n]); say(!S.pump[1] && !S.pump[2] && !S.pump[3] ? SAY.quiet : SAY.pump[n][+S.pump[n]]);
  }
  let knobAt = 0, knobTo = 0;
  function dose(n) { S.dose = n; knobTo = (n - 1) * 2; knob.setAttribute('aria-label', `Polymer dose, ${n} of 5`); say(SAY.dose[n]); click(); if (n > 2) raise(3); if (n === 5) S.n.foam = 1; }
  function press(b) { if (!b) return; b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 160); click(); }
  function lampTest() { root.classList.add('test'); setTimeout(() => root.classList.remove('test'), 1300); }
  function redButton() {
    if (S.busy) return;
    if (!S.lift) { S.lift = 1; [1, 2].forEach((f, i) => setTimeout(() => frame(big, f), i * 90)); click(); say(SAY.guard); big.setAttribute('aria-label', 'Large red button, guard lifted'); return void setTimeout(() => { if (open && S.lift && !S.busy) { S.lift = 0; frame(big, 1); setTimeout(() => frame(big, 0), 90); } }, 9000); }
    S.busy = true; S.n.red++; frame(big, 3); click(); say('Everything is happening.', true); WINDOWS.forEach((w, i) => raise(i)); setTimeout(() => frame(big, 2), 220);
    const step = (ms, f) => setTimeout(() => open && f(), ms); if (!calm) root.classList.add('shake');
    step(1500, () => { root.classList.remove('shake'); root.classList.add('out'); S.said = ''; }); step(3300, () => { root.classList.remove('out'); lampTest(); });
    step(4700, () => { S.alarm = S.alarm.map((a, i) => i === 4 ? 2 : 0); WINDOWS.forEach((w, i) => lamp(i)); say(SAY.red); S.lift = 0; S.busy = false; frame(big, 1); setTimeout(() => frame(big, 0), 90); });
  }
  const KEYS = {
    ack() { const n = S.alarm.filter(a => a === 1).length; S.alarm.forEach((a, i) => { if (a === 1) { S.alarm[i] = 2; S.clear[i] = S.t + 6 + rnd() * 9; lamp(i); } }); S.n.acked += n; S.morale += n ? .3 : 0; say(n ? S.n.acked >= 10 && S.n.acked - n < 10 ? 'That is ten acknowledged. Acknowledged is not the same as fixed.' : next('ack', SAY.ack) : SAY.none); },
    lamp() { lampTest(); say(next('lamp', SAY.lamp)); },
    horn(b) { S.horn = !S.horn; b.setAttribute('aria-pressed', S.horn); if (S.horn) { try { sound = sound || new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); } catch (e) {} honk(); } say(SAY.horn[+S.horn]); },
    knob(b, e) { let n; if (e && e.detail) { const r = b.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - 34 * u)) * 180 / Math.PI, far = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - 34 * u) > 21 * u; if (far) n = clamp(Math.round((a + 112) / 56) + 1, 1, 5); } if (!n || n === S.dose) n = S.dose % 5 + 1; dose(n); },
    big: redButton, out: () => clockOut()
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !S || S.over && !b.closest('.report')) return; S.touched = S.t; S.arm = Math.max(S.arm, S.t + 9);
    if (b.dataset.do) { if (b.classList.contains('key')) press(b); KEYS[b.dataset.do](b, e); }
    else if (b.dataset.win) { press(b); say(WINDOWS[b.dataset.win].say); }
    else if (b.dataset.page) { press(b); page(+b.dataset.page); }
    else if (b.dataset.pump) flip(+b.dataset.pump);
    else if (b.dataset.dial) { const k = b.dataset.dial; S.n.taps++; S.dial[k].s += k === 'ph' ? 15.5 : 9; tone(2600, .02, .08, 'sine'); if (k === 'morale' && (turn.morale || 0) % 3 === 0 && turn.morale !== undefined) S.morale += 1.4; say(next(k, SAY[k])); }
    else if (b.classList.contains('poke')) { if (S.page === 2) { S.cam = (S.cam + 1) % 4; S.camAt = S.t; camSay(); } else if (S.page === 1) { S.trend = (S.trend + 1) % 4; S.trendAt = S.t; trendSay(); } else page((S.page + 1) % 4); click(); }
    else if (b === arm) { say(SAY.arm); retreat(); }
  });
  function page(n) { S.page = n; $$('[data-page]').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); S.camAt = S.trendAt = S.t; if (n === 2) camSay(); if (n === 1) trendSay(); }

  /* ---- screen: plant, trends, cameras, log ---- */
  const G = '#5dffa0', DIM = '#2f9a63', AMB = '#ffc04a', RED = '#ff6a55', mono = s => `500 ${s}px "JetBrains Mono",ui-monospace,Menlo,monospace`;
  let VW = 352, VH = 142;
  const text = (t, x, y, c = G, s = 11, al = 'left') => { g.fillStyle = c; g.font = mono(s); g.textAlign = al; g.fillText(t, x, y); };
  let coonGlyph; function glyph() { if (coonGlyph) return coonGlyph; const q = document.createElement('canvas'), c = q.getContext('2d'); q.width = q.height = 64; c.font = '50px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🦝', 32, 36); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#4dff96a0'; c.fillRect(0, 0, 64, 64); return coonGlyph = q; }
  function plant() {
    const w = VW, h = wide ? VH * .66 : VH, m = h * .5, X = f => 8 + f * (w - 16), line = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }, r = Math.min((w - 16) * .073, h * .2), dash = -S.t * 26;
    text('Overview', 8, 15, G, 11.5); text(clock().join(':'), w - 8, 15, G, 11.5, 'right');
    const wx = X(.03), ww = X(.15) - wx, wy = m - h * .2, wh = h * .4, cx = [X(.465), X(.62), X(.775)], px = X(.27), py = [m - h * .2, m, m + h * .2], fx = X(.88);
    const running = S.pump[1] || S.pump[2] || S.pump[3]; g.lineWidth = 1.4; g.strokeStyle = DIM; g.setLineDash([]); line([[wx + ww, m], [X(.2), m]]); line([[X(.2), py[0]], [X(.2), py[2]]]); py.forEach((y, i) => { line([[X(.2), y], [X(.362), y]]); }); line([[X(.362), py[0]], [X(.362), py[2]]]);
    g.strokeStyle = running ? G : DIM; g.setLineDash(running ? [5, 5] : [2, 6]); g.lineDashOffset = calm ? 0 : dash; line([[X(.362), m], [fx, m]]); line([[fx + X(.05) - 8, m], [w - 6, m]]); g.setLineDash([5, 5]); line([[0, m - 8], [wx, m - 8]]); g.setLineDash([]);
    // wet well
    const lv = clamp(S.level, 0, 118) / 100, hot = S.level > 90; g.fillStyle = hot ? RED : '#2c8f5c'; g.globalAlpha = .75; g.fillRect(wx + 1.5, wy + wh * (1 - Math.min(1, lv)), ww - 3, wh * Math.min(1, lv)); g.globalAlpha = 1; if (lv > 1) { g.fillStyle = RED; g.fillRect(wx - 6, wy - 3, ww + 12, 3); } g.strokeStyle = G; g.strokeRect(wx, wy, ww, wh); text(Math.round(S.level) + '%', wx + ww / 2, wy + wh + 14, hot ? RED : G, 11, 'center'); text('Wet well', 8, wy + wh + 27, DIM, 10);
    // pumps
    py.forEach((y, i) => { const on = S.pump[i + 1], q = h > 180 ? 10 : 9; g.fillStyle = '#04140c'; g.strokeStyle = on ? G : RED; g.beginPath(); g.arc(px, y, q, 0, TAU); g.fill(); g.stroke(); g.save(); g.translate(px, y); if (on) g.rotate(S.t * 5); g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(0, 0); g.lineTo(Math.cos(k * TAU / 3) * (q - 2.5), Math.sin(k * TAU / 3) * (q - 2.5)); } g.stroke(); g.restore(); text('P' + (i + 1), px + q + 2.5, y - 4, on ? G : RED, 9); });
    // clarifiers
    cx.forEach((x, i) => { const bad = i === 1 && S.alarm[2]; g.fillStyle = '#04140c'; g.strokeStyle = bad ? AMB : G; g.lineWidth = 1.4; g.beginPath(); g.arc(x, m, r, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = .5; g.beginPath(); g.arc(x, m, r - 4, 0, TAU); g.stroke(); g.globalAlpha = 1; const a = S.t * (i === 1 ? (bad ? .1 : .5) : .42) + i; g.lineWidth = 2.4; line([[x - Math.cos(a) * r, m - Math.sin(a) * r], [x + Math.cos(a) * r, m + Math.sin(a) * r]]); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x, m, 3, 0, TAU); g.fill(); text(String(i + 1), x, m + r + 13, bad ? AMB : DIM, 10, 'center'); });
    g.lineWidth = 1.4; g.strokeStyle = G; g.strokeRect(fx, m - r, X(.05) - 8 + 2, r * 2); for (let i = 1; i < 5; i++) line([[fx + 2, m - r + i * r * .4], [fx + X(.05) - 8, m - r + i * r * .4]]);
    text('Clarifiers', cx[1], m + r + 27, DIM, 10, 'center'); text(Math.round(S.flow) + ' GPM', w - 8, wy + wh + 27, G, 10, 'right');
    // the raccoon has the run of the place
    const p = S.t * 15 % (w + 60) - 30, up = m - r - (h > 180 ? 22 : 11); g.strokeStyle = DIM; g.lineWidth = 1; line([[X(.38), up + 7], [X(.97), up + 7]]); if (p > X(.4) && p < X(.95)) { g.save(); g.translate(p, up - 1 + Math.abs(Math.sin(S.t * 7)) * -2); g.drawImage(glyph(), -9, -9, 18, 18); g.restore(); }
  }
  const TRENDS = [['Flow, GPM', 'Flow is trending toward adventure.'], ['Coffee, cups', 'Cup number four went well. Five is a judgment call.'], ['Greg', 'Greg’s confidence is up. His accuracy is on a different chart.'], ['Questions from the superintendent', 'Mostly quiet. It will be Monday again.']], trendSay = auto => say(TRENDS[S.trend][1], true, true, auto);
  function overview() { plant(); if (!wide) return; const y = VH * .66 + 14; g.strokeStyle = '#1d6b43'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke(); logs(y + 4); }
  function trends() {
    const w = VW, h = VH, x0 = 32, x1 = w - 10, y0 = 29, y1 = h - 12, T = S.trend; text(TRENDS[T][0], 8, 15, G, 11.5); text(`${T + 1} of 4`, w - 8, 15, DIM, 10, 'right');
    g.strokeStyle = '#1d6b43'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 4; i++) { const y = y0 + (y1 - y0) * i / 4; g.moveTo(x0, y); g.lineTo(x1, y); } const sh = S.t * 8 % 40; for (let x = x1 - sh; x > x0; x -= 40) { g.moveTo(x, y0); g.lineTo(x, y1); } g.stroke();
    const plot = (f, c, dash) => { g.strokeStyle = c; g.lineWidth = 2; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= 90; i++) { const x = x0 + (x1 - x0) * i / 90, y = y1 - (y1 - y0) * clamp(f(i / 90, S.t - (1 - i / 90) * 40), -.05, 1.12); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]); }, tick = (v, t) => text(t, x0 - 4, y1 - (y1 - y0) * v + 4, DIM, 9, 'right');
    if (T === 0) { plot(q => { const H = S.hist, i = H.length - 1 - Math.round((1 - q) * 80); return (i < 0 ? 840 + Math.sin(q * 30) * 24 : H[i]) / 1600; }, G); tick(0, '0'); tick(.5, '800'); tick(1, '1.6k'); }
    if (T === 1) { plot((q, t) => clamp(Math.floor(q * 4.99) / 6 + (q > .96 ? .02 * Math.sin(S.t * 40) : 0) + .16, 0, 1), AMB); tick(0, '0'); tick(.5, '3'); tick(1, '6'); }
    if (T === 2) { plot((q, t) => .9 + .05 * Math.sin(t * .5) + .06 * q, AMB); plot((q, t) => .2 + .1 * Math.sin(t * .9) + .07 * Math.sin(t * 2.3), G, [4, 4]); text('Confidence', x0 + 6, y0 + 25, AMB, 10); text('Accuracy', x0 + 6, y1 - 6, G, 10); }
    if (T === 3) { plot((q, t) => { const d = (t / 13 % 1 + 1) % 1; return .05 + .95 * Math.exp(-Math.pow((d - .5) * 14, 2)); }, G); text('Tue', x0 + 6, y1 - 6, DIM, 9); text('Mon', x1 - 4, y0 + 11, DIM, 9, 'right'); }
    if (S.t - S.trendAt > 11) { S.trend = (T + 1) % 4; S.trendAt = S.t; if (S.t - S.touched > 9) trendSay(true); }
  }

  /* Security cameras: the RPG's rooms, seen on a bad monitor */
  const CAMS = [
    { room: 'pumps', name: 'Pump station', at: [316, 296, 330], say: 'Greg is checking the pumps by ear.' },
    { room: 'clarifierDeck', name: 'Clarifier 1', at: [400, 236, 330], say: 'There is an unauthorized rider on the rake arm.' },
    { room: 'breakroom', name: 'Break room', at: [622, 182, 350], say: 'That is the sample fridge. The raccoon has been told.' },
    { room: 'control', name: 'Control room', at: [404, 206, 420], say: 'This is you. Please don’t turn around.' }
  ], camSay = auto => say(CAMS[S.cam].say, true, true, auto), feedCv = document.createElement('canvas'), f = feedCv.getContext('2d'); let shot = -1;
  const rpg = n => pic('rpg-' + n, `rpg/${n}.webp`);
  function coon(kind, x, y, flip = 1, k = 1) { const i = pic('raccoon'), [sx, sy] = { sit: [0, 0], up: [1, 0], walk0: [2, 0], walk1: [0, 1], walk2: [1, 1], walk3: [2, 1] }[kind]; f.save(); f.translate(x, y); f.scale(flip * k, k); f.fillStyle = '#0006'; f.beginPath(); f.ellipse(0, 0, 22, 8, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, sx * 260, sy * 220, 260, 220, -65, -74, 130, 110); if (kind === 'sit' && S.t % 4 > .25) { f.fillStyle = '#fff'; f.shadowColor = '#fff'; f.shadowBlur = 7; for (const s of [-1, 1]) { f.beginPath(); f.arc(s * 6.6, -32, 2.2, 0, TAU); f.fill(); } } f.restore(); }
  const person = (sheet, sx, sy, x, y) => { const i = rpg(sheet); f.fillStyle = '#0006'; f.beginPath(); f.ellipse(x, y, 21, 8, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, sx, sy, 250, 354, x - 48, y - 112.6, 96, 136); };
  function cameras() {
    if (S.t - S.camAt > 12) { S.cam = (S.cam + 1) % 4; S.camAt = S.t; if (S.t - S.touched > 9) camSay(true); }
    const C = CAMS[S.cam], bg = rpg(C.room), age = S.t - S.camAt, w = 300, h = Math.round(w * VH / VW), n = Math.floor(S.t * 6) + S.cam * 1e6;
    if (n !== shot) {
      shot = n; if (feedCv.width !== w || feedCv.height !== h) { feedCv.width = w; feedCv.height = h; } const k = w / C.at[2], pan = Math.sin(S.t * .25) * 9; f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.fillStyle = '#123'; f.fillRect(0, 0, w, h);
      f.setTransform(k, 0, 0, k, w / 2 - (C.at[0] + pan) * k, h / 2 - C.at[1] * k); if (ok(bg)) f.drawImage(bg, 0, 0, 780, 440);
      if (S.cam === 0) { const i = pic('greg'); f.fillStyle = '#0005'; f.beginPath(); f.ellipse(300, 332, 62, 13, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, 215, 276, 170, 100); f.fillStyle = '#fff'; f.font = '700 15px sans-serif'; for (let z = 0; z < 3; z++) { const q = (S.t * .35 + z / 3) % 1; f.globalAlpha = 1 - q; f.fillText('Z', 352 + q * 26 + Math.sin(q * 9) * 4, 292 - q * 52); } f.globalAlpha = 1; const p = S.t * 22 % 560 - 40; coon('walk' + (Math.floor(S.t * 6) % 4), 130 + p, 304, 1, .66); }
      if (S.cam === 1) {
        const P = rpg('clarifierDeck-parts'), a = S.t * .34, q = 1.22, D = ['deck', 'post', 'rail'].map(z => rpg('bridge-' + z)); if (ok(P)) f.drawImage(P, 540, 0, 538, 450, 611 / 2.2, 254 / 2.2, 538 / 2.2, 450 / 2.2);
        const lay = (i, z) => { if (!ok(i)) return; f.save(); f.translate(400, 223 - z * q); f.scale(1, .669); f.rotate(a); f.drawImage(i, -100 * q * .9, -15.2 * q, 200 * q * .9, 30.4 * q); f.restore(); }; lay(D[0], 5); lay(D[0], 7); for (let z = 9; z < 26; z += 3) lay(D[1], z); lay(D[2], 27); if (ok(P)) f.drawImage(P, 1080, 0, 528, 402, 616 / 2.2, 254 / 2.2, 528 / 2.2, 402 / 2.2);
        coon('sit', 400 + Math.cos(a) * 62, 223 - 14 + Math.sin(a) * 62 * .669, 1, .74);
      }
      if (S.cam === 2) { person('crew', 750, 0, 540, 236); coon(age % 7 < 5.4 ? 'up' : 'sit', 708, 206, 1, .82); }
      if (S.cam === 3) { const many = Math.min(6, 1 + Math.floor(age / 1.7)), spots = [[462, 270], [340, 280], [520, 262], [276, 266], [408, 289], [580, 284]]; person('grady-hardhat', 0, 708, 398, 232); spots.slice(0, many).sort((a, b) => a[1] - b[1]).forEach(p => coon('sit', p[0], p[1], 1, .74)); }
      f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'color'; f.fillStyle = '#7fb592'; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'overlay'; f.fillStyle = '#0a1a12b8'; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'source-over';
      f.fillStyle = '#d8ffe60c'; for (let i = 0; i < 90; i++) f.fillRect(rnd() * w, rnd() * h, 14 + rnd() * 30, 1); if (age < .35) { for (let y = 0; y < h; y += 2) { f.fillStyle = `rgba(200,255,220,${rnd() * .7})`; f.fillRect(0, y, w, 1.4); } } const bar = S.t * 30 % (h + 50) - 40; f.fillStyle = '#d8ffe614'; f.fillRect(0, bar, w, 26);
    }
    g.imageSmoothingEnabled = true; g.drawImage(feedCv, 0, 0, VW, VH); g.fillStyle = '#04140cb0'; g.fillRect(0, 0, VW, 20); text(`Cam ${S.cam + 1}  ${C.name}`, 8, 14, G, 11); text(clock().join(':'), VW - 8, 14, G, 11, 'right'); if (S.t % 1.4 < .8) { g.fillStyle = RED; g.beginPath(); g.arc(VW - 72, 10, 3.4, 0, TAU); g.fill(); }
  }
  function logs(top = 0) {
    const s = 11, lh = 15, cols = Math.floor((VW - 56) / (s * .602)); let y = VH - 5; g.save(); g.beginPath(); g.rect(0, top, VW, VH - top); g.clip();
    for (let i = S.log.length - 1; i >= 0 && y > top - 4; i--) { const L = S.log[i], rows = []; if (y - s < top) break; let r = ''; for (const w of L.text.split(' ')) { if ((r + ' ' + w).trim().length > cols) { rows.push(r); r = w; } else r = (r + ' ' + w).trim(); } rows.push(r); for (let k = rows.length - 1; k >= 0 && y - s >= top; k--) { text(rows[k], 48, y, L.mine ? AMB : G, s); if (!k) text(L.at, 8, y, DIM, s); y -= lh; } y -= 3; }
    g.restore();
  }
  function screen() {
    const cw = scr.clientWidth, ch = scr.clientHeight, d = Math.min(devicePixelRatio || 1, 3), w = Math.round(cw * d), h = Math.round(ch * d); if (scr.width !== w || scr.height !== h) { scr.width = w; scr.height = h; }
    VW = wide ? 470 : 352; const k = w / VW; VH = h / k - (wide ? 46 : 37); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, VW, h / k); g.shadowBlur = 0;
    const warm = clamp((S.t - .5) / .5, 0, 1); if (warm < 1) { if (warm > 0) { g.fillStyle = '#d6ffe6'; const q = warm < .5 ? 1.4 : (warm - .5) * 2 * VH; g.globalAlpha = 1 - warm * .8; g.fillRect(VW * (.5 - Math.min(.5, warm)), VH / 2 - q / 2, VW * Math.min(1, warm * 2), q); g.globalAlpha = 1; } return; }
    [overview, trends, cameras, () => logs()][S.page](); g.strokeStyle = '#1d6b43'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, VH + .5); g.lineTo(VW, VH + .5); g.stroke();
  }

  /* ---- foam: too much polymer comes up from below, over everything but the dial ---- */
  const lumps = [], fly = [], hand = { x: -999, y: 0, at: -9 };
  function foam(dt) {
    const goal = [0, 0, 0, .1, .27, .6][S.dose], W = foamCv.clientWidth, H = foamCv.clientHeight; S.foam += (goal - S.foam) * (1 - Math.exp(-dt * (goal > S.foam ? .55 : .9)));
    if (S.foam < .004) { if (foamCv.dataset.on) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, foamCv.width, foamCv.height); delete foamCv.dataset.on; } return; }
    foamCv.dataset.on = 1; const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * d), h = Math.round(H * d); if (foamCv.width !== w || foamCv.height !== h) { foamCv.width = w; foamCv.height = h; } fg.setTransform(d, 0, 0, d, 0, 0); fg.clearRect(0, 0, W, H);
    const n = Math.round(clamp(W / 402 / Math.max(.8, u), 1, 3.4) * 54); while (lumps.length < n) { const i = lumps.length; lumps.push({ x: (i * .7549 + .5) % 1, z: (i * .5698 + .5) % 1, s: .55 + rnd() * .75, p: rnd() * TAU, k: rnd() * 4 | 0, r: rnd() * TAU, f: rnd() < .5 ? -1 : 1, dx: 0, dy: 0, lag: rnd() }); lumps.sort((a, b) => b.z - a.z || a.s - b.s); }
    const kb = knob.getBoundingClientRect(), pr = foamCv.getBoundingClientRect(), kx = kb.left - pr.left + kb.width / 2, ky = kb.top - pr.top + 34 * u, top = H * (1 - S.foam), size = 150 * u;
    lumps.sort((a, b) => a.z - b.z); for (let i = 0; i < n; i++) {
      const q = lumps[i], swell = Math.sin(S.t * .7 + q.p) * 9 + Math.sin(S.t * 1.9 + q.p * 2) * 3, surf = top + Math.sin(q.x * 9 + 1) * 26 * u + Math.sin(q.x * 23) * 17 * u + q.lag * 16 * u; let x = q.x * (W + size * .5) - size * .25 + Math.sin(S.t * .5 + q.p) * 5, y = surf + q.z * (H - top + size * .2) + swell + size * .2;
      const push = (cx, cy, R, m) => { const ex = x + q.dx - cx, ey = y + q.dy - cy, l = Math.hypot(ex, ey) || 1; if (l < R) { q.dx += ex / l * (R - l) * m; q.dy += ey / l * (R - l) * m; } }; push(kx, ky, (wide ? 104 : 88) * u, .6); if (S.t - hand.at < .25) push(hand.x - pr.left, hand.y - pr.top, 92 * u, .45); q.dx *= Math.exp(-dt * 1.1); q.dy *= Math.exp(-dt * 1.1); x += q.dx; y += q.dy;
      const im = pic('foam-' + (q.k + 1)), z = size * q.s * (1 + Math.sin(S.t * 1.3 + q.p) * .03); if (y - z * .5 > H || !ok(im)) continue; fg.save(); fg.translate(x, y); fg.rotate(q.r + Math.sin(S.t * .4 + q.p) * .06); fg.scale(q.f, 1); fg.drawImage(im, -z * .625, -z * .5, z * 1.25, z); fg.restore();
    }
    if (rnd() < dt * 9 * S.foam && fly.length < 26) fly.push({ x: rnd() * W, y: top + 20, r: (2 + rnd() * 8) * u, v: 20 + rnd() * 40, p: rnd() * TAU, e: S.t + 1 + rnd() * 3 });
    for (let i = fly.length - 1; i >= 0; i--) { const b = fly[i]; b.y -= b.v * dt; if (S.t > b.e || b.y < 0) { fly.splice(i, 1); continue; } const x = b.x + Math.sin(S.t * 2 + b.p) * 9; fg.beginPath(); fg.arc(x, b.y, b.r, 0, TAU); fg.fillStyle = '#ffffff2e'; fg.fill(); fg.strokeStyle = '#ffffffb8'; fg.lineWidth = 1.1; fg.stroke(); fg.beginPath(); fg.arc(x - b.r * .35, b.y - b.r * .35, b.r * .2, 0, TAU); fg.fillStyle = '#fffd'; fg.fill(); }
  }
  root.addEventListener('pointermove', e => { if (S) { hand.x = e.clientX; hand.y = e.clientY; hand.at = S.t; } }); root.addEventListener('pointerdown', e => { if (S) { hand.x = e.clientX; hand.y = e.clientY; hand.at = S.t; } });

  /* ---- the raccoon reaches up and helps ---- */
  let reach = null;
  function visit() {                                         // in from the right on a phone, from below on a wide screen, so the fur shows
    const n = !S.pump[2] && S.asks ? 2 : 3, b = pumpsEl[n - 1].getBoundingClientRect(), box = root.getBoundingClientRect(), A = wide ? -52 : -76, rad = A * Math.PI / 180, x = b.left - box.left + b.width / 2 + 3 * u, y = b.top - box.top + (S.pump[n] ? 26 : 50) * u;
    const off = Math.min((box.width - x) / -Math.sin(rad), (box.height - y) / Math.cos(rad)) + 90 * u, T = (d, side = 0, r = 0) => `translate(${x - 65 * u}px,${y - 18 * u}px) rotate(${A + r}deg) translate(${side}px,${d}px)`, flick = (S.pump[n] ? 13 : -13) * u;
    S.arm = S.t + 3; if (!ok(pic('arm'))) return; S.arm = S.t + 46 + rnd() * 30; S.n.coon++; arm.style.visibility = 'visible';
    const k = calm ? [{ transform: T(0) }, { transform: T(0) }] : [{ transform: T(off, 0, 8), easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: T(66 * u, 14 * u, 6), offset: .22, easing: 'ease-in-out' }, { transform: T(58 * u, -20 * u, -7), offset: .36, easing: 'ease-in-out' }, { transform: T(30 * u, 12 * u, 5), offset: .5, easing: 'ease-in-out' }, { transform: T(-4 * u, flick * .5, 0), offset: .62, easing: 'ease-in' }, { transform: T(-4 * u, -flick * .5, -2), offset: .67 }, { transform: T(0, -flick * .5, 1), offset: .8, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: T(off, 0, 6) }];
    reach = arm.animate(k, { duration: 3600, fill: 'forwards' }); const me = reach; setTimeout(() => { if (open && reach === me && !S.busy) { setPump(n, !S.pump[n]); raise(7); S.morale += 1; say(n === 2 ? 'A raccoon started pump 2 on the first try. Please don’t take it personally.' : S.pump[n] ? `Pump ${n} was started by a raccoon. Good instincts.` : `Pump ${n} was stopped by a raccoon.`); } }, 3600 * .645); me.onfinish = () => { arm.style.visibility = 'hidden'; reach = null; };
  }
  function retreat() { if (!reach) return; const at = getComputedStyle(arm).transform; reach.onfinish = null; reach.cancel(); reach = null; arm.animate([{ transform: at }, { transform: at + ` translate(0,${Math.max(root.clientWidth, root.clientHeight)}px)` }], { duration: 300, easing: 'ease-in' }).onfinish = () => { arm.style.visibility = 'hidden'; }; }

  /* ---- every frame ---- */
  function loop(now) {
    if (!open) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; if (document.hidden) return; S.t += dt;
    const out = [1, 2, 3].reduce((a, n) => a + (S.pump[n] ? 420 : 0), 0), was = S.level; S.level = clamp(S.level + (838 + Math.sin(S.t * .3) * 20 - out) * .0034 * dt, 34, 118); S.flow += (out + Math.sin(S.t * 1.7) * 9 - S.flow) * Math.min(1, dt * 2); if (Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) { S.hist.push(S.flow); if (S.hist.length > 90) S.hist.shift(); }
    if (S.level > 90 && was <= 90) raise(0); if (S.level > 103 && was <= 103) say('The wet well is at 103%. That is not supposed to be a number.');
    S.morale += ((S.dose === 5 ? 9.4 : 5 - S.alarm.filter(a => a === 1).length * .45) - S.morale) * dt * .12; S.morale = clamp(S.morale, .3, 9.7);
    const aim = { flow: S.flow / 1600, ph: 3.7 / 14, morale: S.morale / 10 }; for (const k in aim) { const q = S.dial[k]; q.s += ((aim[k] - q.v) * 90 - q.s * (k === 'ph' ? 5 : 7)) * dt * (calm ? .4 : 1); q.v += q.s * dt * .55; if (k !== 'ph' && S.t > 1) q.v += Math.sin(S.t * 23 + aim[k] * 40) * .0006; needles[k].setAttribute('transform', `rotate(${(-128 + 256 * clamp(q.v, -.02, 1.04)).toFixed(2)})`); }
    if (knobAt !== knobTo && (loop.k = (loop.k || 0) + dt) > .035) { loop.k = 0; knobAt += Math.sign(knobTo - knobAt); frame(knob, knobAt); }
    if (!S.over) { settle(); watchFeed(dt); if (S.t > S.arm && S.t - S.touched > 5 && !S.busy && !reach) visit(); }
    if (S.t > S.idleAt && !S.over) { S.said = next('idle', SAY.idle); S.saidAt = S.t; S.idleAt = S.t + 13; if (calm) sayEl.textContent = S.said; }
    if (S.horn && S.alarm.includes(1) && Math.floor(S.t / 1.6) !== Math.floor((S.t - dt) / 1.6)) honk();
    if (!calm) { const c = S.t < 1 ? '' : S.said.slice(0, Math.floor((S.t - S.saidAt) * 46)); if (sayEl.textContent !== c) sayEl.textContent = c; }
    screen(); foam(dt);
  }

  /* ---- size: the whole panel fits the screen ---- */
  function fit() {
    const T = document.querySelector('.ticker-wrapper').offsetHeight, W = innerWidth, H = innerHeight - T; wide = W / H > 1.05; root.style.setProperty('--top', T + 'px'); const s = wide ? Math.max(Math.min(W / 1206, H / 566), .6) : Math.max(Math.min(W / 402, H / 678), Math.min(W / 402, .8)); u = s * (wide ? 1.25 : 1); root.classList.toggle('wide', wide); root.style.setProperty('--s', s.toFixed(4)); root.style.setProperty('--h', H + 'px');
    if (track) offs = [...track.children].map(c => c.offsetLeft); watchFeed.k = undefined;
  }

  /* ---- clocking out ---- */
  function clockOut() {
    const n = S.n, m = Math.floor(S.t / 60), sec = Math.floor(S.t % 60), some = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`, spent = m ? some(m, 'minute') : some(sec, 'second'); S.over = true; retreat();
    const note = n.red ? 'Pressed the red button. Everyone presses the red button.' : S.dose === 5 || n.foam ? 'We are not going to talk about the foam.' : n.acked >= 10 ? 'Acknowledged everything and fixed nothing. Management material.' : n.asked >= 4 ? 'Asked pump 2 nicely, several times. Pump 2 has mentioned it to HR.' : !n.acked ? 'Watched the alarms like a campfire. Good instincts.' : 'The plant is still here. That’s a good shift.';
    const rows = [['On the panel', spent], ['Alarms acknowledged', n.acked], ['Alarms fixed', 0], ['Times pump 2 was asked', n.asked], ['Gauges tapped', n.taps], ['Pumps run by raccoons', n.coon]];
    report.innerHTML = `<div class="sheet"><h2 tabindex="-1">Shift report</h2><dl>${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><p>${note}</p><p class="sig">Grady</p><div class="go"><button type="button" class="btn" data-r="back">Back to the site</button><button type="button" class="btn plain" data-r="send">Send my report</button><button type="button" class="txt" data-r="stay">Stay for another shift</button></div></div>`;
    report.hidden = false; report.querySelector('h2').focus({ preventScroll: true });
    report.onclick = async e => { const r = e.target.closest('button')?.dataset.r; if (r === 'back') close(); if (r === 'stay') { report.hidden = true; S.over = false; say('Another shift. Nobody made you do this.'); }
      if (r === 'send') { const words = `I ran the FLOWSTATE plant for ${spent}. Alarms acknowledged: ${n.acked}. Alarms fixed: 0.`, url = 'https://watermaxxing.com/control-room'; try { if (navigator.share) await navigator.share({ text: words, url }); else { await navigator.clipboard.writeText(words + ' ' + url); e.target.textContent = 'Report copied'; } } catch (err) { if (err.name !== 'AbortError') e.target.textContent = 'That did not send'; } } };
  }

  /* ---- in and out ---- */
  const rest = () => document.querySelectorAll('body>main,body>header,body>footer'), hint = () => document.querySelector('.dnt'), label = w => document.querySelector('.feedtap')?.setAttribute('aria-label', w + ' the FLOWSTATE control panel');
  async function enter(tapped) {
    if (open) return; open = true; S = fresh(); Object.keys(turn).forEach(k => delete turn[k]); track = document.getElementById('tickerTrack'); if (!root.isConnected) document.body.append(root); if (hint()) hint().textContent = 'You touched it'; label('Close'); fit();
    const need = ['ann-off', 'ann-on', wide ? 'crtw' : 'crt', 'gauge', 'toggle', 'knob', 'big', 'plate', 'btn-ivory-0', 'btn-ivory-1', 'btn-yellow-0', 'btn-yellow-1', 'btn-blue-0', 'btn-blue-1'].map(n => pic(n).decode().catch(() => {})); await Promise.race([Promise.all(need), new Promise(r => setTimeout(r, 2500))]); if (!open) return;
    pumpsEl.forEach((b, i) => { frame(b, i === 1 ? 0 : 2); b.setAttribute('aria-pressed', i !== 1); }); knobAt = knobTo = 0; frame(knob, 0); frame(big, 0); $('[data-do=horn]').setAttribute('aria-pressed', false); page(0); S.alarm[4] = 2; WINDOWS.forEach((w, i) => lamp(i)); lumps.length = fly.length = 0; report.hidden = true; root.classList.remove('out', 'shake', 'test', 'bye'); sayEl.textContent = '';
    root.hidden = false; document.body.classList.add('at-panel'); document.documentElement.classList.add('at-panel'); rest().forEach(e => { e.inert = true; }); fit(); if (location.hash !== '#control-room') history.pushState({ panel: 1 }, '', '#control-room');
    ['arm', 'raccoon', 'greg', 'foam-1', 'foam-2', 'foam-3', 'foam-4'].forEach(n => pic(n)); CAMS.forEach(c => rpg(c.room)); ['clarifierDeck-parts', 'bridge-deck', 'bridge-post', 'bridge-rail', 'crew', 'grady-hardhat'].forEach(rpg);
    setTimeout(lampTest, calm ? 0 : 620); if (tapped) feed(tapped, 'tapped'); S.saidAt = 0; say('You have the panel. It was installed temporarily in 1974.'); S.saidAt = 1.1; prev = performance.now(); raf = requestAnimationFrame(loop); if (!calm) root.classList.add('drop'); root.focus({ preventScroll: true });
  }
  function leave() {
    if (!open) return; open = false; cancelAnimationFrame(raf); if (reach) { reach.cancel(); reach = null; } arm.style.visibility = 'hidden'; if (hint()) hint().textContent = 'Do not touch'; label('Open'); if (sound) sound.suspend(); document.body.classList.remove('at-panel'); document.documentElement.classList.remove('at-panel'); rest().forEach(e => { e.inert = false; }); root.classList.remove('drop'); if (calm || root.hidden) root.hidden = true; else { root.classList.add('bye'); setTimeout(() => { if (!open) { root.hidden = true; root.classList.remove('bye'); } }, 380); }
    document.querySelector('.feedtap')?.focus({ preventScroll: true }); dispatchEvent(new Event('water-wake'));
  }
  function close() { if (!open) return; if (history.state && history.state.panel) history.back(); else { history.replaceState(null, '', location.pathname + location.search); leave(); } }
  addEventListener('popstate', () => { if (open && location.hash !== '#control-room') leave(); }); addEventListener('resize', () => { if (open) fit(); });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !open) return; if (!report.hidden) { report.hidden = true; S.over = false; } else close(); });
  window.controlRoom = { enter, close, get open() { return open; }, get state() { return S; }, visit, dose: n => dose(n), page };
})();
