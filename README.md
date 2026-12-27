# 流亡者清單 · Exile's Ledger (macOS Edition v13)

Path of Exile 2 暗黑哥德美學嘅 **macOS 桌面清單 Widget** — 整合全 6 大新斬殺特效、ElevenLabs 音效、NeverSink 分級掉寶系統、雙 4 層厚玻璃液體球（HP 等級 / MP 飲水）與 852Hz Solfeggio Lo-Fi 背景音樂。

## 主要特色
- **PoE 2 暗黑哥德雕刻介面**：61 張雕刻 PNG 邊框與 9-slice 任務條、置中標題、`Cardo` 襯線字體、雙 4 層厚玻璃液體球（左 **HP／XP 等級進度**、右 **MP／每日飲水 `W` + 每小時流乾倒數**）。
- **6 大新斬殺特效（1600×1600 4×8 WebP + 格邊柔化加色混合 `lighter`）**：支援 **`✦ 智慧自動`（按稀有度輪換）** 或手動鎖定：
  - `❄ 寒冰碎裂 Herald of Ice`（2 秒連點 ×1→×2→×3 連鎖加大升調）
  - `⚡ 雷霆審判 Herald of Thunder`（ElevenLabs 主音效 + 連鎖電弧跳躍）
  - `✦ 暗影渡鴉 Nightfowl Eclipse`（0.36s 月蝕停頓 + 7 隻渡鴉渦旋 + 12 黑羽）
  - `◆ 紫晶超新星 Singularity Supernova`（80ms 頓幀 + 26 碎片 + 星塵漩渦）
  - `🩸 血契處刑 Crimson Pact`（ElevenLabs 主音效 + 血球環繞 + 鎖鏈崩碎）
  - `☠ 靈魂收割 Soul Harvest`（死靈法陣 + 60ms 鐮刀頓幀 + 魂爆）
- **NeverSink 分級掉寶系統**：全 8 條 MP3 離線零 CORS 預載解碼（`assets/audio_bank.js`）；爆完 `+350ms` 首件、每件 `+260ms` 逐件彈跳掉落，**傳奇 Boss 壓軸必出神聖石／卡蘭德的魔鏡（`6veryvaluable.mp3`）**；**Undo 還原**保留視覺掉落標籤並即時扣返 XP／通貨統計。
- **日常工具**：852Hz Solfeggio Lo-Fi / 暗黑環境 / Chill Lo-Fi 三款背景音樂（WebAudio 即時合成）、儲藏箱（通貨袋＋戰績＋7 項挑戰成就）、占卜抽選、多捲軸分頁、迷你模式、UI 縮放（100% / 115% / 130%）與視窗透明度。

## 啟動方式（macOS）

### 方法 A — 即刻開用（免編譯）
1. Download / Clone 本 repo
2. 雙擊 `Start-Mac-App.command`（或右鍵 `Exile's Ledger.app` →「打開」）
3. 若系統裝有 Chrome / Brave / Edge / Arc，會自動以獨立 App 視窗啟動

### 方法 B — 編譯原生無邊框置頂懸浮 Widget（推薦）
1. 雙擊 `Build-Native-Floating-App.command`
2. 透過 macOS 內建 `swiftc`（AppKit + WKWebView）約 3 秒編譯原生無標題列、透明圓角、置頂懸浮兼 Menu Bar `⚔` 圖示版本（**零第三方依賴、完全離線**）
3. 之後直接雙擊 `Exile's Ledger.app` 即可啟動原生懸浮版

## 快捷鍵
- `Enter`：新增任務
- `W`：飲一杯水（補充右側 MP 藍球）
- `M`：靜音／解除靜音
- `Esc`：關閉彈窗

## 素材授權備註
- `assets/loot/`（NeverSink CustomSounds）來源：`NeverSinkDev/NeverSink-Filter-for-PoE2`（僅供個人使用，商用或上架前請先確認授權）
- `assets/sfx/`（ElevenLabs 生成音效）：免費版僅限個人使用
