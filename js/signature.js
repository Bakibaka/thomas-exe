/* Thomas.exe — signature animations. Each chapter gets one themed effect when it
   opens (a punch, a flight, steam, a spinning record, a countdown leader, film that
   develops, a camera flash, pixels, a stamp, a live pulse). Called from core.js
   after an app renders. Skipped entirely when reduced motion is on. */
(() => {
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (cls, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; d.setAttribute("aria-hidden", "true"); return d; };
  const later = (w, fn, ms) => { const t = setTimeout(fn, ms); w.onClose(() => clearTimeout(t)); };
  const snd = () => window.OS?.sound || {};
  const shake = (node, px = 10, ms = 420) => node.animate(
    [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: i === 6 ? "none" : `translate(${(i % 2 ? 1 : -1) * px * (1 - i / 6)}px,${(i % 3 - 1) * px * 0.5 * (1 - i / 6)}px)` })),
    { duration: ms, easing: "linear" });

  const SIG = {
    // 01 Fight Club: a punch lands — flash, shockwave, speed lines, the poster shakes. Click the hero to throw another.
    fightclub(body, w) {
      const hero = body.querySelector(".fc-hero"); if (!hero) return;
      const punch = () => {
        const fx = el("sig-punch", `<i class="fl"></i><i class="sl"></i><b class="r r1"></b><b class="r r2"></b><b class="r r3"></b><span class="pw">BAM</span>`);
        hero.append(fx);
        snd().punch?.();
        shake(hero, 14); hero.querySelector("h1")?.animate([{ transform: "scale(1.18)", filter: "blur(2px)" }, { transform: "scale(.97)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.9,.3,1)" });
        later(w, () => fx.remove(), 1100);
      };
      later(w, punch, 1800);
      hero.addEventListener("click", (e) => { if (!e.target.closest("button,a")) punch(); });
    },

    // 02 My World: a plane draws a dashed route across the masthead and lands with a passport stamp
    world(body, w) {
      const m = body.querySelector(".wd-mast"); if (!m) return;
      const fx = el("sig-fly", `<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><path id="sigRoute" d="M-20 170 C 200 40, 420 30, 560 110 S 860 190, 1020 40"/></svg>
        <span class="pl"><svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg></span><b class="stp">Arrived<small>${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</small></b>`);
      m.append(fx);
      // fly the plane along the same path, mapped from the 1000x200 box to the masthead's real size
      const path = fx.querySelector("path"), pl = fx.querySelector(".pl"), L = path.getTotalLength(), t0 = performance.now(), D = 2600;
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const step = (now) => {
        const t = Math.min(1, (now - t0) / D), sx = m.clientWidth / 1000, sy = m.clientHeight / 200;
        const a = path.getPointAtLength(ease(t) * L), b = path.getPointAtLength(Math.min(L, ease(t) * L + 2));
        const ang = Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 180 / Math.PI + 90;
        pl.style.transform = `translate(${a.x * sx - 15}px,${a.y * sy - 15}px) rotate(${ang}deg)`;
        if (t < 1 && fx.isConnected) requestAnimationFrame(step); else pl.style.opacity = 0;
      };
      requestAnimationFrame(step);
      later(w, () => snd().whoosh?.(), 300);
      later(w, () => { fx.classList.add("land"); snd().tone?.(120, 0.12, "square", 0.25); }, 2600);
    },

    // 03 Food Archives: steam keeps rising from the dish
    food(body) {
      const ph = body.querySelector(".fa-hr"); if (!ph) return;
      ph.append(el("sig-steam", "<i></i><i></i><i></i><i></i>"));
    },

    // 04 In Rotation: the record slides out of its sleeve and spins up; the hero pulses to the beat
    music(body, w) {
      const hero = body.querySelector(".mu-hero"); if (!hero) return;
      const fx = el("sig-vinyl", `<div class="slv"></div><div class="disc"><i></i></div><div class="eq">${"<b></b>".repeat(28)}</div>`);
      hero.append(fx);
      later(w, () => fx.classList.add("out"), 400);
    },

    // 05 The Cinema: after the curtains, a projector countdown leader 3-2-1 with flicker
    cinema(body, w) {
      const ci = body.querySelector(".ci"); if (!ci) return;
      const fx = el("sig-leader", `<div class="ring"></div><span class="n">3</span><i class="x"></i><i class="y"></i>`);
      later(w, () => {
        ci.append(fx); const n = fx.querySelector(".n");
        [3, 2, 1].forEach((k, i) => later(w, () => { n.textContent = k; fx.classList.remove("tick"); void fx.offsetWidth; fx.classList.add("tick"); snd().key?.(); }, i * 700));
        later(w, () => fx.classList.add("go"), 2100);
        later(w, () => fx.remove(), 2700);
      }, 3200);
      ci.append(el("sig-beam", "<i></i>"));
    },

    // 06 Memories: the contact sheet develops like fresh film, then the grease-pencil marks are drawn
    memories(body) {
      const s = body.querySelector(".me-sheet"); if (!s) return;
      s.classList.add("sig-dev");
    },

    // 07 About Me: two camera flashes, a lookbook moment
    about(body, w) {
      const ph = body.querySelector(".ab-ph"); if (!ph) return;
      const fx = el("sig-flash"); ph.append(fx);
      [500, 780].forEach((t) => later(w, () => { fx.classList.remove("pop"); void fx.offsetWidth; fx.classList.add("pop"); snd().shutter?.(); }, t));
      later(w, () => fx.remove(), 1800);
    },

    // 08 Side Quests: the hero assembles from pixels, then coins burst from the level badge
    quests(body, w) {
      const hero = body.querySelector(".qu-hero"); if (!hero) return;
      const C = 18, R = 10, cells = [];
      const fx = el("sig-px"); fx.style.gridTemplateColumns = `repeat(${C},1fr)`;
      for (let i = 0; i < C * R; i++) { const b = document.createElement("i"); b.style.animationDelay = `${Math.random() * 700}ms`; cells.push(b); }
      fx.append(...cells); hero.append(fx);
      later(w, () => fx.remove(), 1500);
      const badge = hero.querySelector(".qu-lvl");
      later(w, () => {
        const burst = el("sig-coins", Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg;--d:${i * 30}ms"></i>`).join(""));
        badge?.append(burst); snd().coin?.(); later(w, () => burst.remove(), 1400);
      }, 1100);
    },

    // 09 Classified: TOP SECRET is stamped down hard, the redactions wipe across
    classified(body, w) {
      const d = body.querySelector(".cl-dossier"); if (!d) return;
      d.classList.add("sig-stamp");
      later(w, () => { shake(body.querySelector(".cl-folder") || d, 8, 300); snd().stamp?.(); }, 760);
      later(w, () => snd().stamp?.(), 1460);
    },

    // 10 Currently: a live pulse — the full stop sends out rings, the seconds flip
    currently(body, w) {
      const em = body.querySelector(".cu-head h1 em"), clk = body.querySelector(".cu-clock");
      em?.append(el("sig-pulse", "<i></i><i></i><i></i>"));
      if (clk) {
        const mo = new MutationObserver(() => { clk.classList.remove("flip"); void clk.offsetWidth; clk.classList.add("flip"); });
        mo.observe(clk, { childList: true, characterData: true, subtree: true });
        w.onClose(() => mo.disconnect());
      }
    },
  };

  window.TX_SIG = (id, body, w) => { if (!reduced() && SIG[id]) try { SIG[id](body, w); } catch (e) { console.warn("signature", id, e); } };
})();
