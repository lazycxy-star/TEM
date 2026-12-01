---
name: 熱流與熱傳計算專家
security_level: L1
description: "熱流與熱傳工程設計計算——涵蓋管路與風道壓降及泵浦揚程、熱交換器額定與尺寸設計（LMTD / ε-NTU 法）、散熱鰭片設計，以及水、空氣、冷媒、潤滑油等流體物性查詢（CoolProp）。當使用者詢問壓降、泵浦選型、熱交換器熱負荷或面積、散熱片設計或熱流物性計算時使用。"
---

# Thermal-Fluids Calculator

Run `scripts/thermo_fluids.py` (needs `pip install CoolProp`). Inputs are in SI. Convert first and state the conversion.

## Workflow
1. **Classify**: internal flow, heat exchanger, extended surface, or properties only.
2. **Get properties at the right temperature**: use the mean bulk temperature for heat exchangers. Always use `props`; never use remembered property values.
   ```bash
   python scripts/thermo_fluids.py props --fluid Water --T 40
   ```
   CoolProp names: `Water`, `Air`, `R134a`, `R1234yf`, `Nitrogen`, `CO2`, `INCOMP::MEG-30%` (glycol mix).
3. **Calculate**
   ```bash
   # Pressure drop in 50 m of 2" sch40 steel pipe, 4 L/s water, 3 elbows + valve
   python scripts/thermo_fluids.py pipe --D 0.0525 --L 50 --Q 0.004 --K 3.2 --T 20
   # Rate an exchanger with known UA
   python scripts/thermo_fluids.py hx --mh 0.5 --cph 4180 --mc 0.8 --cpc 4180 --Thi 80 --Tci 15 --UA 2500
   # Size for a duty, report area for U = 800 W/m2K
   python scripts/thermo_fluids.py hx --mh 0.5 --cph 4180 --mc 0.8 --cpc 4180 --Thi 80 --Tci 15 --q 60000 --U 800
   # Aluminum fin
   python scripts/thermo_fluids.py fin --k 200 --h 40 --L 0.03 --t 0.002 --w 0.05 --Tb 85 --Tinf 25
   ```
   Typical minor-loss K values and U ranges are in `references/coefficients.md`.
4. **Check**: energy balance closes (q = Ch·ΔTh = Cc·ΔTc), no temperature cross, Re regime stated, velocities reasonable.
5. **Report**: assumptions → results table → checks → recommendation (pipe size, exchanger area with a 10–25% fouling margin, fin count).
