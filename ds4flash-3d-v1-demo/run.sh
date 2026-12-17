#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -d node_modules ] && [ -f package.json ]; then
  npm install --no-audit --no-fund
fi
exec npm start
