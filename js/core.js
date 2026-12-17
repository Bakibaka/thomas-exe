/* Thomas.exe — core: helpers, storage, sound, achievements, window manager, desktop shell */
(() => {
const D = window.THOMAS || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isPh = (v) => v && typeof v === "object" && "ph" in v;
/* h(): render any content value. Placeholders become a labelled dashed tag. */
const h = (v, fallback = "Not filled in yet") => {
  if (isPh(v)) return `<span class="ph" title="Placeholder: edit data/content.js">${esc(v.ph)}</span>`;
  if (v === null || v === undefined || v === "") return `<span class="ph" title="Placeholder: edit data/content.js">${esc(fallback)}</span>`;
  return esc(v);
};
/* t(): plain text version (for attributes, canvas, terminal) */
const t = (v, fallback = "—") => (isPh(v) ? v.ph : v === null || v === undefined || v === "" ? fallback : String(v));
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = () => document.documentElement.classList.contains("rm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = () => matchMedia("(max-width: 720px)").matches;

/* ---------- Storage (safe) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("tx." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("tx." + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem("tx." + k); } catch {} },
};

/* ---------- Settings ---------- */
const settings = Object.assign({ mode: "auto", wallpaper: "midnight", accent: "#ff4f3a", sound: true, volume: 0.5, boot: "full", motion: "auto" }, store.get("settings", {}));
const saveSettings = () => store.set("settings", settings);

/* ---------- Sound: tiny WebAudio synth, no files ---------- */
const sound = (() => {
  let ctx, master;
  const init = () => {
    if (ctx) return ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); } catch { ctx = null; }
    return ctx;
  };
  const vol = () => (settings.sound ? settings.volume * 0.5 : 0);
  const tone = (f, d = 0.08, type = "sine", g = 0.3, when = 0, slide) => {
    if (!settings.sound || !init()) return;
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator(), a = ctx.createGain(), t0 = ctx.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g * vol(), t0 + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(a); a.connect(master); o.start(t0); o.stop(t0 + d + 0.02);
  };
  const noise = (d = 0.2, g = 0.2, freq = 1200) => {
    if (!settings.sound || !init()) return;
    const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    f.type = "lowpass"; f.frequency.value = freq; a.gain.value = g * vol();
    s.buffer = b; s.connect(f); f.connect(a); a.connect(master); s.start();
  };
  return {
    init, get ctx() { return init(); }, get out() { init(); return master; }, vol,
    click: () => tone(1800, 0.03, "square", 0.08),
    open: () => { tone(420, 0.12, "triangle", 0.25, 0, 840); tone(840, 0.1, "sine", 0.12, 0.05); },
    close: () => tone(700, 0.12, "triangle", 0.22, 0, 300),
    min: () => tone(600, 0.15, "sine", 0.2, 0, 200),
    max: () => tone(300, 0.15, "sine", 0.2, 0, 700),
    error: () => { tone(160, 0.18, "square", 0.15); tone(150, 0.2, "square", 0.15, 0.12); },
    key: () => tone(2400 + Math.random() * 600, 0.015, "square", 0.04),
    notify: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, "triangle", 0.18, i * 0.07)),
    chime: () => [261.6, 392, 523.3, 659.3, 784].forEach((f, i) => tone(f, 1.4, "sine", 0.16, i * 0.12)),
    punch: () => { noise(0.25, 0.9, 500); tone(90, 0.25, "sine", 0.6, 0, 40); },
    bell: () => { tone(1320, 0.9, "sine", 0.2); tone(1980, 0.6, "sine", 0.1); },
    stamp: () => { noise(0.12, 0.6, 300); tone(120, 0.1, "square", 0.2); },
    shutter: () => { noise(0.05, 0.5, 4000); setTimeout(() => noise(0.08, 0.4, 2500), 70); },
    whoosh: () => noise(0.4, 0.25, 900),
    coin: () => { tone(988, 0.08, "square", 0.12); tone(1319, 0.3, "square", 0.12, 0.08); },
    tone, noise,
  };
})();

