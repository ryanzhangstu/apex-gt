# APEX GT

**English** · [简体中文](README.zh-CN.md)

[**Play in your browser**](https://ryanzhangstu.github.io/apex-gt/) · [Download the game](https://github.com/ryanzhangstu/apex-gt/archive/refs/heads/main.zip) · [Host a race](#host-a-race) · [Developer guide](#development)

Race seven rivals through a storm at Sunset Bay or chase your own ghost around the hairpins of Sakura Pass. APEX GT is a 3D racing game built with Three.js. It runs in a WebGL 2 browser and supports keyboard, touch and gamepad controls.

[![Play APEX GT — a red coupe at Redrock Canyon](docs/images/preview.png)](https://ryanzhangstu.github.io/apex-gt/)

> **The public website supports solo races and personal ghosts.** To race friends or challenge leaderboard ghosts, [start a room server](#host-a-race). The game menus are in Chinese. The labels below match the buttons in the game.

## Your first lap

Pick **02 · Alpine Circuit** (阿尔卑斯) and **Race** (常规比赛). Press **Space** to start, then hold **W**. When the route ahead turns red on the minimap, lift off the throttle and tap **S** before turning. Accelerate as you straighten the wheel.

| Action | Keyboard |
| --- | --- |
| Accelerate / brake | W / S or ↑ / ↓ |
| Steer | A / D or ← / → |
| Handbrake | Space while driving |
| Change camera / open [driving settings](docs/images/settings.png) | C / O |
| Pause / restart a solo race | Esc / R |
| Cycle weather / toggle AI collisions | T / B on the circuit screen |

On a phone, use one thumb to steer and the other for the pedals. If the frame rate drops, open driving settings (驾驶设置) and lower the graphics quality. The [corner guide](docs/images/guide.png) shows where to slow down.

## Race modes

| Mode | What to expect | Where |
| --- | --- | --- |
| Race · 常规比赛 | 1–3 laps against seven AI drivers. Choose a difficulty, weather and collision settings. | Browser or offline |
| Ghost Challenge · 幽灵挑战 | 1–5 laps against your fastest recording, or a benchmark ghost on a new track. | Browser or offline |
| Multiplayer · 多人竞速 | 2–8 drivers, 1–5 laps, synchronized starts and live standings. Cars pass through one another. | Room server |
| Time Trial · 巅峰圈速榜 | One flying lap. Race any of the top 20 ghosts on each circuit. | Room server |

### Find time against your ghost

At the green light you start at the same speed and position as the ghost. You can compare the very first lap. After the finish, look for the largest gap in S1, S2 or S3 and practice that sector.

| Flying start | Sector comparison |
| :---: | :---: |
| ![Ghost challenge setup](docs/images/challenge.png) | ![Sector times after a race](docs/images/sectors.png) |

Your browser saves personal records and ghosts locally. Switching browsers, clearing site data or moving from a local file to the website can make previous records unavailable.

## Circuits

| Circuit | Length | Default laps | Highlights |
| --- | ---: | ---: | --- |
| 01 · Sunset Bay (落日海湾) | 6.19 km | 2 | A cable-stayed bridge, marina, illuminated tunnel and Ferris wheel |
| 02 · Alpine Circuit (阿尔卑斯) | 2.03 km | 3 | Linked forest turns, cable cars, chalets and balloons |
| 03 · Sakura Pass (樱岚山道) | 3.17 km | 3 | Lanterns, wet asphalt and tight bends beneath a five-story pagoda |
| 04 · Redrock Canyon (赤岩峡谷) | 4.88 km | 2 | Sandstone arches, a railway bridge, long climbs and switchbacks |

![Two drivers racing at Alpine Circuit](docs/images/multiplayer.png)

## Host a race

Only the host needs [Node.js 22 or later](https://nodejs.org/). Everyone else needs a browser on the same trusted network.

1. [Download and extract the project](https://github.com/ryanzhangstu/apex-gt/archive/refs/heads/main.zip). Run `node server.cjs` from the project folder, or open `启动联机.command` on macOS or `启动联机.bat` on Windows.
2. Open [the host page](http://127.0.0.1:8787/). Friends should open the LAN address printed in the terminal on their devices. Keep the terminal open.
3. Select **Multiplayer** (多人竞速), choose a circuit, weather and lap count, then **Create room** (创建房间). Share the six-character code. Friends enter it and select **Join** (加入).
4. When everyone is **Ready** (准备), the host selects **Start** (发车). Pressing Esc during the race opens an exit prompt while the clock keeps running.

Each server maintains its own [leaderboard](docs/images/leaderboard.png). It calculates laps from driving inputs. Ranked nicknames, times and ghost recordings are visible to other players on that server. Use a nickname. Solo recordings stay in your browser.

[Room preview](docs/images/room.png) · [Hosting and deployment](publish/GitHub.md) · [Detailed controls in Chinese](玩法指南.md) · [Multiplayer guide in Chinese](联机说明.md)

## Offline play

Extract the download and open `index.html` with `server-url.js` beside it. No package installation is required. To share a single standalone file, build `ApexGT.html` using the commands below.

## Development

```sh
npm ci
npm run build
npm start
```

The browser client lives in [src/](src/) and the room server in [server/](server/). Both use [sim.mjs](src/sim.mjs) for vehicle physics, circuits and weather. The build produces `index.html`, `ApexGT.html` and `server.cjs`.

| Command | Purpose |
| --- | --- |
| `npm test` | Check circuits, ghosts, controls, mobile layouts and room logic |
| `npm run test:online` | Test a synchronized race and a leaderboard challenge in two browser sessions |
| `npm run benchmark` | Measure rendering work at 16 fixed camera positions |
| `npm run release` | Package the LAN and repository downloads using Python 3 |

Browser tests require Chrome. Keep [test output](tests/README.md) in `build/` and local scores in `data/leaderboard.json` out of version control.

## Credits

The game generates the cars, circuits, bridges, buildings and vegetation in code. [Three.js](https://threejs.org/) renders the scene. [Poly Haven provides the CC0 environments and materials](assets/README.md). Barlow Condensed supplies the Latin lettering and numerals. The HTML includes the engine and font licenses.
