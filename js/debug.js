/* Diagnostics, only when the address ends in ?debug: shows what this browser loaded and whether the intro drew.
   Used to track down a device-specific problem; normal visitors never see it. */
(function () {
  if (!/[?&]debug/.test(location.search)) return;
  var errs = [];
  window.addEventListener('error', function (e) { errs.push((e.message || 'error') + ' @ ' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { errs.push('promise: ' + (e.reason && e.reason.message || e.reason)); });
  function report() {
    var cv = document.getElementById('scene'), lines = [];
    var tag = document.querySelector('script[src*="intro.js"]');
    lines.push('build: ' + (tag ? tag.getAttribute('src').split('v=')[1] : '?'));
    lines.push('browser: ' + navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''));
    lines.push('screen: ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio + 'x');
    if (cv) {
      lines.push('scene canvas: ' + cv.width + 'x' + cv.height + ', css ' + cv.style.width + ' x ' + cv.style.height);
      lines.push('transform: ' + cv.style.transform);
      try {
        var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, painted = 0;
        for (var i = 3; i < d.length; i += 400) if (d[i] > 0) painted++;
        lines.push('painted samples: ' + painted + ' of ' + Math.floor(d.length / 400));
      } catch (e) { lines.push('read canvas failed: ' + e.message); }
      var r = cv.getBoundingClientRect();
      lines.push('on screen at: ' + Math.round(r.left) + ',' + Math.round(r.top) + ' size ' + Math.round(r.width) + 'x' + Math.round(r.height));
    } else lines.push('no scene canvas');
    lines.push('errors: ' + (errs.length ? errs.join(' | ') : 'none'));
    var box = document.createElement('pre');
    box.textContent = lines.join('\n');
    box.style.cssText = 'position:fixed;left:6px;right:6px;top:6px;z-index:99999;margin:0;padding:10px;background:#fff;color:#000;font:12px/1.35 monospace;white-space:pre-wrap;border:2px solid #000;max-height:60vh;overflow:auto';
    document.body.appendChild(box);
  }
  window.addEventListener('load', function () { setTimeout(report, 2500); });
})();
