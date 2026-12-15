// Scene definitions: three villages that share a stage but not a mood.
// Each difference knows where it lives (in 560x420 picture space), how
// generous its click target is, and what to call it when it is found.

export const PICTURE_W = 560;
export const PICTURE_H = 420;

const ALL_DIFFERENCES = [
  { id: "moon", x: 492, y: 50, r: 34, label: "The moon changed its face" },
  { id: "tower-lantern", x: 472, y: 112, r: 27, label: "The tower lantern went out" },
  { id: "window", x: 238, y: 240, r: 26, label: "A window lost its light" },
  { id: "sign", x: 334, y: 250, r: 28, label: "The shop sign was repainted" },
  { id: "awning", x: 148, y: 304, r: 34, label: "The stall awning changed colour" },
  { id: "cat", x: 394, y: 350, r: 30, label: "The cat wandered off" },
  { id: "tree-lantern", x: 92, y: 166, r: 27, label: "A tree lantern turned pink" },
  { id: "smoke", x: 166, y: 188, r: 30, label: "The chimney stopped smoking" },
  { id: "banner", x: 284, y: 202, r: 30, label: "The festival banner lost a stripe" },
  { id: "flowers", x: 58, y: 370, r: 30, label: "The flower bed changed colour" },
  { id: "boat", x: 478, y: 380, r: 34, label: "The little boat lost its sail" },
];

export const LEVELS = [
  {
    name: "Lantern Lane at dusk",
    short: "1 · Dusk",
    seconds: 120,
    hints: 3,
    differences: ALL_DIFFERENCES.slice(0, 7),
    palette: {
      skyTop: "#241b5e", skyMid: "#5b2a72", skyLow: "#e2703a",
      peakFar: "#3d2c6e", peakNear: "#2c2058", snow: "#f4e9ff",
      ground: "#2e2456", river: "#274b7a", riverLight: "#ffb36b",
      roof: "#8c3b34", roofDark: "#6e2b28", wall: "#f2d5a7", wallShade: "#dfb57f",
      wood: "#7a4a2b", leaf: "#2f7d5c", leafDark: "#1f5c42", trunk: "#5b3a24",
      glow: "#ffd166", accent: "#ff6b5e", teal: "#3fd0c9",
    },
    skyKind: "dusk",
  },
  {
    name: "Harbour Morning",
    short: "2 · Harbour",
    seconds: 150,
    hints: 3,
    differences: ALL_DIFFERENCES.slice(0, 9),
    palette: {
      skyTop: "#7fd4e8", skyMid: "#bfeef2", skyLow: "#ffe3b3",
      peakFar: "#7fb2c9", peakNear: "#4e86a8", snow: "#ffffff",
      ground: "#e8d9ae", river: "#2e9db8", riverLight: "#fff3c4",
      roof: "#c8553d", roofDark: "#a03e2c", wall: "#fff6e0", wallShade: "#f0dcb2",
      wood: "#8a5a33", leaf: "#3fa065", leafDark: "#2a7a4b", trunk: "#6b4527",
      glow: "#fff0b3", accent: "#ff7a59", teal: "#128091",
    },
    skyKind: "morning",
  },
  {
    name: "The Snowy Observatory",
    short: "3 · Snow",
    seconds: 180,
    hints: 4,
    differences: ALL_DIFFERENCES.slice(0, 11),
    palette: {
      skyTop: "#0d1b3e", skyMid: "#1d3468", skyLow: "#4a6fa5",
      peakFar: "#33507e", peakNear: "#223a63", snow: "#ffffff",
      ground: "#dfeaf6", river: "#7fb2d9", riverLight: "#ffffff",
      roof: "#4a3a6e", roofDark: "#372a54", wall: "#e8e2f2", wallShade: "#c9bfe0",
      wood: "#5b4030", leaf: "#2c5f5a", leafDark: "#1d4541", trunk: "#4a3226",
      glow: "#ffe9a8", accent: "#ff8a75", teal: "#7fe7dc",
    },
    skyKind: "snow",
  },
];

export function differenceAt(level, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of level.differences) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}
