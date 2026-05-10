#!/usr/bin/env bash
# run.sh — start backend (:4000), admin dashboard (:5173) in the background,
# and the Expo Metro bundler in the foreground so you can press i/a/r/etc.
# Ctrl-C stops all three.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

CYAN=$'\033[36m'; MAGENTA=$'\033[35m'; YELLOW=$'\033[33m'; GREEN=$'\033[32m'; BOLD=$'\033[1m'; RESET=$'\033[0m'

# ── Sanity checks ─────────────────────────────────────────────────────────────
for dir in backend admin-frontend app; do
  if [ ! -d "$ROOT/$dir/node_modules" ]; then
    echo "node_modules missing in $dir/. Run ./install.sh first."
    exit 1
  fi
done

# ── Cleanup on exit ───────────────────────────────────────────────────────────
PIDS=()
cleanup() {
  echo
  printf "${YELLOW}Stopping all services...${RESET}\n"
  # Kill child processes (and the npm-spawned grandchildren) by killing the whole process group.
  kill 0 2>/dev/null || true
  wait 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM

# ── Start backend ─────────────────────────────────────────────────────────────
printf "${CYAN}${BOLD}▶ backend${RESET}${CYAN}  http://localhost:4000${RESET}\n"
(
  cd "$ROOT/backend"
  npm start 2>&1 | sed -u "s/^/${CYAN}[backend]${RESET} /"
) &
PIDS+=($!)

# ── Start admin dashboard ─────────────────────────────────────────────────────
printf "${MAGENTA}${BOLD}▶ admin   ${RESET}${MAGENTA}  http://localhost:5173${RESET}\n"
(
  cd "$ROOT/admin-frontend"
  npm run dev 2>&1 | sed -u "s/^/${MAGENTA}[admin]${RESET}   /"
) &
PIDS+=($!)

# Brief pause so the two background services print their boot lines before Metro takes over
sleep 1

# ── Start Expo (foreground for interactive CLI) ───────────────────────────────
printf "${GREEN}${BOLD}▶ mobile  ${RESET}${GREEN}  Expo Metro (scan the QR with Expo Go)${RESET}\n\n"
cd "$ROOT/app"
npm start
# When Metro exits (or you Ctrl-C), the trap above fires and cleans up the rest.
cleanup
