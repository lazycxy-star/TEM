---
name: 高質感工程流程圖與狀態機
security_level: L1
description: "當使用者需要繪製高質感視覺化工程圖表，包含流程圖（flowchart）、循序圖（sequence diagram）、狀態機圖（state diagram）、類別圖（class diagram）、實體關聯圖（ER diagram）、甘特圖或 XY 圖表時使用。適用於架構視覺化、主題配色設計、標準 Mermaid 語法輸出與高質感 SVG／網頁預覽圖表產製。"
---

# 高質感工程流程圖與狀態機（Web Native）

本技能專為**網頁版零外部安裝環境**最佳化，直接輸出標準可渲染的 Mermaid 語法、客製化主題配色設定，或於網頁專案中直接以純 SVG／Mermaid 元件呈現簡報等級之工程圖表（不要求安裝全域 CLI 套件）。

## 1. 支援圖表類型與標準語法

| 圖表類型 | Mermaid 宣告語法 | 適用工程情境 |
|---|---|---|
| 流程圖 | `flowchart TD` / `flowchart LR` | 系統架構、製造工序、控制邏輯、審查閉環 |
| 狀態機圖 | `stateDiagram-v2` | 設備運作狀態、安全互鎖（Interlock）、異常復歸 |
| 循序圖 | `sequenceDiagram` | 訊號交握、PLC／感測器通訊、API 呼叫順序 |
| 類別／模組圖 | `classDiagram` | 軟體模組與資料結構關係 |
| 實體關聯圖 | `erDiagram` | 資料庫 Schema、BOM 階層關聯 |
| XY 數據圖 | `xychart-beta` | 簡易趨勢線、長條對比圖 |

## 2. 高質感配色與排版規範

1. **單一主視覺與語意分色**：使用 `classDef` 定義清晰語意色階（如正常流程、決策節點、安全告警、外部介面），避免預設高飽和雜亂配色。
2. **節點文字精簡**：單一節點不超過 2 行，數值與單位緊鄰不拆行（如 `ΔP ≤ 15 kPa`）；文字含括號、冒號或特殊字元時一律以雙引號包覆（如 `A["壓力校核 (ASME VIII-1)"]`）。
3. **子圖群組（`subgraph`）**：將實體子系統或責任階段分區包覆，提升大型架構圖的可讀性。
4. **主題標頭範例（Mermaid `init` 指令）**：
   ```mermaid
   %%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#0F172A', 'primaryTextColor': '#F8FAFC', 'primaryBorderColor': '#334155', 'lineColor': '#64748B', 'secondaryColor': '#EFF6FF', 'tertiaryColor': '#F8FAFC'}}}%%
   flowchart LR
     A["輸入邊界條件"] --> B{"門禁檢核通過?"}
     B -- "是" --> C["L2 數值校核"]
     B -- "否" --> D["條列反問補齊"]
   ```

## 3. 網頁版交付模式

- **對話／文件交付**：直接輸出零語法錯誤的 `mermaid` 程式碼區塊，並附關鍵路徑與異常狀態說明。
- **獨立 SVG／簡報插圖需求**：若使用者需要可下載的向量圖檔，直接手寫乾淨、精準對齊的純 SVG（標明 `viewBox`、留白邊距與高對比字體）儲存為 `.svg` 檔案，或嵌入前端預覽元件。
- **終端／純文字摘要**：必要時另附精簡 ASCII 拓撲示意圖。
