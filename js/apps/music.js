/* 4. IN ROTATION — vinyl player, crate, moods. Generates its own lo-fi loop with WebAudio (no audio files). */
OS.register({
  id: "music", title: "In Rotation", sub: "Now spinning", w: 920, h: 600,
  render(body, win) {
    const { D, h, t, esc, sound, unlock, settings, store, $, $$ } = OS;
    const M = D.music || {};
    const recs = M.records || [];
    let cur = 0, playing = false, rpm = 33, vibe = "chill", mood = false, audio = null;
    const player = new Audio(); player.preload = "auto"; /* one reusable element, unlocked inside the click so Safari/iOS allow playback */

    body.innerHTML = `
      <header class="mu-hero"><div class="mu-hph" aria-hidden="true"><img data-par=".12" src="${window.TX_IMG?.vinyl || ""}" alt=""></div>
        <div class="mu-htop"><span>Sound archive — ${esc(D.name || "Thomas")}.exe</span><span>Side A · 33⅓ rpm</span></div>
        <h1 class="split">In<br>Rota<br>tion</h1></header>
      <div class="mu">
        <div class="mu-deck">
          <div class="mu-plinth">
            <div class="mu-platter"><div class="mu-vinyl"><div class="mu-label"><span class="mu-lt"></span><span class="mu-la"></span></div></div></div>
            <div class="mu-arm"><div class="mu-arm-base"></div><div class="mu-arm-rod"><div class="mu-head"></div></div></div>
            <div class="mu-ctrl">
              <button class="mu-play" aria-pressed="false"><span>Start</span></button>
              <div class="mu-rpm"><button data-r="33" aria-pressed="true">33</button><button data-r="45" aria-pressed="false">45</button></div>
              <div class="mu-vu"><div class="mu-needle"></div><small>VU</small></div>
            </div>
            <div class="mu-brand">THOMAS · HI-FI · MODEL TX-1</div>
          </div>
          <div class="mu-now"><div class="mu-cover" aria-hidden="true"></div><small>Now on the platter</small><b class="mu-nt"></b><span class="mu-na"></span><em class="mu-fav"></em><p class="mu-snd"></p></div>
        </div>
        <div class="mu-side">
          <nav class="mu-tabs"></nav>
          <div class="mu-panel"></div>
        </div>
      </div>`;

    const vinyl = $(".mu-vinyl", body), arm = $(".mu-arm", body), playBtn = $(".mu-play", body), needle = $(".mu-needle", body);
    const load = (i) => {
      cur = i; const r = recs[i] || {}; const [a, b] = r.colors || ["#e8553e", "#f4d35e"];
      vinyl.style.setProperty("--c1", a); vinyl.style.setProperty("--c2", b);
      $(".mu-lt", body).textContent = t(r.album, "Album"); $(".mu-la", body).textContent = t(r.artist, "Artist");
      $(".mu-nt", body).innerHTML = h(r.album); $(".mu-na", body).innerHTML = `${h(r.artist)}${r.year ? " · " + esc(r.year) : ""}`;
      $(".mu-fav", body).innerHTML = `Favourite track: ${h(r.fav)}`;
      vinyl.classList.remove("drop"); void vinyl.offsetWidth; vinyl.classList.add("drop");
      $$(".mu-sleeve", body).forEach((s) => s.classList.toggle("on", +s.dataset.i === i));
      const cv = $(".mu-cover", body); cv.style.setProperty("--c1", a); cv.style.setProperty("--c2", b); cv.innerHTML = `<em>${h(r.album)}</em>`;
      cover(r).then((u) => { if (u && cur === i) cv.innerHTML = `<img src="${esc(u)}" alt="">`; });
    };
    /* Real album covers: content can set records[].cover; otherwise look up the album's Wikipedia page image. */
    const covers = store.get("mu.covers", {});
    const cover = async (r) => {
      if (r.cover) return r.cover;
      const al = t(r.album, ""), ar = t(r.artist, ""); if (!al) return null;
      if (al in covers) return covers[al];
      const base = al.split("*").join("u").split("$").join("s");
      for (const q of [`${base} (${ar} album)`, `${base} (album)`, base]) {
        try {
          const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`);
          if (!res.ok) continue;
          const j = await res.json();
          if (j.thumbnail?.source && /album|mixtape|EP/i.test(j.description || "")) { covers[al] = j.originalimage?.source || j.thumbnail.source; store.set("mu.covers", covers); return covers[al]; }
        } catch { break; }
      }
      return null;
    };
    const paintCovers = (root) => $$(".art[data-cv]", root).forEach((el) => cover(recs[+el.dataset.cv] || {}).then((u) => { if (u && !el.querySelector("img")) el.insertAdjacentHTML("afterbegin", `<img src="${esc(u)}" alt="">`); }));

    /* ---------- Lo-fi generator ---------- */
    const VIBES = {
      chill: { bpm: 78, chords: [[57, 60, 64, 67], [50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64]], kick: [0, 6, 10], snare: [4, 12], wave: "triangle", cut: 1100 },
      night: { bpm: 88, chords: [[53, 56, 60, 63], [49, 56, 60, 63], [51, 55, 58, 62], [48, 55, 58, 63]], kick: [0, 7, 10], snare: [4, 12], wave: "sawtooth", cut: 700 },
      hype: { bpm: 124, chords: [[45, 52, 57, 60], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], kick: [0, 4, 8, 12], snare: [4, 12], wave: "sawtooth", cut: 1600 },
      sunny: { bpm: 100, chords: [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60]], kick: [0, 8, 10], snare: [4, 12], wave: "triangle", cut: 2200 },
    };
    const mf = (m) => 440 * 2 ** ((m - 69) / 12);
    let timer, step = 0, nextT = 0, analyser, bus;
    /* Real 30s preview of the record's favourite track via the iTunes Search API; falls back to the lo-fi loop. */
    const previews = store.get("mu.prev", {});
    const preview = async (r) => {
      const q = `${t(r.fav, "")} ${t(r.artist, "")}`.trim(); if (!t(r.fav, "")) return null;
      if (q in previews) return previews[q];
      try {
        const j = await new Promise((ok, no) => { /* JSONP: the iTunes API does not reliably send CORS headers */
          const cb = "txIt" + Math.random().toString(36).slice(2), sc = document.createElement("script"), done = (v) => { delete window[cb]; sc.remove(); v ? ok(v) : no(); };
          window[cb] = done; sc.onerror = () => done(); setTimeout(() => window[cb] && done(), 6000);
          sc.src = `https://itunes.apple.com/search?media=music&entity=song&limit=5&callback=${cb}&term=${encodeURIComponent(q)}`; document.head.appendChild(sc);
        });
        const hit = (j.results || []).find((x) => x.previewUrl); previews[q] = hit ? hit.previewUrl : null; store.set("mu.prev", previews); return previews[q];
      } catch { return null; }
    };
    const startAudio = async () => {
      if (!settings.sound) { $(".mu-snd", body).textContent = "Sound is muted. Unmute in the taskbar to hear the record."; return; }
      if (!mood) {
        const i = cur, u = await preview(recs[i] || {});
        if (!playing || cur !== i || mood) return;
        if (u) {
          audio = player; if (audio.src !== u) audio.src = u; audio.currentTime = 0; audio.volume = Math.min(1, sound.vol() * 2);
          audio.playbackRate = rpm === 45 ? 1.36 : 1; audio.preservesPitch = false;
          audio.onended = () => { if (playing) setPlay(false); };
          audio.play().catch(() => { $(".mu-snd", body).textContent = "Your browser blocked autoplay. Press Stop, then Start to hear the record."; });
          $(".mu-snd", body).innerHTML = `Playing a 30-second preview of ${h(recs[i].fav)}. Preview courtesy of Apple Music.`;
          return;
        }
      }
      startLoop();
    };
    const startLoop = () => {
      if (!settings.sound) { $(".mu-snd", body).textContent = "Sound is muted. Unmute in the taskbar to hear the generated loop."; return; }
      const ctx = sound.ctx; if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      $(".mu-snd", body).textContent = "Playing a generated lo-fi loop. Real tracks: add links in data/content.js.";
      bus = ctx.createGain(); bus.gain.value = 0.9; analyser = ctx.createAnalyser(); analyser.fftSize = 256;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
      bus.connect(lp); lp.connect(analyser); analyser.connect(sound.out);
      step = 0; nextT = ctx.currentTime + 0.05;
      const V = () => VIBES[vibe] || VIBES.chill;
      const env = (node, t0, a, d, peak) => { node.gain.setValueAtTime(0, t0); node.gain.linearRampToValueAtTime(peak, t0 + a); node.gain.exponentialRampToValueAtTime(0.0001, t0 + d); };
      const sched = () => {
        const v = V(), spb = 60 / (v.bpm * (rpm === 45 ? 1.36 : 1)) / 4;
        while (nextT < ctx.currentTime + 0.15) {
          const s = step % 16, bar = Math.floor(step / 16) % 4, g = sound.vol();
          if (s === 0) v.chords[bar].forEach((m) => {
            const o = ctx.createOscillator(), a = ctx.createGain(), f = ctx.createBiquadFilter();
            o.type = v.wave; o.frequency.value = mf(m); o.detune.value = (Math.random() - 0.5) * 14;
            f.type = "lowpass"; f.frequency.value = v.cut; env(a, nextT, 0.08, spb * 16, 0.07 * g);
            o.connect(f); f.connect(a); a.connect(bus); o.start(nextT); o.stop(nextT + spb * 16 + 0.1);
          });
          if (s % 4 === 2 || (vibe === "hype" && s % 2 === 1)) {
            const ch = v.chords[bar], m = ch[(s / 2 + bar) % ch.length | 0] + 12;
            const o = ctx.createOscillator(), a = ctx.createGain(); o.type = "sine"; o.frequency.value = mf(m);
            env(a, nextT, 0.005, spb * 2, 0.05 * g); o.connect(a); a.connect(bus); o.start(nextT); o.stop(nextT + spb * 2 + 0.05);
          }
          if (v.kick.includes(s)) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(140, nextT); o.frequency.exponentialRampToValueAtTime(42, nextT + 0.18); env(a, nextT, 0.003, 0.3, 0.5 * g); o.connect(a); a.connect(bus); o.start(nextT); o.stop(nextT + 0.32); }
          if (v.snare.includes(s) || s % 2 === 0) {
            const len = v.snare.includes(s) ? 0.18 : 0.04, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
            f.type = v.snare.includes(s) ? "bandpass" : "highpass"; f.frequency.value = v.snare.includes(s) ? 1800 : 7000;
            env(a, nextT, 0.002, len, (v.snare.includes(s) ? 0.22 : 0.06) * g);
            src.buffer = b; src.connect(f); f.connect(a); a.connect(bus); src.start(nextT);
          }
          if (Math.random() < 0.3) { const b = ctx.createBuffer(1, 200, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 200; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 200); const src = ctx.createBufferSource(), a = ctx.createGain(); a.gain.value = 0.05 * g; src.buffer = b; src.connect(a); a.connect(bus); src.start(nextT + Math.random() * spb); }
          nextT += spb; step++;
        }
      };
      timer = setInterval(sched, 40); sched();
    };
    const stopAudio = () => { if (audio) { audio.pause(); audio = null; } clearInterval(timer); timer = null; if (bus) { const b = bus; b.gain.setTargetAtTime(0, sound.ctx.currentTime, 0.08); setTimeout(() => b.disconnect(), 400); } bus = null; analyser = null; };

    let vuRaf;
    const vu = () => {
      let lvl = 0;
      if (analyser) { const a = new Uint8Array(analyser.frequencyBinCount); analyser.getByteTimeDomainData(a); lvl = Math.max(...a.map((v) => Math.abs(v - 128))) / 128; }
      else if (playing) lvl = 0.3 + Math.random() * 0.25;
      needle.style.transform = `rotate(${-45 + Math.min(1, lvl * 1.6) * 90}deg)`;
      vuRaf = requestAnimationFrame(vu);
    };

    const setPlay = (on) => {
      playing = on; playBtn.setAttribute("aria-pressed", on); $("span", playBtn).textContent = on ? "Stop" : "Start";
      body.querySelector(".mu").classList.toggle("playing", on);
      arm.classList.toggle("on", on);
      if (on) { sound.noise(0.15, 0.3, 600); setTimeout(() => { if (playing) startAudio(); }, 700); unlock("vinyl"); cancelAnimationFrame(vuRaf); vu(); }
      else { stopAudio(); setTimeout(() => cancelAnimationFrame(vuRaf), 600); needle.style.transform = "rotate(-45deg)"; }
    };
    const prime = (i) => { /* called inside the click: start (muted) the track now so later play() is allowed */
      const q = recs[i] && `${t(recs[i].fav, "")} ${t(recs[i].artist, "")}`.trim(), u = q && previews[q];
      if (!u || mood) return; player.src = u; player.muted = true;
      player.play().then(() => { if (audio !== player) player.pause(); player.muted = false; }).catch(() => { player.muted = false; });
    };
    recs.forEach((r) => preview(r)); /* look up all previews up front */
    playBtn.onclick = () => { if (!playing) prime(cur); setPlay(!playing); };
    $$(".mu-rpm button", body).forEach((b) => (b.onclick = () => { rpm = +b.dataset.r; $$(".mu-rpm button", body).forEach((x) => x.setAttribute("aria-pressed", x === b)); vinyl.style.setProperty("--spd", rpm === 45 ? "1.33s" : "1.8s"); if (audio) audio.playbackRate = rpm === 45 ? 1.36 : 1; sound.click(); }));
    const onSound = () => { if (playing) { stopAudio(); startAudio(); } };
    document.addEventListener("tx:sound", onSound);
    win.onClose(() => { stopAudio(); cancelAnimationFrame(vuRaf); document.removeEventListener("tx:sound", onSound); });

    /* ---------- Side tabs ---------- */
    const TABS = {
      Crate: () => `<div class="mu-crate">${recs.map((r, i) => `<button class="mu-sleeve" data-i="${i}" style="--c1:${esc((r.colors || [])[0] || "#e8553e")};--c2:${esc((r.colors || [])[1] || "#f4d35e")};--i:${i}"><span class="art" data-cv="${i}"><em>${h(r.album)}</em><i></i></span><b>${h(r.album)}</b><small>${h(r.artist)}</small></button>`).join("")}</div>`,
      "Artists & songs": () => `<h4>Artists</h4><ul class="mu-list">${(M.artists || []).map((a, i) => `<li><span>${i + 1}</span>${h(a)}</li>`).join("")}</ul><h4>Songs</h4><ul class="mu-list">${(M.songs || []).map((a, i) => `<li><span>A${i + 1}</span>${h(a)}</li>`).join("")}</ul>`,
      Moods: () => `<div class="mu-moods">${(M.playlists || []).map((p, i) => `<article class="mu-tape" data-v="${esc(p.vibe)}"><div class="reel"><i></i><i></i></div><div><b>${h(p.mood)}</b><ol>${p.songs.slice(0, 8).map((s) => `<li>${h(s)}</li>`).join("")}</ol>${p.songs.length > 8 ? `<details class="mu-more"><summary>+${p.songs.length - 8} more</summary><ol start="9">${p.songs.slice(8).map((s) => `<li>${h(s)}</li>`).join("")}</ol></details>` : ""}${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Open playlist</a>` : ""}<button class="mu-vibe" data-v="${esc(p.vibe)}">Play this mood</button></div></article>`).join("")}</div>`,
    };
    const tabs = $(".mu-tabs", body), panel = $(".mu-panel", body);
    const show = (k) => {
      $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.t === k));
      panel.innerHTML = TABS[k](); panel.classList.remove("in"); void panel.offsetWidth; panel.classList.add("in"); paintCovers(panel);
      $$(".mu-sleeve", panel).forEach((s) => { s.classList.toggle("on", +s.dataset.i === cur); s.onclick = () => { if (playing) setPlay(false); mood = false; prime(+s.dataset.i); sound.whoosh(); load(+s.dataset.i); setTimeout(() => setPlay(true), 500); }; });
      $$(".mu-vibe", panel).forEach((b) => (b.onclick = () => { vibe = b.dataset.v; mood = true; $$(".mu-tape", panel).forEach((x) => x.classList.toggle("on", x.dataset.v === vibe)); if (playing) { stopAudio(); startAudio(); } else setPlay(true); }));
    };
    tabs.innerHTML = Object.keys(TABS).map((k) => `<button data-t="${k}">${k}</button>`).join("");
    $$("button", tabs).forEach((b) => (b.onclick = () => { sound.click(); show(b.dataset.t); }));
    load(0); show("Crate");
  },
});
