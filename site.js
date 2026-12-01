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

  // ---- Animation: only what is on screen.
  const visible = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
  [sky, ...lanes].forEach((c) => io.observe(c));
  const start = performance.now();
  function frame(now) {
    const t = (now - start) / 1000;
    if (visible.has(sky)) drawSky(t);
    if (lanes.some((c) => visible.has(c))) drawDemo(t);
    requestAnimationFrame(frame);
  }
  drawStrips();
  addEventListener("resize", drawStrips);
  if (reduce) { drawSky(5.5); drawDemo(1.1); addEventListener("resize", () => { drawSky(5.5); drawDemo(1.1); }); }
  else requestAnimationFrame(frame);

  // ---- Copy buttons.
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const text = b.parentElement.querySelector("code").textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Select it"; }
    setTimeout(() => (b.textContent = "Copy"), 1600);
  }));
})();
