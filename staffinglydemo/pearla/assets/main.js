const nav = document.querySelector("nav");
const onS = (e) => {
  const t = e && e.target && e.target.scrollTop !== undefined ? e.target.scrollTop : 0;
  nav.classList.toggle("s", Math.max(scrollY, t, document.documentElement.scrollTop, document.body.scrollTop) > 40);
};
addEventListener("scroll", onS, true);
onS();
// mobile menu
const bg = document.querySelector(".burger"),
  lk = document.querySelector(".links");
const tog = (o) => {
  lk.classList.toggle("open", o);
  bg.classList.toggle("x", o);
  bg.textContent = o ? "✕" : "☰";
  document.body.classList.toggle("menu-open", o);
};
bg.onclick = () => tog(!lk.classList.contains("open"));
lk.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => tog(false)));
addEventListener("resize", () => {
  if (innerWidth > 980) tog(false);
});
// reveal
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 },
);
document.querySelectorAll(".rv").forEach((el) => {
  el.style.transitionDelay = (el.dataset.d || 0) + "ms";
  io.observe(el);
});
// counters
document.querySelectorAll("[data-count]").forEach((el) => {
  const t = parseFloat(el.dataset.count),
    suf = el.dataset.suf || "";
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let s = null;
    const f = (ts) => {
      s = s || ts;
      const p = Math.min((ts - s) / 1600, 1);
      el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))).toLocaleString() + suf;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  o.observe(el);
});
// forms
document.querySelectorAll("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const b = f.querySelector("button");
      b.textContent = "Request sent ✓";
      b.style.background = "#066E77";
    }),
);
// before/after compare sliders
document.querySelectorAll(".cmp").forEach((c) => {
  const a = c.querySelector(".after"),
    h = c.querySelector(".hnd");
  let drag = false;
  const set = (x) => {
    const r = c.getBoundingClientRect();
    let p = Math.min(Math.max((x - r.left) / r.width, 0), 1) * 100;
    a.style.clipPath = `inset(0 0 0 ${p}%)`;
    h.style.left = p + "%";
  };
  c.addEventListener("pointerdown", (e) => {
    drag = true;
    c.setPointerCapture(e.pointerId);
    set(e.clientX);
  });
  c.addEventListener("pointermove", (e) => {
    if (drag) set(e.clientX);
  });
  c.addEventListener("pointerup", () => (drag = false));
  // gentle intro sweep
  const o = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      let t0 = null;
      const run = (ts) => {
        t0 = t0 || ts;
        const k = (ts - t0) / 1800;
        if (k > 1 || drag) return;
        const p = 50 + Math.sin(k * Math.PI * 2) * 22;
        a.style.clipPath = `inset(0 0 0 ${p}%)`;
        h.style.left = p + "%";
        requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    },
    { threshold: 0.5 },
  );
  o.observe(c);
});
// services rail arrows
document.querySelectorAll("[data-rail]").forEach((w) => {
  const r = document.querySelector(w.dataset.rail);
  w.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () =>
        r.scrollBy({ left: (b.dataset.dir === "l" ? -1 : 1) * r.clientWidth * 0.8, behavior: "smooth" })),
  );
});
// team profile switcher
const feat = document.querySelector(".tfeat");
if (feat) {
  document.querySelectorAll(".tcard").forEach((c) =>
    c.addEventListener("click", () => {
      document.querySelectorAll(".tcard").forEach((x) => x.classList.remove("on"));
      c.classList.add("on");
      const im = feat.querySelector("img"),
        q = feat.querySelector("blockquote"),
        w = feat.querySelector(".who"),
        tg = feat.querySelector(".tags");
      [im, q].forEach((e) => e.classList.add("fade"));
      setTimeout(() => {
        im.src = c.dataset.img;
        q.textContent = c.dataset.bio;
        w.innerHTML = `<b>${c.dataset.name}</b><span>${c.dataset.role}</span>`;
        tg.innerHTML = c.dataset.tags
          .split("|")
          .map((t) => `<span class="chip">${t}</span>`)
          .join("");
        [im, q].forEach((e) => e.classList.remove("fade"));
      }, 350);
      if (innerWidth < 980) feat.scrollIntoView({ behavior: "smooth", block: "start" });
    }),
  );
}
// faq: one open at a time
document.querySelectorAll(".faqw").forEach((w) =>
  w.querySelectorAll("details").forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open)
        w.querySelectorAll("details").forEach((o) => {
          if (o !== d) o.open = false;
        });
    }),
  ),
);
