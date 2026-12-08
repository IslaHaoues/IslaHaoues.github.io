/* Sound: small synthesized effects and an optional lo-fi chiptune loop, all made in the browser (no audio files).
   Browsers only allow sound after the visitor clicks or presses a key, so nothing plays before that.
   Effects are on by default; music is off until the visitor turns it on. Both toggles live in the taskbar. */
{
  const $ = s => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('islaos-' + k); return v === null ? d : v === '1'; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('islaos-' + k, v ? '1' : '0'); } catch { /* private mode */ } }
  };
  let sfxOn = store.get('sfx', true), musicOn = store.get('music', false);
  let ac = null, master, sfxBus, musicBus;

  function ensure() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.gain.value = .35; sfxBus.connect(master);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;   // warm, lo-fi top end
    musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(lp); lp.connect(master);
    return true;
  }

  /* ---------- Effects ---------- */
  function tone(freq, t0, dur, type = 'square', vol = .5, bus = sfxBus, slideTo) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + dur + .02);
  }
  function noise(t0, dur, vol, from, to) {
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t0); f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus); src.start(t0);
  }
  const SFX = {
    click: t => tone(1320, t, .03, 'square', .25),
    open: t => { tone(660, t, .06, 'square', .3); tone(990, t + .055, .09, 'square', .3); },
    close: t => { tone(880, t, .05, 'square', .28); tone(520, t + .05, .08, 'square', .28); },
    min: t => tone(700, t, .08, 'triangle', .4, sfxBus, 350),
    swipe: t => { noise(t, .18, .6, 600, 3500); tone(1800, t + .1, .05, 'square', .15); },
    sparkle: t => [1047, 1319, 1568, 2093, 1568, 2093].forEach((f, i) => tone(f, t + i * .07, .12, 'triangle', .3)),
    meow: t => { tone(560, t, .38, 'sawtooth', .18, sfxBus, 820); tone(840, t + .2, .3, 'triangle', .12, sfxBus, 520); },
    toggle: t => { tone(523, t, .05, 'square', .25); tone(784, t + .05, .07, 'square', .25); }
  };
  function play(name) {
    if (!sfxOn || !SFX[name] || !ensure()) return;
    SFX[name](ac.currentTime + .005);
  }

  /* ---------- Music: a gentle four-chord chiptune loop ---------- */
  const BPM = 78, STEP = 60 / BPM / 2;                     // eighth notes
  const CHORDS = [                                         // Fmaj7, Em7, Dm7, Cmaj7 (MIDI notes)
    { bass: 41, notes: [65, 69, 72, 76] }, { bass: 40, notes: [64, 67, 71, 74] },
    { bass: 38, notes: [62, 65, 69, 72] }, { bass: 36, notes: [60, 64, 67, 71] }
  ];
  const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
  const MELODY = [null, 76, null, 74, 72, null, 69, null, null, 74, null, 72, 71, null, 67, null,
                  null, 72, null, 74, 76, null, 79, null, 77, null, 76, null, 72, null, null, null];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let step = 0, nextAt = 0, timer = null;
  function schedule() {
    while (nextAt < ac.currentTime + .25) {
      const bar = Math.floor(step / 8) % 4, s = step % 8, ch = CHORDS[bar];
      if (s === 0 || s === 4) tone(hz(ch.bass), nextAt, STEP * 3.6, 'triangle', .55, musicBus);
      tone(hz(ch.notes[ARP[s]]), nextAt, STEP * .9, 'square', .07, musicBus);
      const m = MELODY[step % 32];
      if (m && (Math.floor(step / 32) % 2 === 1)) tone(hz(m), nextAt, STEP * 1.8, 'triangle', .16, musicBus);
      if (s % 2 === 1) noise(nextAt, .03, .05, 7000, 9000);   // soft hi-hat
      step++; nextAt += STEP;
    }
  }
  function startMusic() {
    if (!ensure() || timer) return;
    nextAt = ac.currentTime + .1;
    musicBus.gain.cancelScheduledValues(ac.currentTime);
    musicBus.gain.setTargetAtTime(1, ac.currentTime, .6);
    timer = setInterval(schedule, 60); schedule();
  }
  function stopMusic() {
    if (!ac || !timer) return;
    musicBus.gain.setTargetAtTime(0, ac.currentTime, .25);
    const t = timer; timer = null; setTimeout(() => { if (!timer) clearInterval(t); }, 1200);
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
  musBtn.addEventListener('click', () => { musicOn = !musicOn; store.set('music', musicOn); paint(); musicOn ? startMusic() : stopMusic(); });
  paint();

  /* ---------- Hooks ---------- */
  document.addEventListener('click', e => {
    if (e.target.closest('#sfx-btn, #music-btn')) return;
    if (e.target.closest('[data-act="close"]')) return play('close');
    if (e.target.closest('[data-act="min"]')) return play('min');
    if (e.target.closest('[data-act="max"]')) return play('click');
    if (e.target.closest('[data-open]')) return play('open');
    if (e.target.closest('button, a, .task')) return play('click');
  }, true);
  // the first click or key anywhere unlocks audio; music resumes if the visitor left it on last time
  const unlock = () => { if (ensure() && musicOn) startMusic(); removeEventListener('pointerdown', unlock); removeEventListener('keydown', unlock); };
  addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);

  window.SFX = { play };
}
