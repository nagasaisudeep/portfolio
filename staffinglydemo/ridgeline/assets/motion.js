(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // split headings into words
  const split = (el) => {
    if (el.dataset.split) return;
    el.dataset.split = 1;
    const walk = (n) => {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) {
              f.appendChild(document.createTextNode(t));
              return;
            }
            const w = document.createElement("span");
            w.className = "w";
            const i = document.createElement("span");
            i.textContent = t;
            w.appendChild(i);
            f.appendChild(w);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
      });
    };
    walk(el);
    el.querySelectorAll(".w>span").forEach((s, i) => (s.style.transitionDelay = i * 55 + "ms"));
  };
  const STAG =
    ".dstep," +
    ".svc,.num,.stp,.ac,.hcard,.phs,.tm,.val,.tier,.cr,.creds>div,.binfo p,.gl,.srow,.cc,.ex,.tmc,.opt,.tq,.inc,.bn,.plan,.hw,.rv2,.tier,.mstop,.svc,.hstep,.team>*,.posts>*,.why>*,.nums>*,.tests>*,.svc,details,.checks li,.fgrid>*,.stats>div,.grid3>*,.grid2>*,.steps>*,.price>*,.sol>*,.ba>*,.tm>*";
  document.querySelectorAll("section,footer").forEach((sec) => {
    sec.classList.add("sx");
    sec.querySelectorAll("h1,h2").forEach(split);
    sec.querySelectorAll(STAG).forEach((el, i, all) => {
      if (el.closest(".rv") && el.classList.contains("rv")) el.classList.remove("rv");
      el.classList.add("st");
      const sib = [...el.parentNode.children].indexOf(el);
      el.style.transitionDelay = 120 + sib * 90 + "ms";
    });
  });
  if (RM) {
    document.querySelectorAll(".sx").forEach((s) => s.classList.add("sx-in"));
    return;
  }
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("sx-in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );
  document.querySelectorAll(".sx").forEach((s) => io.observe(s));
  // hero headline plays on load
  setTimeout(() => document.querySelectorAll(".hero").forEach((h) => h.classList.add("sx-in")), 120);
  // scroll progress bar
  const bar = document.createElement("div");
  bar.className = "scrollbar";
  document.body.appendChild(bar);
  const onS = () => {
    const d = document.documentElement,
      max = d.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? (scrollY || d.scrollTop) / max : 0) + ")";
  };
  addEventListener("scroll", onS, { passive: true });
  onS();
})();
