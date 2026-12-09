/* Pixel art drawn in code: desktop icons (16x16 grids) and the hills wallpaper. */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  // One letter per colour. "." is transparent.
  const PAL = {
    k: '#1d2433', w: '#ffffff', s: '#a9b4c2', S: '#5b6673', f: '#f1c7a5',
    y: '#f2c14e', Y: '#f8dc8a', o: '#d99a2b', m: '#8d5a3b',
    b: '#3d7bd9', B: '#24508f', c: '#7fd3e8', g: '#4caf50', G: '#2e7d32', r: '#e5533d'
  };

  // Base shapes, 16 x 16.
  const BASE = {
    folder: [
      '................', '................', '.kkkkkk.........', 'kyyyyyyk........',
      'kyyyyyyykkkkkkk.', 'kooooooooooooook', 'kYYYYYYYYYYYYYYk', 'kyyyyyyyyyyyyyyk',
      'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk', 'kyyyyyyyyyyyyyyk',
      'kyyyyyyyyyyyyyyk', 'kooooooooooooook', '.kkkkkkkkkkkkkk.', '................'
    ],
    page: [
      '..kkkkkkkkk.....', '..kwwwwwwwkk....', '..kwwwwwwwkwk...', '..kwwwwwwwkkkk..',
      '..kwssssswwwwk..', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..',
      '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..',
      '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '..kkkkkkkkkkkk..', '................'
    ],
    mail: [
      '................', '................', '................', '.kkkkkkkkkkkkkk.',
      '.kwkwwwwwwwwkwk.', '.kwwkwwwwwwkwwk.', '.kwwwkwwwwkwwwk.', '.kwwwwkwwkwwwwk.',
      '.kwwwwwkkwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.', '................', '................', '................'
    ]
  };

  // Small badges, 7 x 7, drawn on top of a base.
  const BADGE = {
    person:  ['..kkk..', '.kkkkk.', '.kfffk.', '.kfffk.', '..kfk..', '.SSSSS.', 'SSSSSSS'],
    lines:   ['bbbbb..', '.......', 'sssssss', 'sssss..', '.......', 'sssssss', 'ssss...'],
    cap:     ['...k...', '.kkkkk.', 'kkkkkkk', '.kkkkkr', '..kkk.r', '..kkk.r', '.......'],
    case:    ['..kkk..', '..k.k..', 'kmmmmmk', 'kmmmmmk', 'kkkykkk', 'kmmmmmk', 'kkkkkkk'],
    star:    ['...k...', '..krk..', 'kkrrrkk', 'krrrrrk', '.krrrk.', 'krkkkrk', 'kk...kk'],
    medal:   ['.rb.br.', '..rbr..', '..yyy..', '.yoyoy.', '.yyoyy.', '.yoyoy.', '..yyy..'],
    glass:   ['.kkk...', 'kcwck..', 'kwcwk..', 'kcwck..', '.kkkk..', '....kk.', '.....kk'],
    split:   ['.......', 'bbb.rrr', 'bwb.rwr', 'bbb.rrr', '.k...k.', '.kkkkk.', '...k...'],
    chart:   ['.......', '.....r.', '...b.r.', '...b.r.', '.g.b.r.', '.g.b.r.', 'kkkkkkk'],
    target:  ['..rrr..', '.rwwwr.', 'rwrrrwr', 'rwrkrwr', 'rwrrrwr', '.rwwwr.', '..rrr..'],
    film:    ['kkkkkkk', 'kwkwkwk', 'kkkkkkk', 'kbbbbbk', 'kkkkkkk', 'kwkwkwk', 'kkkkkkk'],
    pen:     ['.....kk', '....kyk', '...kyk.', '..kyk..', '.kyk...', 'kSk....', 'kk.....'],
    gear:    ['..k.k..', '.kSSSk.', 'kSSwSSk', '.SwwwS.', 'kSSwSSk', '.kSSSk.', '..k.k..'],
    shirt:   ['.bb.bb.', 'bbbbbbb', 'bbbbbbb', '.bbbbb.', '.bbbbb.', '.bbbbb.', '.......'],
    speaker: ['...w...', '..ww.w.', 'wwww..w', 'wwww..w', 'wwww..w', '..ww.w.', '...w...'],
    note:    ['..wwwww', '..w...w', '..w...w', '..w...w', 'www.www', 'www.www', '.......'],
    clover:  ['.gg.gg.', 'gggGggg', '.gGGGg.', 'gggGggg', '.gg.gg.', '...G...', '....G..']
  };

  function paint(ctx, rows, ox, oy) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      ctx.fillStyle = PAL[ch];
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }));
  }

  const cache = {};
  // spec: "folder", "page+glass", "badge:clover" ...
  function url(spec) {
    if (cache[spec]) return cache[spec];
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    if (spec.startsWith('badge:')) {
      cv.width = cv.height = 7;
      paint(ctx, BADGE[spec.slice(6)], 0, 0);
    } else {
      cv.width = cv.height = 16;
      const [base, badge] = spec.split('+');
      paint(ctx, BASE[base], 0, 0);
      if (badge) paint(ctx, BADGE[badge], base === 'folder' ? 5 : 5, base === 'folder' ? 7 : 6);
    }
    return (cache[spec] = cv.toDataURL());
  }

  // Wallpaper: a banded pixel sky, drifting clouds and three layers of hills.
  function wallpaper(cv) {
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MODES = {
      day: { sky: ['#2b6fca', '#3580d4', '#4391dc', '#56a2e3', '#71b5ea', '#90c8f0', '#b3dcf6'], tint: null, cloud: ['#ffffff', '#d6ebf8'] },
      sunset: { sky: ['#2b2350', '#43295f', '#6a306c', '#97396f', '#c84a68', '#e8655a', '#f5884b', '#ffb05a'], tint: 'rgba(120,40,90,.28)', cloud: ['#f8b6a0', '#d96f7a'] }
    };
    let mode = 'day', SKY = MODES.day.sky;
    const HILLS = [
      { base: .62, amp: .05, f: 1.2, ph: .8, c: ['#86c06f', '#79b462'], rim: '#a6d78e' },
      { base: .72, amp: .06, f: 1.7, ph: 2.6, c: ['#5aa346', '#4f973c'], rim: '#80c769' },
      { base: .84, amp: .05, f: 1.1, ph: 4.1, c: ['#3f8a32', '#367d2b'], rim: '#62b04f', flowers: true }
    ];
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    let W = 320, H = 180, sky, hills, clouds = [], last = 0, raf;

    const rnd = (seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646)(7);

    function layer(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

    function build() {
      SKY = MODES[mode].sky;
      const r = cv.getBoundingClientRect();
      W = r.width < 700 ? 200 : 320;
      H = Math.max(100, Math.round(W * r.height / Math.max(1, r.width)));
      cv.width = W; cv.height = H;

      if (sky) sky.width = sky.height = 0; sky = layer(W, H);   // free the old one first (iPhone canvas memory cap)
      const s = sky.getContext('2d');
      const skyH = H * .75;
      for (let y = 0; y < H; y++) {
        const t = Math.min(1, y / skyH) * (SKY.length - 1);
        const i = Math.floor(t), frac = t - i;
        for (let x = 0; x < W; x++) {
          const useNext = BAYER[(y % 4) * 4 + (x % 4)] / 16 < frac;
          s.fillStyle = SKY[Math.min(SKY.length - 1, i + (useNext ? 1 : 0))];
          s.fillRect(x, y, 1, 1);
        }
      }

      if (hills) hills.width = hills.height = 0; hills = layer(W, H);
      const h = hills.getContext('2d');
      HILLS.forEach(L => {
        for (let x = 0; x < W; x++) {
          const u = x / W * Math.PI;
          const top = Math.round(H * L.base - H * L.amp * (Math.sin(u * L.f * 2 + L.ph) * .7 + Math.sin(u * L.f * 4.6 + L.ph * 1.7) * .3));
          for (let y = top; y < H; y++) {
            h.fillStyle = y - top < 2 ? L.rim : (rnd() < .18 ? L.c[1] : L.c[0]);
            h.fillRect(x, y, 1, 1);
          }
          if (L.flowers && rnd() < .05) {
            const fy = top + 4 + Math.floor(rnd() * (H - top - 6));
            h.fillStyle = ['#ffffff', '#ffe066', '#ff9eb5'][Math.floor(rnd() * 3)];
            h.fillRect(x, fy, 1, 1);
          }
        }
      });

      if (MODES[mode].tint) { h.globalCompositeOperation = 'source-atop'; h.fillStyle = MODES[mode].tint; h.fillRect(0, 0, W, H); h.globalCompositeOperation = 'source-over'; }
      clouds.forEach(c => { c.img.width = 0; }); clouds = [];
      const n = Math.max(3, Math.round(W / 70));
      for (let i = 0; i < n; i++) {
        clouds.push({ img: cloud(18 + Math.floor(rnd() * 22)), x: rnd() * W, y: 6 + rnd() * H * .35, v: 1.2 + rnd() * 1.8 });
      }
    }

    function cloud(w) {
      const h = Math.ceil(w * .5), c = layer(w, h), g = c.getContext('2d');
      const puffs = [[.3, .62, .28], [.55, .45, .34], [.78, .65, .24], [.5, .72, .3]];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const inside = puffs.some(([px, py, pr]) => Math.hypot(x - px * w, (y - py * h) * 1.6) < pr * w);
        if (!inside || y > h * .9) continue;
        g.fillStyle = y > h * .66 ? MODES[mode].cloud[1] : MODES[mode].cloud[0];
        g.fillRect(x, y, 1, 1);
      }
      return c;
    }

    function draw(now) {
      const dt = last ? Math.min(.1, (now - last) / 1000) : 0;
      last = now;
      ctx.drawImage(sky, 0, 0);
      clouds.forEach(c => {
        c.x += c.v * dt;
        if (c.x > W) c.x = -c.img.width;
        ctx.drawImage(c.img, Math.floor(c.x), Math.floor(c.y));
      });
      ctx.drawImage(hills, 0, 0);
      if (!still) raf = requestAnimationFrame(draw);
    }

    function start() { cancelAnimationFrame(raf); build(); last = 0; draw(performance.now()); }
    start();
    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(start, 150); });
    wallpaper.setMode = m => { if (MODES[m]) { mode = m; start(); } };
    wallpaper.mode = () => mode;
  }

  window.PIX = { url, wallpaper, paint, PAL };
})();
