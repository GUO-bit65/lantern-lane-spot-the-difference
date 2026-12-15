// Painting the two pictures. One deterministic painter draws both panels;
// the right panel is handed the set of difference ids to quietly alter, so
// everything else — every star, stone and roof tile — lands identically.

import { PICTURE_W, PICTURE_H } from "./scenes.js";

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(ctx, x, y, w, h, fill, radius = 0) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function stroke(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function lantern(ctx, x, y, r, color, glowColor) {
  if (glowColor) {
    const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.1);
    glow.addColorStop(0, glowColor);
    glow.addColorStop(1, "rgba(255,190,90,0)");
    circle(ctx, x, y, r * 3.1, glow);
  }
  ellipse(ctx, x, y, r * 0.82, r, color);
  ctx.strokeStyle = "rgba(90,35,15,0.55)";
  ctx.lineWidth = 1.2;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.abs(k) + r * 0.18), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, x - r * 0.42, y - r - 3, r * 0.84, 4, "#6e2b1d", 2);
  box(ctx, x - r * 0.42, y + r - 1, r * 0.84, 4, "#6e2b1d", 2);
  stroke(ctx, [[x, y + r + 3], [x, y + r + 10]], "#d94f3d", 2);
}

function paintSky(ctx, level, altered, rand) {
  const p = level.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, 250);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(0.55, p.skyMid);
  sky.addColorStop(1, p.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PICTURE_W, PICTURE_H);

  if (level.skyKind !== "morning") {
    for (let i = 0; i < 90; i++) {
      const x = rand() * PICTURE_W;
      const y = rand() * 170;
      const r = 0.7 + rand() * 1.5;
      ctx.globalAlpha = 0.35 + rand() * 0.65;
      circle(ctx, x, y, r, "#ffffff");
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      stroke(ctx, [[492 + Math.cos(a) * 34, 50 + Math.sin(a) * 34],
                   [492 + Math.cos(a) * 46, 50 + Math.sin(a) * 46]], "#ffdf8a", 4);
    }
    ctx.globalAlpha = 1;
  }

  // The moon (or morning sun) — difference "moon".
  const halo = ctx.createRadialGradient(492, 50, 4, 492, 50, 58);
  halo.addColorStop(0, "rgba(255,240,190,0.85)");
  halo.addColorStop(1, "rgba(255,240,190,0)");
  circle(ctx, 492, 50, 58, halo);
  circle(ctx, 492, 50, 27, level.skyKind === "morning" ? "#ffd94d" : "#fdf3d8");
  if (level.skyKind !== "morning") {
    circle(ctx, 482, 42, 5, "rgba(190,170,140,0.5)");
    circle(ctx, 502, 60, 4, "rgba(190,170,140,0.45)");
    circle(ctx, 496, 38, 3, "rgba(190,170,140,0.4)");
  }
  if (altered.has("moon")) {
    // A bite taken out of it: crescent at dusk, a cloud-shadow by day.
    circle(ctx, 508, 40, 23, p.skyTop);
    if (level.skyKind === "morning") circle(ctx, 508, 40, 23, "rgba(140,190,215,0.9)");
  }

  // Clouds.
  ctx.globalAlpha = level.skyKind === "morning" ? 0.95 : 0.5;
  const cloud = level.skyKind === "morning" ? "#ffffff" : "#cbb8e8";
  for (const [cx, cy, s] of [[92, 52, 1], [238, 34, 0.75], [368, 66, 0.9], [150, 96, 0.6]]) {
    ellipse(ctx, cx, cy, 34 * s, 12 * s, cloud);
    ellipse(ctx, cx + 22 * s, cy + 3 * s, 26 * s, 10 * s, cloud);
    ellipse(ctx, cx - 24 * s, cy + 4 * s, 24 * s, 9 * s, cloud);
  }
  ctx.globalAlpha = 1;

  // Birds, far off.
  ctx.strokeStyle = level.skyKind === "morning" ? "#33627a" : "#241b4a";
  ctx.lineWidth = 2;
  for (const [bx, by, s] of [[170, 78, 1], [202, 64, 0.8], [322, 92, 0.9], [352, 76, 0.7]]) {
    ctx.beginPath();
    ctx.arc(bx - 6 * s, by, 6 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(bx + 6 * s, by, 6 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function paintPeaks(ctx, level) {
  const p = level.palette;
  poly(ctx, [[-10, 230], [70, 118], [140, 196], [215, 96], [300, 205], [380, 122], [455, 210], [570, 130], [570, 240], [-10, 240]], p.peakFar);
  for (const [x, y, w] of [[70, 118, 30], [215, 96, 36], [380, 122, 30]]) {
    poly(ctx, [[x - w / 2, y + 26], [x, y], [x + w / 2, y + 26], [x + 8, y + 19], [x, y + 27], [x - 9, y + 18]], p.snow);
  }
  poly(ctx, [[-10, 255], [95, 168], [185, 238], [290, 158], [395, 242], [490, 176], [570, 238], [570, 265], [-10, 265]], p.peakNear);
  ctx.fillStyle = p.ground;
  ctx.fillRect(0, 252, PICTURE_W, PICTURE_H - 252);
  ellipse(ctx, 280, 262, 330, 42, p.ground);
}

function paintTower(ctx, level, altered) {
  const p = level.palette;
  // Hill shoulder the tower stands on.
  ellipse(ctx, 486, 252, 96, 58, p.peakNear);
  if (level.skyKind === "morning") {
    // Lighthouse: striped, with a lamp room.
    poly(ctx, [[456, 238], [464, 138], [488, 138], [496, 238]], "#fff6e8");
    poly(ctx, [[459, 206], [493, 206], [495, 228], [457, 228]], "#d94f3d");
    poly(ctx, [[462, 164], [490, 164], [491, 184], [461, 184]], "#d94f3d");
    box(ctx, 458, 122, 36, 18, "#33475e", 3);
    poly(ctx, [[452, 124], [476, 102], [500, 124]], "#22344a");
  } else if (level.skyKind === "snow") {
    // Observatory: stone drum and a dome with its slit open.
    box(ctx, 446, 168, 62, 72, "#aebbd6", 4);
    box(ctx, 446, 168, 62, 9, "#8d99b8", 4);
    box(ctx, 466, 206, 20, 34, "#3a2c54", 8);
    windowPane(ctx, 452, 186, true, "rgba(255,200,110,0.4)");
    ctx.beginPath();
    ctx.arc(477, 170, 38, Math.PI, 0);
    ctx.fillStyle = "#e6edfa";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(477, 170, 38, Math.PI, 0);
    ctx.strokeStyle = "#8d99b8";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    poly(ctx, [[470, 134], [484, 134], [488, 170], [466, 170]], "#223a63");
    stroke(ctx, [[477, 150], [502, 122]], "#e8eefc", 7);
    circle(ctx, 504, 120, 6, "#e8eefc");
  } else {
    // Pagoda: three eaved roofs.
    box(ctx, 452, 196, 44, 46, "#7a3b2e", 2);
    box(ctx, 458, 158, 32, 40, "#8c4634", 2);
    box(ctx, 464, 126, 20, 34, "#7a3b2e", 2);
    for (const [cx, y, w] of [[474, 198, 74], [474, 160, 60], [474, 128, 46]]) {
      poly(ctx, [[cx - w / 2, y], [cx - w / 2 + 8, y - 6], [cx, y - 18], [cx + w / 2 - 8, y - 6], [cx + w / 2, y], [cx, y + 5]], "#3a2c54");
    }
    stroke(ctx, [[474, 110], [474, 96]], "#ffd166", 3);
    circle(ctx, 474, 93, 4, "#ffd166");
  }
  // The tower lantern — difference "tower-lantern".
  stroke(ctx, [[472, 96], [472, 102]], "#2c2058", 2);
  if (altered.has("tower-lantern")) {
    lantern(ctx, 472, 112, 10, "#5a5f73", null);
  } else {
    lantern(ctx, 472, 112, 10, "#ffb84d", "rgba(255,190,90,0.55)");
  }
}

function paintTree(ctx, level, altered) {
  const p = level.palette;
  stroke(ctx, [[66, 330], [62, 252], [50, 206]], p.trunk, 13);
  stroke(ctx, [[62, 258], [30, 216]], p.trunk, 8);
  stroke(ctx, [[60, 246], [104, 204]], p.trunk, 8);
  stroke(ctx, [[58, 232], [86, 184]], p.trunk, 6);
  const blobs = [[48, 176, 44], [96, 158, 40], [70, 128, 38], [118, 196, 30], [26, 214, 30]];
  for (const [x, y, r] of blobs) circle(ctx, x, y, r, p.leafDark);
  for (const [x, y, r] of blobs) circle(ctx, x - 6, y - 8, r * 0.72, p.leaf);
  if (level.skyKind === "snow") {
    for (const [x, y, r] of blobs) ellipse(ctx, x - 4, y - r * 0.62, r * 0.66, r * 0.26, "#ffffff");
  }
  // Blossom / fruit dots.
  const rand = seededRandom(77);
  for (let i = 0; i < 42; i++) {
    const [bx, by, br] = blobs[i % blobs.length];
    const a = rand() * Math.PI * 2;
    const d = rand() * br * 0.8;
    circle(ctx, bx + Math.cos(a) * d, by + Math.sin(a) * d, 2.6,
      level.skyKind === "dusk" ? "#ffb7c9" : "#ffdf6b");
  }
  // Hanging lanterns; the middle one is difference "tree-lantern".
  stroke(ctx, [[40, 196], [40, 208]], "#2c2058", 2);
  lantern(ctx, 40, 220, 9, "#ff8a5e", "rgba(255,160,90,0.4)");
  stroke(ctx, [[92, 140], [92, 154]], "#2c2058", 2);
  lantern(ctx, 92, 166, 10, altered.has("tree-lantern") ? "#ff7fd4" : "#ffc857",
    "rgba(255,200,110,0.5)");
  stroke(ctx, [[122, 210], [122, 220]], "#2c2058", 2);
  lantern(ctx, 122, 232, 8, "#7fe7dc", "rgba(127,231,220,0.35)");
}

function house(ctx, level, x, y, w, h, opts = {}) {
  const p = level.palette;
  box(ctx, x, y, w, h, opts.wall || p.wall, 3);
  box(ctx, x, y + h - 10, w, 10, p.wallShade, 3);
  // Roof with upturned eaves and tile lines.
  poly(ctx, [[x - 9, y + 4], [x + 2, y - 4], [x + w / 2, y - 30], [x + w - 2, y - 4], [x + w + 9, y + 4], [x + w / 2, y + 9]], p.roof);
  ctx.strokeStyle = p.roofDark;
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    stroke(ctx, [[x - 6 + (w / 2 + 6) * t, y + 3 - 26 * t + 8 * t * t],
                 [x + w + 6 - (w / 2 + 6) * t, y + 3 - 26 * t + 8 * t * t]], p.roofDark, 1.4);
  }
  if (level.skyKind === "snow") {
    poly(ctx, [[x - 4, y - 1], [x + w / 2, y - 31], [x + w + 4, y - 1], [x + w / 2, y + 4]], "rgba(255,255,255,0.9)");
  }
  // Timber framing.
  ctx.strokeStyle = "rgba(122,74,43,0.65)";
  ctx.lineWidth = 3;
  stroke(ctx, [[x + 3, y + 6], [x + 3, y + h - 4]], "rgba(122,74,43,0.65)", 3);
  stroke(ctx, [[x + w - 3, y + 6], [x + w - 3, y + h - 4]], "rgba(122,74,43,0.65)", 3);
}

function windowPane(ctx, x, y, lit, glowColor) {
  if (lit) {
    const glow = ctx.createRadialGradient(x + 11, y + 13, 2, x + 11, y + 13, 34);
    glow.addColorStop(0, glowColor);
    glow.addColorStop(1, "rgba(255,190,90,0)");
    circle(ctx, x + 11, y + 13, 34, glow);
  }
  box(ctx, x, y, 22, 26, lit ? "#ffd98a" : "#2c3a5e", 3);
  stroke(ctx, [[x + 11, y], [x + 11, y + 26]], "#7a4a2b", 2.5);
  stroke(ctx, [[x, y + 13], [x + 22, y + 13]], "#7a4a2b", 2.5);
  ctx.strokeStyle = "#7a4a2b";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, 22, 26);
}

function paintHouses(ctx, level, altered) {
  const p = level.palette;

  // House 1 with the chimney — difference "smoke".
  house(ctx, level, 118, 222, 86, 84);
  box(ctx, 158, 182, 16, 26, "#9a5a44", 2);
  box(ctx, 155, 178, 22, 7, "#7a4232", 2);
  if (!altered.has("smoke")) {
    ctx.globalAlpha = 0.75;
    circle(ctx, 166, 168, 7, "#e8e2f2");
    circle(ctx, 158, 154, 9, "#e8e2f2");
    circle(ctx, 164, 138, 11, "#e8e2f2");
    circle(ctx, 154, 120, 13, "#e8e2f2");
    ctx.globalAlpha = 1;
  }
  windowPane(ctx, 132, 240, true, "rgba(255,200,110,0.45)");
  box(ctx, 168, 262, 24, 44, "#6e3b26", 9);
  circle(ctx, 186, 285, 2.6, "#ffd166");

  // House 2 — its upper window is difference "window".
  house(ctx, level, 212, 230, 82, 76, { wall: level.skyKind === "morning" ? "#ffe9d2" : undefined });
  windowPane(ctx, 227, 227, !altered.has("window"), "rgba(255,200,110,0.5)");
  windowPane(ctx, 260, 227, true, "rgba(255,200,110,0.4)");
  box(ctx, 242, 268, 22, 38, "#54406e", 8);
  circle(ctx, 259, 288, 2.4, "#ffd166");

  // Festival banner strung between poles — difference "banner".
  stroke(ctx, [[284, 176], [284, 236]], p.wood, 4);
  ctx.beginPath();
  ctx.moveTo(252, 184);
  ctx.quadraticCurveTo(284, 198, 316, 184);
  ctx.strokeStyle = "rgba(40,30,70,0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const flagColors = ["#ff6b5e", "#ffc857", "#3fd0c9", "#ff8ac2", "#7fb2ff"];
  for (let i = 0; i < 5; i++) {
    const fx = 256 + i * 13;
    const fy = 187 + Math.sin((i / 4) * Math.PI) * 7;
    poly(ctx, [[fx, fy], [fx + 11, fy], [fx + 5.5, fy + 15]], flagColors[i]);
  }
  // The big banner itself.
  box(ctx, 268, 196, 32, 15, "#fff3d6", 3);
  if (altered.has("banner")) {
    box(ctx, 268, 196, 32, 7, "#ff6b5e", 3);
  } else {
    box(ctx, 268, 196, 32, 5, "#ff6b5e", 2);
    box(ctx, 268, 201, 32, 5, "#ffc857", 0);
    box(ctx, 268, 206, 32, 5, "#3fd0c9", 2);
  }

  // House 3 with the hanging shop sign — difference "sign".
  house(ctx, level, 302, 218, 88, 88);
  windowPane(ctx, 356, 238, true, "rgba(255,200,110,0.45)");
  box(ctx, 356, 272, 24, 34, "#6e3b26", 8);
  stroke(ctx, [[334, 222], [334, 232]], "#4a3226", 3);
  const signColor = altered.has("sign") ? "#ff6b5e" : "#128091";
  box(ctx, 318, 232, 32, 36, signColor, 5);
  ctx.strokeStyle = "#fff3d6";
  ctx.lineWidth = 2;
  ctx.strokeRect(321.5, 235.5, 25, 29);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(altered.has("sign") ? "茶" : "灯", 334, 258);

  // House 4, smaller, tucked toward the tower.
  house(ctx, level, 400, 238, 70, 68, { wall: level.skyKind === "snow" ? "#dfe6f4" : undefined });
  windowPane(ctx, 414, 254, true, "rgba(255,200,110,0.4)");
  box(ctx, 442, 272, 20, 34, "#54406e", 7);
}

function person(ctx, x, y, coat, hat, scale = 1) {
  const s = scale;
  ellipse(ctx, x, y + 34 * s, 13 * s, 4 * s, "rgba(0,0,0,0.25)");
  poly(ctx, [[x - 9 * s, y + 34 * s], [x - 6 * s, y + 8 * s], [x + 6 * s, y + 8 * s], [x + 9 * s, y + 34 * s]], coat);
  circle(ctx, x, y, 7.5 * s, "#f2c49b");
  poly(ctx, [[x - 10 * s, y - 4 * s], [x, y - 14 * s], [x + 10 * s, y - 4 * s]], hat);
  stroke(ctx, [[x - 6 * s, y + 14 * s], [x - 13 * s, y + 24 * s]], coat, 4.5 * s);
  stroke(ctx, [[x + 6 * s, y + 14 * s], [x + 12 * s, y + 22 * s]], coat, 4.5 * s);
}

function stall(ctx, level, x, y, w, awningA, awningB) {
  const p = level.palette;
  box(ctx, x + 4, y + 26, w - 8, 34, p.wood, 3);
  box(ctx, x, y + 20, w, 10, "#9a6a3d", 3);
  stroke(ctx, [[x + 6, y + 26], [x + 6, y - 6]], p.wood, 5);
  stroke(ctx, [[x + w - 6, y + 26], [x + w - 6, y - 6]], p.wood, 5);
  // Striped awning with a scalloped edge.
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 6 + (i * (w + 12)) / stripes;
    const sw = (w + 12) / stripes;
    poly(ctx, [[sx, y - 18], [sx + sw, y - 18], [sx + sw - 2, y + 1], [sx + 2, y + 1]],
      i % 2 ? awningB : awningA);
    circle(ctx, sx + sw / 2, y + 1, sw / 2 - 2, i % 2 ? awningB : awningA);
  }
  // Goods: jars, fruit piles, bread.
  const rand = seededRandom(x);
  for (let i = 0; i < 6; i++) {
    const gx = x + 12 + i * ((w - 24) / 5);
    circle(ctx, gx, y + 16, 6, ["#ff8a5e", "#ffd166", "#ff6b8a", "#8ad46b"][i % 4]);
    circle(ctx, gx - 4, y + 19, 4.5, ["#ffd166", "#ff6b5e", "#8ad46b", "#ffb36b"][i % 4]);
  }
  for (let i = 0; i < 3; i++) {
    box(ctx, x + 10 + i * 26, y + 40, 20, 16, "#a97a48", 2);
    stroke(ctx, [[x + 10 + i * 26, y + 48], [x + 30 + i * 26, y + 48]], "#7a5630", 2);
  }
  void rand;
}

