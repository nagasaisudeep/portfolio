const hd = document.querySelector("header");
addEventListener("scroll", () => hd.classList.toggle("s", scrollY > 20), { passive: true });
const bg = document.querySelector(".burger"),
  lk = document.querySelector(".links");
const M =
    '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  X =
    '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
bg.innerHTML = M;
const tog = (o) => {
  lk.classList.toggle("open", o);
  bg.innerHTML = o ? X : M;
  document.body.classList.toggle("menu-open", o);
};
bg.onclick = () => tog(!lk.classList.contains("open"));
lk.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => tog(false)));
addEventListener("resize", () => {
  if (innerWidth > 960) tog(false);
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
document.querySelectorAll(".rv").forEach((el) => io.observe(el));
document.querySelectorAll("[data-count]").forEach((el) => {
  const t = +el.dataset.count,
    s = el.dataset.suf || "";
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let a = null;
    const f = (ts) => {
      a = a || ts;
      const p = Math.min((ts - a) / 1500, 1);
      el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))).toLocaleString() + s;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  o.observe(el);
});
document.querySelectorAll(".bio button").forEach(
  (b) =>
    (b.onclick = () => {
      const bio = b.closest(".bio");
      bio.classList.toggle("open");
      b.textContent = bio.classList.contains("open") ? "Show less" : "Read full profile";
    }),
);
// video rail
document.querySelectorAll(".vbox").forEach((v) => {
  const r = v.querySelector(".vrail"),
    cards = [...r.children],
    dots = v.querySelector(".dots");
  dots.innerHTML = cards.map(() => "<i></i>").join("");
  const D = [...dots.children];
  const upd = () => {
    const i = Math.round(r.scrollLeft / (cards[0].offsetWidth + 24));
    D.forEach((d, k) => d.classList.toggle("on", k === Math.min(i, D.length - 1)));
  };
  r.addEventListener("scroll", upd, { passive: true });
  upd();
  v.querySelectorAll(".vnav button").forEach(
    (b) =>
      (b.onclick = () => {
        const step = cards[0].offsetWidth + 24;
        const end = r.scrollLeft + r.clientWidth >= r.scrollWidth - 5;
        r.scrollTo({
          left: b.dataset.d === "n" ? (end ? 0 : r.scrollLeft + step) : r.scrollLeft - step,
          behavior: "smooth",
        });
      }),
  );
  let t = setInterval(() => v.querySelector("[data-d=n]").click(), 4500);
  v.addEventListener("mouseenter", () => clearInterval(t));
  const m = document.querySelector(".modal");
  cards.forEach(
    (c) =>
      (c.onclick = () => {
        const mv = m.querySelector("video");
        mv.poster = c.querySelector("img").src;
        mv.currentTime = 0;
        mv.play().catch(() => {});
        m.querySelector("h3").textContent = c.querySelector("h3").textContent;
        m.classList.add("show");
      }),
  );
  m.onclick = (e) => {
    if (e.target === m || e.target.tagName === "BUTTON") m.classList.remove("show");
    m.querySelector("video").pause();
  };
});
document.querySelectorAll("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const b = f.querySelector("button");
      b.innerHTML =
        'Request received <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>';
      b.disabled = true;
    }),
);
