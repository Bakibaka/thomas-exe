/* 5. THE CINEMA — curtains, marquee, rankings, watchlist, random pick */
OS.register({
  id: "cinema", title: "The Cinema", sub: "Now showing", w: 900, h: 620,
  render(body, win) {
    const { D, h, t, esc, store, sound, unlock, rand, $, $$ } = OS;
    const C = D.cinema || {};
    const rating = (r, max = 10) => r === null || r === undefined ? `<span class="ph">rating</span>` : `<span class="ci-rt"><b>${esc(r)}</b>/${max}</span>`;
    const img = (src) => (src ? ` style="background-image:url('${esc(src)}')!important"` : "");
    body.innerHTML = `
      <div class="ci">
        <div class="ci-show">
          <div class="ci-dim"></div>
          <div class="ci-curt l"></div><div class="ci-curt r"></div>
          <div class="ci-valance"></div>
        </div>
        <header class="ci-marquee">
          <div class="ci-bulbs" aria-hidden="true">${"<i></i>".repeat(28)}</div>
          <small>Thomas presents</small>
          <h1>The Cinema</h1>
          <div class="ci-bulbs" aria-hidden="true">${"<i></i>".repeat(28)}</div>
        </header>
        <nav class="ci-tabs"></nav>
        <div class="ci-panel"></div>
      </div>`;
    // Opening: lights dim, curtains part
    const show = $(".ci-show", body);
    sound.noise(1.6, 0.15, 400);
    setTimeout(() => show.classList.add("open"), 900);
    setTimeout(() => { show.classList.add("gone"); unlock("curtain"); }, 3000);
    setTimeout(() => show.remove(), 3600);

    const pool = () => { const r = C.recommendations?.length ? C.recommendations : [...(C.films || []).map((f) => f.title), ...(C.series || []).map((s) => s.title)]; return r.map((x) => t(x)); };

    const TABS = {
      "Top films": () => `<ol class="ci-films">${(C.films || []).map((f, i) => `
        <li class="ci-ticket" style="--i:${i}"><div class="ci-stub${f.poster ? " has-img" : ""}"${img(f.poster)}><small>No.</small><b>${i + 1}</b></div>
          <div class="ci-body"><h3>${h(f.title)} ${f.year ? `<small>(${esc(f.year)})</small>` : ""}</h3><div class="ci-meta">${h(f.genre)} · ${rating(f.rating)}</div><p>${h(f.review)}</p></div></li>`).join("")}</ol>`,
      Series: () => `<div class="ci-series">${(C.series || []).map((s, i) => `
        <article class="ci-tv"><div class="ci-scr${s.poster ? " has-img" : ""}"${img(s.poster)}><span>${i + 1}</span></div><div><h3>${h(s.title)}</h3><div class="ci-meta">${s.seasons ? esc(s.seasons) + " seasons · " : ""}${rating(s.rating)}</div><p>${h(s.review)}</p></div></article>`).join("")}</div>`,
      Characters: () => `<div class="ci-chars">${(C.characters || []).map((c) => `<figure class="ci-char${c.photo ? " has-img" : ""}">${c.photo ? `<img class="ci-face" src="${esc(c.photo)}" alt="${esc(t(c.name))}" loading="lazy">` : ""}<blockquote>“${h(c.quote)}”</blockquote><figcaption><b>${h(c.name)}</b><span>${h(c.from)}</span></figcaption></figure>`).join("")}</div>`,
      Watchlist: () => {
        const seen = store.get("ci.seen", {});
        return `<ul class="ci-watch">${(C.watchlist || []).map((w, i) => `<li><button class="${seen[i] ? "seen" : ""}" data-i="${i}"><span class="ck"></span>${h(w)}</button></li>`).join("")}</ul><p class="ci-note">Tick off what you've seen (saved in this browser).</p>`;
      },
      "Roll the reel": () => `<div class="ci-slot"><div class="ci-window"><div class="ci-strip"></div></div><button class="ci-roll">Roll the reel</button><p class="ci-pick" aria-live="polite"></p><div class="ci-clip"></div></div>`,
    };
    const tabs = $(".ci-tabs", body), panel = $(".ci-panel", body);
    const go = (k) => {
      $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === k));
      panel.innerHTML = TABS[k](); panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in");
      $$(".ci-watch button", panel).forEach((b) => (b.onclick = () => { const s = store.get("ci.seen", {}); s[b.dataset.i] = !s[b.dataset.i]; store.set("ci.seen", s); b.classList.toggle("seen"); sound.click(); }));
      const roll = $(".ci-roll", panel);
      if (roll) {
        const strip = $(".ci-strip", panel);
        const fill = (arr) => (strip.innerHTML = arr.map((x) => `<div>${esc(x)}</div>`).join(""));
        fill([pool()[0] || "Add films"]);
        // After landing: play the official trailer of the pick (YouTube, privacy-enhanced embed)
        const showClip = (title) => {
          const it = [...(C.films || []), ...(C.series || [])].find((x) => t(x.title) === title);
          const box = $(".ci-clip", panel);
          if (!it || !it.trailer || !box) return;
          box.innerHTML = `<div class="ci-clip-frame"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.trailer)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(title)} trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
          box.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };
        roll.onclick = () => {
          const p = pool(); if (!p.length) return;
          const seq = Array.from({ length: 24 }, () => rand(p)); const pick = seq[seq.length - 1];
          fill(seq); strip.style.transition = "none"; strip.style.transform = "translateY(0)"; void strip.offsetWidth;
          strip.style.transition = "transform 2.2s cubic-bezier(.15,.8,.2,1)"; strip.style.transform = `translateY(-${(seq.length - 1) * 64}px)`;
          let n = 0; const tk = setInterval(() => { sound.key(); if (++n > 18) clearInterval(tk); }, 100);
          roll.disabled = true; $(".ci-pick", panel).textContent = ""; $(".ci-clip", panel).innerHTML = "";
          setTimeout(() => { roll.disabled = false; sound.bell(); unlock("reel"); $(".ci-pick", panel).innerHTML = `Tonight's feature: <b>${esc(pick)}</b>`; showClip(pick); }, 2300);
        };
      }
    };
    tabs.innerHTML = Object.keys(TABS).map((k) => `<button data-t="${k}">${k}</button>`).join("");
    $$("button", tabs).forEach((b) => (b.onclick = () => { sound.click(); go(b.dataset.t); }));
    go("Top films");
  },
});
