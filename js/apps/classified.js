/* 9. CLASSIFIED — "Operation Thomas", an easter egg.
   Opening it sets off an alarm: ACCESS DENIED. Three code fragments are hidden
   around the OS (About Me, Currently, Terminal). The right code plays a 15-second
   spy-film briefing and opens a joke dossier. Nothing private, no visitor data.
   Optional video: set classified.video in data/content.js. */
OS.register({
  id: "classified", title: "Classified", sub: "Clearance level: civilian", w: 820, h: 600,
  render(body, win) {
    const { esc, store, sound, unlock, $ } = OS;
    const hash = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };
    const KEY = "lx5psp"; // THO + MAS + 404
    const PHOTO = OS.D.about?.profile?.photo || OS.D.fightclub?.profile?.photo || "assets/photos/about.jpg";
    const VIDEO = OS.D.classified?.video || null;
    let tries = 0, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const sfxOn = () => store.get("cl.sound", true);
    const sfx = (fn) => { if (sfxOn()) fn(); };
    const siren = (n = 3) => { for (let i = 0; i < n; i++) { sound.tone(620, 0.32, "sawtooth", 0.07, i * 0.64, 1250); sound.tone(1250, 0.32, "sawtooth", 0.07, i * 0.64 + 0.32, 620); } };
    const shake = () => { win.el.classList.remove("shake"); void win.el.offsetWidth; win.el.classList.add("shake"); };

    const FINDINGS = [
      ["Combat experience", "11 years of MMA."],
      ["Known affiliation", "Petr Yan propaganda department."],
      ["Known weakness", "Cantonese food."],
      ["Financial strategy", "Never pay RM30 when RM15 will do."],
      ["Digital behaviour", "Constantly comparing Claude and ChatGPT usage limits."],
      ["Primary obsession", "Finding a way to live in Asia."],
      ["Behavioural pattern", "Turns simple ideas into unnecessarily ambitious projects."],
      ["Music dependency", "Brent Faiyaz."],
      ["Threat level", "Harmless, unless you disrespect his food rankings."],
    ];
    const FINAL = "After extensive investigation, we still have no idea what this guy is doing.";
    const R = (w) => `<i class="rd" style="width:${w}em"></i>`;

    /* ---------- ACCESS DENIED ---------- */
    const denied = (alarm = true) => {
      clear();
      body.innerHTML = `
        <div class="cl cl-deny${alarm ? " alarm" : ""}">
          <div class="cl-glitch" data-t="ACCESS DENIED">ACCESS DENIED</div>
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
        if (hash(v) === KEY) { store.set("cl.open", true); film(); return; }
        tries++; siren(1); shake();
        const d = $(".cl-deny", body); d.classList.remove("alarm"); void d.offsetWidth; d.classList.add("alarm");
        const msgs = ["ACCESS DENIED. Nice try, agent.", "Still denied.", "Hint: three fragments, three apps. Poke around.", "Try the About Me character. And where I am right now. And the terminal.", "Security has been notified. Security is a cat. Security is asleep."];
        $(".cl-msg", body).textContent = msgs[Math.min(tries - 1, msgs.length - 1)];
      };
    };

    /* ---------- 15-second briefing ---------- */
    const film = () => {
      clear();
      body.innerHTML = `
        <div class="op" aria-label="Operation Thomas briefing">
          <section class="op-s s1"><small>Operation Thomas · File T-0001</small><h1>Access granted</h1><i class="op-rule"></i><p class="op-tw" data-t="Eyes only. Do not leave this window open in public."></p></section>
          <section class="op-s s2"><div class="op-folder"><span class="op-tab">T-0001</span><p class="op-ts">Top secret</p><h2>Operation Thomas</h2><p class="op-meta">Subject: THOMAS<br>Status: active, somehow<br>Pages: 9 ${R(4)}</p><span class="op-stamp">Declassified</span></div></section>
          <section class="op-s s3">
            <figure class="op-c c1"><img src="${esc(PHOTO)}" alt=""><figcaption>Exhibit A · Subject identified</figcaption><i class="op-mark"></i></figure>
            <article class="op-c c2 paper"><small>Finding 03</small><p>Known weakness:</p><b>Cantonese food.</b><p>${R(9)} ${R(5)}<br>${R(7)} ${R(8)}</p></article>
            <figure class="op-c c3"><img src="${esc(PHOTO)}" alt=""><figcaption>Enhance.</figcaption></figure>
            <article class="op-c c4 paper"><small>Finding 04 · Financial strategy</small><b><s>RM30</s> RM15</b><p>Never pay RM30 when RM15 will do.</p></article>
            <article class="op-c c5 paper"><small>Finding 08</small><p>Music dependency:</p><b>Brent Faiyaz.</b><span class="op-stamp sm">Confirmed</span></article>
            <article class="op-c c6 paper"><small>Finding 09</small><p>Threat level:</p><b>Harmless.</b><p>Unless you disrespect his food rankings.</p></article>
          </section>
          <section class="op-s s4"><p class="op-final"></p></section>
          <div class="op-grain"></div>
          <div class="op-ui"><button class="op-snd" aria-pressed="${sfxOn()}">${sfxOn() ? "Sound on" : "Sound off"}</button><button class="op-skip">Skip ›</button></div>
        </div>`;
      const op = $(".op", body);
      const scene = (n) => op.querySelectorAll(".op-s").forEach((s) => s.classList.toggle("on", s.classList.contains("s" + n)));
      const type = (el, text, ms) => { const step = ms / text.length; [...text].forEach((c, i) => later(() => { el.textContent += c; if (c !== " " && i % 2 === 0) sfx(sound.key); }, i * step)); };
      $(".op-snd", op).onclick = (e) => { store.set("cl.sound", !sfxOn()); e.currentTarget.textContent = sfxOn() ? "Sound on" : "Sound off"; e.currentTarget.setAttribute("aria-pressed", sfxOn()); };
      $(".op-skip", op).onclick = () => dossier(true);

      scene(1);
      sfx(() => { sound.tone(55, 3, "sine", 0.35, 0, 52); sound.tone(110, 2.6, "triangle", 0.06, 0.1); sound.tone(1320, 0.9, "sine", 0.04, 0.5); });
      later(() => type($(".op-tw", op), $(".op-tw", op).dataset.t, 1300), 1300);
      later(() => { scene(2); sfx(sound.whoosh); }, 3000);
      later(() => { op.classList.add("stamped"); sfx(sound.stamp); }, 4600);
      later(() => scene(3), 6000);
      [0, 1, 2, 3, 4, 5].forEach((i) => later(() => { op.dataset.c = i + 1; sfx(i % 2 ? sound.stamp : sound.shutter); }, 6000 + i * 1000));
      later(() => { scene(4); sfx(() => sound.tone(73, 3, "sine", 0.3)); type($(".op-final", op), FINAL, 2200); }, 12000);
      later(() => dossier(true), 15400);
    };

    /* ---------- The dossier ---------- */
    const dossier = (fresh) => {
      clear();
      body.innerHTML = `
        <div class="cl dz${fresh ? " fresh" : ""}">
          <article class="dz-doc">
            <header><span>Operation Thomas</span><span>File T-0001 · Eyes only</span></header>
            <span class="op-stamp dz-stamp">Declassified</span>
            <h2>Subject: Thomas</h2>
            <p class="dz-lede">Compiled from field reports, intercepted playlists and one very long food ranking. ${R(6)} ${R(3)} ${R(8)}.</p>
            <div class="dz-grid">
              <figure class="dz-photo"><i class="dz-clip"></i><img src="${esc(PHOTO)}" alt="Thomas"><figcaption>Subject, photographed without his knowledge. Probably.</figcaption></figure>
              <dl>${FINDINGS.map(([k, v], i) => `<div style="--i:${i}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
            </div>
            <p class="dz-end"><b>Conclusion.</b> ${esc(FINAL)}</p>
            <section class="dz-exhibit"><small>Exhibit V</small>${VIDEO ? `<video src="${esc(VIDEO)}" controls playsinline preload="metadata"></video>` : `<div class="dz-tape"><span>Tape not yet recovered.</span></div>`}</section>
            <footer><button class="dz-replay">Replay briefing</button><button class="dz-lock">Close file</button><span>This document will not self-destruct. It is a website.</span></footer>
          </article>
        </div>`;
      $(".dz-replay", body).onclick = film;
      $(".dz-lock", body).onclick = () => { store.del("cl.open"); sound.close(); denied(false); };
      if (fresh) { sfx(sound.stamp); unlock("classified"); }
    };

    store.get("cl.open", false) ? dossier(false) : denied(true);
  },
});
