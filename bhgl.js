(function () {
  var items = [
    ['774a5fbe253f1e40a7e5ddf7add8c91d.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['2151f26564f526897c89db470d03c816.jpg', 'Reception Table', 'reception-table.html'],
    ['71ca3005333bdf75f903c871744b5a49.jpg', 'DZNS HQ', 'dzns-hq.html'],
    ['d5d514e068a8a91afefee4b25e8d3a0a.jpg', 'HIVE Packaging', 'hive-packaging.html'],
    ['a3665f9b72d77412dacbe66d82a31f70.jpg', 'Reception Table', 'reception-table.html'],
    ['67603277e65a8383d21797e7b3b273d9.jpg', 'DZNS HQ', 'dzns-hq.html']
  ];
  var ASP = 1.85, GAP = 0.42, S = ASP + GAP, T = 2.1, FAST = 0.2;
  function fallback() { var s = document.createElement('script'); s.src = 'bh.js?v=2'; document.body.appendChild(s); }

  // screen |x| (in pill heights) -> source |x|, and vertical magnification; must match the shader
  function lens(a, sp) {
    var c = ASP / 2, st = c * (1 - 0.45 * sp), ex = Math.max(a - st, 0);
    return [a + ex * ex * (0.75 + 0.35 * sp), 1 + ex * ex * (0.12 + 0.95 * sp)];
  }
  function inv(src, sp) { var lo = 0, hi = 20; for (var k = 0; k < 30; k++) { var m = (lo + hi) / 2; if (lens(m, sp)[0] < src) lo = m; else hi = m; } return lo; }

  var VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = '#version 300 es\nprecision highp float;out vec4 o;' +
    'uniform vec2 R;uniform float H,CY,P,SP,TM,N,COLS,ROWS;uniform sampler2D A;' +
    'const float ASP=' + ASP.toFixed(3) + ',S=' + S.toFixed(3) + ';' +
    'vec3 tex(float i,vec2 uv){uv=clamp(uv,vec2(.003),vec2(.997));float cx=mod(i,COLS),cy=floor(i/COLS);return texture(A,(vec2(cx,cy)+uv)/vec2(COLS,ROWS)).rgb;}' +
    'void main(){' +
    ' vec2 q0=(gl_FragCoord.xy-vec2(R.x*.5,R.y-CY))/H; q0.y=-q0.y;' +
    ' float c=ASP*.5,a=abs(q0.x),sg=q0.x<0.?-1.:1.;' +
    ' float st=c*(1.-.45*SP),ex=max(a-st,0.);' +
    ' float xs=a+ex*ex*(.75+.35*SP),ys=1.+ex*ex*(.12+.95*SP);' +
    ' float qx=sg*xs+P*S,qy=q0.y/ys;' +
    ' float fi=floor(qx/S+.5),lx=qx-fi*S,off=fi-P;' +
    ' float wob=smoothstep(.3,1.1,abs(off))*(1.-.4*SP);' +
    ' float ang=atan(qy,lx);' +
    ' float wv=(sin(ang*3.+TM*1.4+fi*1.9)*.55+sin(ang*5.-TM*1.1+fi*.7)*.3+sin(ang*2.+TM*.7)*.25)*.075*wob;' +
    ' float d=length(vec2(max(abs(lx)-(c-.5),0.),qy))-.5+wv;' +
    ' float dx=1.+2.*ex*(.75+.35*SP);' +
    ' float px=d*H/max(ys,dx);' +
    ' float al=clamp(.5-px,0.,1.);' +
    ' if(al<=0.){o=vec4(0.,0.,0.,1.);return;}' +
    ' float id=mod(fi,N);vec2 uv=vec2(lx/ASP+.5,.5+qy);' +
    ' vec3 col=vec3(0.);float bs=SP*.05*(1.+ex);' +
    ' for(int k=0;k<7;k++){float t=float(k)/6.-.5;col+=tex(id,uv+vec2(t*bs,0.));}' +
    ' col/=7.; o=vec4(col*al,1.);}';

  function start() {
    var root = document.getElementById('bh');
    if (!root) return setTimeout(start, 100);
    if (root.dataset.ready) return;
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) return fallback();
    root.dataset.ready = '1';
    cv.className = 'bh-cv'; root.appendChild(cv);
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; }
    var pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { console.error(e); cv.remove(); root.dataset.ready = ''; return fallback(); }
    gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 'H', 'CY', 'P', 'SP', 'TM', 'N', 'COLS', 'ROWS', 'A'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var n = items.length, COLS = 2, ROWS = Math.ceil(n / COLS), CW = 1024, CH = Math.round(CW / ASP);
    var atlas = document.createElement('canvas'); atlas.width = CW * COLS; atlas.height = CH * ROWS;
    var ax = atlas.getContext('2d'); ax.fillStyle = '#1a1817'; ax.fillRect(0, 0, atlas.width, atlas.height);
    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    function upload() { gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas); dirty = true; }
    items.forEach(function (it, i) {
      var im = new Image(); im.onload = function () {
        var r = Math.max(CW / im.width, CH / im.height), w = im.width * r, h = im.height * r;
        ax.save(); ax.beginPath(); ax.rect((i % COLS) * CW, Math.floor(i / COLS) * CH, CW, CH); ax.clip();
        ax.drawImage(im, (i % COLS) * CW + (CW - w) / 2, Math.floor(i / COLS) * CH + (CH - h) / 2, w, h); ax.restore(); upload();
      }; im.src = 'img/' + it[0];
    });
    upload();
    var titles = items.map(function (it) { var t = document.createElement('div'); t.className = 'bh-t'; t.textContent = it[1]; root.appendChild(t); return t; });

    var W, Hh, SH, CY, dpr;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = root.clientWidth; Hh = root.clientHeight;
      SH = Math.min(W * (W < 640 ? 0.6 : 0.46), 640) / ASP; CY = Hh * 0.45;
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); gl.viewport(0, 0, cv.width, cv.height); dirty = true;
    }
    var dirty = true; size(); window.addEventListener('resize', size);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ease(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
    function f(u) { return u < FAST ? 0.84 * ease(u / FAST) : 0.84 + 0.16 * (u - FAST) / (1 - FAST); }
    var now = window.__bhClock != null ? window.__bhClock : performance.now() / 1000, base = 0, seg = now - FAST * T, mode = reduce ? 'still' : 'auto';
    var pos = -0.08, prev = pos, sp = 0, drag = null, moved = 0, snap = null, visible = true, lastT = 0;
    function wrapOff(d) { return ((d % n) + n + n / 2) % n - n / 2; }
    function resume(k) { base = k; seg = performance.now() / 1000 - FAST * T; }
    function goTo(k) { snap = { from: pos, to: k - 0.08, t0: performance.now() / 1000, dur: 0.55 }; mode = 'snap'; }

    function frame(ms) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) { lastT = 0; return; }
      if (window.__bhClock != null && window.__bhClock === lastT) return;
      var t = window.__bhClock != null ? window.__bhClock : ms / 1000, dt = lastT ? Math.min(0.05, t - lastT) : 0.016; lastT = t;
      if (mode === 'auto') {
        if (t - seg > T * 1.5) seg = t - FAST * T;
        while (t - seg >= T) { seg += T; base += 1; }
        pos = base + f((t - seg) / T) - 0.92;
      } else if (mode === 'snap') {
        var u = Math.min(1, (t - snap.t0) / snap.dur); pos = snap.from + (snap.to - snap.from) * ease(u);
        if (u >= 1) { if (reduce) mode = 'still'; else { mode = 'auto'; resume(Math.round(snap.to + 0.08)); } }
      }
      var v = Math.abs(pos - prev) / dt; prev = pos;
      sp += (Math.min(1, v / 2.2) - sp) * 0.3;
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.H, SH * dpr); gl.uniform1f(U.CY, CY * dpr);
      gl.uniform1f(U.P, pos); gl.uniform1f(U.SP, sp); gl.uniform1f(U.TM, reduce ? 0 : t);
      gl.uniform1f(U.N, n); gl.uniform1f(U.COLS, COLS); gl.uniform1f(U.ROWS, ROWS); gl.uniform1i(U.A, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      titles.forEach(function (el, i) {
        var off = wrapOff(i - pos), ao = Math.abs(off);
        if (ao > 1.6) { el.style.opacity = 0; return; }
        var sx = inv(ao * S, sp), sg = off < 0 ? -1 : 1, ys = lens(sx, sp)[1];
        var x = sg * sx * SH, y = CY + SH * 0.5 * Math.min(ys, 1.6) + 52 + ao * ao * 30;
        var op = Math.max(0, 1 - ao * 1.25), bl = ao * 9 + sp * 5;
        el.style.opacity = op.toFixed(3);
        el.style.filter = bl > 0.3 ? 'blur(' + bl.toFixed(1) + 'px)' : 'none';
        el.style.transform = 'translate(' + (W / 2 + x).toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + (sg * Math.min(ao, 1.2) * 16).toFixed(1) + 'deg) scale(' + (1 - Math.min(ao, 1) * 0.25).toFixed(3) + ',' + (1 + Math.min(ao, 1) * 0.35).toFixed(3) + ')';
        el.style.color = ao < 0.5 ? '#F2F0EC' : '#8A867F';
      });
    }
    requestAnimationFrame(frame);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(root);

    root.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, p: pos }; moved = 0; mode = 'drag'; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); pos = drag.p - dx / (SH * S * 0.8); });
    window.addEventListener('pointerup', function () { if (!drag) return; drag = null; goTo(Math.round(pos + 0.08)); });
    root.addEventListener('click', function (e) {
      if (moved > 6) return;
      var r = root.getBoundingClientRect(), qx = (e.clientX - r.left - W / 2) / SH, a = Math.abs(qx);
      var src = (qx < 0 ? -1 : 1) * lens(a, sp)[0] + pos * S, fi = Math.floor(src / S + 0.5), off = fi - pos;
      if (Math.abs(off) < 0.5) { if (Math.abs((e.clientY - r.top - CY) / SH) < 0.6) location.href = items[((fi % n) + n) % n][2]; }
      else goTo(fi);
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') goTo(Math.round(pos + 0.08) + 1); if (e.key === 'ArrowLeft') goTo(Math.round(pos + 0.08) - 1); if (e.key === 'Enter') location.href = items[((Math.round(pos + 0.08) % n) + n) % n][2]; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
