// Desktop only: every card in the vendors section shows exactly three lines of text.
// Longer text is cut at three lines with a "See more" button. Shorter text is narrowed to fill three.
// The full text always stays in the page. Phones keep the plain paragraphs.
(function () {
  var LINES = 3;
  var desktop = window.matchMedia("(min-width:1101px)");
  var texts = Array.prototype.slice.call(document.querySelectorAll("#why-do-practice-growth-plans-fall .stfw-s"));
  var items = texts.map(function (el) {
    return { el: el, full: el.textContent, open: false };
  });
  if (!items.length) return;

  function lines(el) {
    return Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
  }

  function reset(item) {
    item.el.textContent = item.full;
    item.el.style.removeProperty("max-width");
    item.el.style.removeProperty("text-wrap");
  }

  function shorten(item) {
    var words = item.full.split(" ");
    var start = document.createTextNode("");
    var dots = document.createElement("span");
    var rest = document.createElement("span");
    var button = document.createElement("button");
    dots.textContent = "… ";
    button.type = "button";
    button.className = "stfw-more";
    item.el.textContent = "";
    item.el.append(start, dots, rest, button);

    function show() {
      dots.hidden = item.open;
      rest.hidden = !item.open;
      button.textContent = item.open ? "See less" : "See more";
      button.setAttribute("aria-expanded", String(item.open));
    }

    var wasOpen = item.open;
    item.open = false;
    show();
    var count = words.length;
    do {
      count--;
      start.data = words.slice(0, count).join(" ");
    } while (count > 1 && lines(item.el) > LINES);
    rest.textContent = " " + words.slice(count).join(" ") + " ";
    item.open = wasOpen;
    show();

    button.addEventListener("click", function () {
      item.open = !item.open;
      show();
    });
  }

  function fillLines(item) {
    var width = item.el.getBoundingClientRect().width;
    item.el.style.setProperty("text-wrap", "balance", "important");
    while (lines(item.el) < LINES && width > 90) {
      width -= 4;
      item.el.style.setProperty("max-width", width + "px", "important");
    }
  }

  function fit() {
    items.forEach(function (item) {
      reset(item);
      if (!desktop.matches) return;
      var count = lines(item.el);
      if (count > LINES) shorten(item);
      else if (count < LINES) fillLines(item);
    });
  }

  var timer;
  var lastWidth = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(fit, 120);
  });
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
})();
