const nav = document.querySelector("nav");
const onS = () => nav.classList.toggle("s", Math.max(scrollY, document.documentElement.scrollTop) > 30);
addEventListener("scroll", onS, true);
onS();
const bg = document.querySelector(".burger"),
  lk = document.querySelector(".links");
const tog = (o) => {
  lk.classList.toggle("open", o);
  bg.textContent = o ? "✕" : "☰";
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
document.querySelectorAll(".rv").forEach((el) => {
  el.style.transitionDelay = (el.dataset.d || 0) + "ms";
  io.observe(el);
});
document.querySelectorAll("[data-count]").forEach((el) => {
  const t = parseFloat(el.dataset.count),
    suf = el.dataset.suf || "";
  const o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let s = null;
    const f = (ts) => {
      s = s || ts;
      const p = Math.min((ts - s) / 1700, 1);
      el.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))) + suf;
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
      b.textContent = "Request received ✓";
      b.disabled = true;
    }),
);
// stacked cards: shrink cards as the next one covers them
const cards = [...document.querySelectorAll(".scard")];
if (cards.length) {
  const upd = () => {
    cards.forEach((c, i) => {
      const n = cards[i + 1];
      if (!n) {
        c.style.transform = "";
        return;
      }
      const r = n.getBoundingClientRect(),
        top = c.getBoundingClientRect().top;
      const k = Math.min(Math.max((innerHeight - r.top) / (innerHeight - top), 0), 1);
      c.style.transform = `scale(${1 - k * 0.06})`;
      c.style.filter = `brightness(${1 - k * 0.25})`;
    });
  };
  addEventListener("scroll", upd, { passive: true });
  upd();
}
// booking calendar
document.querySelectorAll(".book").forEach((b) => {
  const cal = b.querySelector(".cal"),
    title = b.querySelector(".calh b"),
    day = b.querySelector(".dayt"),
    slots = b.querySelector(".slots"),
    cf = b.querySelector(".confirm");
  let d = new Date();
  d.setDate(1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const T = ["9:00am", "10:00am", "11:30am", "12:30pm", "1:30pm", "3:00pm", "4:00pm", "5:30pm", "6:30pm", "7:30pm"];
  const pick = (dt) => {
    day.textContent = dt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    slots.innerHTML = T.filter((_, i) => (i + dt.getDate()) % 3)
      .map((t) => `<button>${t}</button>`)
      .join("");
    cf.classList.remove("show");
    slots.querySelectorAll("button").forEach(
      (s) =>
        (s.onclick = () => {
          slots.querySelectorAll("button").forEach((x) => x.classList.remove("sel"));
          s.classList.add("sel");
          cf.querySelector("span").textContent = day.textContent + " · " + s.textContent;
          cf.classList.add("show");
        }),
    );
  };
  const draw = () => {
    title.textContent = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const off = (d.getDay() + 6) % 7,
      n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    let h =
      "MonTueWedThuFriSatSun"
        .match(/.../g)
        .map((x) => `<span>${x}</span>`)
        .join("") + "<i></i>".repeat(off);
    for (let i = 1; i <= n; i++) {
      const dt = new Date(d.getFullYear(), d.getMonth(), i);
      const ok = dt >= today && dt.getDay() !== 0;
      h += `<button class="${ok ? "av2" : ""}" ${ok ? "" : "disabled"} data-d="${i}">${i}</button>`;
    }
    cal.innerHTML = h;
    cal.querySelectorAll(".av2").forEach(
      (x) =>
        (x.onclick = () => {
          cal.querySelectorAll(".sel").forEach((s) => s.classList.remove("sel"));
          x.classList.add("sel");
          pick(new Date(d.getFullYear(), d.getMonth(), +x.dataset.d));
        }),
    );
    const f = cal.querySelector(".av2");
    if (f) {
      f.classList.add("sel");
      pick(new Date(d.getFullYear(), d.getMonth(), +f.dataset.d));
    }
  };
  b.querySelectorAll(".calh button").forEach(
    (x) =>
      (x.onclick = () => {
        d.setMonth(d.getMonth() + (x.dataset.dir === "p" ? -1 : 1));
        draw();
      }),
  );
  cf.querySelector("button").onclick = (e) => {
    e.target.textContent = "Booked ✓";
  };
  draw();
});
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
