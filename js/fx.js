/* Thomas.exe — cinematic scroll inside each chapter (three.js).
   - Key photos are re-drawn with WebGL: liquid hover, a wave and colour split that
     follow scroll speed, a noisy reveal when they enter, and shader parallax.
   - Some grids become horizontal pinned sections: you scroll down, they move sideways.
   - A kinetic title band runs sideways with the scroll; headings skew with its speed.
   Attached from core.js after each app renders. Off with reduced motion. */
import * as THREE from "./vendor/three.min.js";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let contexts = 0;
const MAX_CTX = 12;

// Per chapter: photos for WebGL, grids to run horizontally, where the title band goes
const PLAN = {
  fightclub: { gl: [".fc-ph img"], band: [".fc-hero", "FIGHT CLUB ✦ MAIN EVENT ✦ "] },
  world: { band: [".wd-mast", "MY WORLD ✦ TRAVEL JOURNAL ✦ "] },
  food: { gl: [".fa-hr > img", ".fa-special img"], hx: [".fa-board"], band: [".fa-tick", "FOOD ARCHIVES ✦ 美食档案 ✦ "] },
  music: { gl: [".mu-hph img"], band: [".mu-hero", "IN ROTATION ✦ SIDE A ✦ "] },
  cinema: { hx: [".ci-films"], band: [".ci-tabs", "NOW SHOWING ✦ THE CINEMA ✦ "] },
  memories: { hx: [".me-sheet"], band: [".me-cap", "MEMORIES ✦ ROLL 24 ✦ "] },
  about: { gl: [".ab-ph > img", ".ab-fun img"], band: [".ab-facts", "ABOUT ✦ PROFILE Nº 07 ✦ "] },
  quests: { band: [".qu-hero", "THINGS I WANT TO DO ✦ "] },
  classified: { band: [".cl-desk", "CLASSIFIED ✦ DO NOT OPEN ✦ "] },
  currently: { gl: [".cu-lead img", ".cu-mood figure img"], band: [".cu-head", "CURRENTLY ✦ LIVE ✦ "] },
};

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const FRAG = `
uniform sampler2D uTex; uniform vec2 uRes, uImg, uMouse;
uniform float uHover, uVel, uTime, uReveal, uPar, uZoom;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  // object-fit: cover, plus zoom room for parallax
  vec2 r = uRes / uImg; float s = max(r.x, r.y);
  vec2 sz = uImg * s, off = (uRes - sz) * .5;
  vec2 uv = (vUv * uRes - off) / sz;
  uv = (uv - .5) / uZoom + .5;
  uv.y += uPar;
  // liquid hover around the pointer
  vec2 m = uMouse; vec2 d = vUv - m; d.x *= uRes.x / uRes.y;
  float fall = smoothstep(.45, 0., length(d)) * uHover;
  uv += normalize(d + 1e-4) * fall * .035 * sin(length(d) * 28. - uTime * 4.);
  // wave + colour split from scroll speed
  float v = clamp(uVel, -1., 1.);
  uv.x += sin(vUv.y * 9. + uTime * 2.) * .012 * v;
  float sp = .012 * v + fall * .006;
  vec3 c = vec3(texture2D(uTex, uv + vec2(0., sp)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(0., sp)).b);
  // noisy reveal from the bottom
  float e = n(vUv * vec2(6., 3.) + uTime * .2) * .25;
  float mask = smoothstep(uReveal * 1.3 - .15, uReveal * 1.3, 1. - vUv.y + e);
  gl_FragColor = vec4(c, 1. - mask);
  #include <colorspace_fragment>
}`;

function glImage(img, w, state) {
  if (contexts >= MAX_CTX || img.dataset.gl) return null;
  const host = img.parentElement; if (!host) return null;
  img.dataset.gl = "1";
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const cv = document.createElement("canvas");
  cv.className = "fx-gl"; cv.setAttribute("aria-hidden", "true");
  cv.style.filter = getComputedStyle(img).filter;
  host.append(cv);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: false }); } catch { cv.remove(); return null; }
  contexts++;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.Camera();
  const U = { uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uHover: { value: 0 }, uVel: { value: 0 }, uTime: { value: 0 }, uReveal: { value: 0 }, uPar: { value: 0 }, uZoom: { value: 1.12 } };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true })));
  const loader = new THREE.TextureLoader(); loader.setCrossOrigin("anonymous");
  const o = { cv, host, img, U, renderer, scene, cam, ready: false, seen: false, hover: 0, want: 0, vis: false };
  loader.load(img.currentSrc || img.src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; U.uTex.value = t;
    U.uImg.value.set(t.image.width, t.image.height);
    o.ready = true; img.style.opacity = "0"; img.removeAttribute("data-par"); img.style.transform = "none";
  }, undefined, () => { cv.remove(); img.dataset.gl = ""; });
  const size = () => { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); U.uRes.value.set(r.width, r.height); };
  size(); o.size = size;
  host.addEventListener("pointermove", (e) => { const r = host.getBoundingClientRect(); U.uMouse.value.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); o.want = 1; });
  host.addEventListener("pointerleave", () => (o.want = 0));
  o.dispose = () => { renderer.dispose(); U.uTex.value?.dispose(); contexts--; };
  state.io.observe(host);
  return o;
}

