// Game state and interaction: hunting, hints, the lens, the clock.
// Painting lives in paint.js, scene data in scenes.js, sound in audio.js.

import { LEVELS, PICTURE_W, PICTURE_H, differenceAt } from "./scenes.js";
import { paintScene } from "./paint.js";
import {
  playFind, playMiss, playHint, playWin, playLose, playTick,
  setSoundEnabled, soundEnabled,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const els = {
  tabs: $("level-tabs"), time: $("time"), score: $("score"),
  remaining: $("remaining"), hints: $("hints"), hintBtn: $("hint-btn"),
  zoomBtn: $("zoom-btn"), pauseBtn: $("pause-btn"), soundBtn: $("sound-btn"),
  timerFill: $("timer-fill"), stage: $("stage"), lens: $("lens"),
  lensCanvas: $("lens-canvas"), toast: $("toast"), overlay: $("overlay"),
  overlayEyebrow: $("overlay-eyebrow"), overlayTitle: $("overlay-title"),
  overlayText: $("overlay-text"), overlayBtn: $("overlay-btn"),
  overlayFine: $("overlay-fine"), progress: $("progress"),
  sceneName: $("scene-name"),
  panels: [
    { wrap: $("panel-left"), canvas: $("canvas-left"), markers: $("markers-left") },
    { wrap: $("panel-right"), canvas: $("canvas-right"), markers: $("markers-right") },
  ],
};

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  hintsLeft: 3,
  secondsLeft: 120,
  totalSeconds: 120,
  playing: false,
  paused: false,
  finished: false,
  completed: new Set(),
  lensOn: false,
  crosshair: null,
  lastTickSecond: -1,
  toastTimer: 0,
};

function level() {
  return LEVELS[state.levelIndex];
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function toast(message, sticky = false) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(state.toastTimer);
  if (!sticky) {
    state.toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }
}

function renderTabs() {
  els.tabs.innerHTML = "";
  LEVELS.forEach((lvl, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = lvl.short;
    btn.className = [
      i === state.levelIndex ? "active" : "",
      state.completed.has(i) ? "done" : "",
    ].join(" ");
    btn.addEventListener("click", () => startLevel(i));
    els.tabs.appendChild(btn);
  });
}

function renderHud() {
  const lvl = level();
  els.time.textContent = formatTime(state.secondsLeft);
  els.time.classList.toggle("danger", state.playing && state.secondsLeft <= 15);
  els.score.textContent = String(state.score);
  els.remaining.textContent = String(lvl.differences.length - state.found.size);
  els.hints.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = !state.playing || state.hintsLeft <= 0;
  els.timerFill.style.width = `${Math.max(0, (state.secondsLeft / state.totalSeconds) * 100)}%`;
  els.sceneName.textContent =
    `Scene ${state.levelIndex + 1} · ${lvl.name} · ${state.found.size} of ${lvl.differences.length} found`;
  els.progress.innerHTML = "";
  lvl.differences.forEach((diff) => {
    const dot = document.createElement("i");
    if (state.found.has(diff.id)) dot.className = "found";
    els.progress.appendChild(dot);
  });
  renderTabs();
}

function paintPanels() {
  const lvl = level();
  paintScene(els.panels[0].canvas, lvl, []);
  paintScene(els.panels[1].canvas, lvl, lvl.differences.map((d) => d.id));
}

function placeMarker(panel, diff) {
  const marker = document.createElement("div");
  marker.className = "marker";
  marker.style.left = `${(diff.x / PICTURE_W) * 100}%`;
  marker.style.top = `${(diff.y / PICTURE_H) * 100}%`;
  marker.style.width = `${(diff.r * 2.15 / PICTURE_W) * 100}%`;
  panel.markers.appendChild(marker);
}

function burst(panel, diff) {
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement("div");
    spark.className = "spark";
    const angle = (i / 14) * Math.PI * 2;
    const dist = 34 + (i % 4) * 13;
    spark.style.left = `${(diff.x / PICTURE_W) * 100}%`;
    spark.style.top = `${(diff.y / PICTURE_H) * 100}%`;
    spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    panel.markers.appendChild(spark);
    setTimeout(() => spark.remove(), 800);
  }
}

