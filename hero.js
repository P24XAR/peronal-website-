(function () {
  var CSS = [
    '.hg{position:absolute;inset:0;overflow:hidden;background:#060505}',
    '.hg-blur{position:absolute;inset:-20%;filter:blur(70px) saturate(115%);transform:translateZ(0)}',
    '.hg b{position:absolute;display:block;border-radius:50%;mix-blend-mode:screen;will-change:transform}',
    '.hg .b1{width:70%;height:38%;left:-5%;top:30%;background:radial-gradient(closest-side,rgba(214,96,48,.85),rgba(214,96,48,0));animation:hg1 22s ease-in-out infinite alternate}',
    '.hg .b2{width:65%;height:34%;left:40%;top:18%;background:radial-gradient(closest-side,rgba(64,92,150,.8),rgba(64,92,150,0));animation:hg2 27s ease-in-out infinite alternate}',
    '.hg .b3{width:55%;height:28%;left:25%;top:55%;background:radial-gradient(closest-side,rgba(242,226,204,.42),rgba(242,226,204,0));animation:hg3 19s ease-in-out infinite alternate}',
    '.hg .b4{width:50%;height:30%;left:55%;top:58%;background:radial-gradient(closest-side,rgba(150,56,40,.7),rgba(150,56,40,0));animation:hg4 31s ease-in-out infinite alternate}',
    '@keyframes hg1{0%{transform:translate(0,0) scale(1.4,.8)}50%{transform:translate(28%,-6%) scale(1.9,.7)}100%{transform:translate(10%,8%) scale(1.5,.9)}}',
    '@keyframes hg2{0%{transform:translate(0,0) scale(1.5,.8)}50%{transform:translate(-30%,10%) scale(2,.65)}100%{transform:translate(-12%,-4%) scale(1.6,.85)}}',
    '@keyframes hg3{0%{transform:translate(0,0) scale(1.6,.6)}50%{transform:translate(22%,-14%) scale(2.2,.55)}100%{transform:translate(-18%,4%) scale(1.7,.7)}}',
    '@keyframes hg4{0%{transform:translate(0,0) scale(1.3,.8)}50%{transform:translate(-26%,-10%) scale(1.8,.7)}100%{transform:translate(-8%,6%) scale(1.4,.9)}}',
    '.hg-grain{position:absolute;inset:0;opacity:.13;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'220\' height=\'220\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")}',
    '.hg-par{position:absolute;inset:0;transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}',
    '@media (prefers-reduced-motion:reduce){.hg b{animation:none!important}.hg-par{transition:none}}'
  ].join('\n');
  function start() {
    var host = document.getElementById('heroBg');
    if (!host) return setTimeout(start, 100);
    if (host.firstChild) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    host.innerHTML = '<div class="hg"><div class="hg-par"><div class="hg-blur"><b class="b1"></b><b class="b2"></b><b class="b3"></b><b class="b4"></b></div></div><div class="hg-grain"></div></div>';
    var par = host.querySelector('.hg-par'), sec = host.parentNode;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sec.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      par.style.transform = 'translate(' + (dx * 60).toFixed(1) + 'px,' + (dy * 30).toFixed(1) + 'px)';
    });
    sec.addEventListener('pointerleave', function () { par.style.transform = ''; });
  }


  (function drawMark() {
    var sig = document.getElementById('sig');
    if (!sig) return setTimeout(drawMark, 100);
    var h1 = sig.closest('h1'), paths = sig.querySelectorAll('path'), name = sig.querySelector('.arm-name');
    var seq = [[.26, 'cubic-bezier(.5,0,.6,1)'], [.36, 'cubic-bezier(.3,0,.5,1)'], [.11, 'cubic-bezier(.6,0,.4,1)'], [.15, 'cubic-bezier(.5,0,.3,1)'], [.17, 'ease-out']];
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    paths.forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = reduce ? 0 : L; });
    if (reduce) { sig.classList.add('done'); return; }
    (function check() {
      if (parseFloat(getComputedStyle(h1).opacity) < 0.6) return setTimeout(check, 80);
      var t = 0.1;
      paths.forEach(function (p, i) { p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset ' + seq[i][0] + 's ' + seq[i][1] + ' ' + t + 's'; p.style.strokeDashoffset = 0; t += seq[i][0] - 0.01; });
      setTimeout(function () { sig.classList.add('done'); }, t * 1000);
    })();
  })();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
