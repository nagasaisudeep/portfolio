// "Why does a brochure website not bring in patients?" - moves the highlight through the four steps.
(function () {
  var section = document.getElementById("why-does-a-brochure-website-not");
  if (!section) return;
  var steps = [].slice.call(section.querySelectorAll(".stfb-ilist > li"));
  var visual = section.querySelector(".br-v");
  if (!visual || !steps.length) return;

  function show(index) {
    steps.forEach(function (step, i) {
      step.classList.toggle("br-on", i === index);
    });
    visual.setAttribute("data-step", index + 1);
  }

  steps.forEach(function (step, i) {
    step.addEventListener("click", function () {
      show(i);
    });
    step.addEventListener("mouseenter", function () {
      if (!step.classList.contains("br-on")) show(i);
    });
    step.addEventListener("animationend", function (event) {
      if (event.animationName === "br-fill") show((i + 1) % steps.length);
    });
  });

  // Only run while the section is on screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        section.classList.toggle("br-run", entries[0].isIntersecting);
      },
      { threshold: 0.35 },
    ).observe(section);
  }
})();
