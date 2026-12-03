#!/usr/bin/env bash
# Regenerate every asset from code. Needs Node 18+ and a pixelfx checkout (PIXELFX_DIR or ../pixelfx).
set -e
cd "$(dirname "$0")/.."
node tools/export_fx.mjs
for f in towers maps boss ui misc icon; do node "tools/art/$f.mjs"; done
node tools/audio/synth.mjs
