#!/usr/bin/env bash
# 启动游戏。首次运行先无头导入资源。
set -e
cd "$(dirname "$0")/dev"
GODOT="${GODOT:-godot}"
if [ ! -d .godot ]; then
  "$GODOT" --headless --path . --import
fi
exec "$GODOT" --path .
