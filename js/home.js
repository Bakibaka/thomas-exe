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
    const cin = D.cinema || {}, qs = D.quests || [], q0 = qs.find((q) => q.status === "active") || qs[0] || {};
    const n = (a) => (Array.isArray(a) ? a.length : 0);
    const artists = [...new Set((mu.records || []).map((r) => r.artist))].slice(0, 3);
    const upd = cu.updated ? new Date(cu.updated + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
    // The story: one chapter per app, in the order of a life. Each chapter = kicker, a headline that says something, one image, a short story, one number, one way in.
    const CH = [
      ["about", "Who I am", "Three roots,<br>one person.", "", txt(ab.bio, "A short bio goes here."), `Level ${ab.level || "?"}`, (ab.traits || []).join(" · "), "Meet me"],
      ["fightclub", "On the mat", `${fc.profile?.years || "Years"} years<br>in the cage.`, IMG.fight, `${txt(fc.training)} ${fc.goat?.[0] ? `${esc(fc.goat[0].name)} is the style I look up to most.` : ""}`, `${fc.profile?.years || "—"} years`, esc(fc.profile?.gym || ""), "Enter Fight Club"],
      ["world", "On the road", `${esc(w.home || "Home")}<br>→ ${esc((cu.location || "Kuala Lumpur").split(",")[0])}.`, IMG.w1, `Home is ${esc(w.home || "the Netherlands")}, but I keep leaving. ${n(w.visited)} countries so far, and right now I live in ${esc(cu.location || "Kuala Lumpur")}.`, `${n(w.visited)} countries`, "and counting", "See the map"],
      ["food", "At the table", "I travel<br>for the food.", IMG.food, `${f.dishes?.[0] ? `${esc(f.dishes[0].name)} is my weak spot. ` : ""}${cu.eating?.note ? esc(cu.eating.note) + "." : ""} Every dish worth remembering goes in the archive.`, `${n(f.dishes)} dishes`, "eaten, rated, remembered", "Open the archive"],
      ["music", "In my headphones", `${esc(artists[0] || "Music")}<br>on repeat.`, IMG.vinyl, `The soundtrack to all of this: ${artists.map(esc).join(", ")} and more. Every record here has one track I always come back to.`, `${n(mu.records)} records`, "in rotation", "Drop the needle"],
      ["cinema", "On the screen", "Raised on<br>Revenge of the Sith.", IMG.cinema, `Films and series that stuck with me, rated honestly. ${cin.films?.[1]?.review ? `"${esc(cin.films[1].review)}"` : ""}`, `${n(cin.films) + n(cin.series)} titles`, "films &amp; series", "Roll the reel"],
      ["quests", "What's next", `${esc(q0.title || "The next level")}.`, IMG.w2, `Main quests are the big goals: ${qs.filter((q) => q.type === "main").slice(0, 3).map((q) => esc(q.title).toLowerCase()).join(", ")}. Side quests are the bucket list.`, `${q0.progress || 0}%`, "of the main quest done", "Read the quest log"],
      ["currently", "Right now", `${esc(cu.doing || "Right now")}.`, "", `Listening to ${esc(cu.listening?.artist || "something good")}, eating ${esc((cu.eating?.title || "well").toLowerCase())}, building ${esc(cu.building || "things")}.${cu.next ? ` Next stop: ${esc(cu.next)}.` : ""}`, upd || "Live", "last updated", "See the snapshot"],
      ["classified", "One more thing", "Some files<br>stay closed.", null, "Three fragments of a code are hidden in the chapters above. Find them all and this file opens.", "Access denied", "clearance: civilian", "Try the code"],
    ].filter((c) => main.includes(c[0]));
    window.TX_CHAPTERS = Object.fromEntries(CH.map((c) => [c[0], { kick: c[1], head: c[2] }]));
    const font = { about: "--h-about", fightclub: "--h-fight", world: "--h-world", food: "--h-food", music: "--h-music", cinema: "--h-cinema", quests: "--h-quests", currently: "--h-currently", classified: "--h-classified" };
    return `
<article class="hs">
  <header class="hs-intro">
    <h1 class="split">${esc(D.name || "Thomas")}.</h1>
    <p class="rv">23, with Chinese-Malaysian, Dutch and Indonesian roots. I train MMA, build with AI and live in ${esc(cu.location || "Kuala Lumpur")} right now. This is my story in ${CH.length} chapters.</p>
    <small class="rv" data-d="120">${esc(w.home || "Netherlands")} / ${esc((cu.location || "Kuala Lumpur").split(",")[0])}</small>
    <figure class="hs-hero hs-rev"><img data-par=".06" src="${esc(portrait)}" alt="Portrait of ${esc(D.name || "Thomas")}"></figure>
    <nav class="hs-toc rv" aria-label="Chapters">${CH.map((c, i) => `<a href="#hs-${c[0]}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(OS.appTitle(c[0]))}</a>`).join("")}</nav>
  </header>
</article>
<section class="hm-story" aria-label="My story in 3D: fly through every chapter"></section>
<article class="hs">
  ${CH.map(([id, kick, head, img, story, stat, statSub, cta], i) => `
  <section class="hs-ch hs-${id}" id="hs-${id}">
    <small class="hs-k rv"><b>${String(i + 1).padStart(2, "0")}</b> / ${esc(OS.appTitle(id))} — ${kick}</small>
    <h2 class="split" style="font-family:var(${font[id]})">${head}</h2>
    ${img === "" ? "" : img ? `<figure class="hs-img hs-rev"><img data-par=".08" src="${esc(img)}" alt="" loading="lazy"></figure>` : `<div class="hs-lock hs-rev"><span>FILE T-0001 · ${esc((D.name || "Thomas").toUpperCase())}</span><b>CLASSIFIED</b></div>`}
    <div class="hs-body">
      <p class="rv">${story}</p>
      <div class="hs-stat rv" data-d="80"><b>${stat}</b><span>${statSub}</span></div>
      <button class="icon hs-go rv" data-d="140" data-id="${id}">${cta} ↗</button>
    </div>
  </section>`).join("")}
  <section class="hs-end">
    <h2 class="split">That's me,<br>so far.</h2>
    <p class="rv">Every chapter is its own little world. Open any of them.</p>
    <div class="hs-idx">${CH.map((c, i) => `<button class="icon" data-id="${c[0]}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(OS.appTitle(c[0]))}</button>`).join("")}</div>
  </section>
</article>
<section class="hm-foot">
  <div class="hm-fact" id="hmFact"></div>
  <div class="hm-sys">${ids.filter((id) => ["settings", "bin"].includes(id)).concat(["terminal"]).map((id) => `<button class="icon" data-id="${id}">${esc(OS.appTitle(id))} →</button>`).join("")}</div>
  <p>Thomas.exe — personal operating system · Right-click anywhere for more</p>
</section>`;
  };
})();
