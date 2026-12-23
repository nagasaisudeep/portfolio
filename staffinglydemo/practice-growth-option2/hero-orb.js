/* Centre of the dial: pearl ball -> "Your practice" -> medical plus -> ball, on a loop.
   Each shape softly blurs and fades into the next one, in time with the dial's turns. */
(function () {
  var canvas = document.querySelector(".orb");
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;

  var SIZE = 640; // canvas pixels
  var VIEW = 1.25; // half-width of the view; the knob's face has a radius of about 1
  var BALL = 0.6; // ball radius
  var PLUS = 0.68; // plus size
  var BEATS = [1, 3, 1]; // dial turns each one stays for: ball, text, plus
  var CHANGE = 0.9; // seconds to fade into the next one
  var BLUR = 7; // pixels, at the middle of the fade
  canvas.width = canvas.height = SIZE;

  var VERT = "#version 300 es\nin vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";
  var FRAG = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D uText;
uniform int uShape; // 0 ball, 1 text, 2 plus
uniform float uT, uVis, uScale;
const float VIEW = ${VIEW};
const float BALL = ${BALL};
const float PLUS = ${PLUS};
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
// ribbon: x = coverage, y = 0 at its lower edge, 1 at its top
vec2 ribbon(vec2 q, float s) {
  float x = q.x;
  float low = .40 * sin(x * 1.9 - 1. + .42 * sin(s * .8)) + .07 * sin(x * 3.4 + s * 1.3);
  float thick = .30 + .82 * smoothstep(.8, -.65, x + .3 * sin(s * .65));
  float u = (q.y - low) / thick;
  float cover = smoothstep(-.11, .10, q.y - low) * (1. - smoothstep(.3, 1.15, u));
  return vec2(cover, clamp(u, 0., 1.));
}
vec3 silk(float x, float u) {
  vec3 c = mix(vec3(.13, .46, 1.), vec3(.43, .27, .96), smoothstep(0., .42, u));
  c = mix(c, vec3(.93, .42, .97), smoothstep(.32, .85, u));
  c = mix(c, vec3(.17, .16, .84), smoothstep(-.1, .55, x) * .8 * (1. - u));
  return mix(c, vec3(.88, .32, .52), smoothstep(.55, 1., x) * .5);
}
vec3 pearl(vec2 p) {
  float r = min(length(p), 1.), rim = r * r * r;
  vec3 c = mix(vec3(.985, .965, .995), vec3(.86, .80, .97), rim * .85);
  c = mix(c, vec3(.99, .87, .84), rim * smoothstep(.1, 1., dot(p, vec2(-.75, -.66))) * .8);
  c = mix(c, vec3(.66, .64, .98), rim * smoothstep(.1, 1., dot(p, vec2(.75, -.66))) * .8);
  vec2 b = ribbon(p * (1. + .16 * r * r), uT);
  vec3 band = silk(p.x, b.y);
  c = mix(c, band, b.x * smoothstep(1.02, .84, r) * .96);
  c += vec3(1.) * smoothstep(.34, 0., length((p - vec2(-.3, .66)) * vec2(.55, 1.3))) * .16;
  return c;
}

vec3 ink(vec2 p) { // deep blue to purple, always readable
  return mix(vec3(.13, .10, .55), vec3(.50, .10, .68), smoothstep(-.8, .8, p.x + p.y * .4 + .35 * sin(uT * 1.2)));
}
vec3 gem(vec2 p) {
  return silk(p.x * .7, clamp(.5 + p.y * .62 + .16 * sin(p.x * 3. + uT * 1.5), 0., 1.));
}
float plusD(vec2 p) {
  p /= PLUS;
  return min(box(p, vec2(.74, .27), .1), box(p, vec2(.27, .74), .1)) * PLUS;
}
float shape(vec2 p) {
  if (uShape == 0) return length(p) - BALL;
  if (uShape == 1) return texture(uText, clamp(p / VIEW * vec2(.5, -.5) + .5, 0., 1.)).r;
  return plusD(p);
}
void main() {
  vec2 s = v * VIEW, p = s / uScale;
  float d = shape(p), px = fwidth(s.x) * 1.1;
  float fill = smoothstep(px, -px, d);
  vec3 c;
  if (uShape == 0) {
    c = pearl(p / BALL);
  } else if (uShape == 1) {
    c = ink(p);
  } else {
    // light across the plus
    c = gem(p / PLUS);
    float depth = max(-d, 0.);
    vec2 e = vec2(.03, 0.);
    vec2 g = vec2(plusD(p + e) - plusD(p - e), plusD(p + e.yx) - plusD(p - e.yx));
    g /= max(length(g), .02);
    float up = max(0., dot(g, normalize(vec2(-.45, 1.))));
    float down = max(0., dot(g, normalize(vec2(.45, -1.))));
    c += up * (exp(-depth * 26.) * .30 + exp(-pow((depth - .075) * 26., 2.)) * .38);
    c += down * exp(-depth * 11.) * vec3(.16, .20, .28);
  }
  float halo = uShape == 1 ? 0. : exp(-max(d, 0.) * 10.) * .28 * (1. - fill) * smoothstep(1.25, 1.05, length(s));
  c = clamp(c, 0., 1.);
  o = vec4(c * fill + vec3(.46, .34, .86) * halo, fill + halo) * uVis;
}`;

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  /* exact distance transform, one line at a time */
  function edt1d(f, d, v, z, n) {
    var k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (var q = 1; q < n; q++) {
      var s;
      do {
        var r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    for (var i = 0, j = 0; i < n; i++) {
      while (z[j + 1] < i) j++;
      d[i] = (i - v[j]) * (i - v[j]) + f[v[j]];
    }
  }
  function edt(grid, n) {
    var f = new Float64Array(n),
      d = new Float64Array(n),
      v = new Uint16Array(n),
      z = new Float64Array(n + 1),
      x,
      y;
    for (x = 0; x < n; x++) {
      for (y = 0; y < n; y++) f[y] = grid[y * n + x];
      edt1d(f, d, v, z, n);
      for (y = 0; y < n; y++) grid[y * n + x] = d[y];
    }
    for (y = 0; y < n; y++) {
      for (x = 0; x < n; x++) f[x] = grid[y * n + x];
      edt1d(f, d, v, z, n);
      for (x = 0; x < n; x++) grid[y * n + x] = Math.sqrt(d[x]);
    }
  }
  function textField() {
    var n = 512,
      c = document.createElement("canvas"),
      x = c.getContext("2d", { willReadFrequently: true });
    c.width = c.height = n;
    var u = n / (2 * VIEW);
    x.font = "800 " + 0.365 * u + 'px "Plus Jakarta Sans", Arial, sans-serif';
    if ("letterSpacing" in x) x.letterSpacing = -0.01 * u + "px";
    x.textAlign = "center";
    x.fillText("Your", n / 2, n / 2 - 0.04 * u);
    x.fillText("practice", n / 2, n / 2 + 0.315 * u);
    var a = x.getImageData(0, 0, n, n).data,
      out = new Float64Array(n * n),
      inn = new Float64Array(n * n);
    for (var i = 0; i < n * n; i++) {
      var t = a[i * 4 + 3] / 255;
      out[i] = t === 1 ? 0 : t === 0 ? 1e20 : Math.pow(Math.max(0, 0.5 - t), 2);
      inn[i] = t === 1 ? 1e20 : t === 0 ? 0 : Math.pow(Math.max(0, t - 0.5), 2);
    }
    edt(out, n);
    edt(inn, n);
    var f = new Float32Array(n * n);
    for (i = 0; i < n * n; i++) f[i] = (out[i] - inn[i]) / u;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, n, n, 0, gl.RED, gl.FLOAT, f);
    [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ].forEach(function (p) {
      gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]);
    });
  }

  function program(vs, fs) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  function smooth(from, to, x) {
    x = Math.min(1, Math.max(0, (x - from) / (to - from)));
    return x * x * (3 - 2 * x);
  }

  function start() {
    var prog = program(VERT, FRAG);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, SIZE, SIZE);
    textField();
    var u = {};
    ["uShape", "uT", "uVis", "uScale"].forEach(function (k) {
      u[k] = gl.getUniformLocation(prog, k);
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var time = 0,
      last = 0,
      visible = false,
      running = false;
    var now = 0, // shape on screen
      beats = 0,
      m = 0; // 0 to 1 while fading, 0 at rest

    // the dial sends "beat" every time it is due to turn
    canvas.addEventListener("beat", function () {
      if (visible && !m && ++beats >= BEATS[now]) {
        beats = 0;
        m = 0.001;
      }
    });
    function paint(shape, amount) {
      if (amount <= 0) return;
      gl.uniform1i(u.uShape, shape);
      gl.uniform1f(u.uVis, amount);
      gl.uniform1f(u.uScale, 0.9 + 0.1 * amount);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function frame(stamp) {
      if (!visible) {
        running = false;
        return;
      }
      var dt = Math.min((stamp - last) / 1000, 0.1);
      last = stamp;
      time += dt;
      if (m) m += dt / CHANGE;
      if (m >= 1) {
        m = 0;
        now = (now + 1) % 3;
      }
      canvas.dataset.show = ["ball", "text", "plus"][now];
      canvas.dataset.change = m.toFixed(2);
      canvas.style.filter = m ? "blur(" + (BLUR * Math.sin(m * Math.PI)).toFixed(2) + "px)" : "";
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.uT, time);
      paint(now, 1 - smooth(0, 0.62, m));
      paint((now + 1) % 3, smooth(0.38, 1, m));
      requestAnimationFrame(frame);
    }
    canvas.parentNode.classList.add("has-orb");
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible && !running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
      }
    }).observe(canvas);
  }

  document.fonts.load('800 40px "Plus Jakarta Sans"').then(start, start);
})();
