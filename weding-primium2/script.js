(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  /* ---------- Build palace details ---------- */
  (function buildPalace() {
    const NS = 'http://www.w3.org/2000/svg';
    const win = $('#windows');
    const mk = (d) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'url(#winG)');
      p.setAttribute('class', 'win');
      p.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
      win.appendChild(p);
    };
    const arch = (x, y, w, h) => `M${x} ${y + h} V${y + w / 2} Q${x + w / 2} ${y - w * 0.4} ${x + w} ${y + w / 2} V${y + h}Z`;
    for (let i = 0; i < 6; i++) {
      if (i === 2 || i === 3) continue;
      mk(arch(262 + i * 46, 400, 16, 60));
      mk(arch(262 + i * 46, 350, 16, 30));
    }
    [0, 1, 2].forEach(i => mk(arch(338 + i * 52, 295, 14, 28)));
    [105, 135, 165, 600, 630, 660].forEach(x => { if (x > 140 && x < 200) return; if (x > 600 && x < 656 && x !== 600) return; mk(arch(x, 400, 14, 50)); });
    [160, 614].forEach(x => { mk(arch(x, 330, 12, 30)); mk(arch(x + 20, 330, 12, 30)); mk(arch(x + 10, 390, 12, 40)); });
    const g = $('.chhatris');
    [[100, 360], [135, 360], [205, 330], [595, 330], [665, 360], [700, 360], [265, 330], [535, 330], [320, 270], [480, 270]].forEach(([x, y]) => {
      const u = document.createElementNS(NS, 'use');
      u.setAttribute('href', '#chhatri');
      u.setAttribute('transform', `translate(${x} ${y})`);
      g.appendChild(u);
    });
  })();

  /* ---------- Split text ---------- */
  $$('[data-split]').forEach(el => {
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          let word = null;
          [...n.textContent].forEach(c => {
            if (c === ' ' || c === '\n') { word = null; frag.appendChild(document.createTextNode(' ')); return; }
            if (!word) { word = document.createElement('span'); word.className = 'wd'; frag.appendChild(word); }
            const s = document.createElement('span');
            s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
            s.style.setProperty('--i', i++);
            s.textContent = c;
            word.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  });

  /* ---------- Canvas: dust + petals ---------- */
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let W, H, DPR;
  const resize = () => {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  resize(); addEventListener('resize', resize);

  const small = innerWidth < 700;
  const dust = Array.from({ length: small ? 40 : 80 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 1.6 + .4, vy: -(Math.random() * .25 + .05), vx: (Math.random() - .5) * .15,
    ph: Math.random() * 6.28, a: Math.random() * .6 + .2
  }));
  const petalColors = ['#c2294a', '#e0607a', '#f3d4c8', '#d98a6c', '#f1dc9b', '#a31a3a'];
  const newPetal = (top) => ({
    x: Math.random() * W, y: top ? -20 : Math.random() * H,
    s: Math.random() * 7 + 6, vy: Math.random() * .7 + .35, ph: Math.random() * 6.28,
    sw: Math.random() * 1.2 + .4, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .03,
    c: petalColors[(Math.random() * petalColors.length) | 0], a: Math.random() * .4 + .45, flip: Math.random() * 6.28
  });
  const petals = [];
  let petalsOn = false;
  const maxPetals = () => small ? 14 : 28;

  function drawPetal(p) {
    const s = p.s, f = Math.abs(Math.cos(p.flip));
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .35 + .65 * f);
    ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * .9, -s * .6, s * .8, s * .6, 0, s);
    ctx.bezierCurveTo(-s * .8, s * .6, -s * .9, -s * .6, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  let last = 0, running = true;
  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 16.7 || 1, 3); last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const d of dust) {
      d.y += d.vy * dt; d.x += (d.vx + Math.sin(t / 2000 + d.ph) * .12) * dt;
      if (d.y < -5) { d.y = H + 5; d.x = Math.random() * W; }
      const tw = .5 + .5 * Math.sin(t / 700 + d.ph);
      ctx.globalAlpha = d.a * (.4 + tw * .6);
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (petalsOn) {
      while (petals.length < maxPetals()) petals.push(newPetal(false));
      for (const p of petals) {
        p.y += p.vy * dt; p.x += Math.sin(t / 1200 + p.ph) * p.sw * .6 * dt;
        p.rot += p.vr * dt; p.flip += .02 * dt;
        if (p.y > H + 20) Object.assign(p, newPetal(true));
        drawPetal(p);
      }
    }
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    const was = running;
    running = !document.hidden;
    if (running && !was && !reduce) requestAnimationFrame(frame);
  });

  /* ---------- Opening sequence ---------- */
  const opening = $('#opening'), env = $('#envelope'), story = $('#story');
  let opened = false;
  if (matchMedia('(hover:hover)').matches) {
    opening.addEventListener('pointermove', e => {
      const r = env.getBoundingClientRect();
      env.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      env.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }
  env.addEventListener('click', () => {
    if (opened) return; opened = true;
    opening.classList.add('opened');
    setTimeout(() => opening.classList.add('entering'), reduce ? 200 : 2700);
    setTimeout(enterStory, reduce ? 500 : 3700);
  });
  function enterStory() {
    scrollTo(0, 0);
    body.classList.remove('locked');
    story.classList.add('on');
    story.removeAttribute('aria-hidden');
    petalsOn = true;
    opening.classList.add('gone');
    setTimeout(initReveals, 600);
    setTimeout(() => opening.remove(), 2000);
    onScroll();
  }

  /* ---------- Reveals ---------- */
  function initReveals() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    $$('.rv, [data-split]').forEach(el => io.observe(el));
  }

  /* ---------- Scroll motion ---------- */
  const layers = $$('.pal-layer');
  const speeds = $$('[data-speed]');
  const palaceText = $('.pal-text');
  const timeline = $('#timeline'), milestones = $$('.ms', timeline);
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = scrollY, vh = innerHeight;
      if (y < vh * 1.2) {
        layers.forEach(l => { l.style.translate = `0 ${(y * parseFloat(l.dataset.depth)).toFixed(1)}px`; });
        palaceText.style.translate = `0 ${(y * .25).toFixed(1)}px`;
        palaceText.style.opacity = Math.max(0, 1 - y / (vh * .7));
      }
      const tr = timeline.getBoundingClientRect();
      if (tr.top < vh && tr.bottom > 0) {
        const mark = vh * .62;
        timeline.style.setProperty('--p', Math.min(Math.max((mark - tr.top) / tr.height, 0), 1).toFixed(3));
        milestones.forEach(m => m.classList.toggle('on', $('.ms-dot', m).getBoundingClientRect().top < mark));
      }
      speeds.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed) * -1;
        el.style.translate = `0 ${off.toFixed(1)}px`;
      });
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  /* Touch: tap a chapter visual to light it up */
  $$('.ev-vis').forEach(v => v.addEventListener('click', () => v.classList.toggle('lit')));

  /* ---------- Countdown ---------- */
  const target = new Date('2027-02-12T18:30:00+05:30').getTime();
  const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    let diff = Math.max(0, target - Date.now()) / 1000;
    cd.d.textContent = pad(Math.floor(diff / 86400)); diff %= 86400;
    cd.h.textContent = pad(Math.floor(diff / 3600)); diff %= 3600;
    cd.m.textContent = pad(Math.floor(diff / 60));
    cd.s.textContent = pad(Math.floor(diff % 60));
  }
  tick(); setInterval(tick, 1000);

  /* ---------- RSVP ---------- */
  const form = $('#rsvpForm'), done = $('#rsvpDone'), extra = $('#guestsRow');
  const count = $('#gCount');
  let guests = 1;
  const setGuests = n => { guests = Math.min(8, Math.max(1, n)); count.textContent = guests; };
  $('#gMinus').addEventListener('click', () => setGuests(guests - 1));
  $('#gPlus').addEventListener('click', () => setGuests(guests + 1));
  $$('input[name=attend]').forEach(r => r.addEventListener('change', () => {
    $('#fAttend').classList.remove('bad');
    extra.classList.toggle('off', form.attend.value === 'no');
  }));

  // Frontend demo only: nothing is stored or transmitted.
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nameBad = !form.name.value.trim(), attendBad = !form.attend.value;
    $('#fName').classList.toggle('bad', nameBad);
    $('#fAttend').classList.toggle('bad', attendBad);
    if (nameBad) { form.name.focus(); return; }
    if (attendBad) { $('#fAttend').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const going = form.attend.value === 'yes';
    const first = form.name.value.trim().split(/\s+/)[0];
    $('#doneTitle').textContent = going ? `Thank you, ${first}` : `We'll miss you, ${first}`;
    $('#doneText').textContent = going
      ? `We are overjoyed that you will be celebrating with us${guests > 1 ? `, together with your party of ${guests}` : ''}.`
      : 'Thank you for letting us know. You will be in our hearts on the day.';
    form.hidden = true; done.hidden = false;
    done.classList.remove('show'); void done.offsetWidth; done.classList.add('show');
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#rName').addEventListener('input', () => $('#fName').classList.remove('bad'));
  $('#rsvpEdit').addEventListener('click', () => { done.hidden = true; form.hidden = false; });
})();
