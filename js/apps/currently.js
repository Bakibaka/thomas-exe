/* 10. CURRENTLY — live snapshot of right now */
OS.register({
  id: "currently", title: "Currently", sub: "Live snapshot", w: 900, h: 600,
  render(body, win) {
    const { D, h, esc, sound, unlock, $, $$ } = OS;
    const C = D.currently || {};
    unlock("menu");
    const U = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
    const L = C.listening || {};
    const has = (v) => (Array.isArray(v) ? v.length : v && String(v).trim()) ? true : false;
    const upd = C.updated ? new Date(C.updated + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
    body.innerHTML = `
      <div class="cu">
        <header class="cu-head">
          <div><span class="cu-live"><i></i>Live snapshot — Last updated: ${esc(upd || "—")}</span><h1 class="split">Currently<em>.</em></h1></div>
          <div class="cu-time"><b class="cu-clock"></b><small class="cu-date"></small></div>
        </header>
        <div class="cu-spread">
          ${has(C.eating?.title) ? `<article class="cu-c cu-eat cu-lead"><small>Eating</small><figure><img src="${U("1552611052-33e04de081de", 900)}" alt="" data-par=".08"></figure><b>${esc(C.eating.title)}</b>${has(C.eating.note) ? `<span>${esc(C.eating.note)}</span>` : ""}</article>` : ""}
          <div class="cu-col">
            ${has(L.artist) ? `<article class="cu-c cu-listen"><small>Listening to</small><figure class="cu-art"><img class="cu-artist" ${L.photo ? `src="${esc(L.photo)}"` : ""} alt="${esc(L.artist)}" onerror="this.style.visibility='hidden'"><img class="cu-cover" ${L.cover ? `src="${esc(L.cover)}"` : ""} alt="${esc(L.album || L.artist)} album cover" onerror="this.style.visibility='hidden'"></figure><b>${esc(L.artist)}</b>${has(L.album) ? `<span>${esc(L.album)}</span>` : ""}<div class="cu-eq">${"<i></i>".repeat(22)}</div></article>` : ""}
            ${has(C.building) ? `<article class="cu-c cu-build"><small>Building</small><b class="serif">${esc(C.building)}</b></article>` : ""}
          </div>
          <div class="cu-col">
            <article class="cu-c cu-loc" title="Ping"><small>Living in</small><figure><img src="assets/photos/about.jpg" alt=""></figure><b>${h(C.location)}</b></article>
            ${has(C.next) ? `<article class="cu-c cu-next"><small>Next adventure</small><b class="serif">${esc(C.next)}</b></article>` : ""}
          </div>
        </div>
        <div class="cu-band">
          ${has(C.doing) ? `<article class="cu-c cu-do"><small>Working on</small><b>${esc(C.doing)}</b></article>` : ""}
          ${has(C.interests) ? `<article class="cu-c cu-int"><small>Into right now</small><b>${C.interests.map(esc).join(", ")}</b></article>` : ""}
        </div>
        <section class="cu-mood"><article class="cu-c"><small>Mood</small><h2 class="split">Feeling<br>like…</h2><b>${esc(C.mood || "")}</b></article><figure><img src="${U("1455390582262-044cdead277a", 1000)}" alt="" data-par=".1"></figure></section>
      </div>`;
    if (has(L.artist) && !(L.photo && L.cover)) {
      const cb = "cuArt" + Date.now(), sc = document.createElement("script");
      window[cb] = (r) => { const a = r?.data?.[0]; if (a) { if (!L.cover) $(".cu-cover", body).src = a.cover_xl; if (!L.photo) $(".cu-artist", body).src = a.artist.picture_xl; } delete window[cb]; sc.remove(); };
      sc.src = `https://api.deezer.com/search/album?q=${encodeURIComponent(L.artist + " " + (L.album || ""))}&limit=1&output=jsonp&callback=${cb}`;
      sc.onerror = () => sc.remove(); document.head.appendChild(sc);
    }
    const dt = $(".cu-date", body); if (dt) dt.textContent = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + " · Local time";
    const tick = () => { const el = $(".cu-clock", body); if (el) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }); };
    tick(); const iv = setInterval(tick, 1000); win.onClose(() => clearInterval(iv));
    let pings = 0; $(".cu-loc", body).onclick = () => { sound.tone(1600, 0.05, "sine", 0.06); if (++pings === 3) $(".cu-loc b", body).innerHTML = `<span class="frag">fragment 2/3: <b>MAS</b></span>`; };
    $$(".cu-c", body).forEach((c, i) => { c.style.setProperty("--i", i); c.addEventListener("pointerenter", () => sound.tone(1200 + i * 90, 0.04, "sine", 0.05)); });
  },
});
