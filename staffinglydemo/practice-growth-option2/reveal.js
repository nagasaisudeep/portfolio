// Small entrance animations: each part of a section eases in once, the first time it scrolls into view.
// Nothing is hidden by CSS, so the page is complete without JavaScript, in print and with reduced motion.
(function () {
  var article = document.querySelector(".stfb-article");
  if (!article || !article.animate || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;

  var wide = matchMedia("(min-width:1101px)").matches;
  var EASE = "cubic-bezier(.2,.7,.2,1)";
  var rise = { from: { opacity: 0, translate: "0 22px" }, time: 620 };
  var effects = {
    rise: rise,
    fade: { from: { opacity: 0 }, time: 420 },
    zoom: { from: { opacity: 0, scale: ".965" }, time: 760 },
    // Sideways moves are for desktop only, where there is room beside the content.
    left: wide ? { from: { opacity: 0, translate: "-26px 0" }, time: 680 } : rise,
    right: wide ? { from: { opacity: 0, translate: "26px 0" }, time: 680 } : rise,
    draw: { from: { clipPath: "inset(0 0 100% 0)" }, to: { clipPath: "inset(0 0 0% 0)" }, time: 700 },
    pop: { from: { opacity: 0, scale: ".6" }, time: 460, ease: "cubic-bezier(.3,1.5,.5,1)" },
  };

  var parts = {
    rise: [
      ".stfb-sec > h2, .stfb-sec > h3, .stfb-sec > p, .stfj > h2, .stfj > p, .stfv-kt > h3",
      ".stfv-kt li, #prompt-dash, .stfpg-split:not(.r) li, .pack-nav, .stfpg-more",
      ".stfd-tabs > *, .stfd-gallery > *, .stfd-more, .stfpg-blur, .wy-t, .wy-l li",
      ".gs-k, .gs-s li, .gs-p, .gs-a, .bt-tabs, .bt-ps, .ae-k > div, .ae-b, .ad-r, .ad-w > a",
      ".p2-sub, .cn-r, .cn-note, .cn-i, .cn-nx > a, .stfb-dpair, .sr-row > a",
    ],
    zoom: [".stfw-photo, .stfw-frame, .stfpg-vframe, .br-v, .qa-arrow"],
    left: [".qa-no, .rv-ph, .vs-t, .ad-n, .p2-l, .cn-a, .cn-y"],
    right: [".qa-yes, .wy-r, .stfpg-split.r li, .rv-box, .vs-r > a, .p2-r"],
    draw: [".gs-box > svg"],
  };
  var ICONS = ".stfb-ii, .qa-tag svg, .gs-s svg, .gs-s img, .vs-r s, .ad-r s, .cn-r s, .cn-i s, .sr-row s, .stfpg-play";

  // Holds an element on its first frame until play() is called.
  function hold(el, effect) {
    var move = el.animate([effect.from, effect.to || {}], {
      duration: effect.time,
      easing: effect.ease || EASE,
      fill: "backwards",
    });
    move.pause();
    return move;
  }

  // A sideways slider shows all its cards together, so none stays hidden past the edge.
  function trigger(el) {
    var row = el.parentElement;
    return row.scrollWidth > row.clientWidth + 4 && getComputedStyle(row).overflowX !== "visible" ? row : el;
  }

  function painted(el) {
    var css = getComputedStyle(el);
    return (
      css.boxShadow !== "none" ||
      css.backgroundImage !== "none" ||
      css.backgroundColor !== "rgba(0, 0, 0, 0)" ||
      parseFloat(css.borderTopWidth) > 0
    );
  }

  var found = [];
  Object.keys(parts).forEach(function (name) {
    article.querySelectorAll(parts[name].join(",")).forEach(function (el) {
      var box = el.getBoundingClientRect();
      // Skip hidden parts, and anything already on screen or above it.
      if (!el.getClientRects().length || box.top < innerHeight) return;
      found.push({ el: el, effect: effects[name], on: trigger(el) });
    });
  });
  // A card's own box fades in with its contents, so it never shows up empty first.
  var known = new Set(
    found.map(function (item) {
      return item.el;
    }),
  );
  found.slice().forEach(function (item) {
    for (var box = item.el.parentElement; !box.matches(".stfb-sec, .stfj"); box = box.parentElement) {
      if (known.has(box) || !painted(box) || box.getBoundingClientRect().top < innerHeight) continue;
      known.add(box);
      found.push({ el: box, effect: effects.fade, on: box });
    }
  });
  found.sort(function (a, b) {
    return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });

  var waiting = new Map();
  found.forEach(function (item) {
    item.moves = [hold(item.el, item.effect)];
    if (item.effect !== effects.fade) {
      item.el.querySelectorAll(ICONS).forEach(function (icon) {
        item.moves.push(hold(icon, effects.pop));
      });
    }
    waiting.set(item.on, (waiting.get(item.on) || []).concat(item));
  });

  function play(item, wait) {
    item.moves.forEach(function (move, i) {
      move.effect.updateTiming({ delay: wait + (i ? 180 : 0) });
      move.play();
    });
  }
  function showAll() {
    waiting.forEach(function (items) {
      items.forEach(function (item) {
        item.moves.forEach(function (move) {
          move.cancel();
        });
      });
    });
    waiting.clear();
    watch.disconnect();
  }

  var watch = new IntersectionObserver(
    function (entries) {
      var step = 0;
      entries.forEach(function (entry) {
        var items = entry.isIntersecting && waiting.get(entry.target);
        if (!items) return;
        watch.unobserve(entry.target);
        waiting.delete(entry.target);
        items.forEach(function (item) {
          play(item, Math.min(step, 6) * 75);
          if (item.effect !== effects.fade) step++;
        });
      });
    },
    { rootMargin: "0px 0px -7% 0px" },
  );
  waiting.forEach(function (items, el) {
    watch.observe(el);
  });

  // Never leave anything hidden: at the end of the page, in print, on keyboard focus, or after a layout change.
  var width = innerWidth;
  addEventListener("resize", function () {
    if (innerWidth !== width) showAll();
  });
  addEventListener("beforeprint", showAll);
  article.addEventListener("focusin", function (event) {
    waiting.forEach(function (items, el) {
      if (!el.contains(event.target)) return;
      waiting.delete(el);
      items.forEach(function (item) {
        play(item, 0);
      });
    });
  });
  addEventListener(
    "scroll",
    function () {
      if (!waiting.size || innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
      waiting.forEach(function (items, el) {
        if (el.getBoundingClientRect().top > innerHeight) return;
        waiting.delete(el);
        items.forEach(function (item) {
          play(item, 0);
        });
      });
    },
    { passive: true },
  );
})();
