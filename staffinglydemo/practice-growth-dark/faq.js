// Turns the question and answer pairs into an FAQ that opens one row at a time:
// two questions per row on desktop, one on phones and tablets. Without JavaScript every answer shows.
(function () {
  var list = document.querySelector("#discussion .stfb-disc");
  if (!list) return;
  var desktop = window.matchMedia("(min-width:1101px)");
  function columns() {
    return desktop.matches ? 2 : 1;
  }
  var pairs = Array.prototype.slice.call(list.querySelectorAll(".stfb-dpair"));

  function question(pair) {
    return pair.querySelector(".stfb-dq");
  }

  // Two questions sit side by side, so both answers in a row open and close together.
  function open(target) {
    var row = target ? Math.floor(pairs.indexOf(target) / columns()) : -1;
    pairs.forEach(function (pair, i) {
      var on = Math.floor(i / columns()) === row;
      pair.classList.toggle("open", on);
      question(pair).setAttribute("aria-expanded", String(on));
    });
  }

  function toggle(pair) {
    open(pair.classList.contains("open") ? null : pair);
  }

  pairs.forEach(function (pair, i) {
    pair.querySelector(".stfb-da").id = "faq-answer-" + (i + 1);
    question(pair).addEventListener("click", function () {
      toggle(pair);
    });
    question(pair).addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggle(pair);
    });
  });

  list.classList.add("faq");
  pairs.forEach(function (pair, i) {
    question(pair).setAttribute("role", "button");
    question(pair).setAttribute("tabindex", "0");
    question(pair).setAttribute("aria-controls", "faq-answer-" + (i + 1));
  });
  desktop.addEventListener("change", function () {
    open(pairs[0]);
  });
  open(pairs[0]);
})();
