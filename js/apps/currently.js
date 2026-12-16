/* 10. CURRENTLY — live snapshot of right now */
OS.register({
  id: "currently", title: "Currently", sub: "Live snapshot", w: 900, h: 600,
  render(body, win) {
    const { D, h, esc, sound, unlock, $, $$ } = OS;
    const C = D.currently || {};
    unlock("menu");
    const L = C.listening || {};
    const has = (v) => (Array.isArray(v) ? v.length : v && String(v).trim()) ? true : false;
    const upd = C.updated ? new Date(C.updated + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
    body.innerHTML = `
      <div class="cu">
        <header class="cu-head">
          <div><span class="cu-live"><i></i>Live</span><h1>Currently</h1></div>
          <div class="cu-time"><b class="cu-clock"></b><small>Last updated: ${esc(upd || "—")}</small></div>
        </header>
        <div class="cu-grid">
          ${has(L.artist) ? `<article class="cu-c cu-listen"><img class="cu-artist" ${L.photo ? `src="${esc(L.photo)}"` : ""} alt="" onerror="this.remove()"><small>Listening to</small><div class="cu-np"><img class="cu-cover" ${L.cover ? `src="${esc(L.cover)}"` : ""} alt="${esc(L.album || L.artist)} album cover" onerror="this.style.visibility='hidden'"><div><b>${esc(L.artist)}</b>${has(L.album) ? `<span>${esc(L.album)}</span>` : ""}<div class="cu-eq">${"<i></i>".repeat(14)}</div></div></div></article>` : ""}
          ${has(C.eating?.title) ? `<article class="cu-c cu-eat"><small>Eating</small><div class="cu-bowl"><i></i><i></i><i></i></div><b>${esc(C.eating.title)}</b>${has(C.eating.note) ? `<span>${esc(C.eating.note)}</span>` : ""}</article>` : ""}
          <article class="cu-c cu-loc" title="Ping"><small>Living in</small><div class="cu-radar"><i></i></div><b>${h(C.location)}</b></article>
          ${has(C.building) ? `<article class="cu-c cu-build"><small>Building</small><b class="big">${esc(C.building)}</b><div class="cu-bar"><i></i></div></article>` : ""}
          ${has(C.doing) ? `<article class="cu-c cu-do"><small>Working on</small><b class="big">${esc(C.doing)}</b></article>` : ""}
          ${has(C.next) ? `<article class="cu-c cu-next"><small>Next adventure</small><b class="big">${esc(C.next)}</b><span>Boarding soon ✈</span></article>` : ""}
          ${has(C.mood) ? `<article class="cu-c cu-mood"><small>Mood</small><b>${esc(C.mood)}</b><div class="cu-batt"><i></i></div></article>` : ""}
          ${has(C.interests) ? `<article class="cu-c cu-int"><small>Into right now</small><div class="cu-chips">${C.interests.map((x) => `<span>${esc(x)}</span>`).join("")}</div></article>` : ""}
        </div>
      </div>`;
    if (has(L.artist) && !(L.photo && L.cover)) {
      const cb = "cuArt" + Date.now(), sc = document.createElement("script");
      window[cb] = (r) => { const a = r?.data?.[0]; if (a) { if (!L.cover) $(".cu-cover", body).src = a.cover_xl; if (!L.photo) $(".cu-artist", body).src = a.artist.picture_xl; } delete window[cb]; sc.remove(); };
      sc.src = `https://api.deezer.com/search/album?q=${encodeURIComponent(L.artist + " " + (L.album || ""))}&limit=1&output=jsonp&callback=${cb}`;
      sc.onerror = () => sc.remove(); document.head.appendChild(sc);
    }
    const tick = () => { const el = $(".cu-clock", body); if (el) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); };
    tick(); const iv = setInterval(tick, 1000); win.onClose(() => clearInterval(iv));
    let pings = 0; $(".cu-loc", body).onclick = () => { sound.tone(1600, 0.05, "sine", 0.06); if (++pings === 3) $(".cu-loc b", body).innerHTML = `<span class="frag">fragment 2/3: <b>MAS</b></span>`; };
    $$(".cu-c", body).forEach((c, i) => { c.style.setProperty("--i", i); c.addEventListener("pointerenter", () => sound.tone(1200 + i * 90, 0.04, "sine", 0.05)); });
  },
});
