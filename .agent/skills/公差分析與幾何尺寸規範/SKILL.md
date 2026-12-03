---
name: 公差分析與幾何尺寸規範
security_level: L2
description: "對尺寸鏈執行一維公差疊加分析（極值法 Worst-case、均方根法 RSS、蒙地卡羅模擬 Monte Carlo），排序各公差項影響權重，並依據間隙規格預估不良率。當使用者詢問公差分析、公差堆疊、間隙與干涉校核、零件配合餘隙或如何分配幾何尺寸公差時使用。"
---

# Tolerance Stack-up

## Workflow

1. **Define the gap.** Name the gap being studied and its spec (LSL / USL). Draw the loop in text:
   `Housing face → bore bottom (+) → bearing (−) → spacer (−) → gear hub (−) → gap`.
2. **Build the chain CSV** (`scripts/example_chain.csv` shows the format). Rules:
   - Go around the loop in one direction; dimensions pointing the "positive" way are `+1`, the rest `-1`.
   - Enter unequal tolerances as `plus`/`minus` (both positive numbers). The script handles mean shift.
   - `dist`: `normal` for controlled processes (set `cpk`), `uniform` for unknown processes or purchased parts with no data.
   - Convert GD&T to ± equivalents first: position Ø0.2 → ±0.1 radial; flatness/parallelism add as their own rows.
3. **Run (stdlib-only L2 script, requires L2 confirmation):**
   ```bash
   python3 scripts/stackup.py chain.csv --lsl 0.10 --usl 0.60 --no-plot
   ```
   *(Pass `--out stack` to also save `stack.json`; PNG charts are generated automatically only when `matplotlib` is installed.)*
4. **Interpret**
   - Worst-case OK → done; tolerances can be loosened.
   - Worst-case fails but RSS / MC passes → acceptable for high volume if the processes really are in control; state the predicted ppm.
   - MC reject > 2700 ppm (beyond ±3σ) → redesign: tighten the top 1–2 contributors only, or add an adjustment (shim, slotted hole).
5. **Recommend tolerance reallocation**: tighten the contributors with the largest `pct_rss` first; loosen the ones under 5%.

## Output format
- Loop diagram (text) and the chain table
- Results table: Nominal | Worst-case min/max | RSS min/max | MC ±3σ | Reject ppm
- Ranked contributor table (`% RSS variance`) — plus optional charts if `matplotlib` is available
- 2–3 concrete recommendations

## Limits
1-D linear stacks only. For 2-D/3-D stacks (angular errors, chains with rotation), linearize with sensitivity coefficients: enter `direction` as the partial derivative ∂gap/∂xᵢ instead of ±1, and say so in the report.
