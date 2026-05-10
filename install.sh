#!/usr/bin/env bash
# install.sh — install dependencies for backend, admin-frontend, and the mobile app.
# Idempotent: safe to re-run.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

CYAN=$'\033[36m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; RED=$'\033[31m'; BOLD=$'\033[1m'; RESET=$'\033[0m'

step() { printf "\n${CYAN}${BOLD}==>${RESET}${BOLD} %s${RESET}\n" "$1"; }
ok()   { printf "${GREEN}✓${RESET} %s\n" "$1"; }
warn() { printf "${YELLOW}!${RESET} %s\n" "$1"; }
die()  { printf "${RED}✗ %s${RESET}\n" "$1" >&2; exit 1; }

# ── Pre-flight checks ─────────────────────────────────────────────────────────
step "Checking prerequisites"

command -v node >/dev/null || die "Node.js not found. Install Node 20+ from https://nodejs.org"
command -v npm  >/dev/null || die "npm not found (should ship with Node)."

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 20 ]; then
  warn "Node $(node --version) detected. Expo SDK 54 wants Node 20+. Installs may still work."
else
  ok "Node $(node --version)"
fi
ok "npm $(npm --version)"

# ── Install each project ──────────────────────────────────────────────────────
install_project() {
  local dir="$1" label="$2"
  step "Installing $label  ($dir)"
  if [ ! -d "$ROOT/$dir" ]; then die "Directory not found: $ROOT/$dir"; fi
  ( cd "$ROOT/$dir" && npm install --no-audit --no-fund )
  ok "$label dependencies installed"
}

install_project "backend"        "Backend (Express + SQLite)"
install_project "admin-frontend" "Admin Dashboard (Vite + React)"
install_project "app"            "Mobile App (Expo + React Native)"

# ── Done ──────────────────────────────────────────────────────────────────────
echo
ok "All projects installed."
echo
echo "Next: ${BOLD}./run.sh${RESET}"
echo
echo "Optional macOS dev tools (only if you want to run iOS / Android emulators):"
echo "  • iOS Simulator   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer"
echo "                    sudo xcodebuild -license accept"
echo "                    xcodebuild -downloadPlatform iOS"
echo "  • Android emu     install Android Studio + create an AVD"
