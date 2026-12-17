/* Thomas.exe — editorial motion: scroll reveals, image wipes, split headlines, parallax.
   Any element with .rv, .wipe or .split animates in when it scrolls into view,
   including elements rendered later inside app windows. Respects reduced motion. */
(() => {
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("rm");
  const SEL = ".rv,.wipe,.split,.hs-rev";
  const split = (el) => {
    if (el.dataset.split) return; el.dataset.split = "1";
    let n = 0; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const ts = [];
    while (w.nextNode()) ts.push(w.currentNode);
    ts.forEach((t) => {
      const f = document.createDocumentFragment();
      t.textContent.split(/(\s+)/).forEach((word) => {
        if (!word) return;
        if (/^\s+$/.test(word)) { f.append(" "); return; }
        const wd = document.createElement("span"); wd.className = "sx-w";
        [...word].forEach((c) => {
          const s = document.createElement("span"), i = document.createElement("span");
          s.className = "sx-c"; i.className = "sx-i"; i.textContent = c; i.style.transitionDelay = n++ * 28 + "ms";
          s.append(i); wd.append(s);
        });
        f.append(wd);
      });
      t.replaceWith(f);
    });
  };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { const t = e.target.__rev || e.target; t.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 }) : null;
  const reg = (el) => {
    if (el.dataset.mo) return; el.dataset.mo = "1";
    if (el.classList.contains("split")) split(el);
    if (el.dataset.d) el.style.transitionDelay = el.dataset.d + "ms";
    if (reduced() || !io) el.classList.add("in");
    else if (el.classList.contains("hs-rev")) { // a fully clipped element never counts as visible, so watch a stand-in beside it
      const m = document.createElement("i"); m.className = "hs-mark"; m.__rev = el; el.before(m); io.observe(m);
    } else io.observe(el);
  };
  const scan = (root) => { if (root.matches?.(SEL)) reg(root); root.querySelectorAll?.(SEL).forEach(reg); };
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n))))
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => scan(document.body));
  // Parallax: [data-par] moves relative to its nearest scrolling ancestor
  const par = () => {
    if (!reduced()) document.querySelectorAll("[data-par]").forEach((e) => {
      const r = e.parentElement.getBoundingClientRect();
      e.style.transform = `translate3d(0,${(r.top - innerHeight / 2) * -+e.dataset.par}px,0)`;
    });
    requestAnimationFrame(par);
  };
  requestAnimationFrame(par);
  window.TX_MOTION = { scan };
})();
