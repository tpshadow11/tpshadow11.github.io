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

// ── Light / Dark switch (last item in the header) ────────────────
(function () {
  const root = document.documentElement;
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mode-switch';
  btn.setAttribute('role', 'switch');
  btn.setAttribute('aria-label', 'Dark mode');
  btn.innerHTML = '<svg class="mode-switch-icon mode-switch-icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>' +
    '<span class="mode-switch-track" aria-hidden="true"><span class="mode-switch-thumb"></span></span>' +
    '<svg class="mode-switch-icon mode-switch-icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const isDark = () => root.dataset.theme === 'dark';
  const sync = () => btn.setAttribute('aria-checked', isDark() ? 'true' : 'false');
  const apply = dark => {
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    try { localStorage.setItem('site-theme', dark ? 'dark' : 'light'); localStorage.removeItem('site-mode'); } catch (e) {}
  };
  let busy = false;
  btn.addEventListener('click', () => {
    if (busy) return;
    const dark = !isDark();
    btn.setAttribute('aria-checked', dark ? 'true' : 'false'); // the little sky starts moving right away
    if (reduce) { apply(dark); return; }
    busy = true;
    if (document.startViewTransition) {
      root.classList.toggle('to-light', !dark);
      const t = document.startViewTransition(() => apply(dark));
      t.finished.finally(() => { root.classList.remove('to-light'); busy = false; });
    } else {
      root.classList.add('theme-fading');
      apply(dark);
      setTimeout(() => { root.classList.remove('theme-fading'); busy = false; }, 950);
    }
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
