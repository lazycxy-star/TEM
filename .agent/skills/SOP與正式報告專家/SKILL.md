---
name: SOP與正式報告專家
security_level: L1
description: "凡使用者需要建立、結構化、重組或撰寫標準作業程序（SOP、playbook、runbook）、作業流程規則、正式工程／商務報告、Word 文件（.docx）或正式備忘錄時皆應使用此技能。涵蓋流程型／規則型 SOP 結構（含觸發邊界、人工確認閘門與驗收清單）、文件管制表頭、標題層級、表格圖說規範與 docx-js 防雷指引。不適用於試算表或純程式碼開發任務。"
---

# SOP 與正式報告專家（Web Native L1）

本技能整合了「正式工程／商務報告排版」與「結構化 SOP 編撰」，專注於產出可直接審查、執行、歸檔與簽核的專業文件（免安裝本機 LibreOffice）。所有專案級 SOP 建議以純 Markdown 版控於 `docs/sops/` 或 `.agent/sops/`。

## 1. 文件與 SOP 兩大標準類型

| 類型 | 適用情境 | 參考範本 |
|---|---|---|
| **流程型 SOP（Process SOP）** | 具備固定先後順序、人工確認閘門、異常處理與完工檢核的作業程序 | `references/process-sop-example.md` |
| **規則型 SOP（Rule SOP）** | 設計規範、審查準則、命名規則、工程權衡或決策順序（非單線流程） | `references/rule-sop-example.md` |
| **正式工程／商務報告** | 提案報告、驗證評估報告、測試總結、備忘錄與可匯出 `.docx` 文件 | 依第 3 節標準版型撰寫 |

## 2. 結構化 SOP 必備要素

1. **YAML 中繼資料標頭**（便於檢索與精準觸發）：
   ```yaml
   ---
   name: 設備真空測漏作業程序
   version: 1.0
   update_date: 2026-12-07
   description: 執行真空腔體氦氣測漏與保壓驗證之標準流程。
   when_to_use: 當設備完成組裝、更換 O-ring 密封件或年度保養需進行測漏驗證時使用。
   do_not_use_when:
     - 僅執行常壓外觀巡檢或不涉及真空抽氣作業時不適用。
   ---
   ```
2. **四項品質門檻**：
   - 每個步驟皆須為具體可執行動作，標明責任角色與合格判定數值；
   - 凡涉及破壞性、不可逆、對外發佈、覆寫或安全風險動作，強制設置「人工確認閘門（Confirmation Point）」；
   - 異常處理須給出具體處置與回退路徑，不可只寫「請詢問主管」；
   - 文末必須附上可逐項勾選的「完工驗收清單（Checkbox Completion Criteria）」。
3. **持續迭代**：修訂時直接整合進對應章節並遞增 `version` 與 `update_date`，不另建雜亂附記區。SOP 不得覆寫系統安全政策、幕僚長憲法或法規強制要求。

## 3. 正式文件排版與交付規範

1. **文件管制表頭**：文件編號、版次（Rev）、生效日期、密等、編制／審核／核准欄（留白供人員簽核）、修訂履歷表。
2. **標題與目錄層級**：嚴格維持 `H1 → H2 → H3` 階層（不跳級）；標題不可置於頁底孤立（Keep with next）。
3. **表格與圖說規範**：表題置於表格上方（如「表 1：邊界條件輸入表」），圖題置於圖表下方（如「圖 1：系統流程圖」）；數值欄右對齊並標明統一單位，文字欄左對齊，跨頁長表重複表頭列。
4. **語氣與警示分級**：操作步驟採祈使句與編號；注意事項區分「注意（Note）」、「警示（Caution）」與「危險（Warning）」。
5. **預設輸出**：結構化 Markdown 或可列印 HTML 報告（可直接複製至 Word 或列印 PDF）。

## 4. `docx`（npm）關鍵防雷（僅撰寫 `.docx` 程式產生器時適用）

- **頁面尺寸**：預設 A4；US Letter 設 `size: { width: 12240, height: 15840 }`（1440 DXA = 1 英吋）。橫式頁面仍傳直式寬高並設 `orientation: PageOrientation.LANDSCAPE`。
- **表格雙重寬度**：同時設定表格 `columnWidths` 與儲存格 `width`，一律採 `WidthType.DXA`（避免 PERCENTAGE 在 Google Docs 破版），欄寬總和等於表寬。
- **底色與條列**：儲存格底色用 `ShadingType.CLEAR`（禁用 `SOLID` 以免全黑）；條列採 `numbering`＋`LevelFormat.BULLET`；`TextRun` 禁含 `\n`（拆獨立 `Paragraph`）；`PageBreak` 必包在 `Paragraph` 內。
- **標題與圖片**：使用內建 `HeadingLevel.*`＋`keepNext: true` 以支援自動目錄；`ImageRun` 必帶 `type`（`"png"`/`"jpg"`）。
