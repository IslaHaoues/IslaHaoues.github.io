/* Easter eggs. All of them are listed, coyly, in special-commands.txt. */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const introOn = () => { const i = $('#intro'); return i && !i.hidden; };
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800);
  }

  /* 1. Isla's pixel twin: hover shows it (CSS); a tap or click flips it and keeps it. */
  $('.face').addEventListener('click', e => { e.currentTarget.classList.toggle('px-on'); window.track?.('easter_egg', { egg: 'pixel_twin' }); });
  $('.face').addEventListener('mouseenter', () => window.track?.('easter_egg', { egg: 'pixel_twin' }), { once: true });

  /* 2. Axel's paw: a fast cursor on the right half of the screen gets swiped at. */
  const LINE = '#2b1d24', CREAM = '#f1e6cf', CREAM_HI = '#fbf6ea', CREAM2 = '#dcc8a6', PT1 = '#8b6a52', PT2 = '#5e4232', PT3 = '#3e2a20';
  function pawCanvas(len) {                                  // the paw points left; the leg runs off to the right
    const H = 14, c = document.createElement('canvas'); c.width = len; c.height = H;
    const g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (let x = 8; x < len; x++) {
      const k = Math.min(1, (x - 8) / 30);
      const col = k < .35 ? PT2 : k < .7 ? PT1 : k < .9 ? CREAM2 : CREAM;
      R(x, 3, 1, 8, col);
      if (k > .9) { R(x, 3, 1, 1, CREAM_HI); R(x, 10, 1, 1, CREAM2); if (x % 5 === 0) R(x, 2, 1, 1, CREAM); if (x % 7 === 2) R(x, 11, 1, 1, CREAM2); }
    }
    R(2, 2, 9, 10, PT3); R(1, 3, 1, 8, PT3); R(3, 1, 6, 1, PT3); R(3, 12, 6, 1, PT3);   // the paw
    R(0, 3, 1, 2, PT3); R(0, 6, 1, 2, PT3); R(0, 9, 1, 2, PT3);                        // toes
    R(3, 4, 1, 1, '#d9998c'); R(3, 7, 1, 1, '#d9998c'); R(3, 10, 1, 1, '#d9998c');      // toe beans
    // outline
    const d = g.getImageData(0, 0, len, H), a = d.data, o = new Uint8ClampedArray(a);
    for (let y = 0; y < H; y++) for (let x = 0; x < len; x++) {
      const i = (y * len + x) * 4; if (a[i + 3]) continue;
      if ((x > 0 && a[i - 1]) || (x < len - 1 && a[i + 7]) || (y > 0 && a[i - len * 4 + 3]) || (y < H - 1 && a[i + len * 4 + 3])) { o[i] = 43; o[i + 1] = 29; o[i + 2] = 36; o[i + 3] = 255; }
    }
    g.putImageData(new ImageData(o, len, H), 0, 0);
    void LINE;
    return c;
  }
  let busy = false;
  const QUIPS = ['So close.', 'Axel: 1, cursor: 0', 'Mrrp!', 'He almost had it.', 'Too slow, Axel.'];
  function swipe(x, y) {
    if (busy || introOn()) return;
    busy = true;
    const S = innerWidth < 720 ? 3 : 4;
    x = Math.max(innerWidth * 2 / 3, Math.min(innerWidth - 40, x)); y = Math.max(30, Math.min(innerHeight - 90, y));
    const len = Math.ceil((innerWidth - x + 30) / S);
    const c = pawCanvas(len); c.id = 'paw';
    c.style.width = len * S + 'px'; c.style.height = 14 * S + 'px';
    c.style.left = (x - 4 * S) + 'px'; c.style.top = (y - 7 * S) + 'px';
    document.body.append(c);
    const off = innerWidth - x + 8 * S;
    if (still) { c.remove(); c.width = 0; busy = false; toast('Axel swiped at your cursor.'); return; }
    window.SFX?.play('meow', { vol: .7, rate: .95 + Math.random() * .15 });
    const anim = c.animate([
      { transform: `translateX(${off}px)` },
      { transform: 'translateX(0)', offset: .3 },
      { transform: `translateX(${2 * S}px)`, offset: .42 },
      { transform: 'translateX(0)', offset: .52 },
      { transform: 'translateX(0)', offset: .62 },
      { transform: `translateX(${off}px)` }
    ], { duration: 950, easing: 'cubic-bezier(.2,.8,.3,1)' });
    anim.onfinish = () => { c.remove(); c.width = 0; busy = false; };
    if (Math.random() < .5) setTimeout(() => toast(QUIPS[Math.floor(Math.random() * QUIPS.length)]), 400);
  }
  let samples = [], cool = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || introOn()) return;
    const now = performance.now();
    samples.push([now, e.clientX, e.clientY]);
    while (samples.length && now - samples[0][0] > 160) samples.shift();
    if (samples.length < 4 || now < cool || e.clientX < innerWidth * 2 / 3) return;   // rightmost third only
    const [t0, x0, y0] = samples[0];
    const v = Math.hypot(e.clientX - x0, e.clientY - y0) / Math.max(1, now - t0);
    if (v > 1.8) { cool = now + 2600; window.track?.('easter_egg', { egg: 'axel_paw' }); swipe(e.clientX + (e.clientX - x0) * .4, e.clientY + (e.clientY - y0) * .4); }
  });

  /* 3. Type "axel" anywhere: he answers. */
  let typed = '';
  addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'axel') { typed = ''; window.track?.('easter_egg', { egg: 'typed_axel' }); toast('Mrrp?'); window.SFX?.play('purr'); setTimeout(() => swipe(innerWidth * (.6 + Math.random() * .25), innerHeight * (.25 + Math.random() * .4)), 350); }
  });

  /* 4. Golden hour: the clock switches the wallpaper to the sunset outside Isla's window. */
  const clock = $('#clock');
  clock.style.cursor = 'pointer';
  clock.title = '';
  clock.addEventListener('click', () => {
    const next = PIX.wallpaper.mode() === 'day' ? 'sunset' : 'day';
    PIX.wallpaper.setMode(next); window.SFX?.play('toggle'); window.track?.('easter_egg', { egg: 'golden_hour' });
    toast(next === 'sunset' ? 'Golden hour.' : 'Back to daylight.');
  });

  /* 5. Feeling lucky: double-click the IslaOS button for a shower of clovers. */
  $('#start').addEventListener('dblclick', () => {
    $('#startmenu').hidden = true; $('#start').setAttribute('aria-expanded', 'false');
    toast('Feeling lucky.'); window.track?.('easter_egg', { egg: 'clover_shower' }); [0, .08, .16, .24].forEach((d, i) => window.SFX?.play('tick', { delay: d, rate: 1 + i * .15 }));
    if (still) return;
    const src = PIX.url('badge:clover');
    for (let i = 0; i < 40; i++) {
      const im = document.createElement('img'); im.src = src; im.alt = ''; im.className = 'clover';
      const size = 14 + Math.round(Math.random() * 4) * 7;
      im.style.width = im.style.height = size + 'px';
      im.style.left = Math.random() * 100 + 'vw';
      document.body.append(im);
      const drift = (Math.random() - .5) * 160, spin = (Math.random() - .5) * 720;
      im.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${drift}px, ${innerHeight + 80}px) rotate(${spin}deg)` }],
        { duration: 2200 + Math.random() * 1800, delay: Math.random() * 900, easing: 'ease-in', fill: 'both' }).onfinish = () => im.remove();
    }
  });

  /* 6. Replay the intro, from the special commands file. */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-egg="replay"]') && window.IslaIntro) { window.track?.('easter_egg', { egg: 'replay_intro' }); window.IslaIntro.replay(); }
  });
})();
