/* Sound: soft mechanical clicks, two cat sounds, the hard drive at power-on, and a very quiet lo-fi loop.
   Files live in assets/audio (Kenney "Interface Sounds", CC0; Pixabay sounds and music, Pixabay licence).
   Browsers only allow sound after a click or key press, so nothing can play before the visitor powers on.
   Both effects and music can be switched off in the taskbar; the choice is remembered. */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  const $ = s => document.querySelector(s);
  const FILES = ['click', 'open', 'close', 'tick', 'toggle', 'power', 'hdd', 'meow', 'purr', 'lofi'];
  const LEVEL = { click: .35, open: .4, close: .35, tick: .3, toggle: .35, power: .4, hdd: .5, meow: .5, purr: .5 };
  const MUSIC_LEVEL = 1;      // the quietness is built into the files themselves (lofi-quiet); the start-up sound is played at half level
  const SRC = { hdd: 'startup', lofi: 'lofi-quiet' };
  const store = {
    get(k, d) { try { const v = localStorage.getItem('islaos-' + k); return v === null ? d : v === '1'; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('islaos-' + k, v ? '1' : '0'); } catch { /* private mode */ } }
  };
  let sfxOn = store.get('sfx', true), musicOn = store.get('music2', true);
  let ac = null, sfxBus, musicBus, musicSrc = null;
  const raw = {}, buf = {};

  // fetch the files right away (no sound yet); they are decoded once the visitor has clicked
  const ver = (document.querySelector('script[src*="audio.js"]')?.src.split('?')[1]) || '';
  FILES.forEach(n => { raw[n] = fetch(`assets/audio/${SRC[n] || n}.mp3${ver ? '?' + ver : ''}`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); });

  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    sfxBus = ac.createGain(); sfxBus.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(ac.destination);
    FILES.forEach(n => raw[n].then(ab => ab && ac.decodeAudioData(ab.slice(0)).then(b => { buf[n] = b; }).catch(() => {})));
  }
  const ready = n => new Promise(res => {
    const t0 = performance.now();
    (function wait() { if (buf[n]) res(buf[n]); else if (performance.now() - t0 < 4000) setTimeout(wait, 40); else res(null); })();
  });

  function play(name, { vol = 1, rate = 1, delay = 0 } = {}) {
    if (!sfxOn || !ac) return;
    const go = b => {
      if (!b) return;
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = b; src.playbackRate.value = rate; g.gain.value = (LEVEL[name] || .4) * vol;
      src.connect(g); g.connect(sfxBus); src.start(ac.currentTime + delay);
    };
    if (buf[name]) go(buf[name]); else if (name === 'power' || name === 'hdd') ready(name).then(go);
  }
  const hdd = () => play('hdd');

  function startMusic() {
    if (!ac || !musicOn || musicSrc) return;
    ready('lofi').then(b => {
      if (!b || musicSrc || !musicOn) return;
      musicSrc = ac.createBufferSource(); musicSrc.buffer = b; musicSrc.loop = true;
      musicSrc.connect(musicBus); musicSrc.start();
      musicBus.gain.cancelScheduledValues(ac.currentTime);
      musicBus.gain.setValueAtTime(0, ac.currentTime);
      musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL, ac.currentTime + 4);      // slow fade in
    });
  }
  function stopMusic() {
    if (!ac || !musicSrc) return;
    const s = musicSrc; musicSrc = null;
    musicBus.gain.cancelScheduledValues(ac.currentTime);
    musicBus.gain.setValueAtTime(musicBus.gain.value, ac.currentTime);
    musicBus.gain.linearRampToValueAtTime(0, ac.currentTime + 1);
    setTimeout(() => { try { s.stop(); } catch { /* already stopped */ } }, 1100);
  }

  /* ---------- Taskbar toggles ---------- */
  const bar = $('#taskbar'), clock = $('#clock');
  const mk = (id, icon, label) => {
    const b = document.createElement('button');
    b.id = id; b.type = 'button'; b.className = 'tray'; b.setAttribute('aria-label', label);
    b.innerHTML = `<img src="${PIX.url('badge:' + icon)}" alt="">`;
    bar.insertBefore(b, clock); return b;
  };
  const sfxBtn = mk('sfx-btn', 'speaker', 'Sound effects'), musBtn = mk('music-btn', 'note', 'Music');
  function paint() {
    sfxBtn.setAttribute('aria-pressed', sfxOn); sfxBtn.title = sfxOn ? 'Sound effects: on' : 'Sound effects: off';
    musBtn.setAttribute('aria-pressed', musicOn); musBtn.title = musicOn ? 'Music: on' : 'Music: off';
  }
  sfxBtn.addEventListener('click', () => { sfxOn = !sfxOn; store.set('sfx', sfxOn); paint(); play('toggle'); });
  musBtn.addEventListener('click', () => { musicOn = !musicOn; store.set('music2', musicOn); paint(); play('toggle'); musicOn ? startMusic() : stopMusic(); });
  paint();

  /* ---------- Clicks on the desktop ---------- */
  document.addEventListener('click', e => {
    unlock();
    if (e.target.closest('#sfx-btn, #music-btn, #intro')) return;
    if (e.target.closest('[data-act="close"]')) return play('close');
    if (e.target.closest('[data-act="min"], [data-act="max"]')) return play('tick');
    if (e.target.closest('[data-open]')) return play('open');
    if (e.target.closest('button, a, .task')) return play('click');
  }, true);
  addEventListener('keydown', unlock);

  window.SFX = { play, unlock, hdd, music: startMusic };
})();
