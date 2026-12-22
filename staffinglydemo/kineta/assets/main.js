const nav = document.querySelector("nav");
const onS = (e) => {
  const t = e && e.target && e.target.scrollTop !== undefined ? e.target.scrollTop : 0;
  nav.classList.toggle("s", Math.max(scrollY, t, document.documentElement.scrollTop, document.body.scrollTop) > 40);
};
addEventListener("scroll", onS, true);
onS();
const bg = document.querySelector(".burger"),
  lk = document.querySelector(".links");
if (!lk.querySelector(".m-cta")) {
  const c = document.createElement("a");
  c.href = "book-appointment.html";
  c.className = "btn btn-d m-cta";
  c.textContent = "Book a Session";
  lk.appendChild(c);
}
const tog = (o) => {
  lk.classList.toggle("open", o);
  bg.classList.toggle("x", o);
  bg.textContent = o ? "✕" : "☰";
  document.body.classList.toggle("menu-open", o);
};
bg.onclick = () => tog(!lk.classList.contains("open"));
lk.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => tog(false)));
addEventListener("resize", () => {
  if (innerWidth > 900) tog(false);
});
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
document.querySelectorAll(".rv").forEach((el, i) => {
  el.style.transitionDelay = (el.dataset.d || 0) + "ms";
  io.observe(el);
});
document.querySelectorAll("[data-count]").forEach((el) => {
  const t = parseFloat(el.dataset.count),
    suf = el.dataset.suf || "",
    dec = t % 1 ? 1 : 0;
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let s = null;
    const f = (ts) => {
      s = s || ts;
      const p = Math.min((ts - s) / 1600, 1),
        v = t * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  o.observe(el);
});
document.querySelectorAll("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const b = f.querySelector("button");
      b.textContent = "Request sent ✓";
      b.style.background = "#0F8B6C";
    }),
);
