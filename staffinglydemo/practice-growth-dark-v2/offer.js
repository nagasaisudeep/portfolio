// Offer card: opens on every page load, or any time from the strip at the top of the page.
// On phones it is a sheet that slides up from the bottom and can be swiped down.
// Closing it shrinks it into a small box at the bottom left, which reopens it or can be dismissed until the next load.
(function () {
  var card = document.getElementById("offer-card");
  var strip = document.getElementById("offer-strip");
  var mini = document.getElementById("offer-mini");
  if (!card || !card.showModal) return;

  var shown = false;
  var dismissed = false;
  var closing = false;
  var phone = matchMedia("(max-width: 760px)");
  var pulled = 0;
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  function open() {
    shown = true;
    mini.hidden = true;
    if (!card.open) card.showModal();
  }

  function shrink() {
    if (closing || !card.open) return;
    if (dismissed || calm.matches || !card.animate) return card.close();
    closing = true;
    if (phone.matches) return slideDown();
    mini.hidden = false;
    mini.style.visibility = "hidden";
    var from = card.getBoundingClientRect();
    var to = mini.getBoundingClientRect();
    var x = to.left + to.width / 2 - (from.left + from.width / 2);
    var y = to.top + to.height / 2 - (from.top + from.height / 2);
    var time = { duration: 480, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" };
    var end = "translate(" + x + "px," + y + "px) scale(" + to.width / from.width + "," + to.height / from.height + ")";
    var moves = [
      card.animate(
        [
          { transform: "none", opacity: 1 },
          { opacity: 1, offset: 0.65 },
          { transform: end, opacity: 0 },
        ],
        time,
      ),
      card.animate([{ opacity: 1 }, { opacity: 0 }], Object.assign({ pseudoElement: "::backdrop" }, time)),
    ];
    finish(moves, time.duration);
  }

  function slideDown() {
    var time = { duration: 340, easing: "cubic-bezier(.4,0,.7,.4)", fill: "forwards" };
    var moves = [
      card.animate([{ transform: "translateY(" + pulled + "px)" }, { transform: "translateY(100%)" }], time),
      card.animate([{ opacity: 1 }, { opacity: 0 }], Object.assign({ pseudoElement: "::backdrop" }, time)),
    ];
    finish(moves, time.duration);
  }

  function finish(moves, wait) {
    // A timer, not the animation's own event, so the card always closes even in a tab that is not drawing.
    setTimeout(function () {
      card.close();
      moves.forEach(function (move) {
        move.cancel();
      });
      card.style.transform = "";
      pulled = 0;
      closing = false;
    }, wait);
  }

  // Phones: pull the sheet down to close it.
  var startY = null;
  card.addEventListener(
    "touchstart",
    function (event) {
      startY = phone.matches && !closing && card.scrollTop <= 0 ? event.touches[0].clientY : null;
    },
    { passive: true },
  );
  card.addEventListener(
    "touchmove",
    function (event) {
      if (startY === null || closing) return;
      var distance = event.touches[0].clientY - startY;
      if (distance <= 0 && !pulled) return void (startY = null);
      pulled = Math.max(0, distance);
      if (event.cancelable) event.preventDefault();
      card.style.transform = "translateY(" + pulled + "px)";
    },
    { passive: false },
  );
  function release() {
    startY = null;
    if (!pulled || closing) return;
    if (pulled > 90) {
      shrink();
      if (closing) return;
    } else if (card.animate) {
      card.animate([{ transform: "translateY(" + pulled + "px)" }, { transform: "none" }], {
        duration: 200,
        easing: "ease-out",
      });
    }
    pulled = 0;
    card.style.transform = "";
  }
  card.addEventListener("touchend", release);
  card.addEventListener("touchcancel", release);

  strip.addEventListener("click", open);
  card.addEventListener("click", function (event) {
    // The close button, or a click on the dark area around the card.
    if (event.target === card || event.target.closest(".offer-x")) shrink();
  });
  card.addEventListener("cancel", function (event) {
    event.preventDefault();
    shrink();
  });
  card.addEventListener("close", function () {
    mini.style.visibility = "";
    mini.hidden = dismissed;
  });
  mini.addEventListener("click", function (event) {
    if (!event.target.closest(".offer-mx")) return open();
    dismissed = true;
    mini.hidden = true;
  });

  setTimeout(function () {
    // Do not interrupt someone who is typing, has another window open, or already saw the card.
    var busy =
      document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (!shown && !busy) open();
  }, 1500);
})();
