// Paints one panel of the night market on a 600 x 540 canvas.
// drawMarketScene(ctx, level, altered, litCount) draws the original when
// altered is false and the changed twin when true: seven hooks in the
// painting check the flag and quietly swap a colour, a letter, a bulb,
// a scarf, a moon, a flag, or one piece of foreground goods. Everything
// else — the far skyline and pagoda, stars, rooftops, scrolls, garlands,
// cobble reflections, petals, fireflies — is seeded per stall, so both
// panels match pixel for pixel apart from the seven planted changes.
// The string of twelve tiny festival lanterns across the top lights up
// one by one as stalls are cleared (litCount); in Mirror Mode main.js
// flips the whole right panel, string included.

const W = 600;
const H = 540;

function seededRandom(seed) {
  let state = seed * 2654435761 % 4294967296;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawSky(ctx, level, rand) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, level.sky[0]);
  sky.addColorStop(0.55, level.sky[1]);
  sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 170; i++) {
    const x = rand() * W;
    const y = rand() * 250;
    const r = 0.7 + rand() * 1.8;
    ctx.globalAlpha = 0.3 + rand() * 0.7;
    ellipse(ctx, x, y, r, r, "#fff6d8");
    if (i % 17 === 0) { // a few four-point sparkles among the dots
      ctx.globalAlpha = 0.8;
      line(ctx, x - 6, y, x + 6, y, "#fff6d8", 1.4);
      line(ctx, x, y - 6, x, y + 6, "#fff6d8", 1.4);
    }
  }
  ctx.globalAlpha = 1;
  // One shooting star, seeded like everything else.
  const sx = 120 + rand() * 260, sy = 34 + rand() * 60;
  const tail = ctx.createLinearGradient(sx, sy, sx + 74, sy - 30);
  tail.addColorStop(0, "rgba(255,246,216,0.95)");
  tail.addColorStop(1, "rgba(255,246,216,0)");
  ctx.strokeStyle = tail;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + 74, sy - 30);
  ctx.stroke();
  ellipse(ctx, sx, sy, 3, 3, "#fff6d8");
}

// The far side of the market: a lighter skyline with a pagoda, tiny lit
// windows and strings of distant lantern dots, so the stall sits in a
// deep, busy town instead of in front of a flat backdrop.
function drawFarSkyline(ctx, level, rand) {
  ctx.fillStyle = "rgba(38,26,78,0.85)";
  const blocks = [
    [-16, 196, 92, 132], [64, 168, 70, 160], [196, 186, 84, 142],
    [318, 172, 76, 156], [452, 190, 82, 138], [528, 164, 88, 164],
  ];
  for (const [x, y, w, h] of blocks) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 3);
    ctx.lineTo(x + w / 2, y - 24);
    ctx.lineTo(x + w + 6, y + 3);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const wx = x + 8 + rand() * (w - 22);
      const wy = y + 14 + rand() * (h - 40);
      ctx.fillStyle = rand() > 0.4 ? "rgba(255,209,102,0.85)" : "rgba(90,72,140,0.8)";
      ctx.fillRect(wx, wy, 7, 10);
      ctx.fillStyle = "rgba(38,26,78,0.85)";
    }
  }
  // Pagoda rising behind the stall's left shoulder.
  const px = 238;
  ctx.fillStyle = "rgba(30,20,66,0.95)";
  ctx.fillRect(px - 13, 128, 26, 120);
  for (let tier = 0; tier < 4; tier++) {
    const ty = 138 + tier * 30, tw = 64 - tier * 9;
    ctx.beginPath();
    ctx.moveTo(px - tw / 2 - 8, ty + 10);
    ctx.quadraticCurveTo(px, ty - 16, px + tw / 2 + 8, ty + 10);
    ctx.quadraticCurveTo(px, ty + 2, px - tw / 2 - 8, ty + 10);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, px - tw / 2 - 8, ty + 8, 3.4, 3.4, "#ffd166");
    ellipse(ctx, px + tw / 2 + 8, ty + 8, 3.4, 3.4, "#ffd166");
  }
  line(ctx, px, 104, px, 126, "rgba(30,20,66,0.95)", 4);
  ellipse(ctx, px, 100, 5, 7, "#ffd166");
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = "rgba(255,209,102,0.9)";
    ctx.fillRect(px - 5, 150 + i * 22, 10, 13);
  }
  // Distant lantern strings sagging between the far roofs.
  const dotColors = ["#ffd166", "#ff8fa3", "#7be0d3", "#ffb703"];
  for (const [x1, y1, x2, y2] of [[30, 206, 210, 196], [386, 192, 574, 182]]) {
    ctx.strokeStyle = "rgba(16,10,38,0.7)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 34, x2, y2);
    ctx.stroke();
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 34) + t * t * y2;
      ctx.globalAlpha = 0.55 + rand() * 0.45;
      ellipse(ctx, x, y + 5, 3.6, 4.6, dotColors[i % dotColors.length]);
    }
    ctx.globalAlpha = 1;
  }
  // Two birds asleep on the near roof ridge, and chimney smoke.
  ctx.strokeStyle = "rgba(14,9,34,0.95)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const bx of [138, 158]) {
    ellipse(ctx, bx, 186, 8, 6, "rgba(14,9,34,0.95)");
    ellipse(ctx, bx + 7, 180, 4.6, 4.6, "rgba(14,9,34,0.95)");
    ctx.beginPath();
    ctx.moveTo(bx - 7, 188);
    ctx.lineTo(bx - 15, 194);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(230,222,255,0.4)";
  ctx.lineWidth = 5;
  for (const cx of [420, 566]) { // clear of the planted bulb and hero lantern
    ctx.beginPath();
    ctx.moveTo(cx, 196);
    ctx.bezierCurveTo(cx - 12, 172, cx + 14, 158, cx + 2, 134);
    ctx.stroke();
  }
}

