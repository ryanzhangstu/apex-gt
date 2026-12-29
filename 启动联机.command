#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  versions=("$HOME"/.nvm/versions/node/v*/bin/node(NOn))
  if (( ${#versions} )); then export PATH="${versions[1]:h}:$PATH"; fi
fi
if ! command -v node >/dev/null; then
  echo "请先从 https://nodejs.org/ 安装 Node.js 22 或更新版。"
  read -r "?按回车退出"
  exit 1
fi
# Keep this window open while friends race on your local network.
export HOST=0.0.0.0
exec node server.cjs --open
