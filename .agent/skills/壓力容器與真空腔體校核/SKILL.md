---
name: 壓力容器與真空腔體校核
security_level: L2
description: "針對內壓容器、高壓管殼與真空腔體執行確定性壁厚設計、應力校核、外壓挫屈穩定性與平板撓度分析（含 L2 審計腳本 scripts/vessel_calc.py），依據 ASME BPVC Section VIII Division 1（UG-27、UG-28、UG-32、UG-34）與 Roark's Formulas 檢核圓筒殼體、封頭、矩形／圓形腔壁撓度、法蘭與 O-ring 密封槽及安全裕度。當使用者詢問壓力容器壁厚、真空腔體變形與挫屈、外壓校核、腔體視窗或法蘭密封設計時使用。"
---

# 壓力容器與真空腔體校核（L2 白名單運算技能）

所有核心壁厚、挫屈臨界外壓與平板三次方撓度計算，一律由 `scripts/vessel_calc.py`（純 Python 3.11 標準庫）執行，避免手動代入造成量級錯誤。若使用者要求「僅限 L1 純文字模式」，則降級為顯式 SI 符號推導。

## 1. L2 白名單腳本使用方式

```bash
# 1. 內壓圓筒殼體壁厚與 MAWP（ASME VIII-1 UG-27 + 厚壁 Lamé 檢核）
python3 .agent/skills/壓力容器與真空腔體校核/scripts/vessel_calc.py cylinder \
  --p 0.6 --di 800 --s 138 --ej 0.85 --ca 1.5 --t-nom 6.0

# 2. 壓力容器封頭壁厚（ellipsoidal_2_1 / hemispherical / torispherical / flat）
python3 .agent/skills/壓力容器與真空腔體校核/scripts/vessel_calc.py head \
  --type ellipsoidal_2_1 --p 0.6 --di 800 --s 138 --ej 0.85 --ca 1.5 --t-nom 6.0

# 3. 真空／外壓圓筒殼體彈性挫屈校核（Windenburg-Trilling 與長圓筒極限）
python3 .agent/skills/壓力容器與真空腔體校核/scripts/vessel_calc.py vacuum-cyl \
  --pe 0.101325 --do 600 --length 1200 --t 5.0 --e 193000 --nu 0.30 --sy 205 --req-sf 3.5

# 4. 矩形／圓形真空腔壁彎曲應力與中心撓度（Roark Table 11.2 / 11.4）
python3 .agent/skills/壓力容器與真空腔體校核/scripts/vessel_calc.py flat-plate \
  --shape rect --bc clamped --p 0.101325 --a 800 --b 500 --t 15.0 --e 193000 --s-allow 138 --max-defl-ratio 500
```

## 2. 邊界條件門禁檢核（執行前必確認）

計算前必須確認並統一換算為 SI 單位（MPa、mm、N、°C）；缺漏時先條列反問：
1. **工況與設計壓力**：內壓設計壓力 $P_i$ 或真空設計外壓 $P_e$（標準真空腔體取 $0.101325\text{ MPa}$）。
2. **設計溫度與烘烤（Bake-out）**：高溫會降低材料許用應力 $S$ 與彈性模數 $E$。
3. **幾何構型**：圓筒 $D_i / D_o$ 與無支撐長度 $L$、封頭形式、或矩形腔體長寬 $a, b$ 與支撐邊界（固支／簡支）。
4. **材料與製程參數**：牌號（如 SUS304、SUS316L、A6061-T6）、$S$、$S_y$、$E$、$\nu$、腐蝕裕量 $CA$、焊縫係數 $E_j$（RT-1=1.0、抽檢=0.85、未檢=0.70）。

## 3. 開孔補強、密封與視窗設計準則

- **開孔補強（ASME UG-37）**：接管／視窗開孔須檢核面積置換補強，或評估免補最大孔徑。
- **真空密封與法蘭**：高真空（HV）採 ISO-K / ISO-F / KF（O-ring 壓縮率 15–25%、溝槽填充率 $\le 75\%$，盲孔開洩氣槽防 Virtual Leak）；超高真空（UHV）採 CF 刀口法蘭＋無氧銅墊片。
- **觀察視窗（Viewport）**：脆性玻璃／石英／藍寶石視窗承受大氣外壓須依抗折強度（MOR）計算並取 $\text{FoS} \ge 4.0$～$6.0$。
- **加強環／加強肋**：真空圓筒挫屈不足時，優先增設外加強環縮短有效 $L$（ASME UG-29）；平板撓度過大（典型精密腔體要求 $\delta \le b/500$ 或 $\le 0.2\text{ mm}$）時優先增設外加強肋。

## 4. 正式計算書與法規聲明

- 需產出可簽核之正式工程計算書時，直接套用共用範本 `.agent/references/calc_report_template.md`。
- **法規聲明**：本技能與腳本用於工程初步設計與校核；屬法定列管壓力容器者，最終製造與取證仍須由合格執照工程師依最新法規版次簽核。
