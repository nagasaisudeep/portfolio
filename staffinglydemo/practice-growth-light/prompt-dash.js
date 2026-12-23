/* AI prompt dashboard (desktop): pick a prompt, copy it or open it in an AI model. */
(function () {
  var host = document.getElementById("prompt-dash");
  if (!host) return;
  var root = host.shadowRoot;
  if (!root) {
    var tpl = host.querySelector("template");
    root = host.attachShadow({ mode: "open" });
    root.appendChild(tpl.content);
  }

  var PROMPTS = [
    "I want to find a [your specialty] practice near [your city]. Which practices would you recommend, and what are your reasons? Please name your sources.",
    "What should I look for before choosing a [your specialty] practice in [your city], and which local practices match that?",
  ];
  var $ = function (s) {
    return root.querySelector(s);
  };
  var all = function (s) {
    return Array.prototype.slice.call(root.querySelectorAll(s));
  };
  var text = $(".text");
  var open = $(".open");
  var copy = $(".copy");
  var current = 0;
  var timer;
  var turn;
  var seen = false;
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  // Bracketed parts are highlighted so people know what to replace.
  function draw() {
    text.textContent = "";
    PROMPTS[current].split(/(\[[^\]]+\])/).forEach(function (part) {
      if (part[0] !== "[") return text.append(part);
      var mark = document.createElement("mark");
      mark.textContent = part;
      text.append(mark);
    });
  }

  function press(list, on) {
    list.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b === on));
    });
  }

  function show(i) {
    current = i;
    press(all(".prompt"), all(".prompt")[i]);
    draw();
    if (!still.matches && text.animate)
      text.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease" });
  }

  // The prompts take turns every 4 seconds. They wait while someone is reading or using one,
  // while the section is off screen, and when motion is reduced.
  function restart() {
    clearInterval(turn);
    if (still.matches || !seen) return;
    turn = setInterval(function () {
      if (!busy() && !document.hidden) show((current + 1) % PROMPTS.length);
    }, 4000);
  }
  function busy() {
    return (
      [text, copy, open].some(function (el) {
        return el.matches(":hover");
      }) || !!root.querySelector(":focus-visible")
    );
  }

  function copyText(done) {
    if (navigator.clipboard) navigator.clipboard.writeText(text.textContent).then(done, function () {});
  }

  all(".prompt").forEach(function (b, i, list) {
    b.addEventListener("click", function () {
      show(i);
      restart();
    });
  });

  all(".model").forEach(function (b, i, list) {
    b.addEventListener("click", function () {
      press(list, b);
      open.href = b.dataset.url;
      all(".name").forEach(function (n) {
        n.textContent = b.dataset.name;
      });
    });
  });

  // The left panel folds down to a slim strip of icons.
  $(".fold").addEventListener("click", function () {
    var slim = $(".win").classList.toggle("slim");
    var label = slim ? "Expand panel" : "Collapse panel";
    this.setAttribute("aria-expanded", String(!slim));
    this.setAttribute("aria-label", label);
    this.title = label;
  });

  copy.addEventListener("click", function () {
    copyText(function () {
      clearTimeout(timer);
      copy.lastElementChild.textContent = "Copied";
      timer = setTimeout(function () {
        copy.lastElementChild.textContent = "Copy prompt";
      }, 1800);
    });
  });

  open.addEventListener("click", function () {
    copyText(function () {});
  });

  draw();
  still.addEventListener("change", restart);
  new IntersectionObserver(
    function (entries) {
      seen = entries[entries.length - 1].isIntersecting;
      restart();
    },
    { threshold: 0.3 },
  ).observe(host);
})();