// Turn a grid into a horizontal track that moves while you scroll down
function horizontal(track, wb) {
  if (track.closest(".fx-hx")) return null;
  const sec = document.createElement("div"); sec.className = "fx-hx";
  const pin = document.createElement("div"); pin.className = "fx-hpin";
  const bar = document.createElement("i"); bar.className = "fx-hbar";
  track.before(sec); pin.append(track, bar); sec.append(pin);
  track.classList.add("fx-track");
  track.querySelectorAll(".wipe,.rv").forEach((c) => c.classList.add("in")); // off-screen items would never trigger their reveal
  // sticky needs no clipping scroll containers between here and the window body
  for (let a = sec.parentElement; a && a !== wb; a = a.parentElement) {
    const cs = getComputedStyle(a);
    if (/(hidden|auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY)) a.style.overflow = "clip";
  }
  const h = { sec, pin, track, bar, dist: 0 };
  h.size = () => {
    const vh = wb.clientHeight;
    pin.style.height = vh + "px";
    h.dist = Math.max(0, track.scrollWidth - pin.clientWidth);
    sec.style.height = vh + h.dist + "px";
  };
  h.update = () => {
    const top = sec.getBoundingClientRect().top - wb.getBoundingClientRect().top;
    const p = h.dist ? clamp(-top / h.dist, 0, 1) : 0;
    track.style.transform = `translate3d(${-p * h.dist}px,0,0)`;
    bar.style.transform = `scaleX(${p})`;
    track.style.setProperty("--hp", p);
  };
  h.size();
  return h;
}

function band(after, text) {
  if (!after || after.nextElementSibling?.classList.contains("fx-band")) return null;
  const b = document.createElement("div"); b.className = "fx-band"; b.setAttribute("aria-hidden", "true");
  b.innerHTML = `<div>${text.repeat(6)}</div><div>${text.repeat(6)}</div>`;
  after.after(b);
  return b;
}

function attach(id, body, w) {
  const plan = PLAN[id]; if (!plan || reduced()) return;
  const wb = body; // the window body is the scroller
  const st = { gl: [], hx: [], bands: [], vel: 0, last: wb.scrollTop, raf: 0, alive: true };
  st.io = new IntersectionObserver((es) => es.forEach((e) => { const o = st.gl.find((g) => g.host === e.target); if (o) { o.vis = e.isIntersecting; if (o.vis) o.seen = true; } }), { root: wb });

  const scan = () => {
    (plan.gl || []).forEach((sel) => wb.querySelectorAll(sel).forEach((img) => {
      const go = () => { const o = glImage(img, w, st); if (o) st.gl.push(o); };
      img.complete ? go() : img.addEventListener("load", go, { once: true });
    }));
    (plan.hx || []).forEach((sel) => wb.querySelectorAll(sel).forEach((t) => { const h = horizontal(t, wb); if (h) st.hx.push(h); }));
    st.hx = st.hx.filter((h) => h.sec.isConnected);
    if (plan.band) { const b = band(wb.querySelector(plan.band[0]), plan.band[1]); if (b) st.bands.push(b); }
  };
  scan();
  const mo = new MutationObserver(() => { clearTimeout(st.t); st.t = setTimeout(scan, 60); });
  mo.observe(wb, { childList: true, subtree: true });

  const ro = new ResizeObserver(() => { st.gl.forEach((o) => o.size()); st.hx.forEach((h) => h.size()); });
  ro.observe(wb);

  let lastT = performance.now();
  const loop = (now) => {
    if (!st.alive) return;
    const dt = Math.max(1e-3, (now - lastT) / 1000); lastT = now;
    const y = wb.scrollTop, dy = y - st.last; st.last = y;
    st.vel += (clamp(dy / dt / 2500, -1, 1) - st.vel) * 0.12;
    wb.style.setProperty("--fxv", st.vel.toFixed(3));
    st.hx.forEach((h) => h.update());
    st.bands.forEach((b) => { const x = -((y * 0.6) % 2000) - st.vel * 60; b.style.setProperty("--bx", x + "px"); });
    const wr = wb.getBoundingClientRect();
    st.gl.forEach((o) => {
      if (!o.ready || !o.vis) return;
      const r = o.host.getBoundingClientRect();
      o.hover += (o.want - o.hover) * 0.08;
      if (o.seen) o.U.uReveal.value = Math.min(1, o.U.uReveal.value + dt * 0.9);
      o.U.uHover.value = o.hover; o.U.uVel.value = st.vel; o.U.uTime.value = now / 1000;
      o.U.uPar.value = clamp((r.top + r.height / 2 - (wr.top + wr.height / 2)) / wr.height, -1, 1) * -0.06;
      o.renderer.render(o.scene, o.cam);
    });
    st.raf = requestAnimationFrame(loop);
  };
  st.raf = requestAnimationFrame(loop);

  w.onClose(() => {
    st.alive = false; cancelAnimationFrame(st.raf); mo.disconnect(); ro.disconnect(); st.io.disconnect();
    st.gl.forEach((o) => o.dispose());
  });
}

window.TX_SCROLLFX = { attach };