function showOverlay({ eyebrow, title, text, button, fine }) {
  els.overlayEyebrow.textContent = eyebrow;
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayBtn.textContent = button;
  els.overlayFine.textContent = fine;
  els.overlay.hidden = false;
}

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.hintsLeft = level().hints;
  state.secondsLeft = level().seconds;
  state.totalSeconds = level().seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  els.pauseBtn.textContent = "Pause";
  els.overlay.hidden = true;
  els.toast.classList.remove("show");
  for (const panel of els.panels) panel.markers.innerHTML = "";
  paintPanels();
  renderHud();
  toast(`${level().name} — ${level().differences.length} differences hiding`, false);
}

function finishLevel(won) {
  state.playing = false;
  state.finished = true;
  const lvl = level();
  if (won) {
    const bonus = Math.ceil(state.secondsLeft) * 10;
    state.score += bonus;
    state.completed.add(state.levelIndex);
    playWin();
    renderHud();
    const last = state.levelIndex === LEVELS.length - 1;
    showOverlay({
      eyebrow: last ? "every scene, solved" : `${lvl.name} — complete`,
      title: last ? "Sharpest eyes in the village" : "Every difference found",
      text: `All ${lvl.differences.length} changes spotted with ${formatTime(state.secondsLeft)} to spare. Time bonus +${bonus}. Score so far: ${state.score}.`,
      button: last ? "Play again from dusk" : `Next scene: ${LEVELS[state.levelIndex + 1].name}`,
      fine: last ? "Try beating your score with fewer hints" : "The next picture hides more, and hides it better",
    });
    els.overlayBtn.onclick = () => {
      if (last) startLevel(0);
      else startLevel(state.levelIndex + 1, true);
    };
  } else {
    playLose();
    const left = lvl.differences.length - state.found.size;
    showOverlay({
      eyebrow: "the lanterns dim",
      title: "Time's up",
      text: `${left} difference${left === 1 ? "" : "s"} stayed hidden in ${lvl.name}. The village keeps its secrets a little longer — look again, slower at the edges.`,
      button: "Try this scene again",
      fine: `Found ${state.found.size} of ${lvl.differences.length} · score ${state.score}`,
    });
    els.overlayBtn.onclick = () => startLevel(state.levelIndex, true);
  }
}

function guess(x, y, panelIndex) {
  if (!state.playing || state.paused) return;
  const diff = differenceAt(level(), x, y);
  if (diff && state.found.has(diff.id)) {
    toast("Already found that one");
    return;
  }
  if (diff) {
    state.found.add(diff.id);
    state.streak += 1;
    const points = 150 + (state.streak - 1) * 50;
    state.score += points;
    for (const panel of els.panels) {
      placeMarker(panel, diff);
      burst(panel, diff);
    }
    playFind(state.streak - 1);
    const left = level().differences.length - state.found.size;
    toast(left > 0 ? `${diff.label} · +${points} · ${left} left` : `${diff.label} · +${points}`);
    renderHud();
    if (left === 0) setTimeout(() => finishLevel(true), 650);
    return;
  }
  // A miss: time penalty, streak reset, a shake and a red cross.
  state.streak = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  playMiss();
  const panel = els.panels[panelIndex];
  panel.wrap.classList.remove("shake");
  void panel.wrap.offsetWidth;
  panel.wrap.classList.add("shake");
  const cross = document.createElement("div");
  cross.className = "miss-x";
  cross.textContent = "✕";
  cross.style.left = `${(x / PICTURE_W) * 100}%`;
  cross.style.top = `${(y / PICTURE_H) * 100}%`;
  panel.markers.appendChild(cross);
  setTimeout(() => cross.remove(), 850);
  toast("Nothing changed there · −5 seconds");
  renderHud();
  if (state.secondsLeft <= 0) finishLevel(false);
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const hiding = level().differences.filter((d) => !state.found.has(d.id));
  if (!hiding.length) return;
  const diff = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 75);
  state.streak = 0;
  playHint();
  for (const panel of els.panels) {
    const ring = document.createElement("div");
    ring.className = "hint-ring";
    ring.style.left = `${(diff.x / PICTURE_W) * 100}%`;
    ring.style.top = `${(diff.y / PICTURE_H) * 100}%`;
    panel.markers.appendChild(ring);
    setTimeout(() => ring.remove(), 3400);
  }
  toast("Somewhere inside the teal ring…");
  renderHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  els.pauseBtn.textContent = state.paused ? "Resume" : "Pause";
  if (state.paused) {
    showOverlay({
      eyebrow: "paused",
      title: "Eyes resting",
      text: "The pictures are covered while you pause — no peeking, that would be cheating the village.",
      button: "Back to hunting",
      fine: `${level().differences.length - state.found.size} still hiding · ${formatTime(state.secondsLeft)} left`,
    });
    els.overlayBtn.onclick = togglePause;
  } else {
    els.overlay.hidden = true;
  }
}

