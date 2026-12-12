/* ══════════════════════════════════════════════════════════
   lose — app.js
   no dependencies. canvas field, console loop, ui behaviour.
   ══════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hex = (n) => [...Array(n)].map(() => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]).join('');

  /* ───────── 1. particle field ───────── */
  (function field() {
    const cv = $('#bg');
    if (!cv) return;
    const ctx = cv.getContext('2d', { alpha: true });
    let w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    let pts = [];
    let raf = null;

    function size() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dense = w < 760 ? 26 : w < 1200 ? 48 : 74;
      pts = [...Array(dense)].map(() => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: rnd(-0.14, 0.14),
        vy: rnd(-0.14, 0.14),
        r: rnd(0.6, 1.7),
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;
      }

      // links
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 190 * 190) continue;
          const o = (1 - Math.sqrt(d2) / 190) * 0.16;
          ctx.strokeStyle = `rgba(124,92,255,${o.toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // nodes
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167,139,250,0.55)';
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    }

    function start() { if (!raf) draw(); }
    function stop()  { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    size();
    start();
    addEventListener('resize', () => { size(); }, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  })();

  /* ───────── 2. cursor glow ───────── */
  (function cursor() {
    const g = $('#cursorGlow');
    if (!g || !matchMedia('(pointer:fine)').matches) return;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;

    addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      g.style.opacity = '1';
    }, { passive: true });

    addEventListener('mouseleave', () => { g.style.opacity = '0'; });

    (function loop() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      g.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
  })();

  /* ───────── 3. nav ───────── */
  (function nav() {
    const nav = $('#nav');
    const burger = $('#burger');
    const links = $('#navLinks');

    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    burger?.addEventListener('click', () => {
      links.classList.toggle('open');
      burger.classList.toggle('open');
    });
    $$('#navLinks a').forEach((a) => a.addEventListener('click', () => {
      links.classList.remove('open');
      burger.classList.remove('open');
    }));
  })();

  /* ───────── 4. session id + glitch ───────── */
  (function session() {
    const el = $('#sessionId');
    if (el) el.textContent = `${hex(4)}-${hex(4)}`;

    const g = $('.glitch');
    if (!g) return;
    const fire = () => {
      g.classList.add('on');
      setTimeout(() => g.classList.remove('on'), 360);
      setTimeout(fire, rnd(6500, 11500));
    };
    setTimeout(fire, 2600);
  })();

  /* ───────── 5. console typing loop ───────── */
  (function term() {
    const bodyEl = $('#termBody');
    if (!bodyEl) return;

    const S = (t, c = '') => ({ t, c });

    const lines = [
      [S('C:\\> ', 'prompt'), S('lose.exe --spoof', 'cmd')],
      [S('    ┌ ', 'key'), S('license verified', 'ok'), S(' · tier ', 'key'), S('lifetime', 'new')],
      [S('    ├ ', 'key'), S('snapshot written  ', 'key'), S('profile_0512.bak', 'new')],
      [S('    └ ', 'key'), S('scanning identifiers …', 'key')],
      [],
      [S('    disk0 serial     ', 'key'), S('WD-4C8A9E1F', 'old'), S('  →  ', 'arrow'), S('7B21D0EA', 'new')],
      [S('    volume id        ', 'key'), S('9F3C-11AE', 'old'), S('   →  ', 'arrow'), S('A0D4-77C2', 'new')],
      [S('    smbios uuid      ', 'key'), S('4C4F5345-9E1A', 'old'), S(' →  ', 'arrow'), S('B7E1A2C9-44D0', 'new')],
      [S('    board serial     ', 'key'), S('MB-2291-77', 'old'), S('   →  ', 'arrow'), S('MB-8814-03', 'new')],
      [S('    mac (eth0)       ', 'key'), S('3C:7A:8F:21', 'old'), S('   →  ', 'arrow'), S('02:9E:41:C7', 'new')],
      [S('    machine guid     ', 'key'), S('c9a1f0b2…', 'old'), S('    →  ', 'arrow'), S('8e77c304…', 'new')],
      [],
      [S('  [+] ', 'ok'), S('flushing registry trace store', 'key'), S('  ✓', 'ok')],
      [S('  [+] ', 'ok'), S('clearing mounted device history', 'key'), S('  ✓', 'ok')],
      [S('  [+] ', 'ok'), S('rebuilding network stack', 'key'), S('  ✓', 'ok')],
      [],
      [S('  [✓] ', 'ok'), S('spoof complete in ', 'new'), S('47.3s', 'ok')],
      [S('      ', 'key'), S('relaunch RobRun', 'warn'), S('  —  machine no longer matches the flag', 'key')],
    ];

    async function run() {
      bodyEl.innerHTML = '';
      const cur = document.createElement('span');
      cur.className = 'blink';

      for (const segs of lines) {
        const line = document.createElement('div');
        bodyEl.appendChild(line);

        if (!segs.length) { await sleep(110); continue; }

        line.appendChild(cur);
        for (const seg of segs) {
          const sp = document.createElement('span');
          if (seg.c) sp.className = seg.c;
          line.insertBefore(sp, cur);
          for (const ch of seg.t) {
            sp.textContent += ch;
            await sleep(seg.c === 'key' ? 3 : 9);
          }
        }
        await sleep(70);
      }

      cur.remove();
      await sleep(5200);
      run();
    }

    run();
  })();

  /* ───────── 6. reveal + counters ───────── */
  (function reveals() {
    const els = $$('[data-reveal]');
    const counts = $$('.num[data-count]');

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    els.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
      io.observe(el);
    });

    const cio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        const target = Number(el.dataset.count) || 0;
        const suffix = el.dataset.suffix || '';
        const t0 = performance.now();
        const dur = 1200;

        const step = (now) => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        if (target === 0) el.textContent = '0';
        else requestAnimationFrame(step);
        cio.unobserve(el);
      }
    }, { threshold: 0.6 });

    counts.forEach((c) => cio.observe(c));
  })();

  /* ───────── 7. card spotlight ───────── */
  $$('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ───────── 8. spoof demo ───────── */
  (function spoofDemo() {
    const btn = $('#spoofBtn');
    const rows = $('#spoofRows');
    const state = $('.app-state');
    if (!btn || !rows) return;

    const label = btn.querySelector('.spoof-label');
    let busy = false;

    btn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;

      // regenerate values
      $$('.row-v.new', rows).forEach((el) => {
        el.textContent = el.dataset.new;
      });

      rows.classList.remove('done');
      btn.classList.add('running');
      label.textContent = 'spoofing…';
      if (state) state.innerHTML = '<i class="led"></i> working';

      await sleep(2400);

      rows.classList.add('done');
      btn.classList.remove('running');
      label.textContent = 'spoofed ✓';
      if (state) state.innerHTML = '<i class="led"></i> spoofed';

      await sleep(4200);

      rows.classList.remove('done');
      label.textContent = 'spoof hardware';
      if (state) state.innerHTML = '<i class="led"></i> original';
      busy = false;
    });
  })();

  /* ───────── 9. accordion — one open ───────── */
  (function accordion() {
    const items = $$('#faqList .qa');
    items.forEach((d) => {
      d.addEventListener('toggle', () => {
        if (!d.open) return;
        items.forEach((o) => { if (o !== d) o.open = false; });
      });
    });
  })();

  /* ───────── 10. smooth anchor offset ───────── */
  (function anchors() {
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id === '#') { e.preventDefault(); return; }
        if (id.length < 2) return;
        const t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        const y = t.getBoundingClientRect().top + scrollY - 74;
        scrollTo({ top: y, behavior: 'smooth' });
      });
    });
  })();
})();
