// Ignis Car Studio Renderer — Live paint repainting, headlight flares,
// perspective-warped Pakistani number plates, and 6 custom rim styles.
// Mirrors Lc4 (paint), Lq0 (lamps), Lm3 (plates), and Lx2 (rims).

window.IgnisRenderer = (() => {
  const PAINT_PRESETS = [
    { hex: "",       name: "Original" },
    { hex: "EDEEF0", name: "Pearl White" },
    { hex: "B8BCC2", name: "Silver" },
    { hex: "5A5E64", name: "Graphite" },
    { hex: "141518", name: "Black" },
    { hex: "9A1420", name: "Crimson Red" },
    { hex: "5A1420", name: "Burgundy" },
    { hex: "1C2E78", name: "Royal Blue" },
    { hex: "4C86C4", name: "Sky Blue" },
    { hex: "2E4A34", name: "Racing Green" },
    { hex: "D06A1E", name: "Sunset Orange" },
    { hex: "E0B21C", name: "Yellow" },
    { hex: "C2AE8E", name: "Sand Beige" },
  ];

  const RIM_STYLES = [
    { id: "",        name: "Original wheels", desc: "As pictured" },
    { id: "six",     name: "Six-spoke",       desc: "Forged racing" },
    { id: "twin",    name: "Twin five-spoke", desc: "Split spokes" },
    { id: "ten",     name: "Ten-spoke",       desc: "Deep concave" },
    { id: "mesh",    name: "Mesh",            desc: "Cross-spoke classic" },
    { id: "five",    name: "Five-spoke",      desc: "Wide and clean" },
    { id: "turbine", name: "Turbine",         desc: "Swept blades" },
  ];

  const RIM_COLOURS = [
    { hex: "45484D", name: "Gunmetal" },
    { hex: "8C6A3A", name: "Bronze" },
    { hex: "18191C", name: "Gloss Black" },
    { hex: "C9CDD3", name: "Silver" },
    { hex: "6E7379", name: "Hyper Grey" },
    { hex: "C8A04A", name: "Gold" },
    { hex: "EEEFF1", name: "White" },
    { hex: "A3161E", name: "Red" },
    { hex: "1F4FA8", name: "Blue" },
    { hex: "3F6B3A", name: "Green" },
  ];

  const PLATE_STYLES = [
    { id: "islamabad", name: "Islamabad", tag: "ICT" },
    { id: "punjab",    name: "Punjab",    tag: "PUNJAB" },
    { id: "karachi",   name: "Karachi",   tag: "SINDH" },
    { id: "plain",     name: "Plain",     tag: "CLEAN" },
  ];

  const imgCache = new Map();
  const paintCache = new Map();

  function loadImage(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
    imgCache.set(src, p);
    return p;
  }

  function hexToRgb(hex) {
    const clean = (hex || "45484D").replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function clamp(v, lo = 0, hi = 255) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // Build repainted offscreen canvas preserving specular highlights & shadows
  function getRepaintedCar(car, baseImg, maskImg, paintHex) {
    const key = `${car.id}:${paintHex}`;
    if (paintCache.has(key)) return paintCache.get(key);

    const w = baseImg.naturalWidth || 1200;
    const h = baseImg.naturalHeight || 710;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(baseImg, 0, 0, w, h);

    if (paintHex && maskImg) {
      const imgData = ctx.getImageData(0, 0, w, h);
      const px = imgData.data;

      const mc = document.createElement("canvas");
      mc.width = w; mc.height = h;
      const mctx = mc.getContext("2d", { willReadFrequently: true });
      mctx.drawImage(maskImg, 0, 0, w, h);
      const mpx = mctx.getImageData(0, 0, w, h).data;

      const [tr, tg, tb] = hexToRgb(paintHex);
      const tLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;

      // Compute average luminance inside paint mask so whites/blacks shift naturally
      let sumL = 0, cnt = 0;
      for (let i = 0; i < mpx.length; i += 16) {
        if (mpx[i] > 140 && px[i + 3] > 200) {
          sumL += (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
          cnt++;
        }
      }
      const refL = Math.max(0.14, cnt > 0 ? sumL / cnt : 0.45);
      // Target brightness scale factor (keeps glossy curves intact)
      const isDark = tLum < 0.14;
      const isBright = tLum > 0.78;
      const targetScale = clamp((0.18 + tLum * 0.82) / refL, 0.25, 2.35);

      for (let i = 0; i < px.length; i += 4) {
        const mask = mpx[i] / 255;
        if (mask < 0.03 || px[i + 3] < 8) continue;

        const sr = px[i], sg = px[i + 1], sb = px[i + 2];
        const sL = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;

        // Preserve specular reflection peaks (white shine) above shadows
        const rel = sL / refL;
        const spec = Math.max(0, rel - 1.32);
        let nr, ng, nb;

        if (isDark) {
          // Deep metallic black/charcoal with sharp specular highlights
          const base = Math.pow(sL / Math.max(refL, 0.25), 1.35) * 0.42;
          nr = tr * 0.35 + base * (tr * 0.9 + 52) + spec * 180;
          ng = tg * 0.35 + base * (tg * 0.9 + 54) + spec * 182;
          nb = tb * 0.35 + base * (tb * 0.9 + 58) + spec * 190;
        } else if (isBright) {
          // Pearl white / bright silver keeping soft contour shadows
          const shade = clamp(Math.pow(sL / refL, 0.78), 0.28, 1.35);
          nr = tr * shade + spec * 105;
          ng = tg * shade + spec * 105;
          nb = tb * shade + spec * 108;
        } else {
          // Rich saturated automotive lacquer with highlight rolloff
          const shade = clamp(Math.pow(sL / refL, 0.86), 0.2, 1.75);
          const mix = targetScale * 0 + 1;
          nr = (tr * shade + spec * 145) * mix;
          ng = (tg * shade + spec * 145) * mix;
          nb = (tb * shade + spec * 150) * mix;
        }

        const wgt = Math.min(1, mask * 1.15);
        px[i]     = clamp(sr * (1 - wgt) + nr * wgt);
        px[i + 1] = clamp(sg * (1 - wgt) + ng * wgt);
        px[i + 2] = clamp(sb * (1 - wgt) + nb * wgt);
      }
      ctx.putImageData(imgData, 0, 0);
    }

    if (paintCache.size > 18) {
      paintCache.delete(paintCache.keys().next().value);
    }
    paintCache.set(key, c);
    return c;
  }

  // Generate authentic Pakistani flat number plate canvas (Lm3)
  function createPlateCanvas(text, style = "islamabad") {
    const W = 320, H = 160;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");

    // Clean & split registration text like Lm3 regex
    const raw = (text || "").toUpperCase().replace(/[^A-Z0-9\- ]/g, "").trim();
    let top = "LEA", bot = "2026";
    if (raw) {
      const m = raw.match(/^([A-Z]+(?:-\d{1,2})?)\s*-?\s*(\d{1,4}[A-Z]?)(?:\s+(\d{1,4}))?$/);
      if (m) {
        top = m[1];
        bot = m[3] ? `${m[2]} ${m[3]}` : m[2];
      } else {
        const parts = raw.split(/\s+/);
        if (parts.length >= 2) {
          top = parts[0];
          bot = parts.slice(1).join(" ");
        } else {
          top = raw;
          bot = "";
        }
      }
    }

    // Metallic brushed plate base
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#f5f7fa");
    grad.addColorStop(0.55, "#e6e9ef");
    grad.addColorStop(1, "#cfd4dc");
    ctx.fillStyle = grad;
    roundRect(ctx, 0, 0, W, H, 12);
    ctx.fill();

    // Subtle dark embossed border
    ctx.strokeStyle = "#1a1c20";
    ctx.lineWidth = 7;
    roundRect(ctx, 5, 5, W - 10, H - 10, 9);
    ctx.stroke();

    if (style === "islamabad") {
      // Iconic ICT Islamabad blue side strip
      ctx.fillStyle = "#104c9c";
      ctx.fillRect(9, 9, 54, H - 18);
      ctx.save();
      ctx.fillStyle = "#f4f6f9";
      ctx.font = "600 13px 'Figtree', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ICT", 36, 48);
      ctx.font = "500 9px 'Figtree', sans-serif";
      ctx.fillText("ISL", 36, 120);
      // Small stylized monument silhouette
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, 92); ctx.lineTo(36, 68); ctx.lineTo(50, 92);
      ctx.moveTo(28, 92); ctx.lineTo(36, 76); ctx.lineTo(44, 92);
      ctx.stroke();
      ctx.restore();
      drawPlateChars(ctx, top, bot, 190, 224, "#111318", "ISLAMABAD", 190);
    } else if (style === "punjab") {
      // Classic Punjab green top header / white plate
      ctx.fillStyle = "#145c34";
      ctx.fillRect(9, 9, W - 18, 34);
      ctx.fillStyle = "#f4f7f5";
      ctx.font = "600 16px 'Figtree', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PUNJAB", W / 2, 32);
      drawPlateChars(ctx, top, bot, W / 2, 265, "#0e2215", null, W / 2, 82, 134);
    } else if (style === "karachi") {
      // Sindh / Karachi classic ajrak-yellow band
      ctx.fillStyle = "#e3b31c";
      ctx.fillRect(9, 9, W - 18, 34);
      ctx.fillStyle = "#151618";
      ctx.font = "600 16px 'Figtree', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SINDH", W / 2, 32);
      drawPlateChars(ctx, top, bot, W / 2, 265, "#111214", null, W / 2, 82, 134);
    } else {
      // Plain clean modern plate
      drawPlateChars(ctx, top, bot, W / 2, 275, "#111216", null, W / 2, 68, 126);
    }

    return c;
  }

  function drawPlateChars(ctx, top, bot, cx, maxW, color, footer, footX, yTop = 66, yBot = 122) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (bot) {
      ctx.font = "700 48px 'Figtree', 'Arial Narrow', sans-serif";
      ctx.fillText(top, cx, yTop - 4, maxW);
      ctx.font = "700 50px 'Figtree', 'Arial Narrow', sans-serif";
      ctx.fillText(bot, cx, yBot - 6, maxW);
    } else {
      ctx.font = "700 56px 'Figtree', 'Arial Narrow', sans-serif";
      ctx.fillText(top, cx, (yTop + yBot) / 2 - 4, maxW);
    }
    if (footer) {
      ctx.fillStyle = "#364152";
      ctx.font = "600 11px 'Figtree', sans-serif";
      ctx.fillText(footer, footX, 142);
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Affine-warped textured quad for exact perspective plate placement
  function drawWarpedQuad(ctx, srcCanvas, quad, W, H) {
    if (!quad || quad.length !== 4) return;
    const sw = srcCanvas.width, sh = srcCanvas.height;
    const p0 = [quad[0][0] * W, quad[0][1] * H];
    const p1 = [quad[1][0] * W, quad[1][1] * H];
    const p2 = [quad[2][0] * W, quad[2][1] * H];
    const p3 = [quad[3][0] * W, quad[3][1] * H];

    function drawTri(u0, v0, u1, v1, u2, v2, x0, y0, x1, y1, x2, y2) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.clip();

      const det = u0 * (v1 - v2) - v0 * (u1 - u2) + (u1 * v2 - u2 * v1);
      if (Math.abs(det) < 1e-4) { ctx.restore(); return; }
      const a = (x0 * (v1 - v2) - v0 * (x1 - x2) + (x1 * v2 - x2 * v1)) / det;
      const b = (y0 * (v1 - v2) - v0 * (y1 - y2) + (y1 * v2 - y2 * v1)) / det;
      const c = (u0 * (x1 - x2) - x0 * (u1 - u2) + (u1 * x2 - u2 * x1)) / det;
      const d = (u0 * (y1 - y2) - y0 * (u1 - u2) + (u1 * y2 - u2 * y1)) / det;
      const e = (u0 * (v1 * x2 - v2 * x1) - v0 * (u1 * x2 - u2 * x1) + x0 * (u1 * v2 - u2 * v1)) / det;
      const f = (u0 * (v1 * y2 - v2 * y1) - v0 * (u1 * y2 - u2 * y1) + y0 * (u1 * v2 - u2 * v1)) / det;
      ctx.transform(a, b, c, d, e, f);
      ctx.drawImage(srcCanvas, 0, 0);
      ctx.restore();
    }

    drawTri(0, 0, sw, 0, sw, sh, p0[0], p0[1], p1[0], p1[1], p2[0], p2[1]);
    drawTri(0, 0, sw, sh, 0, sh, p0[0], p0[1], p2[0], p2[1], p3[0], p3[1]);
  }

  // Draw one procedural alloy wheel in unit space [-1, 1]
  function drawRimFace(ctx, style, rgbHex) {
    const [r, g, b] = hexToRgb(rgbHex || "45484D");
    const lite = `rgb(${clamp(r + 70)},${clamp(g + 70)},${clamp(b + 72)})`;
    const mid  = `rgb(${r},${g},${b})`;
    const dark = `rgb(${clamp(r - 48)},${clamp(g - 48)},${clamp(b - 48)})`;

    // Dark recessed wheel well + rotor
    const bg = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1.0);
    bg.addColorStop(0, "#121316");
    bg.addColorStop(0.55, "#0d0e11");
    bg.addColorStop(0.76, "#2c2f36");
    bg.addColorStop(0.84, "#0b0c0e");
    bg.addColorStop(1, "#07080a");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(0, 0, 1.0, 0, Math.PI * 2); ctx.fill();

    // Brake disc subtle metallic sheen
    ctx.strokeStyle = "rgba(180,188,200,0.32)";
    ctx.lineWidth = 0.28;
    ctx.beginPath(); ctx.arc(0, 0, 0.56, 0, Math.PI * 2); ctx.stroke();

    // Subtle brake caliper hint
    ctx.strokeStyle = "rgba(205, 58, 48, 0.65)";
    ctx.lineWidth = 0.14;
    ctx.beginPath(); ctx.arc(0, 0, 0.60, -0.55, 0.45); ctx.stroke();

    // Rim lip barrel
    const lip = ctx.createLinearGradient(-1, -1, 1, 1);
    lip.addColorStop(0, lite);
    lip.addColorStop(0.45, mid);
    lip.addColorStop(1, dark);
    ctx.strokeStyle = lip;
    ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.arc(0, 0, 0.94, 0, Math.PI * 2); ctx.stroke();

    // Spokes
    const spGrad = ctx.createLinearGradient(-0.9, -0.9, 0.9, 0.9);
    spGrad.addColorStop(0, lite);
    spGrad.addColorStop(0.5, mid);
    spGrad.addColorStop(1, dark);
    ctx.fillStyle = spGrad;
    ctx.strokeStyle = spGrad;
    ctx.lineCap = "round";

    const drawSpoke = (ang, w1, w2, curve = 0) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-w1, 0.18);
      ctx.quadraticCurveTo(curve, 0.56, -w2, 0.92);
      ctx.lineTo(w2, 0.92);
      ctx.quadraticCurveTo(curve + w2 * 0.4, 0.56, w1, 0.18);
      ctx.closePath();
      ctx.fill();
      // specular ridge
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 0.024;
      ctx.beginPath();
      ctx.moveTo(0, 0.22);
      ctx.quadraticCurveTo(curve * 0.6, 0.56, 0, 0.88);
      ctx.stroke();
      ctx.restore();
    };

    if (style === "six") {
      for (let i = 0; i < 6; i++) drawSpoke((i * Math.PI) / 3, 0.085, 0.068);
    } else if (style === "five") {
      for (let i = 0; i < 5; i++) drawSpoke((i * Math.PI * 2) / 5, 0.145, 0.105);
    } else if (style === "twin") {
      for (let i = 0; i < 5; i++) {
        const base = (i * Math.PI * 2) / 5;
        drawSpoke(base - 0.15, 0.052, 0.044);
        drawSpoke(base + 0.15, 0.052, 0.044);
      }
    } else if (style === "ten") {
      for (let i = 0; i < 10; i++) drawSpoke((i * Math.PI) / 5, 0.055, 0.045);
    } else if (style === "mesh") {
      for (let i = 0; i < 8; i++) {
        const base = (i * Math.PI) / 4;
        ctx.save(); ctx.rotate(base);
        ctx.lineWidth = 0.048;
        ctx.beginPath();
        ctx.moveTo(0, 0.22); ctx.lineTo(-0.24, 0.90);
        ctx.moveTo(0, 0.22); ctx.lineTo(0.24, 0.90);
        ctx.stroke();
        ctx.restore();
      }
    } else if (style === "turbine") {
      for (let i = 0; i < 10; i++) drawSpoke((i * Math.PI) / 5, 0.072, 0.05, 0.22);
    }

    // Center hub + lug nuts
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(0, 0, 0.27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lite;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.032, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = mid;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 0.02;
    ctx.beginPath(); ctx.arc(0, 0, 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  function drawRims(ctx, car, style, rgbHex, W, H) {
    if (!style || !car.rims) return;
    for (const rim of car.rims) {
      const [cx, cy, rx, ry, rotDeg] = rim;
      ctx.save();
      ctx.translate(cx * W, cy * H);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.scale(rx * W, ry * H);
      drawRimFace(ctx, style, rgbHex);
      ctx.restore();
    }
  }

  // Headlight glow flare matching manifest lamps [x1,y1,w1,h1, x2,y2,w2,h2]
  function drawLamps(ctx, car, W, H, intensity = 1) {
    if (!car.lamps || intensity <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < car.lamps.length; i += 4) {
      const lx = car.lamps[i] * W;
      const ly = car.lamps[i + 1] * H;
      const lw = car.lamps[i + 2] * W;
      const lh = car.lamps[i + 3] * H;
      const cx = lx + lw * 0.5;
      const cy = ly + lh * 0.5;
      const rad = Math.max(lw, lh) * (i === 0 ? 2.5 : 2.9);

      // Soft outer blue-white halo (scaled gradient space so zero hard oval clip edge)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.08);
      ctx.scale(1.32, 0.78);
      const haloR = rad * 0.92;
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, haloR);
      halo.addColorStop(0, `rgba(235, 246, 255, ${0.88 * intensity})`);
      halo.addColorStop(0.18, `rgba(205, 228, 255, ${0.46 * intensity})`);
      halo.addColorStop(0.42, `rgba(145, 192, 255, ${0.14 * intensity})`);
      halo.addColorStop(0.72, `rgba(120, 170, 255, ${0.03 * intensity})`);
      halo.addColorStop(1, "rgba(120, 170, 255, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(-haloR, -haloR, haloR * 2, haloR * 2);
      ctx.restore();

      // Core hot LED lens
      ctx.fillStyle = `rgba(255,255,255,${0.92 * intensity})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, lw * 0.42, lh * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle horizontal anamorphic beam streak
      const beam = ctx.createLinearGradient(cx - rad * 1.5, cy, cx + rad * 0.85, cy);
      beam.addColorStop(0, "rgba(180,218,255,0)");
      beam.addColorStop(0.62, `rgba(225,240,255,${0.32 * intensity})`);
      beam.addColorStop(1, "rgba(180,218,255,0)");
      ctx.fillStyle = beam;
      ctx.fillRect(cx - rad * 1.5, cy - 3.2, rad * 2.35, 6.4);
    }
    ctx.restore();
  }

  async function renderCar(canvas, car, opts = {}) {
    if (!canvas || !car) return;
    const baseFile = car.images?.[0]?.file || "grey.webp";
    const baseUrl = `assets/library/${car.id}/${baseFile}`;
    const maskUrl = car.paint ? `assets/library/${car.id}/${car.paint}` : null;

    const [baseImg, maskImg] = await Promise.all([
      loadImage(baseUrl),
      maskUrl ? loadImage(maskUrl).catch(() => null) : Promise.resolve(null),
    ]);

    const W = canvas.width || 1200;
    const H = canvas.height || 710;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);

    // Subtle soft studio contact shadow under car
    if (car.soft_floor !== false) {
      const sh = ctx.createRadialGradient(W * 0.51, H * 0.67, 40, W * 0.51, H * 0.67, W * 0.44);
      sh.addColorStop(0, "rgba(0,0,0,0.68)");
      sh.addColorStop(0.6, "rgba(0,0,0,0.28)");
      sh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(W * 0.51, H * 0.67, W * 0.44, H * 0.13, -0.05, 0, Math.PI * 2);
      ctx.fill();
    }

    const carCanvas = getRepaintedCar(car, baseImg, maskImg, opts.paintHex || "");
    ctx.drawImage(carCanvas, 0, 0, W, H);

    // Wheel customization
    if (opts.rimStyle) {
      drawRims(ctx, car, opts.rimStyle, opts.rimRgb || "45484D", W, H);
    }

    // Perspective Pakistani number plate
    if (opts.plateText && car.plate_quad) {
      const pc = createPlateCanvas(opts.plateText, opts.plateStyle || "islamabad");
      drawWarpedQuad(ctx, pc, car.plate_quad, W, H);
    }

    // Headlight glow
    if (opts.headlights) {
      drawLamps(ctx, car, W, H, opts.lampIntensity ?? 1);
    }
  }

  function renderRimThumb(canvas, style, rgbHex) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(W * 0.44, H * 0.44);
    if (!style) {
      ctx.strokeStyle = "#7a7a80";
      ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.arc(0, 0, 0.85, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#5a5c62";
      ctx.beginPath(); ctx.arc(0, 0, 0.24, 0, Math.PI * 2); ctx.fill();
    } else {
      drawRimFace(ctx, style, rgbHex || "45484D");
    }
    ctx.restore();
  }

  function renderFlatPlate(canvas, text, style) {
    if (!canvas) return;
    const pc = createPlateCanvas(text, style);
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(pc, 0, 0, canvas.width, canvas.height);
  }

  return {
    PAINT_PRESETS,
    RIM_STYLES,
    RIM_COLOURS,
    PLATE_STYLES,
    renderCar,
    renderRimThumb,
    renderFlatPlate,
  };
})();
