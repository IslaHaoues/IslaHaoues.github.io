/* Google Analytics 4 with consent mode.
   Until a visitor answers, analytics cookies stay off and GA4 only receives anonymous, cookieless pings.
   A small note asks once (after the intro); the answer is remembered in this browser.
   window.track(name, params) sends one event; the site calls it for the moments worth measuring. */
(function () {   // own function scope: Safari 16 lets same-named functions in plain { } blocks collide across files
  const ID = 'G-78R2LN7KL2';
  const KEY = 'islaos-consent';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  const answer = read();
  gtag('consent', 'default', {
    analytics_storage: answer === 'granted' ? 'granted' : 'denied',
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });
  gtag('js', new Date());
  gtag('config', ID);
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.append(s);

  window.track = (name, params = {}) => { try { gtag('event', name, params); } catch { /* blocked */ } };

  /* What gets measured */
  // every window opened (project, job, certificate, CV...)
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => {
    if (n.classList && n.classList.contains('win')) window.track('window_open', { window_id: n.dataset.id });
  }))).observe(document.getElementById('windows'), { childList: true });
  // CV opened or downloaded, links out to GitHub, LinkedIn and demos
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.endsWith('.pdf')) window.track(a.hasAttribute('download') ? 'cv_download' : 'cv_open');
    else if (href.startsWith('mailto:')) window.track('contact_email');
  }, true);

  /* The consent note, shown once the intro is out of the way */
  if (answer === null) {
    const note = document.createElement('div');
    note.id = 'consent';
    note.setAttribute('role', 'dialog'); note.setAttribute('aria-label', 'Analytics cookies');
    note.innerHTML = `<p>This site counts visits with Google Analytics. Allow analytics cookies?</p>
      <p class="links"><button class="btn small" type="button" data-c="granted">Allow</button><button class="btn small ghost" type="button" data-c="denied">No thanks</button></p>`;
    note.hidden = true;
    document.body.append(note);
    note.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      const v = b.dataset.c; save(v);
      gtag('consent', 'update', { analytics_storage: v });
      note.remove();
    });
    const intro = document.getElementById('intro');
    const show = () => { if (!intro || intro.hidden) { note.hidden = false; return true; } return false; };
    if (!show()) new MutationObserver((_, o) => { if (show()) o.disconnect(); }).observe(intro, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
