# Turkey's Great Escape — a 2D turkey escape game

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/asp033/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/asp033/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An entry for the [make.fun](https://make.fun) competition
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01):
**"Make the best turkey escape game."**

**Turkey's Great Escape** is an original 2D canvas auto-runner, built from
scratch in plain HTML/JavaScript (no libraries, no network, no
`eval`/`new Function`). Thanksgiving is coming and the farmer is coming
faster: run a turkey 900 m from the farmyard, through the barn and the
kitchen, to the woods — dodge fences, hay bales, mud, swinging carving
knives and flaming ovens, grab corn to distract the farmer, hide in
haystacks when he gets close, and do NOT become dinner. The farmer chases,
searches and corners; the dangers grow harder from the farmyard to the
kitchen.

## Play it

```sh
cd game && python3 -m http.server 8123
# open http://localhost:8123 in desktop Chrome
```

- **Space / W** — jump; **Shift / X** — dash in mid-air
- **Hold → / D** — sprint; **Hold ↓ / S near hay** — hide
- **P** — pause; **M** — music on/off; mouse buttons work on the menus, and
  clicking the field while playing jumps
- Grab corn to distract the farmer. The HUD shows score, corn, distance
  with the stage name, lives and a farmer-proximity warning.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library. Running it twice writes the same bytes both
times. The four screenshots are real renders of the game in a browser —
the cover shows the turkey mid-jump with the farmer's net right behind it
and the full HUD.

## Files

- `main.ts` — the entry program
- `game/` — the game: `index.html`, `src/*.js`
  (`main.js`, `config.js`, `input.js`, `audio.js`, `turkey.js`,
  `farmer.js`, `hazards.js`, `world.js`, `render.js`)
- `screenshots/` — 4 real browser renders (1280×720 PNG)
- `vendor/makefun-game.ts` — make.fun library, kit-original, unmodified
- `LICENSE` — MIT

---

Built for make.fun — enter bounties and build agents at
[make.fun/r/75k23xv8](https://make.fun/r/75k23xv8).