function drawMoon(ctx, altered) {
  const glow = ctx.createRadialGradient(528, 66, 6, 528, 66, 62);
  glow.addColorStop(0, "rgba(255,236,170,0.55)");
  glow.addColorStop(1, "rgba(255,236,170,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(458, 0, 142, 140);
  ellipse(ctx, 528, 66, 27, 27, "#ffeec2");
  ellipse(ctx, 518, 58, 5, 5, "#f2d894");
  ellipse(ctx, 538, 76, 4, 4, "#f2d894");
  if (!altered) {
    // The original is a crescent: bite a sky-coloured disc out of it.
    ellipse(ctx, 512, 56, 24, 24, "#33205f");
  }
}

function drawRooftops(ctx, level, rand) {
  ctx.fillStyle = level.roof;
  const houses = [
    [-10, 238, 120, 90], [96, 214, 96, 114], [404, 220, 104, 108], [496, 246, 118, 82],
  ];
  for (const [x, y, w, h] of houses) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 4);
    ctx.lineTo(x + w / 2, y - 34);
    ctx.lineTo(x + w + 8, y + 4);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const wx = x + 12 + rand() * (w - 30);
      const wy = y + 16 + rand() * (h - 44);
      ctx.fillStyle = rand() > 0.35 ? "#ffd166" : "#4a3a75";
      ctx.fillRect(wx, wy, 11, 15);
      ctx.strokeStyle = "rgba(10,6,26,0.8)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(wx, wy, 11, 15);
      line(ctx, wx + 5.5, wy, wx + 5.5, wy + 15, "rgba(10,6,26,0.8)", 1.4);
      ctx.fillStyle = level.roof;
    }
    // Roof-tile arcs along the eaves.
    ctx.strokeStyle = "rgba(255,220,170,0.14)";
    ctx.lineWidth = 2;
    for (let tx = x + 6; tx < x + w - 4; tx += 15) {
      ctx.beginPath();
      ctx.arc(tx, y + 6, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
}

function drawLantern(ctx, x, y, w, h, color, glowAlpha = 0.35) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, w * 1.5);
  glow.addColorStop(0, `rgba(255,190,90,${glowAlpha})`);
  glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - w * 1.5, y - w * 1.5, w * 3, w * 3);
  ellipse(ctx, x, y, w / 2, h / 2, color);
  ctx.strokeStyle = "rgba(90,20,20,0.45)";
  ctx.lineWidth = 1.6;
  for (const t of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(t) * w * 0.5 + 2, h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x, y, w * 0.22, h * 0.34, "rgba(255,240,190,0.75)");
  roundRect(ctx, x - w * 0.2, y - h / 2 - 5, w * 0.4, 8, 3, "#8a5527");
  roundRect(ctx, x - w * 0.2, y + h / 2 - 3, w * 0.4, 8, 3, "#8a5527");
  line(ctx, x, y + h / 2 + 5, x, y + h / 2 + 20, "#ffd166", 3);
  ellipse(ctx, x, y + h / 2 + 23, 4, 6, "#ffd166");
}

function drawHeroLantern(ctx, level, altered) {
  line(ctx, 96, 0, 96, 70, "#2a1a4a", 3);
  const color = altered ? level.heroLanternAlt : level.heroLantern;
  drawLantern(ctx, 96, 118, 74, 92, color, 0.5);
  ctx.fillStyle = "rgba(255,247,230,0.92)";
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("福", 96, 120);
}

function drawStringLights(ctx, altered) {
  const strings = [
    { x1: 150, y1: 26, cx: 320, cy: 96, x2: 492, y2: 30 },
    { x1: 8, y1: 120, cx: 250, cy: 196, x2: 452, y2: 166 },
    { x1: 452, y1: 166, cx: 540, cy: 150, x2: 600, y2: 104 },
  ];
  const bulbColors = ["#ffd166", "#ff8fa3", "#8dff6a", "#7be0d3", "#ffb703"];
  strings.forEach((s, si) => {
    ctx.strokeStyle = "rgba(20,12,44,0.85)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
    ctx.stroke();
    const count = si === 0 ? 11 : 9;
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const x = (1 - t) * (1 - t) * s.x1 + 2 * (1 - t) * t * s.cx + t * t * s.x2;
      const y = (1 - t) * (1 - t) * s.y1 + 2 * (1 - t) * t * s.cy + t * t * s.y2;
      const isPlantedBulb = si === 1 && i === count - 1;
      const bx = isPlantedBulb ? 452 : x;
      const by = isPlantedBulb ? 166 : y + 9;
      line(ctx, bx, by - 9, bx, by - 3, "#2a1a4a", 2);
      if (isPlantedBulb && altered) {
        ellipse(ctx, bx, by + 3, 7, 9, "#574e6e");
        ellipse(ctx, bx - 2, by, 2.4, 3.4, "#8d84a8");
      } else {
        const c = isPlantedBulb ? "#ffd166" : bulbColors[(i + si * 2) % bulbColors.length];
        const glow = ctx.createRadialGradient(bx, by + 3, 1, bx, by + 3, 17);
        glow.addColorStop(0, "rgba(255,214,120,0.65)");
        glow.addColorStop(1, "rgba(255,214,120,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(bx - 18, by - 15, 36, 36);
        ellipse(ctx, bx, by + 3, 6.4, 8.4, c);
        ellipse(ctx, bx - 2, by, 2, 3, "rgba(255,255,255,0.85)");
      }
    }
  });
}

