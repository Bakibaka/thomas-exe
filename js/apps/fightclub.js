/* 1. FIGHT CLUB — MMA & UFC. Premium broadcast meets underground fight mag. */
OS.register({
  id: "fightclub", title: "Fight Club", sub: "MMA & UFC", w: 920, h: 640,
  render(body, win) {
    const { D, h, t, esc, store, settings, sound, unlock, $, $$ } = OS;
    const F = D.fightClub || {};
    const P = F.profile || {};

    /* ---------- local fight-night audio (respects the OS sound setting) ---------- */
    let ac = null, out = null;
    const audio = () => {
      if (!settings.sound) return null;
      try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.connect(ac.destination); } } catch { return null; }
      if (ac.state === "suspended") ac.resume();
      out.gain.value = settings.volume * 0.6;
      return ac;
    };
    const burst = (d, g, type, f, q = 0.7, when = 0) => {
      const c = audio(); if (!c) return;
      const b = c.createBuffer(1, Math.max(1, c.sampleRate * d), c.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 3;
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), a = c.createGain(), t0 = c.currentTime + when;
      fl.type = type; fl.frequency.value = f; fl.Q.value = q; a.gain.value = g;
      s.buffer = b; s.connect(fl); fl.connect(a); a.connect(out); s.start(t0);
    };
    const thump = (f0, f1, d, g, when = 0) => {
      const c = audio(); if (!c) return;
      const o = c.createOscillator(), a = c.createGain(), t0 = c.currentTime + when;
      o.type = "sine"; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + d);
      a.gain.setValueAtTime(g, t0); a.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(a); a.connect(out); o.start(t0); o.stop(t0 + d + 0.02);
    };
    const sfx = {
      jab: () => { burst(0.12, 1.1, "lowpass", 900); thump(140, 55, 0.16, 0.9); burst(0.05, 0.25, "bandpass", 4200, 3, 0.07); },
      power: () => { burst(0.22, 1.4, "lowpass", 600); thump(95, 32, 0.32, 1.2); burst(0.09, 0.35, "bandpass", 3600, 4, 0.1); burst(0.07, 0.2, "bandpass", 4600, 4, 0.19); },
      whoosh: () => burst(0.18, 0.35, "bandpass", 1400, 0.6),
      crowd: () => { burst(1.1, 0.22, "bandpass", 700, 0.4); burst(0.9, 0.12, "bandpass", 1300, 0.5, 0.15); },
      slam: () => { thump(70, 28, 0.5, 1.2); burst(0.35, 0.9, "lowpass", 400); },
      bell: () => sound.bell(),
    };

    /* ---------- helpers ---------- */
    const initials = (n) => t(n).split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    // Stylised fighter silhouette in an octagon frame, or a real photo if one is set in content.js
    const portrait = (f, cls = "", flip = false) => {
      const name = t(f.name || "");
      const src = f.photo || (F.photos || {})[name];
      const inner = src
        ? `<img src="${esc(src)}" alt="${esc(name)}" loading="lazy">`
        : `<svg viewBox="0 0 200 240" aria-hidden="true" ${flip ? 'style="transform:scaleX(-1)"' : ""}>
            <text x="100" y="150" text-anchor="middle" class="pt-ini">${esc(initials(name))}</text>
            <g class="pt-sil">
              <ellipse cx="100" cy="80" rx="29" ry="35"/>
              <path d="M74 110 Q100 126 126 110 L136 126 Q176 138 190 170 L200 240 L0 240 L10 170 Q24 138 64 126 Z"/>
              <ellipse cx="62" cy="134" rx="21" ry="25"/><ellipse cx="140" cy="124" rx="21" ry="25"/>
            </g>
            <path class="pt-rim" d="M129 80 Q131 108 126 110 L136 126 Q176 138 190 170"/>
          </svg>`;
      return `<div class="fc-pt ${cls}" role="img" aria-label="${esc(name)}">${inner}</div>`;
    };
    const record = (r) => {
      const parts = t(r).split("-");
      if (parts.length !== 3) return `<div class="fc-rec"><b>${h(r)}</b></div>`;
      return `<div class="fc-rec">${["W", "L", "D"].map((k, i) => `<span><b>${esc(parts[i])}</b><i>${k}</i></span>`).join("")}</div>`;
    };
    const vsSplit = (title) => {
      const parts = t(title).split(/\s+vs\.?\s+/i);
      return parts.length === 2 ? parts : null;
    };

    /* ---------- shell ---------- */
    body.innerHTML = `
      <div class="fc-intro"></div>
      <div class="fc">
        <header class="fc-hero">
          <div class="fc-ph" aria-hidden="true"><img data-par=".1" src="${esc(F.hero || window.TX_IMG?.fight || "")}" alt=""></div>
          <div class="fc-band" aria-hidden="true"><span>MAIN EVENT</span><small>${h(P.gym || "")}${P.years ? ` · ${P.years} yrs` : ""}</small></div>
          <div class="fc-bug"><i></i>LIVE <span>Main event · tonight · no rules except these</span></div>
          <div class="fc-title">
            <h1 class="split">FIGHT<br><em>CLUB</em></h1>
            <p class="fc-rule rv">Rule one: you <b>always</b> talk about Fight Club. <span>${(P.disciplines || []).map(h).join(" · ")}</span></p>
          </div>
          <div class="fc-bagwrap">
            <div class="fc-chain"></div>
            <button class="fc-bag" aria-label="Heavy bag. Hit it."><span class="fc-bagtxt">HIT</span><span class="fc-bagband"></span></button>
            <div class="fc-hud">
              <div class="fc-count"><b>0</b><i>hits</i></div>
              <div class="fc-meter" aria-hidden="true"><i></i></div>
              <div class="fc-combo"></div>
            </div>
          </div>
        </header>
        <nav class="fc-tabs" role="tablist"></nav>
        <div class="fc-panel"></div>
      </div>`;
    // Opening: Thomas's own animated cage fight ("Octagon Ink"), ending in a punch that cracks the lens. Click to skip.
    const intro = $(".fc-intro", body);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) intro.remove();
    else {
      intro.classList.add("fc-film");
      // Opening films, one picked at random each time. Each has its own soundtrack.
      // Moonfall Rush is the intro; the older films stay listed for rotation later.
      const FILMS = [
        { src: "assets/fight/moonfall-rush.mp4", poster: "assets/fight/moonfall-rush.jpg" },
        { src: "assets/fight/octagon-ink.mp4", poster: "assets/fight/octagon-ink.jpg" },
        { src: "assets/fight/cage-storm.mp4", poster: "assets/fight/cage-storm.jpg" },
        { src: "assets/fight/iron-hook.mp4", poster: "assets/fight/iron-hook.jpg" },
      ];
      const clip = FILMS[0];
      intro.innerHTML = `<video src="${clip.src}" poster="${clip.poster}" playsinline preload="auto"></video><button class="fc-unmute" type="button" hidden>🔊 Sound on</button><button class="fc-skip" type="button">Skip intro</button>`;
      const v = intro.querySelector("video");
      let done = false;
      const end = () => { if (done) return; done = true; intro.classList.add("out"); setTimeout(() => intro.remove(), 700); };
      v.addEventListener("ended", end); v.addEventListener("error", end);
      const um = intro.querySelector(".fc-unmute");
      um.addEventListener("click", (e) => { e.stopPropagation(); v.muted = false; um.hidden = true; });
      intro.addEventListener("click", end);
      // Play with sound (the window was opened by a click, so browsers allow it). If a browser refuses, play muted with a "Sound on" button.
      v.muted = !settings.sound; v.volume = Math.min(1, settings.volume * 1.6 || 0.8);
      v.play()?.catch(() => { v.muted = true; if (settings.sound) um.hidden = false; v.play()?.catch(end); });
    }

    /* ---------- heavy bag ---------- */
    const bag = $(".fc-bag", body), bagwrap = $(".fc-bagwrap", body);
    const countEl = $(".fc-count b", body), meter = $(".fc-meter i", body), comboEl = $(".fc-combo", body);
    let hits = 0, combo = 0, last = 0, total = store.get("fc.hits", 0);
    const hit = (e) => {
      const now = performance.now();
      combo = now - last < 650 ? combo + 1 : 1; last = now;
      hits++; total++; store.set("fc.hits", total);
      const r = bag.getBoundingClientRect();
      const px = e && e.clientX ? (e.clientX - r.left) / r.width : 0.3 + Math.random() * 0.4;
      const py = e && e.clientY ? (e.clientY - r.top) / r.height : 0.4 + Math.random() * 0.3;
      const power = combo >= 3;
      bag.style.setProperty("--dir", px < 0.5 ? 1 : -1);
      bag.style.setProperty("--pow", power ? 1.7 : 1);
      bag.classList.remove("swing"); void bag.offsetWidth; bag.classList.add("swing");
      const ring = document.createElement("i"); ring.className = "fc-impact" + (power ? " big" : "");
      ring.style.left = px * 100 + "%"; ring.style.top = py * 100 + "%";
      bag.append(ring); setTimeout(() => ring.remove(), 500);
      const pop = document.createElement("span"); pop.className = "fc-pop";
      pop.textContent = power ? ["BOOM", "CRACK", "WHAM", "POW"][combo % 4] : "+1";
      pop.style.left = px * 100 + "%"; bagwrap.append(pop); setTimeout(() => pop.remove(), 800);
      (power ? sfx.power : sfx.jab)();
      countEl.textContent = hits; countEl.parentElement.classList.remove("tick"); void countEl.offsetWidth; countEl.parentElement.classList.add("tick");
      meter.style.width = (hits % 10 || 10) * 10 + "%";
      comboEl.textContent = combo > 1 ? `${combo}-hit combo` : `Career: ${total}`;
      comboEl.classList.toggle("hot", combo > 1);
      if (combo === 5) sfx.crowd();
      if (hits % 10 === 0) { unlock("ko"); ko(); }
    };
    bag.addEventListener("pointerdown", (e) => { e.preventDefault(); hit(e); });
    bag.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(); } });
    bag.addEventListener("click", (e) => e.preventDefault());
    comboEl.textContent = total ? `Career: ${total}` : "Tap the bag";
    const ko = () => {
      const k = document.createElement("div"); k.className = "fc-ko"; k.innerHTML = "<span>K.O.</span><small>10 hits · the bag is down</small>";
      body.append(k); sfx.slam(); setTimeout(sfx.bell, 150); setTimeout(sfx.crowd, 250);
      win.el.classList.remove("shake"); void win.el.offsetWidth; win.el.classList.add("shake");
      setTimeout(() => k.remove(), 2100);
    };

    /* ---------- tabs ---------- */
    const TABS = {
      "GOAT list": () => {
        const [one, ...rest] = F.goat || [];
        if (!one) return "";
        return `
        <section class="fc-spot">
          <div class="fc-spot-light"></div>
          ${portrait(one, "xl")}
          <div class="fc-spot-txt">
            <div class="fc-stamp">My #1 · GOAT</div>
            <div class="fc-nick">“${h(one.nickname)}”</div>
            <h2>${h(one.name)}</h2>
            <div class="fc-spot-meta">${record(one.record)}<div class="fc-div"><i>Division</i><b>${h(one.division)}</b></div></div>
            <blockquote>${h(one.note)}</blockquote>
          </div>
          <div class="fc-spot-num">01</div>
        </section>
        <ol class="fc-goat" start="2">${rest.map((f, i) => `
          <li style="--i:${i}">
            <div class="fc-rank">${i + 2}</div>
            ${portrait(f, "sm")}
            <div class="fc-f">
              <em>“${h(f.nickname)}”</em><b>${h(f.name)}</b>
              <div class="fc-meta"><span>${h(f.record)}</span><span>${h(f.division)}</span></div>
              <p>${h(f.note)}</p>
            </div>
          </li>`).join("")}</ol>`;
      },
      "My profile": () => {
        const disc = P.disciplines || [];
        return `
        <section class="fc-me">
          <div class="fc-me-card">
            <div class="fc-me-top"><span>Fighter profile</span><span>Red corner</span></div>
            ${portrait({ name: P.name || D.name, photo: P.photo }, "me")}
            <div class="fc-me-name">${h(P.name || D.name)}</div>
            <div class="fc-me-gym">${h(P.gym)}</div>
          </div>
          <div class="fc-me-stats">
            <div class="fc-tape">Tale of the tape</div>
            <div class="fc-big"><b data-count="${Number(P.years) || 0}">0</b><span>years<br>on the mats</span></div>
            <dl class="fc-dl">
              <div><dt>Gym</dt><dd>${h(P.gym)}</dd></div>
              <div><dt>Experience</dt><dd>${h(P.years)} years</dd></div>
              <div><dt>Sport</dt><dd>MMA</dd></div>
            </dl>
            <div class="fc-disc">${disc.map((d, i) => `<div class="fc-dtile" style="--i:${i}"><span>0${i + 1}</span><b>${h(d)}</b></div>`).join("")}</div>
            ${F.training ? `<blockquote>${h(F.training)}</blockquote>` : ""}
          </div>
        </section>
        ${F.gym ? `<section class="fc-gym">
          <div class="fc-tape">In the gym</div>
          <div class="fc-gym-vids">${(F.gym.videos || []).map((v) => `<figure><video src="${esc(v.src)}" poster="${esc(v.poster)}" controls playsinline preload="none"></video><figcaption>${h(v.label)}</figcaption></figure>`).join("")}</div>
          <div class="fc-gym-grid">${(F.gym.photos || []).map((src) => `<img src="${esc(src)}" alt="Thomas training" loading="lazy">`).join("")}</div>
        </section>` : ""}`;
      },
      "Tier list": () => {
        const saved = store.get("fc.tiers", null);
        const tiers = saved || JSON.parse(JSON.stringify(F.tiers || { S: [], A: [], B: [], C: [], D: [] }));
        const placed = new Set(Object.values(tiers).flat());
        const pool = (F.tierPool || []).map((p) => t(p)).filter((p) => !placed.has(p));
        const chip = (n) => `<button class="fc-chip" data-n="${esc(n)}"><span class="ini">${(F.photos || {})[n] ? `<img src="${esc(F.photos[n])}" alt="">` : esc(initials(n))}</span>${esc(n)}</button>`;
        return `<p class="fc-help">Drag fighters between tiers, or tap a fighter and then tap a tier. Your list is saved in this browser.</p>
          <div class="fc-tiers">${Object.keys(tiers).map((k) => `<div class="fc-row" data-t="${k}"><div class="fc-tl t-${k}"><span>${k}</span></div><div class="fc-drop" data-t="${k}">${tiers[k].map(chip).join("")}</div></div>`).join("")}</div>
          <div class="fc-poolhead">Unranked</div>
          <div class="fc-pool fc-drop" data-t="pool">${pool.map(chip).join("")}</div>
          <button class="fc-btn fc-reset">Reset to Thomas's list</button>`;
      },
      "Fights & KOs": () => `
        <h3 class="fc-h3"><span>Fights I'll never forget</span></h3>
        <div class="fc-cards">${(F.fights || []).map((f, i) => {
          const vs = vsSplit(f.title);
          return `<article class="fc-card" style="--i:${i}">
            <div class="fc-card-ev">${h(f.event)}</div>
            ${vs ? `<div class="fc-vs"><b>${esc(vs[0])}</b><span>VS</span><b>${esc(vs[1])}</b></div>` : `<div class="fc-vs"><b>${h(f.title)}</b></div>`}
            <div class="fc-res">${h(f.result)}</div>
            <p>${h(f.why)}</p>
          </article>`;
        }).join("")}</div>
        <h3 class="fc-h3"><span>Knockout reel</span></h3>
        <div class="fc-kos">${(F.knockouts || []).map((k, i) => `<button class="fc-koc" style="--i:${i}"><span class="n">0${i + 1}</span><b>${h(k.title)}</b><span class="d">${h(k.detail)}</span><i>▶ ${k.video ? "watch the KO" : "replay"}</i></button>`).join("")}</div>`,
      Predictions: () => {
        const picks = store.get("fc.picks", {});
        return `<p class="fc-help">Pick a winner. Then see who Thomas picked.</p><div class="fc-preds">${(F.predictions || []).map((p, i) => {
          const mine = picks[i];
          const verdict = mine && p.myPick ? (p.myPick === mine ? "Great minds." : "Bold of you.") : "";
          return `<div class="fc-pred ${mine ? "done" : ""}" data-i="${i}">
            <div class="fc-ev">${h(p.event)}</div>
            <div class="fc-faceoff">
              <button class="fc-side fc-red ${mine === "red" ? "on" : ""} ${mine && p.myPick === "red" ? "tp" : ""}" data-c="red">
                ${portrait({ name: p.red }, "fo")}<span class="fc-corner">Red corner</span><b>${h(p.red)}</b><i>Pick</i>
              </button>
              <div class="fc-vsoct"><span>VS</span></div>
              <button class="fc-side fc-blue ${mine === "blue" ? "on" : ""} ${mine && p.myPick === "blue" ? "tp" : ""}" data-c="blue">
                ${portrait({ name: p.blue }, "fo", true)}<span class="fc-corner">Blue corner</span><b>${h(p.blue)}</b><i>Pick</i>
              </button>
            </div>
            <div class="fc-reveal">${mine ? `<span>Thomas picks</span><b>${p.myPick ? h(p[p.myPick]) : h(null, "no pick yet")}</b>${p.method ? `<em>by ${h(p.method)}</em>` : ""}${verdict ? `<small>${verdict}</small>` : ""}` : ""}</div>
          </div>`;
        }).join("")}</div>`;
      },
    };

    const tabs = $(".fc-tabs", body), panel = $(".fc-panel", body);
    const show = (name) => {
      $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === name));
      panel.innerHTML = TABS[name]();
      panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in");
      bind(name);
    };
    if (!(F.predictions || []).length) delete TABS["Predictions"];
    if (!F.profile) delete TABS["My profile"];
    tabs.innerHTML = Object.keys(TABS).map((k) => `<button role="tab" data-t="${k}">${k}</button>`).join("");
    $$("button", tabs).forEach((b) => (b.onclick = () => { sfx.whoosh(); show(b.dataset.t); }));

    const bind = (name) => {
      if (name === "My profile") {
        const n = $(".fc-big b", panel), target = Number(n.dataset.count) || 0;
        let v = 0; const step = () => { v++; n.textContent = v; if (v < target) setTimeout(step, 60); else sfx.jab(); };
        if (target) setTimeout(step, 300);
      }
      if (name === "Tier list") bindTiers();
      if (name === "Fights & KOs") {
        $$(".fc-koc", panel).forEach((b) => (b.onclick = () => {
          b.classList.remove("boom"); void b.offsetWidth; b.classList.add("boom");
          const k = (F.knockouts || [])[+b.style.getPropertyValue("--i")];
          if (k && k.video) setTimeout(() => reel(k), 450);
          sfx.power(); setTimeout(sfx.crowd, 120); unlock("ko");
          win.el.classList.remove("shake"); void win.el.offsetWidth; win.el.classList.add("shake");
        }));
      }
      if (name === "Predictions") {
        $$(".fc-pred", panel).forEach((p) => $$(".fc-side", p).forEach((b) => (b.onclick = () => {
          const picks = store.get("fc.picks", {}); picks[p.dataset.i] = b.dataset.c; store.set("fc.picks", picks);
          sfx.slam(); setTimeout(sfx.bell, 120); show("Predictions");
        })));
      }
    };

    /* ---------- knockout reel: plays the real KO in a broadcast-style player ---------- */
    const reel = (k) => {
      const m = document.createElement("div"); m.className = "fc-reel"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", t(k.title));
      m.innerHTML = `<div class="fc-reel-box"><div class="fc-reel-top"><span><i></i>Replay</span><b>${h(k.title)}</b><button type="button" aria-label="Close">✕</button></div>
        <div class="fc-reel-vid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(k.video)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(t(k.title))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
        <div class="fc-reel-foot">${h(k.detail)} <a href="https://www.youtube.com/watch?v=${encodeURIComponent(k.video)}" target="_blank" rel="noopener">Open on YouTube ↗</a></div></div>`;
      const close = () => { m.remove(); removeEventListener("keydown", esc_); };
      const esc_ = (e) => { if (e.key === "Escape") close(); };
      m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".fc-reel-top button")) close(); });
      addEventListener("keydown", esc_);
      win.el.append(m);
    };

    /* ---------- tier list: pointer drag (mouse + touch) and tap-to-place ---------- */
    const bindTiers = () => {
      let picked = null;
      const save = () => {
        const o = {};
        $$(".fc-row", panel).forEach((r) => (o[r.dataset.t] = $$(".fc-chip", r).map((c) => c.dataset.n)));
        store.set("fc.tiers", o);
        if (Object.values(o).flat().length >= 3) unlock("tier");
      };
      const land = (zone, chip, before) => {
        if (before && before !== chip) zone.insertBefore(chip, before); else zone.append(chip);
        chip.classList.remove("picked", "land"); void chip.offsetWidth; chip.classList.add("land");
        const row = zone.closest(".fc-row"); if (row) { row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash"); }
        sfx.jab(); save();
      };
      const at = (x, y, ghost) => { if (ghost) ghost.style.display = "none"; const el = document.elementFromPoint(x, y); if (ghost) ghost.style.display = ""; return el; };
      $$(".fc-chip", panel).forEach((c) => {
        c.addEventListener("pointerdown", (e) => {
          if (e.button) return;
          const sx = e.clientX, sy = e.clientY, r = c.getBoundingClientRect();
          let ghost = null, over = null;
          const move = (ev) => {
            if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
            ev.preventDefault();
            if (!ghost) {
              ghost = c.cloneNode(true); ghost.classList.add("fc-ghost"); ghost.style.width = r.width + "px";
              document.body.append(ghost); c.classList.add("dragging"); sfx.whoosh();
            }
            ghost.style.transform = `translate(${ev.clientX - (sx - r.left)}px,${ev.clientY - (sy - r.top)}px) rotate(-4deg) scale(1.08)`;
            const z = at(ev.clientX, ev.clientY, ghost)?.closest(".fc-drop");
            if (z !== over) { over?.classList.remove("over"); over = z; over?.classList.add("over"); }
          };
          const up = (ev) => {
            removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
            if (!ghost) return;
            const el = at(ev.clientX, ev.clientY, ghost);
            ghost.remove(); c.classList.remove("dragging"); over?.classList.remove("over");
            const z = el?.closest(".fc-drop");
            if (z && ev.type === "pointerup") {
              const before = el.closest(".fc-chip");
              land(z, c, before && z.contains(before) ? before : null);
            }
            c.dataset.dragged = "1"; setTimeout(() => delete c.dataset.dragged, 0);
          };
          addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
        });
        c.addEventListener("click", (e) => {
          e.stopPropagation();
          if (c.dataset.dragged) return;
          $$(".fc-chip", panel).forEach((x) => x !== c && x.classList.remove("picked"));
          picked = picked === c ? null : c; c.classList.toggle("picked", !!picked); sound.click();
        });
      });
      $$(".fc-drop", panel).forEach((z) => (z.onclick = () => { if (picked) { land(z, picked); picked = null; } }));
      $(".fc-reset", panel).onclick = () => { store.del("fc.tiers"); show("Tier list"); };
    };

    show("GOAT list");
  },
});
