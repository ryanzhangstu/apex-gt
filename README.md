# APEX GT

**English** · [简体中文](README.zh-CN.md)

[**Play in your browser**](https://ryanzhangstu.github.io/apex-gt/) · [Download the game](https://github.com/ryanzhangstu/apex-gt/archive/refs/heads/main.zip) · [Host a race](#host-a-race) · [Developer guide](#development)

Race seven rivals through a storm at Sunset Bay or chase your own ghost around the hairpins of Sakura Pass. APEX GT is a 3D racing game built with Three.js. It runs in a WebGL 2 browser and supports keyboard, touch and gamepad controls.

[![Play APEX GT — a red coupe at Redrock Canyon](docs/images/preview.png)](https://ryanzhangstu.github.io/apex-gt/)

> **The game starts in solo mode.** Race AI drivers or challenge your personal ghost. To show multiplayer and the shared leaderboard, press **O** and switch on **联机功能** under [驾驶设置 → 驾驶偏好](docs/images/settings.png). This browser remembers the switch for this site. Online races require a [room server](#host-a-race).

## Your first lap

Pick **02 · Alpine Circuit** (阿尔卑斯) and **Race** (常规比赛). Press **Space** to start, then hold **W**. When the route ahead turns red on the minimap, lift off the throttle and tap **S** before turning. Accelerate as you straighten the wheel.

| Action | Default keys |
| --- | --- |
| Accelerate / brake | W / S or ↑ / ↓ |
| Steer | A / D or ← / → |
| Handbrake | Space while driving |
| Change camera / open [driving settings](docs/images/settings.png) | C / O |
| Pause / restart a solo race | Esc / R |
| Cycle weather / toggle AI collisions | T / B on the circuit screen |

**Make the controls yours.** Open **驾驶设置** with **O** on the circuit screen or from the solo pause menu. Choose [键位绑定](docs/images/bindings.png), click a key and press its replacement. Assign a second key for each pedal and steering direction. Confirm a swap if a key is taken, press **Esc** to cancel, or restore all defaults. Changes stay in this browser and apply to online races too.

On a phone, use one thumb to steer and the other for the pedals. If the frame rate drops, open driving settings (驾驶设置) and lower the graphics quality. The [corner guide](docs/images/guide.png) shows where to slow down.

## Race modes

| Mode | What to expect | Where |
| --- | --- | --- |
| Race · 常规比赛 | 1–3 laps against seven AI drivers. Choose a difficulty, weather and collision settings. | Browser or offline |
| Ghost Challenge · 幽灵挑战 | 1–5 laps against your fastest recording, or a benchmark ghost on a new track. | Browser or offline |
| Multiplayer · 多人竞速 | 2–8 drivers, 1–5 laps, synchronized starts and live standings. Cars pass through one another. | Room server |
| Time Trial · 巅峰圈速榜 | One flying lap. Race any of the top 20 ghosts on each circuit. | Room server |

### Dayun jet truck · 大运模式

Press **O**, open **驾驶偏好** and switch on **大运模式**. It starts off and the browser remembers your choice. Pick a circuit and hit **重卡出击**. Hold **W** after the lights go green. The rear doors fold back, the turbine spins up and the jet fires after about 1.3 seconds. Lift off to retract it.

The six-wheeler can toss all seven AI rivals into the air without losing speed, even with the jet off. Check the hit count at the finish. These solo runs leave your best time and ghost intact. Multiplayer and leaderboard attempts always use the regular car.

| [Truck selection](docs/images/dayun.png) | [Jet boost on the canyon straight](docs/images/dayun-flight.png) |
| :---: | :---: |
| ![Dayun truck at Redrock Canyon](docs/images/dayun.png) | ![An airborne rival clears the truck](docs/images/dayun-flight.png) |

### Find time against your ghost

At the green light you start at the same speed and position as the ghost. You can compare the very first lap. After the finish, look for the largest gap in S1, S2 or S3 and practice that sector.

| Flying start | Sector comparison |
| :---: | :---: |
| ![Ghost challenge setup](docs/images/challenge.png) | ![Sector times after a race](docs/images/sectors.png) |

Your browser saves personal records and ghosts locally. Switching browsers, clearing site data or moving from a local file to the website can make previous records unavailable.

## Circuits

Press **1–4** to jump to a circuit or use **← / →** to browse. The menu shows a preview as you switch. Once you stop, the game builds the selected 3D scene with your weather settings. You can start immediately to load that circuit directly.

| Circuit | Length | Default laps | Highlights |
| --- | ---: | ---: | --- |
| 01 · Sunset Bay (落日海湾) | 6.19 km | 2 | A cable-stayed bridge, marina, illuminated tunnel and Ferris wheel |
| 02 · Alpine Circuit (阿尔卑斯) | 2.03 km | 3 | Linked forest turns, cable cars, chalets and balloons |
| 03 · Sakura Pass (樱岚山道) | 3.17 km | 3 | Lanterns, wet asphalt and tight bends beneath a five-story pagoda |
| 04 · Redrock Canyon (赤岩峡谷) | 4.88 km | 2 | Sandstone arches, a railway bridge, long climbs and switchbacks |

![Two drivers racing at Alpine Circuit](docs/images/multiplayer.png)

## Host a race

For a LAN race, only the host needs [Node.js 22 or later](https://nodejs.org/). Everyone else needs a browser on the same trusted network.

1. [Download and extract the project](https://github.com/ryanzhangstu/apex-gt/archive/refs/heads/main.zip). Run `node server.cjs` from the project folder, or open `启动联机.command` on macOS or `启动联机.bat` on Windows.
2. Open [the host page](http://127.0.0.1:8787/). Friends should open the LAN address printed in the terminal on their devices. Keep the terminal open.
3. On each device, open **驾驶设置** and enable **联机功能**. Select **Multiplayer** (多人竞速), choose a circuit, weather and lap count, then **Create room** (创建房间). Share the invitation link or QR code. If online play is off, the invitation waits until the player enables it and opens **多人竞速**. The six-character code fills in automatically. Friends choose a different nickname and select **Join** (加入).
4. When everyone is **Ready** (准备), the host selects **Start** (发车). Pressing Esc during the race opens an exit prompt while the clock keeps running.

**If the room won’t open**, ask a friend to open the host’s LAN address with `/health` appended. If it never shows `OK`, check that both devices can reach each other. Some guest networks isolate devices. Use a trusted network that allows peer connections, or a shared server.

**Brief dropouts.** Keep the tab open. Room seats are held for up to 12 seconds after the server detects an interruption. The game retries and resends missing inputs while the clock runs. Refreshing, leaving the race or losing a ranked lap does not support recovery.

**Across networks.** There is no default public room server. On the website, enter a trusted APEX GT server’s HTTPS address under **多人竞速**. Everyone must use the same server. The [deployment guide](publish/GitHub.md) includes an optional [Render configuration](render.yaml).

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

The game generates the cars, circuits, bridges, buildings and vegetation in code. [Three.js](https://threejs.org/) renders the scene. [Poly Haven provides the CC0 environments and materials](assets/README.md). Barlow Condensed supplies the Latin lettering and numerals. Invitations use qrcode-generator locally. The HTML embeds third-party notices.

APEX GT by **ryanzhangstu** · [Creator credit and reuse requests](NOTICE.md)
