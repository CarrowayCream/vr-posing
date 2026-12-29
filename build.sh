#!/bin/sh
# bundles src/ into the single page index.html that GitHub Pages serves
set -e
cd "$(dirname "$0")/src"
../node_modules/.bin/esbuild vr.js --bundle --format=esm --minify-whitespace --charset=utf8 --outfile=../out.js --log-level=warning
python3 ../pack.py
rm ../out.js
