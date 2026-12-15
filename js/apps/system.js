/* System apps: Settings, Terminal (hidden-ish), Recycle Bin */
(() => {
const { D, h, t, esc, store, settings, saveSettings, sound, unlock, ACH, unlocked, applyMode, toast, $, $$ } = OS;

/* ---------------- SETTINGS ---------------- */
OS.register({
  id: "settings", title: "Settings", sub: "System preferences", w: 760, h: 560, counts: false,
  render(body, win) {
    const ACCENTS = ["#ff4f3a", "#ff2e88", "#9b5de5", "#3a86ff", "#00c2a8", "#ffbe0b", "#8ac926"];
    const SECTIONS = {
      Appearance: () => `
        <h3>Mode</h3>
        <div class="se-seg" data-k="mode">${["day", "night", "auto"].map((m) => `<button data-v="${m}" aria-pressed="${settings.mode === m}">${m === "auto" ? "Auto (by time)" : m[0].toUpperCase() + m.slice(1)}</button>`).join("")}</div>
        <h3>Wallpaper</h3>
        <div class="se-walls">${window.TX_WALL.LIST.map((w) => `<button data-w="${w.id}" aria-pressed="${settings.wallpaper === w.id}"><span class="sw sw-${w.id}"></span><b>${w.name}</b><small>${w.desc}</small></button>`).join("")}</div>
        <h3>Accent colour</h3>
        <div class="se-acc">${ACCENTS.map((c) => `<button data-c="${c}" style="--c:${c}" aria-pressed="${settings.accent === c}" aria-label="Accent ${c}"></button>`).join("")}</div>`,
      Sound: () => `
        <h3>Sound effects</h3>
        <label class="se-tg"><input type="checkbox" data-k="sound" ${settings.sound ? "checked" : ""}><span></span>Play sounds</label>
        <h3>Volume</h3>
        <input class="se-range" type="range" min="0" max="1" step="0.05" value="${settings.volume}" aria-label="Volume">
        <p><button class="se-btn se-test">Play a test sound</button></p>`,
      System: () => `
        <h3>Boot sequence</h3>
        <div class="se-seg" data-k="boot">${[["full", "Full"], ["short", "Logo only"], ["off", "Off"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${settings.boot === v}">${l}</button>`).join("")}</div>
        <h3>Motion</h3>
        <div class="se-seg" data-k="motion">${[["auto", "Follow device"], ["reduce", "Reduce motion"]].map(([v, l]) => `<button data-v="${v}" aria-pressed="${settings.motion === v}">${l}</button>`).join("")}</div>
        <h3>Reset</h3>
        <p class="se-p">Clears achievements, tier lists, stamps, ticked lists and window state stored in this browser.</p>
        <button class="se-btn danger se-reset">Reset everything</button>`,
      Achievements: () => `
        <div class="se-achh"><b>${unlocked().size}</b> of ${ACH.length} unlocked<div class="se-ab"><i style="width:${(unlocked().size / ACH.length) * 100}%"></i></div></div>
        <div class="se-ach">${ACH.map(([id, n, d, secret]) => { const on = unlocked().has(id); return `<div class="se-a ${on ? "on" : ""}"><span class="tr"></span><div><b>${on || !secret ? esc(n) : "Secret achievement"}</b><small>${on || !secret ? esc(d) : "Keep exploring."}</small></div></div>`; }).join("")}</div>`,
      About: () => `
        <div class="se-about"><div class="se-logo">T</div><div><h2>Thomas.exe</h2><p>Version 1.0 · build ${new Date().getFullYear()}</p></div></div>
        <dl class="se-dl"><dt>Owner</dt><dd>${esc(D.name || "Thomas")}</dd><dt>Processor</dt><dd>1× brain</dd><dt>Memory</dt><dd>See Memories</dd><dt>Storage</dt><dd>99% memories</dd><dt>Content file</dt><dd><code>data/content.js</code></dd></dl>
        <p class="se-p">Tip: right-click the desktop. Try typing on it. Old cheat codes still work.</p>`,
    };
    body.innerHTML = `<div class="se"><nav class="se-nav">${Object.keys(SECTIONS).map((k) => `<button data-s="${k}">${k}</button>`).join("")}</nav><div class="se-main"></div></div>`;
    const main = $(".se-main", body);
    const show = (k) => {
      $$(".se-nav button", body).forEach((b) => b.setAttribute("aria-selected", b.dataset.s === k));
      main.innerHTML = SECTIONS[k](); main.classList.remove("in"); void main.offsetWidth; main.classList.add("in");
      $$(".se-seg", main).forEach((g) => $$("button", g).forEach((b) => (b.onclick = () => {
        settings[g.dataset.k] = b.dataset.v; saveSettings(); applyMode(); sound.click();
        if (g.dataset.k === "mode") unlock("night");
        $$("button", g).forEach((x) => x.setAttribute("aria-pressed", x === b));
      })));
      $$(".se-walls button", main).forEach((b) => (b.onclick = () => { window.TX_WALL.set(b.dataset.w); sound.click(); $$(".se-walls button", main).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
      $$(".se-acc button", main).forEach((b) => (b.onclick = () => { settings.accent = b.dataset.c; saveSettings(); applyMode(); sound.click(); $$(".se-acc button", main).forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
      const tg = $("[data-k=sound]", main); if (tg) tg.onchange = () => { settings.sound = tg.checked; saveSettings(); applyMode(); sound.click(); };
      const rg = $(".se-range", main); if (rg) rg.oninput = () => { settings.volume = +rg.value; saveSettings(); };
      const ts = $(".se-test", main); if (ts) ts.onclick = () => sound.notify();
      const rs = $(".se-reset", main); if (rs) rs.onclick = () => {
        if (rs.dataset.armed) { Object.keys(localStorage).filter((k) => k.startsWith("tx.") && k !== "tx.settings").forEach((k) => localStorage.removeItem(k)); OS.resetAchievements(); toast("Everything was reset.", "System", "info"); rs.textContent = "Done"; delete rs.dataset.armed; }
        else { rs.dataset.armed = 1; rs.textContent = "Click again to confirm"; sound.error(); }
      };
    };
    $$(".se-nav button", body).forEach((b) => (b.onclick = () => { sound.click(); show(b.dataset.s); }));
    const rerender = () => { const s = $(".se-nav [aria-selected=true]", body)?.dataset.s; if (s === "Achievements") show(s); };
    document.addEventListener("tx:ach", rerender); win.onClose(() => document.removeEventListener("tx:ach", rerender));
    show("Appearance");
  },
});

/* ---------------- TERMINAL ---------------- */
OS.register({
  id: "terminal", title: "Terminal", sub: "thomas@brain:~", w: 680, h: 440, counts: false,
  render(body) {
    unlock("terminal");
    body.innerHTML = `<div class="te"><div class="te-out"></div><form class="te-in"><span class="te-ps">thomas@brain:~$</span><input aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false"></form></div>`;
    const out = $(".te-out", body), inp = $("input", body);
    const print = (s, cls = "") => { out.insertAdjacentHTML("beforeend", `<div class="${cls}">${s}</div>`); body.firstElementChild.scrollTop = 1e9; };
    const FILES = { "readme.txt": "Welcome to the inside of my head. Type 'help'.", "todo.txt": "1. Fill in data/content.js\n2. ???\n3. Profit", ".fragment": "fragment 3/3: 404" };
    const hist = []; let hi = 0;
    const CMDS = {
      help: () => "Commands: help, whoami, ls, ls -a, cat &lt;file&gt;, open &lt;app&gt;, apps, fact, achievements, theme day|night, wallpaper, neofetch, matrix, date, echo, clear, reboot, shutdown, exit",
      whoami: () => `${esc(D.name || "Thomas")}. ${esc(t(D.tagline, ""))}`,
      ls: (a) => (a[0] === "-a" ? Object.keys(FILES) : Object.keys(FILES).filter((f) => !f.startsWith("."))).join("   ") + "   apps/",
      cat: (a) => FILES[a[0]] !== undefined ? esc(FILES[a[0]]).replace(/\n/g, "<br>") : `cat: ${esc(a[0] || "")}: no such file`,
      apps: () => OS.MAIN_APPS.join("   "),
      open: (a) => { const id = a[0]; if (OS.apps[id]) { OS.open(id); return `opening ${esc(id)}…`; } return `open: unknown app '${esc(id || "")}'. Try 'apps'.`; },
      fact: () => esc(t(D.facts?.length ? OS.rand(D.facts) : null, "No facts yet.")),
      achievements: () => `${unlocked().size}/${ACH.length} unlocked`,
      theme: (a) => { if (a[0] === "day" || a[0] === "night") { settings.mode = a[0]; saveSettings(); applyMode(); unlock("night"); return `theme set to ${a[0]}`; } return "usage: theme day|night"; },
      wallpaper: () => { window.TX_WALL.next(); return "wallpaper changed"; },
      matrix: () => { window.TX_FX.matrix(5000); return "wake up…"; },
      date: () => new Date().toString(),
      echo: (a) => esc(a.join(" ")),
      sudo: () => { unlock("sudo"); sound.error(); return `<span class="err">${esc(D.name || "Thomas")} is not in the sudoers file. This incident will be reported to Mum.</span>`; },
      rm: () => "rm: memories are read-only",
      neofetch: () => `<pre class="te-neo"><span class="acc">  _____ </span>  ${esc((D.name || "thomas").toLowerCase())}@brain
<span class="acc"> |_   _|</span>  -----------
<span class="acc">   | |  </span>  OS: Thomas.exe 1.0
<span class="acc">   | |  </span>  Kernel: personality.dll
<span class="acc">   |_|  </span>  Uptime: ${D.birthYear ? new Date().getFullYear() - D.birthYear + " years" : "classified"}
           Shell: sarcasm (optional)
           Apps: ${OS.MAIN_APPS.length}
           Achievements: ${unlocked().size}/${ACH.length}</pre>`,
      clear: () => { out.innerHTML = ""; return null; },
      reboot: () => { setTimeout(() => window.TX_BOOT.start(), 300); return "rebooting…"; },
      shutdown: () => { setTimeout(() => window.TX_BOOT.shutdown(), 300); return "bye."; },
      exit: () => { setTimeout(() => OS.close("terminal"), 200); return "logout"; },
      hello: () => "hi :)", hi: () => "hello :)",
    };
    print(`Thomas.exe terminal · type <b>help</b> to begin`, "dim");
    $("form", body).onsubmit = (e) => {
      e.preventDefault();
      const raw = inp.value.trim(); inp.value = ""; if (!raw) return;
      hist.push(raw); hi = hist.length;
      print(`<span class="te-ps">thomas@brain:~$</span> ${esc(raw)}`);
      const [c, ...a] = raw.split(/\s+/);
      const fn = CMDS[c.toLowerCase()];
      const r = fn ? fn(a) : `${esc(c)}: command not found. Type 'help'.`;
      if (r !== null) print(r);
    };
    inp.onkeydown = (e) => {
      sound.key();
      if (e.key === "ArrowUp") { hi = Math.max(0, hi - 1); inp.value = hist[hi] || ""; e.preventDefault(); }
      if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; e.preventDefault(); }
    };
    body.onclick = () => inp.focus({ preventScroll: true });
    setTimeout(() => inp.focus({ preventScroll: true }), 100);
  },
});

