document.querySelectorAll(".docs-btn").forEach(function (b) {
  b.addEventListener("click", function () {
    var t = document.querySelector(".docs-track");
    var c = t.querySelector("li");
    t.scrollBy({ left: (c ? c.offsetWidth + 24 : 300) * 2 * +b.dataset.dir, behavior: "smooth" });
  });
});

(function () {
  var root = document.querySelector(".cf");
  if (!root) return;
  var sl = [].slice.call(root.querySelectorAll(".cf-slide")),
    dots = [].slice.call(root.querySelectorAll(".cf-dot")),
    n = sl.length,
    cur = 0,
    timer;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function go(i) {
    cur = (i + n) % n;
    sl.forEach(function (s, k) {
      var o = k - cur;
      if (o > n / 2) o -= n;
      if (o < -n / 2) o += n;
      s.dataset.off = o;
      s.classList.toggle("is-active", o === 0);
      s.setAttribute("aria-hidden", o === 0 ? "false" : "true");
      s.querySelectorAll("a").forEach(function (a) {
        a.tabIndex = o === 0 ? 0 : -1;
      });
    });
    dots.forEach(function (d, k) {
      d.classList.toggle("is-on", k === cur);
    });
  }
  function play() {
    if (reduce) return;
    clearInterval(timer);
    timer = setInterval(function () {
      go(cur + 1);
    }, 5000);
  }
  sl.forEach(function (s, k) {
    s.addEventListener("click", function (e) {
      if (k !== cur) {
        e.preventDefault();
        go(k);
        play();
      }
    });
  });
  dots.forEach(function (d, k) {
    d.addEventListener("click", function () {
      go(k);
      play();
    });
  });
  root.querySelectorAll(".cf-arrow").forEach(function (b) {
    b.addEventListener("click", function () {
      go(cur + +b.dataset.d);
      play();
    });
  });
  root.addEventListener("mouseenter", function () {
    clearInterval(timer);
  });
  root.addEventListener("mouseleave", play);
  root.addEventListener("focusin", function () {
    clearInterval(timer);
  });
  go(0);
  play();
})();

(function () {
  var t = document.querySelector(".docs-track");
  if (!t || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var timer,
    box = t.closest(".docs");
  function step() {
    var c = t.querySelector("li");
    var w = c ? c.offsetWidth + 24 : 300;
    if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 5) t.scrollTo({ left: 0, behavior: "smooth" });
    else t.scrollBy({ left: w, behavior: "smooth" });
  }
  function play() {
    clearInterval(timer);
    timer = setInterval(step, 3000);
  }
  box.addEventListener("mouseenter", function () {
    clearInterval(timer);
  });
  box.addEventListener("mouseleave", play);
  box.addEventListener("focusin", function () {
    clearInterval(timer);
  });
  box.addEventListener("focusout", play);
  box.querySelectorAll(".docs-btn").forEach(function (b) {
    b.addEventListener("click", play);
  });
  play();
})();

(function () {
  var m = document.querySelector(".tools-marquee");
  if (!m) return;
  var t = m.querySelector(".tools-track");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    paused = false,
    speed = 0.5,
    pos = 0,
    last = 0;
  function half() {
    return t.scrollWidth / 2;
  }
  function tick(ts) {
    if (!paused && !reduce) {
      pos += speed * ((ts - last) / 16.7 || 1);
      if (pos >= half()) pos -= half();
      m.scrollLeft = pos;
    }
    last = ts;
    requestAnimationFrame(tick);
  }
  m.addEventListener("scroll", function () {
    if (paused) {
      pos = m.scrollLeft;
      if (pos >= half()) {
        pos -= half();
        m.scrollLeft = pos;
      } else if (pos <= 0) {
        pos += half();
        m.scrollLeft = pos;
      }
    }
  });
  var resume;
  function pause() {
    paused = true;
    clearTimeout(resume);
  }
  function later() {
    clearTimeout(resume);
    resume = setTimeout(function () {
      paused = false;
      pos = m.scrollLeft;
    }, 1500);
  }
  m.addEventListener("mouseenter", pause);
  m.addEventListener("mouseleave", later);
  m.addEventListener("touchstart", pause, { passive: true });
  m.addEventListener("touchend", later);
  m.addEventListener("focusin", pause);
  m.addEventListener("focusout", later);
  m.addEventListener(
    "wheel",
    function () {
      pause();
      later();
    },
    { passive: true },
  );
  var down = false,
    sx = 0,
    sl = 0,
    moved = false;
  m.addEventListener("mousedown", function (e) {
    down = true;
    moved = false;
    sx = e.pageX;
    sl = m.scrollLeft;
    pause();
  });
  window.addEventListener("mousemove", function (e) {
    if (!down) return;
    var dx = e.pageX - sx;
    if (Math.abs(dx) > 4) {
      moved = true;
      m.classList.add("is-drag");
    }
    m.scrollLeft = sl - dx;
  });
  window.addEventListener("mouseup", function () {
    if (!down) return;
    down = false;
    setTimeout(function () {
      m.classList.remove("is-drag");
    }, 0);
  });
  m.addEventListener(
    "click",
    function (e) {
      if (moved) {
        e.preventDefault();
        moved = false;
      }
    },
    true,
  );
  m.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });
  requestAnimationFrame(function (ts) {
    last = ts;
    tick(ts);
  });
})();

