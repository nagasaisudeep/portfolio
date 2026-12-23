/* Phones and tablets: the trust row and the U.S.-based line each run as one moving line,
   and the dial's buttons sit outside the tilted dial so they stay straight. Desktop is unchanged. */
(function () {
  var hero = document.getElementById("stf-hero");
  if (!hero) return;
  var small = matchMedia("(max-width:1100px)");
  var tilt = hero.querySelector(".tilt"),
    stage = hero.querySelector(".stage"),
    buttons = hero.querySelector(".ctl");
  var COPIES = 4; // enough to fill the widest tablet; the CSS moves the line by one copy

  function make(name) {
    var el = document.createElement("div");
    el.className = name;
    return el;
  }
  var lines = [hero.querySelector(".stfh-trust>div"), document.querySelector(".stfh-note")]
    .filter(Boolean)
    .map(function (box) {
      return { box: box, items: [].slice.call(box.children) };
    });

  function flow(line) {
    var view = make("stfl-view"),
      run = make("stfl-run");
    for (var n = 0; n < COPIES; n++) {
      var set = make("stfl-set");
      line.items.forEach(function (item) {
        set.appendChild(n ? item.cloneNode(true) : item);
      });
      if (n) set.setAttribute("aria-hidden", "true");
      run.appendChild(set);
    }
    view.appendChild(run);
    line.box.replaceChildren(view);
  }
  function apply() {
    lines.forEach(function (line) {
      if (small.matches) flow(line);
      else line.box.replaceChildren.apply(line.box, line.items);
    });
    (small.matches ? stage : tilt).appendChild(buttons);
  }
  small.addEventListener("change", apply);
  if (small.matches) apply();
})();