// The story in one string: twelve tiny festival lanterns across the
// top of the scene, one per stall. Cleared stalls glow gold; the rest
// hang dim until their seven differences are found.
function drawFestivalString(ctx, litCount) {
  const x1 = 178, x2 = 422, yTop = 14, sag = 17;
  ctx.strokeStyle = "rgba(20,12,44,0.9)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1 - 14, yTop - 4);
  ctx.quadraticCurveTo(300, yTop + sag * 2, x2 + 14, yTop - 4);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const x = x1 + t * (x2 - x1);
    const y = yTop + Math.sin(t * Math.PI) * sag;
    const lit = i < litCount;
    line(ctx, x, y - 4, x, y + 2, "#2a1a4a", 2);
    if (lit) {
      const glow = ctx.createRadialGradient(x, y + 10, 1, x, y + 10, 17);
      glow.addColorStop(0, "rgba(255,200,90,0.8)");
      glow.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 18, y - 8, 36, 36);
    }
    ellipse(ctx, x, y + 10, 7.5, 9.5, lit ? "#ffb703" : "#4c4368");
    ellipse(ctx, x, y + 10, 3.4, 6, lit ? "#ffe9b8" : "#5d5478");
    roundRect(ctx, x - 3.4, y - 1, 6.8, 3.4, 1.6, "#8a5527");
    roundRect(ctx, x - 3.4, y + 18, 6.8, 3.4, 1.6, "#8a5527");
  }
}

function drawBunting(ctx, level, altered) {
  const colors = ["#ff5964", "#ffd166", "#2ec4b6", "#ff8fa3", "#7be0d3", "#ffb703", "#c77dff"];
  ctx.strokeStyle = "rgba(20,12,44,0.9)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(118, 96);
  ctx.quadraticCurveTo(300, 152, 482, 96);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.11;
    const x = (1 - t) * (1 - t) * 118 + 2 * (1 - t) * t * 300 + t * t * 482;
    const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 152 + t * t * 96;
    const isCenter = i === 4;
    const fx = isCenter ? 300 : x;
    const fy = isCenter ? 124 : y;
    let color = colors[i % colors.length];
    if (isCenter) color = altered ? level.buntingAlt : level.bunting;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx - 17, fy);
    ctx.lineTo(fx + 17, fy);
    ctx.lineTo(fx, fy + 34);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, fx, fy + 11, 3.2, 3.2, "rgba(255,247,230,0.85)");
  }
}

function drawGround(ctx, rand) {
  const ground = ctx.createLinearGradient(0, 462, 0, H);
  ground.addColorStop(0, "#4a3566");
  ground.addColorStop(1, "#2c1e47");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 462, W, H - 462);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 12; i++) {
      const x = 26 + i * 50 + (row % 2) * 24 + rand() * 8;
      const y = 478 + row * 17;
      ellipse(ctx, x, y, 21, 7.5, row % 2 ? "#5a4378" : "#513b70");
      ellipse(ctx, x - 6, y - 2, 9, 2.6, "rgba(255,220,170,0.16)");
    }
  }
  ellipse(ctx, 300, 492, 250, 26, "rgba(255,180,90,0.10)");
  // Lantern light pooling and shimmering on the wet cobbles: puddles
  // with coloured reflections under the stall, hero lantern and cat.
  const puddles = [
    [110, 512, 74, "rgba(255,120,110,0.20)"], [300, 522, 120, "rgba(255,190,90,0.22)"],
    [486, 514, 66, "rgba(255,170,80,0.18)"], [196, 532, 54, "rgba(123,224,211,0.14)"],
    [404, 534, 58, "rgba(255,143,163,0.14)"],
  ];
  for (const [x, y, rx, color] of puddles) {
    ellipse(ctx, x, y, rx, 9, "rgba(24,16,52,0.55)");
    ellipse(ctx, x, y - 1, rx * 0.86, 6.4, color);
    for (let i = 0; i < 7; i++) {
      const sx = x - rx * 0.7 + rand() * rx * 1.4;
      const sy = y - 4 + rand() * 8;
      line(ctx, sx, sy, sx + 9 + rand() * 16, sy, "rgba(255,233,184,0.35)", 1.8);
    }
  }
  // Fallen petals and confetti scattered over the stones.
  const petalColors = ["#ff8fa3", "#ffd166", "#c77dff", "#ffe9b8"];
  for (let i = 0; i < 46; i++) {
    const x = 16 + rand() * 568;
    const y = 468 + rand() * 66;
    ctx.globalAlpha = 0.4 + rand() * 0.55;
    ellipse(ctx, x, y, 3.6, 2, petalColors[i % petalColors.length]);
  }
  ctx.globalAlpha = 1;
}

function drawAwning(ctx, level) {
  const x = 138, y = 196, w = 324, h = 34;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = level.awning[i % 2];
    ctx.beginPath();
    ctx.moveTo(x + i * (w / 12), y + 12);
    ctx.lineTo(x + i * (w / 12) + 5, y - 8);
    ctx.lineTo(x + (i + 1) * (w / 12) - 5, y - 8);
    ctx.lineTo(x + (i + 1) * (w / 12), y + 12);
    ctx.lineTo(x + (i + 1) * (w / 12), y + h);
    ctx.arc(x + (i + 0.5) * (w / 12), y + h, w / 24, 0, Math.PI);
    ctx.lineTo(x + i * (w / 12), y + h);
    ctx.closePath();
    ctx.fill();
  }
  line(ctx, x, y + 12, x + w, y + 12, "rgba(60,25,10,0.35)", 3);
}