function paintMarket(ctx, level, altered) {
  const p = level.palette;
  // Lantern string across the lane.
  ctx.beginPath();
  ctx.moveTo(96, 252);
  ctx.quadraticCurveTo(280, 286, 464, 252);
  ctx.strokeStyle = "rgba(35,25,65,0.85)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const stringColors = ["#ff8a5e", "#ffc857", "#ff7fa5", "#7fe7dc", "#ffb36b", "#ff8a5e", "#ffc857"];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const lx = 96 + (464 - 96) * t;
    const ly = 252 + 34 * 2 * t * (1 - t) + 8;
    lantern(ctx, lx, ly, 8, stringColors[i], "rgba(255,190,100,0.35)");
  }

  // Left stall — its awning is difference "awning".
  stall(ctx, level, 92, 300, 112,
    altered.has("awning") ? "#128091" : "#e2543e", "#fff3d6");
  // Right stall, teal in every version.
  stall(ctx, level, 372, 306, 104, "#2a9d8f", "#fff3d6");

  person(ctx, 228, 316, "#3a6ea5", "#ffd166");
  person(ctx, 262, 322, "#c94f6d", "#fff3d6", 0.92);
  person(ctx, 344, 318, "#2a9d8f", "#e2543e");
  person(ctx, 66, 330, "#7a5ea8", "#ffc857", 0.9);
  // A child pointing at the jars.
  person(ctx, 214, 336, "#ffb84d", "#3fd0c9", 0.62);

  // Stone path down the middle.
  const rand = seededRandom(9);
  for (let i = 0; i < 7; i++) {
    const py = 322 + i * 13;
    const pw = 26 + i * 7;
    ellipse(ctx, 282 + (rand() - 0.5) * 10, py, pw / 2, 6,
      level.skyKind === "snow" ? "#b9c9de" : "rgba(230,215,190,0.5)");
  }
  void p;
}

