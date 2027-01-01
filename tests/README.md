# Testing APEX GT

Run commands from the project root after `npm ci`. The browser checks use an installed copy of Google Chrome.

| Command | Coverage |
| --- | --- |
| `npm test` | Builds the game, then runs room tests, instrumented races and browser controls |
| `node tests/truck.mjs` | Checks opt-in persistence, all four covers, throttle timing, seven simultaneous impacts, landing, release and record protection |
| `node tests/hub.mjs` | Tests eight seats, host migration, input timing, finish order and leaderboard storage without Chrome |
| `node tests/selection.mjs` | Checks rapid track changes, preview framing, lap settings, weather, and starting before the scene is ready. Reported handler times exclude painting and 3D loading. |
| `node tests/optin.mjs` | Checks default solo mode, invitation handling, no connection before opt-in and saved switch state |
| `node tests/bindings.mjs` | Exercises rebinding, duplicate handling, persistence and reset during solo pause |
| `node tests/recovery.mjs` | Covers room recovery, stale sessions and seat expiration |
| `node tests/pages.mjs` | Uses a simulated Pages site and WebSocket service to test setup, validation and QR invitations |
| `node tests/lan.mjs` | Joins from a touch browser on loopback port 18789 and tests a failed network probe |
| `npm run test:online` | Starts a loopback server on port 18787 and drives two browser sessions through disconnects in the lobby and race, a finish and a ranked lap |
| `node tests/online.mjs --quick` | Checks synchronized starts and early exits using the current build |
| `npm run benchmark -- --screens` | Captures 16 fixed camera views and measures scene complexity |

Test screenshots and temporary score files go to `build/`. The multiplayer test uses its own score file so local leaderboard entries stay untouched.
