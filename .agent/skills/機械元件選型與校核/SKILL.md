---
name: 機械元件選型與校核
security_level: L2
description: "針對常見機械元件進行尺寸選型與強度校核，涵蓋螺栓接合、傳動軸（疲勞分析）、滾動軸承（L10 壽命計算）、螺旋彈簧、角焊縫與正齒輪，並完整呈現計算過程與安全係數。當使用者要求選型、計算、設計或校核螺栓、軸、軸承、彈簧、焊縫或齒輪時使用。"
---

# Machine Element Sizing

All numbers come from `scripts/me_sizing.py`. Do not do sizing arithmetic in your head.

## Workflow

1. **Identify the element and load case.** Static vs fatigue; steady vs alternating components; operating speed.
2. **Collect inputs in SI (N, mm, MPa, N·mm, rpm).** Convert user units first and state the conversion. If a required input is missing:
   - material strengths → look up in `references/materials.md` and state the source row;
   - stress concentration Kf/Kfs → use the first-iteration defaults in `references/defaults.md`, flag them as assumptions;
   - anything else → ask.
3. **Run the calculator** (`python3 scripts/me_sizing.py <cmd> --help` for options; requires L2 confirmation per Chief of Staff rules):
   ```bash
   python3 scripts/me_sizing.py bolt    --size M10 --grade 8.8 --load 24000 --n-bolts 4 --fatigue
   python3 scripts/me_sizing.py shaft   --Ma 70000 --Tm 120000 --Kf 1.7 --Kfs 1.5 --Sut 690 --Sy 580
   python3 scripts/me_sizing.py bearing --type ball --Fr 2500 --rpm 1800 --hours 20000 --reliability 0.95
   python3 scripts/me_sizing.py spring  --d 2.5 --D 20 --Na 8 --F 120 --material music-wire
   python3 scripts/me_sizing.py weld    --F 30000 --h 6 --L 200 --electrode E70
   python3 scripts/me_sizing.py gear    --module 3 --N 20 --F 35 --T 150000 --rpm 1200 --Sy 400
   ```
4. **Iterate** until every check is `PASS`: change size/grade/material, re-run. For shafts, round up to a standard diameter and re-run with updated Kf.
5. **Sanity check** one result by a one-line hand estimate (e.g. τ ≈ 16T/πd³) and confirm it agrees within ~20%.
6. **Report** in the format below.

## Output format

```
## <Element> sizing — <one-line case>
Assumptions: ... (flag every defaulted value)
| Quantity | Value | Unit |       ← key intermediate values from the JSON
Checks:  ✅ n_L = 2.1 ≥ 1.5   ❌ n_f = 1.1 < 1.5
Recommendation: M12 grade 10.9, preload 75% proof, torque ≈ 0.2·Fi·d
Method: <method string from JSON>
```

## Guardrails
- Gear results are Lewis screening only; say that AGMA 2001 / ISO 6336 is required for final design.
- Weld bending requires the weld-group unit properties; see `references/weld_groups.md`.
- Never report a safety factor without stating the failure criterion it refers to.
- **正式工程計算書交付**：當使用者需要可歸檔／可簽核之完整工程計算書時，請直接依共用範本 `.agent/references/calc_report_template.md` 組織十章節報告，無需額外徵召其他報告技能。

