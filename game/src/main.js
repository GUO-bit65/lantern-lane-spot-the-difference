// Lantern Lane — a spot-the-difference hunt in three hand-painted scenes.
// Entry point only: boot the game once the page is ready.

import { bootGame } from "./game.js";

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootGame);
} else {
  bootGame();
}
