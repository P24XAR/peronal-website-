(function () {
  var items = [
    ['774a5fbe253f1e40a7e5ddf7add8c91d.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['2151f26564f526897c89db470d03c816.jpg', 'Reception Table', 'reception-table.html'],
    ['71ca3005333bdf75f903c871744b5a49.jpg', 'DZNS HQ', 'dzns-hq.html'],
    ['d5d514e068a8a91afefee4b25e8d3a0a.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['a3665f9b72d77412dacbe66d82a31f70.jpg', 'Reception Table', 'reception-table.html'],
    ['67603277e65a8383d21797e7b3b273d9.jpg', 'DZNS HQ', 'dzns-hq.html']
  ];
  function start() {
    var root = document.getElementById('bh');
    if (!root) return setTimeout(start, 100);
    if (root.dataset.ready) return; root.dataset.ready = '1';
    var n = items.length, slides = [], lines = [];
    var track = document.createElement('div'); track.className = 'bh-track'; root.appendChild(track);
    items.forEach(function (it, i) {
      var a = document.createElement('a'); a.className = 'bh-s'; a.href = it[2]; a.setAttribute('aria-label', 'Open ' + it[1]);
      a.innerHTML = '<img src="img/' + it[0] + '" alt="" draggable="false" loading="lazy">';
      track.appendChild(a); slides.push(a);
    });
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), blurs = [];
    svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
    var defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs); root.appendChild(svg);
    var uid = 'bhb' + Math.random().toString(36).slice(2, 7);
    slides.forEach(function (sl, i) {
      var f = document.createElementNS(NS, 'filter'); f.setAttribute('id', uid + i);
      f.setAttribute('x', '-20%'); f.setAttribute('width', '140%');
      var g = document.createElementNS(NS, 'feGaussianBlur'); g.setAttribute('stdDeviation', '0 0');
      f.appendChild(g); defs.appendChild(f); blurs.push(g);
    });
    var title = document.createElement('div'); title.className = 'bh-t'; root.appendChild(title);
    var W = 0, H = 0, SW = 0, SH = 0;
    function size() { W = root.clientWidth; H = root.clientHeight; SW = Math.min(W * 0.5, 620); SH = SW / 1.85; if (W < 640) { SW = W * 0.54; SH = SW / 1.45; }
      slides.forEach(function (s) { s.style.width = SW + 'px'; s.style.height = SH + 'px'; s.style.marginLeft = (-SW / 2) + 'px'; s.style.marginTop = (-SH / 2) + 'px'; s.style.borderRadius = (SH / 2) + 'px'; });
}
    size(); window.addEventListener('resize', size);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var vel = 0, pos = 0, target = 0, last = 0, shown = -1, visible = true, hover = false, drag = null, moved = 0;
    function wrap(d) { return ((d % n) + n + n / 2) % n - n / 2; }
    function place(d, el, isLine, i) {
      var ad = Math.abs(d), sg = d < 0 ? -1 : 1;
      var edge = W * 0.5 + SW * (W < 640 ? 0.5 : 0.15);
      var x = sg * edge * (1 - Math.exp(-ad * 0.95));           // falls toward the horizon
      var sx = isLine ? 1 : Math.max(0.12, 1 - 0.62 * Math.min(ad, 1.5));
      var sp = Math.min(1, Math.abs(vel) * 9);            // 0 when still, 1 at full speed
      sx *= 1 + sp * 0.14;                                 // stretch along the motion
      var bl = sp * 14;
      if (bl > 0.4) { blurs[i].setAttribute('stdDeviation', bl.toFixed(1) + ' 0'); el.style.filter = 'url(#' + uid + i + ')'; }
      else if (el.style.filter) { el.style.filter = ''; }
      var sy = isLine ? 1 : 1 - 0.08 * Math.min(ad, 1.5);
      var ry = isLine ? -d * 10 : -sg * Math.min(ad, 1.4) * 38;
      var rz = isLine ? d * 3 : 0;
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) perspective(900px) rotateY(' + ry.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
      el.style.opacity = ad > 2.3 ? 0 : (isLine ? Math.max(0, 1 - ad * 0.35) : 1);
      el.style.zIndex = 10 - Math.round(ad * 2);
    }
    function frame(t) {
      var dt = last ? Math.min(50, t - last) : 16; last = t;
      if (visible) {
        var prev = pos;
        if (!drag) pos += (target - pos) * (1 - Math.exp(-dt / 140));
        vel += ((pos - prev) / dt * 16 - vel) * 0.35;
        slides.forEach(function (s, i) { place(wrap(i - pos), s, false, i); });
        var c = ((Math.round(pos) % n) + n) % n;
        if (c !== shown) { shown = c; title.classList.remove('in'); void title.offsetWidth; title.textContent = items[c][1]; title.classList.add('in'); }
        var ts = Math.min(1, Math.abs(vel) * 9); title.style.filter = ts > 0.05 ? 'blur(' + (ts * 6).toFixed(1) + 'px)' : '';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    if (!reduce) setInterval(function () { if (visible && !hover && !drag && !document.hidden) target += 1; }, 2100);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(root);
    root.addEventListener('pointerenter', function () { hover = true; });
    root.addEventListener('pointerleave', function () { hover = false; });
    root.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, p: pos }; moved = 0; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); pos = drag.p - dx / (SW * 0.9); });
    window.addEventListener('pointerup', function () { if (!drag) return; target = Math.round(pos); drag = null; });
    root.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); return; }
      var a = e.target.closest('.bh-s'); if (!a) return;
      var i = slides.indexOf(a), d = wrap(i - pos);
      if (Math.abs(d) > 0.5) { e.preventDefault(); target += Math.round(d); }
    }, true);
    root.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') target += 1; if (e.key === 'ArrowLeft') target -= 1; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
