---
name: 工程圖面與GD&T審查
security_level: L1
description: "審查 2D 機械工程圖面（PDF、圖片或 CAD 截圖）之尺寸標註錯誤、過約束／欠約束、GD&T 形位公差誤用、基準（Datum）設定、標題欄與加工註記缺漏，以及 ASME Y14.5 / ISO GPS 標準合規性，輸出依嚴重度排序的紅線問題清單與修改建議。（若需進行一維尺寸鏈數值疊加計算 WC/RSS/MC，請改用『公差分析與幾何尺寸規範』）"
---

# Drawing & GD&T Review

## Workflow
1. **Ingest.** Render PDF pages to PNG at 200+ dpi (`pdftoppm -r 200 -png drawing.pdf page`) and view each one. For DXF, list the entities with `ezdxf`. Zoom into the title block, the notes, and each view.
2. **Identify the standard**: ASME Y14.5-2018 or ISO 1101 / ISO 8015 (look for "ISO 8015" or a projection symbol in the title block). Also note the projection type (first or third angle). All later judgments depend on this.
3. **Understand function first.** In 2–3 lines, write what the part does and which features mate with other parts. GD&T should control those features. Ask about function only if you can't infer it.
4. **Run the checklist** in `references/checklist.md`, section by section. For each finding, record the location (sheet / view / zone), the issue, the severity, and the fix. Severity scale:
   - **Critical**: the part can't be made or inspected as drawn, or the drawing contradicts itself.
   - **Major**: ambiguous, so a supplier could legally make a non-functional part.
   - **Minor**: a standards or style deviation.
   - **Suggestion**: a cost-reduction or clarity improvement.
5. **GD&T sanity rules** (the most common errors):
   - Datum features must be physical, stable, and functional. The primary datum should constrain 3 degrees of freedom on mating parts.
   - Position needs basic dimensions to the datums. ± dimensions on a positioned feature are a Critical error.
   - Datum references go in precedence order (A|B|C), and the order must match the part's assembly order.
   - MMC (Ⓜ) applies only to features of size. Using it on a planar surface is an error.
   - Flatness or straightness tolerance must be tighter than the size tolerance (Rule #1, Y14.5).
   - Profile without datums controls form only. Check whether location was intended.
   - Runout and concentricity: Y14.5-2018 removed concentricity and symmetry. Recommend position or profile instead.
6. **Tolerance reasonableness.** Flag tolerances tighter than the process can hold (see `可製造性設計審查` process capability tables), and tolerances that are loose on mating features.
7. **Output**: a table sorted by severity (`Sheet/View/Zone | Issue | Severity | Standard/Rule | Quantified Fix`), then a short summary (counts by severity and the top 3 fixes).

