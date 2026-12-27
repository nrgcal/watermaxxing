/* FLOWSTATE RPG. Pictures come from rpg/, rooms and sprite positions from arcade-rpg-data.js. */
(function () {
  const $ = id => document.getElementById(id), DATA = window.RPG, TAU = Math.PI * 2, W = 780, H = 440, S = .669, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = $('rpgGame'), cv = $('rpgCv'), c = cv.getContext('2d'), stage = $('rpgStage');

  // Shop items
  const shopItems = [
    { id: 'hardhat', name: 'Hard Hat', price: 0, desc: 'OSHA standard issue' },
    { id: 'trucker', name: 'Trucker Cap', price: 5, desc: '"Flush Happens"' },
    { id: 'cowboy', name: 'Cowboy Hat', price: 10, desc: 'Lone operator vibes' },
    { id: 'chef', name: 'Chef Hat', price: 15, desc: 'Cookin\' up sludge' }
  ];
  
  // Dialogue
  const dialogue = {
    switch_on: [
      "Flipped it on. Let's see what breaks.",
      "Started her up. The hum sounds healthy. For now.",
      "Online. If SCADA complains, that's tomorrow's problem.",
      "Running. I'll log it as 'preventive maintenance.'"
    ],
    switch_off: [
      "Shut it down. Sometimes rest is the answer.",
      "Offline. The silence is almost peaceful.",
      "Stopped. Hope nobody needed that.",
      "Off. That'll get some attention at shift change."
    ],
    valve_open: [
      "Valve open. Flow restored.",
      "Opened her up. Water finds a way.",
      "Flow initiated. Check downstream."
    ],
    valve_close: [
      "Valve closed. Flow stopped.",
      "Shut the valve. Pressure's building somewhere.",
      "Closed. Someone downstream will notice."
    ],
    clarifier: [
      "Settling nice. The rake arm's doing its job.",
      "Circular motion. Day after day. Like this career.",
      "Sludge blanket's good. I'll write that down somewhere."
    ],
    pump: [
      "Positive displacement. Unlike my career trajectory.",
      "Listen to that hum. Steady. Reliable.",
      "These pumps have seen three managers come and go."
    ],
    pump_off: [
      "Offline. Someone's got a work order. Probably.",
      "Not running. The silence is concerning, actually."
    ],
    chaos: [
      "Well. That's gonna need a work order.",
      "Didn't expect that. But I'm not surprised.",
      "That's... not ideal. But it's also not my problem.",
      "The day shift is going to love this."
    ],
    sign_read: [], // filled dynamically
    coin: [
      "Operator coin. Every shift survived is a victory.",
      "Found one. The plant provides."
    ],
    shop: [
      "Tool Crib. Where dreams meet budget constraints."
    ]
  };
  
  const npcDialogue = {
    Chase: [
      { speaker: 'Chase', text: "Grady! I just got back from a webinar on synergizing our treatment processes." },
      { speaker: 'Grady', text: "Did you learn anything?" },
      { speaker: 'Chase', text: "I learned we need to leverage our core competencies to optimize throughput." },
      { speaker: 'Grady', text: "What does that mean?" },
      { speaker: 'Chase', text: "I was hoping you could tell me. The webinar was three hours." },
      { speaker: 'Grady', text: "Chase. See that pump making a noise?" },
      { speaker: 'Chase', text: "Should I schedule a cross-functional meeting about it?" },
      { speaker: 'Grady', text: "No. Just... listen to it. With your ears." }
    ],
    Sly: [
      { speaker: 'Sly', text: "..." },
      { speaker: 'Grady', text: "Sly. Pump 2 status?" },
      { speaker: 'Sly', text: "It filed a grievance." },
      { speaker: 'Grady', text: "Pumps can't file grievances." },
      { speaker: 'Sly', text: "HR disagrees. They've assigned it a case number." },
      { speaker: 'Grady', text: "...What's the complaint?" },
      { speaker: 'Sly', text: "Hostile work environment. The other pumps are too loud." }
    ],
    Ian: [
      { speaker: 'Ian', text: "Grady. Management wants the lab results in a different format." },
      { speaker: 'Grady', text: "What's wrong with the current format?" },
      { speaker: 'Ian', text: "Nothing. But the new director prefers pie charts." },
      { speaker: 'Grady', text: "For BOD data?" },
      { speaker: 'Ian', text: "Everything. He says circles are more 'holistic.'" },
      { speaker: 'Grady', text: "Did he explain what that means?" },
      { speaker: 'Ian', text: "He showed us a PowerPoint. It had forty-seven slides." }
    ],
    Brett: [
      { speaker: 'Brett', text: "Grady. We need to talk about the new initiative." },
      { speaker: 'Grady', text: "Which one?" },
      { speaker: 'Brett', text: "The initiative to reduce the number of initiatives." },
      { speaker: 'Grady', text: "How many initiatives is that now?" },
      { speaker: 'Brett', text: "Seventeen. But this one will streamline everything." },
      { speaker: 'Grady', text: "When's the meeting?" },
      { speaker: 'Brett', text: "There are four meetings. To discuss the meeting schedule." }
    ],
    Jack: [
      { speaker: 'Jack', text: "Grady! Got the estimate back on that bearing." },
      { speaker: 'Grady', text: "How much?" },
      { speaker: 'Jack', text: "Part: $47. Labor: $200. Consultant fee to approve the purchase: $3,400." },
      { speaker: 'Grady', text: "What consultant?" },
      { speaker: 'Jack', text: "The one who wrote the policy requiring consultant approval." },
      { speaker: 'Grady', text: "That's... convenient for them." },
      { speaker: 'Jack', text: "Oh, and there's an 'urgency surcharge' because we needed it before the next fiscal year." },
      { speaker: 'Grady', text: "The fiscal year is eleven months away." },
      { speaker: 'Jack', text: "Exactly. Very urgent." }
    ],
    Carl: [
      { speaker: 'Carl', text: "*stares at clarifier* The sludge blanket asked for a performance review." },
      { speaker: 'Grady', text: "Sludge can't have performance reviews." },
      { speaker: 'Carl', text: "HR sent a form anyway. It's been settling at three feet consistently." },
      { speaker: 'Grady', text: "That's... good?" },
      { speaker: 'Carl', text: "Meets expectations. But it hasn't shown leadership potential." },
      { speaker: 'Grady', text: "It's sludge." },
      { speaker: 'Carl', text: "That's what I told HR. They scheduled a development plan meeting." }
    ],
    Linda: [
      { speaker: 'Linda', text: "*holding coffee* Did you hear about the new wellness initiative?" },
      { speaker: 'Grady', text: "No?" },
      { speaker: 'Linda', text: "They want us to take breaks every hour to reduce stress." },
      { speaker: 'Grady', text: "During a 12-hour shift watching critical systems?" },
      { speaker: 'Linda', text: "They sent a mandatory 90-minute training video about it." },
      { speaker: 'Grady', text: "Did watching it reduce your stress?" },
      { speaker: 'Linda', text: "I had to fill out a survey afterward ranking my stress levels. That was stressful." }
    ],
    Mike: [
      { speaker: 'Mike', text: "Grady. The backwash schedule got optimized." },
      { speaker: 'Grady', text: "By who?" },
      { speaker: 'Mike', text: "An algorithm. Management bought software." },
      { speaker: 'Grady', text: "Does it work?" },
      { speaker: 'Mike', text: "It scheduled a backwash during peak flow yesterday." },
      { speaker: 'Grady', text: "That's the worst possible time." },
      { speaker: 'Mike', text: "The algorithm disagrees. It sent me a report explaining why I'm wrong." }
    ],
    Jaron: [
      { speaker: 'Jaron', text: "*adjusts glasses* The new calibration procedure arrived." },
      { speaker: 'Grady', text: "How is it?" },
      { speaker: 'Jaron', text: "It's 47 pages. For a pH probe." },
      { speaker: 'Grady', text: "The old procedure was one page." },
      { speaker: 'Jaron', text: "Yes, but this one has a flowchart with decision trees." },
      { speaker: 'Grady', text: "Does it make calibration faster?" },
      { speaker: 'Jaron', text: "No. But there's a section on 'calibration mindfulness' now." },
      { speaker: 'Grady', text: "What's calibration mindfulness?" },
      { speaker: 'Jaron', text: "Being present with the probe. Acknowledging its journey." }
    ]
  };
  

  /* ---- the plant ---- */
  const equipment = {
    clarifier1: { on: true }, clarifier2: { on: true }, clarifier3: { on: false },
    pump1: { on: true }, pump2: { on: false }, pump3: { on: true },
    mainValve: { on: true, valve: 1 }, bypassValve: { on: false, valve: 1 }
  };
  const FOOT = DATA.foot, ROOMS = DATA.rooms, WALL = 142;
  for (const r of Object.values(ROOMS)) {
    r.solid = []; r.use = [];
    r.things.forEach((t, i) => {
      const { kind: k, x, y } = t, f = FOOT[k]; t.i = i;
      if (k === 'tank') r.solid.push({ cx: x, cy: y, rx: t.r + 14, ry: (t.r + 9) * S });
      else if (k === 'npc') r.solid.push({ l: x - 15, r: x + 15, t: y - 8, b: y + 4 });
      else if (f && !(k === 'sign' && t.wall)) r.solid.push({ l: x - f[0] / 2, r: x + f[0] / 2, t: y - f[1], b: y });
      if (k === 'switch') r.use.push({ t, x, y: y + 14, reach: 46, verb: 'Flip' });
      if (k === 'sign') r.use.push({ t, x, y: t.wall ? WALL + 12 : y + 14, reach: t.wall ? 58 : 48, verb: 'Read' });
      if (k === 'npc') r.use.push({ t, x, y, reach: 56, verb: 'Talk' });
      if (k === 'shop') r.use.push({ t, x, y: y + 16, reach: 84, verb: 'Shop' });
      if (k === 'pump') r.use.push({ t, x, y: y + 14, reach: 62, verb: 'Listen' });
      if (k === 'tank' && y > 120) r.use.push({ t, tank: 1, reach: 30, verb: 'Look' });
    });
    r.doors.forEach(d => { const [s, p] = d; r.use.push({ d, x: s === 'W' ? 34 : s === 'E' ? W - 34 : p, y: s === 'N' ? WALL : s === 'S' ? 422 : p, reach: 40, verb: 'Go' }); });
  }

  /* ---- state ---- */
  let room = 'control', mode = 'menu', open = false, coins = 0, hat = 'hardhat', time = 0, last = 0, queue = [], after = null, bits = [], fade = 0, camX = 0, near = null;
  const owned = ['hardhat'], me = { x: 390, y: 330, dir: 'down', flip: 1, step: 0, moving: false }, keys = {}, stick = { x: 0, y: 0 };
  const shift = { met: new Set(), signs: new Set(), found: 0, over: false, shown: '' };
  const tasks = [
    { label: 'Start clarifier 3', done: () => equipment.clarifier3.on },
    { label: 'Start pump 2', done: () => equipment.pump2.on },
    { label: 'Listen to 5 coworkers', count: () => shift.met.size, of: 5 },
    { label: 'Read 6 signs', count: () => shift.signs.size, of: 6 },
    { label: 'Find 8 operator coins', count: () => shift.found, of: 8 }
  ];

  /* ---- pictures: a room loads when it is needed, its neighbours just after ---- */
  const pics = {};
  function pic(name) { if (!pics[name]) { const i = new Image(); i.src = `rpg/${name}.webp`; pics[name] = i; } return pics[name]; }
  const ok = i => i.complete && i.naturalWidth;
  function fetchRoom(id, next) { pic(id); pic(id + '-parts'); if (next) ROOMS[id].doors.forEach(d => fetchRoom(d[2])); }

  /* ---- talking ---- */
  const line = k => dialogue[k][Math.random() * dialogue[k].length | 0];
  function say(text, speaker = 'Grady') { queue.push({ text, speaker }); if (mode !== 'talk') { mode = 'talk'; showLine(); } }
  function showLine() {
    const l = queue[0]; $('rpgWho').textContent = l.speaker; $('rpgText').textContent = l.text; $('rpgFace').src = `rpg/face-${l.speaker === 'Grady' ? 'Grady-' + hat : l.speaker}.webp`; $('rpgTalk').classList.toggle('high', me.y > 265); $('rpgTalk').hidden = false; verb();
  }
  function nextLine() {
    queue.shift(); if (queue.length) return showLine();
    $('rpgTalk').hidden = true; mode = 'play'; const f = after; after = null; if (f) f(); verb();
  }

  /* ---- the shift ---- */
  function check() {
    if (shift.over) return;
    const rows = tasks.map(t => t.of ? { text: `${t.label} (${Math.min(t.count(), t.of)})`, ok: t.count() >= t.of } : { text: t.label, ok: t.done() });
    const all = rows.every(r => r.ok), key = JSON.stringify(rows);
    if (key !== shift.shown) {
      shift.shown = key; $('rpgList').replaceChildren(...rows.map(r => { const li = document.createElement('li'); li.textContent = r.text; if (r.ok) li.className = 'done'; return li; }));
      $('rpgHead').textContent = all ? 'All done. Clock out in the breakroom.' : 'Shift checklist'; $('rpgClip').textContent = all ? 'Clock out' : `Checklist ${rows.filter(r => r.ok).length} of 5`;
    }
    if (all && room === 'breakroom') {
      shift.over = true; const t = `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
      $('rpgHead').textContent = `Shift complete in ${t}. The plant is yours to wander.`; $('rpgClip').textContent = `Done in ${t}`;
      say('Everything is running. Nobody will notice. That is how you know it went well.'); say(`Clocked out after ${t}. Same time tomorrow.`);
    }
  }
  const pay = n => { coins += n; $('rpgCoins').textContent = coins; };

  /* ---- moving about ---- */
  function blocked(x, y) {
    const r = ROOMS[room], gap = (s, half) => r.doors.some(d => d[0] === s && Math.abs((s === 'W' || s === 'E' ? y : x) - d[1]) < half);
    if (x < 34 && !gap('W', 24) || x > W - 34 && !gap('E', 24) || y < WALL || y > 424 && !gap('S', 34) || x < 4 || x > W - 4 || y > 440) return true;
    return r.solid.some(o => o.rx ? ((x - o.cx) / o.rx) ** 2 + ((y - o.cy) / o.ry) ** 2 < 1 : x > o.l - 12 && x < o.r + 12 && y > o.t - 5 && y < o.b + 7);
  }
  function enter(d) {
    const from = room; room = d[2]; const back = ROOMS[room].doors.find(q => q[2] === from), [s, p] = back;
    me.x = s === 'W' ? 44 : s === 'E' ? W - 44 : p; me.y = s === 'N' ? WALL + 6 : s === 'S' ? 414 : p; me.dir = { W: 'side', E: 'side', N: 'down', S: 'up' }[s]; me.flip = s === 'E' ? -1 : 1;
    fade = 1; bits = []; camX = null; fetchRoom(room, true); $('rpgRoom').textContent = ROOMS[room].name; mapHere();
  }
  function reachOf(u) {
    if (u.tank) { const k = Math.hypot((me.x - u.t.x) / (u.t.r + 14), (me.y - u.t.y) / ((u.t.r + 9) * S)); return (k - 1) * u.t.r / u.reach; }
    return Math.hypot(me.x - u.x, (me.y - u.y) / .8) / u.reach;
  }
  function look() { let best = null, d = 1; for (const u of ROOMS[room].use) { const q = reachOf(u) + (u.tank || u.t && u.t.kind === 'pump' ? .25 : 0); if (q < d) { d = q; best = u; } } return best; }
  function verb() {
    const b = $('rpgA'), t = mode === 'talk' ? 'Next' : mode === 'shop' ? 'Leave' : mode === 'clip' ? 'Back' : near ? near.verb : ''; if (b.textContent !== t) b.textContent = t; b.classList.toggle('live', !!t);
  }
  function act() {
    if (mode === 'talk') return nextLine(); if (mode === 'shop') return shop(false); if (mode === 'clip') return clip(false); if (mode !== 'play') return;
    const u = look(); if (!u) return;
    if (u.d) return enter(u.d);
    const t = u.t, k = t.kind;
    if (k === 'switch') {
      const e = equipment[t.eq]; e.on = !e.on; pay(1); const px = t.x, py = t.y - 50;
      say(line(e.valve ? (e.on ? 'valve_open' : 'valve_close') : (e.on ? 'switch_on' : 'switch_off')));
      if (e.valve ? e.on && Math.random() < .4 : Math.random() < .3) { burst(px, py, e.valve ? 'water' : 'spark'); if (!e.valve) say(line('chaos')); }
      check();
    } else if (k === 'sign') { shift.signs.add(t.text); say((/^(NOTICE|CLARIFIER)$/.test(t.head) ? '' : t.head + (/\?$/.test(t.head) ? ' ' : ': ')) + t.text.replace(/\n/g, ' ')); check(); }
    else if (k === 'npc') { shift.met.add(t.who); npcDialogue[t.who].forEach(l => say(l.text, l.speaker)); check(); }
    else if (k === 'pump') say(line(equipment[t.eq].on ? 'pump' : 'pump_off'));
    else if (k === 'tank') say(line('clarifier'));
    else if (k === 'shop') { say(line('shop')); after = () => shop(true); }
  }
  function burst(x, y, kind) { for (let i = 0; i < (kind === 'water' ? 34 : 18); i++) bits.push({ x, y, vx: (Math.random() - .5) * (kind === 'water' ? 260 : 200), vy: -Math.random() * (kind === 'water' ? 340 : 220) - 60, life: .7 + Math.random() * .6, kind, r: 1 + Math.random() * (kind === 'water' ? 2.6 : 1.2) }); }

  /* ---- tool crib ---- */
  function shop(on) {
    mode = on ? 'shop' : 'play'; $('rpgShop').hidden = !on; verb(); if (!on) return;
    $('rpgHats').replaceChildren(...shopItems.map(h => {
      const b = document.createElement('button'), i = document.createElement('img'), n = document.createElement('b'), d = document.createElement('span'), s = document.createElement('em'), have = owned.includes(h.id);
      b.type = 'button'; i.src = `rpg/face-Grady-${h.id}.webp`; i.alt = ''; n.textContent = h.name; d.textContent = h.desc; s.textContent = hat === h.id ? 'Wearing it' : have ? 'Put it on' : `${h.price} coins`; b.disabled = !have && coins < h.price; if (hat === h.id) b.className = 'on';
      b.append(i, n, d, s); b.addEventListener('click', () => { if (!have) { pay(-h.price); owned.push(h.id); } hat = h.id; pic('grady-' + hat); shop(true); }); return b;
    }));
  }
  function clip(on) { if (on && mode !== 'play') return; mode = on ? 'clip' : 'play'; $('rpgPaper').hidden = !on; $('rpgClip').setAttribute('aria-expanded', on); verb(); }
  function mapHere() { document.querySelectorAll('#rpgMap [data-room]').forEach(e => { const h = e.dataset.room === room; e.classList.toggle('here', h); h ? e.setAttribute('aria-current', 'location') : e.removeAttribute('aria-current'); }); }

  /* ---- each frame ---- */
  function step(dt) {
    time += dt; let x = stick.x + (keys.right ? 1 : 0) - (keys.left ? 1 : 0), y = stick.y + (keys.down ? 1 : 0) - (keys.up ? 1 : 0); const m = Math.hypot(x, y); me.moving = false;
    if (m > .15) {
      const v = 175 * Math.min(1, m) * dt; x = x / m * v; y = y / m * v * .8; const ox = me.x, oy = me.y;
      if (Math.abs(x) > Math.abs(y) * .9) { me.dir = 'side'; me.flip = x < 0 ? -1 : 1; } else me.dir = y < 0 ? 'up' : 'down';
      const door = ROOMS[room].doors.find(d => d[0] === 'W' ? me.x < 12 && x < 0 : d[0] === 'E' ? me.x > W - 12 && x > 0 : d[0] === 'S' ? me.y > 434 && y > 0 : me.y < WALL + 3 && y < 0 && Math.abs(me.x - d[1]) < 24);
      if (door) return enter(door);
      if (!blocked(me.x + x, me.y)) me.x += x; else if (!y || Math.abs(y) < .3) { for (const s of [1, -1]) if (!blocked(me.x + x, me.y + s * 9)) { me.y += s * Math.abs(x) * .7; break; } }
      if (!blocked(me.x, me.y + y)) me.y += y; else if (!x || Math.abs(x) < .3) { for (const s of [1, -1]) if (!blocked(me.x + s * 13, me.y + y)) { me.x += s * Math.abs(y); break; } }
      me.moving = Math.hypot(me.x - ox, me.y - oy) > .1; if (me.moving) me.step += dt * 1.45 * Math.min(1, m) ;
    }
    for (const t of ROOMS[room].things) {
      if (t.kind === 'coin' && !t.got && Math.hypot(me.x - t.x, me.y - t.y) < 28) { t.got = true; shift.found++; pay(1); say(line('coin')); }
      if (t.kind === 'pump' && equipment[t.eq].on && Math.random() < dt * .1) burst(t.x - 40, t.y - 62, 'water');
    }
    near = look(); verb(); check();
  }
  function part(r, i, state) { const p = r.parts[i]; if (!p) return; const q = state && p.on || p.off, a = pics[room + '-parts']; if (q && a && ok(a)) c.drawImage(a, q[0], q[1], p.w, p.h, p.x / DATA.scale, p.y / DATA.scale, p.w / DATA.scale, p.h / DATA.scale); }
  function person(who, x, y, dir, frame, flip) {
    const a = pic(who[0] === '*' ? 'grady-' + who.slice(1) : 'crew'), f = DATA.sprites[who[0] === '*' ? `${dir}-${frame}` : `${who}-${dir}`]; if (!ok(a) || !f) return;
    c.save(); c.translate(x, y); c.fillStyle = '#0000003d'; c.beginPath(); c.ellipse(3, 0, 21, 7.5, 0, 0, TAU); c.fill(); c.scale(flip, 1); c.drawImage(a, f[0], f[1], DATA.sw, DATA.sh, -48, DATA.foot0, 96, 136); c.restore();
  }
  /* The turning walkway: 90 positions of one stacked picture, each made the first time it is needed. */
  const TURNS = 90, turns = {}; let sweep;
  function turned(n) {
    if (turns[n]) return turns[n]; const I = ['deck', 'post', 'rail'].map(k => pic('bridge-' + k)); if (!I.every(ok)) return null;
    const q = document.createElement('canvas'), g = q.getContext('2d'), Z = 2; q.width = 212 * Z; q.height = 190 * Z; const at = (i, z) => { g.setTransform(Z, 0, 0, Z, 106 * Z, 106 * Z); g.translate(0, -z); g.scale(1, S); g.rotate(n / TURNS * Math.PI); g.drawImage(i, -100, -15.2, 200, 30.4); };
    g.setTransform(Z, 0, 0, Z, 112 * Z, 112 * Z); g.scale(1, S); g.rotate(n / TURNS * Math.PI); g.fillStyle = '#0a1c2070'; g.fillRect(-100, -10, 200, 20);
    at(I[0], 5); at(I[0], 7); for (let z = 9; z < 26; z += 1.5) at(I[1], z); at(I[2], 26); at(I[2], 27); return turns[n] = q;
  }
  function wake() {
    const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = q.height = 256; g.translate(128, 128);
    for (let k = 0; k < 2; k++) { g.rotate(Math.PI); const f = g.createConicGradient(-.75, 0, 0); f.addColorStop(0, '#fff0'); f.addColorStop(.119, '#fff'); f.addColorStop(.12, '#fff0'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 127, 0, TAU); g.fill(); } return q;
  }
  function bridge(t, on) {
    t.a = (t.a === undefined ? t.x * .7 : t.a) + (on && !calm ? .3 : 0) * frameDt; const half = ((t.a / Math.PI) % 1 + 1) % 1, q = turned(Math.floor(half * TURNS)), k = (t.r - 13) / 100; c.save(); c.translate(t.x, t.y - 15);
    if (on) { sweep = sweep || wake(); const R = t.r - 21; c.save(); c.globalAlpha = t.sludge ? .16 : .28; c.scale(1, S); c.rotate(t.a); c.drawImage(sweep, -R, -R, R * 2, R * 2); c.restore(); }
    if (q) c.drawImage(q, -106 * k, -106 * k, 212 * k, 190 * k); c.restore();
  }
  let frameDt = 0;
  function draw() {
    const r = ROOMS[room], bg = pic(room), cw = stage.clientWidth, ch = stage.clientHeight, k = Math.min(devicePixelRatio || 1, DATA.scale / Math.max(ch / H, cw / W)), w = Math.round(cw * k), h = Math.round(ch * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const z = Math.max(h / H, w / W), vw = w / z, vh = h / z, goal = Math.max(0, Math.min(W - vw, me.x - vw / 2)); camX = camX === null || calm ? goal : camX + (goal - camX) * Math.min(1, frameDt * 7);
    c.setTransform(z, 0, 0, z, -camX * z, -(H - vh) / 2 * z); c.imageSmoothingQuality = 'medium'; c.fillStyle = '#10212b'; c.fillRect(0, 0, W, H);
    if (!ok(bg)) { c.fillStyle = '#ffffffb0'; c.font = '600 17px "Helvetica Neue", Helvetica, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('Turning the lights on', camX + vw / 2, H / 2); return; }
    c.drawImage(bg, 0, 0, W, H);
    const on = t => t.eq ? equipment[t.eq].on : false, list = [];
    r.things.forEach((t, i) => {
      if (t.kind === 'coin') { if (!t.got) list.push([t.y, () => { const a = pic('coin'), f = calm ? 0 : Math.floor(time * 11 + t.x) % 12, b = calm ? 0 : Math.sin(time * 3 + t.x) * 2.5; c.fillStyle = '#0000003a'; c.beginPath(); c.ellipse(t.x, t.y + 3, 10, 4, 0, 0, TAU); c.fill(); if (ok(a)) c.drawImage(a, f * 102, 0, 102, 102, t.x - 16, t.y - 27 + b, 32, 32); }]); }
      else if (t.kind === 'npc') list.push([t.y, () => { const dx = me.x - t.x, dy = me.y - t.y, d = Math.hypot(dx, dy) < 130 ? Math.abs(dx) > Math.abs(dy) * 1.3 ? 'side' : dy < 0 ? 'up' : 'down' : 'down'; person(t.who, t.x, t.y, d, 's', d === 'side' && dx < 0 ? -1 : 1); }]);
      else if (t.kind === 'tank') { const f = () => { part(r, i, on(t)); bridge(t, t.sludge || on(t)); const p = r.parts['f' + i]; if (p) part(r, 'f' + i, 0); }; t.y < 120 ? f() : list.push([t.y, f]); }
      else if (r.parts[i]) list.push([t.y, () => { const jig = t.kind === 'pump' && on(t) && !calm; if (jig) { c.save(); c.translate(Math.sin(time * 70 + i) * .35, 0); } part(r, i, on(t)); if (jig) c.restore(); }]);
    });
    list.push([me.y, () => person('*' + hat, me.x, me.y, me.dir, me.moving ? Math.floor(me.step * 8) % 8 : 's', me.dir === 'side' ? me.flip : 1)]);
    list.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    for (const b of bits) { c.globalAlpha = Math.min(1, b.life * 2); c.fillStyle = b.kind === 'water' ? '#a8e6f2' : '#ffd23c'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); } c.globalAlpha = 1;
    if (near && mode === 'play' && !near.d) { const x = near.tank ? near.t.x : near.t.x, top = { npc: 88, switch: 78, sign: near.t.wall ? 118 : 96, shop: 74, pump: 82, tank: 6 }[near.t.kind], y = near.t.y - top + (calm ? 0 : Math.sin(time * 5) * 2.5); c.fillStyle = '#ffc629'; c.strokeStyle = '#14181a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9, y - 10); c.lineTo(x + 9, y - 10); c.lineTo(x, y + 2); c.closePath(); c.fill(); c.stroke(); }
    if (fade > 0) { c.fillStyle = `rgba(6,14,18,${fade})`; c.fillRect(camX - 5, 0, vw + 10, H); fade = calm ? 0 : fade - frameDt * 3.4; }
  }
  function loop(now) {
    if (!open) return; const dt = frameDt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (mode === 'play') step(dt); else me.moving = false;
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; b.life -= dt; } bits = bits.filter(b => b.life > 0);
    if (mode !== 'menu') draw(); requestAnimationFrame(loop);
  }

  /* ---- hands ---- */
  function start() { mode = 'play'; $('rpgStart').hidden = true; $('rpgPurse').hidden = false; $('rpgRoom').textContent = ROOMS[room].name; mapHere(); check(); cv.focus({ preventScroll: true }); }
  $('rpgGo').addEventListener('click', start); $('rpgA').addEventListener('click', act); $('rpgTalk').addEventListener('click', nextLine); $('rpgLeave').addEventListener('click', () => shop(false));
  $('rpgClip').addEventListener('click', () => clip(mode !== 'clip')); $('rpgPaper').addEventListener('click', () => clip(false)); cv.addEventListener('click', () => { if (mode === 'play') act(); });
  const KEY = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' };
  addEventListener('keydown', e => {
    if (!open || mode === 'menu') return; const k = e.key.toLowerCase(), onButton = e.target.closest && e.target.closest('button');
    if (KEY[k] && !(mode === 'shop')) { keys[KEY[k]] = true; e.preventDefault(); }
    else if ((k === ' ' || k === 'enter' || k === 'z') && !(onButton && k !== 'z') && !e.repeat) { e.preventDefault(); act(); }
    else if (k === 'x' || k === 'escape') { if (mode === 'shop') shop(false); else if (mode === 'clip') clip(false); }
    else if (k === 'c' && (mode === 'play' || mode === 'clip')) clip(mode === 'play');
  });
  addEventListener('keyup', e => { const k = KEY[e.key.toLowerCase()]; if (k) keys[k] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const pad = $('rpgStick'), nub = pad.firstElementChild; let held = null;
  const move = e => { const b = pad.getBoundingClientRect(), R = b.width / 2, x = (e.clientX - b.left - R) / (R * .7), y = (e.clientY - b.top - R) / (R * .7), m = Math.max(1, Math.hypot(x, y)); stick.x = x / m; stick.y = y / m; nub.style.transform = `translate(${stick.x * R * .5}px,${stick.y * R * .5}px)`; };
  const drop = () => { held = null; stick.x = stick.y = 0; nub.style.transform = ''; };
  pad.addEventListener('pointerdown', e => { held = e.pointerId; try { pad.setPointerCapture(held); } catch (x) {} move(e); e.preventDefault(); }); pad.addEventListener('pointermove', e => { if (e.pointerId === held) move(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => pad.addEventListener(n, drop));

  window.rpg = {
    open() { open = true; last = performance.now(); fetchRoom(room, true); ['crew', 'coin', 'grady-' + hat, 'bridge-deck', 'bridge-post', 'bridge-rail'].forEach(pic); requestAnimationFrame(loop); },
    close() { open = false; drop(); for (const k in keys) keys[k] = false; }
  };
})();
