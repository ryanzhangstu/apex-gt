# APEX GT · 巅峰竞速

[English](README.md) · **简体中文**

在赤岩峡谷的长坡上全速冲刺，或在樱岚山道的连续弯里追赶自己的幽灵。APEX GT 是一款基于 Three.js 的 3D 赛车游戏，支持动态天气、分段计时和多人同步发车。

**[立即游玩](https://ryanzhangstu.github.io/apex-gt/)**　·　[下载完整游戏](https://github.com/ryanzhangstu/apex-gt/archive/refs/heads/main.zip)　·　[玩法指南](玩法指南.md)　·　[多人联机](联机说明.md)

[![赤岩峡谷，点击进入游戏](docs/images/preview.png)](https://ryanzhangstu.github.io/apex-gt/)

> **默认只显示常规比赛和幽灵挑战。** 按 **O** 打开[驾驶设置](docs/images/settings.png)，在「驾驶偏好」中打开「联机功能」，即可显示多人竞速和巅峰圈速榜。浏览器会为当前站点记住开关状态。和朋友比赛需要[联机服务](#和朋友开房)。

## 第一次上赛道

打开游戏，选择「阿尔卑斯」和「常规比赛」。这条赛道最短，适合先熟悉刹车点。按空格发车，按住 W 加速。小地图前方路线变红时松开油门，入弯前轻点 S，回正方向后再加速。

| 操作 | 默认键位 |
| --- | --- |
| 加速 / 刹车 | W / S 或 ↑ / ↓ |
| 左转 / 右转 | A / D 或 ← / → |
| 手刹漂移 | 空格 |
| 换视角 / 驾驶设置 | C / O |
| 单人暂停 / 重新比赛 | Esc / R |
| 切换天气 / 开关电脑车碰撞 | 选场时按 T / B |

**自定义按键**　在选场界面按 **O**，或从单人暂停菜单进入「驾驶设置 → [键位绑定](docs/images/bindings.png)」。点击键帽后按新键，加速、刹车和左右转向都可设置备用键。发生冲突时可确认交换，按 Esc 取消录入，也可一键恢复默认。设置保存在当前浏览器，联机驾驶也会沿用。

手机支持多点触控，电脑支持标准手柄。[过弯引导](docs/images/guide.png)会提示减速位置。建议使用支持 WebGL 2 的浏览器。如果画面卡顿，可在[驾驶设置](docs/images/settings.png)中调低画质。

## 四种玩法

| 模式 | 规则 | 在哪里玩 |
| --- | --- | --- |
| 常规比赛 | 1～3 圈，三档对手强度，可切换动态天气、车辆碰撞和个人影子 | 网页或本地 |
| 幽灵挑战 | 1～5 圈，与个人最快圈同位置、同速度起跑。没有录像时可挑战基准幽灵 | 网页或本地 |
| 多人竞速 | 2～8 人，1～5 圈，六位房间码，全员准备后同步发车，实时排名，车辆互不碰撞 | 联机服务 |
| 巅峰圈速榜 | 单圈排位，每条赛道保留前 20 名，可挑战榜上任意车手的轨迹 | 联机服务 |

个人最快圈和幽灵保存在当前浏览器中。清除网站数据、切换浏览器或从本地文件切换到网页时，原纪录可能不可见。

## 挑战最快圈

在「幽灵挑战」中，绿灯亮起时你和幽灵车已经处在同一位置、同一速度，第一圈就能直接比较。完赛后对照 S1、S2、S3 三段用时，找出最值得练习的路段。

| [飞驰起步](docs/images/challenge.png) | [分段计时](docs/images/sectors.png) |
| :---: | :---: |
| ![选择幽灵挑战](docs/images/challenge.png) | ![比较三段成绩](docs/images/sectors.png) |

## 赛道

用 **1～4** 直达赛道，也可按 **← / →** 逐条浏览。切换时先显示实景预览，停下后再载入所选赛道的完整场景和天气。无需等待预览结束，直接发车即可载入最后选中的赛道。

| 赛道 | 单圈长度 | 默认圈数 | 赛道特色 |
| --- | ---: | ---: | --- |
| 落日海湾 | 6.19 公里 | 2 | 跨海斜拉桥、帆船码头、滨水塔楼、灯光隧道和摩天轮 |
| 阿尔卑斯 | 2.03 公里 | 3 | 林间连续弯道、山间缆车、木屋村落和热气球 |
| 樱岚山道 | 3.17 公里 | 3 | 雨后夜路、樱花、灯笼和五层塔，连续 S 弯和急弯 |
| 赤岩峡谷 | 4.88 公里 | 2 | 砂岩石拱、货运铁路桥、风力发电场、长坡和回头弯 |

[![阿尔卑斯双人竞速](docs/images/multiplayer.png)](联机说明.md)

## 和朋友开房

GitHub Pages 网页版可直接玩单人模式。多人房间和共享圈速榜需要运行单独的联机服务。朋友在同一 Wi-Fi 下时，只需房主安装 [Node.js 22 或更新版](https://nodejs.org/)。

1. [下载项目](https://github.com/ryanzhangstu/apex-gt/archive/refs/heads/main.zip)并解压。房主在 Mac 上双击 `启动联机.command`，在 Windows 上双击 `启动联机.bat`，也可以在项目目录运行 `node server.cjs`。
2. 房主打开 [本机游戏](http://127.0.0.1:8787/)，朋友打开启动窗口显示的局域网网址。比赛期间保持窗口开启。
3. 双方在各自设备的「驾驶设置 → 驾驶偏好」中打开「联机功能」。房主在「多人竞速」里选择赛道、圈数和天气，创建房间。朋友扫码或打开邀请链接后，进入「多人竞速」即可自动填入六位房间码。选一个不同的昵称，点「加入」。所有人点「准备」，房主点「发车」。比赛中按 Esc 会弹出退出确认，计时仍在继续。

**进不去房间时**，请朋友打开房主窗口列出的 `/health` 地址。若一直看不到 `OK`，请确认房主服务仍在运行、两台设备可以互访。访客网络可能隔离设备，这时需要换到允许互访的可信网络，或连接同一台公网服务。

**短时掉线时**，保持游戏页面打开。服务器发现断线后最多保留座位 12 秒。游戏会自动重连并补发缺失的驾驶操作，比赛继续计时。刷新、主动退出和单人榜单挑战不支持续赛。

**跨网络比赛**需要大家都能访问的服务器。本站未设置默认公网服务。已有可信的 APEX GT 服务时，在网页版「多人竞速」里填入其 HTTPS 地址即可。仓库已准备好 [Render 配置](render.yaml)和[部署说明](publish/GitHub.md)。

每台服务器有自己的榜单。服务端根据驾驶输入计算圈速，上榜昵称、成绩和轨迹对同一服务内的其他车手可见。建议使用化名。

[竞速房间截图](docs/images/room.png)　·　[巅峰圈速榜截图](docs/images/leaderboard.png)　·　[联机指南](联机说明.md)　·　[公网部署](publish/GitHub.md)

## 离线游玩

下载并解压项目，保留同一目录内的 `index.html` 和 `server-url.js`，双击 `index.html` 即可。需要单独分享一个 HTML 文件时，可按下方步骤构建 `ApexGT.html`。

## 本地开发

无需安装依赖即可打开 `index.html` 单人游玩，或运行已打包的 `server.cjs` 开房。修改源码时，在项目目录执行以下命令。

```sh
npm ci
npm run build
npm start
```

客户端代码位于 `src/`，房间和榜单位于 `server/`。两端共用 `src/sim.mjs` 中的赛道、天气和车辆物理。构建会同步生成网页版 `index.html`、单文件离线版 `ApexGT.html` 和联机服务 `server.cjs`。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 检查四条赛道、幽灵回放、驾驶操作、移动布局和房间逻辑 |
| `npm run test:online` | 用两个浏览器会话验证开房、发车、完赛和榜单挑战 |
| `npm run benchmark` | 在 16 个固定机位统计渲染工作量 |
| `npm run release` | 生成局域网版和仓库发布包，需要 Python 3 |

浏览器测试需要本机安装 Google Chrome。测试产物保存在 `build/`，本机榜单默认保存在 `data/leaderboard.json`。请勿将这两个目录提交到仓库。

## 素材

赛车、赛道、桥梁、建筑及植被由代码生成。环境和路面使用 Poly Haven 的 CC0 资源 [Belfast Sunset (Pure Sky)](https://polyhaven.com/a/belfast_sunset_puresky)、[Alps Field](https://polyhaven.com/a/alps_field)、[Asphalt 02](https://polyhaven.com/a/asphalt_02)、[Grass Ground](https://polyhaven.com/a/grass_ground) 和 [Rock Face](https://polyhaven.com/a/rock_face)。渲染使用 Three.js，数字和拉丁字母使用 Barlow Condensed，邀请二维码用 qrcode-generator 在本机生成。第三方许可文本已嵌入 HTML。

作者 **ryanzhangstu**　·　[署名与使用说明](NOTICE.md)
