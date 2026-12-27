(() => {
const $ = s => document.querySelector(s), C = CONFIG, T = C.THEME_TEXT;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('yara_' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('yara_' + k, JSON.stringify(v)); } catch {} };
const canPreview = new URLSearchParams(location.search).get('preview') === 'true';
let preview = canPreview, opened = load('opened', []), muted = load('muted', false);
let current = null, timers = [], lastFocus, toastTimer, ac, lastDay = new Date().toDateString();
const dateOf = d => new Date(C.START_YEAR, C.MONTH, d);
const unlocked = d => C.UNLOCK_ALL || preview || new Date() >= dateOf(d);
const fmt = d => d.toLocaleDateString('en-US', { weekday: 'long' }) + ', ' + d.getDate() + ' ' + d.toLocaleDateString('en-US', { month: 'long' });

/* ---- sound ---- */
function audio() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (muted || !A) return null;
  ac = ac || new A(); if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f, at = 0, dur = .6, type = 'sine', vol = .09) {
  if (!audio()) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
const chime = (notes, gap = .1) => notes.forEach((f, i) => tone(f, i * gap, 1.1, i % 2 ? 'triangle' : 'sine'));
function rustle() {
  if (!audio()) return;
  const b = ac.createBuffer(1, ac.sampleRate * .35, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * .12;
  const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start();
}
const soundIcon = () => { $('#sound').textContent = muted ? '🔇' : '🔊'; $('#sound').setAttribute('aria-pressed', muted); };
const music = C.MUSIC ? new Audio(C.MUSIC) : null;
if (music) { music.loop = true; music.volume = C.MUSIC_VOLUME; }
function playMusic() { if (music && !muted && music.paused) music.play().catch(() => {}); }
addEventListener('click', playMusic);
addEventListener('keydown', playMusic);
$('#sound').onclick = e => { e.stopPropagation(); muted = !muted; save('muted', muted); soundIcon(); if (muted) music?.pause(); else playMusic(); chime([880]); };

/* ---- canvases: snow + particles ---- */
const snow = $('#snow'), fx = $('#fx'), sx = snow.getContext('2d'), px = fx.getContext('2d');
let flakes = [], bits = [];
function size() {
  for (const c of [snow, fx]) { c.width = innerWidth; c.height = innerHeight; }
  flakes = Array.from({ length: Math.min(110, innerWidth / 9) }, (_, i) => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2.2 + .6,
    v: Math.random() * .5 + .15, spark: i % 7 === 0 }));
  if (calm) draw(0);
}
function draw(t) {
  sx.clearRect(0, 0, snow.width, snow.height);
  for (const f of flakes) {
    if (!calm) { f.y += f.v; f.x += Math.sin(t / 1500 + f.r * 9) * .25; if (f.y > snow.height) f.y = -5; }
    sx.fillStyle = f.spark ? `rgba(255,217,160,${.4 + .4 * Math.sin(t / 500 + f.x)})` : 'rgba(255,255,255,.5)';
    sx.beginPath(); sx.arc(f.x, f.y, f.r, 0, 7); sx.fill();
  }
  px.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter(b => b.life-- > 0 && b.y < fx.height + 20);
  for (const b of bits) {
    b.x += b.vx; b.y += b.vy; b.vy += b.g; b.vx *= .99;
    px.globalAlpha = Math.min(1, b.life / 40); px.fillStyle = b.c;
    px.fillRect(b.x, b.y, b.s, b.s * (.5 + Math.abs(Math.sin(b.life / 8))));
  }
  px.globalAlpha = 1;
  if (!calm) requestAnimationFrame(draw);
}
function burst(x, y, n, confetti) {
  if (calm) return;
  const colors = ['#ffd98a', '#f29ab5', '#fff4ec'];
  for (let i = 0; i < n; i++) bits.push({
    x: confetti ? Math.random() * innerWidth : x, y: confetti ? -Math.random() * innerHeight * .6 : y,
    vx: (Math.random() - .5) * (confetti ? 2 : 7), vy: confetti ? Math.random() * 2 + 1 : (Math.random() - .7) * 6,
    g: confetti ? .025 : .12, s: Math.random() * (confetti ? 8 : 4) + 3, c: colors[i % 3], life: confetti ? 420 : 70 });
}

