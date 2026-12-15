/* 3. FOOD ARCHIVES — Asian street-food editorial */
OS.register({
  id: "food", title: "Food Archives", sub: "Eaten, rated, remembered", w: 860, h: 620,
  render(body) {
    const { D, h, esc, store, sound, unlock, $, $$ } = OS;
    const F = D.food || {};
    const stars = (r) => {
      if (r === null || r === undefined) return `<span class="ph">rating</span>`;
      return `<span class="fa-stars" aria-label="${r} out of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${r >= i ? "f" : r >= i - 0.5 ? "h" : ""}"></i>`).join("")}</span>`;
    };
    const ticks = store.get("food.ticks", {});
    body.innerHTML = `
      <div class="fa">
        <header class="fa-hero">
          <div class="fa-lanterns" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => `<span style="--i:${i}"></span>`).join("")}</div>
          <div class="fa-sign"><span class="fa-cjk">美食档案</span><h1>Food<br>Archives</h1></div>
          <div class="fa-steam" aria-hidden="true"><i></i><i></i><i></i></div>
          <p class="fa-dek">An ongoing record of everything worth eating twice. Open late. Cash and card. No reservations.</p>
          <button class="fa-bell" aria-label="Ring the order bell"><svg viewBox="0 0 48 48"><path d="M8 36h32M24 10v4M12 34a12 12 0 0 1 24 0" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="9" r="2.5" fill="currentColor"/></svg><span>Order up!</span></button>
        </header>
        <nav class="fa-tabs"></nav>
        <div class="fa-panel"></div>
      </div>`;
    const TABS = {
      Menu: () => `
        <div class="fa-menu">
          <div class="fa-board">${(F.dishes || []).map((d, i) => `
            <article class="fa-dish" style="--i:${i}"><div class="fa-no">${String(i + 1).padStart(2, "0")}</div>
              <div><h3>${h(d.name)}</h3><small>${h(d.cuisine)}</small><p>${h(d.note)}</p></div></article>`).join("")}</div>
          <aside class="fa-cuisines"><h4>House favourites</h4><ol>${(F.cuisines || []).map((c) => `<li>${h(c)}</li>`).join("")}</ol>
            ${F.obsessions ? `<h4 class="fa-obs">Current obsessions</h4><ul>${F.obsessions.map((o) => `<li>${h(o)}</li>`).join("")}</ul>` : ""}</aside>
          ${F.specialMention ? `<article class="fa-special"><small>Special mention</small><h3>${h(F.specialMention.name)}</h3><p>${h(F.specialMention.note)}</p></article>` : ""}
        </div>${F.outro ? `<p class="fa-note">${h(F.outro)}</p>` : ""}`,
      Reviews: () => `<div class="fa-receipts">${(F.reviews || []).map((r, i) => `
        <article class="fa-receipt" style="--r:${(i % 2 ? 1 : -1) * (1 + i)}deg">
          <header><b>${h(r.place)}</b><small>${h(r.city)}</small></header>
          <div class="fa-line"><span>Ordered</span><span>${h(r.order)}</span></div>
          ${r.price ? `<div class="fa-line"><span>Price</span><span>${h(r.price)}</span></div>` : ""}
          <div class="fa-line tot"><span>Rating</span>${stars(r.rating)}</div>
          <p>${h(r.verdict)}</p>
          <footer>*** THANK YOU, COME AGAIN ***</footer>
        </article>`).join("")}</div>`,
      Rankings: () => `<ol class="fa-rank">${(F.dishes || []).map((d, i) => `<li><span class="n">${i + 1}</span><b>${h(d.name)}</b><span class="c">${h(d.cuisine)}</span></li>`).join("")}</ol>
        <p class="fa-note">Ranking follows the order of <code>food.dishes</code> in data/content.js.</p>`,
      "Bucket list": () => `<div class="fa-tickets">${(F.bucketList || []).map((b, i) => {
        const on = b.done || ticks[i];
        return `<button class="fa-ticket ${on ? "done" : ""}" data-i="${i}"><small>Order #${String(i + 101)}</small><b>${h(b.dish)}</b><span>${h(b.where)}</span><i>${on ? "Served" : "Pending"}</i></button>`;
      }).join("")}</div><p class="fa-note">Tap a ticket to mark it served (saved in this browser).</p>`,
    };
    const tabs = $(".fa-tabs", body), panel = $(".fa-panel", body);
    const show = (k) => {
      $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === k));
      panel.innerHTML = TABS[k](); panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in");
      $$(".fa-ticket", panel).forEach((b) => (b.onclick = () => { ticks[b.dataset.i] = !ticks[b.dataset.i]; store.set("food.ticks", ticks); sound.stamp(); show(k); }));
    };
    tabs.innerHTML = Object.keys(TABS).map((k) => `<button data-t="${k}">${k}</button>`).join("");
    $$("button", tabs).forEach((b) => (b.onclick = () => { sound.click(); show(b.dataset.t); }));
    $(".fa-bell", body).onclick = (e) => { sound.bell(); unlock("order"); const b = e.currentTarget; b.classList.remove("ring"); void b.offsetWidth; b.classList.add("ring"); };
    show("Menu");
  },
});
