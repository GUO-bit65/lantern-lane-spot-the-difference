# Lantern Lane — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt through three hand-painted scenes: a lantern-lit
village at dusk (7 differences), the same lane on a harbour morning (9), and
under snow at the observatory (11). Both pictures are drawn by one
deterministic canvas painter; the right-hand picture quietly alters a handful
of details — a moon with a bite taken out, a cat that wandered off, a sign
repainted overnight.

Features: streak scoring with a climbing pentatonic chime, a shrinking timer
(wrong guesses cost five seconds), limited hints that ring the hiding place,
a magnifying lens, full keyboard play (arrows + Enter, H/Z/P/R/M, 1–3 for
scenes), synthesized sound with no audio files, and zero network requests —
every file the game loads lives under `game/`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html`.

Hand in the entry bundle with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
