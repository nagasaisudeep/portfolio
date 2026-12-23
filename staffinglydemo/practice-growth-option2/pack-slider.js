/* "What is included" slider: arrows and a progress bar for the scrolling card list. */
(function () {
  var section = document.getElementById("what-does-a-practice-growth-package");
  var list = section && section.querySelector(".stfpg-split .stfb-ilist");
  if (!list) return;

  var bar = document.createElement("div");
  bar.className = "pack-nav";
  bar.innerHTML =
    '<div class="pack-track" aria-hidden="true"><i></i></div>' +
    '<button type="button" aria-label="Previous items"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button>' +
    '<button type="button" aria-label="Next items"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>';
  list.after(bar);

  var fill = bar.querySelector("i");
  var buttons = bar.querySelectorAll("button");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  // Exactly one card is lit: the hovered one, otherwise the first card in view.
  var cards = Array.prototype.slice.call(list.children);
  var hovered = null;

  function light() {
    var start = list.getBoundingClientRect().left + parseFloat(getComputedStyle(list).paddingLeft) - 40;
    var lit =
      hovered ||
      cards.filter(function (card) {
        return card.getBoundingClientRect().left >= start;
      })[0];
    cards.forEach(function (card) {
      card.classList.toggle("on", card === lit);
    });
  }

  cards.forEach(function (card) {
    card.addEventListener("pointerenter", function () {
      hovered = card;
      light();
    });
  });
  list.addEventListener("pointerleave", function () {
    hovered = null;
    light();
  });

  function update() {
    var max = list.scrollWidth - list.clientWidth;
    fill.style.width = (list.clientWidth / list.scrollWidth) * 100 + "%";
    fill.style.left = (list.scrollLeft / list.scrollWidth) * 100 + "%";
    buttons[0].disabled = list.scrollLeft < 4;
    buttons[1].disabled = list.scrollLeft > max - 4;
    light();
  }

  function move(direction) {
    var style = getComputedStyle(list);
    var page =
      list.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + parseFloat(style.columnGap);
    list.scrollBy({ left: direction * page, behavior: calm.matches ? "auto" : "smooth" });
  }

  // Keyboard users can focus the list and scroll it with the arrow keys.
  list.tabIndex = 0;

  buttons[0].addEventListener("click", move.bind(null, -1));
  buttons[1].addEventListener("click", move.bind(null, 1));
  list.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(list);
  update();
})();
