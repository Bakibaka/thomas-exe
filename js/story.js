/* Thomas.exe — 3D visual story on the homepage.
   The screens of all chapters float as overlapping layers in space; scrolling pulls
   them past the camera one by one. Click the front screen to open that chapter.
   Falls back to a plain strip when WebGL is missing or reduced motion is on. */
import * as THREE from "./vendor/three.min.js";

const CH = [
  ["home", "Thomas.exe", "The cover", "--ui"],
  ["fightclub", "Fight Club", "Main event", "--h-fight"],
  ["world", "My World", "Travel journal", "--h-world"],
  ["food", "Food Archives", "Eaten, rated, remembered", "--h-food"],
  ["music", "In Rotation", "Side A, always spinning", "--h-music"],
  ["cinema", "The Cinema", "Now showing", "--h-cinema"],
  ["memories", "Memories", "Contact sheet, roll 24", "--h-memories"],
  ["about", "About Me", "Profile, fashion issue", "--h-about"],
  ["quests", "Side Quests", "Things I want to do", "--h-quests"],
  ["classified", "Classified", "Clearance level: you", "--h-classified"],
  ["currently", "Currently", "Live snapshot", "--h-currently"],
];
const N = CH.length;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const webgl = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

let live = null; // currently mounted story

function markup(el) {
  el.innerHTML = `
    <div class="st-pin">
      <canvas class="st-cv" aria-hidden="true"></canvas>
      <div class="st-intro"><small>Issue Nº 01 — the story so far</small><h2>Ten rooms,<br><em>one person.</em></h2><p>Scroll to move through every chapter.</p></div>
      <div class="st-cap" aria-live="polite"><span class="st-no"></span><b class="st-t"></b><small class="st-s"></small><button class="st-go">Open chapter →</button></div>
      <ol class="st-rail">${CH.map((c, i) => `<li><button data-i="${i}" aria-label="${c[1]}"></button></li>`).join("")}</ol>
      <div class="st-hint">Scroll ↓</div>
    </div>
    <div class="st-strip">${CH.map((c) => `<button data-id="${c[0]}"><img src="assets/story/${c[0]}.jpg" alt="" loading="lazy"><span>${c[1]}</span></button>`).join("")}</div>`;
}

function open(id, scroller) {
  if (id === "home") { const t = scroller.querySelector(".hm-toc-h"); t?.scrollIntoView({ behavior: "smooth" }); return; }
  window.OS?.open(id);
}

