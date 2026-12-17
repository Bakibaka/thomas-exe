/* Thomas.exe — 3D visual story on the homepage.
   One continuous camera flight through space: the chapter screens hang along a
   winding path (left/right, up/down, near/far), connected by a light trail.
   Scroll drives the flight; scroll speed bends the screens and splits their colour.
   Click a screen to open that chapter. Flat strip fallback without WebGL or with
   reduced motion. */
import * as THREE from "./vendor/three.min.js";

const CH = [
  ["home", "Thomas.exe", "The cover", "--ui", "THOMAS"],
  ["about", "About Me", "Who I am", "--h-about", "About"],
  ["fightclub", "Fight Club", "On the mat", "--h-fight", "FIGHT"],
  ["world", "My World", "On the road", "--h-world", "WORLD"],
  ["food", "Food Archives", "At the table", "--h-food", "FOOD"],
  ["music", "In Rotation", "In my headphones", "--h-music", "VINYL"],
  ["cinema", "The Cinema", "On the screen", "--h-cinema", "CINEMA"],
  ["quests", "Side Quests", "What's next", "--h-quests", "QUESTS"],
  ["currently", "Currently", "Right now", "--h-currently", "Now"],
  ["classified", "Classified", "One more thing", "--h-classified", "SECRET"],
];
// The flight tells the same story as the chapters below it: each screen carries its chapter's headline (set by home.js)
const HEAD = (id) => window.TX_CHAPTERS?.[id]?.head || "";
const N = CH.length;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const webgl = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const cssVar = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "sans-serif";

// Where each screen hangs: a winding path that sweeps sideways, drops down and recedes
const W = 4.2, H = W / 1.6;
const spot = (i) => new THREE.Vector3(Math.sin(i * 1.15) * 3.6, -i * 2.3 + Math.cos(i * 0.7) * 0.6, -i * 3.6 + Math.cos(i * 1.15) * 1.6);
const yaw = (i) => -Math.sin(i * 1.15) * 0.42;
const side = (i) => (Math.sin(i * 1.15) > 0 ? -1 : 1);

const VERT = `
uniform float uVel, uTime, uHover, uIdx;
varying vec2 vUv; varying float vDepth;
void main(){
  vUv = uv; vec3 p = position;
  float b = sin(uv.x * 3.14159);
  p.z -= b * uVel * 0.7;                                  // bend with scroll speed
  p.y += b * uVel * 0.22;
  p.z += sin(uv.x * 9.0 - uTime * 3.0) * 0.045 * uHover;  // hover ripple
  p.z += sin(uv.y * 3.0 + uTime * 0.8 + uIdx) * 0.03;    // idle breathing
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
uniform sampler2D uTex; uniform float uVel, uFocus, uHover, uTime, uReveal;
uniform vec3 uFog; uniform vec2 uFogR;
varying vec2 vUv; varying float vDepth;
void main(){
  vec2 uv = (vUv - .5) * (1. - uHover * .03) + .5;        // subtle zoom on hover
  float s = clamp(uVel, -1., 1.) * .011 + uHover * .002;
  vec3 c = vec3(texture2D(uTex, uv + vec2(s, 0.)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(s, 0.)).b);
  float g = dot(c, vec3(.299, .587, .114));
  vec3 col = mix(vec3(g) * .42, c, uFocus);               // colour only for the screen in focus
  vec2 d = abs(vUv - .5) * 2.;
  col *= mix(.78, 1., smoothstep(1., .62, max(d.x, d.y)));
  col += smoothstep(.985, 1., max(d.x, d.y)) * .35 * (.4 + uFocus);   // light edge
  col -= sin((vUv.y + uTime * .05) * 900.) * .018 * (1. - uFocus);    // faint scanlines off-focus
  float wipe = smoothstep(uReveal - .08, uReveal, 1. - vUv.y + sin(vUv.x * 12. + uTime) * .02);
  col = mix(col, vec3(0.), wipe);                         // first-time reveal wipe
  col *= .9;                                              // keep whites under the bloom threshold
  col = mix(col, uFog, smoothstep(uFogR.x, uFogR.y, vDepth));
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;

let live = null;

function markup(el) {
  el.innerHTML = `
    <div class="st-pin">
      <canvas class="st-cv" aria-hidden="true"></canvas>
      <div class="st-intro"><small>Issue Nº 01 — the story so far</small><h2>My story,<br><em>in nine chapters.</em></h2><p>Scroll to fly through it. Every screen is a chapter, and you can read each one below.</p></div>
      <div class="st-cap" aria-live="polite"><span class="st-no"></span><b class="st-t"></b><small class="st-s"></small><span class="st-btns"><button class="st-go">Read the chapter ↓</button><button class="st-open">Step inside ↗</button></span></div>
      <div class="st-prog"><i></i></div>
      <ol class="st-rail">${CH.map((c, i) => `<li><button data-i="${i}" aria-label="${c[1]}"><span>${c[1]}</span></button></li>`).join("")}</ol>
      <div class="st-hint">Scroll ↓</div>
    </div>
    <div class="st-strip">${CH.map((c) => `<button data-id="${c[0]}"><img src="assets/story/${c[0]}.jpg" alt="" loading="lazy"><span>${c[1]}</span></button>`).join("")}</div>`;
}

function open(id, scroller) {
  if (id === "home") return read("about", scroller);
  window.OS?.open(id);
}
function read(id, scroller) {
  scroller.querySelector(`#hs-${id === "home" ? "about" : id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Giant outlined title as a texture, drawn in the chapter's own heading font
