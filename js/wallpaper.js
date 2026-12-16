/* Thomas.exe — animated wallpapers */
(() => {
const { settings, saveSettings, unlock, reduced } = OS;
const wall = document.getElementById("wall");
const LIST = [
  { id: "midnight", name: "Midnight", desc: "Quiet dark glow. The calm default." },
  { id: "neural", name: "Neural", desc: "Thoughts firing between neurons" },
  { id: "synth", name: "Horizon", desc: "Retro grid racing into a sunset" },
  { id: "aurora", name: "Aurora", desc: "Slow drifting colour fields" },
  { id: "crt", name: "Static", desc: "An old CRT that never quite tuned in" },
  { id: "solid", name: "Solid", desc: "Just the accent colour. Fast and calm." },
];
let stop = () => {};

const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

const canvasLoop = (draw, setup) => {
  const c = document.createElement("canvas"); wall.append(c);
  const x = c.getContext("2d");
  let W, H, raf, run = true, st;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); st = setup ? setup(W, H, st) : st; };
  size();
  const loop = (now) => { if (!run) return; draw(x, W, H, now, st); raf = requestAnimationFrame(loop); };
  if (reduced()) draw(x, W, H, 0, st); else raf = requestAnimationFrame(loop);
  const vis = () => { if (document.hidden) { run = false; cancelAnimationFrame(raf); } else if (!reduced()) { run = true; raf = requestAnimationFrame(loop); } };
  addEventListener("resize", size); document.addEventListener("visibilitychange", vis);
  return () => { run = false; cancelAnimationFrame(raf); removeEventListener("resize", size); document.removeEventListener("visibilitychange", vis); };
};

let mouse = { x: -999, y: -999 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

const WALLS = {
  neural() {
    return canvasLoop((x, W, H, now, s) => {
      const day = document.documentElement.dataset.mode === "day";
      const acc = css("--acc") || "#ff4f3a";
      const g = x.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.75);
      g.addColorStop(0, day ? "#ffe4d1" : "#1a1030"); g.addColorStop(1, day ? "#ff9f7f" : "#07060d");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const ns = s.nodes, R = Math.min(170, W / 6);
      for (const n of ns) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1;
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        n.glow = Math.max(n.glow * 0.96, d < 140 ? 1 - d / 140 : 0);
      }
      x.lineWidth = 1;
      for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) {
        const a = ns[i], b = ns[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < R) {
          const o = (1 - d / R) * (0.28 + Math.max(a.glow, b.glow) * 0.6);
          x.strokeStyle = day ? `rgba(90,20,40,${o * 0.75})` : `rgba(190,170,255,${o * 0.55})`;
          x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
        }
      }
      // Pulses = thoughts travelling along links
      if (Math.random() < 0.06 && s.pulses.length < 14) {
        const a = ns[Math.floor(Math.random() * ns.length)];
        const b = ns.filter((n) => n !== a && Math.hypot(a.x - n.x, a.y - n.y) < R).sort(() => Math.random() - 0.5)[0];
        if (b) s.pulses.push({ a, b, t: 0, hops: 3 + Math.floor(Math.random() * 4) });
      }
      s.pulses = s.pulses.filter((p) => {
        p.t += 0.025;
        if (p.t >= 1) {
          p.b.glow = 1;
          const nx = ns.filter((n) => n !== p.b && n !== p.a && Math.hypot(p.b.x - n.x, p.b.y - n.y) < R)[0];
          if (!nx || --p.hops <= 0) return false;
          p.a = p.b; p.b = nx; p.t = 0;
        }
        const px = p.a.x + (p.b.x - p.a.x) * p.t, py = p.a.y + (p.b.y - p.a.y) * p.t;
        x.fillStyle = acc; x.shadowColor = acc; x.shadowBlur = 14;
        x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); x.shadowBlur = 0;
        return true;
      });
      for (const n of ns) {
        x.fillStyle = n.glow > 0.2 ? acc : day ? "rgba(90,20,40,.6)" : "rgba(220,210,255,.7)";
        x.beginPath(); x.arc(n.x, n.y, n.r + n.glow * 2.5, 0, 7); x.fill();
      }
    }, (W, H) => ({
      nodes: Array.from({ length: Math.round(Math.min(110, (W * H) / 14000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.6 + 0.8, glow: 0 })),
      pulses: [],
    }));
  },
  synth() {
    wall.insertAdjacentHTML("beforeend", `<div class="wp-synth"><div class="sky"></div><div class="sun"></div><div class="stars"></div><svg class="mts" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="M0 200 L0 140 L120 60 L220 120 L330 30 L460 130 L560 80 L680 150 L800 50 L930 120 L1040 70 L1200 140 L1200 200Z"/></svg><div class="floor"><div class="grid"></div></div></div>`);
    return () => {};
  },
  aurora() {
    wall.insertAdjacentHTML("beforeend", `<div class="wp-aurora"><i></i><i></i><i></i><i></i><div class="grain"></div></div>`);
    return () => {};
  },
  crt() {
    wall.insertAdjacentHTML("beforeend", `<div class="wp-crt-t">THOMAS<span>.EXE</span></div>`);
    const stop = canvasLoop((x, W, H, now, s) => {
      if (now - s.last < 70) return; s.last = now;
      const day = document.documentElement.dataset.mode === "day";
      const im = s.img, d = im.data;
      for (let i = 0; i < d.length; i += 4) { const v = Math.random() * (day ? 60 : 40) + (day ? 170 : 8); d[i] = v; d[i + 1] = v; d[i + 2] = v + 6; d[i + 3] = 255; }
      s.tx.putImageData(im, 0, 0);
      x.imageSmoothingEnabled = false; x.drawImage(s.off, 0, 0, W, H);
      const band = (now / 12) % (H + 200) - 100;
      x.fillStyle = day ? "rgba(255,255,255,.25)" : "rgba(255,255,255,.04)"; x.fillRect(0, band, W, 80);
    }, (W, H) => { const off = document.createElement("canvas"); off.width = Math.ceil(W / 4); off.height = Math.ceil(H / 4); const tx = off.getContext("2d"); return { off, tx, img: tx.createImageData(off.width, off.height), last: 0 }; });
    return stop;
  },
  solid() { return () => {}; },
  midnight() { return () => {}; },
};

const set = (id, user) => {
  if (!WALLS[id]) id = "midnight";
  stop(); wall.innerHTML = ""; wall.dataset.w = id;
  stop = WALLS[id]();
  if (user && settings.wallpaper !== id) unlock("decor");
  settings.wallpaper = id; saveSettings();
  document.dispatchEvent(new CustomEvent("tx:wall"));
};
window.TX_WALL = {
  LIST, set: (id) => set(id, true),
  next() { const i = LIST.findIndex((w) => w.id === settings.wallpaper); set(LIST[(i + 1) % LIST.length].id, true); },
  init() { set(settings.wallpaper, false); },
};
})();