function paintRiver(ctx, level, altered) {
  const p = level.palette;
  const river = ctx.createLinearGradient(0, 356, 0, 420);
  river.addColorStop(0, p.river);
  river.addColorStop(1, level.skyKind === "morning" ? "#1d7d99" : "#1a3260");
  ctx.fillStyle = river;
  ctx.beginPath();
  ctx.moveTo(0, 368);
  ctx.quadraticCurveTo(180, 352, 340, 364);
  ctx.quadraticCurveTo(470, 374, 560, 362);
  ctx.lineTo(560, 420);
  ctx.lineTo(0, 420);
  ctx.closePath();
  ctx.fill();

  // Reflections: shimmering dashes under the lanterns.
  const rand = seededRandom(31);
  ctx.globalAlpha = 0.65;
  for (let i = 0; i < 46; i++) {
    const x = rand() * 540 + 10;
    const y = 372 + rand() * 42;
    const w = 8 + rand() * 22;
    box(ctx, x, y, w, 2.4, i % 3 ? p.riverLight : "#ffffff", 2);
  }
  ctx.globalAlpha = 1;

  // Arched bridge.
  ctx.beginPath();
  ctx.moveTo(238, 378);
  ctx.quadraticCurveTo(356, 322, 474, 378);
  ctx.lineTo(474, 392);
  ctx.quadraticCurveTo(356, 342, 238, 392);
  ctx.closePath();
  ctx.fillStyle = "#8a5a3d";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(238, 374);
  ctx.quadraticCurveTo(356, 318, 474, 374);
  ctx.strokeStyle = "#6e452a";
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const bx = 238 + (474 - 238) * t;
    const by = 374 - Math.sin(t * Math.PI) * 40;
    stroke(ctx, [[bx, by], [bx, by - 17]], "#6e452a", 4);
  }
  ctx.beginPath();
  ctx.moveTo(238, 356);
  ctx.quadraticCurveTo(356, 300, 474, 356);
  ctx.strokeStyle = "#7a4f30";
  ctx.lineWidth = 4;
  ctx.stroke();
  lantern(ctx, 252, 344, 8, "#ffc857", "rgba(255,200,110,0.45)");
  lantern(ctx, 460, 344, 8, "#ff8a5e", "rgba(255,160,90,0.45)");

  // The cat on the bridge rail — difference "cat".
  if (!altered.has("cat")) {
    // A ginger cat, sitting where it can supervise the whole lane.
    const cx = 394;
    const cy = 334;
    ellipse(ctx, cx, cy + 13, 16, 11, "#e8873a");
    ellipse(ctx, cx - 2, cy + 15, 9, 7, "#f7c489");
    circle(ctx, cx - 12, cy, 10, "#e8873a");
    poly(ctx, [[cx - 20, cy - 6], [cx - 19, cy - 16], [cx - 11, cy - 8]], "#e8873a");
    poly(ctx, [[cx - 9, cy - 8], [cx - 4, cy - 16], [cx - 1, cy - 6]], "#e8873a");
    poly(ctx, [[cx - 18, cy - 8], [cx - 17.5, cy - 13], [cx - 13, cy - 8]], "#ffb7c9");
    ctx.beginPath();
    ctx.arc(cx + 17, cy + 4, 12, Math.PI * 0.85, Math.PI * 1.95);
    ctx.strokeStyle = "#e8873a";
    ctx.lineWidth = 5.5;
    ctx.stroke();
    stroke(ctx, [[cx + 4, cy + 6], [cx + 4, cy + 12]], "#c96a28", 3);
    stroke(ctx, [[cx + 10, cy + 7], [cx + 10, cy + 13]], "#c96a28", 3);
    circle(ctx, cx - 16, cy - 1, 1.9, "#2c2058");
    circle(ctx, cx - 8, cy - 1, 1.9, "#2c2058");
    circle(ctx, cx - 12, cy + 3, 1.6, "#c94f6d");
  }

  // Little boat — difference "boat" takes its sail.
  const bx = 478;
  const by = 396;
  poly(ctx, [[bx - 34, by], [bx + 34, by], [bx + 24, by + 13], [bx - 24, by + 13]], "#7a4a2b");
  box(ctx, bx - 36, by - 4, 72, 6, "#9a6a3d", 3);
  stroke(ctx, [[bx, by - 2], [bx, by - 42]], "#5b3a24", 3.5);
  if (!altered.has("boat")) {
    poly(ctx, [[bx + 3, by - 40], [bx + 3, by - 8], [bx + 27, by - 8]], "#fff3d6");
    poly(ctx, [[bx - 3, by - 36], [bx - 3, by - 8], [bx - 21, by - 8]], "#ffb36b");
    circle(ctx, bx + 12, by - 20, 4, "#e2543e");
  }
  lantern(ctx, bx - 30, by - 12, 6, "#ffc857", "rgba(255,200,110,0.4)");

  // Reeds and lily pads on the left bank.
  for (let i = 0; i < 9; i++) {
    const rx = 118 + i * 13;
    stroke(ctx, [[rx, 392], [rx + (i % 3 - 1) * 5, 366]], "#2f7d5c", 3);
    ellipse(ctx, rx + (i % 3 - 1) * 5, 364, 3, 7, "#8a6a42");
  }
  ellipse(ctx, 168, 404, 15, 5, "#2f8f6b");
  ellipse(ctx, 202, 412, 11, 4, "#37a377");
  circle(ctx, 166, 401, 4, "#ff8ac2");
}

