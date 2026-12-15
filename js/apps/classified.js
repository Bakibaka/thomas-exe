/* 9. CLASSIFIED — locked folder. Public build only contains teasers.
   Real content lives in data/classified.local.js (git-ignored, never published).
   Note: this lock is a game, not security. Anything published to the web can be read. */
OS.register({
  id: "classified", title: "Classified", sub: "Clearance level: you", w: 760, h: 560,
  render(body, win) {
    const { esc, store, sound, unlock, toast, $, $$ } = OS;
    const PUB = window.THOMAS_CLASSIFIED_PUBLIC || { files: [] };
    const PRIV = window.THOMAS_CLASSIFIED || null; // only exists locally
    const hash = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.charCodeAt(0)) >>> 0; return x.toString(36); };
    const KEY = PRIV?.passwordHash || "lx5psp"; // THO + MAS + 404, found around the OS
    let tries = 0;

    const lockScreen = () => {
      body.innerHTML = `
        <div class="cl cl-lock">
          <div class="cl-tape">Top secret · Top secret · Top secret · Top secret · Top secret · Top secret</div>
          <div class="cl-file">
            <div class="cl-stampbig">Classified</div>
            <p class="cl-type">FILE: T-0001<br>SUBJECT: ${esc(OS.D.name || "Thomas").toUpperCase()}<br>STATUS: <span class="red">RESTRICTED</span></p>
            <button class="cl-finger" aria-label="Fingerprint scanner"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 44c-3-5-4-10-4-14a16 16 0 0 1 32 0c0 6-1 10-3 14"/><path d="M26 48c-2-5-4-10-4-18a10 10 0 0 1 20 0c0 7-1 12-3 17"/><path d="M32 30c0 8-1 14-4 20"/><path d="M38 34c0 6-1 11-3 15"/><path d="M14 22a20 20 0 0 1 36 0"/></g></svg><span>Hold to scan</span></button>
            <form class="cl-form" autocomplete="off"><label for="clpw">Access code</label><div><input id="clpw" type="password" spellcheck="false" placeholder="••••••••"><button>Enter</button></div><p class="cl-msg" aria-live="polite">${esc(PUB.hint || "")}</p></form>
          </div>
        </div>`;
      const f = $(".cl-finger", body); let hold;
      f.onpointerdown = () => { f.classList.add("scan"); sound.tone(200, 1.2, "sawtooth", 0.05, 0, 800); hold = setTimeout(() => { f.classList.remove("scan"); f.classList.add("deny"); sound.error(); $(".cl-msg", body).textContent = "Fingerprint not recognised. Nice try, though."; setTimeout(() => f.classList.remove("deny"), 800); }, 1200); };
      ["pointerup", "pointerleave"].forEach((e) => f.addEventListener(e, () => { clearTimeout(hold); f.classList.remove("scan"); }));
      $(".cl-form", body).onsubmit = (e) => {
        e.preventDefault();
        const v = $("#clpw", body).value.trim().toUpperCase().replace(/\s|-/g, "");
        if (hash(v) === KEY) { store.set("cl.open", true); sound.coin(); unlock("classified"); opened(); return; }
        tries++; sound.error();
        const msgs = ["Access denied.", "Still no.", "Hint: three fragments. One per app. Poke around.", "Try the About Me character. And the back of a polaroid. And the terminal.", "Are you even trying?"];
        $(".cl-msg", body).textContent = msgs[Math.min(tries - 1, msgs.length - 1)];
        win.el.classList.remove("shake"); void win.el.offsetWidth; win.el.classList.add("shake");
      };
    };

    const opened = () => {
      body.innerHTML = `
        <div class="cl cl-open">
          <header class="cl-head"><span class="cl-ok">Clearance granted</span><button class="cl-relock">Lock again</button></header>
          ${PRIV ? "" : `<p class="cl-pub">You are looking at the public build. The real files only exist on Thomas's own computer.</p>`}
          <div class="cl-grid">${PUB.files.map((f, i) => `<button class="cl-f ${f.kind}" data-id="${esc(f.id)}" style="--i:${i}"><span class="ic"></span><b>${esc(f.title)}</b><small>${esc(f.teaser)}</small></button>`).join("")}</div>
          <div class="cl-view" hidden></div>
        </div>`;
      $(".cl-relock", body).onclick = () => { store.del("cl.open"); sound.close(); lockScreen(); };
      $$(".cl-f", body).forEach((b) => (b.onclick = () => {
        sound.whoosh();
        const meta = PUB.files.find((f) => f.id === b.dataset.id), real = PRIV?.files?.[b.dataset.id];
        const v = $(".cl-view", body); v.hidden = false;
        v.innerHTML = `<div class="cl-doc"><button class="cl-x" aria-label="Close file">×</button><h3>${esc(meta.title)}</h3>
          ${real ? `${real.photo ? `<img src="${esc(real.photo)}" alt="">` : ""}<p>${esc(real.text || "")}</p>`
          : `<p class="cl-red">${"<span>████████</span> ".repeat(18)}</p><p class="ph">Add the real content for “${esc(meta.title)}” in data/classified.local.js</p>`}</div>`;
        $(".cl-x", v).onclick = () => { v.hidden = true; sound.close(); };
      }));
    };
    store.get("cl.open", false) ? opened() : lockScreen();
  },
});
