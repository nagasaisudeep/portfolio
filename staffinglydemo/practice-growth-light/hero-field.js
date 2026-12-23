/* Hero background: a field of vertical dashes at the sides and along the horizon.
   Ridges glide to the right, so each dash stretches and shrinks as one passes; the crests turn deep purple (light version).
   Desktop only. Pauses off screen, and draws one still frame when motion is reduced. */
(function () {
  var hero = document.getElementById("stf-hero");
  if (!hero) return;
  var desktop = matchMedia("(min-width:1101px)");
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var canvas = document.createElement("canvas");
  canvas.className = "stfpg-field";
  canvas.setAttribute("aria-hidden", "true");
  hero.insertBefore(canvas, hero.firstChild);
  var ctx = canvas.getContext("2d");
  var STEP_X = 15,
    STEP_Y = 23,
    WAVE = 10, // columns from one ridge to the next
    PERIOD = 4.4; // seconds for a ridge to travel that far
  var width = 0,
    height = 0,
    cells = [],
    seen = true,
    frame = 0;

  function hash(x, y, z) {
    var s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function mix(a, b, t) {
    return a + (b - a) * t;
  }
  function smooth(a, b, v) {
    var t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  // Soft 3D noise, 0 to 1. The third axis is time, so the ridges slowly change shape.
  function noise(x, y, z) {
    var i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z),
      u = smooth(0, 1, x - i),
      v = smooth(0, 1, y - j),
      w = smooth(0, 1, z - k);
    function layer(n) {
      return mix(mix(hash(i, j, n), hash(i + 1, j, n), u), mix(hash(i, j + 1, n), hash(i + 1, j + 1, n), u), v);
    }
    return mix(layer(k), layer(k + 1), w);
  }

  function layout() {
    if (!desktop.matches) return;
    var box = canvas.getBoundingClientRect();
    var ratio = Math.min(2, window.devicePixelRatio || 1);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Rows that must stay clear: the copy, the dial buttons and the glass strip.
    var quiet = [].map.call(hero.querySelectorAll(".copy, .ctl, .stfh-trust > div"), function (el) {
      var r = el.getBoundingClientRect();
      return [r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top];
    });
    cells = [];
    for (var c = 0; 7 + c * STEP_X < width; c++) {
      for (var r = 0; height - 11 - r * STEP_Y > 0; r++) {
        var x = 7 + c * STEP_X,
          y = height - 11 - r * STEP_Y,
          edge = Math.min(x, width - x) / width,
          low = smooth(0.62, 1, y / height);
        // Strong at the outer edge, gone well before the middle, and reaching further in near the horizon.
        var a = 1 - smooth(0, mix(0.15, 0.36, low), edge);
        if (r < 3) a = Math.max(a, 0.5 - r * 0.16);
        a *= smooth(0, 110, y) * smooth(0, 100, height - y); // no hard edge at the top or bottom
        for (var q = 0; q < quiet.length; q++) {
          var b = quiet[q],
            dx = Math.max(b[0] - x, 0, x - b[2]),
            dy = Math.max(b[1] - y, 0, y - b[3]);
          a *= smooth(6, 58, Math.sqrt(dx * dx + dy * dy));
        }
        if (a > 0.03) cells.push([x, y, c, r, a]);
      }
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.lineWidth = 2.2;
    for (var i = 0; i < cells.length; i++) {
      var k = cells[i],
        c = k[2],
        r = k[3];
      var bend = noise(c / 8, r / 5, t * 0.22) * 6.5;
      var ridge = 0.5 + 0.5 * Math.sin((c / WAVE - t / PERIOD) * Math.PI * 2 + bend);
      // White only where a crest crosses one of a few drifting patches.
      var patch = noise(c / 7 - t * 0.3, r / 5 + 40, t * 0.16);
      var white = smooth(0.72, 0.92, ridge) * smooth(0.56, 0.68, patch);
      // Short columns rising from the horizon, like a sound meter.
      var rise = smooth(0.6, 0.95, noise(c / 3.2 - t * 0.5, 9, t * 0.45)) * 5;
      if (r < rise) white = Math.max(white, Math.min(1, rise - r));
      var length = mix(4.5, 17, Math.max(ridge, white * 0.9));
      var tone = Math.max(white, ridge * 0.35);
      ctx.strokeStyle = "rgb(" + Math.round(mix(178, 112, tone)) + "," + Math.round(mix(146, 45, tone)) + "," + Math.round(mix(232, 190, tone)) + ")";
      ctx.globalAlpha = k[4] * mix(0.3 + 0.32 * ridge, 0.95, white);
      ctx.beginPath();
      ctx.moveTo(k[0], k[1] - length / 2);
      ctx.lineTo(k[0], k[1] + length / 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    frame = 0;
    if (!seen || !desktop.matches || still.matches || document.hidden) return;
    draw(now / 1000);
    frame = requestAnimationFrame(loop);
  }
  function start() {
    if (!desktop.matches) return;
    if (still.matches) draw(4);
    else if (!frame) frame = requestAnimationFrame(loop);
  }
  function refresh() {
    layout();
    start();
  }
  new ResizeObserver(refresh).observe(hero);
  new IntersectionObserver(function (e) {
    seen = e[0].isIntersecting;
    if (seen) start();
  }).observe(hero);
  document.addEventListener("visibilitychange", start);
  still.addEventListener("change", start);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  refresh();
})();
