#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
APP="$ROOT/Exile's Ledger.app"
SWIFT_SRC="$ROOT/mac_host/ExilesLedgerMac.swift"
OUT_BIN="$APP/Contents/MacOS/ExilesLedgerNative"

echo "=========================================="
echo "  流亡者清單 · 編譯原生 macOS 懸浮 Widget"
echo "=========================================="
if ! command -v swiftc >/dev/null 2>&1; then
  echo "搵唔到 swiftc，請先喺 Terminal 行：xcode-select --install"
  echo "（或者直接雙擊 Exile's Ledger.app 以免編譯模式啟動）"
  exit 1
fi

echo "正在編譯原生 Cocoa + WKWebView 無邊框懸浮視窗..."
swiftc -O -framework Cocoa -framework WebKit "$SWIFT_SRC" -o "$OUT_BIN"
chmod +x "$OUT_BIN" "$APP/Contents/MacOS/ExilesLedger"
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true

echo ""
echo "✓ 完成！而家雙擊「Exile's Ledger.app」就係真正無標題列、置頂懸浮嘅原生 Mac Widget！"
echo "  （右上角 Menu Bar 會有 ⚔ 圖示隨時召喚／置頂／結束）"
open "$APP"
