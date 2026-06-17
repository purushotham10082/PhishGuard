#!/usr/bin/env bash
# PhishGuard — Development Startup Script
# Usage: bash start-dev.sh

set -e

RED='\033[0;31m'; GREEN='\033[0;32m'; CYAN='\033[0;36m'; YELLOW='\033[1;33m'; NC='\033[0m'

info()    { echo -e "${CYAN}[PhishGuard]${NC} $1"; }
success() { echo -e "${GREEN}[✓]${NC} $1"; }
warn()    { echo -e "${YELLOW}[!]${NC} $1"; }
error()   { echo -e "${RED}[✗]${NC} $1"; exit 1; }

echo ""
echo -e "${CYAN}╔══════════════════════════════════╗${NC}"
echo -e "${CYAN}║   PhishGuard  •  Dev Startup     ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════╝${NC}"
echo ""

# ── Check prerequisites ───────────────────────────────────
command -v node  >/dev/null 2>&1 || error "Node.js not found. Install from https://nodejs.org"
command -v python3 >/dev/null 2>&1 || error "Python 3 not found."
command -v psql >/dev/null 2>&1 || warn "psql not found — make sure PostgreSQL is running."

# ── Frontend ──────────────────────────────────────────────
info "Setting up frontend…"
cd frontend
[ ! -d node_modules ] && npm install
[ ! -f .env ] && cp .env.example .env && info "Created frontend/.env"
cd ..
success "Frontend ready"

# ── Backend ───────────────────────────────────────────────
info "Setting up backend…"
cd backend
[ ! -d venv ] && python3 -m venv venv && info "Created virtual environment"
source venv/bin/activate
pip install -r requirements.txt -q
python -c "import nltk; nltk.download('stopwords',quiet=True); nltk.download('punkt',quiet=True)" 2>/dev/null
[ ! -f .env ] && cp .env.example .env && info "Created backend/.env"
deactivate
cd ..
success "Backend ready"

# ── Start both ────────────────────────────────────────────
echo ""
info "Starting services…"
echo ""
echo -e "  ${GREEN}Frontend${NC}: http://localhost:3000"
echo -e "  ${GREEN}Backend${NC}:  http://localhost:8000"
echo -e "  ${GREEN}API Docs${NC}: http://localhost:8000/docs"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop both services${NC}"
echo ""

# Start backend in background
(cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000 --log-level warning) &
BACKEND_PID=$!

# Start frontend (blocks)
(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Trap Ctrl+C
cleanup() {
  echo ""
  info "Shutting down…"
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  exit 0
}
trap cleanup INT TERM

wait
