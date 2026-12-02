#!/usr/bin/env bash
# Đóng gói bộ giải Khối Rubik + worker của nó vào public/rubik-solver/ (xem solver-entry.js).
# Chạy từ gốc repo sau khi nâng cấp gói "cubing".
set -euo pipefail
out=public/rubik-solver
rm -rf "$out"
npx -y esbuild@0.24.2 \
  scripts/rubik-solver/solver-entry.js \
  node_modules/cubing/dist/lib/cubing/chunks/search-worker-entry.js \
  --bundle --format=esm --splitting --minify --target=es2020 \
  --entry-names='[name]' --chunk-names='chunk-[hash]' \
  --outdir="$out"
mv "$out/solver-entry.js" "$out/solver.js"
ls -la "$out"
