const hd = document.querySelector("header");
addEventListener("scroll", () => hd.classList.toggle("s", scrollY > 10), { passive: true });
const bg = document.querySelector(".burger"),
  lk = document.querySelector(".links");
const tog = (o) => {
  lk.classList.toggle("open", o);
  document.body.classList.toggle("menu-open", o);
  document.body.style.overflow = o ? "hidden" : "";
};
bg.onclick = () => tog(!lk.classList.contains("open"));
lk.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => tog(false)));
addEventListener("resize", () => {
  if (innerWidth > 980) tog(false);
});
document.querySelectorAll("[data-count]").forEach((el) => {
  const t = +el.dataset.count,
    s = el.dataset.suf || "",
    d = +(el.dataset.dec || 0);
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let a = null;
    const f = (ts) => {
      a = a || ts;
      const p = Math.min((ts - a) / 1600, 1),
        v = t * (1 - Math.pow(1 - p, 3));
      el.textContent = (d ? v.toFixed(d) : Math.round(v).toLocaleString()) + s;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  o.observe(el);
});
document.querySelectorAll(".faq").forEach((fq) =>
  fq.querySelectorAll("details").forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open)
        fq.querySelectorAll("details").forEach((o) => {
          if (o !== d) o.open = false;
        });
    }),
  ),
);
document.querySelectorAll("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const b = f.querySelector("button");
      b.textContent = "Thank you! Dr. Whitfield’s care coordinator will reach out within 1 business day.";
      b.disabled = true;
    }),
);
const vio = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
    }),
  { threshold: 0.15 },
);
document.querySelectorAll("video").forEach((v) => vio.observe(v));
