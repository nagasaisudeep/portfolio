// Portfolio previews: shows the chosen website in a window on this page instead of a new tab.
(function () {
  var gallery = document.querySelector("#where-can-i-see-the-website .stfd-gallery");
  if (!gallery || !window.HTMLDialogElement) return;

  var box = document.createElement("dialog");
  box.id = "site-preview";
  box.setAttribute("aria-labelledby", "site-preview-title");
  box.innerHTML =
    '<div class="sp-bar"><p id="site-preview-title"></p>' +
    '<button type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>' +
    '<div class="sp-page"><p class="sp-wait">Loading preview</p></div>';
  document.body.appendChild(box);
  var title = box.querySelector("#site-preview-title");
  var page = box.querySelector(".sp-page");
  var root = document.documentElement;

  function open(link) {
    var name = link.closest(".stfpg-card").querySelector("b").textContent;
    var frame = document.createElement("iframe");
    title.textContent = name;
    frame.title = name + " website preview";
    frame.src = link.href;
    frame.addEventListener("load", function () {
      page.classList.add("ready");
    });
    page.classList.remove("ready");
    page.appendChild(frame);
    root.style.overflow = "hidden";
    box.showModal();
    // Lets the phone's Back button close the preview.
    history.pushState({ sitePreview: true }, "");
  }

  gallery.addEventListener("click", function (event) {
    var link = event.target.closest(".stfpg-card a[href]");
    // Ctrl, Cmd, Shift or middle click still opens a new tab, because the visitor asked for one.
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
    event.preventDefault();
    open(link);
  });
  box.addEventListener("click", function (event) {
    if (event.target === box || event.target.closest(".sp-bar button")) box.close();
  });
  box.addEventListener("close", function () {
    var frame = page.querySelector("iframe");
    if (frame) frame.remove();
    root.style.overflow = "";
    if (history.state && history.state.sitePreview) history.back();
  });
  addEventListener("popstate", function () {
    if (box.open && !(history.state && history.state.sitePreview)) box.close();
  });
})();

// "Full portfolio": a small note until that page is ready. To go live, set the link's href and delete this block.
(function () {
  var link = document.querySelector("#where-can-i-see-the-website .stfd-more a");
  if (!link || !window.HTMLDialogElement) return;

  var note = document.createElement("dialog");
  note.id = "portfolio-soon";
  note.setAttribute("aria-labelledby", "portfolio-soon-title");
  note.innerHTML =
    '<p id="portfolio-soon-title">We’re building this page</p>' +
    "<p>Our full portfolio is coming soon.</p>" +
    '<button type="button">OK</button>';
  document.body.appendChild(note);

  link.setAttribute("role", "button");
  link.setAttribute("aria-haspopup", "dialog");
  link.addEventListener("click", function (event) {
    event.preventDefault();
    note.showModal();
  });
  link.addEventListener("keydown", function (event) {
    if (event.key !== " ") return;
    event.preventDefault();
    note.showModal();
  });
  note.addEventListener("click", function (event) {
    if (event.target === note || event.target.closest("button")) note.close();
  });
})();