function mount(el) {
  if (el.dataset.mounted) return;
  el.dataset.mounted = "1";
  live?.dispose();
  markup(el);
  const scroller = el.closest("#icons") || document.scrollingElement;
  const strip = el.querySelector(".st-strip");
  strip.querySelectorAll("button").forEach((b) => (b.onclick = () => open(b.dataset.id, scroller)));
  if (reduced() || !webgl()) { el.classList.add("st-flat"); live = { dispose() {} }; return; }

  const pin = el.querySelector(".st-pin"), cv = el.querySelector(".st-cv");
  const cap = el.querySelector(".st-cap"), intro = el.querySelector(".st-intro");
  const rail = [...el.querySelectorAll(".st-rail button")];
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0c0b0a");
  scene.fog = new THREE.Fog("#0c0b0a", 6, 19);
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  cam.position.set(0, 0, 6);

  // Screens
  const loader = new THREE.TextureLoader();
  const W = 4.2, H = W / 1.6;
  const geo = new THREE.PlaneGeometry(W, H);
  const edge = new THREE.EdgesGeometry(geo);
  const planes = CH.map(([id], i) => {
    const tex = loader.load(`assets/story/${id}.jpg`, () => kick());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
    const line = new THREE.LineSegments(edge, new THREE.LineBasicMaterial({ color: "#f1ece4", transparent: true, opacity: 0.35 }));
    const g = new THREE.Group(); g.add(m, line); g.userData = { i, id, m, line };
    scene.add(g);
    return g;
  });

  // Drifting dust for depth
  const P = 700, pos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) { pos[i * 3] = (Math.random() - 0.5) * 22; pos[i * 3 + 1] = (Math.random() - 0.5) * 12; pos[i * 3 + 2] = -Math.random() * 24 + 4; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: "#e8392b", size: 0.028, transparent: true, opacity: 0.7 }));
  scene.add(dust);

  // Layout of one screen, given its distance t from the focused screen (0 = in front)
  const place = (g, t, time) => {
    const { m, line } = g.userData;
    let x, y, z, ry, rz, rx, o, s = 1;
    if (t >= 0) {
      // waiting in the stack: fan out to the right and back, overlapping
      const k = ease(clamp(t, 0, 1));
      x = t * 1.25 + k * 0.35; y = -t * 0.32 + Math.sin(time * 0.6 + g.userData.i) * 0.04;
      z = -t * 2.3; ry = -0.42 * k - t * 0.04; rz = 0.035 * t; rx = 0.04 * k;
      o = clamp(1.25 - (t - 3) * 0.45, 0, 1);
    } else {
      // passed: swing out to the left, towards the camera, and fade
      const u = -t;
      x = -u * 4.6; y = u * 0.5; z = u * 2.2; ry = u * 0.95; rz = -u * 0.12; rx = -u * 0.1;
      o = clamp(1 - u * 1.25, 0, 1); s = 1 + u * 0.12;
    }
    g.position.set(x + offX, y + offY, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s);
    m.material.opacity = o; line.material.opacity = o * (t >= 0 && t < 0.5 ? 0.15 : 0.4);
    g.visible = o > 0.01;
    g.renderOrder = Math.round(100 - t * 10);
  };

  let offX = 0, offY = 0, target = 0, cur = 0, lastIdx = -1, dirty = true, visible = false, raf = 0, mx = 0, my = 0, cmx = 0, cmy = 0, h = 0;
  const size = () => {
    h = scroller.clientHeight || innerHeight;
    el.style.setProperty("--sh", h + "px");
    const w = pin.clientWidth;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const port = w / h < 1;
    cam.position.z = port ? 9 : 6; // pull back on portrait screens
    offX = port ? 0 : clamp((w / h - 1.2) * 1.6, 0.4, 1.3); offY = port ? 0.75 : 0.12;
    cam.updateProjectionMatrix(); dirty = true;
  };
  const progress = () => {
    const r = el.getBoundingClientRect(), sr = scroller.getBoundingClientRect ? scroller.getBoundingClientRect() : { top: 0 };
    const span = el.offsetHeight - h;
    target = clamp((sr.top - r.top) / span, 0, 1) * (N - 1 + 0.6) - 0.3;
  };
  const caption = (i) => {
    const c = CH[clamp(i, 0, N - 1)];
    cap.classList.remove("in"); void cap.offsetWidth;
    cap.querySelector(".st-no").textContent = String(i).padStart(2, "0") + " / " + String(N - 1).padStart(2, "0");
    const t = cap.querySelector(".st-t"); t.textContent = c[1]; t.style.fontFamily = `var(${c[3]})`;
    cap.querySelector(".st-s").textContent = c[2];
    cap.querySelector(".st-go").textContent = c[0] === "home" ? "Read the contents →" : `Open ${c[1]} →`;
    cap.classList.add("in");
    rail.forEach((b, j) => b.classList.toggle("on", j === i));
  };
  const frame = (now) => {
    raf = 0;
    if (!visible) return;
    const time = now / 1000;
    cur += (target - cur) * 0.085;
    cmx += (mx - cmx) * 0.06; cmy += (my - cmy) * 0.06;
    planes.forEach((g, i) => place(g, i - cur, time));
    dust.rotation.y = time * 0.01 + cur * 0.05; dust.position.z = cur * 0.6;
    cam.position.x = cmx * 0.45; cam.position.y = -cmy * 0.3;
    cam.lookAt(cmx * 0.15, 0, -1.5);
    renderer.render(scene, cam);
    const idx = clamp(Math.round(cur), 0, N - 1);
    if (idx !== lastIdx) { lastIdx = idx; caption(idx); }
    const a = clamp(1 - (cur + 0.3) * 2.4, 0, 1);
    intro.style.opacity = a; intro.style.transform = `translateY(${(1 - a) * -30}px)`;
    cap.style.opacity = clamp((cur + 0.3) * 2.4 - 0.4, 0, 1);
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  const onScroll = () => { progress(); kick(); };
  const onMove = (e) => { const r = pin.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - 0.5) * 2; my = ((e.clientY - r.top) / r.height - 0.5) * 2; kick(); };
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const front = () => planes[clamp(Math.round(cur), 0, N - 1)];
  const hit = (e) => {
    const r = cv.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    return ray.intersectObject(front().userData.m).length > 0;
  };
  cv.addEventListener("pointermove", (e) => (cv.style.cursor = hit(e) ? "pointer" : ""));
  cv.addEventListener("click", (e) => { if (hit(e)) open(front().userData.id, scroller); });
  cap.querySelector(".st-go").onclick = () => open(front().userData.id, scroller);
  const goTo = (i) => {
    const span = el.offsetHeight - h, p = (i + 0.3) / (N - 1 + 0.6);
    const top = el.offsetTop + p * span;
    scroller.scrollTo({ top, behavior: "smooth" });
  };
  rail.forEach((b) => (b.onclick = () => goTo(+b.dataset.i)));

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { progress(); kick(); } }, { root: scroller === document.scrollingElement ? null : scroller });
  io.observe(el);
  const ro = new ResizeObserver(() => { size(); progress(); kick(); });
  ro.observe(scroller);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  pin.addEventListener("pointermove", onMove);
  size(); progress(); cur = target;

  live = {
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      planes.forEach((g) => { g.userData.m.material.map?.dispose(); g.userData.m.material.dispose(); g.userData.line.material.dispose(); });
      geo.dispose(); edge.dispose(); dg.dispose(); renderer.dispose();
    },
  };
}

// Mount whenever the homepage renders a story slot
const scan = () => document.querySelectorAll(".hm-story:not([data-mounted])").forEach(mount);
new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
scan();
