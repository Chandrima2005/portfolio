// Behaviours: the phone menu, copying the email address, the pinned project
// stage with its signal trace, and old paths.
{
  // ---- Loading screen -------------------------------------------------------
  // Dots float in and settle into the name as a line sweeps across it with the
  // percentage, then the name bursts and the page shows. About 1.6 s in all.
  {
    const box = document.getElementById('loader');
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!box) {} else if (quiet) { box.remove(); } else {
      const root = document.documentElement; root.classList.add('loading');
      const cv = document.getElementById('ldCv'), x = cv.getContext('2d');
      const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0);
      const dark = root.classList.contains('dark');
      const A = dark ? [155, 130, 255] : [106, 70, 245], B = dark ? [127, 208, 255] : [42, 159, 214];
      const GREY = dark ? 'rgba(154,147,189,' : 'rgba(122,117,150,', LINE = dark ? '#9b82ff' : '#6a46f5', TXT = dark ? '#f1eefc' : '#1c1733';
      let pts = [], minX = 0, maxX = 1, minY = 0, maxY = 1;
      const build = () => {
        const off = document.createElement('canvas'), o = off.getContext('2d'); off.width = W; off.height = H;
        o.fillStyle = '#000'; o.textAlign = 'center'; o.textBaseline = 'middle';
        let fs;
        // size the name so its widest line takes at most 84% of the screen
        const fit = (txt, size) => { o.font = `800 ${size}px "Plus Jakarta Sans", sans-serif`; const w = o.measureText(txt).width; return w > W * .84 ? size * W * .84 / w : size; };
        if (W < 700) { fs = fit('Chandrima', Math.min(W * .2, H * .16)); o.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`; o.fillText('Chandrima', W / 2, H / 2 - fs * .55); o.fillText('Das', W / 2, H / 2 + fs * .6); }
        else { fs = fit('Chandrima Das', Math.min(W * .115, H * .22)); o.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`; o.fillText('Chandrima Das', W / 2, H / 2); }
        const data = o.getImageData(0, 0, W, H).data, step = Math.max(3, Math.round(fs / 30));
        let all = [];
        for (let yy = 0; yy < H; yy += step) for (let xx = 0; xx < W; xx += step) if (data[(yy * W + xx) * 4 + 3] > 128) all.push([xx, yy]);
        for (let i = all.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [all[i], all[k]] = [all[k], all[i]]; }
        all = all.slice(0, W < 700 ? 1100 : 2200);
        minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
        all.forEach(([a, b]) => { minX = Math.min(minX, a); maxX = Math.max(maxX, a); minY = Math.min(minY, b); maxY = Math.max(maxY, b); });
        pts = all.map(([tx, ty]) => {
          const u = (tx - minX) / Math.max(1, maxX - minX), ang = Math.random() * 6.283, rr = 60 + Math.random() * Math.max(W, H) * .32;
          const col = A.map((c, k) => Math.round(c + (B[k] - c) * u));
          return { tx, ty, u, sx: tx + Math.cos(ang) * rr, sy: ty + Math.sin(ang) * rr * .7, ph: Math.random() * 6.283, r: step * .42 + Math.random() * step * .2,
            c: `rgb(${col})`, vx: (tx - W / 2) * (.6 + Math.random()), vy: (ty - H / 2) * (.6 + Math.random()) - 80 * Math.random() };
        });
      };
      const START = .1, SWEEP = .9, HOLD = 1.15, END = 1.6, FLY = .3;
      const ease3 = v => 1 - (1 - v) ** 3, cl = (v, a, b) => Math.min(b, Math.max(a, v));
      let t0 = 0, out = false;
      const finish = () => { if (out) return; out = true; root.classList.remove('loading'); box.classList.add('out'); setTimeout(() => box.remove(), 500); dispatchEvent(new Event('loaderdone')); };
      const frame = now => {
        if (!t0) { t0 = now; build(); }
        const t = (now - t0) / 1000; x.clearRect(0, 0, W, H);
        const f = cl((t - START) / SWEEP, 0, 1), su = 1 - (1 - f) ** 1.4, scanX = minX + su * (maxX - minX);
        if (t > HOLD) finish();
        for (const p of pts) {
          let px, py, al, col;
          if (t < HOLD) {
            const land = START + SWEEP * (1 - (1 - p.u) ** (1 / 1.4)), e = ease3(cl((t - (land - FLY)) / FLY, 0, 1));
            const fx = p.sx + Math.sin(t * 1.3 + p.ph) * 10, fy = p.sy + Math.cos(t * 1.1 + p.ph) * 10;
            px = fx + (p.tx - fx) * e; py = fy + (p.ty - fy) * e;
            if (e >= 1) { al = 1; col = p.c; } else { al = .18 + .5 * e; col = null; }
          } else { const b = (t - HOLD) / (END - HOLD), eb = b * b; px = p.tx + p.vx * eb; py = p.ty + p.vy * eb; al = 1 - b; col = p.c; }
          if (al <= 0) continue;
          x.fillStyle = col || GREY + al.toFixed(2) + ')'; x.globalAlpha = col ? al : 1;
          x.beginPath(); x.arc(px, py, p.r, 0, 6.283); x.fill();
        }
        x.globalAlpha = 1;
        if (t < HOLD) {
          const top = minY - 46, bot = maxY + 34, g = x.createLinearGradient(0, top, 0, bot);
          g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.2, LINE); g.addColorStop(.8, LINE); g.addColorStop(1, 'rgba(0,0,0,0)');
          x.shadowColor = LINE; x.shadowBlur = 14; x.fillStyle = g; x.fillRect(scanX - 1, top, 2, bot - top); x.shadowBlur = 0;
          x.font = '700 13px "Plus Jakarta Sans", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'bottom';
          x.fillStyle = f >= 1 ? LINE : TXT;
          x.fillText(f >= 1 ? 'READY' : String(Math.floor(su * 100)).padStart(3, '0') + '%', cl(scanX, minX + 24, maxX - 24), top - 6);
        }
        if (t < END) requestAnimationFrame(frame);
      };
      // wait for the name's font (at most 0.6 s) so the dots draw the right letters
      Promise.race([document.fonts.load('800 40px "Plus Jakarta Sans"'), new Promise(r => setTimeout(r, 600))]).then(() => requestAnimationFrame(frame));
      setTimeout(finish, 3500); // never leave the page covered
    }
  }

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
  // The projects sit on a drum: as you scroll it turns, the current card faces
  // you and the next one rolls up from below (phones, tablets and laptops alike).
  const hintBox = document.querySelector('.pj-dots'), hintNext = document.querySelector('.pj-next');
  hintBox.innerHTML = panels.map(() => '<i></i>').join('');
  const hintDots = [...hintBox.children];
  // the drum's radius only changes on resize, so it is read once, not every frame
  let R = 0;
  const measureDrum = () => { R = track.clientHeight * .62; };
  new ResizeObserver(measureDrum).observe(track);
  const turnDrum = x => {
    if (!R) measureDrum();
    panels.forEach((p, i) => {
      const d = i - x, a = Math.abs(d), ang = Math.min(1.6, Math.max(-1.6, d)) * 68;
      p.style.transform = `translateZ(${-R}px) rotateX(${-ang}deg) translateZ(${R}px)`;
      // neighbours are seen only while the drum is turning; once a card settles
      // they fade out completely, so no edge lines are left at the top or bottom
      const op = Math.min(1, Math.max(0, 1 - (a - .08) / .72));
      p.style.opacity = op.toFixed(3);
      p.style.visibility = op < .01 ? 'hidden' : 'visible';
      p.style.zIndex = 10 - Math.round(a * 4);
    });
  };
  const render = x => {
    turnDrum(x);
    const w = svg.clientWidth, h = svg.clientHeight, hx = centre(x) * w;
    clipRect.setAttribute('width', hx);
    head.setAttribute('x1', hx); head.setAttribute('x2', hx); head.setAttribute('y1', 0); head.setAttribute('y2', h);
    dot.setAttribute('cx', hx); dot.setAttribute('cy', h / 2);
    const i = Math.round(x);
    if (i !== current) {
      current = i;
      now.textContent = String(i + 1).padStart(2, '0');
      marks.forEach((m, k) => m.setAttribute('aria-current', k === i));
      hintDots.forEach((d, k) => d.classList.toggle('on', k === i));
      hintNext.classList.toggle('last', i === n - 1);
      hintNext.textContent = i === n - 1 ? 'Keep scrolling: Experience, Education, Skills and Contact' : 'Scroll for the next project';
      panels.forEach((p, k) => p.inert = k !== i);
    }
  };
  const update = () => {
    queued = false;
    if (flat.matches) {
      current = -1;
      panels.forEach(p => { p.inert = false; p.style.removeProperty('transform'); p.style.removeProperty('opacity'); p.style.removeProperty('z-index'); });
      return;
    }
    panels.forEach(p => p.style.removeProperty('--cover'));
    const raw = Math.min(n - 1, Math.max(0, -work.getBoundingClientRect().top / stepPx()));
    render(ease(raw));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  const goTo = (i, smooth = true) => {
    const behavior = smooth ? 'smooth' : 'auto';
    if (flat.matches) return panels[i].scrollIntoView({ behavior });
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

  // ---- Experience: a deck of big cards; scrolling throws the top one aside --------
  // Built from the plain list in the section (kept for short screens).
  // Only transforms and opacity change while scrolling.
  {
    const sec = document.querySelector('.xb'), list = sec && sec.querySelector('.xp-path');
    if (list) {
      const R = [...list.children].map(li => ({
        hue: li.dataset.hue || '#9b7bff', cur: li.classList.contains('here'),
        when: li.querySelector('.yr').textContent, role: li.querySelector('h3').textContent,
        org: li.querySelector('.org').textContent, items: li.querySelector('ul').innerHTML
      }));
      const n = R.length;
      const wrap = document.createElement('div');
      wrap.className = 'dk-wrap'; wrap.setAttribute('aria-hidden', 'true');
      wrap.innerHTML = `<div class="dk">${R.map((r, i) => `<article class="dk-card" style="--hue:${r.hue}">
          <div class="dk-a"><p class="dk-when">${r.when}${r.cur ? ' <em>Current</em>' : ''}</p><h3><span class="dk-t1">${r.role}</span><span class="dk-t2">${r.org}</span></h3></div>
          <ul class="dk-b">${r.items}</ul><span class="dk-no">${i + 1} / ${n}</span></article>`).join('')}</div>
        <p class="dk-hint"><span class="dk-dots">${R.map(() => '<i></i>').join('')}</span><span class="dk-say">Scroll for the next role</span></p>`;
      list.after(wrap);
      const cards = [...wrap.querySelectorAll('.dk-card')], dots = [...wrap.querySelectorAll('.dk-dots i')], say = wrap.querySelector('.dk-say');
      const tall = matchMedia('(min-height: 520px)');
      const cl = (v, a, b) => Math.min(b, Math.max(a, v));
      const hold = s => { const i = Math.floor(s), f = s - i, t = cl((f - .35) / .65, 0, 1); return i + t * t * (3 - 2 * t); };
      let q = false, cur = -1;
      const turn = () => {
        q = false;
        sec.classList.toggle('on', tall.matches);
        if (!tall.matches) return;
        const span = sec.offsetHeight - innerHeight;
        const x = hold(cl(-sec.getBoundingClientRect().top / (span / (n - 1)), 0, n - 1));
        cards.forEach((c, i) => {
          const d = i - x;
          let tf, op, z;
          if (d < 0) {          // thrown off to the side
            const g = cl(-d, 0, 1);
            tf = `translate3d(${(g * 115).toFixed(2)}%,${(-g * 8).toFixed(2)}%,0) rotate(${(g * 18).toFixed(2)}deg)`; op = 1 - g * .7; z = 30 + i;
          } else {              // waiting in the pile, slightly fanned
            const k = Math.min(d, 2);
            tf = `translate3d(0,${(k * 16).toFixed(2)}px,0) scale(${(1 - k * .045).toFixed(4)}) rotate(${((i % 2 ? 1 : -1) * k * 1.6).toFixed(2)}deg)`;
            op = d > 2.2 ? 0 : 1; z = 20 - i;
          }
          c.style.transform = tf; c.style.opacity = op.toFixed(3); c.style.zIndex = z;
        });
        const c = Math.round(x);
        if (c !== cur) {
          cur = c; dots.forEach((d, i) => d.classList.toggle('on', i === c));
          say.textContent = c === n - 1 ? 'Keep scrolling for Education' : 'Scroll for the next role';
        }
      };
      const ask = () => { if (!q) { q = true; requestAnimationFrame(turn); } };
      sec.style.setProperty('--n', n);
      addEventListener('scroll', ask, { passive: true });
      addEventListener('resize', ask);
      tall.addEventListener('change', ask);
      turn();
    }
  }

  // ---- Education: a year dial -----------------------------------------------------
  // Built from the plain list (newest first), shown oldest first: a big year rolls as
  // you scroll and the details beside it change. Only on tall enough screens.
  {
    const sec = document.querySelector('.ed'), list = sec && sec.querySelector('.path');
    if (list) {
      const E = [...list.children].reverse().map(li => ({
        y: li.dataset.y, lv: li.dataset.lv, c: li.dataset.c || '#6a46f5',
        yr: li.querySelector('.yr').textContent.trim().replace(/–$/, '– now'),
        t: li.querySelector('h3').innerHTML, s: li.querySelector('.org').textContent, g: li.querySelector('.grade').textContent
      }));
      const n = E.length, wrap = document.createElement('div');
      wrap.className = 'yd'; wrap.setAttribute('aria-hidden', 'true');
      wrap.innerHTML = `<div class="yd-years"><div class="yd-col">${E.map(e => `<span style="--c:${e.c}">${e.y}</span>`).join('')}</div></div>
        <div class="yd-side"><div class="yd-info">${E.map(e => `<div class="yd-i" style="--c:${e.c}"><span class="yd-lv">${e.lv} · ${e.yr}</span><h3>${e.t}</h3><p>${e.s}</p><b>${e.g}</b></div>`).join('')}</div>
        <p class="yd-hint"><span class="yd-dots">${E.map(() => '<i></i>').join('')}</span><span class="yd-say">Scroll to move through the years</span></p></div>`;
      list.after(wrap);
      const col = wrap.querySelector('.yd-col'), items = [...wrap.querySelectorAll('.yd-i')], dots = [...wrap.querySelectorAll('.yd-dots i')], say = wrap.querySelector('.yd-say');
      const tall = matchMedia('(min-height: 520px)');
      const cl = (v, a, b) => Math.min(b, Math.max(a, v));
      const hold = s => { const i = Math.floor(s), f = s - i, t = cl((f - .35) / .65, 0, 1); return i + t * t * (3 - 2 * t); };
      let q = false, cur = -1;
      const turn = () => {
        q = false;
        sec.classList.toggle('on', tall.matches);
        if (!tall.matches) return;
        const span = sec.offsetHeight - innerHeight;
        const x = hold(cl(-sec.getBoundingClientRect().top / (span / (n - 1)), 0, n - 1));
        col.style.transform = `translate3d(0,${(-x * col.firstElementChild.offsetHeight).toFixed(1)}px,0)`;
        const c = Math.round(x);
        if (c !== cur) {
          cur = c;
          items.forEach((d, i) => d.classList.toggle('on', i === c)); dots.forEach((d, i) => d.classList.toggle('on', i === c));
          wrap.style.setProperty('--yc', E[c].c);
          say.textContent = c === n - 1 ? 'Keep scrolling for Skills' : 'Scroll to move through the years';
        }
      };
      const ask = () => { if (!q) { q = true; requestAnimationFrame(turn); } };
      sec.style.setProperty('--n', n);
      addEventListener('scroll', ask, { passive: true });
      addEventListener('resize', ask);
      tall.addEventListener('change', ask);
      turn();
    }
  }

  // ---- ID card on a lanyard ---------------------------------------------------
  // After the loading screen the card falls in on its strap, tilted, and swings to
  // rest like a real pass. It can be grabbed and swung; a tap (or Escape) sends it
  // back up and shows the page.
  {
    const idc = document.getElementById('idc');
    if (idc) {
      const hang = idc.querySelector('.hang'), card = idc.querySelector('.idcard'), strap = idc.querySelector('.strap');
      const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // The strap is drawn as a soft ribbon (SVG) from above the screen to the clip,
      // so it bends as the card swings. Clip and card hang from its lower end.
      const dangle = document.createElement('div'); dangle.className = 'dangle';
      dangle.append(idc.querySelector('.clip'), card); hang.append(dangle);
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'lan'); svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = `<defs><linearGradient id="lanG" gradientUnits="userSpaceOnUse" x1="0" y1="-400" x2="0" y2="300"><stop offset="0" stop-color="#ff9f43"/><stop offset=".55" stop-color="#e0457b"/><stop offset="1" stop-color="#6a46f5"/></linearGradient></defs>
        <path class="lan-e" fill="none" stroke="rgba(40,10,60,.35)" stroke-width="48" stroke-linecap="butt"/>
        <path id="lanP" class="lan-r" fill="none" stroke="url(#lanG)" stroke-width="44" stroke-linecap="butt"/>
        <path class="lan-s" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="10" stroke-linecap="butt"/>
        <text dy="4"><textPath href="#lanP" startOffset="0">${'CHANDRIMA DAS · DATA SCIENTIST · '.repeat(4)}</textPath></text>`;
      hang.prepend(svg);
      const paths = [...svg.querySelectorAll('path')];
      let shown = false, gone = false, raf = 0, last = 0;
      // y: drop offset; a1: strap angle; a2: card angle on its clip (radians)
      let y = 0, vy = 0, a1 = 0, w1 = 0, a2 = 0, w2 = 0, ry = 0, wy = 0, drag = null, moved = false;
      const TOP = 400;                                   // the strap starts this far above
      const L = () => strap.offsetHeight + TOP;          // pendulum length
      const draw = () => {
        const l = L(), ax = 0, ay = y - TOP;              // anchor, relative to the hang's top centre
        const sx = Math.sin(a1), cy = Math.cos(a1);
        const ex = ax + l * sx, ey = ay + l * cy;          // lower end of the strap (top of the clip)
        const lag = Math.max(-60, Math.min(60, -w1 * 26)); // the ribbon trails behind a swing
        const c1x = ax, c1y = ay + l * .55, c2x = ex - sx * l * .22 + lag, c2y = ey - cy * l * .22;
        const d = `M${ax} ${ay.toFixed(1)}C${c1x} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        paths.forEach(p => p.setAttribute('d', d));
        const hs = strap.offsetHeight;
        // the clip turns with the end of the ribbon
        const endA = Math.atan2(ex - c2x, ey - c2y);
        dangle.style.transform = `translate3d(${ex.toFixed(1)}px,${(ey - hs).toFixed(1)}px,0) rotate(${(-endA).toFixed(4)}rad)`;
        const tilt = Math.max(-18, Math.min(18, w1 * 9));
        card.style.transform = `rotate(${a2.toFixed(4)}rad) rotateY(${(ry + tilt).toFixed(2)}deg)`;
        card.style.setProperty('--sx', `${(50 + a1 * 140 + (ry % 360) / 4).toFixed(1)}%`);
      };
      const step = t => {
        const dt = Math.min(.033, (t - (last || t)) / 1000) || .016; last = t;
        if (!drag) {
          vy += (-230 * y - 8 * vy) * dt; y += vy * dt;
          wy += (-38 * ry - 5.2 * wy) * dt; ry += wy * dt;
          const al1 = -(4200 / L()) * Math.sin(a1) - .9 * w1;
          w1 += al1 * dt; a1 += w1 * dt;
          w2 += (-70 * a2 - 5.5 * w2 - .55 * al1) * dt; a2 += w2 * dt;
        } else {
          w2 += (-70 * a2 - 5.5 * w2) * dt; a2 += w2 * dt;
        }
        draw();
        const still = !drag && Math.abs(y) < .3 && Math.abs(vy) < .3 && Math.abs(a1) < .001 && Math.abs(w1) < .002 && Math.abs(a2) < .002 && Math.abs(w2) < .002 && Math.abs(ry) < .05 && Math.abs(wy) < .05;
        raf = still || gone ? 0 : requestAnimationFrame(step);
        if (still) { y = a1 = a2 = ry = w1 = 0; draw(); }
      };
      const run = () => { if (!raf && !gone) { last = 0; raf = requestAnimationFrame(step); } };
      const show = () => {
        if (shown) return; shown = true;
        if (!quiet) { y = -innerHeight * 1.15; vy = 900; a1 = .32; a2 = -.5; ry = -85; }
        draw();
        idc.classList.add('in'); idc.setAttribute('aria-hidden', 'false');
        document.documentElement.classList.add('loading');
        run();
        setTimeout(() => card.focus({ preventScroll: true }), 300);
      };
      const hide = () => {
        if (gone || !shown) return; gone = true; cancelAnimationFrame(raf);
        hang.style.transition = quiet ? 'none' : 'transform .55s cubic-bezier(.6,0,.8,.3)';
        hang.style.transform = `translate3d(0,${-innerHeight * 1.3}px,0)`;
        idc.classList.add('out');
        document.documentElement.classList.remove('loading');
        setTimeout(() => idc.remove(), quiet ? 0 : 700);
      };
      // Grab and swing: the strap points from its top end towards the pointer
      const pivot = () => { const r = idc.getBoundingClientRect(); return [r.left + r.width / 2, y - TOP]; };
      const aim = e => { const [px, py] = pivot(); return Math.max(-.45, Math.min(.45, Math.atan2(px - e.clientX, e.clientY - py) * -1)); };
      card.addEventListener('pointerdown', e => {
        if (gone) return; drag = { x: e.clientX, y: e.clientY, a: aim(e) - a1, t: performance.now(), prev: a1 }; moved = false;
        card.setPointerCapture(e.pointerId); run();
      });
      card.addEventListener('pointermove', e => {
        if (!drag) return;
        if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
        moved = true; vy = 0; y *= .8;
        const now = performance.now(), na = aim(e) - drag.a, dt = Math.max(8, now - drag.t) / 1000;
        w1 = (na - drag.prev) / dt; drag.prev = na; drag.t = now; a1 = na;
      });
      const drop = () => { if (drag) { drag = null; w1 = Math.max(-6, Math.min(6, w1)); run(); } };
      card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);
      idc.addEventListener('click', e => { if (moved && card.contains(e.target)) { moved = false; return; } hide(); });
      addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
      if (document.getElementById('loader')) addEventListener('loaderdone', () => setTimeout(show, 200), { once: true });
      else show();
    }
  }

}