/* ---------- Achievements ---------- */
const ACH = [
  ["boot", "Hello, World", "Boot Thomas.exe for the first time."],
  ["tourist", "Tourist", "Open three different apps."],
  ["mindreader", "Mind Reader", "Open every app on the desktop."],
  ["night", "Night Owl", "Switch between day and night."],
  ["decor", "Interior Decorator", "Change the wallpaper."],
  ["facts", "Fact Checker", "Read five random facts."],
  ["tier", "Matchmaker", "Build a tier list in Fight Club."],
  ["ko", "Lights Out", "Land a knockout in Fight Club."],
  ["vinyl", "Needle Drop", "Play a record in In Rotation."],
  ["curtain", "Curtain Call", "Sit through the opening of The Cinema."],
  ["reel", "Feeling Lucky", "Roll the reel for a recommendation."],
  ["stamp", "Stamp Collector", "Stamp the passport in My World."],
  ["polaroid", "Shake It", "Flip a polaroid over."],
  ["quest", "Quest Giver", "Read a quest in the quest log."],
  ["order", "Order Up", "Ring the bell in the Food Archives."],
  ["menu", "Snapshot", "Check what Thomas is up to right now."],
  ["poke", "Stop Poking Me", "Poke the character five times.", true],
  ["konami", "Cheat Code", "↑ ↑ ↓ ↓ ← → ← → B A", true],
  ["typed", "Keyboard Warrior", "Type the owner's name on the desktop.", true],
  ["time", "Time Traveller", "Click the clock five times.", true],
  ["terminal", "Hacker Voice", "Open the terminal.", true],
  ["sudo", "Nice Try", "Ask the terminal for root access.", true],
  ["bin", "Dumpster Diver", "Look through the recycle bin.", true],
  ["context", "Right Click Energy", "Find the desktop's context menu.", true],
  ["shutdown", "Have You Tried Turning It Off", "Shut down and reboot.", true],
  ["classified", "You Know Too Much", "Crack Operation Thomas.", true],
  ["all", "100% Thomas", "Unlock every other achievement.", true],
];
let unlocked = new Set(store.get("ach", []));
const toast = (title, sub, kind = "ach") => {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.innerHTML = `<div class="ti">${kind === "ach" ? ICON_TROPHY : ICON_INFO}</div><div><small>${kind === "ach" ? "Achievement unlocked" : esc(sub || "Thomas.exe")}</small><b>${esc(title)}</b>${kind === "ach" ? `<span>${esc(sub)}</span>` : ""}</div>`;
  $("#toasts").append(el);
  const all = $$("#toasts .toast:not(.out)"); if (all.length > 3) all.slice(0, all.length - 3).forEach((x) => { x.classList.add("out"); setTimeout(() => x.remove(), 500); });
  requestAnimationFrame(() => el.classList.add("in"));
  setTimeout(() => { el.classList.remove("in"); el.classList.add("out"); setTimeout(() => el.remove(), 600); }, kind === "ach" ? 4200 : 3000);
};
const unlock = (id) => {
  if (unlocked.has(id)) return;
  const a = ACH.find((x) => x[0] === id); if (!a) return;
  unlocked.add(id); store.set("ach", [...unlocked]);
  setTimeout(() => { sound.notify(); toast(a[1], a[2]); }, 250);
  document.dispatchEvent(new CustomEvent("tx:ach"));
  if (id !== "all" && ACH.filter((x) => x[0] !== "all").every((x) => unlocked.has(x[0]))) unlock("all");
};
const ICON_TROPHY = `<svg viewBox="0 0 24 24"><path d="M7 3h10v3h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 15.9V19h3v2H8v-2h3v-3.1A5 5 0 0 1 8.3 13H8a4 4 0 0 1-4-4V6h3zm0 5H6v1a2 2 0 0 0 1 1.7zm10 0v2.7A2 2 0 0 0 18 9V8z" fill="currentColor"/></svg>`;
const ICON_INFO = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M11 10h2v7h-2zm0-4h2v2h-2z" fill="#000" opacity=".7"/></svg>`;

