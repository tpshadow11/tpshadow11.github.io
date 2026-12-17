// Project filter
const filterBtns = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('#projectGrid .card, #courseGrid .card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    cards.forEach(card => {
      if (filter === 'all' || card.dataset.cat === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// Respect reduced-motion: no autoplaying video, no card fade-in
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduceMotion) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
}

// Fade in cards on load
if (!reduceMotion) document.querySelectorAll('.card').forEach((card, i) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(16px)';
  card.style.transition = `opacity 0.4s ease ${i * 0.07}s, transform 0.4s ease ${i * 0.07}s`;
  setTimeout(() => {
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
  }, 80 + i * 70);
});

// ── Formal / informal mode switch (last item in the header) ──────
(function () {
  const root = document.documentElement;
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mode-switch';
  btn.setAttribute('role', 'switch');
  btn.setAttribute('aria-label', 'Informal mode');
  btn.innerHTML = '<span class="mode-switch-label mode-switch-label--formal" aria-hidden="true">Formal</span>' +
    '<span class="mode-switch-track" aria-hidden="true"><span class="mode-switch-thumb"></span></span>' +
    '<span class="mode-switch-label mode-switch-label--informal" aria-hidden="true">Informal</span>';
  const sync = () => btn.setAttribute('aria-checked', root.dataset.mode === 'informal' ? 'true' : 'false');
  btn.addEventListener('click', () => {
    const informal = root.dataset.mode !== 'informal';
    if (informal) root.dataset.mode = 'informal'; else delete root.dataset.mode;
    try { localStorage.setItem('site-mode', informal ? 'informal' : 'formal'); } catch (e) {}
    sync();
  });
  sync();
  nav.appendChild(btn);
})();

// ── Home page clock: my local time in Berkeley ───────────────────
(function () {
  const el = document.querySelector('.clock');
  if (!el) return;
  const tz = el.dataset.tz;
  const q = s => el.querySelector(s);
  const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  const dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const zoneFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' });
  const offsetFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' });
  const partOf = (fmt, d, type) => (fmt.formatToParts(d).find(p => p.type === type) || {}).value || '';
  // Minutes east of UTC for a zone at a given instant
  const offsetMin = d => {
    const m = partOf(offsetFmt, d, 'timeZoneName').match(/GMT([+-])(\d{2}):?(\d{2})?/);
    return m ? (m[1] === '-' ? -1 : 1) * (parseInt(m[2], 10) * 60 + parseInt(m[3] || '0', 10)) : 0;
  };
  const tick = () => {
    const d = new Date();
    const parts = timeFmt.formatToParts(d);
    const hms = parts.filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim();
    q('.clock-hms').textContent = hms;
    q('.clock-ampm').textContent = partOf(timeFmt, d, 'dayPeriod');
    q('.clock-zone').textContent = partOf(zoneFmt, d, 'timeZoneName');
    q('.clock-date').textContent = dateFmt.format(d);
    const off = offsetMin(d);
    q('.clock-offset').textContent = '\u00b7 UTC' + (off < 0 ? '\u2212' : '+') + Math.floor(Math.abs(off) / 60) + (off % 60 ? ':' + String(Math.abs(off % 60)).padStart(2, '0') : '');
    const diff = (-d.getTimezoneOffset() - off) / 60;
    q('.clock-diff').textContent = diff === 0 ? 'Same time zone as you.'
      : 'You are ' + Math.abs(diff) + (Math.abs(diff) === 1 ? ' hour ' : ' hours ') + (diff > 0 ? 'ahead of' : 'behind') + ' me.';
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  };
  tick();
})();
