/* 9. CLASSIFIED — an easter egg. Opening it sets off an alarm: ACCESS DENIED.
   Three code fragments are hidden around the OS (About Me, Currently, Terminal).
   The right code shows a silly ACCESS GRANTED screen. Nothing private lives here. */
OS.register({
  id: "classified", title: "Classified", sub: "Clearance level: civilian", w: 760, h: 560,
  render(body, win) {
    const { esc, store, sound, unlock, $, $$ } = OS;
    const hash = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };
    const KEY = "lx5psp"; // THO + MAS + 404
    const NAME = esc((OS.D.name || "Thomas").toUpperCase());
    let tries = 0, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const siren = (n = 3) => { for (let i = 0; i < n; i++) { sound.tone(620, 0.32, "sawtooth", 0.07, i * 0.64, 1250); sound.tone(1250, 0.32, "sawtooth", 0.07, i * 0.64 + 0.32, 620); } };
    const shake = () => { win.el.classList.remove("shake"); void win.el.offsetWidth; win.el.classList.add("shake"); };

    const denied = (alarm = true) => {
      clear();
      body.innerHTML = `
        <div class="cl cl-deny${alarm ? " alarm" : ""}">
          <div class="cl-glitch" data-t="ACCESS DENIED">ACCESS DENIED</div>
          <p class="cl-sub">FILE T-0001 · SUBJECT: ${NAME} · STATUS: <b>RESTRICTED</b></p>
          <p class="cl-nice">Nice try, agent.</p>
          <p class="cl-sub dim">Clearance level: civilian. Come back with the code.</p>
          <form class="cl-form" autocomplete="off">
            <label for="clpw">Override code</label>
            <div><input id="clpw" type="password" spellcheck="false" placeholder="•••••••••"><button>Enter</button></div>
            <p class="cl-msg" aria-live="polite">Three fragments are hidden somewhere in this OS.</p>
          </form>
        </div>`;
      if (alarm) { siren(); shake(); later(() => $(".cl-deny", body)?.classList.remove("alarm"), 2000); }
      $(".cl-form", body).onsubmit = (e) => {
        e.preventDefault();
        const v = $("#clpw", body).value.trim().toUpperCase().replace(/\s|-/g, "");
        if (hash(v) === KEY) { store.set("cl.open", true); unlock("classified"); granted(true); return; }
        tries++; siren(1); shake();
        const d = $(".cl-deny", body); d.classList.remove("alarm"); void d.offsetWidth; d.classList.add("alarm");
        const msgs = ["ACCESS DENIED.", "Still denied.", "Hint: three fragments, three apps. Poke around.", "Try the About Me character. And where I am right now. And the terminal.", "Security has been notified. Security is a cat. Security is asleep."];
        $(".cl-msg", body).textContent = msgs[Math.min(tries - 1, msgs.length - 1)];
      };
    };

    const FILES = [
      ["secret_plans.txt", "1. Build a website.\n2. Hide a folder on it.\n3. Watch people try to open it.\n\nStatus: going great."],
      ["passwords.txt", "hunter2\n\n…did you really think they'd be in here?"],
      ["intel_report.log", "Subject spends a worrying amount of time rating fights, films and food.\nThreat level: hungry."],
      ["the_truth.txt", "There are no secrets in here.\nThe real secret was the fragments you found along the way."],
    ];

    const granted = (fresh) => {
      clear();
      let agent = store.get("cl.agent", 0);
      if (!agent) { agent = 100 + Math.floor(Math.random() * 900); store.set("cl.agent", agent); }
      body.innerHTML = `
        <div class="cl cl-grant${fresh ? " fresh" : ""}">
          <pre class="cl-log"></pre>
          <div class="cl-big">ACCESS GRANTED</div>
          <div class="cl-card"><b>Welcome, Agent ${agent}.</b><span>Clearance: level 404 · Skills: snooping, persistence</span><span>You cracked file T-0001. Here is everything we have on ${NAME}:</span></div>
          <div class="cl-grid">${FILES.map(([t], i) => `<button class="cl-f" data-i="${i}" style="--i:${i}"><span class="ic"></span><b>${esc(t)}</b></button>`).join("")}</div>
          <button class="cl-relock">Self-destruct</button>
          <div class="cl-view" hidden></div>
        </div>`;
      const log = $(".cl-log", body), lines = ["> override code accepted", "> decrypting T-0001 … 100%", "> disabling alarm … done"];
      if (fresh) { sound.coin(); lines.forEach((l, i) => later(() => { log.textContent += l + "\n"; sound.key(); }, 250 + i * 380)); later(() => sound.chime(), 1400); }
      else log.textContent = lines.join("\n");
      $$(".cl-f", body).forEach((b) => (b.onclick = () => {
        sound.whoosh();
        const [t, txt] = FILES[b.dataset.i], v = $(".cl-view", body);
        v.hidden = false;
        v.innerHTML = `<div class="cl-doc"><button class="cl-x" aria-label="Close file">×</button><h3>${esc(t)}</h3><p>${esc(txt).replace(/\n/g, "<br>")}</p></div>`;
        $(".cl-x", v).onclick = () => { v.hidden = true; sound.close(); };
      }));
      $(".cl-relock", body).onclick = (e) => {
        const btn = e.currentTarget; btn.disabled = true;
        [3, 2, 1].forEach((n, i) => later(() => { btn.textContent = `Self-destructing in ${n}…`; sound.tone(880, 0.1, "square", 0.08); }, i * 700));
        later(() => { store.del("cl.open"); sound.punch(); denied(true); }, 2100);
      };
    };

    store.get("cl.open", false) ? granted(false) : denied(true);
  },
});
