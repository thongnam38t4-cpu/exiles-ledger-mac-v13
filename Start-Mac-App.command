#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"
APP="$ROOT/Exile's Ledger.app"
chmod +x "$APP/Contents/MacOS/ExilesLedger" 2>/dev/null || true
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true
open "$APP"
