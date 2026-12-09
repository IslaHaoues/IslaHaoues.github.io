/* IslaOS window manager: icons, windows, taskbar, start menu and links (#id). */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  const $ = (s, r = document) => r.querySelector(s);
  const ITEMS = window.ITEMS;
  const layer = $('#windows'), tasks = $('#tasks');
  const wins = new Map();
  let z = 10, cascade = 0;
  const phone = () => matchMedia('(max-width: 720px)').matches;
  const TB = 52;

  /* ---------- Icons ---------- */
  const pic = it => it.badge || it.logo || PIX.url(it.icon);
  function iconBtn(id) {
    const it = ITEMS[id];
    return `<button class="icon" type="button" data-open="${id}">
      <img class="${it.badge ? 'badge' : it.logo ? 'logo' : ''}" src="${pic(it)}" alt=""><span class="lb">${it.label || it.title}</span></button>`;
  }
  function folderBody(it) {
    const groups = it.groups || [{ items: it.items }];
    return groups.map(g => `<div class="fgroup">${g.title ? `<h4>${g.title}</h4>` : ''}
      <div class="fgrid">${g.items.map(iconBtn).join('')}</div></div>`).join('')
      ;
  }

  /* ---------- Windows ---------- */
  function openWin(id) {
    const it = ITEMS[id];
    if (!it) return;
    closeMenu();
    if (wins.has(id)) { const w = wins.get(id); w.classList.remove('min'); focus(w); return; }

    const w = document.createElement('section');
    w.className = 'win';
    w.dataset.id = id;
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', it.title);
    w.innerHTML = `
      <header class="bar"><img src="${it.logo ? PIX.url(it.icon || 'page+case') : pic(it)}" alt=""><h2>${it.title}</h2>
        <button class="wb" type="button" data-act="min" aria-label="Minimize">_</button>
        <button class="wb mx" type="button" data-act="max" aria-label="Maximize">□</button>
        <button class="wb x" type="button" data-act="close" aria-label="Close">×</button></header>
      <div class="wbody" tabindex="-1">${it.kind === 'folder' ? folderBody(it) : it.html}</div>
      ${it.kind === 'folder' ? `<p class="status">${(it.groups || [{ items: it.items }]).reduce((a, g) => a + g.items.length, 0)} items</p>` : ''}`;
    w.querySelectorAll('img[data-px]').forEach(im => { im.src = PIX.url(im.dataset.px); });

    const W = Math.min(it.w || 560, innerWidth - 24);
    w.style.width = W + 'px';
    const x0 = innerWidth > 900 ? $('#icons').getBoundingClientRect().right + 16 : 12;
    w.style.left = clamp(x0 + cascade * 32, 8, innerWidth - W - 8) + 'px';
    const top = clamp(20 + cascade * 30, 8, innerHeight - TB - 260);
    w.style.top = top + 'px';
    if (innerWidth > 720) w.style.maxHeight = (innerHeight - TB - top - 14) + 'px';   // never runs past the taskbar; the inside scrolls instead
    cascade = (cascade + 1) % 7;

    layer.append(w);
    wins.set(id, w);
    addTask(id, it);
    drag(w);
    focus(w);
    w.querySelector('.wbody').focus({ preventScroll: true });
  }

  function focus(w) {
    w.style.zIndex = ++z;
    wins.forEach(x => x.classList.toggle('active', x === w));
    tasks.querySelectorAll('.task').forEach(t => t.classList.toggle('on', t.dataset.id === w.dataset.id));
    setHash(w.dataset.id);
  }

  function topWin() {
    let best = null;
    wins.forEach(w => { if (!w.classList.contains('min') && (!best || +w.style.zIndex > +best.style.zIndex)) best = w; });
    return best;
  }

  function closeWin(id) {
    const w = wins.get(id);
    if (!w) return;
    w.remove();
    wins.delete(id);
    tasks.querySelector(`.task[data-id="${id}"]`)?.remove();
    afterHide();
  }

  function minWin(id) {
    wins.get(id)?.classList.add('min');
    afterHide();
  }

  function afterHide() {
    const t = topWin();
    if (t) focus(t);
    else { tasks.querySelectorAll('.task').forEach(x => x.classList.remove('on')); setHash(''); }
  }

  function addTask(id, it) {
    const b = document.createElement('button');
    b.className = 'task';
    b.type = 'button';
    b.dataset.id = id;
    b.innerHTML = `<img src="${it.logo ? PIX.url(it.icon || 'page+case') : pic(it)}" alt="">${it.label || it.title}`;
    tasks.append(b);
    b.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }

  /* ---------- Dragging ---------- */
  function drag(w) {
    const bar = w.querySelector('.bar');
    let sx, sy, ox, oy, on = false;
    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('.wb') || phone() || w.classList.contains('max') || e.button !== 0) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop;
      bar.setPointerCapture(e.pointerId);
      bar.style.cursor = 'grabbing';
      focus(w);
    });
    bar.addEventListener('pointermove', e => {
      if (!on) return;
      w.style.left = clamp(ox + e.clientX - sx, 80 - w.offsetWidth, innerWidth - 80) + 'px';
      w.style.top = clamp(oy + e.clientY - sy, 0, innerHeight - TB - 40) + 'px';
    });
    const stop = () => { on = false; bar.style.cursor = ''; };
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
    bar.addEventListener('dblclick', e => { if (!e.target.closest('.wb') && !phone()) w.classList.toggle('max'); });
  }

  /* ---------- Links between windows (#id) ---------- */
  function setHash(id) {
    const want = id ? '#' + id : '';
    if (location.hash === want) return;
    try { history.replaceState(null, '', want || location.pathname + location.search); }
    catch { /* some frames refuse; links still work */ }
  }
  addEventListener('hashchange', () => openWin(location.hash.slice(1)));

  /* ---------- Clicks ---------- */
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-open]');
    if (opener) { e.preventDefault(); openWin(opener.dataset.open); return; }

    const act = e.target.closest('[data-act]');
    if (act) {
      const id = act.closest('.win').dataset.id;
      if (act.dataset.act === 'close') closeWin(id);
      else if (act.dataset.act === 'min') minWin(id);
      else act.closest('.win').classList.toggle('max');
      return;
    }

    const task = e.target.closest('.task');
    if (task) {
      const w = wins.get(task.dataset.id);
      if (w.classList.contains('active') && !w.classList.contains('min')) minWin(task.dataset.id);
      else { w.classList.remove('min'); focus(w); }
      return;
    }

    const copy = e.target.closest('[data-copy]');
    if (copy) {
      navigator.clipboard?.writeText(copy.dataset.copy)
        .then(() => toast('Email copied'))
        .catch(() => toast(copy.dataset.copy));
      return;
    }

    if (e.target.closest('#start')) { $('#startmenu').hidden ? openMenu() : closeMenu(); return; }
    if (!e.target.closest('#startmenu')) closeMenu();
  });

  layer.addEventListener('pointerdown', e => {
    const w = e.target.closest('.win');
    if (w && !w.classList.contains('active')) focus(w);
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('intro') && !document.getElementById('intro').hidden) return;
    if (!$('#startmenu').hidden) { closeMenu(); $('#start').focus(); return; }
    const t = topWin();
    if (t) closeWin(t.dataset.id);
  });

  /* ---------- Start menu ---------- */
  const MENU = ['about', 'projects', 'experience', 'education', 'certificates', 'cv', 'contact', 'special'];
  $('#sm-items').innerHTML = MENU.map(id => {
    const it = ITEMS[id];
    return `<button type="button" data-open="${id}"><img src="${pic(it)}" alt="">${it.title}</button>`;
  }).join('');
  function openMenu() { $('#startmenu').hidden = false; $('#start').setAttribute('aria-expanded', 'true'); $('#sm-items button').focus(); }
  function closeMenu() { $('#startmenu').hidden = true; $('#start').setAttribute('aria-expanded', 'false'); }

  /* ---------- Small things ---------- */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  let tt;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('on'), 1800);
  }
  function tick() { $('#clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

  addEventListener('resize', () => wins.forEach(w => {
    w.style.left = clamp(w.offsetLeft, 80 - w.offsetWidth, innerWidth - 80) + 'px';
    w.style.top = clamp(w.offsetTop, 0, innerHeight - TB - 40) + 'px';
  }));

  /* ---------- Start up ---------- */
  $('#icons').innerHTML = window.DESK.concat('special').map(iconBtn).join('');
  $('#start-ic').src = PIX.url('badge:clover');
  tick(); setInterval(tick, 15000);
  PIX.wallpaper($('#wall'));
  if (location.hash.length > 1) openWin(location.hash.slice(1));
})();