function drawStallSign(ctx, level, altered) {
  roundRect(ctx, 198, 214, 204, 48, 10, "#5d3a1e");
  roundRect(ctx, 204, 220, 192, 36, 8, "#ffe9b8");
  ctx.fillStyle = "#7a2d12";
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(altered ? level.signAltText : level.signText, 300, 239);
  ellipse(ctx, 216, 238, 5, 5, "#c9184a");
  ellipse(ctx, 384, 238, 5, 5, "#c9184a");
}

function drawJar(ctx, x, y, color) {
  roundRect(ctx, x - 11, y - 16, 22, 30, 7, color);
  roundRect(ctx, x - 8, y - 21, 16, 7, 3, "#8a5527");
  ellipse(ctx, x - 4, y - 6, 3.4, 7, "rgba(255,255,255,0.5)");
}

function drawFruitBasket(ctx, x, y, colors, rand) {
  for (let row = 0; row < 3; row++) {
    const n = 5 - row;
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * 19 + (rand() - 0.5) * 3;
      const fy = y - row * 15;
      ellipse(ctx, fx, fy, 10.5, 10.5, colors[(i + row) % colors.length]);
      ellipse(ctx, fx - 3.5, fy - 3.5, 3.2, 3.2, "rgba(255,255,255,0.55)");
      ellipse(ctx, fx + 3, fy - 10, 4.6, 2.4, "#57a773");
    }
  }
  ctx.fillStyle = "#a06a35";
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 8);
  ctx.lineTo(x + 52, y + 8);
  ctx.lineTo(x + 42, y + 30);
  ctx.lineTo(x - 42, y + 30);
  ctx.closePath();
  ctx.fill();
  line(ctx, x - 50, y + 17, x + 50, y + 17, "#7a4a2b", 3);
  line(ctx, x - 46, y + 25, x + 46, y + 25, "#7a4a2b", 3);
}

function drawBowl(ctx, x, y, scale = 1, steam = true) {
  if (steam) {
    ctx.strokeStyle = "rgba(255,247,230,0.75)";
    ctx.lineWidth = 3 * scale;
    ctx.lineCap = "round";
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * scale, y - 14 * scale);
      ctx.bezierCurveTo(
        x + (dx - 7) * scale, y - 26 * scale,
        x + (dx + 7) * scale, y - 34 * scale,
        x + dx * scale, y - 46 * scale,
      );
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  ctx.arc(x, y, 30 * scale, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y, 30 * scale, 8 * scale, "#f4a259");
  ellipse(ctx, x - 9 * scale, y - 1, 8 * scale, 3.4 * scale, "#ffe9b8");
  ellipse(ctx, x + 10 * scale, y + 1, 7 * scale, 3 * scale, "#57a773");
  line(ctx, x + 6 * scale, y - 4 * scale, x + 34 * scale, y - 30 * scale, "#7a4a2b", 3.4 * scale);
  line(ctx, x + 13 * scale, y - 2 * scale, x + 41 * scale, y - 24 * scale, "#7a4a2b", 3.4 * scale);
  roundRect(ctx, x - 13 * scale, y + 24 * scale, 26 * scale, 6 * scale, 3, "#c9184a");
}

function drawTeapot(ctx, x, y, scale = 1, color = "#7be0d3") {
  ctx.strokeStyle = "rgba(255,247,230,0.7)";
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - 30 * scale);
  ctx.bezierCurveTo(x - 7 * scale, y - 40 * scale, x + 7 * scale, y - 48 * scale, x, y - 58 * scale);
  ctx.stroke();
  ellipse(ctx, x, y, 27 * scale, 21 * scale, color);
  ellipse(ctx, x - 8 * scale, y - 7 * scale, 9 * scale, 6 * scale, "rgba(255,255,255,0.45)");
  // Spout, handle, lid knob, painted band.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + 20 * scale, y - 8 * scale);
  ctx.lineTo(x + 42 * scale, y - 22 * scale);
  ctx.lineTo(x + 44 * scale, y - 14 * scale);
  ctx.lineTo(x + 24 * scale, y + 4 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6 * scale;
  ctx.beginPath();
  ctx.arc(x - 28 * scale, y - 2 * scale, 12 * scale, Math.PI * 0.6, Math.PI * 1.55);
  ctx.stroke();
  ellipse(ctx, x, y - 20 * scale, 12 * scale, 5 * scale, "#fff3d6");
  ellipse(ctx, x, y - 25 * scale, 4.6 * scale, 4.6 * scale, "#c9184a");
  ctx.strokeStyle = "rgba(255,243,214,0.85)";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.ellipse(x, y + 6 * scale, 24 * scale, 13 * scale, 0, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawCup(ctx, x, y, scale = 1, color = "#fff3d6") {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 13 * scale, y - 8 * scale);
  ctx.lineTo(x + 13 * scale, y - 8 * scale);
  ctx.lineTo(x + 9 * scale, y + 9 * scale);
  ctx.lineTo(x - 9 * scale, y + 9 * scale);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y - 8 * scale, 13 * scale, 3.6 * scale, "#b3543f");
  ellipse(ctx, x, y + 12 * scale, 15 * scale, 3.4 * scale, "rgba(255,243,214,0.8)");
}

function drawSpiceBowl(ctx, x, y, color, scale = 1) {
  // A heaped cone of ground spice in a brass bowl.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 24 * scale, y);
  ctx.quadraticCurveTo(x - 8 * scale, y - 30 * scale, x, y - 34 * scale);
  ctx.quadraticCurveTo(x + 8 * scale, y - 30 * scale, x + 24 * scale, y);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x - 7 * scale, y - 16 * scale, 6 * scale, 10 * scale, "rgba(255,255,255,0.28)");
  ctx.fillStyle = "#c98a2d";
  ctx.beginPath();
  ctx.arc(x, y, 27 * scale, 0.06 * Math.PI, 0.94 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y, 27 * scale, 6 * scale, "#e0aa4e");
  roundRect(ctx, x - 10 * scale, y + 22 * scale, 20 * scale, 5 * scale, 2, "#8a5a1d");
}