/* ---- cabinet ---- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}
function render() {
  $('#grid').innerHTML = '';
  for (const d of DRAWERS) {
    const b = document.createElement('button'), open = unlocked(d.day), read = open && opened.includes(d.day);
    b.id = 'd' + d.day; b.style.setProperty('--c', d.c);
    b.className = 'drawer' + (d.light ? ' light' : '') + (!open ? ' isLocked' : read ? ' read' : ' ready');
    b.setAttribute('aria-label', `Drawer ${d.day}, ${!open ? 'locked' : read ? 'opened' : 'ready'}`);
    b.innerHTML = `<span class="mark">${!open ? '🔒' : read ? '✓' : ''}</span>` + (d.day === 31 ? '<span class="wreath">31</span><small>The Final Day</small>' : d.day);
    b.onpointerenter = () => { if (open && ac) tone(1320, 0, .25, 'sine', .025); };
    b.onclick = () => {
      if (unlocked(d.day)) return openModal(d);
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      tone(130, 0, .18, 'triangle', .25);
      toast(`Patience, ${C.RECIPIENT_NAME}! This drawer opens on ${fmt(dateOf(d.day))}.`);
    };
    $('#grid').append(b);
  }
  tick();
}
function tick() {
  const now = new Date();
  if (now.toDateString() !== lastDay) { lastDay = now.toDateString(); render(); return; }
  const next = DRAWERS.find(d => !unlocked(d.day));
  const todays = now < dateOf(C.START_DAY) ? C.START_DAY : now >= dateOf(C.END_DAY) ? C.END_DAY : now.getDate();
  $('#status').textContent = `● TODAY • ${fmt(now)} • DRAWER ${todays}`;
  $('#sub').textContent = !next ? T.allOpen : now < dateOf(C.START_DAY) ? `Drawer ${C.START_DAY} is almost ready ✨` : `Drawer ${todays} is waiting for you ✨`;
  $('#clock').hidden = !next;
  if (next) {
    const s = Math.max(0, Math.ceil((dateOf(next.day) - now) / 1000));
    const hms = [s / 3600, s / 60 % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');
    $('#clock').textContent = `⏱ DRAWER ${next.day} OPENS IN ${hms}`;
  }
  const left = Math.round((dateOf(31) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  $('#nye').textContent = left > 0 ? `${left} day${left > 1 ? 's' : ''} until New Year’s Eve` : left === 0 ? 'It’s New Year’s Eve!' : 'Happy New Year!';
}
function openCabinet() {
  if ($('#app').classList.contains('opened')) return;
  $('#app').classList.add('opened'); $('#grid').inert = false;
  chime([784, 988, 1175, 1568, 1976], .12);
}
$('#open').onclick = openCabinet;
document.querySelectorAll('.door').forEach(d => d.onclick = openCabinet);

/* ---- modal + envelope ---- */
function openModal(d) {
  current = d; lastFocus = document.activeElement;
  $('#mDate').textContent = 'DECEMBER ' + d.day;
  $('#mTitle').textContent = d.title + ' ' + d.emoji;
  $('#mSub').textContent = d.sub;
  $('#micro').textContent = d.type === 'letter' || d.type === 'gratitude' ? 'A LETTER FOR YOU' : 'A SURPRISE FOR YOU';
  $('#env').className = ''; $('#env').hidden = $('#break').hidden = false;
  $('#letter').hidden = true; $('#letter').innerHTML = '';
  $('#modal').hidden = false; $('#modal').scrollTop = 0;
  $('#app').inert = true; document.body.classList.add('locked');
  $('#break').focus();
}
function closeModal() {
  if ($('#modal').hidden) return;
  timers.forEach(clearTimeout); timers = []; bits = []; px.clearRect(0, 0, fx.width, fx.height);
  $('#letter').innerHTML = '';
  $('#modal').hidden = true; $('#app').inert = false; document.body.classList.remove('locked');
  render(); ($('#d' + current.day) || lastFocus).focus();
}
function breakSeal() {
  const env = $('#env'), d = current;
  if (env.classList.contains('breaking')) return;
  const r = $('#seal').getBoundingClientRect();
  rustle(); chime([523, 659, 784, 1047], .08);
  burst(r.left + 32, r.top + 32, 40);
  env.classList.add('breaking'); $('#break').hidden = true;
  $('#micro').textContent = 'OPENED WITH GRATITUDE';
  if (!opened.includes(d.day)) { opened.push(d.day); save('opened', opened); }
  timers = [setTimeout(() => env.classList.add('sliding'), 700), setTimeout(() => {
    env.hidden = true; showLetter(d);
    if (d.type === 'finale') { burst(0, 0, 260, true); chime([523, 659, 784, 1047, 1319, 1568, 2093], .13); }
  }, calm ? 50 : 1600)];
}
$('#seal').onclick = $('#break').onclick = breakSeal;
$('#close').onclick = closeModal;
addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---- letters + surprises ---- */
const view = {
  flipcards: d => `<div class="two">${d.cards.map(c => `<button class="flip" aria-pressed="false"><span><b>${c[0]}</b><em aria-hidden="true">${c[1]}</em></span></button>`).join('')}</div>`,
  memories: d => d.photos.map(p => `<figure><div class="photo">📷${p.image ? `<img src="${p.image}" alt="" onerror="this.remove()">` : ''}</div><figcaption>${p.caption}</figcaption></figure>`).join(''),
  jar: () => `<div class="jar">🫙</div><p class="note" aria-live="polite">Your note will appear here.</p><button class="btn" data-act="jar">Tap to Pull a Note</button>`,
  playlist: d => `<div class="disc"></div>${d.songs.map((s, i) => {
    const m = s.url.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(track|album|playlist)\/(\w+)/);
    return `<div class="row"><span><b>${s.title}</b><br><small>${s.mood}</small></span>${m ? '' : `<button class="btn" data-act="song" data-i="${i}">Play</button>`}</div>` +
      (m ? `<iframe title="${s.title}" src="https://open.spotify.com/embed/${m[1]}/${m[2]}" width="100%" height="${m[1] === 'track' ? 80 : 152}" allow="autoplay; encrypted-media" style="border:0;border-radius:12px"></iframe>` : '');
  }).join('')}`,
  coupons: d => { const used = load('coupons', []); return d.coupons.map((c, i) => `<div class="ticket"><b>${c}</b><br>${used.includes(i) ? '<span class="stamp">REDEEMED</span>' : ''}<button class="btn" data-act="coupon" data-i="${i}">${used.includes(i) ? 'Undo' : 'Redeem Voucher'}</button></div>`).join(''); },
  quiz: d => d.quiz.map((q, i) => `<div class="q" data-q="${i}"><p><b>${q.q}</b></p>${q.a.map((a, j) => `<button data-act="quiz" data-i="${j}">${a}</button>`).join('')}<p aria-live="polite"></p></div>`).join('') + '<p class="note" id="score" hidden></p>',
  wishes: d => `<div class="two">${d.wishes.map(w => `<button class="wish" aria-pressed="false" data-act="wish" data-text="${w[1]}">🏮<br><b>${w[0]}</b><br><small></small></button>`).join('')}</div>`,
  timecapsule: () => `<textarea id="capsule" aria-label="Your note to future us" placeholder="Dear future us..."></textarea><button class="btn" data-act="keep">Save Note</button><button class="btn" data-act="copy">Copy</button><button class="btn" data-act="download">Download .txt</button>`,
  finale: () => `<button class="btn" data-act="replay">Replay All 11 Surprises</button>`
};
function showLetter(d) {
  const l = $('#letter');
  l.innerHTML = `<div class="script">${d.greet}</div>${d.p.map(t => `<p>${t}</p>`).join('')}<div class="mini">${view[d.type] ? view[d.type](d) : ''}</div><p class="sign">${d.signoff || 'Always in your corner, ' + C.SENDER_NAME}</p>`;
  if ($('#capsule')) { $('#capsule').value = load('capsule', ''); $('#capsule').oninput = e => save('capsule', e.target.value); }
  l.hidden = false; l.tabIndex = -1; l.focus({ preventScroll: true });
}
let jarPile = [];
$('#letter').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = current, i = +b.dataset.i, act = b.dataset.act;
  if (b.classList.contains('flip')) {
    const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on);
    b.querySelector('em').setAttribute('aria-hidden', !on); tone(988, 0, .3);
  }
  if (act === 'jar') {
    if (!jarPile.length) jarPile = [...d.notes].sort(() => Math.random() - .5);
    const n = $('.note'); n.textContent = jarPile.pop();
    n.classList.remove('shuffle'); void n.offsetWidth; n.classList.add('shuffle'); tone(740, 0, .3);
  }
  if (act === 'song') {
    const url = d.songs[i].url;
    url ? window.open(url, '_blank', 'noopener') : toast('No link yet. Mahmoud can add one in data.js.');
  }
  if (act === 'coupon') {
    let used = load('coupons', []);
    used = used.includes(i) ? used.filter(x => x !== i) : [...used, i];
    save('coupons', used); $('.mini').innerHTML = view.coupons(d); chime([660, 990]);
  }
  if (act === 'quiz') {
    const box = b.closest('.q'), q = d.quiz[box.dataset.q];
    box.querySelectorAll('button').forEach(x => x.classList.toggle('pick', x === b));
    box.dataset.ok = i === q.right ? 1 : 0; box.lastChild.textContent = i === q.right ? d.yes : d.no;
    tone(i === q.right ? 1047 : 330, 0, .4);
    const done = [...document.querySelectorAll('.q[data-ok]')];
    if (done.length === d.quiz.length) {
      const n = done.filter(x => x.dataset.ok === '1').length;
      $('#score').hidden = false;
      $('#score').textContent = `${n}/${done.length}: ${n === done.length ? 'Certified Ride-or-Die 🏆' : 'Still besties. Retake allowed.'}`;
    }
  }
  if (act === 'wish') {
    const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on);
    b.querySelector('small').textContent = on ? b.dataset.text : ''; tone(880, 0, .5);
  }
  const note = $('#capsule');
  if (act === 'keep') toast(save('capsule', note.value) ?? (load('capsule', '') === note.value ? 'Saved for future us ✨' : 'Could not save here. Please download it.'));
  if (act === 'copy') {
    const fallback = () => { note.select(); toast(document.execCommand('copy') ? 'Copied!' : 'Select the text and copy it.'); };
    navigator.clipboard ? navigator.clipboard.writeText(note.value).then(() => toast('Copied!'), fallback) : fallback();
  }
  if (act === 'download') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([note.value], { type: 'text/plain' }));
    a.download = 'note-to-future-us.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  if (act === 'replay') { opened = []; save('opened', opened); closeModal(); toast('All drawers are fresh again ✨'); }
};

