# Testing APEX GT

Run commands from the project root after `npm ci`. The browser checks use an installed copy of Google Chrome.

| Command | Coverage |
| --- | --- |
| `npm test` | Builds the game, then runs room tests, instrumented races and browser controls |
| `node tests/hub.mjs` | Tests eight seats, host migration, input timing, finish order and leaderboard storage without Chrome |
| `npm run test:online` | Starts a loopback server on port 18787 and drives two browser sessions through a race and a ranked lap |
| `node tests/online.mjs --quick` | Checks synchronized starts and early exits using the current build |
| `npm run benchmark -- --screens` | Captures 16 fixed camera views and measures scene complexity |

Test screenshots and temporary score files go to `build/`. The multiplayer test uses its own score file so local leaderboard entries stay untouched.