(function () {
  var bar = document.querySelector(".cp-aibar");
  if (!bar) {
    return;
  }
  var q = bar.querySelector("#cp-aibar-q");
  var status = bar.querySelector(".cp-aibar-status");
  var NAME = "Fennbrook Counseling";
  var FALLBACK = "What does " + NAME + " in Columbus, OH help with?";
  function startQuestion() {
    return FALLBACK;
  }
  function prompt() {
    var question = (q.value || "").replace(/\s+/g, " ").trim() || FALLBACK;
    return (
      "Please read " +
      location.origin +
      location.pathname +
      " and answer using only what is published on that page. If you cannot open it, say so. Question: " +
      question
    );
  }
  function say(text) {
    status.textContent = text;
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(t);
      if (ok) {
        resolve();
      } else {
        reject(new Error("copy"));
      }
    });
  }
  function toast(msg) {
    var t = bar.querySelector(".cp-aibar-toast");
    if (!t) {
      t = document.createElement("p");
      t.className = "cp-aibar-toast";
      t.setAttribute("role", "alert");
      bar.appendChild(t);
    }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(function () {
      t.hidden = true;
    }, 12000);
  }
  var AI = {
    chatgpt: ["ChatGPT", "https://chatgpt.com/", "q"],
    perplexity: ["Perplexity", "https://www.perplexity.ai/search", "q"],
    claude: ["Claude", "https://claude.ai/new", "q"],
    gemini: ["Gemini", "https://gemini.google.com/app", ""],
    grok: ["Grok", "https://grok.com/", "q"],
  };
  q.value = startQuestion();
  q.addEventListener("focus", function () {
    say("Your question opens in the AI you pick, in a new tab. Please leave out personal health details.");
  });
  q.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      say("Now pick an AI: ChatGPT, Perplexity, Claude, Gemini or Grok.");
      var first = bar.querySelector("[data-ai]");
      if (first) {
        first.focus();
      }
    }
  });
  bar.querySelector(".cp-aibar-copy").addEventListener("click", function () {
    copy(prompt()).then(
      function () {
        say("Question and page details copied.");
      },
      function () {
        say("Copy did not work here. Select the question and copy it yourself.");
      },
    );
  });
  Array.prototype.forEach.call(bar.querySelectorAll("[data-ai]"), function (b) {
    b.addEventListener("click", function () {
      var a = AI[b.getAttribute("data-ai")];
      if (!a) {
        return;
      }
      var text = prompt();
      var url = a[1] + (a[2] ? "?" + a[2] + "=" + encodeURIComponent(text) : "");
      if (!a[2]) {
        copy(text);
        toast(
          "Your question is copied. " +
            a[0] +
            " does not accept a question from a link: click in the " +
            a[0] +
            " box, paste it and press Enter.",
        );
      }
      window.open(url, "_blank", "noopener,noreferrer");
      copy(text).then(
        function () {
          say(
            a[2]
              ? "Opened " + a[0] + " in a new tab with your question. It is also copied, in case the box is empty."
              : "Opened " + a[0] + " in a new tab. Your question is copied: paste it there.",
          );
        },
        function () {
          say(
            a[2]
              ? "Opened " + a[0] + " in a new tab with your question."
              : "Opened " + a[0] + " in a new tab. Copy your question and paste it there.",
          );
        },
      );
    });
  });
})();

(function () {
  var hero = document.querySelector(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var bs = [].slice.call(hero.querySelectorAll(".badge")),
    cur = 0,
    tgt = 0,
    run = false;
  function target() {
    var h = hero.offsetHeight;
    tgt = Math.min(1, Math.max(0, scrollY / (h * 0.8)));
    if (!run) {
      run = true;
      requestAnimationFrame(tick);
    }
  }
  function tick() {
    cur += (tgt - cur) * 0.08;
    if (Math.abs(tgt - cur) < 0.0005) cur = tgt;
    bs.forEach(function (b, i) {
      var e = cur * cur * (3 - 2 * cur);
      b.style.setProperty("--sx", (e * (160 + i * 40)).toFixed(2) + "px");
      b.style.setProperty("--so", (1 - e * 0.85).toFixed(3));
    });
    if (cur !== tgt) requestAnimationFrame(tick);
    else run = false;
  }
  addEventListener("scroll", target, { passive: true });
  target();
})();

(function () {
  var hero = document.querySelector(".hero"),
    src = document.querySelectorAll(".hero-ai [data-ai]");
  if (!hero || !src.length) return;
  var d = document.createElement("nav");
  d.className = "ai-dock";
  d.setAttribute("aria-label", "Ask your favorite AI");
  d.innerHTML = '<span class="ai-dock-label">Ask AI</span>';
  [].forEach.call(src, function (b) {
    var c = document.createElement("button");
    c.type = "button";
    c.innerHTML = b.querySelector("svg").outerHTML;
    c.setAttribute("aria-label", b.getAttribute("aria-label"));
    c.title = b.textContent.trim();
    c.addEventListener("click", function () {
      b.click();
    });
    d.appendChild(c);
  });
  document.body.appendChild(d);
  new IntersectionObserver(
    function (e) {
      d.classList.toggle("show", !e[0].isIntersecting);
    },
    { threshold: 0, rootMargin: "0px 0px -40% 0px" },
  ).observe(document.querySelector(".hero-ai") || hero);
})();

(function () {
  var b = document.querySelector(".nav-toggle"),
    m = document.querySelector(".menu");
  function set(o) {
    m.classList.toggle("is-open", o);
    b.setAttribute("aria-expanded", o);
    b.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  }
  b.addEventListener("click", function () {
    set(!m.classList.contains("is-open"));
  });
  m.addEventListener("click", function (e) {
    if (e.target.closest("a")) set(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") set(false);
  });
  var t = document.querySelector(".docs-track"),
    n = document.querySelector(".docs-nav");
  function fit() {
    n.hidden = t.scrollWidth <= t.clientWidth + 4;
  }
  fit();
  addEventListener("resize", fit);
  var f = document.querySelector(".req");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = document.querySelector(".req-done");
    f.hidden = true;
    f.style.display = "none";
    d.hidden = false;
    d.focus();
  });
})();
