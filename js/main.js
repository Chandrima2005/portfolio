// Behaviours: the phone menu, copying the email address, the pinned project
// stage with its signal trace, and old paths.
{
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  const setMenu = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const copy = document.getElementById('copyMail');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('daschandrima2005@gmail.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Copy failed'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
  });

  // ---- Signal trace -------------------------------------------------------
  // A quiet baseline with decaying pulses at given positions (0..1 across).
  const tracePath = (w, h, pulses, seed = 1) => {
    let r = seed;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647) - 0.5;
    const pts = [];
    for (let x = 0; x <= w; x += 2) {
      let y = rand() * 1.6;
      for (const p of pulses) {
        const dx = x - p.at * w;
        if (dx >= 0) y += p.amp * h * 0.42 * Math.exp(-dx / p.decay) * Math.sin(dx / p.period);
      }
      pts.push(`${x},${(h / 2 - y).toFixed(1)}`);
    }
    return 'M' + pts.join('L');
  };

  // ---- Project stage --------------------------------------------------------
  const work = document.getElementById('projects');
  const track = document.getElementById('track');
  const svg = document.getElementById('trace');
  const panels = [...track.children];
  const marks = [...document.querySelectorAll('.marks button')];
  const now = document.getElementById('pjNow');
  const n = panels.length;
  const NS = 'http://www.w3.org/2000/svg';
  const clip = document.createElementNS(NS, 'clipPath'); clip.id = 'litClip';
  const clipRect = document.createElementNS(NS, 'rect'); clip.append(clipRect);
  const defs = document.createElementNS(NS, 'defs'); defs.append(clip); svg.prepend(defs);
  const lit = svg.querySelector('.trace-lit'); lit.setAttribute('clip-path', 'url(#litClip)');
  const head = svg.querySelector('.head');
  const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 3.5); svg.append(dot);
  const centre = i => (i + 0.5) / n;   // pulse i sits over its label

  const drawTrace = () => {
    const w = svg.clientWidth, h = svg.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const d = tracePath(w, h, panels.map((_, i) => ({ at: centre(i) - 0.012, amp: 0.95, decay: 26, period: 3.2 })), 3);
    svg.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    clipRect.setAttribute('height', h);
  };

  // Hold on each project for a while, then glide to the next.
  const ease = s => { const i = Math.floor(s), f = s - i, t = Math.min(1, Math.max(0, (f - 0.4) / 0.6)); return i + t * t * (3 - 2 * t); };
  const stepPx = () => (work.offsetHeight - innerHeight) / (n - 1);
  let current = -1, queued = false;
  const flat = matchMedia('(max-height: 500px)');
  // Tablets and phones show the projects as stacking cards (see styles.css).
  const stack = matchMedia('(max-width: 900px) and (min-height: 501px), (pointer: coarse) and (max-width: 1366px) and (min-height: 501px)');
  panels.forEach((p, i) => p.style.setProperty('--i', i));
  const updateStack = () => {
    panels.forEach((card, i) => {
      const next = panels[i + 1];
      if (!next) return card.style.setProperty('--cover', 0);
      const top = parseFloat(getComputedStyle(next).top);
      const left = next.getBoundingClientRect().top - top;
      card.style.setProperty('--cover', Math.min(1, Math.max(0, 1 - left / (innerHeight - top))).toFixed(3));
    });
  };
  const render = x => {
    track.style.setProperty('--x', x.toFixed(4));
    const w = svg.clientWidth, h = svg.clientHeight, hx = centre(x) * w;
    clipRect.setAttribute('width', hx);
    head.setAttribute('x1', hx); head.setAttribute('x2', hx); head.setAttribute('y1', 0); head.setAttribute('y2', h);
    dot.setAttribute('cx', hx); dot.setAttribute('cy', h / 2);
    const i = Math.round(x);
    if (i !== current) {
      current = i;
      now.textContent = String(i + 1).padStart(2, '0');
      marks.forEach((m, k) => m.setAttribute('aria-current', k === i));
      panels.forEach((p, k) => p.inert = k !== i);
    }
  };
  const update = () => {
    queued = false;
    if (flat.matches || stack.matches) {
      track.style.removeProperty('--x'); current = -1;
      panels.forEach(p => p.inert = false);
      if (stack.matches) updateStack(); else panels.forEach(p => p.style.removeProperty('--cover'));
      return;
    }
    panels.forEach(p => p.style.removeProperty('--cover'));
    const raw = Math.min(n - 1, Math.max(0, -work.getBoundingClientRect().top / stepPx()));
    render(ease(raw));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  const goTo = (i, smooth = true) => {
    const behavior = smooth ? 'smooth' : 'auto';
    if (flat.matches || stack.matches) return panels[i].scrollIntoView({ behavior });
    scrollTo({ top: work.offsetTop + i * stepPx() + 2, behavior });
  };
  marks.forEach((m, i) => m.addEventListener('click', () => goTo(i)));
  // In-page links to a project (for example from Experience) move the stage too.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    const i = a ? panels.findIndex(p => '#' + p.id === a.getAttribute('href')) : -1;
    if (i >= 0) { e.preventDefault(); goTo(i); }
  });

  addEventListener('scroll', ask, { passive: true });
  const ro = new ResizeObserver(() => { drawTrace(); current = -1; update(); });
  ro.observe(document.body);

  // The site used to have one path per page; keep those links working.
  const parts = location.pathname.split('/').filter(Boolean);
  const id = location.hash.slice(1) || parts[parts.length - 1] || parts[0];
  const pi = panels.findIndex(p => p.id === id);
  if (pi >= 0) addEventListener('load', () => goTo(pi, false));
  else if (parts.length && !location.hash) {
    const target = document.getElementById(parts[0]);
    if (target) addEventListener('load', () => target.scrollIntoView());
  }

  // ---- Phone scrollbar ------------------------------------------------------
  const sbar = document.querySelector('.sbar'), thumb = sbar.firstElementChild;
  let thumbH = 0;
  const paintBar = () => {
    const docH = document.documentElement.scrollHeight, track = sbar.clientHeight;
    if (!track) return;
    thumbH = Math.max(28, track * innerHeight / docH);
    thumb.style.height = thumbH + 'px';
    const p = scrollY / Math.max(1, docH - innerHeight);
    thumb.style.transform = `translateY(${(p * (track - thumbH)).toFixed(1)}px)`;
  };
  addEventListener('scroll', paintBar, { passive: true });
  addEventListener('resize', paintBar);
  new ResizeObserver(paintBar).observe(document.body);
  sbar.addEventListener('pointerdown', e => {
    sbar.setPointerCapture(e.pointerId); sbar.classList.add('drag');
    const r = sbar.getBoundingClientRect();
    const move = ev => {
      const p = Math.min(1, Math.max(0, (ev.clientY - r.top - thumbH / 2) / (r.height - thumbH)));
      scrollTo({ top: p * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
    };
    move(e);
    const up = () => { sbar.classList.remove('drag'); sbar.removeEventListener('pointermove', move); sbar.removeEventListener('pointerup', up); sbar.removeEventListener('pointercancel', up); };
    sbar.addEventListener('pointermove', move); sbar.addEventListener('pointerup', up); sbar.addEventListener('pointercancel', up);
  });
  paintBar();

  // ---- Header: mark the link of the section on screen ------------------------
  const navLinks = [...document.querySelectorAll('#nav a[href^="#"]')];
  const secs = navLinks.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  const markNav = () => {
    const y = innerHeight * 0.35;
    let on = null;
    for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) on = s.id; }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = secs[secs.length - 1].id;
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + on));
  };
  addEventListener('scroll', markNav, { passive: true }); markNav();


  // ---- Light / dark mode ------------------------------------------------------
  const themeBtn = document.getElementById('themeBtn');
  const label = () => themeBtn.setAttribute('aria-label', document.documentElement.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode');
  let fadeT;
  themeBtn.addEventListener('click', () => {
    const root = document.documentElement;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theming'); clearTimeout(fadeT);
      fadeT = setTimeout(() => root.classList.remove('theming'), 450);
    }
    const dark = root.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    label();
  });
  label();
}