/* ---------- Modes ---------- */
const applyMode = () => {
  const hr = new Date().getHours();
  const m = settings.mode === "auto" ? (hr >= 7 && hr < 19 ? "day" : "night") : settings.mode;
  document.documentElement.dataset.mode = m;
  document.documentElement.style.setProperty("--acc", settings.accent);
  document.documentElement.classList.toggle("rm", settings.motion === "reduce");
  $("#modeBtn").innerHTML = m === "day"
    ? `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`
    : `<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/></svg>`;
  $("#modeBtn").title = m === "day" ? "Day mode" : "Night mode";
  $("#soundBtn").innerHTML = settings.sound
    ? `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`
    : `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  $("#soundBtn").title = settings.sound ? "Sound on" : "Muted";
  document.dispatchEvent(new CustomEvent("tx:mode", { detail: m }));
};

/* ---------- Window manager ---------- */
const apps = {};          // id -> definition
const wins = {};          // id -> {el, task, state}
let zTop = 10;
let opened = new Set(store.get("opened", []));
const register = (def) => { apps[def.id] = def; };

const focus = (id) => {
  const w = wins[id]; if (!w) return;
  w.el.style.zIndex = ++zTop;
  $$(".win").forEach((x) => x.classList.toggle("focused", x === w.el));
  $$("#tasks .task").forEach((x) => x.classList.toggle("on", x.dataset.id === id));
};

const open = (id, opts = {}) => {
  const def = apps[id]; if (!def) return;
  closeMenus();
  // Chapters read like pages: one at a time, full-screen. Opening another chapter closes the previous one.
  const page = MAIN_APPS.includes(id);
  if (page) Object.keys(wins).forEach((k) => { if (k !== id && MAIN_APPS.includes(k)) close(k); });
  if (wins[id]) {
    const w = wins[id];
    if (w.min) restore(id); else focus(id);
    w.el.classList.remove("shake"); void w.el.offsetWidth; w.el.classList.add("shake");
    return w;
  }
  const el = document.createElement("section");
  el.className = `win app-${id}`;
  el.dataset.id = id;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", def.title);
  const vw = innerWidth, vh = $("#desktop").clientHeight || innerHeight - 120;
  const W = Math.min(Math.max(def.w || 760, 1120), vw - 48, 1360), H = Math.min(Math.max(def.h || 520, 760), vh - 24);
  const n = Object.keys(wins).length;
  const x = clamp(opts.x ?? (vw - W) / 2 + (n % 5) * 28 - 56, 8, vw - W - 8);
  const y = clamp(opts.y ?? (vh - H) / 2 + (n % 5) * 24 - 40, 8, vh - H - 8);
  Object.assign(el.style, { left: x + "px", top: y + "px", width: W + "px", height: H + "px" });
  el.innerHTML = `
    <header class="tb">
      <div class="tb-btns">
        <button class="b-x" aria-label="Close"><svg viewBox="0 0 12 12"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="currentColor" stroke-width="1.6"/></svg></button>
        <button class="b-min" aria-label="Minimise"><svg viewBox="0 0 12 12"><path d="M3 6h6" stroke="currentColor" stroke-width="1.6"/></svg></button>
        <button class="b-max" aria-label="Maximise"><svg viewBox="0 0 12 12"><path d="M4 8V4h4M8 4v4H4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
      </div>
      <span class="tb-ic">${window.TX_ICONS?.[id] || ""}</span>
      <span class="tb-t">${esc(def.title)}</span>
      <span class="tb-sub">${esc(def.sub || "")}</span>
    </header>
    <div class="wb"></div>
    <div class="rz" aria-hidden="true"></div>`;
  $("#windows").append(el);

  // Open animation from the icon that launched it
  const src = opts.from || $(`.icon[data-id="${id}"]`);
  if (src && !reduced()) {
    const r = src.getBoundingClientRect(), wr = el.getBoundingClientRect();
    el.animate([
      { transform: `translate(${r.left + r.width / 2 - (wr.left + wr.width / 2)}px, ${r.top + r.height / 2 - (wr.top + wr.height / 2)}px) scale(.08)`, opacity: 0, filter: "blur(6px)" },
      { transform: "none", opacity: 1, filter: "blur(0)" },
    ], { duration: 420, easing: "cubic-bezier(.2,.9,.25,1.15)" });
  }

  const task = document.createElement("button");
  task.className = "task"; task.dataset.id = id;
  task.innerHTML = `<span class="tk-ic">${window.TX_ICONS?.[id] || ""}</span><span class="tk-t">${esc(def.title)}</span>`;
  task.onclick = () => { sound.click(); const w = wins[id]; if (w.min) restore(id); else if (w.el.classList.contains("focused")) minimise(id); else focus(id); };
  $("#tasks").append(task);

  const w = (wins[id] = { el, task, min: false, max: false, cleanup: [] });
  w.onClose = (fn) => w.cleanup.push(fn);
  bindWindow(id, w);
  if (mobile() || page) { el.classList.add("max"); w.max = true; }
  focus(id);
  sound.open();

  try { def.render($(".wb", el), w, opts); } catch (e) { console.error(e); $(".wb", el).innerHTML = `<p style="padding:20px">This app crashed. Check the console.</p>`; }
  window.TX_SIG?.(id, $(".wb", el), w);
  try { window.TX_SCROLLFX?.attach(id, $(".wb", el), w); } catch (e) { console.warn(e); }

  if (def.counts !== false) {
    opened.add(id); store.set("opened", [...opened]);
    if (opened.size >= 3) unlock("tourist");
    if (MAIN_APPS.every((a) => opened.has(a))) unlock("mindreader");
  }
  return w;
};

const close = (id) => {
  const w = wins[id]; if (!w) return;
  w.cleanup.forEach((fn) => { try { fn(); } catch {} });
  sound.close();
  delete wins[id];
  w.task.remove();
  const done = () => w.el.remove();
  if (reduced()) done();
  else w.el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.92) translateY(10px)", filter: "blur(4px)" }], { duration: 220, easing: "ease-in" }).onfinish = done;
};

const minimise = (id) => {
  const w = wins[id]; if (!w || w.min) return;
  sound.min();
  w.min = true;
  const r = w.task.getBoundingClientRect(), wr = w.el.getBoundingClientRect();
  const fin = () => { w.el.classList.add("hidden"); };
  if (reduced()) fin();
  else w.el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${r.left + r.width / 2 - (wr.left + wr.width / 2)}px, ${r.top - wr.top - wr.height / 2}px) scale(.05)`, opacity: 0 }], { duration: 320, easing: "cubic-bezier(.5,0,.75,0)" }).onfinish = fin;
  w.task.classList.add("min"); w.task.classList.remove("on");
};
const restore = (id) => {
  const w = wins[id]; if (!w) return;
  w.min = false; w.el.classList.remove("hidden"); w.task.classList.remove("min");
  sound.max();
  const r = w.task.getBoundingClientRect(), wr = w.el.getBoundingClientRect();
  if (!reduced()) w.el.animate([{ transform: `translate(${r.left + r.width / 2 - (wr.left + wr.width / 2)}px, ${r.top - wr.top - wr.height / 2}px) scale(.05)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: "cubic-bezier(.2,.9,.25,1.1)" });
  focus(id);
};
const toggleMax = (id) => {
  const w = wins[id]; if (!w || mobile()) return;
  w.el.classList.add("anim");
  w.el.classList.toggle("max");
  w.max = w.el.classList.contains("max");
  w.max ? sound.max() : sound.min();
  setTimeout(() => { w.el.classList.remove("anim"); window.dispatchEvent(new Event("resize")); }, 320);
};

const bindWindow = (id, w) => {
  const el = w.el, tb = $(".tb", el);
  el.addEventListener("pointerdown", () => { if (!el.classList.contains("focused")) focus(id); }, true);
  $(".b-x", el).onclick = (e) => { e.stopPropagation(); close(id); };
  $(".b-min", el).onclick = (e) => { e.stopPropagation(); minimise(id); };
  $(".b-max", el).onclick = (e) => { e.stopPropagation(); toggleMax(id); };
  tb.addEventListener("dblclick", (e) => { if (!e.target.closest("button")) toggleMax(id); });
  // Drag
  tb.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || mobile() || e.button !== 0) return;
    if (w.max) return;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    tb.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    let lastX = sx, vx = 0;
    const mv = (ev) => {
      const nx = clamp(ox + ev.clientX - sx, -el.offsetWidth + 80, innerWidth - 80);
      const ny = clamp(oy + ev.clientY - sy, 0, innerHeight - 90);
      vx = ev.clientX - lastX; lastX = ev.clientX;
      el.style.left = nx + "px"; el.style.top = ny + "px";
      el.style.setProperty("--tilt", clamp(vx * 0.6, -6, 6) + "deg");
    };
    const up = () => { tb.removeEventListener("pointermove", mv); el.classList.remove("dragging"); el.style.setProperty("--tilt", "0deg"); };
    tb.addEventListener("pointermove", mv);
    tb.addEventListener("pointerup", up, { once: true });
    tb.addEventListener("pointercancel", up, { once: true });
  });
  // Resize
  const rz = $(".rz", el);
  rz.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight;
    rz.setPointerCapture(e.pointerId);
    const mv = (ev) => { el.style.width = Math.max(320, ow + ev.clientX - sx) + "px"; el.style.height = Math.max(240, oh + ev.clientY - sy) + "px"; };
    const up = () => { rz.removeEventListener("pointermove", mv); window.dispatchEvent(new Event("resize")); };
    rz.addEventListener("pointermove", mv);
    rz.addEventListener("pointerup", up, { once: true });
  });
};

/* ---------- Desktop icons ---------- */
const MAIN_APPS = ["fightclub", "world", "food", "music", "cinema", "about", "quests", "classified", "currently"];
const DESK = [...MAIN_APPS, "settings", "bin"];
const renderIcons = (cascade) => {
  const box = $("#icons");
  if (window.TX_HOME) {
    box.innerHTML = window.TX_HOME(DESK.filter((id) => apps[id]));
    const slot = $("#hmFact", box); if (slot) slot.append($("#widget"));
    const nav = $("#mbNav");
    if (nav) { nav.innerHTML = MAIN_APPS.filter((id) => apps[id]).map((id) => `<button data-id="${id}">${esc(apps[id].label || apps[id].title)}</button>`).join(""); $$("button", nav).forEach((b) => (b.onclick = () => { sound.click(); open(b.dataset.id); })); }
  } else box.innerHTML = DESK.filter((id) => apps[id]).map((id, i) => `
    <button class="icon" role="listitem" data-id="${id}" style="--i:${i}">
      <span class="ic">${window.TX_ICONS?.[id] || ""}</span>
      <span class="il">${esc(apps[id].label || apps[id].title)}</span>
    </button>`).join("");
  if (cascade) { box.classList.remove("cascade"); void box.offsetWidth; box.classList.add("cascade"); }
  $$(".icon", box).forEach((b) => {
    b.addEventListener("click", () => { sound.click(); open(b.dataset.id, { from: b }); });
  });
};
const appTitle = (id) => apps[id]?.title || id;

/* ---------- Random fact widget ---------- */
let factsRead = store.get("factsRead", 0);
const nextFact = () => {
  const f = D.facts?.length ? rand(D.facts) : null;
  factsRead++; store.set("factsRead", factsRead);
  if (factsRead >= 5) unlock("facts");
  return f;
};
const renderWidget = () => {
  const w = $("#widget");
  w.innerHTML = `<div class="wd-h"><span class="pulse"></span>random_fact.txt</div><p class="wd-f">${h(nextFact(), "Add facts in data/content.js")}</p><button class="wd-n">Another one</button>`;
  $(".wd-n", w).onclick = () => { sound.click(); const p = $(".wd-f", w); p.classList.remove("swap"); void p.offsetWidth; p.classList.add("swap"); p.innerHTML = h(nextFact(), "Add facts in data/content.js"); };
};

/* ---------- Start menu ---------- */
const closeMenus = () => {
  $("#startMenu").hidden = true; $("#startBtn").setAttribute("aria-expanded", "false");
  $("#ctx").hidden = true;
};
const renderStart = () => {
  const m = $("#startMenu");
  m.innerHTML = `
    <div class="sm-top"><div class="sm-av">T</div><div><b>${esc(D.name || "Thomas")}</b><small>${h(D.tagline)}</small></div></div>
    <input class="sm-q" type="search" placeholder="Search apps…" aria-label="Search apps">
    <div class="sm-list">${[...MAIN_APPS, "terminal", "settings", "bin"].filter((id) => apps[id]).map((id) => `<button data-id="${id}"><span>${window.TX_ICONS?.[id] || ""}</span>${esc(apps[id].title)}</button>`).join("")}</div>
    <div class="sm-fact"><small>Did you know?</small><p>${h(D.facts?.length ? rand(D.facts) : null, "Add facts in data/content.js")}</p></div>
    <div class="sm-foot"><span>${unlocked.size}/${ACH.length} achievements</span><button class="sm-off" aria-label="Shut down"><svg viewBox="0 0 24 24"><path d="M12 3v8M6.3 6.3a8 8 0 1 0 11.4 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg> Shut down</button></div>`;
  $$(".sm-list button", m).forEach((b) => (b.onclick = () => open(b.dataset.id)));
  const q = $(".sm-q", m);
  q.oninput = () => $$(".sm-list button", m).forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(q.value.toLowerCase())));
  q.onkeydown = (e) => { if (e.key === "Enter") { const b = $$(".sm-list button", m).find((x) => !x.hidden); if (b) open(b.dataset.id); } };
  $(".sm-off", m).onclick = () => { closeMenus(); window.TX_BOOT?.shutdown(); };
};
const toggleStart = () => {
  const m = $("#startMenu");
  if (m.hidden) { renderStart(); m.hidden = false; $("#startBtn").setAttribute("aria-expanded", "true"); sound.click(); setTimeout(() => $(".sm-q", m)?.focus({ preventScroll: true }), 50); }
  else closeMenus();
};

/* ---------- Context menu ---------- */
const showCtx = (x, y) => {
  const c = $("#ctx");
  const items = [
    ["Next wallpaper", () => window.TX_WALL?.next()],
    ["Toggle day / night", () => toggleMode()],
    ["Random fact", () => toast(t(nextFact(), "Add facts in data/content.js"), "Random fact", "info")],
    ["Open terminal", () => open("terminal")],
    ["Settings", () => open("settings")],
    ["Refresh desktop", () => renderIcons(true)],
  ];
  c.innerHTML = items.map((it, i) => `<button role="menuitem" data-i="${i}">${it[0]}</button>`).join("");
  $$("button", c).forEach((b) => (b.onclick = () => { closeMenus(); sound.click(); items[b.dataset.i][1](); }));
  c.hidden = false;
  c.style.left = Math.min(x, innerWidth - c.offsetWidth - 8) + "px";
  c.style.top = Math.min(y, innerHeight - c.offsetHeight - 60) + "px";
  unlock("context");
};

const toggleMode = () => {
  const cur = document.documentElement.dataset.mode;
  settings.mode = cur === "day" ? "night" : "day";
  saveSettings(); applyMode(); unlock("night");
  if (!reduced()) { const f = $("#fx"); f.className = "flash"; void f.offsetWidth; f.className = "flash go"; }
};

/* ---------- Clock ---------- */
let clockClicks = 0, clockBack = false;
const tick = () => {
  const d = new Date();
  const s = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  $("#clock").innerHTML = clockBack ? `<span class="rev">${s.split("").reverse().join("")}</span>` : s;
  $("#clock").title = d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

/* ---------- Easter eggs: Konami + typed name ---------- */
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let kIdx = 0, typed = "";
document.addEventListener("keydown", (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  kIdx = k === KONAMI[kIdx] ? kIdx + 1 : k === KONAMI[0] ? 1 : 0;
  if (kIdx === KONAMI.length) { kIdx = 0; unlock("konami"); window.TX_FX?.matrix(6000); }
  const inField = e.target.closest?.("input,textarea,[contenteditable]");
  if (!inField && e.key.length === 1) {
    typed = (typed + e.key.toLowerCase()).slice(-12);
    const nm = (D.name || "thomas").toLowerCase();
    if (typed.endsWith(nm)) { typed = ""; unlock("typed"); window.TX_FX?.confetti(); toast(`Hi ${D.name || "Thomas"}. Oh wait, you're not ${D.name || "Thomas"}.`, "Keyboard detected", "info"); }
  }
  if (e.key === "Escape") closeMenus();
});

/* ---------- FX: matrix rain + confetti ---------- */
window.TX_FX = {
  matrix(ms = 5000) {
    if (reduced()) return;
    const c = document.createElement("canvas"); c.className = "matrix"; document.body.append(c);
    const x = c.getContext("2d"); let W = (c.width = innerWidth), H = (c.height = innerHeight);
    const cols = Math.floor(W / 16), y = Array(cols).fill(0).map(() => Math.random() * -50);
    const chars = "THOMAS.EXE01アイウエオカキクケコ<>/{}#";
    let raf, end = performance.now() + ms;
    const draw = (now) => {
      x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#3dff8a"; x.font = "15px VT323, monospace";
      y.forEach((v, i) => { x.fillText(rand([...chars]), i * 16, v * 16); y[i] = v * 16 > H && Math.random() > 0.97 ? 0 : v + 1; });
      if (now < end) raf = requestAnimationFrame(draw); else { c.style.opacity = 0; setTimeout(() => c.remove(), 700); }
    };
    raf = requestAnimationFrame(draw);
    sound.tone(110, 1.5, "sawtooth", 0.08, 0, 55);
  },
  confetti(n = 120, ox = innerWidth / 2, oy = innerHeight / 3) {
    if (reduced()) return;
    const c = document.createElement("canvas"); c.className = "matrix conf"; document.body.append(c);
    const x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
    const cols = [settings.accent, "#ffd23f", "#3dd6d0", "#ffffff", "#9b5de5"];
    const ps = Array.from({ length: n }, () => ({ x: ox, y: oy, vx: (Math.random() - 0.5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, c: rand(cols), s: Math.random() * 6 + 4 }));
    let t0 = performance.now();
    const draw = (now) => {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach((p) => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += 0.1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (now - t0 < 2600) requestAnimationFrame(draw); else c.remove();
    };
    requestAnimationFrame(draw);
  },
};

/* ---------- Shell boot ---------- */
const startShell = () => {
  applyMode();
  renderIcons(true);
  renderWidget();
  tick(); setInterval(tick, 10000);
  setInterval(applyMode, 60000);
  $("#startBtn").onclick = (e) => { e.stopPropagation(); toggleStart(); };
  $("#modeBtn").onclick = () => { sound.click(); toggleMode(); };
  $("#soundBtn").onclick = () => { settings.sound = !settings.sound; saveSettings(); applyMode(); sound.click(); document.dispatchEvent(new CustomEvent("tx:sound")); };
  $("#clock").onclick = () => {
    sound.click(); clockClicks++;
    if (clockClicks === 5) { clockBack = true; unlock("time"); tick(); toast("Time is a construct.", "Clock", "info"); setTimeout(() => { clockBack = false; clockClicks = 0; tick(); }, 6000); }
  };
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#startMenu,#startBtn,#ctx")) closeMenus();
    if (e.target.closest("#icons") && !e.target.closest(".icon")) $$(".icon").forEach((x) => x.classList.remove("sel"));
  });
  $("#desktop").addEventListener("contextmenu", (e) => {
    if (e.target.closest(".win")) return;
    e.preventDefault(); showCtx(e.clientX, e.clientY);
  });
  // Long-press for context menu on touch
  let lp;
  $("#desktop").addEventListener("touchstart", (e) => { if (e.target.closest(".win,.icon")) return; const p = e.touches[0]; lp = setTimeout(() => showCtx(p.clientX, p.clientY), 650); }, { passive: true });
  ["touchend", "touchmove"].forEach((ev) => $("#desktop").addEventListener(ev, () => clearTimeout(lp), { passive: true }));
  window.addEventListener("resize", () => {
    Object.values(wins).forEach((w) => {
      if (mobile()) w.el.classList.add("max");
      const el = w.el;
      el.style.left = clamp(el.offsetLeft, -el.offsetWidth + 80, innerWidth - 80) + "px";
      el.style.top = clamp(el.offsetTop, 0, innerHeight - 90) + "px";
    });
  });
  // Deep link: thomas.exe/#cinema opens that app
  const hash = location.hash.slice(1);
  if (apps[hash]) setTimeout(() => open(hash), 400);
};

/* ---------- Public API ---------- */
window.OS = { appTitle, D, $, $$, esc, h, t, isPh, rand, clamp, store, settings, saveSettings, sound, unlock, unlocked: () => unlocked, ACH, toast, register, open, close, focus, minimise, apps, wins, applyMode, toggleMode, startShell, renderIcons, reduced, mobile, MAIN_APPS, resetAchievements() { unlocked = new Set(); store.set("ach", []); opened = new Set(); store.set("opened", []); factsRead = 0; store.set("factsRead", 0); } };
})();
