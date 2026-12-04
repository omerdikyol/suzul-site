// Suzul's site: a gull gliding over the hero, trailing its recent frames the way the app's cadence strip draws
// them (real frames solid, generated ones hollow); the side-by-side demo of the same motion at 30 fps and at
// Suzul's 60 or 120; and the copy buttons. Reduced motion draws still frames.
"use strict";
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { ink: "#0e121b", ink2: "#131826", cream: "#ede6d6", turq: "#45bab3", cobalt: "#3361b3", coral: "#db5c4d" };

  // Fit a canvas to its box at the screen's pixel density; returns the 2D context in CSS pixels.
  function fit(canvas) {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }

  // The gull from the icon, facing right, centred on (x, y), `s` its wingspan. Hollow draws only outlines.
  function gull(ctx, x, y, s, alpha, hollow) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s / 100, s / 100); ctx.globalAlpha = alpha;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const wing = (c, w, x0, y0, cx, cy, x1, y1) => {
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.strokeStyle = c; ctx.lineWidth = hollow ? 1.6 : w; ctx.stroke();
    };
    // Three strokes for the wing: long, short (turquoise), long.
    wing(C.cream, 7, 6, -4, -14, -30, -52, -40);
    wing(C.turq, 6, 2, 2, -12, -16, -34, -22);
    wing(C.cream, 6, -2, 8, -16, -4, -44, -8);
    // Body and head.
    ctx.beginPath();
    ctx.moveTo(-30, 16); ctx.quadraticCurveTo(-4, 20, 22, 6); ctx.quadraticCurveTo(34, -2, 40, 2);
    ctx.quadraticCurveTo(36, 12, 20, 16); ctx.quadraticCurveTo(-6, 26, -30, 16); ctx.closePath();
    if (hollow) { ctx.strokeStyle = C.cream; ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.fillStyle = C.cream; ctx.fill(); }
    // Beak.
    ctx.beginPath(); ctx.moveTo(39, 1); ctx.lineTo(48, 4); ctx.lineTo(39, 6); ctx.closePath();
    if (hollow) { ctx.strokeStyle = C.coral; ctx.lineWidth = 1.4; ctx.stroke(); } else { ctx.fillStyle = C.coral; ctx.fill(); }
    ctx.restore();
  }

  // ---- Hero: the gull glides across a dusk sky, its last frames trailing behind it.
  const sky = document.querySelector(".sky");
  function drawSky(t) {
    const { ctx, w, h } = fit(sky);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, C.ink); g.addColorStop(0.75, "#141b2c"); g.addColorStop(1, C.ink);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const horizon = h - 3;
    ctx.fillStyle = C.cobalt; ctx.globalAlpha = 0.5; ctx.fillRect(0, horizon, w, 2); ctx.globalAlpha = 1;
    // Faint stars in the upper sky, each twinkling at its own pace. Positions come from a fixed hash so they
    // stay put between frames and resizes.
    const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    ctx.fillStyle = C.cream;
    for (let i = 0; i < 90; i++) {
      const sx = hash(i) * w, sy = hash(i + 300) * h * 0.62, sp = 0.4 + hash(i + 600) * 1.4;
      ctx.globalAlpha = 0.08 + 0.32 * (0.5 + 0.5 * Math.sin(t * sp + i * 1.7)) * (1 - sy / (h * 0.7));
      const r = hash(i + 900) < 0.12 ? 1.6 : 1;
      ctx.fillRect(sx, sy, r, r);
    }
    ctx.globalAlpha = 1;
    const span = Math.min(110, Math.max(60, w * 0.07)), period = 16;
    const path = (tt) => {   // where the gull is at time tt (seconds): across the sky, gently rising and falling
      const p = ((tt / period) % 1 + 1) % 1;
      return { x: -span + p * (w + 2 * span), y: h * 0.3 + Math.sin(tt * 0.45) * h * 0.05 };
    };
    // The trail: one ghost per frame at 60 fps, the real (30 fps) ones solid, the generated ones hollow.
    const now = Math.floor(t * 60);
    for (let k = 7; k >= 1; k--) {
      const f = now - k * 3, p = path(f / 60);
      gull(ctx, p.x, p.y, span, 0.05 + 0.03 * (7 - k), f % 2 === 1);
    }
    const p = path(t);
    gull(ctx, p.x, p.y, span, 1, false);
  }

  // ---- Demo: the same scene, its time rounded to 30 steps a second on the left and 60 or 120 on the right.
  const lanes = [...document.querySelectorAll(".lane")], strips = [...document.querySelectorAll(".strip")];
  let suzulRate = 60;
  function scene(canvas, t) {
    const { ctx, w, h } = fit(canvas);
    ctx.fillStyle = C.ink2; ctx.fillRect(0, 0, w, h);
    const horizon = h * 0.74;
    // A skyline drifting slowly, then the gull crossing quickly, so the steps of a low frame rate show.
    ctx.fillStyle = "#1a2236";
    const drift = (t * w * 0.05) % (w * 0.5);
    for (let i = -1; i < 9; i++) {
      const bx = i * w * 0.125 - drift % (w * 0.125), bh = h * (0.14 + 0.1 * ((i * 7919 + 3) % 5) / 5);
      ctx.fillRect(bx, horizon - bh, w * 0.09, bh);
    }
    ctx.fillStyle = C.cobalt; ctx.fillRect(0, horizon, w, 2);
    const period = 2.6, p = (t / period) % 1, s = Math.max(46, w * 0.16);
    gull(ctx, -s + p * (w + 2 * s), h * 0.42 + Math.sin(t * 2.4) * h * 0.06, s, 1, false);
  }
  // Cadence strip: the last second of frames. Real frames tall and solid, generated ones short and hollow.
  function strip(canvas, rate, suzul) {
    const { ctx, w, h } = fit(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(237,230,214,0.09)"; ctx.fillRect(0, h - 1, w, 1);
    const per = suzul ? rate / 30 : 1;            // frames per real frame
    for (let i = 0; i < rate; i++) {
      const real = i % per === 0, x = (i + 0.5) * (w / rate), bh = real ? h - 4 : (h - 4) * 0.5;
      const bw = Math.max(1.5, Math.min(3, w / rate * 0.4));
      if (real) { ctx.fillStyle = C.turq; ctx.fillRect(x - bw / 2, h - 1 - bh, bw, bh); }
      else { ctx.strokeStyle = C.cobalt; ctx.lineWidth = 1; ctx.strokeRect(x - bw / 2 + 0.5, h - 1 - bh + 0.5, bw - 1, bh - 1); }
    }
  }
  function drawDemo(t) {
    lanes.forEach((c) => {
      const rate = c.hasAttribute("data-suzul") ? suzulRate : 30;
      scene(c, Math.floor(t * rate) / rate);
    });
  }
  function drawStrips() { strips.forEach((c) => strip(c, c.hasAttribute("data-suzul") ? suzulRate : 30, c.hasAttribute("data-suzul"))); }
  document.querySelectorAll(".rates button").forEach((b) => b.addEventListener("click", () => {
    suzulRate = +b.dataset.set;
    document.querySelectorAll(".rates button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    document.querySelector(".rate-label").textContent = `${suzulRate} fps`;
    drawStrips();
  }));

  // ---- Film: one dusk scene over Istanbul, a slow camera pan with a ferry and fast gulls. Left of the divider it
  // is drawn at the console's 30 frames a second, right of it at Suzul's 60, so the same motion judders on one
  // side and glides on the other. The divider's position comes from the CSS variable --split on .film.
  const film = document.querySelector(".film"), filmCanvas = document.querySelector(".film-canvas");
  const hash = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
  function skyline(ctx, w, base, scale, offset, color, seed) {
    // A repeating band of blocks, domes and minarets, tiled every `tile` pixels and shifted by `offset`.
    const tile = 520 * scale;
    ctx.fillStyle = color;
    const start = -((offset % tile) + tile) % tile - tile;
    for (let x0 = start; x0 < w + tile; x0 += tile) {
      for (let i = 0; i < 9; i++) {
        const r = hash(seed + i), bx = x0 + i * tile / 9, bw = tile / 9 * (0.55 + 0.4 * hash(seed + i + 20));
        const bh = (18 + 50 * r) * scale;
        ctx.fillRect(bx, base - bh, bw, bh);
        if (r > 0.55) {   // a dome on top, sometimes with minarets either side
          const cx = bx + bw / 2, dr = bw * 0.42;
          ctx.beginPath(); ctx.arc(cx, base - bh, dr, Math.PI, 0); ctx.fill();
          ctx.fillRect(cx - 1.5 * scale, base - bh - dr - 10 * scale, 3 * scale, 10 * scale);
          if (r > 0.75) for (const side of [-1, 1]) {
            const mx = cx + side * (dr + 8 * scale), mh = bh + 70 * scale;
            ctx.fillRect(mx - 2.2 * scale, base - mh, 4.4 * scale, mh);
            ctx.beginPath(); ctx.moveTo(mx - 3 * scale, base - mh); ctx.lineTo(mx, base - mh - 14 * scale); ctx.lineTo(mx + 3 * scale, base - mh); ctx.fill();
          }
        }
      }
    }
  }
  function scene2(ctx, w, h, t) {
    const horizon = h * 0.64;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#1b1f3d"); sky.addColorStop(0.55, "#5b4377"); sky.addColorStop(1, "#e3845c");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon);
    const sunX = w * 0.6, sunY = horizon - h * 0.04;
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.5);
    glow.addColorStop(0, "rgba(255,214,150,0.95)"); glow.addColorStop(0.08, "rgba(255,190,120,0.6)"); glow.addColorStop(1, "rgba(255,150,100,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, horizon);
    // Clouds drift slowly.
    ctx.fillStyle = "rgba(255, 200, 170, 0.16)";
    for (let i = 0; i < 6; i++) {
      const cw = w * (0.18 + 0.12 * hash(i + 40)), cx = ((hash(i + 50) * (w + cw) - t * w * 0.012 * (1 + i % 3)) % (w + cw) + w + cw) % (w + cw) - cw / 2;
      const cy = h * (0.12 + 0.3 * hash(i + 60));
      ctx.beginPath(); ctx.ellipse(cx, cy, cw / 2, h * 0.018, 0, 0, Math.PI * 2); ctx.fill();
    }
    // The camera pans right: far skyline slowly, near skyline faster.
    const s = h / 560;
    skyline(ctx, w, horizon, s * 0.8, t * w * 0.025, "#4a3557", 1);
    skyline(ctx, w, horizon, s * 1.15, t * w * 0.06, "#2a1f36", 7);
    // Sea, with the sun's path broken into shimmering dashes.
    const sea = ctx.createLinearGradient(0, horizon, 0, h);
    sea.addColorStop(0, "#5a3f5c"); sea.addColorStop(1, "#1a1729");
    ctx.fillStyle = sea; ctx.fillRect(0, horizon, w, h - horizon);
    ctx.fillStyle = "rgba(255, 205, 150, 0.75)";
    for (let i = 0; i < 26; i++) {
      const y = horizon + 4 + i * (h - horizon) / 26, spread = 8 + i * 4.5 * s;
      const len = (10 + 30 * hash(i + Math.floor(t * 6))) * s, x = sunX + (hash(i * 3 + Math.floor(t * 5)) - 0.5) * spread * 2;
      ctx.globalAlpha = 0.25 + 0.5 * (1 - i / 26);
      ctx.fillRect(x - len / 2, y, len, 1.6 * s);
    }
    ctx.globalAlpha = 1;
    // Ferry crossing right to left.
    const fw = 120 * s, fx = w + fw - ((t * w * 0.07) % (w + fw * 2)), fy = horizon + (h - horizon) * 0.45;
    ctx.fillStyle = "#151220";
    ctx.beginPath(); ctx.moveTo(fx - fw / 2, fy); ctx.lineTo(fx + fw / 2, fy); ctx.lineTo(fx + fw * 0.4, fy + 14 * s); ctx.lineTo(fx - fw * 0.42, fy + 14 * s); ctx.fill();
    ctx.fillRect(fx - fw * 0.3, fy - 14 * s, fw * 0.55, 14 * s);
    ctx.fillRect(fx - fw * 0.05, fy - 28 * s, fw * 0.12, 14 * s);
    ctx.fillStyle = "#ffd58a";
    for (let i = 0; i < 7; i++) ctx.fillRect(fx - fw * 0.26 + i * fw * 0.075, fy - 9 * s, 4 * s, 3 * s);
    // Gulls: fast, so a low frame rate shows as jumps.
    for (let i = 0; i < 3; i++) {
      const sp = 0.32 + 0.1 * i, span = (70 - i * 14) * s, period = 1 / sp;
      const p = ((t + i * 1.3) / (period * 3)) % 1;
      gull(ctx, -span + p * (w + 2 * span), h * (0.2 + 0.1 * i) + Math.sin(t * 2 + i) * h * 0.03, span, 1, false);
    }
  }
  function drawFilm(t) {
    const { ctx, w, h } = fit(filmCanvas);
    const split = parseFloat(getComputedStyle(film).getPropertyValue("--split")) / 100 * w;
    for (const [x0, x1, rate] of [[0, split, 30], [split, w, 60]]) {
      if (x1 - x0 < 1) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, h); ctx.clip();
      scene2(ctx, w, h, Math.floor(t * rate) / rate);
      ctx.restore();
    }
  }

  // ---- Animation: only what is on screen.
  const visible = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
  [sky, filmCanvas, ...lanes].forEach((c) => io.observe(c));
  const start = performance.now();
  function frame(now) {
    const t = (now - start) / 1000;
    if (visible.has(sky)) drawSky(t);
    if (visible.has(filmCanvas)) drawFilm(t);
    if (lanes.some((c) => visible.has(c))) drawDemo(t);
    requestAnimationFrame(frame);
  }
  drawStrips();
  addEventListener("resize", drawStrips);
  if (reduce) { const still = () => { drawSky(5.5); drawDemo(1.1); drawFilm(2.2); }; still(); addEventListener("resize", still); }
  else requestAnimationFrame(frame);

  // ---- Copy buttons.
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const text = b.parentElement.querySelector("code").textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Select it"; }
    setTimeout(() => (b.textContent = "Copy"), 1600);
  }));
})();

