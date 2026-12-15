/* 6. MEMORIES — corkboard of polaroids, albums, film strip, timeline */
OS.register({
  id: "memories", title: "Memories", sub: "Analogue archive", w: 920, h: 640,
  render(body) {
    const { D, h, t, esc, sound, unlock, store, $, $$ } = OS;
    const M = D.memories || {};
    const pol = M.polaroids || [];
    const img = (src, label = "Photo") => src ? `<img src="${esc(src)}" alt="" loading="lazy" draggable="false">` : `<div class="ph-img"><svg viewBox="0 0 24 24"><path d="M4 7h3l2-2h6l2 2h3v12H4z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>${esc(label)}</span></div>`;
    const SHEET = ["1495121553079-4c61bcce1894", "1469854523086-cc02fe5d8800", "1478720568477-152d9b164e26", "1461360228754-6e81c478b882", "1512058564366-18510be2db19", "1517604931442-7e0c8ed2963c", "1503220317375-aaad61436b1b", "1508009603885-50cf7c579365", "1496442226666-8d4d0e62e6e9", "1517438322307-e67111335449", "1455390582262-044cdead277a", "1516035069371-29a1b244cc32"].map((i) => `https://images.unsplash.com/photo-${i}?w=520&q=70&auto=format&fit=crop`);
    const MARK = { 1: "circle", 4: "cross", 8: "tick", 10: "crop" };
    const stock = (i) => SHEET[(i * 5 + 1) % SHEET.length];
    body.innerHTML = `<div class="me">
      <header class="me-hero"><small class="me-k">Contact sheet — Roll 24 — Analogue archive</small><h1 class="split">Memories</h1><span class="me-note n1">keep these ↓</span></header>
      <div class="me-sheet">${SHEET.map((s, i) => `<figure class="rv ${MARK[i] || ""}" style="--d:${i * 0.04}s"><img src="${s}" alt="" loading="lazy"><figcaption>${i + 1}${i % 2 ? "A" : ""}</figcaption></figure>`).join("")}</div>
      <p class="me-cap"><span>Thomas — personal archive. Friends, family, travel and the long in-between.</span><span class="me-note n2">the good one!</span></p>
      <nav class="me-tabs"></nav><div class="me-panel"></div></div>`;
    const pos = store.get("me.pos", {});
    const TABS = {
      Board: () => `<div class="me-board">${pol.map((p, i) => {
        const ps = pos[i] || { x: 4 + (i % 3) * 31 + (i % 2) * 3, y: 4 + Math.floor(i / 3) * 46, r: ((i * 53) % 16) - 8 };
        return `<div class="me-pol" data-i="${i}" style="left:${ps.x}%;top:${ps.y}%;--r:${ps.r}deg;--d:${i * 0.25}s" tabindex="0" role="button" aria-label="Polaroid: ${esc(t(p.caption))}. Click to flip.">
          <div class="pin"></div>
          <div class="in"><div class="front">${img(p.photo || stock(i))}<p>${h(p.caption)}</p></div>
          <div class="back"><p>${h(p.date)}</p>${i === pol.length - 1 ? `<span class="frag">fragment 2/3: <b>MAS</b></span>` : `<span>${h(p.caption)}</span>`}</div></div></div>`;
      }).join("")}</div><p class="me-hint">Drag polaroids around. Click one to flip it.</p>`,
      Albums: () => `<div class="me-albums">${(M.albums || []).map((a, i) => `<button class="me-album" data-i="${i}" style="--i:${i}"><div class="cover"><span>${h(a.title)}</span></div><small>${a.photos.length} photos</small></button>`).join("")}</div><div class="me-open"></div>`,
      "Film strip": () => {
        const all = [...pol.map((p, i) => ({ src: p.photo || stock(i), c: p.caption })), ...(M.albums || []).flatMap((a) => a.photos.map((src) => ({ src, c: a.title })))];
        return `<div class="me-strip-wrap"><button class="me-prev" aria-label="Previous">‹</button><div class="me-strip">${all.map((f, i) => `<figure>${img(f.src, "Frame " + (i + 1))}<figcaption>${String(i + 1).padStart(2, "0")}A · ${esc(t(f.c, ""))}</figcaption></figure>`).join("")}</div><button class="me-next" aria-label="Next">›</button></div>`;
      },
      Timeline: () => `<ol class="me-tl">${(M.timeline || []).map((m, i) => `<li style="--i:${i}"><div class="yr">${h(m.year)}</div><div class="dot"></div><div class="card"><h3>${h(m.title)}</h3><p>${h(m.text)}</p></div></li>`).join("")}</ol>`,
    };
    const tabs = $(".me-tabs", body), panel = $(".me-panel", body);
    const show = (k) => {
      $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === k));
      panel.innerHTML = TABS[k](); panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in");
      if (k === "Board") bindBoard();
      if (k === "Albums") $$(".me-album", panel).forEach((b) => (b.onclick = () => {
        const a = M.albums[b.dataset.i]; sound.whoosh();
        $(".me-open", panel).innerHTML = `<div class="me-book"><h3>${h(a.title)}</h3><div class="pages">${a.photos.map((p, i) => `<figure style="--r:${(i % 2 ? 2 : -2)}deg">${img(p)}</figure>`).join("")}</div></div>`;
        $(".me-open", panel).scrollIntoView({ behavior: "smooth", block: "nearest" });
      }));
      if (k === "Film strip") {
        const s = $(".me-strip", panel), stepBy = (d) => s.scrollBy({ left: d * (s.firstElementChild?.offsetWidth + 14 || 200), behavior: "smooth" });
        $(".me-prev", panel).onclick = () => { sound.shutter(); stepBy(-1); };
        $(".me-next", panel).onclick = () => { sound.shutter(); stepBy(1); };
        s.tabIndex = 0; s.onkeydown = (e) => { if (e.key === "ArrowRight") stepBy(1); if (e.key === "ArrowLeft") stepBy(-1); };
      }
    };
    const bindBoard = () => {
      const board = $(".me-board", panel);
      $$(".me-pol", board).forEach((el) => {
        el.addEventListener("pointerdown", (e) => {
          const r = board.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop; let moved = false;
          el.setPointerCapture(e.pointerId); el.style.zIndex = Date.now() % 100000; el.classList.add("lift");
          const mv = (ev) => { const dx = ev.clientX - sx, dy = ev.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; el.style.left = ((ox + dx) / r.width) * 100 + "%"; el.style.top = ((oy + dy) / r.height) * 100 + "%"; };
          const up = () => {
            el.removeEventListener("pointermove", mv); el.classList.remove("lift");
            if (moved) { pos[el.dataset.i] = { x: parseFloat(el.style.left), y: parseFloat(el.style.top), r: parseFloat(getComputedStyle(el).getPropertyValue("--r")) }; store.set("me.pos", pos); }
            else flip(el);
          };
          el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up, { once: true });
        });
        el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(el); } };
      });
    };
    const flip = (el) => { el.classList.toggle("flip"); sound.shutter(); unlock("polaroid"); };
    tabs.innerHTML = Object.keys(TABS).map((k) => `<button data-t="${k}">${k}</button>`).join("");
    $$("button", tabs).forEach((b) => (b.onclick = () => { sound.click(); show(b.dataset.t); }));
    show("Board");
  },
});
