---
name: 工程材料選型與權衡
security_level: L2
description: "運用 Ashby 選材法進行工程材料篩選與權衡——將產品功能、幾何與環境約束及最佳化目標轉化為性能指標（Performance Index），進行候選材料篩選、排序與論證（涵蓋強度、剛性、輕量化、熱膨脹、耐溫、耐蝕與成本比較）。當使用者詢問該選用何種材料、比較材料替代方案或提及 Ashby 選材與性能指標時使用。"
---

# Material Selection (Ashby method)

## Workflow
1. **Translate the design** into four items and write them down:
   - Function (tie, beam, panel, spring, hinge, heat spreader…)
   - Constraints, both hard (service temp, min strength, corrosion, food-safe) and geometric (fixed length, fixed width)
   - Objective (minimize mass, cost, or volume)
   - Free variable (usually section size or thickness)
2. **Pick the performance index.** Use the table in `references/indices.md`. If the case isn't listed, derive it: write the objective, eliminate the free variable using the constraint equation, and group the material properties. Show this derivation in 3–4 lines.
3. **Run the screen and rank (stdlib-only L2 script, requires L2 confirmation):**
   ```bash
   python3 scripts/rank_materials.py --index stiff-beam --Tmin 80 --exclude ceramic --top 8 --no-plot
   python3 scripts/rank_materials.py --index stiff-beam --minimize-cost --top 8 --no-plot
   ```
   Run both the mass and the cost version unless the user cares about only one. *(Pass `--out sel` to also write JSON and optional PNG chart if `matplotlib` is installed.)*
4. **Apply judgment the index can't capture**: manufacturability at the expected volume, joining, corrosion, availability, fatigue behaviour, anisotropy (CFRP UD), and brittleness (ceramics, cast iron). Cut the list to 3 candidates.
5. **Report**: function/constraints/objective table → index derivation → ranked table (relative index, E, Sy, ρ, cost/kg) → recommendation with runner-up and the trade-off between them.

## Notes
- The database (`references/materials.csv`) holds typical mid-range values for screening. Before final design, use supplier datasheets or MMPDS values.
- Users can add rows to the CSV. Keep its units: GPa, kg/m³, MPa, $/kg.
- **正式工程計算書交付**：當使用者需要可歸檔／可簽核之選材論證報告時，請依共用範本 `.agent/references/calc_report_template.md` 組織章節與假設來源。

