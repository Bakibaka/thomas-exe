/* 8. SIDE QUESTS — RPG quest log */
OS.register({
  id: "quests", title: "Side Quests", sub: "Quest log", w: 880, h: 620,
  render(body, win) {
    const { D, h, esc, sound, unlock, ACH, unlocked, $, $$ } = OS;
    const Q = D.quests || [];
    const done = Q.filter((q) => q.status === "done").length;
    const xp = Q.reduce((s, q) => s + (q.status === "done" ? (q.type === "main" ? 500 : 150) : q.status === "active" ? Math.round((q.progress || 0) * (q.type === "main" ? 5 : 1.5)) : 0), 0);
    const lvl = 1 + Math.floor(xp / 400), into = (xp % 400) / 4;
    const MILESTONES = D.questAchievements ? D.questAchievements.map((a) => [a.name, a.desc, a.on]) : [
      ["First blood", "Complete your first quest", done >= 1],
      ["On a roll", "Complete three quests", done >= 3],
      ["Main character", "Complete a main quest", Q.some((q) => q.type === "main" && q.status === "done")],
      ["Never idle", "Have three quests active at once", Q.filter((q) => q.status === "active").length >= 3],
      ["Legend", "Complete ten quests", done >= 10],
    ];
    body.innerHTML = `
      <div class="qu">
        <aside class="qu-side">
          <div class="qu-lvl"><div class="qu-badge"><small>Level</small><b>${lvl}</b></div><div><small>${xp} XP</small><div class="qu-xp"><i style="--v:${into}%"></i></div><small>${400 - (xp % 400)} XP to next level</small></div></div>
          <div class="qu-filter" role="group" aria-label="Filter">
            ${["all", "main", "side"].map((f) => `<button data-f="${f}" aria-pressed="${f === "all"}">${f === "all" ? "All quests" : f === "main" ? "Main quests" : "Side quests"}</button>`).join("")}
          </div>
          <ul class="qu-list"></ul>
          <div class="qu-ach"><h4>${D.questAchievements ? "Achievements" : "Milestones"}</h4>${MILESTONES.map((m) => `<div class="qu-m ${m[2] ? "on" : ""}"><span class="gem"></span><div><b>${m[0]}</b><small>${m[1]}</small></div></div>`).join("")}
            <p class="qu-os">System achievements: <b class="qu-osn"></b></p></div>
        </aside>
        <section class="qu-detail" aria-live="polite"></section>
      </div>`;
    const osn = () => ($(".qu-osn", body).textContent = `${unlocked().size} / ${ACH.length}`);
    osn(); document.addEventListener("tx:ach", osn); win.onClose(() => document.removeEventListener("tx:ach", osn));
    const STAT = { done: "Completed", active: "In progress", locked: "Upcoming", bucket: "Bucket list" };
    let filter = "all", cur = Q.findIndex((q) => q.status === "active");
    const list = () => {
      $(".qu-list", body).innerHTML = Q.map((q, i) => ({ q, i })).filter(({ q }) => filter === "all" || q.type === filter)
        .map(({ q, i }) => `<li><button class="qu-q ${q.status} ${i === cur ? "on" : ""}" data-i="${i}"><span class="ico"></span><span class="tt">${h(q.title)}</span><span class="pc">${q.status === "locked" || q.status === "bucket" ? "—" : (q.progress || 0) + "%"}</span></button></li>`).join("");
      $$(".qu-q", body).forEach((b) => (b.onclick = () => { cur = +b.dataset.i; sound.tone(660, 0.1, "triangle", 0.2); sound.tone(990, 0.15, "triangle", 0.15, 0.06); unlock("quest"); list(); detail(); }));
    };
    const detail = () => {
      const q = Q[cur], d = $(".qu-detail", body);
      if (!q) { d.innerHTML = `<div class="qu-empty">Select a quest.</div>`; return; }
      d.innerHTML = `<div class="qu-scroll ${q.status}">
        <div class="qu-type">${q.type === "main" ? "Main quest" : "Side quest"} · ${STAT[q.status] || q.status}</div>
        <h2>${h(q.title)}</h2>
        <div class="qu-prog"><i style="--v:${q.status === "done" ? 100 : q.progress || 0}%"></i><span>${q.status === "done" ? 100 : q.progress || 0}%</span></div>
        <h4>Objectives</h4>
        <ul class="qu-obj">${(q.steps || []).map((s) => `<li class="${q.status === "done" ? "ok" : ""}">${h(s)}</li>`).join("")}</ul>
        <h4>Reward</h4><p class="qu-rew">${h(q.reward)}</p>
        ${q.status === "done" ? `<div class="qu-seal">Completed</div>` : q.status === "locked" ? `<div class="qu-lock">Unlocks later</div>` : q.status === "bucket" ? `<div class="qu-lock">On the bucket list</div>` : ""}
      </div>`;
      d.firstElementChild.animate([{ opacity: 0, transform: "translateY(10px) rotate(-1deg)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
    };
    $$(".qu-filter button", body).forEach((b) => (b.onclick = () => { filter = b.dataset.f; $$(".qu-filter button", body).forEach((x) => x.setAttribute("aria-pressed", x === b)); sound.click(); list(); }));
    list(); detail();
  },
});