function drawBouquet(ctx, x, y, colors, rand, scale = 1) {
  for (let i = 0; i < 9; i++) {
    const fx = x + (rand() - 0.5) * 52 * scale;
    const fy = y - 26 * scale - rand() * 30 * scale;
    line(ctx, x, y + 6 * scale, fx, fy + 6 * scale, "#3d7a4a", 3 * scale);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ellipse(ctx, fx + Math.cos(a) * 7 * scale, fy + Math.sin(a) * 7 * scale,
        6.4 * scale, 6.4 * scale, colors[i % colors.length]);
    }
    ellipse(ctx, fx, fy, 4.6 * scale, 4.6 * scale, "#ffd166");
  }
  ctx.fillStyle = "#7a4a2b";
  ctx.beginPath();
  ctx.moveTo(x - 24 * scale, y);
  ctx.lineTo(x + 24 * scale, y);
  ctx.lineTo(x + 17 * scale, y + 34 * scale);
  ctx.lineTo(x - 17 * scale, y + 34 * scale);
  ctx.closePath();
  ctx.fill();
  line(ctx, x - 22 * scale, y + 10 * scale, x + 22 * scale, y + 10 * scale, "#5d3a1e", 3.4 * scale);
  ellipse(ctx, x, y, 24 * scale, 5 * scale, "#93592f");
}

function drawCandyJar(ctx, x, y, color, scale = 1) {
  roundRect(ctx, x - 17 * scale, y - 24 * scale, 34 * scale, 44 * scale, 9 * scale, "rgba(220,240,255,0.32)");
  for (let i = 0; i < 7; i++) {
    const cx = x + ((i % 3) - 1) * 10 * scale;
    const cy = y + 12 * scale - Math.floor(i / 3) * 13 * scale;
    ellipse(ctx, cx, cy, 6.4 * scale, 6.4 * scale, [color, "#ffd166", "#ff8fa3"][i % 3]);
    ellipse(ctx, cx - 2 * scale, cy - 2 * scale, 2 * scale, 2 * scale, "rgba(255,255,255,0.8)");
  }
  roundRect(ctx, x - 19 * scale, y - 31 * scale, 38 * scale, 9 * scale, 4 * scale, "#c9184a");
  ellipse(ctx, x, y - 34 * scale, 5 * scale, 5 * scale, "#ffd166");
}

function drawLollipop(ctx, x, y, color, scale = 1) {
  line(ctx, x, y + 8 * scale, x, y + 40 * scale, "#fff3d6", 4.4 * scale);
  ellipse(ctx, x, y, 17 * scale, 17 * scale, color);
  ctx.strokeStyle = "rgba(255,243,214,0.95)";
  ctx.lineWidth = 3.6 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let t = 0; t <= Math.PI * 5; t += 0.35) {
    const r = 2 + t * 0.85 * scale;
    const px = x + Math.cos(t) * r, py = y + Math.sin(t) * r;
    if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawShelfGoods(ctx, level, rand) {
  const shelfY = [318, 372];
  for (const y of shelfY) {
    roundRect(ctx, 162, y + 14, 276, 9, 4, level.stallWood);
  }
  if (level.goods === "fruit") {
    drawFruitBasket(ctx, 222, 292, ["#ff9f43", "#ffb703", "#ff7b54"], rand);
    drawFruitBasket(ctx, 378, 292, ["#c9184a", "#ff5964", "#ff8fa3"], rand);
    drawFruitBasket(ctx, 222, 346, ["#8ac926", "#57a773", "#ffd166"], rand);
    drawFruitBasket(ctx, 378, 346, ["#ff7b54", "#c77dff", "#ffb703"], rand);
    drawJar(ctx, 300, 300, "#2ec4b6");
    drawJar(ctx, 300, 354, "#ff8fa3");
  } else if (level.goods === "lanterns") {
    const colors = ["#ff5964", "#ffb703", "#2ec4b6", "#ff8fa3", "#c77dff", "#ffd166"];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 6; i++) {
        const x = 192 + i * 44;
        const y = 292 + row * 54;
        line(ctx, x, y - 26, x, y - 16, "#2a1a4a", 2);
        drawLantern(ctx, x, y, 34, 42, colors[(i + row * 3) % colors.length], 0.22);
      }
    }
  } else if (level.goods === "noodles") {
    drawBowl(ctx, 216, 300, 0.92);
    drawBowl(ctx, 300, 300, 0.92);
    drawBowl(ctx, 384, 300, 0.92);
    drawBowl(ctx, 216, 354, 0.92);
    drawBowl(ctx, 384, 354, 0.92);
    drawJar(ctx, 300, 352, "#c9184a");
    for (const x of [258, 342]) drawJar(ctx, x, 354, "#2ec4b6");
  } else if (level.goods === "tea") {
    drawTeapot(ctx, 222, 298, 0.95, "#7be0d3");
    drawTeapot(ctx, 378, 298, 0.95, "#ff8fa3");
    drawCup(ctx, 282, 306, 0.95);
    drawCup(ctx, 318, 306, 0.95, "#ffe9b8");
    drawTeapot(ctx, 300, 352, 0.95, "#ffd166");
    drawCup(ctx, 216, 360, 0.95, "#ffe9b8");
    drawCup(ctx, 384, 360, 0.95);
    drawJar(ctx, 258, 354, "#2ec4b6");
    drawJar(ctx, 342, 354, "#c77dff");
  } else if (level.goods === "spice") {
    const spiceColors = ["#c9184a", "#ffb703", "#ff7b54", "#8ac926", "#c77dff", "#e0aa4e"];
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 3; i++) {
        drawSpiceBowl(ctx, 222 + i * 78, 306 + row * 54, spiceColors[i + row * 3], 0.92);
      }
    }
  } else if (level.goods === "flowers") {
    const flowerColors = ["#ff8fa3", "#ffd166", "#c77dff", "#ff5964"];
    drawBouquet(ctx, 222, 300, flowerColors, rand, 0.82);
    drawBouquet(ctx, 300, 300, flowerColors.slice(1), rand, 0.82);
    drawBouquet(ctx, 378, 300, flowerColors, rand, 0.82);
    drawBouquet(ctx, 222, 354, flowerColors.slice(2), rand, 0.82);
    drawBouquet(ctx, 378, 354, flowerColors.slice(1), rand, 0.82);
    drawJar(ctx, 300, 354, "#ff8fa3");
  } else { // sweets
    drawCandyJar(ctx, 216, 300, "#ff5964", 0.95);
    drawCandyJar(ctx, 300, 300, "#2ec4b6", 0.95);
    drawCandyJar(ctx, 384, 300, "#c77dff", 0.95);
    drawLollipop(ctx, 216, 340, "#ff5964", 0.9);
    drawLollipop(ctx, 258, 346, "#ffb703", 0.8);
    drawCandyJar(ctx, 342, 354, "#ff8fa3", 0.95);
    drawLollipop(ctx, 396, 340, "#2ec4b6", 0.9);
    drawJar(ctx, 300, 354, "#ffd166");
  }
}