function toggleLens(force) {
  state.lensOn = force !== undefined ? force : !state.lensOn;
  els.zoomBtn.setAttribute("aria-pressed", String(state.lensOn));
  els.lens.hidden = !state.lensOn;
}

function moveLens(event, panelIndex) {
  if (!state.lensOn) return;
  const panel = els.panels[panelIndex];
  const rect = panel.wrap.getBoundingClientRect();
  const stageRect = els.stage.getBoundingClientRect();
  const px = (event.clientX - rect.left) / rect.width;
  const py = (event.clientY - rect.top) / rect.height;
  els.lens.style.left = `${event.clientX - stageRect.left - 90}px`;
  els.lens.style.top = `${event.clientY - stageRect.top - 90}px`;
  const ctx = els.lensCanvas.getContext("2d");
  const srcW = panel.canvas.width * 0.30;
  const srcH = panel.canvas.height * 0.40;
  ctx.drawImage(
    panel.canvas,
    px * panel.canvas.width - srcW / 2,
    py * panel.canvas.height - srcH / 2,
    srcW, srcH, 0, 0, 360, 360,
  );
}

function ensureCrosshair() {
  if (state.crosshair) return state.crosshair;
  const el = document.createElement("div");
  el.className = "crosshair";
  el.dataset.x = String(PICTURE_W / 2);
  el.dataset.y = String(PICTURE_H / 2);
  els.panels[1].markers.appendChild(el);
  state.crosshair = el;
  positionCrosshair();
  return el;
}

function positionCrosshair() {
  const el = state.crosshair;
  if (!el) return;
  el.style.left = `${(Number(el.dataset.x) / PICTURE_W) * 100}%`;
  el.style.top = `${(Number(el.dataset.y) / PICTURE_H) * 100}%`;
}

function bindInput() {
  els.panels.forEach((panel, index) => {
    panel.wrap.addEventListener("click", (event) => {
      const rect = panel.wrap.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * PICTURE_W;
      const y = ((event.clientY - rect.top) / rect.height) * PICTURE_H;
      guess(x, y, index);
    });
    panel.wrap.addEventListener("mousemove", (event) => moveLens(event, index));
    panel.wrap.addEventListener("mouseleave", () => { els.lens.hidden = true; });
    panel.wrap.addEventListener("mouseenter", () => { if (state.lensOn) els.lens.hidden = false; });
  });

  els.hintBtn.addEventListener("click", useHint);
  els.zoomBtn.addEventListener("click", () => toggleLens());
  els.pauseBtn.addEventListener("click", togglePause);
  els.soundBtn.addEventListener("click", () => {
    setSoundEnabled(!soundEnabled());
    els.soundBtn.setAttribute("aria-pressed", String(soundEnabled()));
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "h") useHint();
    else if (key === "z") toggleLens();
    else if (key === "p" || key === "escape") togglePause();
    else if (key === "r" && state.playing) startLevel(state.levelIndex, true);
    else if (key === "m") els.soundBtn.click();
    else if (["1", "2", "3"].includes(key)) startLevel(Number(key) - 1);
    else if (key.startsWith("arrow")) {
      event.preventDefault();
      const el = ensureCrosshair();
      const step = event.shiftKey ? 3 : 15;
      if (key === "arrowleft") el.dataset.x = String(Math.max(0, Number(el.dataset.x) - step));
      if (key === "arrowright") el.dataset.x = String(Math.min(PICTURE_W, Number(el.dataset.x) + step));
      if (key === "arrowup") el.dataset.y = String(Math.max(0, Number(el.dataset.y) - step));
      if (key === "arrowdown") el.dataset.y = String(Math.min(PICTURE_H, Number(el.dataset.y) + step));
      positionCrosshair();
    } else if ((key === "enter" || key === " ") && state.crosshair) {
      event.preventDefault();
      guess(Number(state.crosshair.dataset.x), Number(state.crosshair.dataset.y), 1);
    }
  });
}

