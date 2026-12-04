/* TEMPORARY – dëborë e lehtë: brenda .nye-promo dhe mbi sfondin e seksionit hero. Hiqet bashkë me dosjen promo-nye/. */
(function () {
  var promo = document.querySelector('.nye-promo');
  if (!promo) return;
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
             (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
             (navigator.connection && navigator.connection.saveData);
  var promoCanvas = promo.querySelector('.nye-promo__snow');
  if ((mq && mq.matches) || weak) { if (promoCanvas) promoCanvas.style.display = 'none'; return; }

  var small = window.innerWidth < 640;
  var layers = [];

  function Layer(host, canvas, count) {
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, flakes = [], raf = 0, visible = false, last = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(initial) {
      return { x: Math.random() * w, y: initial ? Math.random() * h : -12,
               r: 2 + Math.random() * 4.2, v: 14 + Math.random() * 22,
               d: Math.random() * 6.28, o: 0.55 + Math.random() * 0.4, a: Math.random() * 3.14 };
    }
    function init() { resize(); flakes = []; for (var i = 0; i < count; i++) flakes.push(make(true)); }
    function frame(t) {
      raf = visible ? requestAnimationFrame(frame) : 0;
      var dt = Math.min((t - last) / 1000 || 0, 0.05); last = t;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt; f.d += dt * 0.8; f.a += dt * 0.4; f.x += Math.sin(f.d) * 10 * dt;
        if (f.y > h + 12) flakes[i] = f = make(false);
        ctx.globalAlpha = f.o;
        ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(70,110,125,.55)'; ctx.shadowBlur = 3;
        if (f.r > 4.2) {
          ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath();
          for (var k = 0; k < 3; k++) {
            var an = f.a + k * 1.0472, dx = Math.cos(an) * f.r * 1.5, dy = Math.sin(an) * f.r * 1.5;
            ctx.moveTo(f.x - dx, f.y - dy); ctx.lineTo(f.x + dx, f.y + dy);
          }
          ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
        }
      }
    }
    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    init();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(host);
    } else { visible = true; start(); }
    this.init = init;
    this.stop = function () { visible = false; canvas.style.display = 'none'; };
  }

  if (promoCanvas) layers.push(new Layer(promo, promoCanvas, small ? 14 : 30));

  var hero = promo.closest('section');
  if (hero) {
    var hc = document.createElement('canvas');
    hc.className = 'nye-hero-snow'; hc.setAttribute('aria-hidden', 'true');
    hero.insertBefore(hc, hero.firstChild);
    layers.push(new Layer(hero, hc, small ? 16 : 34));
  }

  var rt; window.addEventListener('resize', function () {
    clearTimeout(rt); rt = setTimeout(function () { layers.forEach(function (l) { l.init(); }); }, 200);
  });
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (mq.matches) layers.forEach(function (l) { l.stop(); }); });
})();
