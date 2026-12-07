---
name: 熱流與熱傳計算專家
security_level: L2
description: "熱流與熱傳工程確定性計算（含 L2 審計腳本 scripts/thermal_calc.py）——涵蓋管路與風道壓降及泵浦／風機功率（Haaland + Colebrook–White 迭代）、熱交換器額定與尺寸設計（LMTD / ε-NTU 法）、散熱鰭片效率與熱負載評估。當使用者詢問壓降、泵浦或風機選型、熱交換器面積或換熱量、散熱片設計或熱流物性計算時使用。"
---

# 熱流與熱傳計算專家（L2 白名單運算技能）

所有核心數值計算一律由 `scripts/thermal_calc.py`（純 Python 3.11 標準庫、免裝 `CoolProp`）執行，禁止以心算代入複雜對數、雙曲函數或迭代方程。若使用者要求「僅限 L1 純文字模式」，則降級為顯式 SI 符號推導。

## 1. L2 白名單腳本使用方式

```bash
# 1. 管路／風道壓降與泵浦／風機功率（支援圓管 --diameter 或矩形風道 --width --height）
python3 .agent/skills/熱流與熱傳計算專家/scripts/thermal_calc.py duct-dp \
  --fluid air60 --width 0.4 --height 0.3 --flow-m3s 1.2 --length 8.0 --k-sum 3.5 --eta 0.65

# 2. 熱交換器 LMTD 尺寸設計（自動檢核溫度交叉並加計結垢面積裕度）
python3 .agent/skills/熱流與熱傳計算專家/scripts/thermal_calc.py hx-lmtd \
  --thi 85 --tho 45 --tci 25 --tco 35 --mh 0.8 --cph 4185 --u 650 --fouling-margin 0.15

# 3. 熱交換器 ε-NTU 額定校核（支援 counterflow / parallel / crossflow_unmixed / condenser_evaporator）
python3 .agent/skills/熱流與熱傳計算專家/scripts/thermal_calc.py hx-ntu \
  --thi 120 --tci 25 --ch 1200 --cc 4200 --u 180 --area 4.5 --arrangement crossflow_unmixed

# 4. 矩形散熱鰭片效率、Biot 數與總散熱量
python3 .agent/skills/熱流與熱傳計算專家/scripts/thermal_calc.py fin \
  --length 0.04 --thickness 0.002 --width 0.15 --k 167 --h 45 --tb 80 --tinf 25 --count 20
```

## 2. 標準工作流程與物理檢核

1. **邊界條件與單位換算**：開頭將所有輸入統一換算為 SI（m、kg/s、m³/s、Pa、W、W/m²·K、°C），並明確標註流體平均體積溫度 $T_{\text{bulk}} = (T_{\text{in}} + T_{\text{out}})/2$ 與物性來源（腳本內建 `water20/water60/air25/air60/air100/air150` 或使用者 Datasheet）。局部阻力係數 $K$ 與典型 $U$ 值可查 `references/coefficients.md`。
2. **執行腳本取得 JSON 結果**：由 `thermal_calc.py` 計算雷諾數流態、摩擦因子 $f$、總壓降（Pa／mmAq／bar）、水力與軸功率、LMTD / NTU 效能或鰭片 Biot 數。
3. **物理合理性覆核**：檢核能量守恆 $\dot{Q}_h = \dot{Q}_c$、無溫度交叉、液體管速（1–3 m/s）或風道風速（5–15 m/s）是否在工程合理區間，並留 **10–25% 結垢面積裕度**。
4. **正式計算書輸出**：若使用者需要可簽核的正式工程計算書，直接套用共用範本 `.agent/references/calc_report_template.md`。
