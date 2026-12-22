(function () {
  function start() {
    var host = document.getElementById('heroBg');
    if (!host) return setTimeout(start, 100);
    if (host.firstChild) return;
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    var glow = document.createElement('div');
    glow.setAttribute('aria-hidden', 'true');
    glow.style.cssText = 'position:absolute;left:0;top:0;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,rgba(242,240,236,0.09),rgba(242,240,236,0.03) 55%,rgba(242,240,236,0));will-change:transform';
    host.appendChild(cv); host.appendChild(glow);
    var x = cv.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, dpr = 1, P = [], t = 0, mx = -9999, my = -9999, gx = 0, gy = 0, visible = true;

    function seed() {
      var n = Math.round(Math.min(1600, (W * H) / 900));
      P = [];
      for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, l: Math.random() * 400, s: 0.4 + Math.random() * 0.8 });
    }
    function size() {
      var r = host.getBoundingClientRect();
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = W * dpr; cv.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.fillStyle = '#050504'; x.fillRect(0, 0, W, H);
      gx = W * 0.5; gy = H * 0.45;
      seed();
    }
    function field(px, py) {
      return Math.sin(px * 0.0016 + t * 0.00021) * 1.7 + Math.cos(py * 0.0021 - t * 0.00017) * 1.7 + Math.sin((px + py) * 0.0009 + t * 0.0001) * 1.2;
    }
    function step(dt) {
      t += dt;
      // soft trail fade
      x.fillStyle = 'rgba(5,5,4,0.09)'; x.fillRect(0, 0, W, H);
      // slow glow that drifts toward the pointer
      var tx = mx > -999 ? mx : W * (0.5 + 0.18 * Math.sin(t * 0.00012));
      var ty = my > -999 ? my : H * (0.45 + 0.1 * Math.cos(t * 0.0001));
      gx += (tx - gx) * 0.02; gy += (ty - gy) * 0.02;
      glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
      x.fillStyle = 'rgba(242,240,236,0.55)';
      for (var i = 0; i < P.length; i++) {
        var p = P[i], a = field(p.x, p.y), vx = Math.cos(a) * p.s, vy = Math.sin(a) * p.s;
        var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 26000) { var f = (1 - d2 / 26000) * 1.1, d = Math.sqrt(d2) || 1; vx += (-dy / d) * f + (dx / d) * f * 0.35; vy += (dx / d) * f + (dy / d) * f * 0.35; }
        p.x += vx * dt * 0.06; p.y += vy * dt * 0.06; p.l -= dt * 0.06;
        if (p.l < 0 || p.x < -5 || p.x > W + 5 || p.y < -5 || p.y > H + 5) { p.x = Math.random() * W; p.y = Math.random() * H; p.l = 200 + Math.random() * 400; continue; }
        x.fillRect(p.x, p.y, 1, 1);
      }
    }
    var last = 0;
    function frame(now) {
      var dt = last ? Math.min(40, now - last) : 16; last = now;
      if (visible && !document.hidden) step(dt);
      requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', function () { size(); if (reduce) for (var i = 0; i < 260; i++) step(16); });
    var sec = host.parentNode;
    sec.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    sec.addEventListener('pointerleave', function () { mx = my = -9999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(host);
    if (reduce) { for (var i = 0; i < 260; i++) step(16); }
    else requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
