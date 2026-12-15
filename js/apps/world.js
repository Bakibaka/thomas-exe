/* 2. MY WORLD — a personal travel archive: globe, country profiles, top cities, passport */
OS.register({
  id: "world", title: "My World", sub: "Travel archive", w: 1180, h: 760,
  render(body, win) {
    const { D, h, t, esc, store, sound, unlock, $, $$, toast } = OS;
    const W = D.world || {};

    /* ---------- reference data (facts only: codes, continents, colours) ---------- */
    const META = {
      Netherlands: ["nl", "Europe", ["#ae1c28", "#21468b"]], Malaysia: ["my", "Asia", ["#cc0001", "#010066"]],
      Thailand: ["th", "Asia", ["#a51931", "#2d2a4a"]], Spain: ["es", "Europe", ["#aa151b", "#f1bf00"]],
      Greece: ["gr", "Europe", ["#0d5eaf", "#9cc3e6"]], Turkey: ["tr", "Asia", ["#e30a17", "#6b0710"]],
      Vietnam: ["vn", "Asia", ["#da251d", "#ffcd00"]], Belgium: ["be", "Europe", ["#2d2926", "#fdda24"]],
      Germany: ["de", "Europe", ["#222", "#dd0000"]], France: ["fr", "Europe", ["#002654", "#ce1126"]],
      "United States of America": ["us", "North America", ["#0a3161", "#b31942"]], Egypt: ["eg", "Africa", ["#ce1126", "#c09300"]],
      Switzerland: ["ch", "Europe", ["#da291c", "#5b0d08"]], Austria: ["at", "Europe", ["#c8102e", "#7a0a1c"]],
      Japan: ["jp", "Asia", ["#bc002d", "#2b2b2b"]], China: ["cn", "Asia", ["#de2910", "#ffde00"]],
      "South Korea": ["kr", "Asia", ["#003478", "#c60c30"]], "United Kingdom": ["gb", "Europe", ["#012169", "#c8102e"]],
      Italy: ["it", "Europe", ["#008c45", "#cd212a"]], Indonesia: ["id", "Asia", ["#ce1126", "#5a0a10"]],
    };
    const ALIAS = { "United States": "United States of America", USA: "United States of America", America: "United States of America", Korea: "South Korea" };
    const SHOW = { "United States of America": "United States" };
    const CITY = {
      "New York": { country: "United States of America", ll: [-74.006, 40.713], tz: "America/New_York", pal: ["#141b26", "#d9a441"] },
      "Kuala Lumpur": { country: "Malaysia", ll: [101.687, 3.139], tz: "Asia/Kuala_Lumpur", pal: ["#10282f", "#c8553d"] },
      Rotterdam: { country: "Netherlands", ll: [4.478, 51.924], tz: "Europe/Amsterdam", pal: ["#16212b", "#7fa6b8"] },
    };
    const norm = (n) => ALIAS[t(n, "")] || t(n, "");
    const disp = (n) => SHOW[n] || n;
    const meta = (n) => { const m = META[n]; return m ? { code: m[0], cont: m[1], pal: m[2] } : { code: null, cont: "World", pal: ["#2a3240", "#8b7355"] }; };
    const PH = (s) => h({ ph: s });
    const flag = (n, cls = "") => {
      const c = meta(n).code;
      return c ? `<img class="fl ${cls}" src="assets/flags/${c}.svg" alt="Flag of ${esc(disp(n))}" loading="lazy" onerror="this.outerHTML='<span class=&quot;fl fl-x ${cls}&quot;>${c.toUpperCase()}</span>'">`
        : `<span class="fl fl-x ${cls}">◎</span>`;
    };
    /* Stock photos: lead image of a landmark's Wikipedia article (free licences, credited on the photo).
       Your own photo in data/content.js always wins. */
    const PICS = {
      Netherlands: "Kinderdijk", Malaysia: "Batu_Caves", Thailand: "Wat_Arun", Spain: "Sagrada_Família", Greece: "Parthenon",
      Turkey: "Hagia_Sophia", Vietnam: "Hạ_Long_Bay", Belgium: "Grand-Place", Germany: "Neuschwanstein_Castle", France: "Eiffel_Tower",
      "United States of America": "Grand_Canyon", Egypt: "Giza_pyramid_complex", Switzerland: "Matterhorn", Austria: "Hallstatt",
      Japan: "Mount_Fuji", China: "Great_Wall_of_China", "South Korea": "Gyeongbokgung",
      "New York": "Empire_State_Building", "Kuala Lumpur": "Petronas_Towers", Rotterdam: "Erasmusbrug",
    };
    const wikiCache = store.get("world.wiki", {}), wikiReq = {};
    const wikiPic = (title) => {
      if (wikiCache[title] !== undefined) return Promise.resolve(wikiCache[title]);
      return (wikiReq[title] ||= fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
        .then((r) => (r.ok ? r.json() : null)).then((d) => {
          const th = d?.thumbnail?.source, o = d?.originalimage;
          const src = o && o.width <= 1600 && !/\.svg$/i.test(o.source) ? o.source : th ? th.replace(/\/\d+px-/, "/1280px-") : null;
          const v = src ? { src, page: d.content_urls?.desktop?.page || "", title: d.title } : null;
          if (v) { wikiCache[title] = v; store.set("world.wiki", wikiCache); } return v;
        }).catch(() => null));
    };
    const hydrate = (root) => $$(".wph-empty[data-wiki]", root).forEach((el) => wikiPic(el.dataset.wiki).then((v) => {
      if (!v || !el.isConnected) return;
      const img = new Image(); img.alt = v.title; img.decoding = "async";
      img.onload = () => { el.classList.add("wph-stock"); el.prepend(img); requestAnimationFrame(() => img.classList.add("on")); };
      img.src = v.src;
      const cr = document.createElement("a"); cr.className = "wph-cr"; cr.href = v.page; cr.target = "_blank"; cr.rel = "noopener";
      cr.textContent = `Photo: ${v.title} · Wikipedia`; cr.onclick = (e) => e.stopPropagation(); el.append(cr);
    }));
    const photo = (src, pal, label = "Photo placeholder", cls = "", wiki = "") => src
      ? `<div class="wph ${cls}"><img src="${esc(src)}" alt="${esc(label)}" loading="lazy"></div>`
      : `<div class="wph wph-empty ${cls}" style="--a:${pal[0]};--b:${pal[1]}"${wiki && PICS[wiki] ? ` data-wiki="${esc(PICS[wiki])}"` : ""}><span>${esc(label)}</span></div>`;
    const stars = (r) => r ? `<span class="wstars" aria-label="${r} out of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${r >= i ? "on" : r >= i - 0.5 ? "half" : ""}">★</i>`).join("")}</span>` : PH("Not rated yet");

    /* ---------- state ---------- */
    const local = new Set(store.get("world.local", []));
    const dataVisited = new Map((W.visited || []).map((v) => [norm(v.country), v]));
    const isVisited = (n) => dataVisited.has(n) || local.has(n);
    const allVisited = () => [...new Set([...dataVisited.keys(), ...local])];
    const countryRank = (W.countryRanking || []).map(norm);
    const cityRank = (W.cityRanking || []).map((c) => t(c, ""));
    const bucket = W.bucketList || [];

    body.innerHTML = `
      <div class="wd">
        <header class="wd-mast">
          <div class="wd-brand"><small>Vol. 01 · Personal travel archive</small><b>My <em>World</em></b></div>
          <nav class="wd-nav" role="tablist"></nav>
        </header>
        <section class="wd-atlas">
          <div class="wd-globe">
            <canvas aria-label="Interactive globe. Drag to spin, click a country."></canvas>
            <div class="wd-hud"><b class="wd-count"></b><span>countries visited</span></div>
            <div class="wd-info" hidden></div>
            <div class="wd-tools">
              <button class="wd-spin" aria-pressed="true">Auto-spin</button>
              <button class="wd-routes" aria-pressed="true">Routes</button>
              <button class="wd-edit" aria-pressed="false">Mark countries</button>
            </div>
          </div>
          <div class="wd-side"></div>
        </section>
        <section class="wd-view" hidden></section>
        <aside class="wd-prof" hidden aria-label="Country profile"></aside>
      </div>`;
    const atlas = $(".wd-atlas", body), view = $(".wd-view", body), prof = $(".wd-prof", body), side = $(".wd-side", body);

    /* ---------- globe ---------- */
    const cv = $("canvas", body), ctx = cv.getContext("2d");
    const world = topojson.feature(WORLD_110M, WORLD_110M.objects.countries).features;
    const byName = new Map(world.map((f) => [f.properties.name, f]));
    const cent = new Map(world.map((f) => [f.properties.name, d3.geoCentroid(f)]));
    const homeLL = cent.get(W.home) || [5.3, 52.2];
    const km = (n) => { const c = CITY[n]?.ll || cent.get(n); return c ? Math.round(d3.geoDistance(homeLL, c) * 6371) : null; };
    const fmtKm = (n) => { const k = km(n); return k == null ? "—" : k < 50 ? "Home" : `${k.toLocaleString("en-US")} km`; };
    const tone = (f) => {
      const lat = Math.abs(cent.get(f.properties.name)[1]), j = (f.id ? +f.id % 7 : 3) * 3;
      if (lat > 62) return `hsl(190,12%,${78 + j / 3}%)`;
      if (lat > 45) return `hsl(${100 - j},22%,${30 + j / 3}%)`;
      if (lat > 20 && lat < 34) return `hsl(${38 + j / 2},34%,${48 + j / 4}%)`;
      return `hsl(${110 - j},30%,${27 + j / 3}%)`;
    };
    const tones = new Map(world.map((f) => [f, tone(f)]));
    const starField = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random() * 1.2 + 0.2, Math.random()]);
    const proj = d3.geoOrthographic().clipAngle(90).precision(0.5);
    const path = d3.geoPath(proj, ctx);
    const grat = d3.geoGraticule10();
    let rot = [-20, -30, 0], spin = true, routes = true, edit = false, hover = null, sel = null, raf, last = 0, size = 0, dragging = false, curView = "atlas";
    const resize = () => {
      const el = cv.parentElement, r = { width: el.clientWidth, height: el.clientHeight }, dpr = Math.min(devicePixelRatio || 1, 2);
      if (!r.width || !r.height) return;
      size = Math.min(r.width, r.height);
      cv.width = r.width * dpr; cv.height = r.height * dpr; cv.style.width = r.width + "px"; cv.style.height = r.height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      proj.translate([r.width / 2, r.height / 2 + 10]).scale(size / 2.35);
    };
    const draw = (now) => {
      const w = cv.clientWidth, hh = cv.clientHeight, [cx, cy] = proj.translate(), R = proj.scale();
      ctx.clearRect(0, 0, w, hh);
      for (const [x, y, s, p] of starField) { ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(now / 1400 + p * 9)); ctx.fillStyle = "#fff"; ctx.fillRect(x * w, y * hh, s, s); }
      ctx.globalAlpha = 1;
      const glow = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.22);
      glow.addColorStop(0, "rgba(120,190,255,.45)"); glow.addColorStop(0.3, "rgba(80,150,255,.12)"); glow.addColorStop(1, "rgba(60,120,255,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.22, 0, 7); ctx.fill();
      const sea = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R);
      sea.addColorStop(0, "#2f6fa8"); sea.addColorStop(0.55, "#123c6b"); sea.addColorStop(1, "#06182f");
      ctx.fillStyle = sea; ctx.beginPath(); path({ type: "Sphere" }); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 0.5; ctx.beginPath(); path(grat); ctx.stroke();
      for (const f of world) {
        const n = f.properties.name, v = isVisited(n), home = W.home === n;
        ctx.beginPath(); path(f);
        ctx.fillStyle = home ? "#e9b949" : v ? "#e07a55" : tones.get(f); ctx.fill();
        if (f === hover && !v && !home) { ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fill(); }
        ctx.strokeStyle = f === sel ? "#fff6e5" : v || home ? "rgba(255,240,220,.55)" : "rgba(10,20,15,.35)";
        ctx.lineWidth = f === sel ? 2 : v ? 0.8 : 0.4; ctx.stroke();
      }
      if (routes) {
        ctx.setLineDash([3, 5]); ctx.lineDashOffset = -now / 45; ctx.strokeStyle = "rgba(255,226,190,.75)"; ctx.lineWidth = 1.2;
        for (const n of allVisited()) { const c = cent.get(n); if (!c || n === W.home) continue; ctx.beginPath(); path({ type: "LineString", coordinates: [homeLL, c] }); ctx.stroke(); }
        ctx.setLineDash([]);
      }
      for (const n of allVisited()) {
        const c = cent.get(n); if (!c || d3.geoDistance(c, [-rot[0], -rot[1]]) > Math.PI / 2 - 0.08) continue;
        const [px, py] = proj(c);
        ctx.fillStyle = "#fff8ec"; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(255,248,236,.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, 5 + ((now / 60 + px) % 8), 0, 7); ctx.stroke();
      }
      const shade = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.1, cx + R * 0.1, cy + R * 0.1, R * 1.05);
      shade.addColorStop(0, "rgba(255,255,255,.16)"); shade.addColorStop(0.45, "rgba(255,255,255,0)"); shade.addColorStop(0.85, "rgba(0,8,20,.35)"); shade.addColorStop(1, "rgba(0,4,12,.7)");
      ctx.fillStyle = shade; ctx.beginPath(); path({ type: "Sphere" }); ctx.fill();
    };
    const loop = (now) => {
      if (curView === "atlas") {
        if (spin && !dragging) rot[0] += Math.min(now - last, 50) * 0.005;
        proj.rotate(rot); draw(now);
      }
      last = now; raf = requestAnimationFrame(loop);
    };
    const pick = (e) => { const r = cv.getBoundingClientRect(); const ll = proj.invert([e.clientX - r.left, e.clientY - r.top]); return ll && d3.geoDistance(ll, [-rot[0], -rot[1]]) < Math.PI / 2 ? world.find((f) => d3.geoContains(f, ll)) : null; };
    const stopSpin = () => { spin = false; $(".wd-spin", body).setAttribute("aria-pressed", false); };
    const flyTo = (n) => {
      const c = cent.get(n); if (!c) return;
      const from = [...rot], to = [-c[0], Math.max(-70, Math.min(70, -c[1])), 0];
      from[0] = to[0] + ((((from[0] - to[0]) % 360) + 540) % 360) - 180;
      stopSpin(); sel = byName.get(n); sound.whoosh();
      const t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / 1100), e = 1 - (1 - k) ** 3; rot = from.map((v, i) => v + (to[i] - v) * e); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    cv.addEventListener("pointerdown", (e) => {
      const sx = e.clientX, sy = e.clientY, r0 = [...rot]; let moved = false;
      cv.setPointerCapture(e.pointerId); dragging = true;
      const mv = (ev) => { const dx = ev.clientX - sx, dy = ev.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; const k = 75 / proj.scale(); rot = [r0[0] + dx * k, Math.max(-80, Math.min(80, r0[1] - dy * k)), 0]; };
      const up = (ev) => { cv.removeEventListener("pointermove", mv); dragging = false; if (!moved) click(ev); };
      cv.addEventListener("pointermove", mv); cv.addEventListener("pointerup", up, { once: true });
    });
    cv.addEventListener("pointermove", (e) => { if (!dragging) { hover = pick(e); cv.style.cursor = hover ? "pointer" : "grab"; } });
    cv.addEventListener("pointerleave", () => (hover = null));
    const info = $(".wd-info", body);
    const showInfo = (n) => {
      const v = dataVisited.get(n), home = W.home === n, onBucket = bucket.some((b) => norm(b.place) === n);
      info.hidden = false;
      info.innerHTML = `<div class="wi-top">${flag(n)}<div><b>${esc(disp(n))}</b><small>${esc(meta(n).cont)}</small></div></div>
        ${home ? "<span class='tag home'>Home</span>" : isVisited(n) ? "<span class='tag'>Visited</span>" : onBucket ? "<span class='tag bl'>On the bucket list</span>" : "<span class='tag no'>Not yet</span>"}
        ${v ? `<p>${v.year ? esc(v.year) + " · " : ""}${h(v.memory, "Memory goes here")}</p>` : local.has(n) ? "<p>Marked in this browser. Add it to data/content.js to make it permanent.</p>" : ""}
        ${isVisited(n) || home ? `<button class="wi-open">Open profile →</button>` : ""}`;
      const b = $(".wi-open", info); if (b) b.onclick = () => openProfile(n);
    };
    const click = (e) => {
      const f = pick(e); sel = f; if (!f) { info.hidden = true; return; }
      const n = f.properties.name; sound.click();
      if (edit && !dataVisited.has(n) && n !== W.home) {
        local.has(n) ? local.delete(n) : local.add(n); store.set("world.local", [...local]); sound.stamp(); refresh(); showInfo(n); return;
      }
      showInfo(n);
      if (!edit && (isVisited(n) || W.home === n)) openProfile(n);
    };
    const ro = new ResizeObserver(resize); ro.observe(cv.parentElement);
    resize(); raf = requestAnimationFrame(loop);
    let clock = null;
    const keys = (e) => {
      if (curView !== "passport" || !view.isConnected) return;
      const a = document.activeElement; if (a && a !== document.body && !body.contains(a)) return;
      if (e.key === "ArrowRight") setLeaf(leaf + 1); if (e.key === "ArrowLeft") setLeaf(leaf - 1);
    };
    document.addEventListener("keydown", keys);
    win.onClose(() => { cancelAnimationFrame(raf); ro.disconnect(); clearInterval(clock); document.removeEventListener("keydown", keys); });

    $(".wd-spin", body).onclick = (e) => { spin = !spin; e.currentTarget.setAttribute("aria-pressed", spin); sound.click(); };
    $(".wd-routes", body).onclick = (e) => { routes = !routes; e.currentTarget.setAttribute("aria-pressed", routes); sound.click(); };
    $(".wd-edit", body).onclick = (e) => {
      edit = !edit; e.currentTarget.setAttribute("aria-pressed", edit); sound.click();
      if (edit) { stopSpin(); toast("Click countries to mark them as visited.", "Edit mode", "info"); }
    };

    /* ---------- statistics ---------- */
    const stats = () => {
      const list = allVisited(), conts = new Set(list.map((n) => meta(n).cont).filter((c) => c !== "World"));
      if (W.home) conts.add(meta(W.home).cont);
      const far = list.reduce((a, n) => ((km(n) || 0) > (km(a) || 0) ? n : a), list[0]);
      const total = list.reduce((s, n) => s + (km(n) || 0), 0);
      return [
        [list.length, "Countries visited"], [`${((list.length / 195) * 100).toFixed(1)}%`, "Of the world's 195 countries"],
        [conts.size, "Continents"], [far ? disp(far) : "—", far ? `Furthest · ${fmtKm(far)}` : "Furthest away"],
        [`${Math.round(total / 1000).toLocaleString("en-US")}k`, "Km of routes from home"], [bucket.filter((b) => !b.done).length, "Bucket list to go"],
      ];
    };

    /* ---------- atlas side panel ---------- */
    const renderSide = () => {
      const list = allVisited();
      side.innerHTML = `
        <div class="ws-stats">${stats().map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
        <h4>Favourite countries</h4>
        <ol class="ws-rank">${(W.countryRanking || []).map((c, i) => { const n = norm(c); return `<li><button data-n="${esc(n)}"><span class="no">0${i + 1}</span>${flag(n)}<b>${h(c)}</b></button></li>`; }).join("")}</ol>
        <h4>Favourite cities <button class="ws-more" data-go="cities">Watch →</button></h4>
        <ol class="ws-rank">${(W.cityRanking || []).map((c, i) => { const n = CITY[t(c, "")]?.country; return `<li><button data-go="cities"><span class="no">0${i + 1}</span>${n ? flag(n) : ""}<b>${h(c)}</b></button></li>`; }).join("")}</ol>
        <h4>The archive · ${list.length}</h4>
        ${list.length ? `<ul class="ws-list">${list.map((n) => `<li><button data-n="${esc(n)}">${flag(n)}<b>${esc(disp(n))}</b><span>${esc(dataVisited.get(n)?.year || (local.has(n) ? "marked locally" : meta(n).cont))}</span></button></li>`).join("")}</ul>`
          : `<p class="ws-empty">No countries yet. Add them to <code>world.visited</code> in data/content.js.</p>`}`;
      $$("button[data-n]", side).forEach((b) => (b.onclick = () => { flyTo(b.dataset.n); showInfo(b.dataset.n); }));
      $$("[data-go]", side).forEach((b) => (b.onclick = () => go(b.dataset.go)));
    };

    /* ---------- country profile ---------- */
    let profList = [];
    const openProfile = (n) => {
      profList = [...(W.home ? [W.home] : []), ...allVisited()];
      const v = dataVisited.get(n) || {}, m = meta(n), home = n === W.home, rank = countryRank.indexOf(n);
      const cities = Object.entries(CITY).filter(([, c]) => c.country === n).map(([k]) => k).filter((k) => cityRank.includes(k));
      const pics = [...(v.photo ? [v.photo] : []), ...(v.photos || [])];
      const i = profList.indexOf(n), prev = profList[(i - 1 + profList.length) % profList.length], next = profList[(i + 1) % profList.length];
      prof.innerHTML = `
        <div class="wp-card">
          <button class="wp-x" aria-label="Close profile">✕</button>
          <div class="wp-hero">${photo(pics[0], m.pal, `Cover photo · ${disp(n)}`, "", n)}
            <div class="wp-ht">${flag(n, "big")}<small>${esc(m.cont)} · ${home ? "Home country" : local.has(n) && !dataVisited.has(n) ? "Marked locally" : "Visited"}</small><h2>${esc(disp(n))}</h2></div>
          </div>
          <div class="wp-body">
            <dl class="wp-facts">
              <div><dt>${home ? "Status" : "Visited"}</dt><dd>${v.dates ? esc(v.dates) : v.year ? esc(v.year) : home ? "Home base" : PH("Dates to be added")}</dd></div>
              <div><dt>Rating</dt><dd>${stars(v.rating)}</dd></div>
              <div><dt>From home</dt><dd>${home ? "0 km" : fmtKm(n)}</dd></div>
              <div><dt>Ranking</dt><dd>${rank >= 0 ? `#${rank + 1} favourite country` : "—"}</dd></div>
            </dl>
            <blockquote class="wp-mem">${v.memory ? h(v.memory) : PH("A memory from this trip goes here")}</blockquote>
            ${cities.length ? `<div class="wp-cities">${cities.map((c) => `<button data-go="cities"><span>#${cityRank.indexOf(c) + 1} favourite city</span><b>${esc(c)}</b></button>`).join("")}</div>` : ""}
            <h4>Photos</h4>
            <div class="wp-gal">${[1, 2, 3].map((k) => photo(pics[k], [m.pal[1], m.pal[0]], `Photo ${k}`)).join("")}</div>
            <div class="wp-nav">
              <button data-to="${esc(prev)}">← ${esc(disp(prev))}</button>
              <button class="wp-globe">Show on globe</button>
              <button data-to="${esc(next)}">${esc(disp(next))} →</button>
            </div>
          </div>
        </div>`;
      prof.hidden = false; prof.classList.remove("in"); void prof.offsetWidth; prof.classList.add("in");
      $(".wp-x", prof).onclick = closeProfile;
      $$("[data-to]", prof).forEach((b) => (b.onclick = () => { sound.click(); openProfile(b.dataset.to); }));
      $(".wp-globe", prof).onclick = () => { go("atlas"); flyTo(n); showInfo(n); };
      $$("[data-go]", prof).forEach((b) => (b.onclick = () => go("cities")));
      hydrate(prof); sound.whoosh();
    };
    const closeProfile = () => { prof.hidden = true; prof.innerHTML = ""; };
    prof.addEventListener("click", (e) => { if (e.target === prof) closeProfile(); });

    /* ---------- views ---------- */
    const reveal = () => {
      const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && x.target.classList.add("seen")), { root: view, threshold: 0.15 });
      $$(".rv", view).forEach((el) => io.observe(el));
    };
    const ordered = () => { const list = allVisited(); return [...countryRank.filter((n) => list.includes(n)), ...list.filter((n) => !countryRank.includes(n))]; };
    const VIEWS = {
      atlas: { label: "Atlas" },
      destinations: {
        label: "Destinations",
        html: () => `<div class="wv-head"><small>Chapter 01</small><h2>Destinations</h2><p>${allVisited().length} countries, collected one trip at a time. Open a country for its profile.</p></div>
          <div class="wdst">${ordered().map((n, i) => { const v = dataVisited.get(n) || {}, m = meta(n), r = countryRank.indexOf(n);
            return `<button class="wdst-c rv ${i === 0 ? "wide" : ""}" data-n="${esc(n)}" style="--d:${(i % 6) * 60}ms">
              ${photo(v.photo || v.photos?.[0], m.pal, "Photo placeholder", "", n)}
              <div class="wdst-t">${flag(n)}${r >= 0 ? `<span class="badge">#${r + 1} favourite</span>` : ""}<b>${esc(disp(n))}</b>
              <small>${esc(m.cont)} · ${v.year ? esc(v.year) : "Year to be added"}</small>${v.rating ? stars(v.rating) : ""}</div></button>`; }).join("")}</div>`,
        bind: () => $$(".wdst-c", view).forEach((b) => (b.onclick = () => openProfile(b.dataset.n))),
      },
      cities: {
        label: "Top cities",
        html: () => `<div class="cn">
          <div class="cn-intro"><small>Chapter 02 · Feature presentation</small><h2>Three cities</h2><p>${esc(D.name || "Thomas")}'s favourite cities, ranked.</p><span class="cn-scroll">Scroll ↓</span></div>
          ${cityRank.map((c, i) => { const m = CITY[c] || { pal: ["#1b1b1b", "#777"] }, x = (W.cities || {})[c] || {};
            const ll = m.ll ? `${Math.abs(m.ll[1]).toFixed(2)}° ${m.ll[1] >= 0 ? "N" : "S"} · ${Math.abs(m.ll[0]).toFixed(2)}° ${m.ll[0] >= 0 ? "E" : "W"}` : "";
            return `<article class="cn-scene rv ${i % 2 ? "alt" : ""}" style="--a:${m.pal[0]};--b:${m.pal[1]}">
              <div class="cn-photo">${photo(x.photo, m.pal, `${c} · cinematic photo placeholder`, "", c)}</div>
              <div class="cn-bars"></div>
              <div class="cn-copy">
                <span class="cn-no">No. 0${i + 1}</span>
                <h3>${esc(c)}</h3>
                <p class="cn-meta">${m.country ? `${flag(m.country)}<span>${esc(disp(m.country))}</span>` : ""}${ll ? `<span>${ll}</span>` : ""}${m.tz ? `<span><time data-tz="${m.tz}"></time> local time</span>` : ""}</p>
                <p class="cn-story">${x.story ? h(x.story) : PH(`Your story about ${c} goes here`)}</p>
                ${m.country ? `<button class="cn-open" data-n="${esc(m.country)}">Open ${esc(disp(m.country))} profile →</button>` : ""}
              </div></article>`; }).join("")}
          <div class="cn-end">— Fin —</div></div>`,
        bind: () => {
          const tick = () => $$("time[data-tz]", view).forEach((el) => (el.textContent = new Date().toLocaleTimeString("en-GB", { timeZone: el.dataset.tz, hour: "2-digit", minute: "2-digit" })));
          tick(); clock = setInterval(tick, 15000);
          $$(".cn-open", view).forEach((b) => (b.onclick = () => openProfile(b.dataset.n)));
        },
      },
      passport: { label: "Passport", html: () => passportHTML(), bind: () => bindPassport() },
      bucket: {
        label: "Bucket list",
        html: () => `<div class="wv-head"><small>Chapter 03</small><h2>Still to come</h2><p>The next stamps in the passport.</p></div>
          <div class="wbl">${bucket.map((b, i) => { const n = norm(b.place), m = meta(n);
            return `<article class="wbl-c rv ${b.done ? "done" : ""}" style="--d:${i * 90}ms">
              ${photo(b.photo, m.pal, `${t(b.place)} · photo placeholder`, "", n)}
              <div class="wbl-t"><span class="wbl-no">0${i + 1}</span>${flag(n)}<h3>${h(b.place)}</h3><p>${h(b.why)}</p>
              <small>${km(n) ? `${fmtKm(n)} from home · ` : ""}${b.done ? "Done ✓" : "Not yet visited"}</small></div></article>`; }).join("")}</div>`,
      },
      journal: {
        label: "Journal",
        html: () => `<div class="wv-head"><small>Chapter 04</small><h2>Journal</h2><p>Travel photos from the road.</p></div>
          <div class="wjr">${(W.photos || []).map((p, i) => `<figure class="rv" style="--d:${i * 80}ms;--r:${[-2.5, 1.8, -1, 2.2][i % 4]}deg">${photo(p.photo, ["#3a3328", "#8b7355"], t(p.caption, "Travel photo"))}<figcaption>${h(p.caption)}<small>${h(p.place)}</small></figcaption></figure>`).join("")}</div>`,
      },
    };

    /* ---------- passport ---------- */
    const stamps = store.get("world.stamps", []);
    const STAMP_COLS = ["#a3121c", "#1d4ed8", "#047857", "#6d28d9", "#a16207", "#be185d"];
    const stampSVG = (n, i) => {
      const c = STAMP_COLS[i % STAMP_COLS.length], shape = i % 3, yr = dataVisited.get(n)?.year || "", nm = disp(n).toUpperCase();
      const frame = shape === 0 ? `<circle cx="60" cy="60" r="54" fill="none" stroke="${c}" stroke-width="4"/><circle cx="60" cy="60" r="44" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="3 3"/>`
        : shape === 1 ? `<rect x="8" y="22" width="104" height="76" rx="8" fill="none" stroke="${c}" stroke-width="4"/><rect x="16" y="30" width="88" height="60" rx="4" fill="none" stroke="${c}" stroke-width="1.5"/>`
        : `<path d="M60 6 L112 60 L60 114 L8 60Z" fill="none" stroke="${c}" stroke-width="4"/>`;
      return `<svg viewBox="0 0 120 120" class="stamp" style="--r:${((i * 37) % 30) - 15}deg">${frame}
        <text x="60" y="58" text-anchor="middle" font-family="Playfair Display,serif" font-weight="700" font-size="${nm.length > 12 ? 9 : 12}" fill="${c}">${esc(nm)}</text>
        <text x="60" y="76" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="10.5" fill="${c}">${yr ? "ADMITTED " + esc(yr) : "ADMITTED"}</text></svg>`;
    };
    let leaf = 0, leaves = 0;
    const passportHTML = () => {
      const list = allVisited(), per = 6, pages = [], nm = esc(D.name || "Thomas");
      for (let i = 0; i < Math.max(list.length, 1); i += per) pages.push(list.slice(i, i + per));
      const pg = (inner, cls = "", no = "") => `<div class="pb-pg ${cls}">${inner}${no ? `<span class="pb-no">${no}</span>` : ""}</div>`;
      const emb = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="2.5"/><ellipse cx="50" cy="50" rx="15" ry="34" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 50h68M22 32h56M22 68h56" stroke="currentColor" stroke-width="2"/></svg>`;
      const faces = [
        pg(`<span class="pb-t0">${nm}.exe</span><div class="pb-emb">${emb}</div><b class="pb-t1">Passport</b><span class="pb-t2">Personal travel archive</span><span class="pb-chip"></span>`, "pb-cover"),
        pg(`<div class="pb-guil"></div><p class="pb-note">This passport records the countries ${nm} has visited. Each visited country can be stamped once.</p><p class="pb-note sm">Turn the page with the arrows, or click a page corner.</p>`, "pb-in"),
        pg(`<h5>Holder</h5><div class="pb-data">
            <div class="pb-ph">${D.about?.photo ? `<img src="${esc(D.about.photo)}" alt="">` : "<span>Photo</span>"}</div>
            <dl><dt>Name</dt><dd>${nm}</dd><dt>Home country</dt><dd>${esc(disp(W.home || "—"))}</dd>
            <dt>Roots</dt><dd>${esc(t(D.about?.origin, "—"))}</dd><dt>Countries</dt><dd>${list.length}</dd><dt>Stamps</dt><dd class="pb-sc">${stamps.filter((s) => list.includes(s)).length} / ${list.length}</dd></dl></div>
            <div class="pb-mrz">P&lt;THOMAS&lt;EXE&lt;&lt;TRAVEL&lt;ARCHIVE&lt;&lt;&lt;&lt;&lt;&lt;<br>${String(list.length).padStart(2, "0")}&lt;COUNTRIES&lt;&lt;${String(bucket.length).padStart(2, "0")}&lt;TO&lt;GO&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>`, "pb-paper", "1"),
        ...pages.map((p, k) => pg(`<h5>Visas · Entries</h5><div class="pb-slots">${p.map((n) => { const i = list.indexOf(n);
          return `<button class="pp-slot ${stamps.includes(n) ? "got" : ""}" data-n="${esc(n)}" aria-label="Stamp ${esc(disp(n))}">${stamps.includes(n) ? stampSVG(n, i) : `<span>${esc(disp(n))}</span>`}</button>`; }).join("")}</div>
          ${k === 0 ? `<p class="pb-help">Click an empty slot to stamp it.</p>` : ""}`, "pb-paper", String(k + 2))),
      ];
      if (faces.length % 2) faces.push(pg(`<h5>Notes</h5><div class="pb-lines"></div>`, "pb-paper", String(faces.length - 1)));
      faces.push(pg(`<div class="pb-guil"></div>`, "pb-in"), pg(`<div class="pb-emb sm">${emb}</div>`, "pb-cover pb-back"));
      leaves = faces.length / 2; leaf = Math.min(leaf, leaves);
      let out = "";
      for (let i = 0; i < leaves; i++) out += `<div class="pb-leaf" data-i="${i}"><div class="pb-face front">${faces[i * 2]}<button class="pb-corner" aria-label="Next page"></button></div><div class="pb-face back">${faces[i * 2 + 1]}<button class="pb-corner l" aria-label="Previous page"></button></div></div>`;
      return `<div class="wv-head c"><small>Chapter 05</small><h2>Passport</h2></div>
        <div class="pb-stage"><div class="pb">${out}</div></div>
        <div class="pb-ctrl"><button class="pb-prev" aria-label="Previous page">←</button><span class="pb-pos"></span><button class="pb-next" aria-label="Next page">→</button></div>`;
    };
    const setLeaf = (k, quiet) => {
      const prevLeaf = leaf; leaf = Math.max(0, Math.min(leaves, k));
      const book = $(".pb", view); if (!book) return;
      book.classList.toggle("closed", leaf === 0); book.classList.toggle("ended", leaf === leaves);
      $$(".pb-leaf", view).forEach((el, i) => {
        const f = i < leaf; el.classList.toggle("flip", f);
        const moving = (i === prevLeaf && leaf > prevLeaf) || (i === leaf && leaf < prevLeaf);
        el.style.zIndex = moving ? leaves + 2 : f ? i + 1 : leaves - i;
      });
      $(".pb-pos", view).textContent = leaf === 0 ? "Cover" : leaf === leaves ? "Back cover" : `Spread ${leaf} of ${leaves - 1}`;
      if (!quiet && leaf !== prevLeaf) sound.whoosh();
    };
    const bindPassport = () => {
      setLeaf(leaf, true);
      $(".pb-prev", view).onclick = () => setLeaf(leaf - 1);
      $(".pb-next", view).onclick = () => setLeaf(leaf + 1);
      $$(".pb-corner", view).forEach((b) => (b.onclick = () => setLeaf(leaf + (b.classList.contains("l") ? -1 : 1))));
      $$(".pp-slot:not(.got)", view).forEach((b) => (b.onclick = (e) => {
        e.stopPropagation(); const n = b.dataset.n; if (stamps.includes(n)) return;
        stamps.push(n); store.set("world.stamps", stamps); sound.stamp(); unlock("stamp");
        b.classList.add("got", "thud"); b.innerHTML = stampSVG(n, allVisited().indexOf(n)); b.onclick = null;
        const list = allVisited(); $(".pb-sc", view).textContent = `${stamps.filter((s) => list.includes(s)).length} / ${list.length}`;
      }));
    };

    /* ---------- navigation ---------- */
    const nav = $(".wd-nav", body);
    nav.innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button role="tab" data-v="${k}">${v.label}</button>`).join("");
    const go = (k) => {
      curView = k; clearInterval(clock); closeProfile();
      $$("button", nav).forEach((b) => b.setAttribute("aria-selected", b.dataset.v === k));
      atlas.hidden = k !== "atlas"; view.hidden = k === "atlas";
      if (k === "atlas") { renderSide(); requestAnimationFrame(resize); return; }
      view.className = `wd-view v-${k}`; view.innerHTML = VIEWS[k].html(); view.scrollTop = 0;
      VIEWS[k].bind?.(); reveal(); hydrate(view);
    };
    $$("button", nav).forEach((b) => (b.onclick = () => { sound.click(); go(b.dataset.v); }));
    const refresh = () => { $(".wd-count", body).textContent = allVisited().length; if (curView === "atlas") renderSide(); };
    refresh(); go("atlas");
  },
});