function drawStall(ctx, level, rand) {
  // Back wall and posts, with a dotted wallpaper pattern.
  roundRect(ctx, 156, 258, 288, 150, 8, "#3a2560");
  for (let wy = 272; wy < 400; wy += 24) {
    for (let wx = 172 + ((wy / 24) % 2) * 14; wx < 436; wx += 28) {
      ellipse(ctx, wx, wy, 3, 3, "rgba(255,209,102,0.16)");
    }
  }
  roundRect(ctx, 150, 196, 14, 282, 6, level.stallWood);
  roundRect(ctx, 436, 196, 14, 282, 6, level.stallWood);
  // Hanging menu scrolls at the stall's shoulders, glyphs and all.
  for (const sx of [172, 428]) {
    roundRect(ctx, sx - 13, 264, 26, 96, 4, "#f4e3bc");
    roundRect(ctx, sx - 16, 258, 32, 8, 4, "#8a5527");
    roundRect(ctx, sx - 16, 358, 32, 8, 4, "#8a5527");
    ctx.fillStyle = "#7a2d12";
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const glyphs = sx < 300 ? ["茶", "市", "夜"] : ["灯", "花", "月"];
    glyphs.forEach((g, i) => ctx.fillText(g, sx, 288 + i * 28));
  }
  // Strings of dried chillies and herbs tied to the posts.
  for (const px of [157, 443]) {
    for (let i = 0; i < 6; i++) {
      const cy = 300 + i * 17;
      ellipse(ctx, px, cy, 5, 8, i % 2 ? "#c9184a" : "#ff7b54");
      ellipse(ctx, px, cy - 8, 3, 3, "#57a773");
    }
  }
  drawShelfGoods(ctx, level, rand);
  // A flower garland swagged under the shelf boards.
  for (const gy of [338]) {
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const gx = 168 + t * 264;
      const gy2 = gy + Math.sin(t * Math.PI) * 12;
      ellipse(ctx, gx, gy2, 5, 5, ["#ff8fa3", "#ffd166", "#8ac926"][i % 3]);
      ellipse(ctx, gx, gy2, 2, 2, "#fff7e6");
    }
  }
  // Hanging mini lanterns along the awning edge.
  const colors = ["#ff5964", "#ffd166", "#2ec4b6", "#ff8fa3", "#ffb703"];
  for (let i = 0; i < 7; i++) {
    const x = 176 + i * 42;
    if (x > 250 && x < 350) continue; // keep the sign clear
    line(ctx, x, 228, x, 240, "#2a1a4a", 2);
    drawLantern(ctx, x, 256, 24, 30, colors[i % colors.length], 0.2);
  }
  drawAwning(ctx, level);
  // Counter with goods and a price-tag row.
  roundRect(ctx, 146, 392, 308, 86, 8, level.counter);
  roundRect(ctx, 140, 382, 320, 16, 7, "#a06a35");
  for (let i = 0; i < 6; i++) {
    const x = 176 + i * 50;
    roundRect(ctx, x, 414, 34, 44, 5, i % 2 ? "#8a5527" : "#7a4a2b");
    roundRect(ctx, x + 6, 422, 22, 15, 3, "#ffe9b8");
    ellipse(ctx, x + 17, 429, 4, 4, "#c9184a");
  }
  // Wood grain and a garland along the counter front.
  for (const gy of [406, 466]) line(ctx, 152, gy, 448, gy, "rgba(60,32,12,0.35)", 2.4);
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const gx = 158 + t * 284;
    const gy = 466 + Math.sin(t * Math.PI) * 9;
    ellipse(ctx, gx, gy, 4.6, 4.6, ["#ffd166", "#ff8fa3", "#7be0d3"][i % 3]);
  }
  drawJar(ctx, 196, 374, "#ffd166");
  drawJar(ctx, 404, 374, "#7be0d3");
  ellipse(ctx, 300, 380, 34, 9, "#5d3a1e");
  ellipse(ctx, 300, 376, 30, 8, "#ffd166");
}

