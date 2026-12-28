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

/* Touch the status feed and the screen becomes the plant's control panel. Its files are fetched the first time they are wanted. */
(function () {
  const b = document.querySelector('.feedtap'), track = document.getElementById('tickerTrack'); if (!b) return; let files;
  const get = () => files = files || Promise.all([['link', { rel: 'stylesheet', href: b.dataset.css }], ['script', { src: b.dataset.js }]].map(([tag, p]) => new Promise((yes, no) => { const e = Object.assign(document.createElement(tag), p); e.onload = yes; e.onerror = () => { e.remove(); files = null; no(); }; document.head.append(e); })));
  const open = said => get().then(() => controlRoom.enter(said), () => {});
  b.addEventListener('pointerdown', get);
  b.addEventListener('click', e => {
    if (window.controlRoom && controlRoom.open) return controlRoom.close();
    const hit = e.detail && track ? [...track.children].find(s => { const r = s.getBoundingClientRect(); return r.left <= e.clientX && r.right > e.clientX; }) : null; open(hit && hit.textContent);
  });
  const door = () => { if (location.hash === '#control-room') open(); }; addEventListener('hashchange', door); door();
})();
