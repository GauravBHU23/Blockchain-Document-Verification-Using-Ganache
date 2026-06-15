#!/bin/bash
# ============================================================
#  SecureChain — One-Command Local Startup (No Docker needed)
#  Usage: ./start.sh
# ============================================================
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BLOCKCHAIN_DIR="$ROOT_DIR/blockchain"
API_DIR="$ROOT_DIR/src/SecureChain.API"
APPSETTINGS="$API_DIR/appsettings.Development.json"
GANACHE_LOG="/tmp/ganache.log"
GANACHE_PORT=7545

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

log()   { echo -e "${GREEN}[OK]${NC}    $1"; }
info()  { echo -e "${CYAN}[INFO]${NC}  $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }

banner() {
  echo ""
  echo -e "${CYAN}╔══════════════════════════════════════════╗${NC}"
  echo -e "${CYAN}║   SecureChain — Local Dev Startup        ║${NC}"
  echo -e "${CYAN}║   Blockchain Document Verification       ║${NC}"
  echo -e "${CYAN}╚══════════════════════════════════════════╝${NC}"
  echo ""
}

# ── Cleanup on Ctrl+C ────────────────────────────────────────
cleanup() {
  echo ""
  warn "Stopping services..."
  [ -n "$GANACHE_PID" ] && kill "$GANACHE_PID" 2>/dev/null && info "Ganache stopped."
  exit 0
}
trap cleanup SIGINT SIGTERM

# ────────────────────────────────────────────────────────────
# STEP 1 — Install .NET 8 SDK if missing
# ────────────────────────────────────────────────────────────
install_dotnet() {
  # If already on PATH
  if command -v dotnet &>/dev/null; then
    log ".NET $(dotnet --version) already installed."
    return
  fi

  # If installed in ~/.dotnet but not on PATH yet
  if [ -f "$HOME/.dotnet/dotnet" ]; then
    export DOTNET_ROOT="$HOME/.dotnet"
    export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"
    log ".NET $(dotnet --version) found at ~/.dotnet"
    return
  fi

  warn ".NET 8 SDK not found. Installing to ~/.dotnet (no sudo needed)..."

  curl -sSL https://dot.net/v1/dotnet-install.sh -o /tmp/dotnet-install.sh
  chmod +x /tmp/dotnet-install.sh
  /tmp/dotnet-install.sh --channel 8.0 --install-dir "$HOME/.dotnet"
  rm /tmp/dotnet-install.sh

  export DOTNET_ROOT="$HOME/.dotnet"
  export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"

  log ".NET $(dotnet --version) installed at ~/.dotnet"

  # Persist PATH in ~/.bashrc so future terminals work too
  if ! grep -q 'DOTNET_ROOT' "$HOME/.bashrc" 2>/dev/null; then
    echo '' >> "$HOME/.bashrc"
    echo 'export DOTNET_ROOT="$HOME/.dotnet"' >> "$HOME/.bashrc"
    echo 'export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"' >> "$HOME/.bashrc"
    info "Added .NET to ~/.bashrc for future sessions."
  fi
}

# ────────────────────────────────────────────────────────────
# STEP 2 — Install dotnet-ef CLI tool
# ────────────────────────────────────────────────────────────
install_ef_tool() {
  info "Checking dotnet-ef tool..."
  if dotnet ef --version &>/dev/null 2>&1; then
    log "dotnet-ef already installed."
  else
    info "Installing dotnet-ef..."
    dotnet tool install --global dotnet-ef
    export PATH="$PATH:$HOME/.dotnet/tools"
    log "dotnet-ef installed."
  fi
  export PATH="$PATH:$HOME/.dotnet/tools"
}

# ────────────────────────────────────────────────────────────
# STEP 3 — Install Truffle and Ganache (npm global)
# ────────────────────────────────────────────────────────────
install_blockchain_tools() {
  info "Checking Truffle..."
  if ! command -v truffle &>/dev/null; then
    info "Installing Truffle..."
    npm install -g truffle
    log "Truffle installed."
  else
    log "Truffle $(truffle version 2>/dev/null | head -1) already installed."
  fi

  info "Checking Ganache..."
  if ! command -v ganache &>/dev/null; then
    info "Installing Ganache CLI..."
    npm install -g ganache
    log "Ganache installed."
  else
    log "Ganache already installed."
  fi
}

# ────────────────────────────────────────────────────────────
# STEP 4 — npm install in blockchain/
# ────────────────────────────────────────────────────────────
blockchain_npm_install() {
  info "Checking blockchain node_modules..."
  if [ ! -d "$BLOCKCHAIN_DIR/node_modules" ]; then
    info "Running npm install in blockchain/..."
    (cd "$BLOCKCHAIN_DIR" && npm install --silent)
  fi
  log "Blockchain dependencies ready."
}

# ────────────────────────────────────────────────────────────
# STEP 5 — Kill any existing Ganache on the port
# ────────────────────────────────────────────────────────────
kill_existing_ganache() {
  local pid
  pid=$(lsof -ti tcp:$GANACHE_PORT 2>/dev/null || true)
  if [ -n "$pid" ]; then
    warn "Port $GANACHE_PORT in use (PID $pid). Stopping..."
    kill "$pid" 2>/dev/null || true
    sleep 1
  fi
}

# ────────────────────────────────────────────────────────────
# STEP 6 — Start Ganache in background
# ────────────────────────────────────────────────────────────
start_ganache() {
  info "Starting Ganache on port $GANACHE_PORT..."
  kill_existing_ganache

  ganache \
    --port $GANACHE_PORT \
    --deterministic \
    --accounts 10 \
    --defaultBalanceEther 1000 \
    --networkId 1337 \
    --host 127.0.0.1 \
    > "$GANACHE_LOG" 2>&1 &

  GANACHE_PID=$!
  info "Ganache starting (PID $GANACHE_PID)..."

  # Wait until Ganache is ready
  local tries=0
  until grep -q "Listening on" "$GANACHE_LOG" 2>/dev/null || [ $tries -ge 20 ]; do
    sleep 1
    tries=$((tries + 1))
  done

  if grep -q "Listening on" "$GANACHE_LOG" 2>/dev/null; then
    log "Ganache running on http://127.0.0.1:$GANACHE_PORT"
  else
    warn "Ganache may not be fully up. Continuing anyway..."
  fi
}

# ────────────────────────────────────────────────────────────
# STEP 7 — Compile and deploy smart contract
# ────────────────────────────────────────────────────────────
deploy_contracts() {
  info "Compiling Solidity contracts..."
  (cd "$BLOCKCHAIN_DIR" && truffle compile --quiet 2>/dev/null || truffle compile)

  info "Deploying contracts to local Ganache..."
  local migrate_output
  migrate_output=$(cd "$BLOCKCHAIN_DIR" && truffle migrate --network development --reset 2>&1)

  echo "$migrate_output" | grep -E "contract address|transaction hash|Deploying" | head -10 || true

  # Extract deployed contract address
  local contract_addr
  contract_addr=$(echo "$migrate_output" | grep -oE "contract address:\s+0x[a-fA-F0-9]{40}" | awk '{print $NF}' | head -1)

  if [ -z "$contract_addr" ]; then
    warn "Could not auto-detect contract address. Check blockchain/deploy.log"
    echo "$migrate_output" > /tmp/securechain-deploy.log
    contract_addr="0x0000000000000000000000000000000000000000"
  else
    log "Contract deployed at: $contract_addr"
  fi

  echo "$contract_addr"
}

# ────────────────────────────────────────────────────────────
# STEP 8 — Update appsettings with contract address
# ────────────────────────────────────────────────────────────
update_appsettings() {
  local contract_addr="$1"

  if [ -z "$contract_addr" ] || [ "$contract_addr" = "0x0000000000000000000000000000000000000000" ]; then
    warn "Skipping appsettings update — no valid contract address."
    return
  fi

  info "Updating appsettings.Development.json with contract address..."

  # Use python3 to safely update JSON (available on this system)
  python3 - "$APPSETTINGS" "$contract_addr" <<'EOF'
import sys, json

settings_file = sys.argv[1]
addr = sys.argv[2]

with open(settings_file, 'r') as f:
    data = json.load(f)

data.setdefault("Blockchain", {})["ContractAddress"] = addr

with open(settings_file, 'w') as f:
    json.dump(data, f, indent=2)
    f.write('\n')
EOF

  log "appsettings.Development.json updated."
}

# ────────────────────────────────────────────────────────────
# STEP 9 — dotnet restore + build
# ────────────────────────────────────────────────────────────
dotnet_build() {
  info "Restoring NuGet packages..."
  dotnet restore "$ROOT_DIR/SecureChain.sln" --verbosity quiet

  info "Building solution..."
  dotnet build "$ROOT_DIR/SecureChain.sln" -c Debug --no-restore --verbosity quiet

  log "Build successful."
}

# ────────────────────────────────────────────────────────────
# STEP 10 — EF Core migrations (SQLite)
# ────────────────────────────────────────────────────────────
run_migrations() {
  info "Applying database migrations (SQLite)..."
  (
    cd "$API_DIR"
    ASPNETCORE_ENVIRONMENT=Development \
    dotnet ef database update \
      --project "$ROOT_DIR/src/SecureChain.Infrastructure" \
      --startup-project . \
      --verbose 2>&1 | tail -5 || true
  )
  log "Database ready."
}

# ────────────────────────────────────────────────────────────
# STEP 11 — Run tests
# ────────────────────────────────────────────────────────────
run_tests() {
  info "Running unit tests..."
  dotnet test "$ROOT_DIR/SecureChain.sln" \
    --no-build --verbosity minimal 2>&1 | tail -8 || warn "Some tests failed — check output above."
}

# ────────────────────────────────────────────────────────────
# STEP 12 — Start the API
# ────────────────────────────────────────────────────────────
start_api() {
  echo ""
  echo -e "${GREEN}╔══════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║         SecureChain API Starting         ║${NC}"
  echo -e "${GREEN}╠══════════════════════════════════════════╣${NC}"
  echo -e "${GREEN}║  Swagger UI  → http://localhost:5000     ║${NC}"
  echo -e "${GREEN}║  Ganache     → http://localhost:$GANACHE_PORT   ║${NC}"
  echo -e "${GREEN}║  Database    → SQLite (securechain.db)   ║${NC}"
  echo -e "${GREEN}║                                          ║${NC}"
  echo -e "${GREEN}║  Press Ctrl+C to stop all services       ║${NC}"
  echo -e "${GREEN}╚══════════════════════════════════════════╝${NC}"
  echo ""

  ASPNETCORE_ENVIRONMENT=Development \
  dotnet run \
    --project "$API_DIR" \
    --no-build \
    --urls "http://localhost:5000"
}

# ════════════════════════════════════════════════════════════
#  MAIN
# ════════════════════════════════════════════════════════════
banner

install_dotnet
install_ef_tool
install_blockchain_tools
blockchain_npm_install
start_ganache

CONTRACT_ADDR=$(deploy_contracts)
update_appsettings "$CONTRACT_ADDR"

dotnet_build
run_migrations
run_tests
start_api