/* ---------------- RECYCLE BIN ---------------- */
OS.register({
  id: "bin", title: "Recycle Bin", label: "Recycle Bin", sub: "Things better left behind", w: 560, h: 420, counts: false,
  render(body) {
    unlock("bin");
    const items = [
      ["plans_for_2020.doc", "Contents unavailable. Nobody's 2020 plans survived."],
      ["homework_FINAL_final_v7.docx", "There was never a final version."],
      ["New Folder (3)", "Empty. Like New Folder (1) and (2)."],
      ["ideas_at_3am.txt", "Some ideas should stay at 3am."],
      ["password_hint.txt", "Fragments live in: a character, a polaroid, a terminal."],
    ];
    body.innerHTML = `<div class="bn"><div class="bn-list">${items.map(([n], i) => `<button class="bn-f" data-i="${i}"><span class="ic"></span>${esc(n)}</button>`).join("")}</div><p class="bn-msg">Double-click a file to peek.</p><button class="bn-empty">Empty bin</button></div>`;
    $$(".bn-f", body).forEach((b) => (b.ondblclick = b.onclick = () => { sound.click(); $(".bn-msg", body).textContent = items[b.dataset.i][1]; }));
    $(".bn-empty", body).onclick = () => { sound.error(); toast("The recycle bin refuses to forget.", "Recycle Bin", "info"); };
  },
});
})();
