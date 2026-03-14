# 📔 TaiKe App 開發日誌 (Development Log)

本文件紀錄專案從 React 遷移至 Flutter 的詳細過程、技術改動、新增功能及結構調整。

---

## 📅 2026-03-14

### ✨ 新增功能 (Added)
- **Flutter 專案初始化**:
  - 建立 `taike_app/` 資料夾，並配置 `pubspec.yaml` (包含 WebSocket, HTTP, Map, Provider)。
  - 建立全域 `ChatService` 狀態管理。
- **核心介面實作**:
  - `MainScreen`: 底部 Tab 導覽架構。
  - `ChatListScreen`: 即時聊天清單。
  - `ChatRoomScreen`: 雙向對話功能（支援自動捲動、訊息氣泡）。
  - `ContactsScreen`: 通訊錄（支援 A-Z 字母索引與搜尋）。
- **特色功能：二樓 (FamilyLink)**:
  - 實作「下拉手勢」進入二樓動畫 (Pull-to-enter 2nd floor)。
  - 整合 `flutter_map` 實作地圖顯示。
  - 加入家人位置旗標 (Markers) 與動態內容。
  - 實作地圖詳情卡片與地圖風格切換（標準/衛星/地形）。
- **長期記憶層 (Long-term Memory)**:
  - 後端 `server.ts` 加入 `memories` 表格與 API (`GET/POST /api/memories`)。
  - 前端建立 `Memory` 型別與 `ChatService` 儲存邏輯。
- **開發規範中心 (Spec Kit)**:
  - 建立 `specs/project_spec.md`: 定義配色、目錄結構、記憶逻辑。
  - 建立 `specs/api_spec.yaml`: 定義 OpenAPI/Swagger 通訊規格。

### 🛠️ 改動與優化 (Modified)
- **後端資料庫**: 修改 `chat.db` 結構，增加 `memories` 用於持久化 AI 記憶事實。
- **通訊規則**: 修改 `ChatService` 為啟動時自動同步歷史訊息與長期記憶。
- **開發規則**: 加入 `analysis_options.yaml` 開啟 Flutter 嚴格 Linter 模式。

### 📌 待辦事項 (Planned)
- [ ] 實作「記憶筆記本」介面，讓使用者查看與管理 AI 記憶。
- [ ] 整合 Gemini AI 回覆邏輯，實現自動提取事實並存入記憶層。
- [ ] 對接聊天室圖片發送功能（Base64）。

---

## 🏗️ 專案構造說明 (Current Structure)
- `/taike_app`: Flutter 前端應用程式。
- `/server.ts`: Node.js Express + WebSocket + SQLite 後端。
- `/specs`: 專案規格文件中心。
- `/DEVELOPMENT_LOG.md`: 本紀錄文件。
