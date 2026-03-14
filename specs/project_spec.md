# TaiKe App 全域開發規格說明書 (Spec Kit)

本文件定義了台客-MVP 專案的所有開發標準與技術設計。

## 1. 核心技術棧
- **Frontend**: Flutter (Theme: Material 3)
- **Backend**: Node.js + Express + SQLite
- **Communication**: WebSocket (Real-time) + HTTP (REST)
- **AI Layer**: Google Gemini + Persistent Memory (Fact-based)

## 2. 視覺規格 (Design Spec)
- **Primary Color**: `#5D5FEF` (紫色)
- **Secondary Color**: `#F0F4FF` (淺藍背景)
- **Accent Color**: `#FF9800` (橘色 - 用於功能入口)
- **Font**: Inter / Noto Sans TC

## 3. 長期記憶邏輯 (Memory Spec)
- **持久化方案**: 採用「事實提取」模式。
- **類別定義**:
  - `fact`: 一般性事實 (例：我有一台捷安特)
  - `preference`: 使用者喜好 (例：我不吃辣)
  - `status`: 即時狀態 (例：正在開會)
- **提取規則**: 
  - 當使用者語句包含「我是/我有/我喜歡/我不喜歡」時，自動存入 `memories` 表格。

## 4. 目錄結構規範
- `lib/services/`: 僅放置通訊邏輯。
- `lib/models/`: 資料實體。
- `lib/screens/`: 完整頁面。
- `lib/widgets/`: 可重用組件。
