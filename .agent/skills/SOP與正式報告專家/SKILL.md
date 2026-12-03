---
name: SOP與正式報告專家
security_level: L1
description: "凡使用者需要建立、規劃、重組或撰寫正式 Word 文件（.docx）、正式工程／商務報告、SOP 手冊、備忘錄或範本時皆應使用此技能。涵蓋專業目錄結構、標題層級、頁首頁尾與頁碼規範、表格排版、修訂紀錄與版面一致性。不適用於試算表或純程式碼開發任務。"
---

# SOP 與正式報告專家（Web Native L1）

本技能專注於產出結構嚴謹、可直接審核簽核的正式報告與 SOP 文件（已移除網頁環境無法執行之 LibreOffice 與 Python XML 驗證腳本）。

## 1. 網頁版交付模式

- **正式 Markdown / 可列印 HTML 報告（預設）**：直接輸出完整章節、版本控管表、對齊表格與簽核欄，便於直接閱讀、複製至 Word 或透過瀏覽器列印為 PDF。
- **Node.js `docx` 產生腳本（選用）**：若專案需程式化匯出 `.docx` 檔案，依第 3 節 `docx-js` 防雷規範撰寫產生器。

## 2. 正式文件與 SOP 標準版型規範

1. **文件管制頁首／表頭**：文件編號、版次（Rev）、生效日期、密等、編制／審核／核准欄、修訂履歷表。
2. **標題與目錄層級**：嚴格維持 `H1 → H2 → H3` 階層（不跳級），確保自動目錄（TOC）與交叉參照清晰一致；標題不可置於頁底孤立（Keep with next）。
3. **表格與圖說規範**：
   - 表題置於表格上方（如「表 1：邊界條件輸入表」），圖題置於圖表下方（如「圖 1：系統流程圖」）；
   - 數值欄一律右對齊並標明統一單位，文字欄左對齊，跨頁長表須重複表頭列。
4. **語氣與格式一致性**：步驟使用明確祈使句與編號；注意事項區分「注意（Note）」、「警示（Caution）」與「危險（Warning）」。

## 3. `docx`（npm）關鍵防雷（僅撰寫 `.docx` 產生器時適用）

- **頁面尺寸**：預設為 A4；如需 US Letter 設 `size: { width: 12240, height: 15840 }`（單位 DXA，1440 DXA = 1 英吋）。橫式頁面仍傳入直式寬高並設 `orientation: PageOrientation.LANDSCAPE`。
- **表格雙重寬度**：同時設定表格 `columnWidths` 與每個儲存格 `width`，且一律使用 `WidthType.DXA`（避免 PERCENTAGE 在 Google Docs 破版），欄寬總和須等於表寬。
- **底色填滿**：儲存格底色使用 `ShadingType.CLEAR`（不可用 `SOLID`，否則會渲染成全黑）。
- **條列與換行**：使用 `numbering`＋`LevelFormat.BULLET`（禁打字面 `•`）；不可在 `TextRun` 中使用 `\n`，一律拆為獨立 `Paragraph`；`PageBreak` 必須包在 `Paragraph` 內。
- **標題與目錄**：各級標題須於 `styles.default` 明確定義字體、`spacing.before/after` 與 `keepNext: true`，並使用內建 `HeadingLevel.*`（或指定 `outlineLevel`）方能自動進入 TOC。
- **圖片與分隔線**：`ImageRun` 必帶 `type`（`"png"`/`"jpg"`）；水平分隔線用段落底框（bottom border）而非空白表格；同行右對齊／點前導符使用 `PositionalTab`。
