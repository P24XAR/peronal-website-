(function () {
  var items = [
    ['774a5fbe253f1e40a7e5ddf7add8c91d.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['2151f26564f526897c89db470d03c816.jpg', 'Reception Table', 'reception-table.html'],
    ['71ca3005333bdf75f903c871744b5a49.jpg', 'DZNS HQ', 'dzns-hq.html'],
    ['5d86f2beff0bc8e30a3a8f052d2c9033.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['a3665f9b72d77412dacbe66d82a31f70.jpg', 'Reception Table', 'reception-table.html'],
    ['67603277e65a8383d21797e7b3b273d9.jpg', 'DZNS HQ', 'dzns-hq.html'],
    ['d5d514e068a8a91afefee4b25e8d3a0a.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['b219caa3dac5e2755b1842ea8d37e733.jpg', 'Reception Table', 'reception-table.html'],
    ['b4d131e42bd8caff5590598f42534510.jpg', 'DZNS HQ', 'dzns-hq.html'],
    ['f9eecdbb9800bbb6b1252fd64943e752.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['c25485594bd5a4d57bc48a7e180bd317.jpg', 'Reception Table', 'reception-table.html'],
    ['d48462256cc2d394d5196806cc8b4db0.jpg', 'DZNS HQ', 'dzns-hq.html']
  ];
  function start() {
    var orbit = document.getElementById('orbit'), ring = document.getElementById('ring');
    if (!orbit || !ring) return setTimeout(start, 100);
    if (ring.childNodes.length) return;
    var n = items.length, cards = [], R = 0, W = 0;
    items.forEach(function (it) {
      var c = document.createElement('div'); c.className = 'card';
      c.innerHTML = '<img src="img/' + it[0] + '" alt="' + it[1] + '" loading="lazy" draggable="false"><a href="' + it[2] + '" aria-label="Open ' + it[1] + '"></a><span class="lbl">' + it[1] + ' ↗</span>';
      ring.appendChild(c); cards.push(c);
    });
    function layout() {
      W = Math.max(140, Math.min(260, window.innerWidth * 0.2));
      var H = W * 1.25;
      R = Math.round((W * 1.15) / (2 * Math.tan(Math.PI / n)));
      cards.forEach(function (c, i) {
        c.style.width = W + 'px'; c.style.height = H + 'px';
        c.style.left = (-W / 2) + 'px'; c.style.top = (-H / 2) + 'px';
        c.style.transform = 'rotateY(' + (i * 360 / n) + 'deg) translateZ(' + R + 'px)';
      });
    }
    layout(); window.addEventListener('resize', layout);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var base = reduce ? 0 : -0.02, angle = 0, vel = base, drag = false, lastX = 0, moved = 0, last = 0, visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(orbit);
    function frame(t) {
      var dt = last ? Math.min(50, t - last) : 16; last = t;
      if (visible) {
        if (!drag) { vel += (base - vel) * 0.03; angle += vel * dt; }
        ring.style.transform = 'translateZ(' + (-R) + 'px) rotateX(-6deg) rotateY(' + angle + 'deg)';
        for (var i = 0; i < n; i++) {
          var f = Math.cos(((i * 360 / n) + angle) * Math.PI / 180);
          cards[i].style.opacity = (0.25 + 0.75 * Math.max(0, f)).toFixed(2);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    orbit.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; moved = 0; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); angle += dx * 0.25; vel = dx * 0.25 / 16; });
    window.addEventListener('pointerup', function () { drag = false; });
    window.addEventListener('pointercancel', function () { drag = false; });
    orbit.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
