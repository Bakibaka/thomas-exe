/* Thomas.exe — editorial homepage (cover + contents). Rendered into #icons by core.js. */
(() => {
  const U = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;
  // Atmosphere images (Unsplash licence). Swap any of these for your own photos in assets/photos/.
  const IMG = {
    fight: U("1517438322307-e67111335449", 1100),
    w1: U("1469854523086-cc02fe5d8800", 500), w2: U("1508009603885-50cf7c579365", 500),
    food: U("1569718212165-3a8278d5f624", 800), vinyl: U("1603048588665-791ca8aea617", 900),
    cinema: U("1489599849927-2ee91cede3ba", 800),
    dishes: ["1552611052-33e04de081de", "1504674900247-0877df9cc836", "1512058564366-18510be2db19", "1569718212165-3a8278d5f624"].map((i) => U(i, 700)),
    grandma: U("1552611052-33e04de081de", 1200),
    roll: ["1495121553079-4c61bcce1894", "1469854523086-cc02fe5d8800", "1478720568477-152d9b164e26", "1461360228754-6e81c478b882", "1552611052-33e04de081de", "1517604931442-7e0c8ed2963c"].map((i) => U(i, 240)),
  };
  window.TX_IMG = IMG;
  const title = (id) => OS.esc(window.OS_APPS?.[id]?.title || id);

  window.TX_HOME = (ids) => {
    const { D, esc } = OS;
    const portrait = D.about?.photo || D.fightClub?.profile?.photo || "assets/photos/about.jpg";
    const fc = D.fightClub || {}, w = D.world || {}, f = D.food || {}, mu = D.music || {}, ab = D.about || {}, cu = D.currently || {};
    const rec = mu.records?.[0] || {};
    const txt = (v, fb = "") => (typeof v === "string" ? esc(v) : fb);
    const main = ids.filter((id) => !["settings", "bin"].includes(id));
    const no = (id) => String(main.indexOf(id) + 1).padStart(2, "0");
    const tile = (id, cls, inner, d = 0) => `<button class="icon tile t-${id} ${cls} wipe" data-id="${id}" data-d="${d}" aria-label="Open ${esc(OS.appTitle(id))}"><span class="no">${no(id)}</span>${inner}</button>`;
    const quests = (D.quests || []).slice(0, 3);
    return `
<section class="hm-cover">
  <div class="hm-cl">
    <div class="hm-issue"><span>Issue Nº 01 — ${new Date().getFullYear()}</span><span>A computer inside my head</span><span>${main.length} chapters</span></div>
    <h1 class="hm-mast"><span class="split">${esc(D.name || "Thomas")}</span><span class="hm-exe split">.exe</span></h1>
    <ol class="hm-idx">${main.map((id, i) => `<li class="rv" data-d="${300 + i * 50}"><button class="icon" data-id="${id}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(OS.appTitle(id))}</button></li>`).join("")}</ol>
    <div class="hm-dek">
      <p class="hm-lead rv">Fighter, builder, eater, traveller. Ten rooms, one person.</p>
      <div class="rv" data-d="120"><h4>In this issue</h4><p>${fc.profile?.years ? `${fc.profile.years} years at ${esc(fc.profile.gym || "the gym")}. ` : ""}${w.visited?.length ? `${w.visited.length} countries. ` : ""}${f.dishes?.[0] ? `The best ${esc(f.dishes[0].name.split(" with ")[0].toLowerCase())} alive. ` : ""}A turntable that never stops.</p></div>
    </div>
  </div>
  <figure class="hm-cr"><img data-par=".08" src="${esc(portrait)}" alt="Portrait of ${esc(D.name || "Thomas")}"><figcaption><span>${esc(D.name || "Thomas")}</span><span>${esc(ab.origin?.split("·")[0]?.trim() || "")}</span></figcaption></figure>
</section>
<div class="hm-mq" aria-hidden="true"><div>${[0, 1].map(() => main.map((id) => `${esc(OS.appTitle(id))} ✺ `).join("")).join("")}</div></div>
<section class="hm-story" aria-label="The story so far: every chapter in 3D"></section>
<div class="hm-toc-h rv"><h2>Contents</h2><p>Ten chapters, each designed as its own publication. The operating system stays out of the way; the work does the talking.</p></div>
<section class="hm-grid">
  ${tile("fightclub", "", `<img src="${IMG.fight}" alt=""><span class="big">FIGHT</span><span class="t"><b>Fight<br>Club</b><small>Main event${fc.profile?.years ? ` · ${fc.profile.years} years` : ""} · ${esc((fc.profile?.disciplines || []).join(" & "))}</small></span>`)}
  ${tile("world", "", `<img class="pl" style="left:6%;top:12%;--r:-6deg" src="${IMG.w1}" alt=""><img class="pl" style="left:38%;top:8%;--r:5deg" src="${IMG.w2}" alt=""><img class="pl" style="left:66%;top:16%;--r:-2deg" src="${esc(portrait)}" alt=""><span class="stamp">ADMITTED<br>${w.visited?.length || 0} COUNTRIES</span><span class="t"><b>My World</b><small>A personal travel archive</small></span>`, 60)}
  ${tile("food", "", `<span class="t"><span class="cjk">美食档案</span><b>Food<br>Archives</b><small>Eaten, rated, remembered</small></span><img src="${IMG.food}" alt="">`, 120)}
  ${tile("music", "", `<img src="${IMG.vinyl}" alt=""><span class="now">Now on the platter<em>${txt(rec.album, "Your record")}</em>${txt(rec.artist)}${rec.year ? ` · ${rec.year}` : ""}<br>Side A · 33⅓ rpm</span><span class="t"><b>In<br>Rotation</b></span>`, 60)}
  ${tile("cinema", "", `<span class="side">Thomas Film Archive</span><span class="txt"><small>◯ Now showing</small><b>The<br>Cinema</b><small>Films, series &amp; characters</small></span><img src="${IMG.cinema}" alt="">`)}
  ${tile("memories", "", `<span class="sheet">${IMG.roll.map((s) => `<img src="${s}" alt="">`).join("")}<i></i></span><span class="t"><b>Memories</b></span>`, 120)}
  ${tile("about", "", `<span class="vert">About</span><img src="${esc(portrait)}" alt=""><span class="t"><b>${esc(D.name || "Thomas")}</b><small>${esc(ab.origin || "")}</small></span>`)}
  ${tile("quests", "", `<span class="mani">SIDE<br>QUESTS</span><span class="list">${quests.map((q, i) => `<span><span>${i + 1}</span>${typeof q.title === "string" ? esc(q.title) : "A quest to fill in"}</span>`).join("")}</span>`, 60)}
  ${tile("classified", "", `<span class="doc">FILE: T-0001<br>SUBJECT: ${esc((D.name || "Thomas").toUpperCase())}<br>STATUS: RESTRICTED<br><br><i style="width:70%"></i><br><i style="width:45%"></i><br><i style="width:60%"></i><br><br><b>CLASSIFIED</b> — hold to scan</span><span class="rs">SECRET</span>`, 120)}
  ${tile("currently", "", `<span class="c1"><small>Live</small><b>Currently<i>.</i></b></span>${[["Listening", cu.listening?.title], ["Eating", cu.eating?.title], ["Watching", cu.watching?.title], ["Mood", cu.mood]].map(([k, v]) => `<span class="c2"><small>${k}</small><em>${typeof v === "string" ? esc(v) : "To be filled in"}</em></span>`).join("")}`)}
</section>
<section class="hm-foot">
  <div class="hm-fact" id="hmFact"></div>
  <div class="hm-sys">${ids.filter((id) => ["settings", "bin"].includes(id)).concat(["terminal"]).map((id) => `<button class="icon" data-id="${id}">${esc(OS.appTitle(id))} →</button>`).join("")}</div>
  <p>Thomas.exe — personal operating system · Right-click anywhere for more</p>
</section>`;
  };
})();
