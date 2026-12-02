[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dyn92/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dyn92/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpatch Garden

A gentle farming game for the browser, built for make.fun's "The Best
Gardening Game" bounty. Ten days of spring, eighteen raised beds, three
crops — Ember Radish, Sun Corn and Moon Melon — and one gardener.

## Play

Walk with the arrow keys or WASD (or click a bed to walk there). Stand at a
bed and press Space to use the tool in hand; Q swaps between the plant,
water and harvest tools; keys 1–3 choose the seed. A crop grows only while
its bed is wet, one watering per growth stage. Rainy days water everything
at once, weeds claim empty beds, and anything ripe you harvest is sold to
the village cart on the spot. When the tenth day ends, the season is scored
in coins.

`game/` is plain static files (HTML + ES modules, no libraries, no network)
and runs offline from any static host. `main.ts` is the hand-in program: it
copies the game and screenshots to the output directory and writes the
dossier the judges read. `serve.ts` previews the game at
http://localhost:8080/.

## License

MIT — see LICENSE.
