/* 7. ABOUT ME — video-game character select + profile */
OS.register({
  id: "about", title: "About Me", sub: "Player 1", w: 900, h: 640,
  render(body, win) {
    const { D, h, t, esc, sound, unlock, $, $$ } = OS;
    const A = D.about || {};
    // 16×20 pixel sprite. Letters map to palette keys.
    const MAP = [
      ".....hhhhhh.....", "....hhhhhhhh....", "...hhhhhhhhhh...", "...hssssssssh...", "...sssssssssss..", "...ssessssesss..",
      "...ssessssesss..", "...sssssssssss..", "....sssmmmsss...", ".....sssssss....", "...ttttttttttt..", "..tttttttttttttt",
      "..sttttttttttts.", "..sttttttttttts.", "..sttttttttttts.", "....ppppppppp...", "....ppppppppp...", "....ppp...ppp...", "....ppp...ppp...", "...bbbb...bbbb..",
    ];
    const PAL = [
      { h: "#3b2414", s: "#ffcf9e", e: "#151515", m: "#c2410c", t: "#ff4f81", p: "#24224a", b: "#111" },
      { h: "#3b2414", s: "#ffcf9e", e: "#151515", m: "#c2410c", t: "#00c2a8", p: "#3a3a3a", b: "#111" },
      { h: "#3b2414", s: "#ffcf9e", e: "#151515", m: "#c2410c", t: "#ffd23f", p: "#1d4ed8", b: "#111" },
    ];
    const sprite = (pal, locked) => `<svg viewBox="0 0 16 20" shape-rendering="crispEdges" class="ab-spr">${MAP.map((row, y) => [...row].map((c, x) => c === "." ? "" : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${locked ? "#000" : pal[c]}"/>`).join("")).join("")}</svg>`;
    const chars = [
      { name: D.name || "Thomas", blurb: A.bio, cls: A.class, pal: PAL[0] },
      ...(A.alts || []).map((a, i) => ({ name: a.name, blurb: a.blurb, cls: null, pal: PAL[(i + 1) % PAL.length] })),
      { locked: true }, { locked: true },
    ];
    let sel = 0, pokes = 0;
    const N1 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
    const N10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    const words = (n) => (n = +n, !(n >= 0 && n < 100) ? "" : n < 20 ? N1[n] : N10[Math.floor(n / 10)] + (n % 10 ? "-" + N1[n % 10] : ""));
    const age = words(A.level);
    const name = esc(t(D.name, "Thomas"));
    const photo = A.photo ? esc(A.photo) : "assets/photos/about.jpg";
    const list = (arr, cls = "") => `<ul class="ab-list ${cls}">${(arr || []).map((x) => `<li>${h(x)}</li>`).join("")}</ul>`;
    const fact = (s) => h(s).replace(/(?:&quot;|")([^"&]+?)(?:&quot;|")/g, "<mark>“$1”</mark>");
    const cap = (a) => (a || []).map((x) => t(x)).join(", ");
    body.innerHTML = `
      <div class="ab">
        <section class="ab-hero">
          <div class="ab-l">
            <b class="ab-big" aria-hidden="true">About</b>
            <small class="ab-k">Profile — Nº 07 — Fashion issue</small>
            <div class="ab-intro">
              <h1 class="split">${name}${age ? `,<br>${age}.` : "."}</h1>
              <p>${h(A.bio)}</p>
            </div>
          </div>
          <figure class="ab-ph"><img src="${photo}" alt="${name}" data-par=".12"><figcaption>${h(A.origin)}</figcaption>
            <button class="ab-fig" aria-label="Say hello"><svg viewBox="0 0 100 100"><defs><path id="abC" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0"/></defs><text><textPath href="#abC">SAY HELLO · SAY HELLO · SAY HELLO ·</textPath></text></svg><span>→</span></button>
            <div class="ab-bubble" hidden></div>
          </figure>
        </section>
        <dl class="ab-facts">
          <div class="rv"><dt>Role</dt><dd>${h(A.class)}</dd></div>
          <div class="rv"><dt>Origin</dt><dd>${h(A.origin)}</dd></div>
          <div class="rv"><dt>Interests</dt><dd>${esc(cap(A.interests))}</dd></div>
          <div class="rv"><dt>Traits</dt><dd>${esc(cap(A.traits))}</dd></div>
        </dl>
        <section class="ab-num"><h2 class="split">In<br>num<br>bers</h2><div class="ab-stats"></div></section>
        <section class="ab-edit"><h2 class="split">The<br>edit.</h2>
          <div class="rv"><h4>Strengths</h4>${list(A.strengths, "buff")}</div>
          <div class="rv"><h4>Weaknesses</h4>${list(A.weaknesses, "debuff")}</div>
          <div class="rv"><h4>Habits</h4>${list(A.habits, "hab")}</div>
        </section>
        <section class="ab-fun"><div><small class="ab-k">Funny fact${(A.funnyFacts || []).length > 1 ? "s" : ""}</small>${(A.funnyFacts || []).map((f) => `<blockquote class="rv">${fact(t(f))}</blockquote>`).join("")}<small class="ab-k">— Thomas.exe, profile</small></div>
          <figure><img src="${photo}" alt="" data-par=".1"></figure></section>
        <section class="ab-alt"><div class="ab-altl"><small class="ab-k">Alter egos</small><div class="ab-name"></div><div class="ab-cls"></div><button class="ab-start">Press start</button></div>
          <div class="ab-roster" role="listbox" aria-label="Characters"></div></section>
      </div>`;

    $(".ab-stats", body).innerHTML = (A.stats || []).map((s) => `<div class="ab-st"><span>${esc(s.label)}</span><div class="bar"><i style="--v:${s.value ?? 0}%"></i></div><b>${s.value ?? "??"}</b></div>`).join("");
    const bars = $(".ab-stats", body);
    new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { $$(".ab-st i", body).forEach((x) => x.classList.add("go")); o.disconnect(); } }), { threshold: 0.2 }).observe(bars);

    const roster = $(".ab-roster", body);
    roster.innerHTML = chars.map((c, i) => `<button class="ab-slot ${c.locked ? "lk" : ""}" data-i="${i}" role="option">${sprite(c.pal || PAL[0], c.locked)}<span>${c.locked ? "???" : esc(t(c.name, "Alt"))}</span></button>`).join("");
    const pick = (i) => {
      const c = chars[i];
      if (c.locked) { sound.error(); const s = $$(".ab-slot", roster)[i]; s.classList.remove("no"); void s.offsetWidth; s.classList.add("no"); return; }
      sel = i; sound.coin();
      $$(".ab-slot", roster).forEach((s, j) => s.setAttribute("aria-selected", j === i));
      $(".ab-name", body).innerHTML = h(c.name);
      $(".ab-cls", body).innerHTML = i === 0 ? h(A.class) : h(c.blurb);
    };
    $$(".ab-slot", roster).forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    const say = (txt) => { const b = $(".ab-bubble", body); b.hidden = false; b.textContent = txt; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); };
    $(".ab-fig", body).onclick = () => {
      pokes++; sound.tone(300 + pokes * 80, 0.08, "sine", 0.15);
      const f = $(".ab-fig", body); f.classList.remove("poke"); void f.offsetWidth; f.classList.add("poke");
      const lines = ["Hey!", "Stop that.", "I'm serious.", "OK, last warning…", "Fine. Here: fragment 1/3 is THO"];
      say(lines[Math.min(pokes - 1, lines.length - 1)]);
      if (pokes === 5) unlock("poke");
    };
    // Press start: a retro "player select, stats, main quest, GO" sequence for the selected character.
    $(".ab-start", body).onclick = () => {
      const c = chars[sel];
      const stats = A.stats || [];
      const main = (D.quests || []).find((q) => q.type === "main" && q.status === "active");
      const g = document.createElement("div"); g.className = "ab-game"; g.setAttribute("role", "dialog"); g.setAttribute("aria-label", "Player 1");
      g.innerHTML = `<div class="ab-g-scan"></div>
        <div class="ab-g-stage s1"><small>Player 1</small><div class="ab-g-spr">${sprite(c.pal || PAL[0])}</div>
          <h3>${h(c.name)}</h3><p>${sel === 0 ? h(A.class) : h(c.blurb)}</p>${sel === 0 && A.level ? `<b class="ab-g-lv">LV ${esc(String(A.level))}</b>` : ""}</div>
        <div class="ab-g-stage s2"><small>Stats</small>${stats.map((s) => `<div class="ab-g-st"><span>${esc(s.label)}</span><div><i style="--v:${s.value ?? 0}%"></i></div><b>${s.value ?? "??"}</b></div>`).join("")}</div>
        ${main ? `<div class="ab-g-stage s3"><small>Main quest</small><h3>${h(main.title)}</h3><div class="ab-g-q"><i style="--v:${main.progress || 0}%"></i></div><p>${main.progress || 0}% complete${main.reward ? ` · Reward: ${h(main.reward)}` : ""}</p></div>` : ""}
        <div class="ab-g-stage s4"><div class="ab-g-ready">READY?</div><div class="ab-g-go">GO!</div>
          <div class="ab-g-btns">${OS.apps.quests ? `<button class="ab-g-quest">Open quest log ▸</button>` : ""}<button class="ab-g-back">Back</button></div></div>
        <button class="ab-g-skip" aria-label="Skip">Skip ▸▸</button>`;
      (win && win.el ? win.el : body).append(g);
      const stages = $$(".ab-g-stage", g);
      let i = -1, timer = 0;
      const blip = (f, n = 1) => { for (let k = 0; k < n; k++) sound.tone(f + k * 120, 0.09, "square", 0.12, k * 0.07); };
      const next = () => {
        clearTimeout(timer);
        if (i >= 0) stages[i].classList.remove("on");
        i = Math.min(i + 1, stages.length - 1);
        const st = stages[i]; st.classList.add("on");
        if (st.classList.contains("s1")) sound.coin();
        if (st.classList.contains("s2")) $$(".ab-g-st", st).forEach((r, k) => setTimeout(() => { r.classList.add("go"); blip(440 + k * 60); }, 200 + k * 260));
        if (st.classList.contains("s3")) { setTimeout(() => $(".ab-g-q", st).classList.add("go"), 250); blip(660, 3); }
        if (st.classList.contains("s4")) {
          $(".ab-g-skip", g).hidden = true;
          blip(392); setTimeout(() => blip(392), 500);
          setTimeout(() => { st.classList.add("go"); [523, 659, 784, 1047, 1319].forEach((f, k) => sound.tone(f, 0.14, "square", 0.13, k * 0.07)); }, 1000);
          return;
        }
        timer = setTimeout(next, st.classList.contains("s2") ? 600 + stats.length * 260 + 900 : 2200);
      };
      const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i < stages.length - 1) next(); } };
      const close = () => { clearTimeout(timer); removeEventListener("keydown", key); g.classList.add("out"); setTimeout(() => g.parentNode && g.parentNode.removeChild(g), 350); };
      addEventListener("keydown", key);
      $(".ab-g-skip", g).onclick = (e) => { e.stopPropagation(); i = stages.length - 2; next(); };
      g.addEventListener("click", (e) => { if (!e.target.closest("button") && i < stages.length - 1) next(); });
      $(".ab-g-back", g).onclick = close;
      const qb = $(".ab-g-quest", g); if (qb) qb.onclick = () => { close(); OS.open("quests"); };
      next();
    };
    pick(0);
  },
});
