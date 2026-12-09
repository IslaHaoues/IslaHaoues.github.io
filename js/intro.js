/* The intro: a pixel-art room with Isla and Axel at sunset, then a zoom into the monitor.
   Plays on every load. Every object is drawn on its own layer and gets a thin dark outline. */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  const W = 480, CORE = 270;                              // scene width and the height of the room itself
  const T_ZOOM = 7.6, T_ZOOM_END = 9.1, T_END = 9.6;      // seconds after the power button is pressed
  const BOOTED = 2.0;                                     // the desktop is on screen this long after the press
  const LINE = '#2b1d24';

  const box = document.getElementById('intro');
  const cv = document.getElementById('scene');
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portrait = () => innerWidth / innerHeight < 1.2;

  /* ---------- Drawing helpers (core coordinates, drawn into the current target) ---------- */
  let g = ctx, OX = 0, OY = 0;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x - OX), Math.round(y - OY), w, h); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  function ell(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      const k = y / (ry + .5), half = Math.round(rx * Math.sqrt(Math.max(0, 1 - k * k)));
      R(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1, c);
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function poly(pts, c) {
    g.fillStyle = c; g.beginPath();
    pts.forEach(([x, y], i) => i ? g.lineTo(x - OX, y - OY) : g.moveTo(x - OX, y - OY));
    g.closePath(); g.fill();
  }
  function tri(ax, ay, bx, by, cx2, cy2, c) {                // crisp pixel triangle
    const minY = Math.round(Math.min(ay, by, cy2)), maxY = Math.round(Math.max(ay, by, cy2));
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (const [x1, y1, x2, y2] of [[ax, ay, bx, by], [bx, by, cx2, cy2], [cx2, cy2, ax, ay]]) {
        if (y >= Math.min(y1, y2) && y <= Math.max(y1, y2) && y1 !== y2) xs.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
      }
      if (xs.length >= 2) { const a = Math.round(Math.min(...xs)), b = Math.round(Math.max(...xs)); R(a, y, b - a + 1, 1, c); }
    }
  }
  // tiny 3x3 letters, for "AXEL" on the bowls
  const FONT = { A: ['.k.', 'kkk', 'k.k'], X: ['k.k', '.k.', 'k.k'], E: ['kkk', 'kk.', 'kkk'], L: ['k..', 'k..', 'kkk'] };
  function word(txt, x, y, c) { [...txt].forEach((ch, i) => FONT[ch].forEach((row, r) => [...row].forEach((v, j) => { if (v === 'k') P(x + i * 4 + j, y + r, c); }))); }

  function layer(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  const free = c => { if (c) { c.width = 0; c.height = 0; } };   // hands a canvas's memory back to the browser right away
  function outline(c, col) {
    const w = c.width, h = c.height, x = c.getContext('2d');
    const d = x.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a);
    const n = parseInt(col.slice(1), 16), cr = n >> 16, cg = (n >> 8) & 255, cb = n & 255;
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const i = (yy * w + xx) * 4;
      if (a[i + 3] > 40) continue;
      const on = (xx > 0 && a[i - 1] > 40) || (xx < w - 1 && a[i + 7] > 40) || (yy > 0 && a[i - w * 4 + 3] > 40) || (yy < h - 1 && a[i + w * 4 + 3] > 40);
      if (on) { o[i] = cr; o[i + 1] = cg; o[i + 2] = cb; o[i + 3] = 255; }
    }
    x.putImageData(new ImageData(o, w, h), 0, 0);
  }
  // Draw fn into a fresh layer covering (x, y, w, h) in core coordinates, then outline it.
  // iPhone Safari caps the memory all canvases may use and frees old ones slowly, so the sprites redrawn on
  // every frame (Isla, Axel) reuse one buffer each (key) instead of making a new canvas 60 times a second.
  const reuse = {};
  function sprite(x, y, w, h, fn, col = LINE, key) {
    let c;
    if (key) {
      c = reuse[key];
      if (!c || c.width !== w + 2 || c.height !== h + 2) { if (c) free(c); c = reuse[key] = layer(w + 2, h + 2); }
      else c.getContext('2d').clearRect(0, 0, c.width, c.height);
    } else c = layer(w + 2, h + 2);
    const prev = [g, OX, OY];
    g = c.getContext('2d'); OX = x - 1; OY = y - 1;
    fn();
    outline(c, col);
    [g, OX, OY] = prev;
    return { c, x: x - 1, y: y - 1 };
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /* ---------- Layout (core coordinates) ---------- */
  const BW = { x0: 80, x1: 400, y0: 10, y1: 195 };          // back wall
  const VY = 105;                                           // eye level, for the perspective
  const SCREEN = { x: 233, y: 107, w: 54, h: 40 };
  const PANE = { x: 102, y: 49, w: 72, h: 142 };      // floor-length window
  const MOUSE = [276, 157];
  const SKY = ['#3580d4', '#4391dc', '#56a2e3', '#71b5ea', '#90c8f0', '#b3dcf6'];
  const SUNSET = ['#2b2350', '#43295f', '#6a306c', '#97396f', '#c84a68', '#e8655a', '#f5884b', '#ffb05a', '#ffd27e'];
  const SWIPES = [1.2, 3.6];                                // when Axel bats at the cursor (seconds after the desktop appears)
  const BTN = [297, 183];                                   // the tower's power button

  let H = CORE, DY = 0, shell, back, paneSky, paneCity, painting = null, flicker = [];

  /* ---------- The room shell: walls, ceiling and floor in one-point perspective ---------- */
  function buildShell() {
    free(shell); shell = layer(W, H);
    g = shell.getContext('2d'); OX = 0; OY = -DY;
    const top = BW.y0, bot = BW.y1, vx = 240, far = 6;
    const ext = (cx, cy) => [cx + (cx - vx) * far, cy + (cy - VY) * far];
    const [ltx, lty] = ext(BW.x0, top), [lbx, lby] = ext(BW.x0, bot), [rtx, rty] = ext(BW.x1, top), [rbx, rby] = ext(BW.x1, bot);
    const ceilY = -DY - 600, floorY = H - DY + 600;

    poly([[BW.x0, top], [BW.x1, top], [rtx, rty], [rtx, ceilY], [ltx, ceilY], [ltx, lty]], '#ece0cc');
    poly([[BW.x0, top], [BW.x0, bot], [lbx, lby], [ltx, lty]], '#e4d2b3');
    poly([[BW.x1, top], [BW.x1, bot], [rbx, rby], [rtx, rty]], '#dcc7a4');
    R(BW.x0, top, BW.x1 - BW.x0, bot - top, '#f1e4cc');
    for (let y = top + 8; y < bot - 8; y += 12) for (let x = BW.x0 + 6 + ((y - top) / 12 % 2) * 6; x < BW.x1 - 2; x += 12) P(x, y, '#e6d5b6');

    g.save();
    g.beginPath();
    [[BW.x0, bot], [BW.x1, bot], [rbx, rby], [rbx, floorY], [lbx, floorY], [lbx, lby]].forEach(([x, y], i) => i ? g.lineTo(x, y + DY) : g.moveTo(x, y + DY));
    g.closePath(); g.fillStyle = '#b9895a'; g.fill(); g.clip();
    g.strokeStyle = '#a3764a'; g.lineWidth = 1;
    for (let i = -30; i <= 30; i++) {
      const x0 = vx + i * 14;
      g.beginPath(); g.moveTo(x0 + .5, bot + DY); g.lineTo(x0 + (x0 - vx) * 8 + .5, bot + DY + (bot - VY) * 8); g.stroke();
    }
    for (let k = 1; k < 40; k++) {
      const y = Math.round(bot + Math.pow(k, 1.45) * 3.4);
      for (let i = -30; i <= 30; i += 2) {
        const f = (y - VY) / (bot - VY), x = vx + (i + (k % 2)) * 14 * f;
        R(x, y, Math.max(1, Math.round(14 * f) - 1), 1, '#a87b4d');
      }
    }
    g.restore();
    g.fillStyle = 'rgba(255,160,90,.17)';                    // sunset light from the window
    g.beginPath(); g.moveTo(100, bot + DY); g.lineTo(178, bot + DY); g.lineTo(290, bot + 80 + DY); g.lineTo(150, bot + 80 + DY); g.fill();

    R(BW.x0, bot - 6, BW.x1 - BW.x0, 6, '#dccaa9'); R(BW.x0, bot - 6, BW.x1 - BW.x0, 1, '#c9b48e');
    poly([[BW.x0, bot - 6], [BW.x0, bot], [lbx, lby], [lbx, lby - 6 * (far + 1)]], '#d3bf9b');
    poly([[BW.x1, bot - 6], [BW.x1, bot], [rbx, rby], [rbx, rby - 6 * (far + 1)]], '#c9b490');
    R(BW.x0, top, BW.x1 - BW.x0, 3, '#f8f0e2'); R(BW.x0, top + 3, BW.x1 - BW.x0, 1, '#d9c8aa');
    g.strokeStyle = 'rgba(70,45,35,.5)'; g.lineWidth = 1;
    for (const [a, b, c2, d] of [[BW.x0, top, BW.x0, bot], [BW.x1, top, BW.x1, bot], [BW.x0, bot, lbx, lby], [BW.x1, bot, rbx, rby], [BW.x0, top, ltx, lty], [BW.x1, top, rtx, rty]]) {
      g.beginPath(); g.moveTo(a + .5, b + DY + .5); g.lineTo(c2 + .5, d + DY + .5); g.stroke();
    }
    if (DY > 24) {                                            // a pendant lamp, seen on tall (phone) screens
      R(239, top - DY - 30, 2, DY + 6, '#5b4a44');
      poly([[227, top - 22], [253, top - 22], [248, top - 32], [232, top - 32]], '#3a8f8a');
      R(229, top - 23, 22, 1, '#2c6e6a'); R(234, top - 22, 12, 2, '#ffe9a8');
    }
    // a cosy wall lamp on each side wall: a small brass arm and a glowing fabric shade
    for (const [x, y] of SCONCES) {
      const d = x < 240 ? 1 : -1;
      R(x - 1, y - 1, 3, 8, '#9a7440'); R(x - 1, y + 6, 3, 1, '#7a5a30');            // brass plate
      R(x + (d > 0 ? 2 : -3), y + 2, 2, 1, '#b08a4e'); R(x + (d > 0 ? 3 : -3), y - 1, 1, 3, '#b08a4e');   // arm
      for (let i = 0; i < 9; i++) R(x + d * 3 - 3 - (i >> 2), y - 11 + i, 6 + (i >> 2) * 2, 1, i < 2 ? '#fff4dc' : i < 7 ? '#ffdca6' : '#f2b766');   // fabric shade
    }
  }
  const SCONCES = [[42, 92], [436, 92]];

  /* ---------- The view: a city skyline at sunset (sky and city on separate layers so clouds pass between) ---------- */
  function buildPane() {
    free(paneSky); paneSky = layer(W, CORE);
    g = paneSky.getContext('2d'); OX = 0; OY = 0;
    for (let y = 0; y < 100; y++) R(PANE.x, PANE.y + y, PANE.w, 1, SUNSET[Math.min(8, Math.floor(y / 11))]);
    ell(146, PANE.y + 86, 13, 13, 'rgba(255,220,150,.35)'); ell(146, PANE.y + 86, 8, 8, '#ffe7a6'); ell(146, PANE.y + 86, 6, 6, '#fff3cf');

    free(paneCity); paneCity = layer(W, CORE);
    g = paneCity.getContext('2d');
    const rf = rng(5), B = PANE.y + 100;                       // skyline base = far river bank
    let x = PANE.x;
    while (x < PANE.x + PANE.w) { const w = 4 + Math.floor(rf() * 5), h = 16 + Math.floor(rf() * 16); R(x, B - h, w, h, '#7a3f6e'); x += w; }
    flicker = [];
    const near = [[102, 22], [108, 30], [115, 18], [121, 40], [129, 26], [135, 34], [143, 20], [149, 28], [156, 36], [165, 24], [170, 30]];
    near.forEach(([bx, h], i) => {
      const w = (near[i + 1] ? near[i + 1][0] : PANE.x + PANE.w) - bx;
      R(bx, B - h, w, h, '#2e1f3a'); R(bx, B - h, 1, h, '#43305a');
      for (let wy = B - h + 3; wy < B - 2; wy += 3) for (let wx = bx + 1; wx < bx + w - 1; wx += 2) {
        const r = rf();
        if (r < .3) P(wx, wy, rf() < .5 ? '#ffd27e' : '#ffb05a');
        else if (r < .4) flicker.push([wx, wy, rf() * 6.28, .4 + rf() * 1.2]);
      }
    });
    const tx = 158;                                            // tall stepped art-deco tower with a spire
    R(tx - 5, B - 44, 10, 44, '#2a1b35'); R(tx - 4, B - 50, 8, 6, '#2a1b35'); R(tx - 3, B - 55, 6, 5, '#2a1b35');
    R(tx - 2, B - 59, 4, 4, '#2a1b35'); R(tx - 1, B - 66, 2, 7, '#2a1b35'); R(tx, B - 70, 1, 4, '#2a1b35');
    for (let wy = B - 41; wy < B - 2; wy += 3) for (let wx = tx - 4; wx < tx + 4; wx += 2) { const r = rf(); if (r < .38) P(wx, wy, '#ffd27e'); else if (r < .48) flicker.push([wx, wy, rf() * 6.28, .3 + rf()]); }
    R(129, B - 31, 5, 4, '#2e1f3a'); tri(128, B - 31, 131, B - 34, 134, B - 31, '#2e1f3a'); P(129, B - 27, '#2e1f3a'); P(133, B - 27, '#2e1f3a');
    // the river
    R(PANE.x, B, PANE.w, 2, '#241830');
    const WATER = ['#5c2f62', '#4e2a58', '#43264f', '#3a2247', '#311d3e', '#2a1a37'];
    for (let y = B + 2; y < PANE.y + PANE.h; y++) R(PANE.x, y, PANE.w, 1, WATER[Math.min(5, Math.floor((y - B - 2) / 7))]);
    for (let y = B + 4; y < PANE.y + PANE.h; y += 3) for (let x2 = PANE.x + 1; x2 < PANE.x + PANE.w; x2 += 6) if (rf() < .12) R(x2, y, 3, 1, rf() < .75 ? '#6a3a68' : 'rgba(255,176,90,.55)');
    // a suspension bridge across the river
    const deck = B + 12, t1 = 116, t2 = 160;
    for (const tx2 of [t1, t2]) { R(tx2 - 1, deck - 22, 3, 30, '#2a1b35'); R(tx2 - 2, deck - 22, 5, 2, '#2a1b35'); R(tx2 - 1, deck - 12, 3, 1, '#43305a'); }
    for (let x2 = PANE.x; x2 < PANE.x + PANE.w; x2++) {
      let cy;                                                  // main cable: a sag between the towers, down to the banks outside them
      if (x2 >= t1 && x2 <= t2) { const k = (x2 - t1) / (t2 - t1); cy = deck - 21 + Math.round(17 * 4 * k * (1 - k)); }
      else if (x2 < t1) cy = deck - 21 + Math.round((t1 - x2) * 1.1);
      else cy = deck - 21 + Math.round((x2 - t2) * 1.1);
      if (cy < deck) { P(x2, cy, '#2a1b35'); if (x2 % 2 === 0) for (let y = cy + 1; y < deck; y++) P(x2, y, 'rgba(42,27,53,.55)'); }
    }
    R(PANE.x, deck, PANE.w, 2, '#2a1b35'); R(PANE.x, deck + 2, PANE.w, 1, '#1d1228');
    for (let x2 = PANE.x + 1; x2 < PANE.x + PANE.w; x2 += 4) P(x2, deck, '#ffd27e');
    for (const tx2 of [t1, t2]) P(tx2, deck - 23, '#ff5a5a');
  }
  const CLOUDS = [[0, 66, 22, 1.6], [30, 76, 26, 1.1], [52, 92, 18, .8], [12, 58, 14, 2.0], [60, 62, 10, 1.3], [40, 104, 16, .9]];
  function drawWindowLife(t) {
    ctx.save();
    ctx.beginPath(); ctx.rect(PANE.x, PANE.y + DY, PANE.w, PANE.h); ctx.clip();
    for (const [x0, y, w, v] of CLOUDS) {                     // drifting pink clouds
      const x = PANE.x - 30 + ((x0 + t * v) % (PANE.w + 40));
      ctx.fillStyle = '#f49a8a'; ctx.fillRect(Math.round(x), y + DY, w, 1);
      ctx.fillStyle = '#d96f7a'; ctx.fillRect(Math.round(x) + 3, y + 1 + DY, w - 6, 1);
    }
    const px = PANE.x - 10 + ((t * 7) % (PANE.w + 20)), py = PANE.y + 12 + DY;   // a plane with a blinking light
    ctx.fillStyle = '#3b2a4a'; ctx.fillRect(Math.round(px), py, 3, 1);
    if (Math.floor(t * 2.5) % 2) { ctx.fillStyle = '#ff6a6a'; ctx.fillRect(Math.round(px) + 3, py, 1, 1); }
    for (const [bx, by] of [[0, 0], [4, 2]]) {                // two birds
      const x = PANE.x + PANE.w - ((t * 5 + bx * 3) % (PANE.w + 20)), y = PANE.y + 40 + by + Math.round(Math.sin(t * 3 + bx) * 1) + DY;
      ctx.fillStyle = '#3b2a4a'; ctx.fillRect(Math.round(x), y, 1, 1); ctx.fillRect(Math.round(x) + 2, y, 1, 1); ctx.fillRect(Math.round(x) + 1, y + 1, 1, 1);
    }
    ctx.drawImage(paneCity, 0, DY);
    const B = PANE.y + 100 + DY;
    for (let i = 0; i < 9; i++) {                             // the sun's reflection shimmering on the water
      const y = B + 4 + i * 3, w = 9 - Math.abs(i - 2) - (Math.floor(t * 4 + i) % 3);
      if (w > 0) { ctx.fillStyle = i < 3 ? '#ffd27e' : '#f5884b'; ctx.fillRect(146 - (w >> 1) + (Math.floor(t * 3 + i) % 2), y, w, 1); }
    }
    const bxp = PANE.x - 16 + ((t * 3.2 + 10) % (PANE.w + 24)), by = PANE.y + 128 + DY;   // a boat crossing the river
    ctx.fillStyle = 'rgba(255,210,160,.35)'; ctx.fillRect(Math.round(bxp) - 6, by + 3, 6, 1); ctx.fillRect(Math.round(bxp) - 10, by + 4, 5, 1);
    ctx.fillStyle = '#1d1228'; ctx.fillRect(Math.round(bxp), by + 1, 12, 3); ctx.fillRect(Math.round(bxp) + 1, by + 4, 10, 1);
    ctx.fillStyle = '#f7f1e6'; ctx.fillRect(Math.round(bxp) + 3, by - 2, 6, 3);
    ctx.fillStyle = '#ffd27e'; ctx.fillRect(Math.round(bxp) + 4, by - 1, 1, 1); ctx.fillRect(Math.round(bxp) + 7, by - 1, 1, 1);
    if (Math.floor(t * 2) % 2) { ctx.fillStyle = '#ff6a6a'; ctx.fillRect(Math.round(bxp) + 11, by, 1, 1); }
    for (const [x, y, ph, f] of flicker) {                    // windows switching on and off
      const v = Math.sin(t * f + ph);
      if (v > .35) { ctx.fillStyle = v > .8 ? '#fff0b0' : '#ffd27e'; ctx.fillRect(x, y + DY, 1, 1); }
    }
    if (Math.floor(t * 1.4) % 2 === 0) { ctx.fillStyle = '#ff5a5a'; ctx.fillRect(158, PANE.y + 30 + DY, 1, 1); }
    ctx.restore();
  }

  /* ---------- Static objects, each outlined ---------- */
  function buildBack() {
    free(back); back = layer(W, CORE);
    const bg = back.getContext('2d');
    const add = s => { bg.drawImage(s.c, s.x, s.y); free(s.c); };

    // rug
    add(sprite(130, 222, 182, 34, () => {
      ell(222, 239, 88, 16, '#b85a48'); ell(222, 239, 82, 14, '#d9775f'); ell(222, 239, 70, 11, '#b85a48');
      ell(222, 239, 66, 10, '#e8a184'); ell(222, 239, 48, 7, '#d9775f'); ell(222, 239, 44, 6, '#f2c3a2');
      for (let i = 0; i < 19; i++) P(141 + i * 9, 239 + Math.round(Math.sin(i * 1.3) * 3), '#f6e1c9');
    }, '#7c3a2e'));

    // a floor-length window with curtains down to the floor
    add(sprite(86, 37, 104, 160, () => {
      R(98, 45, 80, 150, '#f7f1e6');
      g.clearRect(PANE.x - OX, PANE.y - OY, PANE.w, PANE.h);
      R(136, PANE.y, 4, PANE.h, '#f7f1e6'); R(139, PANE.y, 1, PANE.h, '#d9cfbe');
      for (const y of [96, 146]) { R(PANE.x, y, PANE.w, 4, '#f7f1e6'); R(PANE.x, y + 3, PANE.w, 1, '#d9cfbe'); }
      R(98, 45, 80, 1, '#fffdf7'); R(177, 45, 1, 150, '#d9cfbe'); R(98, 191, 80, 4, '#e9e1d2');
      for (const cx of [88, 178]) {
        R(cx, 42, 10, 154, '#d7a99a');
        for (let i = 2; i < 10; i += 3) R(cx + i, 42, 1, 154, '#c18b7c');
        R(cx, 42, 1, 154, '#e7c0b2');
        R(cx - 1, 122, 12, 3, '#a8695c');
        R(cx - 1, 193, 12, 3, '#d7a99a');
      }
      R(86, 39, 104, 3, '#8d5a3b'); R(86, 39, 104, 1, '#b07a52');
    }));

    // Axel's bowls on a mat, under the window, close to the back wall
    add(sprite(90, 203, 62, 7, () => { R(92, 204, 58, 5, '#8fb3c9'); R(92, 204, 58, 1, '#b5cfde'); R(92, 208, 58, 1, '#6f93a9'); }));
    const bowl = (x, body, dark, rim, inside, fill) => add(sprite(x - 1, 193, 26, 14, () => {
      for (let i = 0; i < 8; i++) R(x + Math.floor(i / 2), 199 + i, 24 - Math.floor(i / 2) * 2, 1, i < 2 ? body : i < 6 ? body : dark);
      R(x + 1, 199, 22, 1, rim);
      ell(x + 12, 198, 11, 2, rim); ell(x + 12, 198, 9, 1, inside);
      fill();
    }));
    bowl(94, '#e8664a', '#c44c32', '#f39a80', '#7a4a2a', () => {
      for (const [x, y] of [[99, 196], [102, 195], [106, 194], [110, 195], [113, 196], [104, 197], [109, 197], [107, 196]]) { P(x, y, '#b0703a'); P(x + 1, y, '#7a4a2a'); }
      word('AXEL', 99, 201, '#fbe3c8');
    });
    bowl(123, '#3d7bd9', '#2a5aa8', '#7aa9e8', '#7fd3e8', () => {
      P(128, 198, '#ffffff'); R(131, 198, 3, 1, '#bdeef7');
      word('AXEL', 128, 201, '#eaf4ff');
    });

    // shelf above the computer, with books, a photo, a cactus and a clock
    add(sprite(212, 52, 98, 36, () => {
      R(214, 78, 92, 4, '#a8754a'); R(214, 78, 92, 1, '#c99062'); R(214, 81, 92, 1, '#7a5230');
      R(222, 82, 3, 5, '#7a5230'); R(296, 82, 3, 5, '#7a5230');
      [['#3d7bd9', 15, 4], ['#e5533d', 13, 3], ['#f2c14e', 17, 4], ['#4caf50', 14, 3], ['#8d5a3b', 16, 4], ['#7a5cc4', 12, 3]].forEach(([c, h, w], i) => {
        const bx = 218 + i * 5;
        R(bx, 78 - h, w, h, c); R(bx, 78 - h + 2, w, 1, 'rgba(255,255,255,.45)'); R(bx, 75, w, 1, 'rgba(0,0,0,.2)');
      });
      for (let i = 0; i < 14; i++) R(250 + Math.round(i * .35), 77 - i, 3, 1, '#e8664a');
      R(262, 64, 12, 14, '#8d5a3b'); R(264, 66, 8, 10, '#bfe1f2'); R(264, 72, 8, 4, '#79b462'); P(267, 69, '#ffe9a8');
      R(282, 71, 8, 7, '#d98a5f'); R(281, 70, 10, 2, '#c4744a'); R(284, 62, 4, 8, '#4f9a3f'); R(285, 62, 1, 8, '#6fb35a'); R(282, 64, 2, 3, '#4f9a3f'); R(288, 65, 2, 3, '#4f9a3f'); P(285, 61, '#ff8fb0');
      ell(298, 72, 5, 5, '#f2c14e'); ell(298, 72, 3, 3, '#fffaf0'); P(298, 71, '#1d2433'); P(298, 70, '#1d2433'); P(299, 72, '#1d2433');
    }));

    // the painting, drawn from the photo, as a stretched canvas
    add(sprite(328, 50, 50, 62, () => {
      if (painting) g.drawImage(painting, 330 - OX, 52 - OY); else R(330, 52, 44, 56, '#c84a68');
      R(374, 52, 2, 57, '#6b2b3a'); R(330, 108, 46, 1, '#6b2b3a');
    }));

    // two long thin stems, each with one big leaf, under the painting near the right wall
    add(sprite(338, 104, 82, 122, () => {
      OX -= 10;                                                   // the whole plant sits 10 px further right
      seg(377, 198, 372, 160, 0, '#4f7a3a'); seg(372, 160, 362, 128, 0, '#4f7a3a');
      seg(381, 198, 386, 172, 0, '#557f3f'); seg(386, 172, 389, 152, 0, '#557f3f');
      // one clean leaf: a rounded base that narrows to a pointed tip, veins kept inside the edge
      const leaf = (ax, ay, ang, L, W) => {
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const half = t => t <= 0 || t >= 1 ? 0 : W * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .85);
        const inside = (u, v) => Math.abs(v) <= half(u / L) - .35;              // the small margin keeps the edge free of stray pixels
        for (let y = Math.floor(ay - L - W); y <= ay + L + W; y++) for (let x = Math.floor(ax - L - W); x <= ax + L + W; x++) {
          const px = x - ax, py = y - ay, u = px * dx + py * dy, v = -px * dy + py * dx;
          if (!inside(u, v)) continue;
          const edge = !inside(u, v + (v > 0 ? 1.2 : -1.2)) || !inside(u + 1.2, v);
          let col = v > 0 ? '#2f7a3a' : '#3a8c45';                                  // two halves, one in shade
          if (edge) col = v > 0 ? '#276832' : '#2f7a3a';
          else if (Math.abs(v) < .55 && u > 1 && u < L - 2) col = '#8fcf92';         // midrib
          else for (const k of [.22, .42, .62, .8]) {                                // side veins, angled to the tip
            const vu = k * L + Math.abs(v) * .9;
            if (Math.abs(u - vu) < .5 && Math.abs(v) < half(u / L) - 1.2) { col = '#6fb67a'; break; }
          }
          P(x, y, col);
        }
      };
      leaf(362, 127, Math.PI * 1.08, 26, 8);        // big leaf, hanging out to the left
      leaf(389, 151, -Math.PI * .06, 16, 5);        // small leaf, out to the right
      R(366, 196, 24, 4, '#f2ede4'); R(366, 196, 24, 1, '#ffffff');
      for (let i = 0; i < 24; i++) R(367 + (i > 20 ? 1 : 0), 200 + i, 22 - (i > 20 ? 2 : 0), 1, '#e6dfd2');
      R(368, 201, 2, 20, '#ffffff'); R(386, 201, 2, 20, '#cfc6b6');
    }));

    // a wider desk with drawers
    add(sprite(158, 158, 190, 68, () => {
      R(160, 160, 186, 5, '#c08a58'); R(160, 160, 186, 1, '#d6a170');
      for (const x of [172, 205, 240, 272, 318]) R(x, 162, 9, 1, '#ad7a4a');
      R(160, 165, 186, 7, '#9a6a40'); R(160, 171, 186, 1, '#7a5230');
      R(164, 172, 5, 52, '#9a6a40'); R(167, 172, 2, 52, '#7a5230');
      R(306, 172, 38, 52, '#b07a4a'); R(306, 172, 2, 52, '#c99062');
      for (const y of [189, 207]) R(306, y, 38, 1, '#8a5c36');
      for (const y of [180, 197, 215]) { R(321, y, 8, 2, '#e9d3a8'); R(321, y + 2, 8, 1, '#a8875e'); }
    }));

    // beige tower PC under the desk, against the drawers; power button and lights at the top
    add(sprite(278, 176, 28, 48, () => {
      R(280, 178, 25, 46, '#d9d0b8'); R(280, 178, 25, 1, '#ece5d1'); R(280, 178, 1, 46, '#e6dec8'); R(303, 178, 2, 46, '#b9ae92');
      ell(BTN[0], BTN[1], 2, 2, '#b9ae92'); P(BTN[0], BTN[1], '#ece5d1');                                       // power button
      P(285, 182, '#5be37a'); P(285, 185, '#ffb05a');                                                            // power and disk lights
      R(283, 189, 19, 5, '#c9bfa4'); R(284, 190, 17, 3, '#b9ae92'); R(286, 191, 13, 1, '#3a3a3a');                // 5.25" drive
      R(283, 196, 19, 5, '#c9bfa4'); R(284, 197, 17, 3, '#b9ae92'); R(286, 198, 13, 1, '#3a3a3a');                // second bay
      R(286, 204, 13, 3, '#c9bfa4'); R(288, 205, 9, 1, '#3a3a3a'); R(296, 206, 2, 1, '#9e9478');                  // 3.5" floppy
      for (let y = 211; y < 220; y += 2) R(284, y, 17, 1, '#b9ae92');                                            // vents
      R(282, 222, 4, 2, '#8f866d'); R(299, 222, 4, 2, '#8f866d');                                                // feet
    }));

    // monitor (beige CRT) with sticky notes
    add(sprite(224, 98, 74, 64, () => {
      R(225, 100, 72, 58, '#d9d0b8'); R(225, 100, 72, 1, '#ece5d1'); R(296, 100, 1, 58, '#b9ae92');
      R(229, 104, 62, 46, '#b9ae92'); R(231, 105, 58, 44, '#3a3a3a');
      R(225, 152, 72, 6, '#cfc5aa'); for (let x = 231; x < 260; x += 3) R(x, 154, 2, 2, '#b2a787');
      R(283, 154, 6, 2, '#a59a7c'); P(292, 154, '#5be37a'); P(292, 155, '#3fb35c');
      R(250, 158, 22, 3, '#b9ae92'); R(246, 160, 30, 1, '#a59a7c');
      R(289, 101, 7, 6, '#ffe066'); R(289, 106, 7, 1, '#e6c84c'); R(291, 103, 3, 1, '#c99a2e');
      R(226, 102, 6, 5, '#ff9eb5'); R(227, 104, 3, 1, '#d86a88');
    }));
    // keyboard, mouse pad and mouse
    add(sprite(234, 155, 60, 8, () => {
      R(236, 156, 32, 4, '#d6d2c4'); R(236, 156, 32, 1, '#ece8dc');
      for (let x = 238; x < 266; x += 3) { P(x, 157, '#a9a493'); P(x + 1, 158, '#a9a493'); }
      R(270, 158, 14, 3, '#3a8f8a'); R(270, 158, 14, 1, '#4fa9a3');
    }));
    // mini desktop on the screen (no outline: it's glass)
    g = bg; OX = 0; OY = 0;
    for (let y = 0; y < SCREEN.h; y++) R(SCREEN.x, SCREEN.y + y, SCREEN.w, 1, SKY[Math.min(5, Math.floor(y / 5))]);
    for (let x = 0; x < SCREEN.w; x++) {
      const t1 = 25 + Math.round(Math.sin(x / 8 + 1) * 3), t2 = 30 + Math.round(Math.sin(x / 6 + 3) * 2);
      R(SCREEN.x + x, SCREEN.y + t1, 1, SCREEN.h - t1, '#79b462'); P(SCREEN.x + x, SCREEN.y + t1, '#a6d78e');
      R(SCREEN.x + x, SCREEN.y + t2, 1, SCREEN.h - t2, '#4f973c');
    }
    [0, 1, 2, 3, 4, 5].forEach(i => R(SCREEN.x + 2, SCREEN.y + 2 + i * 5, 3, 3, i === 0 || i === 5 ? '#ffffff' : '#f2c14e'));
    R(SCREEN.x + 37, SCREEN.y + 2, 15, 14, '#fbf6ea'); R(SCREEN.x + 37, SCREEN.y + 2, 15, 2, '#e8664a');
    ell(SCREEN.x + 40, SCREEN.y + 7, 1, 1, '#6b4a3e'); R(SCREEN.x + 43, SCREEN.y + 6, 7, 1, '#1d2433'); R(SCREEN.x + 43, SCREEN.y + 8, 5, 1, '#c44c32');
    R(SCREEN.x + 39, SCREEN.y + 11, 11, 1, '#a9b4c2'); R(SCREEN.x + 39, SCREEN.y + 13, 5, 1, '#2f5d8a');
    R(SCREEN.x, SCREEN.y + SCREEN.h - 3, SCREEN.w, 3, '#1f2a3c'); R(SCREEN.x + 1, SCREEN.y + SCREEN.h - 3, 6, 3, '#a6d78e');

    // coffee mug on Isla's left, fully on the desk
    add(sprite(172, 147, 16, 14, () => {
      R(173, 148, 9, 12, '#e8664a'); R(174, 149, 2, 10, '#f39a80'); R(180, 149, 2, 11, '#c44c32');
      R(173, 148, 9, 1, '#c44c32'); R(174, 148, 7, 1, '#4a2e1f');
      R(182, 151, 3, 1, '#e8664a'); R(184, 152, 1, 4, '#e8664a'); R(182, 156, 3, 1, '#e8664a');
    }));
  }

  /* ---------- Axel ---------- */
  const CREAM = '#f1e6cf', CREAM2 = '#dcc8a6', CREAM3 = '#c9b28b', CREAM_HI = '#fbf6ea';
  const PT1 = '#8b6a52', PT2 = '#5e4232', PT3 = '#3e2a20', EYE = '#5fb2ec', EYE2 = '#3d8fd4';

  // a paw swipe like a real cat: lift and watch, one fast bat, a second pat, then lower
  function swipe(t, t0) {
    const u = t - t0;
    if (u < 0 || u > 1.7) return null;
    let lift = 0, reach = 0;
    if (u < .35) lift = easeOut(u / .35);
    else if (u < .6) lift = 1;
    else if (u < .72) { lift = 1; reach = easeOut((u - .6) / .12); }
    else if (u < .9) { lift = 1; reach = 1 - (u - .72) / .18 * .7; }
    else if (u < 1.0) { lift = 1; reach = .3 + .7 * easeOut((u - .9) / .1); }
    else if (u < 1.25) { lift = 1; reach = 1 - easeOut((u - 1.0) / .25); }
    else lift = 1 - ease(Math.min(1, (u - 1.25) / .35));
    return { lift, reach, focus: u > .1 && u < 1.4 };
  }
  const swipeAt = t => still ? null : (swipe(t, SWIPES[0]) || swipe(t, SWIPES[1]));

  // Axel is drawn at 90% size around the point where he sits, so everything scales together
  const AS = .9, AX = 313, AY = 160;
  const ax = x => Math.round(AX + (x - AX) * AS), ay = y => Math.round(AY + (y - AY) * AS), ar = r => Math.max(1, Math.round(r * AS));
  const aE = (x, y, rx, ry, c) => ell(ax(x), ay(y), ar(rx), ar(ry), c);
  const aS = (x0, y0, x1, y1, r, c) => seg(ax(x0), ay(y0), ax(x1), ay(y1), r, c);
  const aT = (a, b, c2, d, e2, f, col) => tri(ax(a), ay(b), ax(c2), ay(d), ax(e2), ay(f), col);
  const aP = (x, y, c) => P(ax(x), ay(y), c);

  function drawAxel(t, st) {
    const sw = swipeAt(st), focus = !!(sw && sw.focus);
    const hx = 309 - (focus ? 1 : 0), hy = 127 + (focus ? 1 : 0);
    const tw = still ? 0 : Math.sin(t * 3.1) * .8 + Math.sin(t * 7.3) * .3;          // tail tip twitch
    const tail = [[322, 158], [327, 155], [330, 150], [331, 145], [330 + tw, 140], [328 + tw * 1.6, 136]];
    tail.forEach(([x, y], i) => { if (i) aS(tail[i - 1][0], tail[i - 1][1], x, y, 2, i < 3 ? PT1 : i < 5 ? PT2 : PT3); });
    aE(313, 147, 12, 13, CREAM); aE(317, 150, 9, 10, CREAM2); aE(322, 154, 6, 6, CREAM3);   // body
    aE(309, 145, 7, 10, CREAM_HI); aE(308, 140, 5, 4, CREAM_HI);                             // fluffy chest
    for (const [x, y] of [[302, 140], [303, 146], [302, 151], [304, 136], [306, 134]]) aP(x, y, CREAM_HI);
    for (let y = 148; y < 159; y++) R(ax(311), ay(y), 4, 1, y < 152 ? CREAM2 : y < 155 ? PT1 : PT2);   // resting leg
    aE(313, 159, 2, 1, PT3);
    const S = [306, 147];                                                                      // batting leg
    const rest = { e: [305, 153], p: [305, 159] }, up = { e: [300, 145], p: [301, 139] }, out = { e: [296, 137], p: [287, 130] };
    let e = rest.e, p = rest.p;
    if (sw) {
      e = [lerp(rest.e[0], up.e[0], sw.lift), lerp(rest.e[1], up.e[1], sw.lift)];
      p = [lerp(rest.p[0], up.p[0], sw.lift), lerp(rest.p[1], up.p[1], sw.lift)];
      if (sw.reach > 0) { e = [lerp(e[0], out.e[0], sw.reach), lerp(e[1], out.e[1], sw.reach)]; p = [lerp(p[0], out.p[0], sw.reach), lerp(p[1], out.p[1], sw.reach)]; }
    }
    aS(S[0], S[1], e[0], e[1], 2, CREAM2); aS(e[0], e[1], p[0], p[1], 2, PT1);
    ell(ax(p[0]), ay(p[1]), 2, sw && sw.lift > .5 ? 2 : 1, PT3);
    if (sw && sw.reach > .6) { P(ax(p[0]) - 3, ay(p[1]) - 1, PT3); P(ax(p[0]) - 3, ay(p[1]) + 1, PT3); }
    aE(hx, hy + 2, 10, 5, CREAM); aE(hx, hy, 9, 8, CREAM);                                    // head
    for (const [x, y] of [[hx - 11, hy + 2], [hx + 11, hy + 2], [hx - 10, hy + 5], [hx + 10, hy + 5]]) aP(x, y, CREAM_HI);
    const ef = focus ? 1 : 0;                                                                   // ears, forward when focused
    aT(hx - 9, hy - 4, hx - 6 - ef, hy - 14, hx - 3, hy - 7, PT2); aT(hx - 7, hy - 5, hx - 6 - ef, hy - 11, hx - 4, hy - 7, '#d9998c');
    aT(hx + 3, hy - 7, hx + 6 - ef, hy - 14, hx + 9, hy - 4, PT2); aT(hx + 4, hy - 7, hx + 6 - ef, hy - 11, hx + 7, hy - 5, '#d9998c');
    aE(hx, hy + 2, 6, 5, PT1); aE(hx, hy + 3, 4, 3, PT2); aE(hx, hy + 3, 2, 2, PT3);          // seal-point mask
    R(ax(hx) - 1, ay(hy - 4), 3, 3, PT1);
    const blink = !focus && (t % 3.4) > 3.25, cx = ax(hx), cy = ay(hy);
    for (const ex of [cx - 4, cx + 2]) {
      if (blink) { R(ex, cy, 3, 1, PT3); continue; }
      R(ex, cy - 1, 3, 2, EYE); R(ex, cy - 1, 3, 1, EYE2);
      const px = ex + (focus ? 0 : 1);
      R(px, cy - 1, 1, 2, '#11131a'); if (focus) P(px + 1, cy - 1, '#11131a');
      P(ex + 2, cy - 1, '#ffffff');
    }
    const ny = ay(hy + 3);
    R(cx - 1, ny, 3, 1, '#2a1a14'); P(cx, ny + 1, '#2a1a14'); P(cx - 1, ny + 2, '#2a1a14'); P(cx + 1, ny + 2, '#2a1a14');
  }
  function whiskers(st) {
    const sw = swipeAt(st), f = sw && sw.focus ? 1 : 0;
    const hx = ax(309 - f), hy = ay(127 + f) + DY;
    ctx.fillStyle = 'rgba(255,250,240,.9)';
    for (const s2 of [-1, 1]) for (const d of [0, 2]) for (let i = 0; i < 5; i++)
      ctx.fillRect(hx + s2 * (6 + i), hy + 3 + d + (d ? Math.round(i / 3) : -Math.round(i / 4)), 1, 1);
  }

  /* ---------- Isla ---------- */
  const HAIR = '#1c1416', HAIR2 = '#2f211e', HAIR3 = '#46302a', HAIRTIP = '#5a3d31';
  const SKIN = '#e9bb98', SKIN_HI = '#f5d4b6', SKIN_LO = '#cf9a79';
  const TOP = '#34363e', TOP_HI = '#4b4e59', TOP_LO = '#25262c', GREY = '#8c9099', GREY_LO = '#71757e';

  // what Isla's hands are doing: typing, or moving the mouse (which moves the cursor Axel chases)
  function mousing(t) {
    let m = 0;
    for (const t0 of SWIPES) {
      const a = t0 - 1.3, b = t0 + 1.2;
      if (t > a - .3 && t < b + .3) m = Math.max(m, t < a ? (t - (a - .3)) / .3 : t > b ? 1 - (t - b) / .3 : 1);
    }
    return ease(clamp01(m));
  }
  // she glances at Axel after he bats at the cursor
  const glance = t => { for (const t0 of SWIPES) { const u = t - t0 - .9; if (u > 0 && u < 1.2) return Math.sin(u / 1.2 * Math.PI); } return 0; };

  function drawIsla(t, st, reach) {
    const c = 220;                                             // centre line of her back
    const on = st > 0;                                         // the desktop is up and she's working
    const m = on ? mousing(st) : 0, look = on && glance(st) > .5 ? 1 : 0;
    const k1 = on ? Math.floor(t * 7) % 2 : 0, k2 = on && Math.floor(t * 7 + .5) % 3 === 0 ? 1 : 0;
    // leaning toward the tower to press the power button: the upper body shifts right and down
    const ldx = Math.round(14 * reach), ldy = Math.round(12 * reach), ox0 = OX, oy0 = OY;
    OX -= ldx; OY -= ldy;
    // left arm: elbow out to the side, a short forearm to the keyboard
    seg(c - 12, 137, c - 16, 149, 2, TOP_LO); seg(c - 15, 151, 239 - ldx, 157 - ldy, 2, TOP);
    // shoulders and torso, lit on the screen side
    ell(c, 136, 14, 4, TOP);
    for (let y = 136; y < 167; y++) {
      const l = Math.round(c - 14 + (y - 136) * .16), r = Math.round(c + 14 - (y - 136) * .12);
      R(l, y, r - l, 1, TOP); R(l, y, 3, 1, TOP_LO); R(r - 4, y, 4, 1, TOP_HI);
      if (y % 2) for (let x = l + 4; x < r - 5; x += 3) P(x, y, '#2e3037');
    }
    R(c - 10, 165, 22, 6, GREY); R(c - 10, 169, 22, 2, GREY_LO); R(c + 9, 165, 3, 6, '#a3a7af');
    // right arm: short forearm to the keyboard or to the mouse
    const hand = [lerp(252, MOUSE[0] + (still ? 0 : Math.round(Math.sin(t * 5) * 1.5)), m), lerp(156, MOUSE[1] - 1, m)];
    const elbow = [lerp(c + 17, c + 20, m), lerp(149, 150, m)];
    if (reach < .02) {
      seg(c + 12, 138, elbow[0], elbow[1], 2, TOP_HI); seg(elbow[0], elbow[1], hand[0] - 3, hand[1], 2, TOP);
      seg(elbow[0], elbow[1] - 1, hand[0] - 4, hand[1] - 1, 0, TOP_HI);
    }
    // head (seen from behind and a little to the right): hair, then the cheek in lost profile
    const hx = c - 3, hy = 115;
    ell(hx, hy, 10, 11, HAIR);
    for (let y = hy - 3; y <= hy + 11; y++) {                 // cheek and jaw: a slim crescent (lost profile)
      const k = (y - (hy + 3)) / 8.5, bulge = Math.sqrt(Math.max(0, 1 - k * k));
      const edge = Math.round(hx + 8 + look + 2.1 * bulge), from = edge - Math.max(1, Math.round(1 + 1.6 * bulge));
      R(from, y, edge - from + 1, 1, SKIN); P(edge, y, SKIN_HI); P(from, y, SKIN_LO);
    }
    P(hx + 10 + look, hy + 3, SKIN_HI);                      // tip of the nose just past the cheek
    P(hx + 10 + look, hy - 1, '#1d1214'); P(hx + 11 + look, hy - 2, '#1d1214');   // eyelashes
    P(hx + 8 + look, hy + 4, '#eaa592');                     // a hint of blush
    R(hx + 4, hy + 12, 4, 4, SKIN_LO);                       // neck
    // curtain bang sweeping down the side of the face
    for (let y = hy - 9; y <= hy + 6; y++) {
      const w = y < hy - 2 ? 8 - Math.max(0, hy - 6 - y) : Math.max(2, 7 - (y - (hy - 2)));
      R(hx + 3, y, w, 1, HAIR);
    }
    for (let y = hy - 6; y <= hy + 4; y++) P(hx + 3 + Math.min(6, Math.max(2, 7 - Math.abs(y - hy + 1))), y, HAIR2);
    // long hair, 95% straight with a soft wave, falling over the shoulders and down the back
    const wave = y => Math.round(Math.sin(y / 13) * .6 + Math.sin(y / 23 + 1) * .5);
    for (let y = hy + 4; y < 166; y++) {
      const spill = y > 132 && y < 146 ? 2 : y >= 146 ? Math.max(0, 2 - ((y - 146) >> 2)) : 0;
      const l = hx - 10 - spill + wave(y) + (y > 156 ? (y - 156) >> 1 : 0);
      const r = (y < hy + 12 ? hx + 4 : hx + 9 + spill) + wave(y) - (y > 158 ? (y - 158) >> 1 : 0);
      R(l, y, r - l, 1, HAIR);
    }
    for (const [x0, y0, len] of [[-7, -6, 50], [-3, -9, 58], [1, -8, 54], [5, 6, 40], [-9, 10, 34]]) {   // strands following the wave
      for (let i = 0; i < len; i++) { const y = hy + y0 + i; if (i % 14 < 11) P(hx + x0 + wave(y), y, HAIR2); }
    }
    for (const [x0, y0, len] of [[-5, -8, 10], [-1, 4, 12], [3, 20, 10], [-6, 28, 8]]) for (let i = 0; i < len; i++) { const y = hy + y0 + i; P(hx + x0 + wave(y), y, HAIR3); }
    for (let x = hx - 6; x <= hx + 4; x++) P(x, hy - 9 + Math.round(Math.pow((x - hx + 1) / 5, 2) * 2), HAIR3);   // shine on the crown
    for (const [dx, dy] of [[-9, 164], [-6, 165], [-2, 166], [2, 165], [6, 164], [9, 162]]) { const x = hx + dx + wave(dy); P(x, dy, HAIRTIP); P(x, dy - 1, HAIR3); }
    OX = ox0; OY = oy0;
    // reaching down to the tower's power button
    if (reach >= .02) {
      const sh = [c + 12 + ldx, 138 + ldy], tip = [lerp(252, BTN[0] - 2, reach), lerp(156, BTN[1], reach)];
      const el = [lerp(c + 17, (sh[0] + tip[0]) / 2 + 4, reach), lerp(149, (sh[1] + tip[1]) / 2 + 6, reach)];
      seg(sh[0], sh[1], el[0], el[1], 2, TOP_HI); seg(el[0], el[1], tip[0] - 3, tip[1] - 1, 2, TOP);
      R(tip[0] - 3, tip[1] - 2, 5, 3, SKIN); P(tip[0] + 1, tip[1] - 1, SKIN_LO);
    }
    // legs: tall black boots below the seat (her skirt is hidden by the chair), seen from behind
    const ch = c - 1;
    const BOOT = '#1b1a1f', BOOT_HI = '#3a3842', BOOT_LO = '#0f0e12';
    for (const s of [-1, 1]) {
      const lx = ch + s * 8;
      for (let y = 190; y < 204; y++) {                                          // bare legs below the skirt
        const w = 4, x0 = lx - 2 + (s > 0 ? 0 : 1);                             // straight legs, no calf curve
        R(x0, y, w, 1, SKIN); P(s < 0 ? x0 : x0 + w - 1, y, SKIN_LO); P(s < 0 ? x0 + w - 1 : x0, y, SKIN_HI);
      }
      // black ankle boots, seen from behind: a slim shaft, the rounded heel of the foot, then a small heel
      const bx = lx - 2 + (s > 0 ? 0 : 1);
      for (let y = 203; y < 208; y++) { R(bx, y, 4, 1, BOOT); P(s < 0 ? bx : bx + 3, y, BOOT_LO); P(s < 0 ? bx + 2 : bx + 1, y, BOOT_HI); }
      R(bx - 1, 208, 6, 1, BOOT); P(bx - 1, 208, BOOT_LO); P(bx + 4, 208, BOOT_LO);
      R(bx, 209, 4, 1, BOOT_LO);
      R(bx + 1, 210, 2, 1, BOOT_LO);
    }
    // chair
    for (let y = 171; y < 193; y++) { const inset = y < 174 ? 174 - y : 0; R(ch - 16 + inset, y, 33 - inset * 2, 1, '#3b3f4a'); }
    R(ch - 13, 174, 27, 1, '#59606e'); R(ch - 12, 176, 25, 14, '#454b58'); R(ch, 176, 1, 14, '#3b3f4a');
    R(ch - 20, 193, 41, 4, '#2f333c'); R(ch - 20, 193, 41, 1, '#4a505e');
    R(ch - 2, 197, 4, 14, '#2a2d34'); R(ch - 1, 197, 1, 14, '#4a505e');
    R(ch - 17, 211, 35, 3, '#2a2d34');
    for (const x of [ch - 17, ch, ch + 17]) ell(x, 215, 2, 2, '#1d2027');
    // hands: the left one types, the right one types or holds the mouse
    R(237, 156 - k2, 5, 2, SKIN); P(241, 156 - k2, SKIN_LO); P(237, 157 - k2, SKIN_LO);
    if (reach >= .02) return;
    if (m > .5) {
      R(MOUSE[0] - 2 + (hand[0] - MOUSE[0]), MOUSE[1] - 1, 6, 3, '#ece8dc'); P(MOUSE[0] + (hand[0] - MOUSE[0]), MOUSE[1] - 1, '#a9a493');
      R(hand[0] - 3, hand[1] - 2, 6, 3, SKIN); P(hand[0] + 2, hand[1] - 1, SKIN_LO);
    } else {
      R(hand[0] - 3, hand[1] - 1 - k1, 6, 3, SKIN); P(hand[0] + 2, hand[1] - k1, SKIN_LO); P(hand[0] - 2, hand[1] - 1 - k1, SKIN_HI);
    }
  }
  // the mouse itself, when her hand isn't on it
  function drawMouse(st) {
    if (st > 0 && mousing(st) > .5) return;
    const x = MOUSE[0], y = MOUSE[1] + DY;
    ctx.fillStyle = LINE; ctx.fillRect(x - 3, y - 2, 8, 5);
    ctx.fillStyle = '#ece8dc'; ctx.fillRect(x - 2, y - 1, 6, 3);
    ctx.fillStyle = '#a9a493'; ctx.fillRect(x, y - 1, 1, 1);
  }

  // the cursor on the screen follows Isla's mouse: it wanders, slides toward Axel, darts away when he bats
  function cursorAt(t) {
    const home = [SCREEN.x + 22 + Math.sin(t * 1.3) * 8, SCREEN.y + 18 + Math.sin(t * 1.9) * 5];
    const edge = [SCREEN.x + SCREEN.w - 5, SCREEN.y + 24];
    for (const t0 of SWIPES) {
      const u = t - t0;
      if (u > -.9 && u < .62) return u < 0 ? [lerp(home[0], edge[0], ease((u + .9) / .9)), lerp(home[1], edge[1], ease((u + .9) / .9))] : edge;
      if (u >= .62 && u < 1.0) { const k = easeOut((u - .62) / .38); return [lerp(edge[0], home[0] - 10, k), lerp(edge[1], home[1] - 6, k)]; }
    }
    return home;
  }

  /* ---------- Frame ---------- */
  const clover = new Image(); clover.src = PIX.url('badge:clover');
  const powerReach = b => b < 0 ? 0 : b < .45 ? ease(b / .45) : b < .6 ? 1 : b < 1 ? 1 - ease((b - .6) / .4) : 0;

  // the monitor: dark until the PC is on, then the old CRT switch-on line, a boot screen, then the desktop
  function screenState(b) {
    const S = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(SCREEN.x + x, SCREEN.y + y + DY, w, h); };
    if (b >= BOOTED) return;
    if (b < 1) { S(0, 0, SCREEN.w, SCREEN.h, '#0e1116'); return; }
    if (b < 1.25) {
      S(0, 0, SCREEN.w, SCREEN.h, '#0e1116');
      const k = (b - 1) / .25, h = Math.max(1, Math.round(SCREEN.h * k * k)), w = Math.round(SCREEN.w * Math.min(1, k * 3));
      S((SCREEN.w - w) >> 1, (SCREEN.h - h) >> 1, w, h, '#e8f4ff');
      return;
    }
    S(0, 0, SCREEN.w, SCREEN.h, '#1f2a3c');
    if (clover.complete) ctx.drawImage(clover, SCREEN.x + SCREEN.w / 2 - 7, SCREEN.y + 10 + DY, 14, 14);
    const pr = clamp01((b - 1.45) / .5);
    S(15, 28, 24, 3, '#0e1522'); S(16, 29, Math.round(22 * pr), 1, '#a6d78e');
    if (b < 1.45) { ctx.fillStyle = `rgba(232,244,255,${1 - (b - 1.25) / .2})`; ctx.fillRect(SCREEN.x, SCREEN.y + DY, SCREEN.w, SCREEN.h); }
  }

  function frame(t, b) {
    const st = b - BOOTED;
    const light = b < .5 ? 0 : clamp01((b - .5) / 1.2);           // the room lights come up as the PC starts                                      // story time: seconds since the desktop came up
    g = ctx; OX = 0; OY = 0;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(shell, 0, 0);
    ctx.drawImage(paneSky, 0, DY);
    drawWindowLife(t);
    ctx.drawImage(back, 0, DY);
    screenState(b);
    if (b < 1) { ctx.fillStyle = '#7d7560'; ctx.fillRect(292, 154 + DY, 1, 2); }               // monitor light off
    if (b < .5) { ctx.fillStyle = '#8f8a78'; ctx.fillRect(285, 182 + DY, 1, 1); ctx.fillRect(285, 185 + DY, 1, 1); }   // tower lights off
    else if (b < 7 && Math.random() < .5) { ctx.fillStyle = '#8f8a78'; ctx.fillRect(285, 185 + DY, 1, 1); }           // disk light flickers
    if (b >= .45 && b < .65) { ctx.fillStyle = '#9e9478'; ctx.fillRect(BTN[0] - 1, BTN[1] - 1 + DY, 3, 3); }          // button pressed in
    if (b >= BOOTED) {
      const [cx0, cy0] = cursorAt(st), cx = Math.round(cx0), cy = Math.round(cy0) + DY;
      ['k....', 'kk...', 'kwk..', 'kwwk.', 'kwwwk', 'kwkk.', 'kk...'].forEach((row, i) => [...row].forEach((ch, j) => {
        if (ch === '.') return; ctx.fillStyle = ch === 'k' ? '#1d2433' : '#ffffff'; ctx.fillRect(cx + j, cy + i, 1, 1);
      }));
    }
    ctx.fillStyle = 'rgba(255,255,255,.10)';                  // screen glare
    ctx.beginPath(); ctx.moveTo(SCREEN.x + 4, SCREEN.y + DY); ctx.lineTo(SCREEN.x + 18, SCREEN.y + DY); ctx.lineTo(SCREEN.x + 6, SCREEN.y + 22 + DY); ctx.lineTo(SCREEN.x, SCREEN.y + 22 + DY); ctx.fill();
    for (let k = 0; k < 8; k++) {                             // more steam from the mug
      const ph = (t * .5 + k / 8) % 1, a = (1 - ph) * .75;
      const x = Math.round(176 + (k % 3) * 2 + Math.sin(ph * 6 + k * 1.7) * 2.2), y = Math.round(145 - ph * 22 + DY);
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, 1, 2);
      if (ph < .5) ctx.fillRect(x + 1, y + 1, 1, 1);
    }
    drawMouse(st);
    const cat = sprite(282, 104, 60, 62, () => drawAxel(t, st), LINE, 'axel'); ctx.drawImage(cat.c, cat.x, cat.y + DY); whiskers(st);
    const is = sprite(190, 98, 112, 124, () => drawIsla(t, st, powerReach(b)), LINE, 'isla'); ctx.drawImage(is.c, is.x, is.y + DY);
    // before the power-on the room is dark: only the sunset window glows
    if (light < 1) {
      const d = 1 - light;
      ctx.fillStyle = `rgba(14,10,28,${.62 * d})`;
      ctx.fillRect(0, 0, W, PANE.y + DY); ctx.fillRect(0, PANE.y + PANE.h + DY, W, H);
      ctx.fillRect(0, PANE.y + DY, PANE.x, PANE.h); ctx.fillRect(PANE.x + PANE.w, PANE.y + DY, W, PANE.h);
      ctx.fillStyle = `rgba(14,10,28,${.18 * d})`; ctx.fillRect(PANE.x, PANE.y + DY, PANE.w, PANE.h);
      const wg = ctx.createRadialGradient(138, 120 + DY, 10, 138, 120 + DY, 140);      // sunset spill from the window
      wg.addColorStop(0, `rgba(255,140,90,${.22 * d})`); wg.addColorStop(1, 'rgba(255,140,90,0)');
      ctx.fillStyle = wg; ctx.fillRect(0, DY - 20, 300, 300);
    }
    for (const [x, y] of SCONCES) {                                  // soft, warm glow spreading from each side wall
      if (light <= 0) break;
      const sg = ctx.createRadialGradient(x, y - 4 + DY, 3, x, y - 4 + DY, 190);
      sg.addColorStop(0, `rgba(255,200,140,${.32 * light})`); sg.addColorStop(.1, `rgba(255,165,80,${.26 * light})`);
      sg.addColorStop(.45, `rgba(255,140,60,${.16 * light})`); sg.addColorStop(1, 'rgba(255,130,50,0)');
      ctx.fillStyle = sg; ctx.fillRect(x - 190, y - 194 + DY, 380, 380);
    }
    ctx.fillStyle = `rgba(255,140,60,${.07 * light})`; ctx.fillRect(0, 0, W, H);         // a cosy orange hue over the room
    if (b >= 1) {                                               // monitor glow, once it's on
      const gl = ctx.createRadialGradient(260, 127 + DY, 4, 260, 127 + DY, 70);
      gl.addColorStop(0, `rgba(170,215,255,${.16 * clamp01((b - 1) / .5)})`); gl.addColorStop(1, 'rgba(170,215,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(160, 50 + DY, 200, 160);
    }
    const vg = ctx.createRadialGradient(240, 130 + DY, 120, 240, 130 + DY, 330);     // vignette
    vg.addColorStop(0, 'rgba(40,20,30,0)'); vg.addColorStop(1, 'rgba(40,20,30,.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  /* ---------- Camera ---------- */
  const scale0 = () => portrait() ? innerWidth / 270 : Math.max(innerWidth / W, innerHeight / CORE);
  function camera(z) {
    const vw = innerWidth, vh = innerHeight, s0 = scale0();
    const f0x = portrait() ? 248 : 240, f0y = CORE / 2 + DY;
    const s1 = Math.max(vw / SCREEN.w, vh / SCREEN.h);
    const f1x = SCREEN.x + SCREEN.w / 2, f1y = SCREEN.y + SCREEN.h / 2 + DY;
    const e = ease(z), s = s0 * Math.pow(s1 / s0, e);
    const fx = lerp(f0x, f1x, e), fy = lerp(f0y, f1y, e);
    let tx = vw / 2 - fx * s, ty = vh / 2 - fy * s;
    tx = W * s >= vw ? Math.min(0, Math.max(vw - W * s, tx)) : (vw - W * s) / 2;
    ty = H * s >= vh ? Math.min(0, Math.max(vh - H * s, ty)) : (vh - H * s) / 2;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  }
  function setup() {
    H = Math.max(CORE, Math.ceil(innerHeight / scale0()) + 2);
    DY = Math.round((H - CORE) / 2);
    cv.width = W; cv.height = H;
    buildShell(); buildPane(); buildBack();
  }

  /* ---------- Timeline ---------- */
  // Before the press: the room waits, the screen is dark and a prompt asks the visitor to power on.
  // Their click or tap is the gesture browsers need for sound, and it's also Isla pressing the button.
  const prompt = document.getElementById('power');
  let start = null, bootAt = null, done = false, raf, replaying = false;
  const fired = new Set();
  const once = (key, fn) => { if (!fired.has(key)) { fired.add(key); fn(); } };
  const sfx = (...a) => window.SFX && window.SFX.play(...a);

  function tick(now) { try { tickInner(now); } catch (err) { bail(err); } }
  function tickInner(now) {
    if (done) return;
    if (start === null) start = now;
    const t = (now - start) / 1000;
    const b = bootAt === null ? -1 : (now - bootAt) / 1000;
    frame(still ? 0 : t, b);
    if (bootAt === null) { camera(0); raf = requestAnimationFrame(tick); return; }
    if (b >= .45) once('press', () => { sfx('power'); window.SFX && window.SFX.hdd(); });
    if (b >= BOOTED + .2) once('music', () => window.SFX && window.SFX.music());
    if (b >= BOOTED + SWIPES[0] + .62) once('meow', () => sfx('meow', { vol: .5 }));
    if (b >= BOOTED + SWIPES[1] + .62) once('meow2', () => sfx('purr', { vol: .45 }));
    let z = b < T_ZOOM ? 0 : Math.min(1, (b - T_ZOOM) / (T_ZOOM_END - T_ZOOM));
    if (replaying && b < BOOTED + 1.9) z = b < BOOTED + .4 ? 1 : 1 - (b - BOOTED - .4) / 1.5;   // replay: start inside the screen and pull back out
    camera(z);
    if (b >= T_ZOOM_END) box.classList.add('out');
    if (b >= T_END) { if (!replaying) window.track && window.track('intro_complete'); end(); return; }
    raf = requestAnimationFrame(tick);
  }
  function boot() {
    if (bootAt !== null || done) return;
    window.SFX && window.SFX.unlock();
    if (still) { finish(); return; }
    bootAt = performance.now();
    prompt.classList.add('gone');
    window.track && window.track('intro_power_on');
  }
  function finish(skipped) {
    if (done) return;
    if (skipped === true && window.track) window.track('intro_skip', { stage: bootAt === null ? 'before_power_on' : 'during_intro' });
    if (window.SFX) { window.SFX.unlock(); window.SFX.music(); }
    box.classList.add('out'); setTimeout(end, 420);
  }
  function end() { done = true; cancelAnimationFrame(raf); box.hidden = true; document.body.classList.remove('intro-on'); }
  function replay() {
    if (!done) return;
    done = false; replaying = true; start = null; fired.clear(); ['press', 'music'].forEach(k => fired.add(k));
    bootAt = performance.now() - BOOTED * 1000;                // the computer is already on
    box.hidden = false; box.classList.add('out');
    setup(); camera(1); frame(0, BOOTED);
    requestAnimationFrame(() => box.classList.remove('out'));  // fade in over the real desktop
    raf = requestAnimationFrame(tick);
  }
  window.IslaIntro = { replay };

  document.getElementById('skip').addEventListener('click', e => { e.stopPropagation(); finish(true); });
  box.addEventListener('click', boot);
  addEventListener('keydown', e => {
    if (done) return;
    if (e.key === 'Escape') { e.preventDefault(); finish(true); return; }
    if (bootAt === null && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); boot(); }
  });
  let rt;
  addEventListener('resize', () => { if (done) return; clearTimeout(rt); rt = setTimeout(() => { setup(); camera(0); }, 120); });

  // Safety net: if a phone can't draw the scene (for example when it is out of canvas memory), skip straight
  // to the desktop rather than leaving the visitor on an empty screen.
  function bail(err) {
    if (done) return;
    if (window.track) window.track('intro_error', { message: String(err && err.message || err).slice(0, 90) });
    box.classList.add('out'); end();
  }
  document.body.classList.add('intro-on');
  try { if (!ctx) throw new Error('no 2d context'); setup(); camera(0); frame(0, -1); } catch (err) { bail(err); }
  const img = new Image();
  img.onload = () => { painting = img; buildBack(); };
  img.src = 'assets/img/painting.png';
  raf = requestAnimationFrame(tick);
})();
