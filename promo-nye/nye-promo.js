/* TEMPORARY – dëborë e lehtë vetëm brenda .nye-promo. Hiqet bashkë me dosjen promo-nye/. */
(function () {
  var root = document.querySelector('.nye-promo');
  var canvas = root && root.querySelector('.nye-promo__snow');
  if (!canvas || !canvas.getContext) return;
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
             (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
             (navigator.connection && navigator.connection.saveData);
  if ((mq && mq.matches) || weak) { canvas.style.display = 'none'; return; }

  var ctx = canvas.getContext('2d');
  var w = 0, h = 0, flakes = [], raf = 0, visible = false;
  var small = window.innerWidth < 640;
  var COUNT = small ? 18 : 42;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = root.clientWidth; h = root.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function make(initial) {
    return { x: Math.random() * w, y: initial ? Math.random() * h : -6,
             r: 0.8 + Math.random() * 1.8, v: 8 + Math.random() * 16,
             d: Math.random() * Math.PI * 2, o: 0.25 + Math.random() * 0.4 };
  }
  function init() { resize(); flakes = []; for (var i = 0; i < COUNT; i++) flakes.push(make(true)); }

  var last = 0;
  function frame(t) {
    raf = visible ? requestAnimationFrame(frame) : 0;
    var dt = Math.min((t - last) / 1000 || 0, 0.05); last = t;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.d += dt * 0.8; f.x += Math.sin(f.d) * 6 * dt;
      if (f.y > h + 6) flakes[i] = f = make(false);
      ctx.globalAlpha = f.o;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = '#fff'; ctx.fill();
    }
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  init();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(root);
  } else { visible = true; start(); }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(init, 200); });
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (mq.matches) { visible = false; canvas.style.display = 'none'; } });
})();