// Motion added on top of the drawings: the hero's 60 counts up from 30, section headings are split into words
// for the scroll fill, the features grid lights its lines around the pointer, and the measured numbers count up.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Headings: wrap each word so CSS can fill them in one after another as the heading crosses the screen.
  document.querySelectorAll(".feature h2").forEach((h) => {
    const words = [];
    const wrap = (node, dim) => {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const w = document.createElement("span");
        w.className = dim ? "w dim" : "w";
        w.textContent = part;
        words.push(w);
        frag.append(w);
      }
      node.replaceWith(frag);
    };
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) wrap(n, false);
      else if (n.nodeName === "SPAN") [...n.childNodes].forEach((m) => m.nodeType === 3 && wrap(m, true));
    });
    const from = 5, to = 45, slice = (to - from) / words.length;
    words.forEach((w, i) => { w.style.setProperty("--a", `${from + i * slice}%`); w.style.setProperty("--b", `${from + (i + 4) * slice}%`); });
  });

  // Features grid: light the 1px lines near the pointer.
  const grid = document.querySelector(".grid");
  if (grid) {
    grid.addEventListener("pointermove", (e) => {
      const r = grid.getBoundingClientRect();
      grid.style.setProperty("--gx", `${e.clientX - r.left}px`);
      grid.style.setProperty("--gy", `${e.clientY - r.top}px`);
    });
    grid.addEventListener("pointerleave", () => { grid.style.removeProperty("--gx"); grid.style.removeProperty("--gy"); });
  }

  // Header: highlight the link for the section in view, with one marker that slides between links.
  const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
  const marker = document.createElement("span");
  marker.className = "nav-marker";
  marker.setAttribute("aria-hidden", "true");
  navLinks[0]?.parentElement.append(marker);
  const mark = (link) => {
    navLinks.forEach((a) => a.classList.toggle("on", a === link));
    if (!link) { marker.style.opacity = "0"; return; }
    marker.style.opacity = "1";
    marker.style.left = `${link.offsetLeft - 10}px`;
    marker.style.width = `${link.offsetWidth + 20}px`;
  };
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
  const spy = () => {
    const y = innerHeight * 0.4;
    let cur = null;
    sections.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= y) cur = navLinks[i]; });
    if (cur && sections[navLinks.indexOf(cur)].getBoundingClientRect().bottom < y * 0.3) cur = null;
    mark(cur);
  };
  addEventListener("scroll", spy, { passive: true });
  addEventListener("resize", spy);
  spy();

  // Headline: two hollow copies trail it in, the way generated frames sit between real ones.
  const h1 = document.querySelector("h1");
  if (h1 && !reduce) {
    h1.classList.add("trail");
    for (const k of [1, 2]) {
      const ghost = document.createElement("span");
      ghost.className = `ghost g${k}`;
      ghost.setAttribute("aria-hidden", "true");
      ghost.innerHTML = h1.innerHTML;
      h1.append(ghost);
    }
  }

  // Panel: one second of frames for each side. Console: 30 new frames, each sent twice (repeats shown short and
  // dim). Suzul: the same 30 real frames with a generated one between each pair.
  document.querySelectorAll(".hud-strip").forEach((strip) => {
    const suzul = strip.dataset.rate === "60";
    for (let i = 0; i < 60; i++) {
      const bar = document.createElement("i");
      if (i % 2) bar.className = suzul ? "gen" : "rep";
      strip.append(bar);
    }
  });

  // Divider: drag it, or use the arrow keys. In the scroll intro it also sweeps from the right edge (all 30 fps)
  // to the middle as you scroll, unless you have already moved it yourself.
  const filmEl = document.querySelector(".film"), splitEl = document.querySelector(".split");
  let userMoved = false;
  const setSplit = (pct) => {
    pct = Math.min(100, Math.max(0, pct));
    filmEl.style.setProperty("--split", `${pct}%`);
    splitEl.setAttribute("aria-valuenow", String(Math.round(pct)));
    document.querySelector(".tag-r").style.opacity = pct > 92 ? "0" : "1";
    document.querySelector(".tag-l").style.opacity = pct < 8 ? "0" : "1";
  };
  const fromPointer = (e) => { const r = filmEl.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width * 100); };
  splitEl.addEventListener("pointerdown", (e) => { userMoved = true; splitEl.setPointerCapture(e.pointerId); fromPointer(e); });
  splitEl.addEventListener("pointermove", (e) => { if (splitEl.hasPointerCapture(e.pointerId)) fromPointer(e); });
  splitEl.addEventListener("keydown", (e) => {
    const cur = parseFloat(splitEl.getAttribute("aria-valuenow"));
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { userMoved = true; setSplit(cur + (e.key === "ArrowLeft" ? -5 : 5)); e.preventDefault(); }
  });

  if (reduce) return;

  const pinned = CSS.supports("animation-timeline: scroll()") && getComputedStyle(document.querySelector(".stage")).position === "sticky";
  if (pinned) {
    const sweep = () => {
      if (userMoved) return;
      const vh = innerHeight, g = Math.min(1, Math.max(0, (scrollY - 0.62 * vh) / (0.6 * vh)));
      setSplit(100 - 50 * (1 - Math.pow(1 - g, 2)));
    };
    sweep();
    addEventListener("scroll", sweep, { passive: true });
  }

  // Measured: count each number up from zero when it comes into view, keeping its prefix and unit.
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m, end = +num, t0 = performance.now(), dur = 1300;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = `${pre}${v}${post}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  document.querySelectorAll(".facts strong").forEach((s) => io.observe(s));
})();
