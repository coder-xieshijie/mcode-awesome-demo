#!/usr/bin/env bash
# Serve the web export in build/web (export it first, see README).
set -e
cd "$(dirname "$0")/../build/web"
PORT="${PORT:-8765}"
echo "http://127.0.0.1:${PORT}/index.html"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
