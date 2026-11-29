#!/usr/bin/env bash
# CI-only browser regression runner.
# One local server, one bounded timeout per suite, and the server log dumped on failure.
set -euo pipefail

BASE="http://127.0.0.1:4173"
SERVER_LOG="/tmp/notebook-server.log"
TIMEOUT_SECONDS="${CI_BROWSER_TIMEOUT:-900}"

node server.js > "$SERVER_LOG" 2>&1 &
SERVER_PID=$!

cleanup() {
  kill "$SERVER_PID" 2>/dev/null || true
  wait "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT

for _ in $(seq 1 60); do
  if curl -fsS "$BASE/api/health" >/dev/null 2>&1; then break; fi
  sleep 0.5
done
curl -fsS "$BASE/api/health" >/dev/null

export PAGE_URL="$BASE"

run_suite() {
  local label="$1"
  shift
  if ! curl -fsS "$BASE/api/health" >/dev/null 2>&1; then
    echo "::error::local server is down before $label"
    tail -200 "$SERVER_LOG" || true
    exit 1
  fi
  echo "::group::$label $(date +%T)"
  set +e
  timeout --signal=TERM --kill-after=20s "${TIMEOUT_SECONDS}s" "$@"
  local code=$?
  set -e
  if [ "$code" -ne 0 ]; then
    echo "::error::$label failed with exit $code"
    echo "--- local server log (tail) ---"
    tail -200 "$SERVER_LOG" || true
    echo "::endgroup::"
    exit "$code"
  fi
  echo "::endgroup::"
}

run_suite "responsive"      npm run qa:responsive
run_suite "paper editor"    npm run qa:paper
run_suite "bank filters"   npm run qa:filters
run_suite "final review"   npm run qa:final
run_suite "ui polish"      npm run qa:polish
run_suite "resume"         npm run qa:resume
run_suite "search 390"     env ONLY_WIDTH=390 npm run qa:search
run_suite "search 768"     env ONLY_WIDTH=768 npm run qa:search
run_suite "search 1440"    env ONLY_WIDTH=1440 npm run qa:search
run_suite "notifications"  npm run qa:notif
run_suite "ai entry"       npm run qa:ai-entry
run_suite "share"          npm run qa:share
run_suite "figure"         npm run qa:figure
run_suite "knowledge graph" npm run qa:kb-graph
run_suite "shortlink"      npm run qa:shortlink

echo "All browser suites passed."
