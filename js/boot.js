/* Thomas.exe — boot sequence, login screen, shutdown */
(() => {
const { D, $, esc, t, settings, sound, unlock, store, reduced } = OS;
const boot = $("#boot");
let skip = false, timers = [];
const wait = (ms) => new Promise((r) => { if (skip) return r(); timers.push(setTimeout(r, ms)); });

const BIOS = () => {
  const yr = new Date().getFullYear();
  const age = D.birthYear ? yr - D.birthYear : null;
  return [
    [`THOMAS BIOS v${String(yr).slice(2)}.${new Date().getMonth() + 1}  (C) ${D.birthYear || "19XX"}–${yr} Mum & Dad Inc.`, ""],
    ["", ""],
    ["CPU: 1x Brain, organic, overclocked on weekends", ""],
    [`Uptime: ${age ? age + " years" : "classified"}`, ""],
    ["Memory test: 86,000,000,000 neurons ", "OK"],
    ["Detecting peripherals: eyes [2] ears [2] heart [1] ", "OK"],
    ["Mounting /memories ............ ", "OK"],
    ["Mounting /dreams .............. ", "OK"],
    ["Loading personality.dll ....... ", "OK"],
    ["Loading sense_of_humour.sys ... ", "OK"],
    ["Checking sleep schedule ....... ", "WARN"],
    ["Starting Thomas.exe", ""],
  ];
};

const runBios = async (el) => {
  for (const [line, st] of BIOS()) {
    if (skip) break;
    const row = document.createElement("div"); el.append(row);
    for (const ch of line) { if (skip) break; row.textContent += ch; if (Math.random() < 0.3) sound.key(); if (Math.random() < 0.35) await wait(4); }
    if (st) { await wait(70); row.insertAdjacentHTML("beforeend", `<span class="${st === "OK" ? "ok" : "warn"}">[${st}]</span>`); }
    await wait(30);
  }
  el.insertAdjacentHTML("beforeend", `<span class="cur"></span>`);
  await wait(400);
};

const MSG = ["Waking up neurons", "Untangling headphones", "Loading memories", "Defragmenting thoughts", "Finding the car keys", "Almost there"];
const runLogo = async () => {
  boot.innerHTML = `<div class="logo"><div class="lg-3d glitch">Thomas<span>.exe</span></div><div class="lg-sub">a computer inside my head</div><div class="lg-bar"><i></i></div><div class="lg-msg"></div></div><div class="crt"></div><button class="boot-skip">skip ›</button>`;
  $(".boot-skip", boot).onclick = () => { skip = true; };
  const bar = $(".lg-bar i", boot), msg = $(".lg-msg", boot);
  for (let i = 0; i <= MSG.length; i++) {
    if (skip) break;
    bar.style.width = (i / MSG.length) * 100 + "%";
    msg.textContent = MSG[i] ? MSG[i] + "…" : "Ready.";
    await wait(380 + Math.random() * 260);
  }
  bar.style.width = "100%";
  await wait(250);
};

const login = () => new Promise((res) => {
  boot.innerHTML = `<div class="login"><div class="lo-av">${esc((D.name || "T")[0])}</div><div class="lo-n">${esc(D.name || "Thomas")}</div><div class="lo-s">${esc(t(D.tagline, "personal operating system"))}</div><button class="lo-go">Enter <kbd>↵</kbd></button></div><div class="crt" style="opacity:.25"></div>`;
  const go = () => { document.removeEventListener("keydown", key); sound.init(); sound.chime(); res(); };
  const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  $(".lo-go", boot).onclick = go;
  $(".lo-go", boot).focus();
  document.addEventListener("keydown", key);
});

const enter = () => {
  boot.classList.add("shut");
  setTimeout(() => { boot.className = ""; boot.innerHTML = ""; }, 650);
  $("#desktop").classList.add("enter"); $("#taskbar").classList.add("enter"); $("#menubar").classList.add("enter");
  setTimeout(() => { $("#desktop").classList.remove("enter"); $("#taskbar").classList.remove("enter"); $("#menubar").classList.remove("enter"); }, 1000);
  if (!started) { OS.startShell(); started = true; } else OS.renderIcons(true);
  setTimeout(() => unlock("boot"), 900);
  store.set("booted", true);
};
let started = false;

const start = async () => {
  skip = false; timers.forEach(clearTimeout); timers = [];
  boot.className = "on";
  const escKey = (e) => { if (e.key === "Escape") skip = true; };
  document.addEventListener("keydown", escKey);
  if (settings.boot !== "off" && !reduced()) {
    if (settings.boot === "full") {
      boot.innerHTML = `<div class="bios"></div><div class="crt"></div><button class="boot-skip">skip ›</button>`;
      $(".boot-skip", boot).onclick = () => { skip = true; };
      await runBios($(".bios", boot));
      skip = false;
    }
    await runLogo();
  }
  document.removeEventListener("keydown", escKey);
  await login();
  enter();
};

const shutdown = () => {
  Object.keys(OS.wins).forEach((id) => OS.close(id));
  sound.tone(523, 0.3, "sine", 0.2); sound.tone(392, 0.3, "sine", 0.2, 0.2); sound.tone(261, 0.6, "sine", 0.2, 0.4);
  setTimeout(() => {
    boot.className = "on";
    boot.innerHTML = `<div class="off-msg"><div>Saving dreams…</div></div><div class="crt"></div>`;
    setTimeout(() => {
      boot.innerHTML = `<div class="off-msg"><div>It is now safe to close your browser.</div><button class="pw">⏻ Power on</button></div><div class="crt"></div>`;
      $(".pw", boot).onclick = () => { store.set("rebooted", true); start().then(() => unlock("shutdown")); };
    }, 1400);
  }, 500);
};

window.TX_BOOT = { start, shutdown };
window.TX_WALL.init();
OS.applyMode();
start();
})();
