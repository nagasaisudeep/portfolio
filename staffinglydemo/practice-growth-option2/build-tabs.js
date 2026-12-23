// "How does the build go from approval to booked visits?" - tabs for the four steps.
(function () {
  var box = document.querySelector(".bt-box");
  if (!box) return;
  var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
  var panels = [].slice.call(box.querySelectorAll('[role="tabpanel"]'));

  // On phones the steps sit in one row that slides sideways.
  var strip = box.querySelector(".bt-tabs");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  function slide(left) {
    strip.scrollTo({ left: left, behavior: calm.matches ? "auto" : "smooth" });
  }

  // The first time the row comes into view it slides over a little and back, to show that it moves.
  var touched = false;
  ["pointerdown", "keydown", "wheel"].forEach(function (name) {
    strip.addEventListener(
      name,
      function () {
        touched = true;
      },
      { passive: true },
    );
  });
  var hint = new IntersectionObserver(
    function (entries) {
      if (!entries[0].isIntersecting || strip.scrollWidth <= strip.clientWidth + 1) return;
      hint.disconnect();
      if (calm.matches) return;
      setTimeout(function () {
        if (touched) return;
        slide(130);
        setTimeout(function () {
          if (!touched) slide(0);
        }, 1100);
      }, 350);
    },
    { threshold: 1, rootMargin: "0px 0px -15% 0px" },
  );
  hint.observe(strip);

  function show(index, focus) {
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.setAttribute("aria-selected", on);
      tab.tabIndex = on ? 0 : -1;
      panels[i].classList.toggle("bt-on", on);
    });
    if (focus) tabs[index].focus({ preventScroll: true });
    slide(tabs[index].offsetLeft - strip.offsetLeft - (strip.clientWidth - tabs[index].offsetWidth) / 2);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      show(i);
    });
    tab.addEventListener("keydown", function (event) {
      var last = tabs.length - 1;
      var next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[
        event.key
      ];
      if (next === undefined) return;
      event.preventDefault();
      show(next, true);
    });
  });

  box.querySelectorAll("[data-go]").forEach(function (button) {
    button.addEventListener("click", function () {
      show(Number(button.getAttribute("data-go")) - 1, true);
    });
  });
})();