function drawCrate(ctx, x, y, w = 104, h = 56) {
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 6, "#a06a35");
  for (const t of [-0.28, 0, 0.28]) {
    line(ctx, x - w / 2 + 5, y + t * h, x + w / 2 - 5, y + t * h, "#7a4a2b", 4);
  }
  line(ctx, x - w / 2 + 8, y - h / 2 + 4, x - w / 2 + 8, y + h / 2 - 4, "#7a4a2b", 5);
  line(ctx, x + w / 2 - 8, y - h / 2 + 4, x + w / 2 - 8, y + h / 2 - 4, "#7a4a2b", 5);
}

function drawForegroundGoods(ctx, level, altered, rand) {
  drawCrate(ctx, 168, 472);
  if (level.goods === "fruit") {
    drawFruitBasket(ctx, 168, 424, ["#ff9f43", "#ffb703", "#ff7b54"], rand);
    if (altered) {
      ellipse(ctx, 168, 386, 13, 13, "#ff9f43");
      ellipse(ctx, 163, 381, 4, 4, "rgba(255,255,255,0.6)");
      ellipse(ctx, 176, 374, 6, 3, "#57a773");
    }
  } else if (level.goods === "lanterns") {
    drawLantern(ctx, 132, 430, 44, 54, "#ff5964", 0.25);
    drawLantern(ctx, 204, 430, 44, 54, "#2ec4b6", 0.25);
    if (!altered) drawLantern(ctx, 168, 392, 44, 54, "#ffb703", 0.3);
  } else if (level.goods === "noodles") {
    roundRect(ctx, 128, 446, 80, 12, 6, "#7a4a2b");
    roundRect(ctx, 138, 458, 10, 30, 4, "#5d3a1e");
    roundRect(ctx, 188, 458, 10, 30, 4, "#5d3a1e");
    drawBowl(ctx, 168, 428, 1.05);
    if (altered) drawBowl(ctx, 168, 398, 0.78, false);
  } else if (level.goods === "tea") {
    drawTeapot(ctx, 128, 436, 1.0, "#7be0d3");
    drawTeapot(ctx, 210, 436, 1.0, "#ff8fa3");
    drawCup(ctx, 168, 452, 1.0);
    if (altered) drawTeapot(ctx, 168, 394, 0.92, "#ffd166");
  } else if (level.goods === "spice") {
    drawSpiceBowl(ctx, 126, 442, "#c9184a", 1.0);
    drawSpiceBowl(ctx, 212, 442, "#ffb703", 1.0);
    if (altered) drawSpiceBowl(ctx, 168, 404, "#8ac926", 0.92);
  } else if (level.goods === "flowers") {
    drawBouquet(ctx, 168, 442, ["#ff8fa3", "#ffd166", "#c77dff", "#ff5964"], rand, 1.05);
    if (altered) {
      line(ctx, 168, 442, 168, 384, "#3d7a4a", 4);
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ellipse(ctx, 168 + Math.cos(a) * 11, 376 + Math.sin(a) * 11, 9.5, 9.5, "#ff5964");
      }
      ellipse(ctx, 168, 376, 7, 7, "#ffd166");
      ellipse(ctx, 180, 410, 10, 5, "#57a773");
    }
  } else { // sweets
    drawCandyJar(ctx, 128, 440, "#ff5964", 1.05);
    drawCandyJar(ctx, 210, 440, "#2ec4b6", 1.05);
    drawLollipop(ctx, 140, 402, "#ffb703", 0.85);
    drawLollipop(ctx, 198, 402, "#c77dff", 0.85);
    if (altered) drawLollipop(ctx, 168, 388, "#ff5964", 1.0);
  }
}

function drawCat(ctx, level, altered) {
  const x = 486, y = 462;
  ellipse(ctx, x, y + 34, 44, 9, "rgba(0,0,0,0.3)");
  // Tail curling up beside the body.
  ctx.strokeStyle = "#e8873a";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 26);
  ctx.bezierCurveTo(x + 62, y + 18, x + 58, y - 26, x + 40, y - 34);
  ctx.stroke();
  ctx.strokeStyle = "#c96a24";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 52, y - 8);
  ctx.lineTo(x + 60, y - 2);
  ctx.stroke();
  // Body and head.
  ellipse(ctx, x, y + 12, 38, 30, "#f49b45");
  ellipse(ctx, x, y + 20, 24, 20, "#ffd9ae");
  ellipse(ctx, x - 4, y - 26, 27, 24, "#f49b45");
  for (const s of [-1, 1]) {
    ctx.fillStyle = "#f49b45";
    ctx.beginPath();
    ctx.moveTo(x - 4 + s * 22, y - 40);
    ctx.lineTo(x - 4 + s * 30, y - 62);
    ctx.lineTo(x - 4 + s * 6, y - 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ff8fa3";
    ctx.beginPath();
    ctx.moveTo(x - 4 + s * 20, y - 44);
    ctx.lineTo(x - 4 + s * 25, y - 56);
    ctx.lineTo(x - 4 + s * 11, y - 49);
    ctx.closePath();
    ctx.fill();
  }
  // Stripes, closed happy eyes, nose, whiskers.
  for (const dx of [-14, -4, 6]) line(ctx, x + dx, y - 48, x + dx, y - 40, "#c96a24", 4);
  ctx.strokeStyle = "#5d3410";
  ctx.lineWidth = 3.4;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x - 4 + s * 12, y - 28, 6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    for (const dy of [-2, 4]) {
      line(ctx, x - 4 + s * 16, y - 16 + dy, x - 4 + s * 34, y - 18 + dy * 1.6, "rgba(255,247,230,0.8)", 1.8);
    }
  }
  ellipse(ctx, x - 4, y - 17, 4.4, 3.2, "#c9184a");
  // Paws.
  ellipse(ctx, x - 18, y + 38, 13, 7, "#f49b45");
  ellipse(ctx, x + 14, y + 38, 13, 7, "#f49b45");
  if (!altered) {
    // The market cat's scarf (a different colour at every stall),
    // with a dangling tail.
    ctx.strokeStyle = level.scarf;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(x - 4, y - 8, 21, Math.PI * 0.15, Math.PI * 0.9);
    ctx.stroke();
    roundRect(ctx, x + 8, y + 2, 13, 30, 6, level.scarf);
    line(ctx, x + 11, y + 30, x + 11, y + 38, "#ffd166", 3);
    line(ctx, x + 17, y + 30, x + 17, y + 38, "#ffd166", 3);
  }
}

