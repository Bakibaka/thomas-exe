/* 10. CURRENTLY — live snapshot of right now */
OS.register({
  id: "currently", title: "Currently", sub: "Live snapshot", w: 900, h: 600,
  render(body, win) {
    const { D, h, esc, sound, unlock, $, $$ } = OS;
    const C = D.currently || {};
    unlock("menu");
    const U = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
    const disc = C.discoveries || [];
    body.innerHTML = `
      <div class="cu">
        <header class="cu-head">
          <div><span class="cu-live"><i></i>Live snapshot — Last updated: ${C.updated ? esc(C.updated) : "<span class='ph'>date</span>"}</span><h1 class="split">Currently<em>.</em></h1></div>
          <div class="cu-time"><b class="cu-clock"></b><small class="cu-date"></small></div>
        </header>
        <div class="cu-spread">
          <article class="cu-c cu-eat cu-lead"><small>Eating</small><figure><img src="${U("1552611052-33e04de081de", 900)}" alt="" data-par=".08"></figure><b>${h(C.eating?.title)}</b><span>${h(C.eating?.note)}</span></article>
          <div class="cu-col">
            <article class="cu-c cu-listen"><small>Listening to</small><div class="cu-eq">${"<i></i>".repeat(22)}</div><b>${h(C.listening?.title)}</b><span>${h(C.listening?.by)}</span>
              <figure><img src="${U("1483412033650-1015ddeb83d1", 700)}" alt=""></figure></article>
            <article class="cu-c cu-watch"><small>Watching</small><b>${h(C.watching?.title)}</b><span>${h(C.watching?.note)}</span></article>
          </div>
          <div class="cu-col">
            <article class="cu-c cu-loc" title="Ping"><small>Location</small><figure><img src="assets/photos/about.jpg" alt=""></figure><b>${h(C.location)}</b></article>
            <article class="cu-c cu-read"><small>Reading</small><b class="serif">${h(C.reading)}</b></article>
          </div>
        </div>
        <div class="cu-band">
          <article class="cu-c cu-do"><small>Doing these days</small><b>${h(C.doing)}</b></article>
          <article class="cu-c cu-int"><small>Into right now</small><b>${(C.interests || []).map((x) => h(x)).join(", ")}</b></article>
          ${disc.map((x, i) => `<article class="cu-c cu-disc"><small>Recent discovery${disc.length > 1 ? " " + String(i + 1).padStart(2, "0") : ""}</small><b>${h(x)}</b></article>`).join("")}
        </div>
        <section class="cu-mood"><article class="cu-c"><small>Mood</small><h2 class="split">Feeling<br>like…</h2><b>${h(C.mood)}</b></article><figure><img src="${U("1455390582262-044cdead277a", 1000)}" alt="" data-par=".1"></figure></section>
      </div>`;
    const dt = $(".cu-date", body); if (dt) dt.textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + " · Local time";
    const tick = () => { const el = $(".cu-clock", body); if (el) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }); };
    tick(); const iv = setInterval(tick, 1000); win.onClose(() => clearInterval(iv));
    let pings = 0; $(".cu-loc", body).onclick = () => { sound.tone(1600, 0.05, "sine", 0.06); if (++pings === 3) $(".cu-loc b", body).innerHTML = `<span class="frag">fragment 2/3: <b>MAS</b></span>`; };
    $$(".cu-c", body).forEach((c, i) => { c.style.setProperty("--i", i); c.addEventListener("pointerenter", () => sound.tone(1200 + i * 90, 0.04, "sine", 0.05)); });
  },
});
