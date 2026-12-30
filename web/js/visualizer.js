// Ignis Music Screen Visualizer — Faithful Canvas/Iridescent Ribbon Wave
// inspired directly by Lj5;'s GLSL film() palette, undulating ribbons,
// mirror floor reflection, and drifting horizon particles.

window.IgnisVisualizer = (() => {
  let rafId = null;
  let activeCanvas = null;

  function film(t) {
    // Direct port of Lj5;'s cosine iridescent palette:
    // cos(6.2832*(t-vec3(.66,.17,.22)))*vec3(.50,.40,.32)+vec3(.47,.36,.70)
    const k = 6.283185;
    let r = Math.cos(k * (t - 0.66)) * 0.50 + 0.47;
    let g = Math.cos(k * (t - 0.17)) * 0.40 + 0.36;
    let b = Math.cos(k * (t - 0.22)) * 0.32 + 0.70;
    r = r * r * 1.02;
    g = g * g * 1.15 + 0.02;
    b = b * b * 1.05 + 0.10 + 0.16 * (Math.cos(k * (t - 0.66)) * 0.50 + 0.47);
    return [
      Math.max(0, Math.min(255, Math.round(r * 255))),
      Math.max(0, Math.min(255, Math.round(g * 255))),
      Math.max(0, Math.min(255, Math.round(b * 255))),
    ];
  }

  const stars = Array.from({ length: 78 }, (_, i) => ({
    x: ((i * 73.13) % 1),
    y: ((i * 41.79) % 0.76),
    s: 0.7 + ((i * 19.3) % 2.1),
    p: i * 1.37,
  }));

  function start(canvas, getEnergy) {
    stop();
    activeCanvas = canvas;
    const ctx = canvas.getContext("2d");
    let t = 0;
    let last = performance.now();

    function frame(now) {
      if (!activeCanvas) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.clientWidth || 1000;
      const ch = canvas.clientHeight || 580;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const en = getEnergy ? getEnergy(t) : { bass: 0.25, mid: 0.2, high: 0.15, hue: t * 0.08, playing: false };
      const amp = en.playing ? (0.45 + en.bass * 1.15) : 0.22;

      // Deep night gradient matching Lj5 composite shader
      const bg = ctx.createLinearGradient(0, 0, 0, ch);
      bg.addColorStop(0, "#04060d");
      bg.addColorStop(0.55, "#070914");
      bg.addColorStop(0.72, "#090b16");
      bg.addColorStop(1, "#030408");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      // Ambient color haze behind ribbons
      const [hr, hg, hb] = film(en.hue + 0.1);
      const haze = ctx.createRadialGradient(cw * 0.5, ch * 0.44, 18, cw * 0.5, ch * 0.44, cw * 0.46);
      haze.addColorStop(0, `rgba(${hr},${hg},${hb},${0.16 + en.bass * 0.16})`);
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, cw, ch);

      // Twinkling particle field
      for (const st of stars) {
        const tw = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + st.p), 3);
        const [sr, sg, sb] = film(en.hue + st.p * 0.09);
        const yOff = Math.sin(t * 0.5 + st.p) * 8;
        ctx.fillStyle = `rgba(${Math.min(255, sr + 80)},${Math.min(255, sg + 80)},${Math.min(255, sb + 90)},${tw * (0.28 + en.high * 0.5)})`;
        ctx.beginPath();
        ctx.arc(st.x * cw, st.y * ch + yOff, st.s * (1 + en.high * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      const horizon = ch * 0.67;

      // Mirror floor glow dots (port of floor grid particle shader)
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let row = 0; row < 10; row++) {
        const frac = row / 10;
        const py = horizon + 6 + frac * frac * (ch - horizon - 8);
        const spread = 0.55 + frac * 0.8;
        for (let col = -18; col <= 18; col++) {
          const px = cw * 0.5 + col * (cw * 0.031 * spread);
          const dist = Math.hypot(col * 0.18, row * 0.35);
          const wave = Math.sin(dist * 2.2 - t * 2.8) * 0.5 + 0.5;
          const [fr, fg, fb] = film(en.hue + dist * 0.08 + 0.3);
          const alpha = (0.04 + wave * 0.14 * (0.4 + en.bass)) * (1 - Math.abs(col) / 20) * (1 - frac * 0.55);
          ctx.fillStyle = `rgba(${fr},${fg},${fb},${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py - wave * 5 * (0.4 + en.bass), 1.4 + frac * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw 3 layered iridescent ribbons + dim floor reflection
      const drawRibbon = (idx, flip) => {
        const phase = idx * 1.7 + 0.4;
        const strands = 14;
        for (let s = 0; s < strands; s++) {
          const v = (s / (strands - 1)) * 2 - 1;
          const edge = 1 - Math.abs(v);
          ctx.beginPath();
          const steps = 96;
          for (let i = 0; i <= steps; i++) {
            const u = (i / steps) * 2 - 1;
            const ends = Math.max(0, 1 - Math.pow(Math.abs(u), 3.4));
            const baseY =
              Math.sin(u * (2.6 + idx * 0.7) + t * (1.25 + idx * 0.22) + phase) * 58 * amp * ends +
              Math.sin(u * (5.2 - idx * 0.6) - t * 1.85 + phase) * (18 + en.mid * 36) * ends +
              Math.sin(u * 14 + v * 2.0 - t * 3.1) * (en.high * 10 + 1.5) * ends;
            const twist = u * 2.1 + t * 0.8 + phase + en.bass * 0.9;
            const width = (22 + idx * 8 + en.bass * 26) * (0.55 + 0.45 * ends);
            const ry = baseY + Math.cos(twist) * v * width;
            const px = (i / steps) * cw;
            const py = flip
              ? horizon + (horizon - (ch * 0.43 + ry)) * 0.34
              : ch * 0.43 + ry + (idx - 1) * 18;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          const [rr, rg, rb] = film(en.hue + idx * 0.24 + s * 0.025 + v * 0.1);
          const alpha = (flip ? 0.075 : 0.22) * (0.45 + 0.55 * edge) * (0.55 + en.bass * 0.6);
          ctx.strokeStyle = `rgba(${rr},${rg},${rb},${alpha})`;
          ctx.lineWidth = flip ? 1.2 : (1.5 + (s === Math.floor(strands / 2) ? 1.4 : 0));
          ctx.stroke();
        }
      };

      for (let i = 0; i < 3; i++) drawRibbon(i, true);
      for (let i = 0; i < 3; i++) drawRibbon(i, false);
      ctx.restore();

      // Subtle horizon vignette line
      const line = ctx.createLinearGradient(0, 0, cw, 0);
      line.addColorStop(0, "rgba(255,255,255,0)");
      line.addColorStop(0.5, `rgba(255,255,255,${0.09 + en.bass * 0.08})`);
      line.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = line;
      ctx.fillRect(0, horizon, cw, 1);

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    activeCanvas = null;
  }

  return { start, stop };
})();
