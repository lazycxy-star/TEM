# 反重力模板

> 專案層級（Project-level）AI 代理指揮中樞與 **15 項**高內聚繁體中文專業技能模板。採用 **L1／L2 安全分級控管**（免安裝任何本機軟體、網頁雲端沙盒直接可跑），內建幕僚長需求門禁、共用工程計算書範本、分級式 Token 預算控管，以及對抗式審查回合上限（預設 2 輪／最高 3 輪）。

## 安全分級總覽

- **L1｜純文字零風險（9 項）**：僅含 `SKILL.md` 與精簡 `references/`，無執行腳本，自動放行。
- **L2｜已審計零依賴純計算腳本（6 項）**：涵蓋機械元件、1D 公差鏈、Ashby 選材、機構拆解／FMEA、**熱流與熱傳**、**壓力容器與真空腔體**；全數僅使用 Python 3.11 內建標準庫（無聯網、無系統指令、免裝外部套件，網頁版實測可直接執行）。
- **L3｜重型外部引擎（預設封鎖）**：不依賴需安裝於本機電腦的軟體（如 LibreOffice、CoolProp、CadQuery、gmsh）。

## 模板內容（15 項高內聚技能＋1 份共用計算書範本）

- **幕僚長**（`.agent/rules/chief-of-staff.md`，Always-on 永遠觸發指揮中樞＋L1/L2 安全分級＋分級降噪預算控管）
- **共用計算書範本**（`.agent/references/calc_report_template.md`，所有計算類技能直接套用，無需額外徵召）
- **[L2] 機械元件選型與校核**（`scripts/me_sizing.py`）
- **[L2] 公差分析與幾何尺寸規範**（`scripts/stackup.py`）
- **[L2] 工程材料選型與權衡**（`scripts/rank_materials.py`）
- **[L2] 結構拆解、FMEA與成本估算**（`scripts/teardown.py`，已繁中化報告輸出）
- **[L2] 熱流與熱傳計算專家**（`scripts/thermal_calc.py`）
- **[L2] 壓力容器與真空腔體校核**（`scripts/vessel_calc.py`）
- **[L1] 工程圖面與GD&T審查**
- **[L1] 可製造性設計審查**
- **[L1] 動態數據與成本試算專家**
- **[L1] 高質感前端互動介面**
- **[L1] 高質感工程流程圖與狀態機**
- **[L1] PDF規格書與文件專家**
- **[L1] SOP與正式報告專家**（整合正式報告與結構化流程／規則型 SOP）
- **[L1] 專業簡報生成器**
- **[L1] 對抗式品質把關審查**（Web 原生行內輸出，預設 2 輪／最高 3 輪）

## 目錄結構

```text
.agent/
├── rules/
│   └── chief-of-staff.md              # 高階全能幕僚長（Always-on 調度憲法＋L1/L2 安全分級＋分級控管）
├── references/
│   └── calc_report_template.md        # 共用可簽核工程計算書十章節範本
├── workflows/
│   ├── 工程校核計算.md                 # /工程校核計算 一鍵工程計算閉環
│   ├── 設計與圖面審查.md               # /設計與圖面審查 一鍵 DFM/GD&T/FMEA 審查
│   └── 報告與簡報產製.md               # /報告與簡報產製 一鍵正式文件與簡報產出
└── skills/
    ├── 機械元件選型與校核/             [L2: scripts/me_sizing.py]
    ├── 公差分析與幾何尺寸規範/          [L2: scripts/stackup.py]
    ├── 工程材料選型與權衡/             [L2: scripts/rank_materials.py]
    ├── 結構拆解、FMEA與成本估算/        [L2: scripts/teardown.py]
    ├── 熱流與熱傳計算專家/             [L2: scripts/thermal_calc.py]
    ├── 壓力容器與真空腔體校核/          [L2: scripts/vessel_calc.py]
    ├── 工程圖面與GD&T審查/             [L1]
    ├── 可製造性設計審查/               [L1]
    ├── 動態數據與成本試算專家/          [L1]
    ├── 高質感前端互動介面/             [L1]
    ├── 高質感工程流程圖與狀態機/        [L1]
    ├── PDF規格書與文件專家/            [L1]
    ├── SOP與正式報告專家/              [L1]
    ├── 專業簡報生成器/                 [L1]
    └── 對抗式品質把關審查/             [L1]
```

## 如何啟用為 GitHub Template Repository

1. 推送至 GitHub 後，進入該儲存庫的 **Settings → General**。
2. 勾選 **Template repository**，即可在未來新專案中點選 **Use this template** 一鍵建立包含幕僚長與 15 項高內聚技能的專案。