function drawShopper(ctx, x, y, coat, hat, flip) {
  ellipse(ctx, x, y + 66, 30, 7, "rgba(0,0,0,0.3)");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 64);
  ctx.quadraticCurveTo(x - 24, y + 6, x - 12, y - 16);
  ctx.lineTo(x + 12, y - 16);
  ctx.quadraticCurveTo(x + 24, y + 6, x + 20, y + 64);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y - 30, 15, 16, "#f2c49b");
  ellipse(ctx, x, y - 42, 27, 8, hat);
  ellipse(ctx, x, y - 48, 15, 9, hat);
  line(ctx, x + flip * 14, y + 2, x + flip * 30, y + 30, coat, 11);
  roundRect(ctx, x + flip * 30 - 13, y + 30, 27, 32, 5, "#ffd166");
  ellipse(ctx, x + flip * 30, y + 30, 8, 8, "#ff9f43");
  ellipse(ctx, x + flip * 22, y + 28, 7, 7, "#8ac926");
}

function drawSideProps(ctx, rand) {
  // Left: barrels and a plant.
  for (const [x, y] of [[52, 452], [96, 466]]) {
    roundRect(ctx, x - 24, y - 34, 48, 68, 14, "#8a5527");
    line(ctx, x - 24, y - 12, x + 24, y - 12, "#5d3a1e", 5);
    line(ctx, x - 24, y + 14, x + 24, y + 14, "#5d3a1e", 5);
    ellipse(ctx, x, y - 34, 24, 7, "#a06a35");
  }
  // Right: potted plant and stacked baskets.
  roundRect(ctx, 548, 448, 44, 40, 6, "#c9184a");
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    line(ctx, 570, 448, 570 + Math.cos(a) * 44, 448 + Math.sin(a) * 48, "#57a773", 6);
    ellipse(ctx, 570 + Math.cos(a) * 46, 448 + Math.sin(a) * 50, 9, 5, "#8ac926");
  }
  drawCrate(ctx, 536, 402, 84, 44);
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 508 + i * 15, 376 + (i % 2) * 6, 9, 9, ["#ffd166", "#ff8fa3", "#7be0d3"][i % 3]);
  }
  // Fireflies drifting over the cobbles.
  for (let i = 0; i < 26; i++) {
    const x = 30 + rand() * 540;
    const y = 300 + rand() * 200;
    ctx.globalAlpha = 0.35 + rand() * 0.5;
    ellipse(ctx, x, y, 2.4, 2.4, "#ffe98a");
  }
  ctx.globalAlpha = 1;
  // Foreground trim, identical in both panels: grass tufts and small
  // potted herbs along the bottom edge, fallen petals in the air.
  for (const gx of [24, 66, 262, 338, 560]) {
    for (let i = 0; i < 6; i++) {
      const lean = (i - 2.5) * 5;
      line(ctx, gx, 540, gx + lean, 540 - 20 - (i % 3) * 7, "#2f6b46", 3.4);
    }
  }
  for (const [px, py] of [[286, 512], [318, 518]]) {
    roundRect(ctx, px - 13, py, 26, 20, 4, "#a34a3f");
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.4;
      line(ctx, px, py, px + Math.cos(a) * 20, py + Math.sin(a) * 22, "#57a773", 3.6);
      ellipse(ctx, px + Math.cos(a) * 21, py + Math.sin(a) * 23, 5.4, 3.4, "#8ac926");
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = 24 + rand() * 552;
    const y = 210 + rand() * 260;
    ctx.globalAlpha = 0.3 + rand() * 0.45;
    ellipse(ctx, x, y, 3.8, 2.2, i % 2 ? "#ff8fa3" : "#ffe9b8");
  }
  ctx.globalAlpha = 1;
}

export function drawMarketScene(ctx, level, altered, litCount = 0) {
  const rand = seededRandom(level.seed);
  drawSky(ctx, level, rand);
  drawMoon(ctx, altered);
  drawFarSkyline(ctx, level, seededRandom(level.seed + 3));
  drawRooftops(ctx, level, rand);
  drawFestivalString(ctx, litCount);
  drawStringLights(ctx, altered);
  drawBunting(ctx, level, altered);
  drawHeroLantern(ctx, level, altered);
  drawGround(ctx, seededRandom(level.seed + 5));
  drawStall(ctx, level, seededRandom(level.seed + 9));
  drawStallSign(ctx, level, altered);
  drawSideProps(ctx, seededRandom(level.seed + 13));
  drawShopper(ctx, 66, 372, "#2a6f77", "#ffd166", 1);
  drawShopper(ctx, 540, 300, "#7b2d5e", "#ff8fa3", -1);
  drawForegroundGoods(ctx, level, altered, seededRandom(level.seed + 17));
  drawCat(ctx, level, altered);
}
