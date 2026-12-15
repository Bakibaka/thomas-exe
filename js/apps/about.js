/* 7. ABOUT ME — video-game character select + profile */
OS.register({
  id: "about", title: "About Me", sub: "Player 1", w: 900, h: 640,
  render(body) {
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
    body.innerHTML = `
      <div class="ab">
        <div class="ab-scan"></div>
        <header class="ab-top"><span class="ab-blink">Select your character</span><span class="ab-cr">Credits 01</span></header>
        <div class="ab-stage">
          <div class="ab-hero">
            <div class="ab-plat"></div>
            <button class="ab-fig" aria-label="Poke the character"></button>
            <div class="ab-bubble" hidden></div>
          </div>
          <div class="ab-card">
            <div class="ab-name"></div>
            <div class="ab-cls"></div>
            <div class="ab-stats"></div>
            <button class="ab-start">Press start</button>
          </div>
        </div>
        <div class="ab-roster" role="listbox" aria-label="Characters"></div>
        <nav class="ab-tabs"></nav>
        <div class="ab-panel"></div>
      </div>`;

    const roster = $(".ab-roster", body);
    roster.innerHTML = chars.map((c, i) => `<button class="ab-slot ${c.locked ? "lk" : ""}" data-i="${i}" role="option">${sprite(c.pal || PAL[0], c.locked)}<span>${c.locked ? "???" : esc(t(c.name, "Alt"))}</span></button>`).join("");
    const pick = (i) => {
      const c = chars[i];
      if (c.locked) { sound.error(); const s = $$(".ab-slot", roster)[i]; s.classList.remove("no"); void s.offsetWidth; s.classList.add("no"); return; }
      sel = i; sound.coin();
      $$(".ab-slot", roster).forEach((s, j) => s.setAttribute("aria-selected", j === i));
      const fig = $(".ab-fig", body); fig.innerHTML = sprite(c.pal); fig.classList.remove("in"); void fig.offsetWidth; fig.classList.add("in");
      $(".ab-name", body).innerHTML = h(c.name);
      $(".ab-cls", body).innerHTML = `${i === 0 ? `Class: ${h(A.class)} · Lv ${A.level ? esc(A.level) : "<span class='ph'>level</span>"} · Origin: ${h(A.origin)}` : h(c.blurb)}`;
      $(".ab-stats", body).innerHTML = (A.stats || []).map((s) => `<div class="ab-st"><span>${esc(s.label)}</span><div class="bar"><i style="--v:${s.value ?? 0}%"></i></div><b>${s.value ?? "??"}</b></div>`).join("");
      requestAnimationFrame(() => $$(".ab-st i", body).forEach((x) => x.classList.add("go")));
    };
    $$(".ab-slot", roster).forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    $(".ab-fig", body).onclick = () => {
      pokes++; sound.tone(300 + pokes * 80, 0.08, "square", 0.15);
      const f = $(".ab-fig", body); f.classList.remove("poke"); void f.offsetWidth; f.classList.add("poke");
      const lines = ["Hey!", "Stop that.", "I'm serious.", "OK, last warning…", "Fine. Here: fragment 1/3 is THO"];
      const b = $(".ab-bubble", body); b.hidden = false; b.textContent = lines[Math.min(pokes - 1, lines.length - 1)];
      if (pokes === 5) unlock("poke");
    };
    $(".ab-start", body).onclick = () => {
      [523, 659, 784, 1047, 1319].forEach((f, i) => sound.tone(f, 0.12, "square", 0.12, i * 0.08));
      const f = $(".ab-fig", body); f.classList.remove("jump"); void f.offsetWidth; f.classList.add("jump");
      const b = $(".ab-bubble", body); b.hidden = false; b.textContent = "Player 1 ready!";
    };

    const list = (arr, cls = "") => `<ul class="ab-list ${cls}">${(arr || []).map((x) => `<li>${h(x)}</li>`).join("")}</ul>`;
    const TABS = {
      Profile: () => `${A.photo ? `<img class="ab-photo" src="${esc(A.photo)}" alt="${esc(D.name || "Thomas")}">` : ""}<p class="ab-bio">${h(A.bio)}</p><div class="ab-cols"><div><h4>Traits</h4>${list(A.traits)}</div><div><h4>Interests</h4>${list(A.interests)}</div></div>`,
      "Buffs & debuffs": () => `<div class="ab-cols"><div><h4 class="up">Buffs</h4>${list(A.strengths, "buff")}</div><div><h4 class="down">Debuffs</h4>${list(A.weaknesses, "debuff")}</div></div>`,
      Habits: () => `<h4>Passive abilities</h4>${list(A.habits, "hab")}`,
      "Fun facts": () => `<h4>Loading screen tips</h4>${list(A.funnyFacts, "tips")}`,
    };
    const tabs = $(".ab-tabs", body), panel = $(".ab-panel", body);
    const show = (k) => { $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === k)); panel.innerHTML = TABS[k](); panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in"); };
    tabs.innerHTML = Object.keys(TABS).map((k) => `<button data-t="${k}">${k}</button>`).join("");
    $$("button", tabs).forEach((b) => (b.onclick = () => { sound.click(); show(b.dataset.t); }));
    pick(0); show("Profile");
  },
});
