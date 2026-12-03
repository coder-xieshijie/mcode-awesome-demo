#!/usr/bin/env bash
# Launch the game. The first run imports the assets headlessly.
set -e
cd "$(dirname "$0")"
GODOT="${GODOT:-godot}"
if [ ! -d .godot ]; then
  "$GODOT" --headless --path . --import
fi
exec "$GODOT" --path .