function runClock() {
  let last = performance.now();
  const frame = (now) => {
    const dt = (now - last) / 1000;
    last = now;
    if (state.playing && !state.paused) {
      state.secondsLeft -= dt;
      const whole = Math.ceil(state.secondsLeft);
      if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
        state.lastTickSecond = whole;
        playTick();
      }
      if (state.secondsLeft <= 0) {
        state.secondsLeft = 0;
        renderHud();
        finishLevel(false);
      } else {
        els.time.textContent = formatTime(state.secondsLeft);
        els.time.classList.toggle("danger", state.secondsLeft <= 15);
        els.timerFill.style.width =
          `${Math.max(0, (state.secondsLeft / state.totalSeconds) * 100)}%`;
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=cover|harbour|snow|win freezes a real game
// mid-hunt — markers placed, counter honest — so the cover shows the game
// exactly as it plays.
function stageShot(name) {
  const setups = {
    cover: { level: 0, found: ["moon", "window", "awning"], score: 1250, time: 84, hints: 2 },
    harbour: { level: 1, found: ["moon", "sign", "cat", "tree-lantern", "smoke"], score: 2100, time: 96, hints: 2 },
    snow: { level: 2, found: ["tower-lantern", "window", "awning", "banner", "flowers", "tree-lantern"], score: 3400, time: 121, hints: 3 },
    win: { level: 0, found: null, score: 2900, time: 47, hints: 1 },
  };
  const setup = setups[name];
  if (!setup) return false;
  state.levelIndex = setup.level;
  state.completed = new Set(setup.level > 0 ? [0] : []);
  state.found = new Set(setup.found ?? level().differences.map((d) => d.id));
  state.score = setup.score;
  state.secondsLeft = setup.time;
  state.totalSeconds = level().seconds;
  state.hintsLeft = setup.hints;
  state.playing = name !== "win";
  paintPanels();
  for (const diff of level().differences) {
    if (!state.found.has(diff.id)) continue;
    for (const panel of els.panels) placeMarker(panel, diff);
  }
  renderHud();
  if (name === "cover") toast("The stall awning changed colour · +250 · 4 left", true);
  if (name === "harbour") toast("The chimney stopped smoking · +300 · 4 left", true);
  if (name === "snow") {
    toast("The festival banner lost a stripe · +350 · 5 left", true);
    const boat = level().differences.find((d) => d.id === "boat");
    for (const panel of els.panels) {
      const ring = document.createElement("div");
      ring.className = "hint-ring";
      ring.style.left = `${(boat.x / PICTURE_W) * 100}%`;
      ring.style.top = `${(boat.y / PICTURE_H) * 100}%`;
      panel.markers.appendChild(ring);
    }
  }
  if (name === "win") {
    state.completed = new Set([0]);
    renderHud();
    showOverlay({
      eyebrow: "Lantern Lane at dusk — complete",
      title: "Every difference found",
      text: "All 7 changes spotted with 0:47 to spare. Time bonus +470. Score so far: 2900.",
      button: "Next scene: Harbour Morning",
      fine: "The next picture hides more, and hides it better",
    });
  } else {
    els.overlay.hidden = true;
  }
  return true;
}

export function bootGame() {
  bindInput();
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot && stageShot(shot)) {
    runClock();
    return;
  }
  paintPanels();
  renderHud();
  els.overlayBtn.onclick = () => startLevel(0);
  runClock();
}