function wordTexture(word, font) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 512;
  const x = c.getContext("2d");
  x.font = `700 360px ${font}`; x.textBaseline = "middle"; x.textAlign = "center";
  x.lineWidth = 5; x.strokeStyle = "rgba(241,236,228,.55)";
  x.strokeText(word, 1024, 270);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

async function mount(el) {
  if (el.dataset.mounted) return;
  el.dataset.mounted = "1";
  live?.dispose();
  markup(el);
  const scroller = el.closest("#icons") || document.scrollingElement;
  el.querySelectorAll(".st-strip button").forEach((b) => (b.onclick = () => open(b.dataset.id, scroller)));
  if (reduced() || !webgl()) { el.classList.add("st-flat"); live = { dispose() {} }; return; }

  const pin = el.querySelector(".st-pin"), cv = el.querySelector(".st-cv");
  const cap = el.querySelector(".st-cap"), intro = el.querySelector(".st-intro"), bar = el.querySelector(".st-prog i");
  const rail = [...el.querySelectorAll(".st-rail button")];
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const FOG = new THREE.Color("#0c0b0a");
  const scene = new THREE.Scene(); scene.background = FOG;
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 120);

  // Camera flight: wide overview → each screen → pull back out
  const pts = CH.map((_, i) => spot(i));
  const mid = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / N);
  // Rebuilt on resize: on wide screens the focused screen sits right of centre (room for the caption), on tall screens above it
  let camC, lookC, K;
  const build = (wide) => {
    const sx = wide ? 1.15 : 0, sy = wide ? 0.05 : -0.7, dist = wide ? 5.8 : 8.6;
    const camK = [], lookK = [];
    camK.push(new THREE.Vector3(mid.x + 6, pts[0].y + 3.5, pts[0].z + 12)); lookK.push(mid.clone().lerp(pts[0], 0.75));
    pts.forEach((p, i) => {
      const a = yaw(i), rx = Math.cos(a), rz = -Math.sin(a);
      const o = new THREE.Vector3(p.x - rx * sx, p.y + sy, p.z - rz * sx);
      lookK.push(o.clone());
      camK.push(new THREE.Vector3(o.x + Math.sin(a) * dist, o.y + 0.12, o.z + Math.cos(a) * dist));
    });
    camK.push(new THREE.Vector3(mid.x - 10, pts[N - 1].y - 4, pts[N - 1].z + 18)); lookK.push(mid.clone());
    camC = new THREE.CatmullRomCurve3(camK, false, "centripetal"); lookC = new THREE.CatmullRomCurve3(lookK, false, "centripetal");
    K = camK.length - 1; // story position s ∈ [-1, N] maps to (s + 1) / K on the curves
  };

  let raf = 0, visible = false, last = performance.now();
  const kick = () => { if (!raf && visible && !window.TX_STORY_FILM) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // Screens
  const loader = new THREE.TextureLoader();
  const geo = new THREE.PlaneGeometry(W, H, 40, 24);
  const screens = CH.map(([id], i) => {
    const tex = loader.load(`assets/story/${id}.jpg`, kick);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
      uniforms: { uTex: { value: tex }, uVel: { value: 0 }, uTime: { value: 0 }, uHover: { value: 0 }, uFocus: { value: 0 }, uIdx: { value: i }, uReveal: { value: 0 }, uFog: { value: FOG }, uFogR: { value: new THREE.Vector2(9, 26) } },
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pts[i]); m.rotation.y = yaw(i);
    m.userData = { i, id, hover: 0, reveal: 0 };
    scene.add(m);
    return m;
  });

  // Giant outlined words behind each screen
  await Promise.all(CH.map((c) => document.fonts?.load(`700 120px ${cssVar(c[3])}`).catch(() => {})));
  const words = CH.map((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: wordTexture(c[4], cssVar(c[3])), transparent: true, depthWrite: false, opacity: 0 }));
    m.position.set(pts[i].x + side(i) * 2.2, pts[i].y + 0.9, pts[i].z - 2.6);
    m.rotation.y = yaw(i) * 0.6;
    scene.add(m);
    return m;
  });

  // Light trail connecting every chapter, plus sparks travelling along it
  const trailC = new THREE.CatmullRomCurve3(pts.map((p) => p.clone().add(new THREE.Vector3(0, -H / 2 - 0.35, 0.2))), false, "centripetal");
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(trailC, 400, 0.012, 6, false), new THREE.MeshBasicMaterial({ color: "#e8392b", transparent: true, opacity: 0.85 })));
  const dotMat = (color, sz) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: new THREE.Color(color) }, uS: { value: sz } },
    vertexShader: `uniform float uS; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = uS * 300. / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uC; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uC, smoothstep(.5, 0., d)); }`,
  });
  const SP = 90, spPos = new Float32Array(SP * 3), spOff = Float32Array.from({ length: SP }, () => Math.random());
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute("position", new THREE.Float32BufferAttribute(spPos, 3));
  scene.add(new THREE.Points(spGeo, dotMat("#ff6a4a", 0.16)));

  // Dust field around the whole route
  const DP = small ? 1200 : 2600, dp = new Float32Array(DP * 3), tp = new THREE.Vector3();
  for (let i = 0; i < DP; i++) { trailC.getPoint(Math.random(), tp); dp[i * 3] = tp.x + (Math.random() - 0.5) * 22; dp[i * 3 + 1] = tp.y + (Math.random() - 0.5) * 14; dp[i * 3 + 2] = tp.z + (Math.random() - 0.5) * 16; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, dotMat("#f1ece4", 0.035)); scene.add(dust);

  // Post-processing: soft bloom on the bright bits (off on small screens)
  let composer = null, bloom = null;
  if (!small) {
    composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, cam));
    bloom = new THREE.UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.45, 0.92);
    composer.addPass(bloom); composer.addPass(new THREE.OutputPass());
  }

  const START = -1, END = N - 1 + 0.9;
  let dive = null, target = START, cur = START, vel = 0, lastIdx = -2, mx = 0, my = 0, cmx = 0, cmy = 0, h = 0, hovered = null;
  const size = () => {
    h = scroller.clientHeight || innerHeight;
    el.style.setProperty("--sh", h + "px");
    const w = pin.clientWidth;
    renderer.setSize(w, h, false); composer?.setSize(w, h); bloom?.setSize(w, h);
    cam.aspect = w / h; cam.fov = w / h < 1 ? 56 : 40; cam.updateProjectionMatrix(); build(w / h >= 1);
  };
  const progress = () => {
    const r = el.getBoundingClientRect(), sr = scroller.getBoundingClientRect ? scroller.getBoundingClientRect() : { top: 0 };
    target = START + clamp((sr.top - r.top) / (el.offsetHeight - h), 0, 1) * (END - START);
  };
  const caption = (i) => {
    const c = CH[i];
    cap.classList.remove("in"); void cap.offsetWidth;
    cap.querySelector(".st-no").textContent = String(i).padStart(2, "0") + " / " + String(N - 1).padStart(2, "0");
    const t = cap.querySelector(".st-t"), hd = HEAD(c[0]);
    if (hd) t.innerHTML = hd; else t.textContent = c[1];
    t.style.fontFamily = `var(${c[3]})`;
    cap.querySelector(".st-s").textContent = c[0] === "home" ? "The story starts here" : `${c[1]} — ${c[2]}`;
    cap.querySelector(".st-go").textContent = c[0] === "home" ? "Start reading ↓" : "Read the chapter ↓";
    cap.querySelector(".st-open").hidden = c[0] === "home";
    cap.classList.add("in");
    rail.forEach((b, j) => b.classList.toggle("on", j === i));
  };
  const tmp = new THREE.Vector3(), look = new THREE.Vector3();
  function frame(now) {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(0.05, Math.max(1e-3, (now - last) / 1000)); last = now;
    const time = now / 1000, prev = cur;
    cur += (target - cur) * (1 - Math.pow(0.0009, dt));
    vel += (clamp(((cur - prev) / dt) * 0.12, -0.9, 0.9) - vel) * 0.1;
    if (window.TX_STORY_SNAP) { cur = target; vel = 0; window.__st = { cam, screens, cur, look: look.clone() }; } // used by automated previews
    cmx += (mx - cmx) * 0.05; cmy += (my - cmy) * 0.05;

    const u = clamp((cur + 1) / K, 0, 1);
    camC.getPoint(u, tmp); lookC.getPoint(u, look);
    cam.position.set(tmp.x + cmx * 0.5, tmp.y - cmy * 0.35, tmp.z);
    cam.lookAt(look.x + cmx * 0.25, look.y - cmy * 0.1, look.z);
    cam.rotateZ(-vel * 0.04 + Math.sin(time * 0.4) * 0.004); // bank into the turn
    if (dive) {
      dive.t0 ??= now;
      const k = clamp((now - dive.t0) / 700, 0, 1), e = k * k * k;
      const sp = dive.m.position, n = dive.m.getWorldDirection(new THREE.Vector3());
      const to = sp.clone().addScaledVector(n, 0.35);
      cam.position.lerpVectors(dive.from, to, e);
      cam.lookAt(look.lerpVectors(dive.fromLook, sp, Math.min(1, k * 1.6)));
      vel = e * 0.9;
      const f = (now - dive.t0) / 1100; pin.style.setProperty("--dv", clamp(f < .6 ? (f - .4) * 5 : (1 - f) * 2.5, 0, 1).toFixed(3));
      if (k >= 1 && !dive.opened) { dive.opened = true; const id = dive.m.userData.id; open(id, scroller);
        const w = document.querySelector(`.win.app-${id}`); if (w && !w.classList.contains("max")) w.querySelector(".b-max")?.click(); } // land full-screen
      if (now - dive.t0 > 1100) { dive = null; pin.classList.remove("st-dive"); pin.style.removeProperty("--dv"); }
    }

    screens.forEach((m) => {
      const i = m.userData.i, d = Math.abs(i - cur), U = m.material.uniforms;
      m.userData.hover += ((m === hovered ? 1 : 0) - m.userData.hover) * 0.1;
      if (d < 2.2) m.userData.reveal = Math.min(1.1, m.userData.reveal + dt * 1.6);
      U.uTime.value = time; U.uVel.value = vel; U.uHover.value = m.userData.hover;
      U.uFocus.value = clamp(1 - d * 1.4, 0, 1); U.uReveal.value = m.userData.reveal;
      m.position.y = pts[i].y + Math.sin(time * 0.7 + i) * 0.05;
    });
    words.forEach((w, i) => {
      const d = i - cur;
      w.material.opacity = clamp(1 - Math.abs(d) * 0.8, 0, 1) * 0.9;
      w.position.x = pts[i].x + side(i) * (2.2 + d * 1.6); // words slide sideways as you pass
    });
    for (let i = 0; i < SP; i++) { trailC.getPoint((spOff[i] + time * 0.025) % 1, tmp); spPos[i * 3] = tmp.x; spPos[i * 3 + 1] = tmp.y; spPos[i * 3 + 2] = tmp.z; }
    spGeo.attributes.position.needsUpdate = true;
    dust.rotation.y = Math.sin(time * 0.05) * 0.02;

    composer ? composer.render() : renderer.render(scene, cam);

    const idx = clamp(Math.round(cur), 0, N - 1);
    if (idx !== lastIdx && cur > -0.55) { lastIdx = idx; caption(idx); }
    const a = clamp(-cur * 1.6 - 0.2, 0, 1);
    intro.style.opacity = a; intro.style.transform = `translate3d(${(1 - a) * -60}px,0,0)`;
    cap.style.opacity = clamp((cur + 0.6) * 2.5, 0, 1) * clamp((END - cur) * 3, 0, 1);
    cap.style.transform = `translate3d(${vel * -40}px,0,0) skewX(${clamp(vel * -6, -12, 12)}deg)`;
    bar.style.transform = `scaleX(${clamp((cur - START) / (END - START), 0, 1)})`;
    if (!window.TX_STORY_FILM) raf = requestAnimationFrame(frame);
    else window.__stDive = (i) => go(screens[i]);
  }

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const pick = (e) => {
    const r = cv.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    return ray.intersectObjects(screens)[0]?.object || null;
  };
  const onScroll = () => { progress(); kick(); };
  const onMove = (e) => {
    const r = pin.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - 0.5) * 2; my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    hovered = pick(e); cv.style.cursor = hovered ? "pointer" : ""; kick();
  };
  // Dive: the camera flies into the chosen screen, then the app opens (its own intro takes over)
  const go = (m) => {
    const id = m.userData.id;
    if (id === "home" || dive) return open(id, scroller);
    dive = { m, t0: null, from: cam.position.clone(), fromLook: look.clone(), opened: false };
    pin.classList.add("st-dive"); kick();
  };
  cv.addEventListener("click", (e) => { const m = pick(e); if (m) go(m); });
  cap.querySelector(".st-go").onclick = () => read(CH[clamp(Math.round(cur), 0, N - 1)][0], scroller);
  cap.querySelector(".st-open").onclick = () => go(screens[clamp(Math.round(cur), 0, N - 1)]);
  rail.forEach((b) => (b.onclick = () => {
    const p = (+b.dataset.i - START) / (END - START);
    scroller.scrollTo({ top: el.offsetTop + p * (el.offsetHeight - h), behavior: "smooth" });
  }));

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { progress(); kick(); } }, { root: scroller === document.scrollingElement ? null : scroller });
  io.observe(el);
  const ro = new ResizeObserver(() => { size(); progress(); kick(); });
  ro.observe(scroller);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  pin.addEventListener("pointermove", onMove);
  size(); progress(); cur = target;
  if (window.TX_STORY_FILM) window.__stStep = (ms) => { visible = true; progress(); raf = 0; frame(ms); }; // deterministic frames for preview videos

  live = {
    dispose() {
      cancelAnimationFrame(raf); visible = false; io.disconnect(); ro.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; if (m) { m.map?.dispose(); m.uniforms?.uTex?.value?.dispose(); m.dispose(); } });
      composer?.dispose?.(); renderer.dispose();
    },
  };
}

const scan = () => document.querySelectorAll(".hm-story:not([data-mounted])").forEach(mount);
new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
scan();