function paintForeground(ctx, level, altered) {
  const p = level.palette;
  // Flower bed, bottom left — difference "flowers".
  ellipse(ctx, 58, 382, 56, 20, level.skyKind === "snow" ? "#cfe0f2" : "#24402e");
  const rand = seededRandom(55);
  const flowerColor = altered.has("flowers") ? "#9b7ff2" : "#ff6b8a";
  for (let i = 0; i < 30; i++) {
    const x = 14 + rand() * 92;
    const y = 366 + rand() * 26;
    circle(ctx, x, y, 3.4, i % 4 === 0 ? "#ffd166" : flowerColor);
    circle(ctx, x, y, 1.3, "#fff3d6");
  }
  // Grass tufts and snow sparkle.
  for (let i = 0; i < 36; i++) {
    const x = rand() * 556 + 2;
    const y = 330 + rand() * 34;
    if (level.skyKind === "snow") {
      circle(ctx, x, y, 1.6, "rgba(255,255,255,0.9)");
    } else {
      stroke(ctx, [[x, y], [x - 3, y - 8]], p.leaf, 2);
      stroke(ctx, [[x, y], [x + 3, y - 9]], p.leaf, 2);
    }
  }
  // Falling snow / drifting petals.
  if (level.skyKind === "snow") {
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 70; i++) {
      circle(ctx, rand() * 560, rand() * 420, 1 + rand() * 2.2, "#ffffff");
    }
    ctx.globalAlpha = 1;
  }
  // Soft vignette so the picture feels printed, not flat.
  const vig = ctx.createRadialGradient(280, 205, 190, 280, 210, 390);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(10,6,30,0.28)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PICTURE_W, PICTURE_H);
}

export function paintScene(canvas, level, alteredIds) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / PICTURE_W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const altered = new Set(alteredIds);
  const rand = seededRandom(20261215);
  paintSky(ctx, level, altered, rand);
  paintPeaks(ctx, level);
  paintTower(ctx, level, altered);
  paintTree(ctx, level, altered);
  paintHouses(ctx, level, altered);
  paintMarket(ctx, level, altered);
  paintRiver(ctx, level, altered);
  paintForeground(ctx, level, altered);
}
