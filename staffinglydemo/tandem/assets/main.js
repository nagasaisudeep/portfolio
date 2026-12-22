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
  if (innerWidth > 960) tog(false);
});
document.querySelectorAll("[data-count]").forEach((el) => {
  const t = +el.dataset.count,
    s = el.dataset.suf || "";
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let a = null;
    const f = (ts) => {
      a = a || ts;
      const p = Math.min((ts - a) / 1600, 1);
      el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))).toLocaleString() + s;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  o.observe(el);
});
document.querySelectorAll(".faq details").forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open)
      document.querySelectorAll(".faq details").forEach((o) => {
        if (o !== d) o.open = false;
      });
  }),
);
document.querySelectorAll("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const b = f.querySelector("button");
      b.innerHTML = "Request sent, we'll call you within 1 business day";
      b.disabled = true;
    }),
);
// videos: play only when visible, pause button
const vio = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) {
        v.play().catch(() => {});
      } else v.pause();
    }),
  { threshold: 0.2 },
);
document.querySelectorAll("video").forEach((v) => vio.observe(v));
document.querySelectorAll(".snd").forEach(
  (b) =>
    (b.onclick = () => {
      const v = b.parentNode.querySelector("video");
      if (v.paused) {
        v.play();
        b.style.opacity = 1;
      } else {
        v.pause();
        b.style.opacity = 0.6;
      }
    }),
);
