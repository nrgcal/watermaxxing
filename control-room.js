/* The FLOWSTATE plant's control panel. Opens over the page when the status feed is tapped, and has its own alarms and its own news; pictures are in panel/. */
(function () {
  const PIC = n => `panel/${n}.webp?v=364ba1ed`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, rnd = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
  const pics = {}, pic = (n, src) => { if (!pics[n]) { const i = new Image(); i.decoding = 'async'; i.src = src || PIC(n); pics[n] = i; i.onerror = () => setTimeout(() => { delete pics[n]; }, 2500); } return pics[n]; }, ok = i => i.complete && i.naturalWidth;

  /* ---- words ---- */
  const WINDOWS = [
    { t: 'DRY PIT<br>NOT DRY', say: 'Start pump 2. Pump 2 will say no. Start another pump.', log: ['Water in the dry pit. The name was always a goal.', 'Dry pit is wet again. Boots are by the door. One boot.'] },
    { t: 'TURBIDITY<br>NTU', led: 'turb', say: 'Look at the number. Look at the water. Believe the water.', log: ['Turbidity went over 5. You can’t see why. That is the problem.', 'Turbidity is up again. The sample looks like soup of the day.'] },
    { t: 'CLARIFIER 2<br>SHEAR PIN', say: 'The rake has found something. It may be a boot.', log: ['Clarifier 2 is pushing on something. It is pushing back.', 'Clarifier 2 is straining. Nobody make eye contact.'] },
    { t: 'FOAM<br>LEVEL HIGH', say: 'Somebody turned the dial. You can turn it back.', log: ['Foam is over the walkway. The walkway has been renamed.', 'Foam is up. The vendor sent a thank you card.'] },
    { t: 'EFFLUENT<br><i>p</i>H', led: 'ph', say: 'The probe says acid. The lab says fine. The lab is closed.', log: ['Effluent pH went under 6 on the meter that always says that.'] },
    { t: 'BLOWER 2<br>°F', led: 'temp', say: 'Point the break room fan at it. Bring the fan back.', log: ['Blower 2 passed 180. You could cook an egg on it. Somebody has.', 'Blower 2 is hot. The egg people are back.'] },
    { t: 'LIFT STA 4<br>COMM FAIL', say: 'Lift station 4 is not speaking to us. It started Tuesday.', log: ['Lift station 4 went quiet. Its last words were “all normal.”', 'Lift station 4 called back. It hung up when you answered.'] },
    { t: 'RACCOON<br>AT CONTROLS', say: 'It has a badge now. Nobody remembers issuing it.', log: ['Motion at the control panel. Small motion. Striped.', 'Door sensor reports a very short visitor.'] },
    { t: 'GREG', say: 'There is no procedure for Greg.', log: ['Greg badged in twice. He never badged out.', 'Greg signed out a canoe.'] }
  ];
  const SAY = {
    ack: ['Acknowledged. That one will be back.', 'One light out. The problem is still in.', 'Acknowledged. Nothing was fixed.', 'Acknowledged. Grady calls that a start.', 'Acknowledged. That is most of the job.'],
    calm: ['Every light is off. Nobody touch anything.', 'All dark. Take a picture for the superintendent.', 'Every light is off. This has never been on the training.'], back: 'And they’re back.', none: 'Every light is already off. Put your hands in your pockets.',
    lamp: ['Lamp test passed. The lamps are the only part that works.', 'All nine lamps work. That was the good news.'],
    horn: ['That is what it’s for.', 'Greg heard that. Greg rolled over.', 'The parking lot has questions.', 'Three neighbors have started an email.', 'You are not the first. The button is worn smooth.'],
    pump: { 1: ['Pump 1 stopped. The wet well noticed.', 'Pump 1 is running. It sounds like that on purpose.'], 3: ['Pump 3 stopped. The room is suddenly polite.', 'Pump 3 is running. It never wanted the night off.'] },
    two: ['Pump 2 declined.', 'Pump 2 has filed a grievance. HR gave it a case number.', 'Pump 2 says the other pumps are too loud.', 'Pump 2 would like that request in writing.', 'Pump 2 is thinking about it.'],
    quiet: 'No pumps are running. It is very peaceful. That is how you know.',
    dose: ['', 'Normal dose. The vendor is proud of you.', 'Double the polymer. The clarifier looks interested.', 'Three times the dose. Micah is laminating something.', 'Four times the dose. Somebody downstairs just said a word.', 'Five times the dose. This is how Issue 1 happened.'],
    flow: ['You tapped the flow meter. It flinched.', 'The flow meter moved. It was only being polite.', 'You tapped it again. That counts as calibration.'],
    ph: ['You tapped the pH gauge. It went to 7, then thought better of it.', 'Still low. The tape did warn you.', 'The lab says 7.2. That is what the tape is for.'],
    morale: ['Morale does not respond to tapping. Management has tried.', 'Somebody brought donuts. Morale moved half a notch.', 'Morale is fine. Please stop measuring it.'],
    guard: 'You lifted the guard. Greg wrote that note for a reason.',
    red: 'That button is not connected to anything. The power dip was a coincidence.',
    swat: ['Swatted. It never touched a thing.', 'Swatted. The raccoon looked hurt. It was acting.', 'That is three. It is telling the others.', 'Swatted. It has started a log about you.', 'Swatted. HR would like the raccoon’s side of it.'], late: 'Swatted, but it already got its button.',
    idle: ['If it ain’t alarming, don’t touch it.', 'SCADA lies. Trust your gut.', 'Tap the glass on a gauge. Everyone does.', 'Loud noises are normal. Silence is bad.', 'Clock out when you’re ready. Nobody ever is.', 'If a hand reaches in, swat it.']
  };
  const NIGHT = ['Vending machine reports low pressure. B4 is stuck.', 'Back gate opened. Back gate closed. Nobody was near the gate.', 'Backup generator passed its test by not being asked.', 'Fax received. Nobody knew we had a fax.', 'Forklift battery is full. Forklift key is missing.', 'Truck scale reads 40 pounds with nothing on it.', 'Micah laminated the visitor log.', 'Geese on the lagoon. Geese in the parking lot. The geese have a plan.', 'Auto dialer called the on-call operator. That is also you.', 'Boot wash is out of soap and out of hope.', 'Time clock is nine minutes fast. Payroll likes it that way.', 'New procedure posted over the old one. The old one was better.', 'Valve 114 is half open. Both shifts are angry.', 'Manual for this panel located. It is in German.', 'The other manual is also in German.', 'Flashlight returned without batteries.', 'Safety meeting moved to the room with the wet floor.', 'Door 9 is ajar. The blueprints stop at Door 8.', 'Training video resumed. It is from 1991.', 'Delivery signed for by “R. Coon.” Handwriting is excellent.', 'Ladder borrowed by Maintenance. This is how it starts.', 'Label maker is out of tape. Switching to marker.', 'Thermostat moved to 61. An investigation is open.', 'Microwave tripped the east feeder again.', 'Previous shift left a note. It says “you’ll see.”', 'Sump 3 is dry. Sump 3 has never been dry.', 'Calendar still says March. March was a good month.', 'Key 7 opens everything but Room 7.', 'Superintendent arrived. Everyone is holding a wrench.', 'Superintendent left. Wrenches put down.', 'Tour group of 14 went in. Tour group of 15 came out.', 'Parts order arrived. Wrong pump, right color.', 'Grady’s truck is here. Grady is not on the schedule.', 'Outfall camera shows one duck. The duck is in compliance.', 'An old alarm cleared after six years. We sort of miss it.', 'Roof leak moved to a new bucket.', 'Radio check on channel 4. Channel 4 would rather not.', 'Hose left running at Bay 2. The floor has never been cleaner.', 'Forklift key found. It was in the forklift.', 'Elevator inspection passed. We do not have an elevator.'];
  const turn = {}; const next = (k, list) => list[(turn[k] = (turn[k] === undefined ? -1 : turn[k]) + 1) % list.length];

  /* ---- the panel ---- */
  const root = el('div', 'cr'); root.id = 'controlRoom'; root.hidden = true; root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'FLOWSTATE plant control panel');
  const dial = (name, unit, marks, from, to, arcs) => { const A = v => (-128 + 256 * (v - from) / (to - from)) * Math.PI / 180, at = (v, r) => `${(Math.sin(A(v)) * r).toFixed(1)} ${(-Math.cos(A(v)) * r).toFixed(1)}`; let s = '';
    for (const [a, b, c] of arcs) s += `<path d="M${at(a, 36.4)}A36.4 36.4 0 ${A(b) - A(a) > Math.PI ? 1 : 0} 1 ${at(b, 36.4)}" fill="none" stroke="${c}" stroke-width="3.6"/>`;
    for (let i = 0; i <= 40; i++) { const v = from + (to - from) * i / 40, big = i % 10 === 0, mid = i % 5 === 0; s += `<path d="M${at(v, 38.4)}L${at(v, big ? 31 : mid ? 33 : 35)}" stroke="#1d1b17" stroke-width="${big ? 1.5 : .7}"/>`; }
    for (const [v, t] of marks) { const hw = [...t].reduce((w, c) => w + ({ '.': 2.1, M: 6.2, r: 3, i: 2 }[c] || 4.5), 0) / 2, b = Math.abs(Math.sin(A(v))) * hw + Math.abs(Math.cos(A(v))) * 2.7, [x, y] = at(v, Math.sqrt(b * b + 29.2 ** 2 - hw * hw - 7.3) - b).split(' ');   // as far out as each number goes without touching its tick
      s += `<text x="${x}" y="${(+y + 2.6).toFixed(1)}" font-size="7.6">${t}</text>`; }
    return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${s}<text y="29.6" font-size="8.8" font-weight="700">${name}</text><text y="37" font-size="6.4">${unit}</text><g class="needle"><path d="M-1.5 9L-.5-35.5L.5-35.5L1.5 9Z" fill="#c4221f"/><circle r="5" fill="#22282c"/><circle r="1.9" fill="#aab2b5"/></g></svg><i class="glass"></i>`; };
  // three digits of seven segments, dim when unlit
  const SEG = [[1.4, 0, 8.6, 0], [10, 1.4, 10, 7.6], [10, 10.4, 10, 16.6], [1.4, 18, 8.6, 18], [0, 10.4, 0, 16.6], [0, 1.4, 0, 7.6], [1.4, 9, 8.6, 9]].map(([a, b, c, d]) => a === c ? `M${a} ${b}l1 1v${d - b - 2}l-1 1l-1-1v${-(d - b - 2)}z` : `M${a} ${b}l1-1h${c - a - 2}l1 1l-1 1h${-(c - a - 2)}z`), LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'].map(w => [...w].map(k => SEG['abcdefg'.indexOf(k)]).join(''));
  const LED = `<svg class="led" viewBox="-3 -2.6 45 23.2" aria-hidden="true"><g transform="skewX(-5)">${[0, 1, 2].map(i => `<g transform="translate(${2 + i * 14})"><path class="off" d="${LIT[8]}"/><path class="on"/><circle cx="12.4" cy="18" r="1.15"/></g>`).join('')}</g></svg>`;
  function show(svg, v, dp) { const t = v.toFixed(dp).replace('.', '').padStart(3, ' ').slice(-3), k = t + dp; if (svg.k === k) return; svg.k = k; svg.querySelectorAll('.on').forEach((p, i) => p.setAttribute('d', t[i] === ' ' ? '' : LIT[t[i]])); svg.querySelectorAll('circle').forEach((c, i) => c.classList.toggle('lit', dp > 0 && i === 2 - dp)); }
  // marker on tape: no two letters come out the same
  const pen = t => [...t].map((c, i) => c === ' ' ? ' ' : `<i style="rotate:${(Math.sin(i * 7.3 + t.length) * 5).toFixed(1)}deg;translate:0 ${(Math.cos(i * 4.1 + t.length) * .055).toFixed(3)}em;scale:${(1 + Math.sin(i * 2.7 + t.length) * .07).toFixed(3)}">${c}</i>`).join('');
  root.innerHTML = `<div class="steel"></div><div class="stage">
    <div class="head"><p class="plate"><b>FLOWSTATE WWTP</b></p><button type="button" class="key ivory" data-do="out">CLOCK OUT</button></div>
    <div class="ann">${WINDOWS.map((w, i) => `<button type="button" class="win${w.led ? ' num' : ''}" style="--x:${i % 3};--y:${i / 3 | 0}" data-win="${i}" aria-label="${w.t.replace('<br>', ' ').replace(/<.*?>/g, '')} alarm"><i></i><span>${w.t}</span>${w.led ? LED : ''}</button>`).join('')}</div>
    <div class="acks"><button type="button" class="key yellow" data-do="ack">ACKNOWLEDGE</button><button type="button" class="key ivory" data-do="lamp">LAMP TEST</button><button type="button" class="key blue" data-do="horn">HORN</button></div>
    <div class="mon"><div class="crt"><div class="scr"><canvas></canvas><p class="say" aria-hidden="true"></p><i class="lines"></i></div><button type="button" class="poke" aria-label="Tap the screen"></button></div>
      <div class="pages">${['PLANT', 'TRENDS', 'CAMERAS', 'LOG'].map((p, i) => `<button type="button" class="key ivory" data-page="${i}" aria-pressed="${!i}">${p}</button>`).join('')}</div></div>
    <div class="dials"><button type="button" class="dial" data-dial="flow" aria-label="Flow gauge">${dial('FLOW', 'GPM', [[0, '0'], [400, '400'], [800, '800'], [1200, '1200'], [1600, '1600']], 0, 1600, [[600, 1050, '#3f9a5c'], [1300, 1600, '#c4221f']])}</button>
      <button type="button" class="dial" data-dial="ph" aria-label="pH gauge">${dial('pH', 'effluent', [[0, '0'], [3.5, '3.5'], [7, '7'], [10.5, '10.5'], [14, '14']], 0, 14, [[6, 9, '#3f9a5c']])}<b class="tape">${pen('READS LOW')}<br>${pen('ADD 3.5')}</b></button>
      <button type="button" class="dial" data-dial="morale" aria-label="Morale gauge">${dial('MORALE', 'per shift', [[0, 'Mon'], [5, 'OK'], [10, 'Fri']], 0, 10, [[0, 2, '#c4221f'], [8, 10, '#3f9a5c']])}</button></div>
    <div class="deck2">${[1, 2, 3].map(n => `<button type="button" class="tog" data-pump="${n}" aria-pressed="${n !== 2}" aria-label="Pump ${n}"><i></i><span class="tag">PUMP ${n}</span></button>`).join('')}
      <button type="button" class="knob" data-do="knob" aria-label="Polymer dose, 1 of 5"><i></i>${[1, 2, 3, 4, 5].map(n => `<em style="--a:${-112 + 56 * (n - 1)}deg">${n}</em>`).join('')}<span class="tag">POLYMER</span></button>
      <button type="button" class="big" data-do="big" aria-label="Large red button under a guard"><i></i><b class="tape">${pen('DO NOT TOUCH')}</b></button></div>
    </div><div class="over"><canvas class="foam" aria-hidden="true"></canvas><div class="arm"><button type="button" class="swat" tabindex="-1" aria-label="Swat the raccoon"></button></div><button type="button" class="peek" tabindex="-1" aria-label="Raccoon"><b></b><b></b><i></i></button><i class="pow"></i><div class="dark" aria-hidden="true"></div></div><p class="vh" role="status"></p>
    <div class="report" hidden></div>`;
  const $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)], stage = $('.stage'), scr = $('.scr canvas'), g = scr.getContext('2d'), sayEl = $('.say'), live = $('[role=status]'), foamCv = $('.foam'), fg = foamCv.getContext('2d'), arm = $('.arm'), peek = $('.peek'), pow = $('.pow'), leds = $$('.led'), report = $('.report');
  const wins = $$('.win'), pumpsEl = $$('.tog'), knob = $('.knob'), big = $('.big'), needles = Object.fromEntries($$('.dial').map(d => [d.dataset.dial, d.querySelector('.needle')]));

  /* ---- state ---- */
  let open = false, S, raf = 0, prev = 0, u = 1, wide = false, swatAt = 0;
  const fresh = () => ({ t: 0, page: 0, pump: { 1: true, 2: false, 3: true }, asks: 0, dose: 1, level: 64, flow: 840, alarm: WINDOWS.map(() => 0), until: WINDOWS.map(() => 0), mute: WINDOWS.map(() => 0), since: WINDOWS.map(() => 0), hush: 0, dark: false, val: { turb: 3.4, ph: 3.7, temp: 171 }, aim: { turb: 6.4, ph: 3.7, temp: 184 }, aimAt: { turb: 9, ph: 5, temp: 14 }, ledAt: 0, night: 5, nextAlarm: 9, blast: 0, log: [], hist: [], lift: 0, busy: false, said: '', saidAt: 0, idleAt: 12, foam: 0, cam: 0, camAt: 0, trend: 0, trendAt: 0, arm: 24, touched: 0, over: false, morale: 5.2,
    n: { acked: 0, asked: 0, red: 0, coon: 0, foam: 0, swat: 0, calm: 0 }, dial: { flow: { v: 0, s: 0 }, ph: { v: 0, s: 0 }, morale: { v: 0, s: 0 } } });
  const clock = () => { const s = 3 * 3600 + 17 * 60 + Math.floor(S.t); return [s / 3600 | 0, s / 60 % 60 | 0, s % 60].map(v => String(v).padStart(2, '0')); };
  function log(text, mine) { S.log.push({ at: clock().slice(0, 2).join(':'), text, mine }); if (S.log.length > 40) S.log.shift(); }
  function say(text, mine = true, quiet, mute) { S.said = text; S.saidAt = S.t; S.idleAt = S.t + 11; if (!mute) live.textContent = text; if (!quiet) log(text, mine); if (calm) sayEl.textContent = text; }

  /* ---- sound: nothing at all until somebody leans on the horn ---- */
  let sound = null, horn = null, loud = false;
  function rig(ctx) {                                           // a tiled room with a long echo, and a limiter so it is loud but never harsh
    const c = sound = ctx || new (window.AudioContext || window.webkitAudioContext)(), n = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, n, c.sampleRate), hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), H = hiss.getChannelData(0); for (let i = 0; i < H.length; i++) H[i] = rnd() * 2 - 1;
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let low = 0; for (let i = 0; i < n; i++) { const t = i / n, w = .5 - t * .42; low += ((rnd() * 2 - 1) - low) * w; d[i] = low * Math.pow(1 - t, 2.6) * (i < 900 ? i / 900 : 1); } for (const [ms, v] of [[31, .5], [47, .42], [73, .34], [118, .28], [171, .2]]) d[(ms + k * 5) * c.sampleRate / 1000 | 0] += v; }
    const out = c.createDynamicsCompressor(), wet = c.createConvolver(), send = c.createGain(), dry = c.createGain(); out.threshold.value = -9; out.ratio.value = 14; out.attack.value = .003; out.release.value = .16; wet.buffer = ir; send.gain.value = .5; dry.connect(out); dry.connect(send); send.connect(wet); wet.connect(out); const vol = c.createGain(); vol.gain.value = .5; out.connect(vol).connect(c.destination); rig.dry = dry; rig.hiss = hiss; return c;
  }
  // Five air chimes off a locomotive, a low one under them, and the air itself. It sounds for as long as it is held.
  function blast(on, c = sound, at) {
    if (!c) return; const t = (at === undefined ? c.currentTime : at) + .005;
    if (!on) { if (!horn) return; const h = horn, e = Math.max(t, h.t + .75); horn = null; h.osc.forEach(([o, f]) => { o.frequency.setTargetAtTime(f * .86, e, .09); o.stop(e + .7); }); h.amp.gain.setTargetAtTime(0, e, .07); h.air.gain.setTargetAtTime(.11, e, .02); h.air.gain.setTargetAtTime(0, e + .09, .1); h.src.stop(e + .9); return; }
    if (horn) return; const amp = c.createGain(), hot = c.createWaveShaper(), body = c.createBiquadFilter(), bite = c.createBiquadFilter(), top = c.createBiquadFilter(), hp = c.createBiquadFilter(), osc = [];
    hot.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.15)); hot.oversample = '4x'; body.type = 'peaking'; body.frequency.value = 640; body.Q.value = .8; body.gain.value = 5; bite.type = 'peaking'; bite.frequency.value = 1750; bite.Q.value = .9; bite.gain.value = 6; hp.type = 'highpass'; hp.frequency.value = 95; top.type = 'lowpass'; top.Q.value = .6; top.frequency.setValueAtTime(700, t); top.frequency.exponentialRampToValueAtTime(5200, t + .16); amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(1.05, t + .05); amp.gain.setTargetAtTime(.8, t + .09, .22);
    [[155.6, .2, 0], [311.1, .21, 0], [370, .19, .018], [415.3, .18, .034], [493.9, .17, .012], [622.3, .15, .045]].forEach(([f, v, late], i) => { for (const cents of i ? [-5, 4] : [0]) { const o = c.createOscillator(), g1 = c.createGain(), F = f * Math.pow(2, cents / 1200); o.type = 'sawtooth'; o.frequency.setValueAtTime(F * .9, t + late); o.frequency.exponentialRampToValueAtTime(F * 1.006, t + late + .1); o.frequency.setTargetAtTime(F, t + late + .1, .12); g1.gain.setValueAtTime(0, t + late); g1.gain.linearRampToValueAtTime(v, t + late + .05); const wob = c.createOscillator(), wg = c.createGain(); wob.frequency.value = 4.6 + i * .83; wg.gain.value = F * .0016; wob.connect(wg).connect(o.frequency); wob.start(t); osc.push([wob, wob.frequency.value]); o.connect(g1).connect(hot); o.start(t + late); osc.push([o, F]); } });
    const src = c.createBufferSource(), air = c.createGain(), bp = c.createBiquadFilter(); src.buffer = rig.hiss; src.loop = true; bp.type = 'bandpass'; bp.frequency.value = 2900; bp.Q.value = .5; air.gain.setValueAtTime(0, t); air.gain.linearRampToValueAtTime(.3, t + .02); air.gain.setTargetAtTime(.035, t + .07, .07); src.connect(bp).connect(air).connect(amp); air.connect(rig.dry); src.start(t);
    hot.connect(body).connect(bite).connect(top).connect(hp).connect(amp).connect(rig.dry); horn = { t, osc, amp, air, src };
  }
  const wake = () => { try { if (!sound) rig(); if (sound.state !== 'running') sound.resume(); } catch (e) {} };   // phones only allow sound after a tap, so any tap gets it ready, silently
  const hornKey = $('[data-do=horn]'); let held = false;
  function lean(on) {                                        // finger down, finger up
    if (on === held || !S) return; held = on; loud = true; hornKey.classList.toggle('lit', on); root.classList.toggle('blast', on && !calm); if (on) { S.blast = S.t; S.touched = S.t; if (reach) { say('The raccoon did not care for that.'); retreat(); } else say(next('horn', SAY.horn)); if (navigator.vibrate) navigator.vibrate(400); }
    try { if (!sound) rig(); if (sound.state === 'running') blast(on); else if (!on) sound.resume().then(() => { if (open) { blast(true); setTimeout(() => blast(false), 60); } }); else sound.resume().then(() => { if (held && open) blast(true); }); } catch (e) {}
  }
  hornKey.addEventListener('pointerdown', e => { if (e.button) return; try { hornKey.setPointerCapture(e.pointerId); } catch (x) {} lean(true); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) hornKey.addEventListener(k, () => lean(false)); hornKey.addEventListener('contextmenu', e => e.preventDefault());
  hornKey.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) lean(true); }); hornKey.addEventListener('keyup', () => lean(false));
  function tone(f, len, vol, type = 'square', at = 0, to = f) { if (!loud || !sound || sound.state !== 'running') return; const o = sound.createOscillator(), a = sound.createGain(), l = sound.createBiquadFilter(), t = sound.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); l.type = 'lowpass'; l.frequency.value = 1900; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(l).connect(a).connect(sound.destination); o.start(t); o.stop(t + len); }
  const click = () => { tone(1900, .03, .12); tone(240, .05, .14, 'triangle', .012); };
  function slap() { if (!loud || !sound || sound.state !== 'running') return; const s = sound.createBufferSource(), a = sound.createGain(), b = sound.createBiquadFilter(), t = sound.currentTime; s.buffer = rig.hiss; b.type = 'bandpass'; b.frequency.value = 1300; b.Q.value = .7; a.gain.setValueAtTime(.9, t); a.gain.exponentialRampToValueAtTime(.001, t + .09); s.connect(b).connect(a).connect(rig.dry); s.start(t, rnd()); s.stop(t + .1); tone(190, .11, .5, 'sine', 0, 70); }

  /* ---- alarms: a light is on because something is out of bounds. Acknowledge puts one out, at random, for a while ---- */
  const LIMIT = { turb: v => v > 5, ph: v => v < 6, temp: v => v > 180 }, lit = () => S.alarm.flatMap((a, i) => a ? [i] : []);
  function lamp(i, v) { if (S.alarm[i] !== v) { S.alarm[i] = v; wins[i].dataset.on = v; } }
  function raise(i, secs = 24 + rnd() * 18) { S.until[i] = Math.max(S.until[i], S.t + secs); }
  const bad = i => WINDOWS[i].led ? LIMIT[WINDOWS[i].led](WINDOWS[i].led === 'ph' ? S.dial.ph.v * 14 : S.val[WINDOWS[i].led]) || S.t < S.until[i] && S.busy : S.t < S.until[i] || i === 0 && S.level > 90 || i === 3 && S.dose > 2;
  function alarms() {
    for (let i = 0; i < 9; i++) { if (!bad(i)) { lamp(i, 0); S.mute[i] = 0; continue; } if (!S.busy && (S.t < S.mute[i] || S.t < S.hush)) { lamp(i, 0); continue; }
      if (!S.alarm[i]) { lamp(i, 1); S.since[i] = S.t; tone(880, .09, .05); if (!S.mute[i] && WINDOWS[i].log && S.t > 2) log(next('w' + i, WINDOWS[i].log)); S.mute[i] = 0; } else if (S.t - S.since[i] > 5) lamp(i, 2); }
    const on = lit().length; if (S.dark && on) { S.dark = false; say(SAY.back); }
  }
  function acknowledge() {
    const on = lit(); if (!on.length) return say(SAY.none); const i = on[rnd() * on.length | 0]; S.mute[i] = S.t + 10 + rnd() * 5; lamp(i, 0); S.n.acked++; S.morale += .3;
    if (on.length > 1) return say(S.n.acked === 10 ? 'That is ten acknowledged. Acknowledged is not the same as fixed.' : next('ack', SAY.ack));
    S.hush = S.t + 6; S.dark = true; S.n.calm++; S.morale += 2; let k = 0; for (let j = 0; j < 9; j++) S.mute[j] = Math.max(S.mute[j], S.hush + (bad(j) ? k++ * 1.1 : 0)); say(next('calm', SAY.calm));
  }
  function gauges(dt) {                                      // the numbers wander in and out of bounds on their own
    const V = S.val, A = S.aim, to = { turb: () => rnd() < .5 ? 1.2 + rnd() * 3 : 5.4 + rnd() * 4, ph: () => 3.35 + rnd() * .75, temp: () => rnd() < .5 ? 158 + rnd() * 18 : 183 + rnd() * 14 };
    for (const k in A) { if (S.t > S.aimAt[k]) { S.aimAt[k] = S.t + (k === 'ph' ? 3 : 9) + rnd() * 9; A[k] = to[k]() + (k === 'turb' && S.dose > 3 ? 1.5 : 0); } V[k] += (A[k] - V[k]) * (1 - Math.exp(-dt * (k === 'ph' ? .7 : .28))); }
    if (S.t > S.ledAt) { S.ledAt = S.t + .42; const j = () => rnd() - .5; show(leds[0], clamp(V.turb + j() * .16, .2, 9.99), 2); show(leds[1], clamp(S.dial.ph.v * 14 + j() * .05, 0, 9.99), 2); show(leds[2], V.temp + j() * 2.2, 0); }
  }
  function news() { if (S.t < S.night) return; S.night = S.t + 3.6 + rnd() * 3.4; if (!news.q || !news.q.length) news.q = NIGHT.map(v => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); log(news.q.pop()); }
  function trouble() { if (S.t < S.nextAlarm || S.t < S.hush) return; S.nextAlarm = S.t + 8 + rnd() * 8; const free = [0, 2, 6, 7, 8].filter(i => !bad(i)); if (free.length) raise(free[rnd() * free.length | 0]); }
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
  function dose(n) { S.dose = n; knobTo = (n - 1) * 2; knob.setAttribute('aria-label', `Polymer dose, ${n} of 5`); say(SAY.dose[n]); click(); if (n === 5) S.n.foam = 1; }
  function press(b) { if (!b) return; b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 160); click(); }
  function lampTest() { root.classList.add('test'); setTimeout(() => root.classList.remove('test'), 1300); }
  function redButton() {
    if (S.busy) return;
    if (!S.lift) { S.lift = 1; [1, 2].forEach((f, i) => setTimeout(() => frame(big, f), i * 90)); click(); say(SAY.guard); big.setAttribute('aria-label', 'Large red button, guard lifted'); return void setTimeout(() => { if (open && S.lift && !S.busy) { S.lift = 0; frame(big, 1); setTimeout(() => frame(big, 0), 90); } }, 9000); }
    S.busy = true; S.n.red++; frame(big, 3); click(); say('Everything is happening.', true); S.hush = 0; S.dark = false; WINDOWS.forEach((w, i) => { S.mute[i] = 0; raise(i, 9); }); setTimeout(() => frame(big, 2), 220);
    const step = (ms, f) => setTimeout(() => open && f(), ms); if (!calm) root.classList.add('shake');
    step(1500, () => { root.classList.remove('shake'); root.classList.add('out'); S.said = ''; }); step(3300, () => { root.classList.remove('out'); lampTest(); });
    step(4700, () => { S.until.fill(0); S.busy = false; say(SAY.red); S.lift = 0; frame(big, 1); setTimeout(() => frame(big, 0), 90); });
  }
  const KEYS = {
    ack: acknowledge,
    lamp() { lampTest(); say(next('lamp', SAY.lamp)); },
    horn() {},
    knob(b, e) { let n; if (e && e.detail) { const r = b.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - 34 * u)) * 180 / Math.PI, far = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - 34 * u) > 21 * u; if (far) n = clamp(Math.round((a + 112) / 56) + 1, 1, 5); } if (!n || n === S.dose) n = S.dose % 5 + 1; dose(n); },
    big: redButton, out: () => clockOut()
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !S || S.over && !b.closest('.report') || performance.now() - swatAt < 450) return; S.touched = S.t; S.arm = Math.max(S.arm, S.t + 9); if (b !== hornKey) wake();
    if (b.dataset.do) { if (b.classList.contains('key')) press(b); KEYS[b.dataset.do](b, e); }
    else if (b.dataset.win) { press(b); say(WINDOWS[b.dataset.win].say); }
    else if (b.dataset.page) { press(b); page(+b.dataset.page); }
    else if (b.dataset.pump) flip(+b.dataset.pump);
    else if (b.dataset.dial) { const k = b.dataset.dial; S.dial[k].s += k === 'ph' ? 15.5 : 9; tone(2600, .02, .08, 'sine'); if (k === 'morale' && (turn.morale || 0) % 3 === 0 && turn.morale !== undefined) S.morale += 1.4; say(next(k, SAY[k])); }
    else if (b.classList.contains('poke')) { if (S.page === 2) { S.cam = (S.cam + 1) % CAMS.length; S.camAt = S.t; camSay(); } else if (S.page === 1) { S.trend = (S.trend + 1) % 4; S.trendAt = S.t; trendSay(); } else page((S.page + 1) % 4); click(); }
  });
  function page(n) { S.page = n; $$('[data-page]').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); S.camAt = S.trendAt = S.t; if (n === 2) camSay(); if (n === 1) trendSay(); }

  /* ---- screen: plant, trends, cameras, log ---- */
  const G = '#5dffa0', DIM = '#2f9a63', AMB = '#ffc04a', RED = '#ff6a55', mono = s => `500 ${s}px "JetBrains Mono",ui-monospace,Menlo,monospace`;
  let VW = 352, VH = 142;
  const text = (t, x, y, c = G, s = 11, al = 'left') => { g.fillStyle = c; g.font = mono(s); g.textAlign = al; g.fillText(t, x, y); };
  const walkers = [], WALK = [[2, 0], [0, 1], [1, 1], [2, 1]]; function walker(n) {   // the plant's own raccoon in screen green, one picture a step, facing the way it walks
    if (walkers[n]) return walkers[n]; const i = pic('raccoon'); if (!ok(i)) return null; const q = document.createElement('canvas'), c = q.getContext('2d'); q.width = 260; q.height = 220; c.drawImage(i, WALK[n][0] * 260, WALK[n][1] * 220, 260, 220, 0, 0, 260, 220); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#4dff96a0'; c.fillRect(0, 0, 260, 220); return walkers[n] = q;
  }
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
    const p = S.t * 15 % (w + 60) - 30, up = m - r - (h > 180 ? 22 : 11); g.strokeStyle = DIM; g.lineWidth = 1; line([[X(.38), up + 7], [X(.97), up + 7]]); const step = walker(Math.floor((p + 30) / 2.4) & 3); if (step && p > X(.4) && p < X(.95)) g.drawImage(step, p - 15, up + 6.4 - 22, 34, 28.8);
  }
  const TRENDS = [['Flow, GPM', 'Flow is fine if you only look at the left half.'], ['Coffee, cups', 'Cup five was a judgment call. Cup six was not.'], ['Greg', 'Greg’s confidence is up. His accuracy is on a different chart.'], ['Questions from the superintendent', 'Mostly quiet. It will be Monday again.']], trendSay = auto => say(TRENDS[S.trend][1], true, true, auto);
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
    { room: 'pumps', name: 'Pump station', at: [316, 296, 330], say: 'Greg is checking the pumps by ear.', pics: ['greg'] },
    { room: 'clarifierDeck', name: 'Clarifier 1', at: [400, 236, 330], say: 'There is an unauthorized rider on the rake arm.', rpg: ['clarifierDeck-parts', 'bridge-deck', 'bridge-post', 'bridge-rail'] },
    { room: 'breakroom', name: 'Break room', at: [622, 182, 350], say: 'That is the sample fridge. The raccoon has been told.', rpg: ['crew'] },
    { room: 'filterGallery', name: 'Filter gallery', at: [390, 214, 400], say: 'Camera 4 needs cleaning. It is being handled.', pics: ['close'] },
    { room: 'thickenerPit', name: 'Thickener pit', at: [402, 194, 288], say: 'The thickener is closed for swimming. The lifeguard is also a raccoon.', pics: ['float'], rpg: ['thickenerPit-parts'] },
    { room: 'toolcrib', name: 'Tool crib', at: [400, 328, 270], say: 'Somebody is returning a wrench. Nobody reported one missing.', pics: ['haul'] },
    { room: 'instrumentLab', name: 'Lab', at: [262, 170, 306], say: 'The night chemist is new. The numbers have never looked better.', pics: ['lab'] },
    { room: 'control', name: 'Control room', at: [404, 206, 420], say: 'This is you. Please don’t turn around.', rpg: ['grady-hardhat'] }
  ], camSay = auto => say(CAMS[S.cam].say, true, true, auto), feedCv = document.createElement('canvas'), f = feedCv.getContext('2d'); let shot = -1;
  const rpg = n => pic('rpg-' + n, `rpg/${n}.webp`);
  function coon(kind, x, y, flip = 1, k = 1) { const i = pic('raccoon'), [sx, sy] = { sit: [0, 0], up: [1, 0], walk0: [2, 0], walk1: [0, 1], walk2: [1, 1], walk3: [2, 1] }[kind]; f.save(); f.translate(x, y); f.scale(flip * k, k); f.fillStyle = '#0006'; f.beginPath(); f.ellipse(0, 0, 22, 8, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, sx * 260, sy * 220, 260, 220, -65, -74, 130, 110); f.restore(); }
  const ready = i => { const C = CAMS[i]; rpg(C.room); (C.pics || []).forEach(n => pic(n)); (C.rpg || []).forEach(rpg); pic('raccoon'); };
  const person = (sheet, sx, sy, x, y) => { const i = rpg(sheet); f.fillStyle = '#0006'; f.beginPath(); f.ellipse(x, y, 21, 8, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, sx, sy, 250, 354, x - 48, y - 112.6, 96, 136); };
  // Something finds camera 4. It comes up from under the lens, has a look, tries one eye, and leaves a nose print.
  function closeUp(age, w, h) {
    const i = pic('close'); f.setTransform(1, 0, 0, 1, 0, 0); const E = (a, b) => { const q = clamp((age - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, near = age > 6.9 && age < 9.6, tilt = age > 4.9 && age <= 6.9, shut = [2.7, 4.2, 10.3].some(b => age > b && age < b + .2), at = calm ? 0 : near ? 3 : tilt ? 2 : shut ? 1 : 0;
    const rise = calm ? 1 : E(1.1, 1.8) - E(11.1, 11.8), bump = near ? Math.max(0, 1 - (age - 6.9) * 3) : 0, s = Math.max(w / 450, h / 300) * (near ? 1.12 : 1.04 + .05 * E(2, 5)), dx = Math.sin(S.t * 1.1) * 5 + (rnd() - .5) * bump * 16, dy = Math.sin(S.t * 1.7) * 3 + (1 - rise) * h * 1.25 + (h < 200 ? h * .1 : 0) + (rnd() - .5) * bump * 12;
    if (rise > 0) { f.fillStyle = `rgba(2,8,5,${.42 * rise})`; f.fillRect(0, 0, w, h); if (ok(i)) { f.save(); f.translate(w / 2 + dx, h / 2 + dy); f.rotate(Math.sin(S.t * .9) * .02); f.drawImage(i, at % 2 * 450, (at >> 1) * 300, 450, 300, -225 * s, -150 * s, 450 * s, 300 * s); f.restore(); } }
    const fog = (age > 2.2 && age < 11 ? .5 + .5 * Math.sin(S.t * 2.4) : 0) * (near ? .1 : .34), y = h * .8; if (fog > 0) { const q = f.createRadialGradient(w / 2, y, 4, w / 2, y, h * .55); q.addColorStop(0, `rgba(230,255,240,${fog})`); q.addColorStop(1, 'rgba(230,255,240,0)'); f.fillStyle = q; f.fillRect(0, 0, w, h); }
    if (age > 9.6) { f.fillStyle = 'rgba(225,250,235,.16)'; for (const [x, y, a, b] of [[.5, .62, 20, 13], [.42, .75, 9, 6], [.57, .76, 9, 6]]) { f.beginPath(); f.ellipse(w * x, h * y, a, b, .1, 0, TAU); f.fill(); } }
  }
  function cameras() {
    if (S.t - S.camAt > 12) { S.cam = (S.cam + 1) % CAMS.length; S.camAt = S.t; if (S.t - S.touched > 9) camSay(true); }
    const C = CAMS[S.cam], bg = rpg(C.room), age = S.t - S.camAt, w = 360, calls = S.t - S.blast < 4 && S.blast > 0; ready(S.cam); ready((S.cam + 1) % CAMS.length); h = Math.round(w * VH / VW), n = Math.floor(S.t * 6) + S.cam * 1e6;
    if (n !== shot) {
      shot = n; if (feedCv.width !== w || feedCv.height !== h) { feedCv.width = w; feedCv.height = h; } const k = w / C.at[2], pan = Math.sin(S.t * .25) * 9; f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.fillStyle = '#123'; f.fillRect(0, 0, w, h);
      f.setTransform(k, 0, 0, k, w / 2 - (C.at[0] + pan) * k, h / 2 - C.at[1] * k); if (ok(bg)) f.drawImage(bg, 0, 0, 780, 440);
      if (S.cam === 0) { const i = pic('greg'); f.fillStyle = '#0005'; f.beginPath(); f.ellipse(300, 332, 62, 13, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, 215, 276, 170, 100); f.fillStyle = '#fff'; f.font = '700 15px sans-serif'; if (calls) { f.font = '800 24px sans-serif'; f.fillText('!', 350, 284); } else for (let z = 0; z < 3; z++) { const q = (S.t * .35 + z / 3) % 1; f.globalAlpha = 1 - q; f.fillText('Z', 352 + q * 26 + Math.sin(q * 9) * 4, 292 - q * 52); } f.globalAlpha = 1; const p = S.t * 22 % 560 - 40; coon('walk' + (Math.floor(S.t * 6) % 4), 130 + p, 304, 1, .66); }
      if (S.cam === 1) {
        const P = rpg('clarifierDeck-parts'), a = S.t * .34, q = 1.22, D = ['deck', 'post', 'rail'].map(z => rpg('bridge-' + z)); if (ok(P)) f.drawImage(P, 540, 0, 538, 450, 611 / 2.2, 254 / 2.2, 538 / 2.2, 450 / 2.2);
        const lay = (i, z) => { if (!ok(i)) return; f.save(); f.translate(400, 223 - z * q); f.scale(1, .669); f.rotate(a); f.drawImage(i, -100 * q * .9, -15.2 * q, 200 * q * .9, 30.4 * q); f.restore(); }; lay(D[0], 5); lay(D[0], 7); for (let z = 9; z < 26; z += 3) lay(D[1], z); lay(D[2], 27); if (ok(P)) f.drawImage(P, 1080, 0, 528, 402, 616 / 2.2, 254 / 2.2, 528 / 2.2, 402 / 2.2);
        coon('sit', 400 + Math.cos(a) * 62, 223 - 14 + Math.sin(a) * 62 * .669, 1, .74);
      }
      if (S.cam === 2) { person('crew', 750, 0, 540, 236); coon(age % 7 < 5.4 ? 'up' : 'sit', 708, 206, 1, .82); }
      if (S.cam === 3) closeUp(age, w, h);
      if (S.cam === 4) {                                       // round and round, in no hurry
        const i = pic('float'), P = rpg('thickenerPit-parts'), a = S.t * .22, x = 401 + Math.cos(a) * 34, y = 214 + Math.sin(a) * 9 + Math.sin(S.t * 1.7) * .8; f.save(); f.beginPath(); f.ellipse(400, 211, 95, 59, 0, 0, TAU); f.clip(); f.strokeStyle = '#ffe9c826'; f.lineWidth = 1.4; for (let z = 0; z < 3; z++) { const q = (S.t * .16 + z / 3) % 1; f.globalAlpha = 1 - q; f.beginPath(); f.ellipse(x, y + 12, 40 + q * 44, 23 + q * 26, 0, 0, TAU); f.stroke(); } f.globalAlpha = 1; f.fillStyle = '#0007'; f.beginPath(); f.ellipse(x, y + 16, 43, 22, 0, 0, TAU); f.fill(); f.restore();
        f.save(); f.translate(x, y + 16); f.rotate(Math.sin(S.t * .8) * .035); if (ok(i)) f.drawImage(i, -64, -90, 128, 111); f.restore(); if (ok(P)) f.drawImage(P, 496, 190, 484, 183, 638 / 2.2, 463 / 2.2, 484 / 2.2, 183 / 2.2);
      }
      if (S.cam === 5) { const p = age * 29 - 20, i = pic('haul'), k = Math.floor(S.t * 7) % 4; f.fillStyle = '#0003'; f.beginPath(); f.ellipse(256 + p, 341, 36, 7, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, k * 340, 0, 340, 220, 250 + p - 78, 352 - 82, 142, 92); coon('walk' + (Math.floor(S.t * 7 + 2) % 4), 118 + p, 356, 1, .7); }
      if (S.cam === 6) {
        const i = pic('lab'), x = 268, y = 238, up = Math.sin(S.t * 1.4) * 1.2; f.fillStyle = '#0006'; f.beginPath(); f.ellipse(x, y - 3, 26, 9, 0, 0, TAU); f.fill(); if (ok(i)) f.drawImage(i, x - 43, y - 121 + up, 86, 126.4); const puff = age % 5; f.fillStyle = '#fff'; for (let z = 0; z < 7; z++) { const q = (S.t * .5 + z / 7) % 1; f.globalAlpha = (1 - q) * .8; f.beginPath(); f.arc(x + Math.sin(q * 11 + z) * (3 + q * 9), y - 50 + up - q * 40, 1 + q * 2.2, 0, TAU); f.fill(); }
        if (puff > 3.4 && age > 3) { const q = (puff - 3.4) / 1.6; for (let z = 0; z < 9; z++) { f.globalAlpha = Math.max(0, .6 - q * .62); f.beginPath(); f.arc(x + Math.cos(z * 2.4) * (4 + q * 26), y - 62 - q * 62 + Math.sin(z * 1.9) * (4 + q * 14), 4 + q * 9, 0, TAU); f.fill(); } } f.globalAlpha = 1;
      }
      if (S.cam === 7) { const many = Math.min(6, 1 + Math.floor(age / 1.7)), spots = [[462, 270], [340, 280], [520, 262], [276, 266], [408, 289], [580, 284]]; person('grady-hardhat', 0, 708, 398, 232); spots.slice(0, many).sort((a, b) => a[1] - b[1]).forEach(p => coon('sit', p[0], p[1], 1, .74)); }
      f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'color'; f.fillStyle = '#7fb592'; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'overlay'; f.fillStyle = S.cam === 3 ? '#4a6a5890' : '#0a1a12b8'; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'source-over';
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

  /* ---- the raccoon reaches in. Swat it before it gets to the switch ---- */
  let reach = null;
  const pose = n => { peek.style.setProperty('--fx', n % 2); peek.style.setProperty('--fy', n >> 1); }, lookTo = n => { pose(3); setTimeout(() => { if (reach) pose(n); }, 80); };   // 0 at the switch, 1 the other way, 2 caught, 3 halfway round
  function visit() {                                         // it stands with its back to you, between you and the panel, and leans in from below
    const n = !S.pump[2] && S.asks ? 2 : 3, b = pumpsEl[n - 1].getBoundingClientRect(), box = arm.parentNode.getBoundingClientRect(), x = b.left - box.left + b.width / 2 + 3 * u, y = b.top - box.top + (S.pump[n] ? 26 : 50) * u, W = box.width, H = box.height;
    const A = wide ? -Math.acos(clamp((H - y) / u / 205, .46, .97)) * 180 / Math.PI : -76, rad = A * Math.PI / 180, len = wide ? (H - y) / Math.cos(rad) : (W - x) / -Math.sin(rad), off = len + 150 * u, T = (d, side = 0, r = 0) => `translate(${x - 87 * u}px,${y - 18 * u}px) rotate(${A + r}deg) translate(${side}px,${d}px)`, flick = (S.pump[n] ? 13 : -13) * u;
    S.arm = S.t + 3; if (!ok(pic('arm')) || !ok(pic('peek')) || !ok(pic('back'))) return; S.arm = S.t + 40 + rnd() * 26; arm.style.visibility = peek.style.visibility = 'visible'; pose(0);
    const ms = 5400, hv = u * (wide ? 1 : .45), k = calm ? [{ transform: T(0) }, { transform: T(0) }] : [{ transform: T(off, 0, 6), easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: T(84 * hv, 14 * u, 5), offset: .17, easing: 'ease-in-out' }, { transform: T(70 * hv, -18 * u, -6), offset: .29, easing: 'ease-in-out' }, { transform: T(74 * hv, 8 * u, 2), offset: .41, easing: 'ease-in-out' }, { transform: T(38 * hv, -10 * u, -4), offset: .53, easing: 'ease-in-out' }, { transform: T(-4 * u, flick * .5, 0), offset: .66, easing: 'ease-in' }, { transform: T(-4 * u, -flick * .5, -2), offset: .69 }, { transform: T(4 * u, -flick * .5, 1), offset: .84, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: T(off, 0, 6) }];
    // the back of it: the arm comes out from behind the near shoulder
    const ex = x + Math.tan(-rad) * (H - y), hx = wide ? Math.min(ex + 108 * u, W - 90 * u) : Math.max(W - 8 * u, x + 150 * u), lean = wide ? -6 : -9, rise = wide ? 214 : 232, HT = (up, r = 0, side = 0) => `translate(${hx - 209 * u + side * u}px,${H - up * u - 23 * u}px) rotate(${lean + r}deg)`;
    const hk = calm ? [{ transform: HT(rise) }, { transform: HT(rise) }] : [{ transform: HT(-90, 8, 60), offset: 0, easing: 'cubic-bezier(.2,.8,.3,1.06)' }, { transform: HT(rise, 1), offset: .17, easing: 'ease-in-out' }, { transform: HT(rise - 7, 3, 4), offset: .29, easing: 'ease-in-out' }, { transform: HT(rise - 2, 0), offset: .45, easing: 'ease-in-out' }, { transform: HT(rise + 5, -4, -9), offset: .67, easing: 'ease-in-out' }, { transform: HT(rise - 4, 2, 3), offset: .84, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: HT(-90, 8, 50) }];
    const me = reach = { arm: arm.animate(k, { duration: ms, fill: 'forwards' }), head: peek.animate(hk, { duration: ms, fill: 'forwards' }), n, got: false }, then = (q, go) => setTimeout(() => { if (open && reach === me) go(); }, ms * q); then(.3, () => lookTo(1)); then(.43, () => lookTo(0)); then(.73, () => lookTo(1));
    then(.69, () => { if (S.busy) return; me.got = true; S.n.coon++; setPump(n, !S.pump[n]); raise(7); S.morale += 1; say(n === 2 ? 'A raccoon started pump 2 on the first try. Please don’t take it personally.' : S.pump[n] ? `Pump ${n} was started by a raccoon. Good instincts.` : `Pump ${n} was stopped by a raccoon.`); });
    me.arm.onfinish = () => { if (reach === me) reach = null; arm.style.visibility = peek.style.visibility = 'hidden'; };
  }
  function retreat(e) {                                      // whips back out the way it came, tail last
    if (!reach) return; const r = reach, far = Math.max(root.clientWidth, root.clientHeight), side = e ? (e.clientX < innerWidth * .5 ? 1 : -1) : 1, at = getComputedStyle(arm).transform, hat = getComputedStyle(peek).transform; reach = null; r.arm.onfinish = null; r.arm.cancel(); r.head.cancel(); pose(2);
    arm.animate(calm ? [{ transform: at }] : [{ transform: at, easing: 'cubic-bezier(.1,.9,.3,1)' }, { transform: `${at} translate(${side * 20 * u}px,${26 * u}px) rotate(${side * 9}deg)`, offset: .22, easing: 'cubic-bezier(.7,0,.9,.6)' }, { transform: `${at} translate(0,${far}px)` }], { duration: 430, fill: 'forwards' }).onfinish = a => { arm.style.visibility = 'hidden'; a.target.cancel(); };
    peek.animate(calm ? [{ transform: hat }] : [{ transform: hat, easing: 'cubic-bezier(.1,.9,.3,1)' }, { transform: `${hat} translate(0,${-16 * u}px)`, offset: .2 }, { transform: `${hat} translate(0,${-12 * u}px)`, offset: .62, easing: 'cubic-bezier(.7,0,.9,.6)' }, { transform: `${hat} translate(${30 * u}px,${400 * u}px)` }], { duration: 860, fill: 'forwards' }).onfinish = a => { if (!reach) peek.style.visibility = 'hidden'; a.target.cancel(); };
  }
  function swat(e) {                                         // answers the touch itself, not the click: the hand is moving
    if (!reach || S.over) return; e.preventDefault(); swatAt = performance.now(); const got = reach.got; S.touched = S.t; S.n.swat += 1; S.arm = S.t + 20 + rnd() * 16; slap(); if (navigator.vibrate) navigator.vibrate(30); retreat(e); say(got ? SAY.late : next('swat', SAY.swat));
    const box = arm.parentNode.getBoundingClientRect(); pow.style.left = e.clientX - box.left + 'px'; pow.style.top = e.clientY - box.top + 'px'; pow.classList.remove('go'); void pow.offsetWidth; pow.classList.add('go');
  }
  $('.swat').addEventListener('pointerdown', swat); peek.addEventListener('pointerdown', swat);

  /* ---- every frame ---- */
  function loop(now) {
    if (!open) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; if (document.hidden) return; S.t += dt;
    const out = [1, 2, 3].reduce((a, n) => a + (S.pump[n] ? 420 : 0), 0), was = S.level; S.level = clamp(S.level + (838 + Math.sin(S.t * .3) * 20 - out) * .0034 * dt, 34, 118); S.flow += (out + Math.sin(S.t * 1.7) * 9 - S.flow) * Math.min(1, dt * 2); if (Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) { S.hist.push(S.flow); if (S.hist.length > 90) S.hist.shift(); }
    if (S.level > 103 && was <= 103) say('The wet well is at 103%. That is not supposed to be a number.');
    S.morale += ((S.dose === 5 ? 9.4 : 5 - S.alarm.filter(a => a === 1).length * .45) - S.morale) * dt * .12; S.morale = clamp(S.morale, .3, 9.7);
    const aim = { flow: S.flow / 1600, ph: S.val.ph / 14, morale: S.morale / 10 }; for (const k in aim) { const q = S.dial[k]; if (held && !calm) q.s += (rnd() - .5) * 260 * dt; q.s += ((aim[k] - q.v) * 90 - q.s * (k === 'ph' ? 5 : 7)) * dt * (calm ? .4 : 1); q.v += q.s * dt * .55; if (k !== 'ph' && S.t > 1) q.v += Math.sin(S.t * 23 + aim[k] * 40) * .0006; needles[k].setAttribute('transform', `rotate(${(-128 + 256 * clamp(q.v, -.02, 1.04)).toFixed(2)})`); }
    if (knobAt !== knobTo && (loop.k = (loop.k || 0) + dt) > .035) { loop.k = 0; knobAt += Math.sign(knobTo - knobAt); frame(knob, knobAt); }
    gauges(dt); alarms(); if (!S.over) { news(); trouble(); if (S.t > S.arm && S.t - S.touched > 5 && !S.busy && !reach) visit(); }
    if (S.t > S.idleAt && !S.over) { S.said = next('idle', SAY.idle); S.saidAt = S.t; S.idleAt = S.t + 13; if (calm) sayEl.textContent = S.said; }
    if (!calm) { const c = S.t < 1 ? '' : S.said.slice(0, Math.floor((S.t - S.saidAt) * 46)); if (sayEl.textContent !== c) sayEl.textContent = c; }
    screen(); foam(dt);
  }

  /* ---- size: the whole panel fits the screen ---- */
  function fit() {
    const T = document.querySelector('.ticker-wrapper').offsetHeight, W = innerWidth, H = innerHeight - T; wide = W / H > 1.05; root.style.setProperty('--top', T + 'px'); const s = wide ? Math.max(Math.min(W / 1206, H / 566), .6) : Math.max(Math.min(W / 402, H / 678), Math.min(W / 402, .8)); u = s * (wide ? 1.25 : 1); root.classList.toggle('wide', wide); root.style.setProperty('--s', s.toFixed(4)); root.style.setProperty('--h', H + 'px');
  }

  /* ---- clocking out ---- */
  // Grady's verdict on the shift. Each one also has its own page and picture for LinkedIn (report/ and cards/, made by build.py from this list).
  const GRADY = {
    red: 'Pressed the red button. Everyone presses the red button.',
    foam: 'We are not going to talk about the foam.',
    swat: 'Swatted the raccoon more than once. It has asked for your schedule.',
    calm: 'Got every light off at the same time. Nobody will believe you.',
    ack: 'Acknowledged everything and fixed nothing. Management material.',
    pump: 'Asked pump 2 nicely, several times. Pump 2 has mentioned it to HR.',
    watch: 'Watched the alarms like a campfire. Good instincts.',
    fine: 'The plant is still here. That’s a good shift.'
  };
  function clockOut() {
    const n = S.n, m = Math.floor(S.t / 60), sec = Math.floor(S.t % 60), some = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`, spent = m ? some(m, 'minute') : some(sec, 'second'); S.over = true; retreat();
    const got = n.red ? 'red' : S.dose === 5 || n.foam ? 'foam' : n.swat >= 3 ? 'swat' : n.calm ? 'calm' : n.acked >= 10 ? 'ack' : n.asked >= 4 ? 'pump' : !n.acked ? 'watch' : 'fine', note = GRADY[got], post = 'https://watermaxxing.com/report/' + got;
    const rows = [['On the panel', spent], ['Alarms acknowledged', n.acked], ['Alarms fixed', 0], ['Times every light was off', n.calm], ['Times pump 2 was asked', n.asked], ['Pumps run by raccoons', n.coon], ['Raccoons swatted', n.swat]];
    const to = ['bsawyer', 'westechwater.com'].join('@'), mail = ['Barron,', '', 'Here is my shift report from the FLOWSTATE plant.', '', ...rows.map(r => r[0] + ': ' + r[1]), '', 'Grady’s note: ' + note, '', 'https://watermaxxing.com'].join('\r\n');
    report.innerHTML = `<div class="sheet"><h2 tabindex="-1">Shift report</h2><dl>${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><p>${note}</p><p class="sig">Grady</p><div class="go"><a class="btn" data-r="mail" href="mailto:${to}?subject=${encodeURIComponent('FLOWSTATE shift report')}&amp;body=${encodeURIComponent(mail)}">Send my report to Barron</a><p class="alt" hidden>If your mail didn’t open, write to ${to}</p><a class="btn plain" data-r="post" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(post)}">Post it on LinkedIn</a><div class="ways"><button type="button" class="txt" data-r="back">Back to the site</button><button type="button" class="txt" data-r="stay">Stay for another shift</button></div></div></div>`;
    report.hidden = false; report.querySelector('h2').focus({ preventScroll: true });
    report.onclick = async e => { const r = e.target.closest('[data-r]')?.dataset.r; if (r === 'back') close(); if (r === 'stay') { report.hidden = true; S.over = false; say('Another shift. Nobody made you do this.'); }
      if (r === 'mail') report.querySelector('.alt').hidden = false; };
  }

  /* ---- in and out ---- */
  const rest = () => document.querySelectorAll('body>main,body>header,body>footer'), hint = () => document.querySelector('.dnt'), label = w => document.querySelector('.feedtap')?.setAttribute('aria-label', w + ' the FLOWSTATE control panel');
  async function enter() {
    if (open) return; open = true; S = fresh(); Object.keys(turn).forEach(k => delete turn[k]); if (!root.isConnected) document.body.append(root); if (hint()) hint().textContent = 'You touched it'; label('Close'); fit();
    const need = ['ann-off', 'ann-on', wide ? 'crtw' : 'crt', 'gauge', 'toggle', 'knob', 'big', 'plate', 'btn-ivory-0', 'btn-ivory-1', 'btn-yellow-0', 'btn-yellow-1', 'btn-blue-0', 'btn-blue-1'].map(n => pic(n).decode().catch(() => {})); await Promise.race([Promise.all(need), new Promise(r => setTimeout(r, 2500))]); if (!open) return;
    pumpsEl.forEach((b, i) => { frame(b, i === 1 ? 0 : 2); b.setAttribute('aria-pressed', i !== 1); }); knobAt = knobTo = 0; frame(knob, 0); frame(big, 0); held = loud = false; hornKey.classList.remove('lit'); if (navigator.userActivation && navigator.userActivation.isActive) wake(); page(0); wins.forEach(w => { w.dataset.on = 0; }); leds.forEach(l => { l.k = ''; }); raise(2, 34); raise(8, 22); lumps.length = fly.length = 0; report.hidden = true; root.classList.remove('out', 'shake', 'test', 'bye', 'blast'); sayEl.textContent = '';
    root.hidden = false; document.body.classList.add('at-panel'); document.documentElement.classList.add('at-panel'); rest().forEach(e => { e.inert = true; }); fit(); if (location.hash !== '#control-room') history.pushState({ panel: 1 }, '', '#control-room');
    ['arm', 'peek', 'back', 'tail', 'foam-1', 'foam-2', 'foam-3', 'foam-4'].forEach(n => pic(n)); ready(0);
    setTimeout(lampTest, calm ? 0 : 620);  S.saidAt = 0; say('You have the panel. It was installed temporarily in 1974.'); S.saidAt = 1.1; prev = performance.now(); raf = requestAnimationFrame(loop); if (!calm) root.classList.add('drop'); root.focus({ preventScroll: true });
  }
  function leave() {
    if (!open) return; open = false; cancelAnimationFrame(raf); if (reach) { const q = reach; reach = null; q.arm.onfinish = null; q.arm.cancel(); q.head.cancel(); } arm.style.visibility = peek.style.visibility = 'hidden'; lean(false); if (hint()) hint().textContent = 'Do not touch'; label('Open'); if (sound) sound.suspend(); document.body.classList.remove('at-panel'); document.documentElement.classList.remove('at-panel'); rest().forEach(e => { e.inert = false; }); root.classList.remove('drop'); if (calm || root.hidden) root.hidden = true; else { root.classList.add('bye'); setTimeout(() => { if (!open) { root.hidden = true; root.classList.remove('bye'); } }, 380); }
    document.querySelector('.feedtap')?.focus({ preventScroll: true }); dispatchEvent(new Event('water-wake'));
  }
  function close() { if (!open) return; if (history.state && history.state.panel) history.back(); else { history.replaceState(null, '', location.pathname + location.search); leave(); } }
  addEventListener('popstate', () => { if (open && location.hash !== '#control-room') leave(); }); addEventListener('resize', () => { if (open) fit(); });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !open) return; if (!report.hidden) { report.hidden = true; S.over = false; } else close(); });
  window.controlRoom = { enter, close, get open() { return open; }, get state() { return S; }, visit, dose: n => dose(n), page, rig, blast };
})();