/* ---- preview controls ---- */
$('#preview').hidden = !canPreview;
$('#mode').onclick = () => {
  preview = !preview; render();
  $('#mode').textContent = preview ? 'Use live dates' : 'Unlock all';
  $('#preview span').textContent = preview ? 'Preview Mode' : 'Live Date Mode';
};
$('#reset').onclick = () => { opened = []; save('opened', []); save('coupons', []); render(); toast('Opened drawers reset.'); };

/* ---- start ---- */
$('#hero').textContent = T.hero; $('#title').textContent = T.title;
$('#crest').textContent = `${C.RECIPIENT_NAME} & ${C.SENDER_NAME}`;
$('#lights').innerHTML = '<path d="M0 8Q150 70 300 8Q450 70 600 8Q750 70 900 8Q1050 70 1200 8" fill="none" stroke="#2a1520" stroke-width="2"/>' +
  Array.from({ length: 23 }, (_, i) => {
    const x = 25 + i * 52, t = (x % 300) / 300, y = 8 + 124 * t * (1 - t);
    return `<ellipse class="bulb" cx="${x}" cy="${y + 9}" rx="5" ry="7" style="animation-delay:-${(i * .7) % 3}s"/>`;
  }).join('');
addEventListener('resize', size);
soundIcon(); size(); if (!calm) requestAnimationFrame(draw);
render(); setInterval(tick, 1000);
})();
