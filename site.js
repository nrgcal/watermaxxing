(function () {
  const $ = id => document.getElementById(id);
  const DB = 'https://watermaxxing-default-rtdb.firebaseio.com/';

  /* Pipe Panic top scores. Anyone can write to this list, so names are only ever set as text. */
  const list = $('scoreList');
  if (list) fetch(DB + 'pipepanic/leaderboard.json').then(r => r.json()).then(data => {
    const rude = /fuck|shit|bitch|cunt|nigg|fag|cock|dick|pussy|whore|slut|asshole|retard/i;
    const top = Object.values(data || {})
      .filter(e => e && typeof e.name === 'string' && Number.isFinite(e.score) && !rude.test(e.name + ' ' + (e.company || '')))
      .sort((a, b) => b.score - a.score).slice(0, 3);
    if (!top.length) throw 0;
    list.replaceChildren(...top.map((e, i) => {
      const li = document.createElement('li'), n = document.createElement('span'), who = document.createElement('b'), co = document.createElement('small'), s = document.createElement('b');
      n.textContent = i + 1; who.textContent = e.name.slice(0, 10); co.textContent = String(e.company || '').slice(0, 10); s.textContent = Math.max(0, Math.floor(e.score)).toLocaleString('en-US');
      const mid = document.createElement('span'); mid.append(who, co); li.append(n, mid, s); return li;
    }));
  }).catch(() => { $('scores').hidden = true; });

  /* Tap water poll */
  const poll = $('poll');
  if (poll) {
    const KEY = 'watermaxxing-poll-voted', path = DB + 'watermaxxing/poll/tapwater.json', opts = [...poll.querySelectorAll('button')];
    const show = () => fetch(path).then(r => r.json()).then(d => {
      const n = opts.map(b => Number((d || {})[b.value]) || 0), sum = n.reduce((a, b) => a + b, 0);
      opts.forEach((b, i) => { const p = sum ? n[i] / sum : 0; b.style.setProperty('--p', p); b.lastElementChild.textContent = Math.round(p * 100) + '%'; b.disabled = true; });
      $('pollNote').textContent = sum.toLocaleString('en-US') + ' votes so far.';
    }).catch(() => { $('pollNote').textContent = 'Results are not loading right now.'; });
    let had = null; try { had = localStorage.getItem(KEY); } catch (e) {}
    if (had) show();
    opts.forEach(b => b.addEventListener('click', () => {
      opts.forEach(o => { o.disabled = true; });
      fetch(path, { method: 'PATCH', body: JSON.stringify({ [b.value]: { '.sv': { increment: 1 } } }) }).then(r => {
        if (!r.ok) throw 0; try { localStorage.setItem(KEY, b.value); } catch (e) {} return show();
      }).catch(() => { opts.forEach(o => { o.disabled = false; }); $('pollNote').textContent = 'That vote did not go through. Try again.'; });
    }));
  }

  /* Sign shop */
  const cv = $('signCanvas');
  if (cv) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const KINDS = { DANGER: ['#c4122f', '#fff'], CAUTION: ['#ffc629', '#12211b'], NOTICE: ['#0a4c9e', '#fff'], SAFETY: ['#00734a', '#fff'] };
    const STOCK = [
      ['NOTICE', 'If it ain’t alarming, don’t touch it', ''],
      ['CAUTION', 'Loud noises normal', 'silence is bad'],
      ['NOTICE', 'Bypass valve for emergencies only', 'or Mondays'],
      ['SAFETY', 'In case of spill, do not panic', 'find Brett'],
      ['NOTICE', 'Calibrate everything', 'trust nothing'],
      ['DANGER', 'SCADA is not always right', 'SCADA lies'],
      ['CAUTION', 'Temporary repair', 'since 2009'],
      ['NOTICE', 'This probe has been calibrated', 'it was already like that'],
      ['SAFETY', 'Days since last quick meeting: 0', ''],
      ['DANGER', 'Do not explain cavitation to visitors', 'use the burrito']
    ];
    let at = 0;
    const kind = () => document.querySelector('[name=kind]:checked').value;
    function wrap(text, size, max) {
      c.font = `900 ${size}px Archivo, sans-serif`;
      const lines = []; let line = '';
      for (const w of text.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (line && c.measureText(t).width > max) { lines.push(line); line = w; } else line = t; }
      lines.push(line); return lines;
    }
    function draw() {
      const k = kind(), [bg, fg] = KINDS[k], text = $('signText').value.trim() || 'Your words here', note = $('signNote').value.trim();
      c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#12211b'; c.lineWidth = 8; c.beginPath(); c.roundRect(28, 28, W - 56, H - 56, 26); c.stroke();
      c.fillStyle = bg; c.beginPath(); c.roundRect(32, 32, W - 64, 208, [22, 22, 0, 0]); c.fill();
      c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
      const head = k === 'SAFETY' ? 'SAFETY FIRST' : k; let hs = 170; do { c.font = `900 ${hs}px Archivo, sans-serif`; hs -= 4; } while (c.measureText(head).width > W - 170);
      c.fillText(head, W / 2, 144);
      const top = 262, bottom = note ? H - 270 : H - 84, room = bottom - top; let size = 190, lines;
      do { size -= 4; lines = wrap(text, size, W - 150); } while (size > 34 && (lines.length * size * 1.04 > room || lines.some(l => c.measureText(l).width > W - 150)));
      c.fillStyle = '#12211b'; lines.forEach((l, i) => c.fillText(l, W / 2, top + room / 2 + (i - (lines.length - 1) / 2) * size * 1.04));
      if (note) { let ns = 124; do { ns -= 4; c.font = `400 ${ns}px "Permanent Marker", cursive`; } while (c.measureText(note).width > W - 190 && ns > 30);
        c.save(); c.translate(W / 2, H - 172); c.rotate(-.045); c.fillStyle = '#c4122f'; c.fillText(note, 0, 0); c.restore(); }
      c.font = '600 28px Archivo, sans-serif'; c.fillStyle = '#12211b'; c.fillText('watermaxxing.com', W / 2, H - 58);
      cv.setAttribute('aria-label', `${head}: ${text}${note ? '. Handwritten below: ' + note : ''}`);
    }
    function set([k, t, n]) { document.querySelector(`[name=kind][value=${k}]`).checked = true; $('signText').value = t; $('signNote').value = n; draw(); }
    ['signText', 'signNote'].forEach(id => $(id).addEventListener('input', draw));
    document.querySelectorAll('[name=kind]').forEach(r => r.addEventListener('change', draw));
    $('signRandom').addEventListener('click', () => { at = (at + 1 + Math.floor(Math.random() * (STOCK.length - 1))) % STOCK.length; set(STOCK[at]); });
    $('signSave').addEventListener('click', () => cv.toBlob(async blob => {
      const file = new File([blob], 'watermaxxing-sign.png', { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) {} return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, 'image/png'));
    set(STOCK[1]);
    Promise.all([document.fonts.load('900 60px Archivo'), document.fonts.load('60px "Permanent Marker"')]).then(draw);
  }
})();

/* Bar, menu and the opening film */
(function () {
  const bar = document.getElementById('bar'), hero = document.getElementById('hero'), film = document.getElementById('film'), menu = document.getElementById('menu');
  // The name shows in the bar only once the one on the photograph has gone.
  if (hero) new IntersectionObserver(([e]) => bar.classList.toggle('on', !e.isIntersecting), { rootMargin: '-90px 0px 0px' }).observe(hero.querySelector('.logo'));
  document.getElementById('menuOpen').addEventListener('click', () => menu.showModal());
  document.getElementById('menuClose').addEventListener('click', () => menu.close());
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.close()));
  if (film) Promise.all([...film.querySelectorAll('img')].map(i => i.decode())).then(() => film.classList.add('roll'), () => {});
})();
