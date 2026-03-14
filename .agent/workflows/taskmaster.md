---
description: 將複雜功能拆解為可執行的子任務 (Subtask Breakdown)
---

當接收到一個大型功能開發請求（如：AI 長期記憶、自動化圖片處理）時，請遵循此 Taskmaster 流程：

1. **需求分析 (Vision Analysis)**
   - 確認功能的目標與使用者價值。
   - 參考 `specs/project_spec.md` 確保符合專案規格。

2. **模組拆分 (Module Decomposition)**
   - 將功能拆分為以下四個維度：
     - **UI/UX**: 需要哪些頁面、組件與動畫？
     - **Logic**: 需要哪些業務邏輯或 Service 方法？
     - **Data**: 是否需要更新資料模型 (Models) 或資料庫 (DB)？
     - **API**: 是否需要新增或修改後端端點？

3. **原子任務定義 (Atomic Task Definition)**
   - 將每個模組拆解為「單次對話即可完成」的小任務。
   - 每個任務需包含：
     - **目標**: 要達成什麼。
     - **檔案路徑**: 會改動到哪些檔案。
     - **成功指標**: 如何驗證任務完成。

4. **文檔更新流程 (Syncing)**
   - 將拆解出的任務更新至 `development_progress.md`。
   - 在 `DEVELOPMENT_LOG.md` 中紀錄此規劃階段。

// turbo
5. **啟動第一個子任務**
   - 在獲得使用者確認後，立即執行拆解出的第一個子任務。
