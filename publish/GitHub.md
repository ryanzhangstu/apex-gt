# Deploying APEX GT

[English](#web-and-multiplayer-hosting) · [简体中文](#静态游戏网页)

## Web and multiplayer hosting

GitHub Pages serves the browser game from the root of `main`. Keep `index.html`, `.nojekyll` and `server-url.js` together. For local rooms, follow the [LAN instructions](../README.md#host-a-race).

To host rooms across networks, run a single instance of `node server.cjs` or use the [Dockerfile](../Dockerfile). Serve HTTPS and forward WebSocket upgrades on `/race`. Check `/health` for an HTTP 200 response.

| Setting | Value |
| --- | --- |
| `PORT` | Hosting provider's port, or 8787 by default |
| `ALLOWED_ORIGINS` | `https://ryanzhangstu.github.io` without a trailing slash or project path |
| `SCORE_FILE` | A writable path on persistent storage, such as `/app/data/leaderboard.json` |

[render.yaml](../render.yaml) is an optional single-instance Docker blueprint. No service is provisioned by this repository. If you later choose to deploy it, review the [blueprint](https://render.com/docs/blueprint-spec) and [free instance limits](https://render.com/docs/free) first. The sample uses ephemeral storage. Scores can disappear on restart or redeploy.

Open the deployed HTTPS host and verify that `/health` returns `OK`. On the Pages site, enable **驾驶设置 → 驾驶偏好 → 联机功能**, then use **多人竞速** to enter that HTTPS address and test with a friend before configuring a default. Only connect to servers you trust.

To set a default, set `APEX_RELAY` in [server-url.js](../server-url.js) to the public WebSocket URL, for example `wss://example.org/race`. Never include secrets. Rooms live in memory. Verify a two-player start and confirm that leaderboard results survive a restart.

[中文首页](../README.zh-CN.md)

## 静态游戏网页

[在线游玩](https://ryanzhangstu.github.io/apex-gt/) 使用 [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。在仓库的 Settings → Pages 选择 Deploy from a branch，指定 `main` 分支和 `/(root)` 目录。详见 [发布来源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

仓库根目录下的 `index.html` 已包含游戏、贴图和字体。保留同级的 `server-url.js`。联机地址留空时，Pages 网页版提供常规比赛和个人幽灵挑战。

## 联机房间和共享榜单

把游戏仓库部署到支持 WebSocket、HTTPS 和持久磁盘的 Node.js 主机。可以直接使用包内 Dockerfile，或无需构建就运行 `node server.cjs`。它同时提供游戏页面、`/race` WebSocket 和 `/health` 健康检查。服务所在网址本身就能打开游戏。

- 仅运行一个实例。房间在内存里，重启后需要重新开房。多实例需要另行配置共享状态。
- 服务读取主机分配的 `PORT`，默认 8787。反向代理需要转发 `/race` 的 WebSocket 升级请求。
- 设置 `ALLOWED_ORIGINS=https://ryanzhangstu.github.io`。只填来源，不加路径或结尾斜杠。多个来源用逗号分隔。
- 将持久磁盘挂到可写目录，设置 `SCORE_FILE` 指向该目录内的 `leaderboard.json`，如 `/app/data/leaderboard.json`。容器内的 node 用户需要写权限。使用临时磁盘时重新部署可能丢榜。
- 例如可使用 [Render Web Service](https://render.com/docs/websocket)，其 [持久磁盘](https://render.com/docs/disks) 需要付费。请先确认费用。
- 在仓库的 `server-url.js` 文件中把空字符串改成实际的 `wss://联机主机名/race`，等待 Pages 更新。此文件会公开，不能填写口令或访问令牌。
- 两个浏览器分别通过 Pages 地址进入同一个房间，测试发车和完赛。跑一次榜单挑战，重启服务后核对成绩是否保留。

当前用于朋友间竞速。公开大规模运营前应增加账号、内容管理和服务容量控制。服务端重算行驶轨迹，但不能鉴别自动驾驶脚本。

## 可选的 Render 部署

仓库中的 [render.yaml](../render.yaml) 只提供单实例 Docker 配置，尚未开通服务。若日后自行部署，请先确认部署计划和费用。示例没有持久磁盘，服务重启或重新部署可能清空榜单。房间和短时重连信息仅在当前进程中有效。

部署后，先检查服务地址下的 `/health` 是否返回 `OK`。在 GitHub Pages 游戏的「驾驶设置 → 驾驶偏好」打开「联机功能」，再进入「多人竞速」，手动填写该服务的 HTTPS 地址，确认能扫码、加入、发车。仅在需要给所有访客指定默认服务时再编辑 `server-url.js`。

## 维护

源码修改后运行 `npm ci` 和 `npm run build`，一起更新 `index.html` 和 `server.cjs`。客户端和服务端使用相同的行驶物理。新版本如果更改赛道长度或物理规则，应给旧榜单做备份并使用独立的成绩文件。
