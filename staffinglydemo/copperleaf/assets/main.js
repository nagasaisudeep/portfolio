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
// counters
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
// testimonials
document.querySelectorAll(".tsec").forEach((t) => {
  const S = [...t.querySelectorAll(".slide")],
    D = [...t.querySelectorAll(".sdots button")];
  let i = 0,
    tm;
  const go = (k) => {
    i = (k + S.length) % S.length;
    S.forEach((s, j) => s.classList.toggle("on", j === i));
    D.forEach((d, j) => d.classList.toggle("on", j === i));
  };
  D.forEach(
    (d, j) =>
      (d.onclick = () => {
        go(j);
        clearInterval(tm);
      }),
  );
  go(0);
  tm = setInterval(() => go(i + 1), 6000);
});
// faq single open
document.querySelectorAll(".faq details").forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open)
      document.querySelectorAll(".faq details").forEach((o) => {
        if (o !== d) o.open = false;
      });
  }),
);
// forms
document.querySelectorAll("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const b = f.querySelector("button");
      b.innerHTML =
        'Sent <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>';
      b.disabled = true;
    }),
);
// video
const PL =
    '<svg class="ic" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>',
  PA =
    '<svg class="ic" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
document.querySelectorAll(".playb").forEach(
  (b) =>
    (b.onclick = () => {
      const v = b.closest(".vid").querySelector("video");
      if (v.paused) {
        v.play();
        b.innerHTML = PA;
      } else {
        v.pause();
        b.innerHTML = PL;
      }
    }),
);
const vio = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
    }),
  { threshold: 0.2 },
);
document.querySelectorAll("video").forEach((v) => vio.observe(v));
