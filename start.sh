#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Node.js is missing. Install the LTS version from https://nodejs.org and run this again."; exit 1; }
[ -d node_modules/three ] || npm install
npm run check
npm start
