#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for test_file in \
  phase1a-tests.js \
  phase1b1c-tests.js \
  weekly-boss-tests.js \
  phase3-5-tests.js \
  phase3-6-tests.js \
  phase3-7-tests.js \
  phase3-8-tests.js \
  phase3-9-tests.js \
  phase3-10-tests.js \
  phase3-11-tests.js \
  phase3-12-tests.js \
  phase3-13-tests.js \
  phase3-14-tests.js \
  phase3-15-tests.js; do
  echo "===== $test_file ====="
  node "$test_file"
done
