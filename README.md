# snipjaw

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sovergarden-dev/snipjaw/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sovergarden-dev/snipjaw/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

SNIPJAW is a solo card game set in a midnight puppet theatre. STITCH the head of one beast to the body of another. The spare halves stay in your hand. Once per duel you can CUT to trade heads with your rival. Both beasts keep their bodies, and both recalculate their suit bonuses.

## Run it

```sh
node serve.ts
```

Open http://127.0.0.1:8080 in desktop Chrome. Node 22.18 or later serves the static game. All graphics, fonts and game logic run locally. Use the optional URL parameter `seed` to replay a deal.

Click the top or bottom half to select a head or body. Click the seam to play a whole card. Keys 1–4 select whole cards. H or B followed by a number selects one half. S previews CUT. Escape clears the choice. Tab moves between controls and Enter activates the focused control. START DUEL keeps the opening preview. CLASH locks it in.

Matching red crosses grant BITE (+2 attack). Teal buttons grant SHELL (+2 defense). Gold sparks grant QUICK (strike first). Subtract armor from attack, down to zero. A lone QUICK can cancel the other strike by landing a knockout. Survive three duels with one cut each. Higher HP wins at the turn-nine bell. Ties grant a rematch. TAKE or SKIP a specified deck replacement after each of the first two victories.

## Export

In PowerShell run `$env:MAKEFUN_OUTPUT_DIR='out'` followed by `node main.ts`. The official kit library builds the dossier from the static game and the three JPEGs.

## License

MIT. The make.fun kit supplied the root license, static development server and dossier library. Three.js 0.160.1 is vendored from the npm release under its accompanying MIT license. All puppet illustrations are drawn by game code.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
