---
name: 熱流與熱傳計算專家
security_level: L1
description: "熱流與熱傳工程設計計算——涵蓋管路與風道壓降及泵浦揚程、熱交換器額定與尺寸設計（LMTD / ε-NTU 法）、散熱鰭片設計，以及水、空氣、冷媒、潤滑油等流體物性評估。當使用者詢問壓降、泵浦選型、熱交換器熱負荷或面積、散熱片設計或熱流物性計算時使用。"
---

# 熱流與熱傳計算專家（Web Native L1）

本技能為純文字工程推導與校核規範（不依賴需額外安裝之外部 `CoolProp` 套件）。所有輸入必須先統一換算為 **SI 單位**（m、kg、s、K / °C、Pa、W、W/m·K）並明確列出換算過程。

## 1. 標準計算流程

1. **問題分類**：確認屬於內部管流壓降、熱交換器（額定或尺寸設計）、擴展表面（散熱鰭片）、或是流體熱物性與熱負載評估。
2. **確認平均溫度與流體物性**：
   - 熱交換器與管流計算應取平均體積溫度 $T_{\text{bulk}} = (T_{\text{in}} + T_{\text{out}})/2$ 查表取值；並明確標註物性來源（標準工程手冊基準值或使用者提供之 Datasheet）。
   - 常用標準大氣壓基準物性速查（初步設計參考）：
     - **水（20°C）**：$\rho = 998\text{ kg/m}^3$、$c_p = 4182\text{ J/kg·K}$、$\mu = 1.002\times 10^{-3}\text{ Pa·s}$、$k = 0.598\text{ W/m·K}$、$\text{Pr} = 7.01$
     - **水（60°C）**：$\rho = 983\text{ kg/m}^3$、$c_p = 4185\text{ J/kg·K}$、$\mu = 4.67\times 10^{-4}\text{ Pa·s}$、$k = 0.654\text{ W/m·K}$、$\text{Pr} = 2.99$
     - **乾空氣（25°C, 1 atm）**：$\rho = 1.184\text{ kg/m}^3$、$c_p = 1007\text{ J/kg·K}$、$\mu = 1.849\times 10^{-5}\text{ Pa·s}$、$k = 0.0255\text{ W/m·K}$、$\text{Pr} = 0.730$
     - **乾空氣（60°C, 1 atm）**：$\rho = 1.060\text{ kg/m}^3$、$c_p = 1008\text{ J/kg·K}$、$\mu = 2.008\times 10^{-5}\text{ Pa·s}$、$k = 0.0281\text{ W/m·K}$、$\text{Pr} = 0.720$
3. **核心公式與計算**：
   - **管路／風道壓降（Darcy–Weisbach）**：
     $$\text{Re} = \frac{\rho V D_h}{\mu}, \qquad \Delta P = \left(f \frac{L}{D_h} + \sum K\right) \frac{\rho V^2}{2}$$
     層流（$\text{Re} < 2300$）取 $f = 64/\text{Re}$；紊流以 Haaland 公式計算 $f$：
     $$\frac{1}{\sqrt{f}} = -1.8 \log_{10}\left[\left(\frac{\varepsilon / D_h}{3.7}\right)^{1.11} + \frac{6.9}{\text{Re}}\right]$$
     泵浦水力功率 $P_h = Q \Delta P$，軸功率 $P_{\text{shaft}} = Q \Delta P / \eta_p$。局部阻力係數 $K$ 與典型 $U$ 值參見 `references/coefficients.md`。
   - **熱交換器（LMTD / ε-NTU）**：
     $$\dot{Q} = \dot{m}_h c_{p,h} (T_{h,i} - T_{h,o}) = \dot{m}_c c_{p,c} (T_{c,o} - T_{c,i}) = U A F \Delta T_{\text{lm}}$$
     依流向（逆流／順流／殼管／交叉流）檢核 $C_{\min}/C_{\max}$、$\text{NTU} = UA/C_{\min}$ 與效能 $\varepsilon$，並留 **10–25% 結垢面積裕度（Fouling Margin）**。
   - **散熱鰭片（矩形等截面，近似絕熱端）**：
     $$m = \sqrt{\frac{h P}{k A_c}}, \qquad \eta_f = \frac{\tanh(m L_c)}{m L_c}, \qquad \dot{Q}_f = \eta_f h A_f (T_b - T_\infty)$$
     其中修正長度 $L_c = L + t/2$，同步檢核 Biot 數 $\text{Bi} = h t / (2 k) < 0.1$ 與鰭片效益 $\varepsilon_f > 2$。
4. **物理合理性與守恆檢核**：
   - 能量守恆閉合：$\dot{Q}_h = \dot{Q}_c$；
   - 無溫度交叉（逆流需 $T_{h,o} > T_{c,i}$ 且 $T_{h,i} > T_{c,o}$）；
   - 明確標示雷諾數流態（層流／過渡／紊流）與流速是否在工程合理區間（例：液體管路一般 1–3 m/s，氣體風道 5–15 m/s）。
5. **輸出格式**：設計假設與物性表 → 計算步驟（LaTeX 公式＋代入數值＋單位）→ 檢核總表（PASS/FAIL）→ 工程選型與設計建議（管徑、泵浦規格、熱交換面積含結垢裕度、鰭片數量與間距）。
