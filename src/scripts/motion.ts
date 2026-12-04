// v2 motion, ported from the main Octopusbot site (staging-v2, site/js/v2.js):
// scroll reveal, headings rising word by word, count-ups, scroll progress bar, hero parallax (scroll and mouse),
// card tilt, cursor spotlight and magnetic buttons. No cursor ring.
// Everything is progressive: without JavaScript, or with reduced motion, the page shows in full and nothing moves.
// Pointer effects run only with a mouse or trackpad, never on touch.
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!reduce) {
  root.classList.add("motion");
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

  // Scroll progress bar.
  const bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  const setBar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
  };
  addEventListener("scroll", setBar, { passive: true });
  setBar();

  // Scroll reveal, staggered within each group of siblings.
  const groups = "[data-rv-group], .grid, ol, ul";
  const items = () => document.querySelectorAll<HTMLElement>(".words, [data-rv], .card, .v2-feature, .help-panel, .v2-head > p");
  if ("IntersectionObserver" in window) {
    // Section headings rise in word by word (plain-text headings only, so links and icons are never rebuilt).
    document.querySelectorAll<HTMLElement>(".v2-h2").forEach((h) => {
      if (h.children.length) return;
      const words = (h.textContent || "").trim().split(/\s+/);
      h.setAttribute("aria-label", words.join(" "));
      h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span></span>`).join(" ");
      h.classList.add("words");
    });
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    items().forEach((el) => {
      if (el.closest(".v2-hero, dialog, .menu, details[open] details")) return;
      // Anything already on screen at load shows straight away, so nothing above the fold flickers.
      if (el.getBoundingClientRect().top < innerHeight * 0.92) { el.classList.add("in"); if (!el.classList.contains("words")) return; }
      const parent = el.parentElement?.closest(groups);
      const sibs = parent ? [...parent.children] : [];
      const host = sibs.find((s) => s === el || s.contains(el));
      const i = Math.max(0, host ? sibs.indexOf(host) : 0);
      el.style.setProperty("--d", `${Math.min(i, 6) * 70}ms`);
      if (!el.classList.contains("words")) el.classList.add("rv");
      io.observe(el);
    });
  }

  // Count-up: big figures marked data-count that start with a number (keeps signs, units and the final text exactly).
  const numRe = /^([~+−-]?)(\d[\d,]*(?:\.\d+)?)(.*)$/s;
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const final = el.textContent || "";
    const m = final.trim().match(numRe);
    if (!m) return;
    const [, pre, num, suf] = m;
    const end = parseFloat(num.replace(/,/g, ""));
    const dec = (num.split(".")[1] || "").length;
    const fmt = (v: number) => v.toFixed(dec);
    el.style.fontVariantNumeric = "tabular-nums";
    const run = () => {
      const t0 = performance.now(), dur = 1300;
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 3);
        el.textContent = p < 1 ? pre + fmt(end * k) + suf : final;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
  });

  // Hero: photo drifts slower than the page on scroll.
  const heroImg = document.querySelector<HTMLElement>(".v2-hero-media > img");
  if (heroImg) {
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { heroImg.style.translate = `0 ${Math.min(scrollY, innerHeight) * 0.06}px`; ticking = false; });
    }, { passive: true });
  }

  if (fine) {
    // Hero follows the mouse: photo shifts against it, text with it, and a soft light tracks the pointer.
    const hero = document.querySelector<HTMLElement>(".v2-hero");
    if (hero && heroImg) {
      const txt = hero.querySelector<HTMLElement>(".v2-hero-in, .v2-sub-in");
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const loop = () => {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        heroImg.style.transform = `translate3d(${cx * -18}px, ${cy * -12}px, 0) scale(1.05)`;
        if (txt) txt.style.translate = `${cx * 8}px ${cy * 6}px`;
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
      };
      hero.addEventListener("pointermove", (e) => {
        if ((e.target as HTMLElement).closest(".of-hdr, .v2-search")) return; // the menu bar stays still
        const r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
        hero.style.setProperty("--hx", `${e.clientX - r.left}px`);
        hero.style.setProperty("--hy", `${e.clientY - r.top}px`);
        if (!raf) raf = requestAnimationFrame(loop);
      });
      hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
      hero.classList.add("glow");
    }

    // Cards lean towards the cursor.
    document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
      const max = 5;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform .12s ease-out, box-shadow .35s";
        el.style.transform = `perspective(1000px) rotateX(${(-dy * max).toFixed(2)}deg) rotateY(${(dx * max).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transition = "transform .6s cubic-bezier(.2,.7,.2,1), box-shadow .35s"; el.style.transform = ""; });
    });

    // Cursor spotlight on cards and dark panels.
    document.querySelectorAll<HTMLElement>(".card-link, .v2-feature, .help-panel, [data-spot]").forEach((el) => {
      el.classList.add("spot");
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    // Magnetic buttons.
    document.querySelectorAll<HTMLElement>("[data-magnet], .v2-hero .btn, .v2-feature .btn, .help-panel .btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
  }
}
