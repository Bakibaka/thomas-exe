/* 10. CURRENTLY — live snapshot of right now */
OS.register({
  id: "currently", title: "Currently", sub: "Live snapshot", w: 900, h: 600,
  render(body, win) {
    const { D, h, esc, sound, unlock, $, $$ } = OS;
    const C = D.currently || {};
    unlock("menu");
    body.innerHTML = `
      <div class="cu">
        <header class="cu-head">
          <div><span class="cu-live"><i></i>Live</span><h1>Currently</h1></div>
          <div class="cu-time"><b class="cu-clock"></b><small>Last updated: ${C.updated ? esc(C.updated) : "<span class='ph'>date</span>"}</small></div>
        </header>
        <div class="cu-grid">
          <article class="cu-c cu-listen"><small>Listening to</small><div class="cu-eq">${"<i></i>".repeat(14)}</div><b>${h(C.listening?.title)}</b><span>${h(C.listening?.by)}</span></article>
          <article class="cu-c cu-watch"><small>Watching</small><div class="cu-tv"><div class="st"></div></div><b>${h(C.watching?.title)}</b><span>${h(C.watching?.note)}</span></article>
          <article class="cu-c cu-eat"><small>Eating</small><div class="cu-bowl"><i></i><i></i><i></i></div><b>${h(C.eating?.title)}</b><span>${h(C.eating?.note)}</span></article>
          <article class="cu-c cu-loc" title="Ping"><small>Location</small><div class="cu-radar"><i></i></div><b>${h(C.location)}</b></article>
          <article class="cu-c cu-do"><small>Doing</small><b class="big">${h(C.doing)}</b></article>
          <article class="cu-c cu-read"><small>Reading</small><b>${h(C.reading)}</b></article>
          <article class="cu-c cu-mood"><small>Mood</small><b>${h(C.mood)}</b><div class="cu-batt"><i></i></div></article>
          <article class="cu-c cu-int"><small>Into right now</small><div class="cu-chips">${(C.interests || []).map((x) => `<span>${h(x)}</span>`).join("")}</div></article>
          <article class="cu-c cu-disc"><small>Favourite discoveries</small><ol>${(C.discoveries || []).map((x) => `<li>${h(x)}</li>`).join("")}</ol></article>
        </div>
      </div>`;
    const tick = () => { const el = $(".cu-clock", body); if (el) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); };
    tick(); const iv = setInterval(tick, 1000); win.onClose(() => clearInterval(iv));
    let pings = 0; $(".cu-loc", body).onclick = () => { sound.tone(1600, 0.05, "sine", 0.06); if (++pings === 3) $(".cu-loc b", body).innerHTML = `<span class="frag">fragment 2/3: <b>MAS</b></span>`; };
    $$(".cu-c", body).forEach((c, i) => { c.style.setProperty("--i", i); c.addEventListener("pointerenter", () => sound.tone(1200 + i * 90, 0.04, "sine", 0.05)); });
  },
});
