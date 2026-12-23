(function () {
  var CSS = '.hw{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,1000px);aspect-ratio:16/9;max-height:62vh}.hw canvas{width:100%;height:100%;display:block}@media (max-width:640px){.hw{width:90vw;aspect-ratio:4/5;max-height:60vh}}';
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;uniform vec2 R;uniform float T;'+
  'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
  'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}'+
  'float scene(vec2 u,float t){'+
  ' vec2 w=vec2(fb(u*1.3+vec2(t*.07,0.)),fb(u*1.3+vec2(4.,t*.05)));'+
  ' float f=fb(u*vec2(1.4,1.1)+w*1.6+vec2(-t*.12,t*.03));'+
  ' float band=sin((u.x*1.1-u.y*.9)*5.5+t*.6+w.x*3.)*.5+.5;'+   // drifting diagonal strokes, like the reference
  ' float ph=smoothstep(.0,1.,sin(t*.21)*.5+.5);'+
  ' float v=mix(f,band*.8+f*.35,ph);'+
  ' return smoothstep(.38,.66,v);}'+
  'void main(){vec2 uv=gl_FragCoord.xy/R;float t=T;'+
  ' float rows=R.y/3.;float row=floor(uv.y*rows);'+
  ' float tick=floor(t*14.);'+
  ' float burst=smoothstep(.55,1.,n(vec2(t*.9,3.)));'+                     // glitch comes in waves
  ' float blk=floor(uv.y*14.+h(vec2(tick,1.))*3.);'+
  ' float sh=(h(vec2(row,tick))-.5)*.012+(h(vec2(blk,tick))-.5)*.09*burst*step(.55,h(vec2(blk,tick+7.)));'+
  ' vec2 u=uv; u.x+=sh;'+
  ' float px=mix(1e4,80.,burst*step(.7,h(vec2(blk,tick+3.))));'+            // some bands pixelate sideways
  ' u.x=floor(u.x*px)/px;'+
  ' vec2 a=vec2(R.x/R.y,1.);'+
  ' float c=0.;for(int k=0;k<6;k++){float o=(float(k)/5.-.5)*(.05+.06*burst);c+=scene((u+vec2(o,0.))*a,t);}c/=6.;'+   // horizontal smear
  ' c=pow(c,1.15)*.92;'+
  ' c*=.88+.12*step(1.,mod(gl_FragCoord.y,3.));'+                              // scan lines
  ' c+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.13;'+                              // grain
  ' float edge=step(0.,u.x+sh*.0)*step(u.x,1.)*step(0.,uv.x+sh*3.)*step(uv.x+sh*3.,1.);'+  // ragged left/right edges
  ' c*=edge;'+
  ' gl_FragColor=vec4(vec3(c*.93,c*.92,c*.9),1.);}';
  function start() {
    var host = document.getElementById('heroBg');
    if (!host) return setTimeout(start, 100);
    if (host.firstChild) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    host.style.background = '#000';
    host.innerHTML = '<div class="hw"><canvas></canvas></div>';
    var cv = host.querySelector('canvas'), gl = cv.getContext('webgl', { antialias: false });
    function noGL() {
      var fb = document.createElement('style');
      fb.textContent = '.hw-fb{position:absolute;inset:0;overflow:hidden;background:#0d0d0c}.hw-fb i{position:absolute;border-radius:50%;filter:blur(38px);background:#d8d6d2;opacity:.75;animation:hwf 14s ease-in-out infinite alternate}.hw-fb i:nth-child(1){width:55%;height:70%;left:-5%;top:10%}.hw-fb i:nth-child(2){width:40%;height:55%;left:55%;top:30%;opacity:.5;animation-duration:19s;animation-direction:alternate-reverse}.hw-fb i:nth-child(3){width:30%;height:40%;left:30%;top:-10%;opacity:.35;animation-duration:11s}.hw-fb:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px)}@keyframes hwf{to{transform:translate(18%,-8%) scale(1.25,.85)}}@media (prefers-reduced-motion:reduce){.hw-fb i{animation:none}}';
      document.head.appendChild(fb);
      cv.outerHTML = '<div class="hw-fb"><i></i><i></i><i></i></div>';
    }
    if (!gl) return noGL();
    function sh(t, src) { var x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return noGL();
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T');
    function size() { var r = cv.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1); cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d)); gl.viewport(0, 0, cv.width, cv.height); }
    size(); window.addEventListener('resize', size);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(host);
    function f(ms) {
      if (vis && !document.hidden) { gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, reduce ? 8 : ms / 1000 + 8); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      if (!reduce) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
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
