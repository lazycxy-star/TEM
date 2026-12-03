---
name: PDF規格書與文件專家
security_level: L1
description: "凡涉及 PDF 規格書、Datasheet、標準手冊解析、表格與關鍵參數擷取，或規劃可列印 PDF 技術文件版面時皆應使用此技能。只要使用者上傳 .pdf 檔案、要求整理規格書重點、比對多份 Datasheet 或產出可列印 PDF 交付件時即應觸發。"
---

# PDF 規格書與文件專家（Web Native L1）

本技能專為**網頁版零安裝環境**最佳化（不依賴外部 Python PDF 套件），聚焦於高效精準解析 PDF 規格書與設計可列印之 PDF 交付文件。

## 1. 解析 PDF 規格書／Datasheet 標準作業流程

1. **先抓文件身分資訊**：先辨識並記錄料號／型號、版本號（Rev）、發佈日期、適用標準與頁數，避免引用過期版本。
2. **結構化擷取關鍵工程參數**：
   - 依任務目標抽取「額定規格（Ratings）」、「極限條件（Absolute Maximums）」、「尺寸與公差圖表」、「材質與環境耐受」、「安裝／接線／介面限制」；
   - **強制保留原始單位與頁碼出處**（例：`最大工作壓力 1.6 MPa (p.4, Table 2)`），並於換算為 SI 單位時同時並列原值與換算值。
3. **掃描版／模糊數值與圖表防護**：
   - 若 PDF 內圖表或細小標註模糊不清，明確標示「待人工核對」及頁碼，**嚴禁猜測或腦補規格數值**。
4. **多份規格書比對**：輸出對齊之比較矩陣（項目｜需求門檻｜方案 A｜方案 B｜合規判定 PASS/FAIL），一眼標出不符規格的紅旗項目。

## 2. 產出可列印 PDF 文件（網頁版原生最佳路徑）

在無本機 LaTeX／ReportLab 之網頁環境下，產出高質感 PDF 的最佳方式為 **「Print-Ready HTML + CSS `@page`」**：
- 設定 `@page { size: A4; margin: 18mm 16mm; }` 與 `@media print` 樣式；
- 針對表格與圖表區塊加上 `break-inside: avoid;`，標題加上 `break-after: avoid;` 防止孤立標題；
- 確保文字高對比、表頭於分頁時重複（`thead { display: table-header-group; }`），使用者於瀏覽器按 `Ctrl/Cmd + P → 另存為 PDF` 即可獲得印刷級成品。
