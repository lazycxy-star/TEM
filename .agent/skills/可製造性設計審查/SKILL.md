---
name: 可製造性設計審查
security_level: L1
description: "針對單一零件或組件（CAD、STEP 檔、工程圖或文字描述）執行可製造性與可組裝性設計審查（DFM/DFA），涵蓋 CNC 加工、鈑金、射出成型、鑄造與 3D 列印製程；可標記規範違規項目、成本驅動因素與製程不匹配問題，並提出具體幾何修改建議。當使用者詢問零件是否可製造、如何降低成本、應選用何種製程或要求進行 DFM/DFA 審查時使用。"
---

# DFM / DFA Review

## Workflow
1. **Context.** Find out the process (or pick one), annual volume, material, and critical functions. If the process isn't given, recommend one with `references/process_select.md` before reviewing.
2. **Get the geometry facts.** From a STEP file, measure with CadQuery: bounding box, minimum wall (sample with ray casts or offset tests), hole diameters and depths, internal corner radii, face normals (for undercuts and draft), and the number of distinct setup directions. From a drawing or images, read them off and list what you couldn't measure.
3. **Apply the rules** for that process in `references/rules.md`. For every violation, give:
   `Feature | Rule | Measured | Limit | Impact (cost/quality/infeasible) | Fix`.
4. **Cost drivers.** Rank the top 3: setups and orientations, tight tolerances, deep pockets or small tools, secondary operations, scrap rate, tooling complexity (side actions, lifters).
5. **DFA** (for assemblies): count parts, mark each one as theoretically necessary or not (Boothroyd: does it move relative to others, does it need a different material, must it be separate for assembly or service?), and give the DFA index = 3 × N_min / total assembly time estimate. Suggest part consolidations and snap-fits in place of fasteners.
6. **Output**: verdict (manufacturable as-is / with changes / wrong process) → violations table sorted by impact → cost-driver list → redesign suggestions with before/after sketches or CadQuery edits when useful.

## Principles
- Every suggestion must keep the function. If a change trades off function, say so.
- Give numbers ("increase R0.5 to R3 so a Ø6 end mill can reach"), not general advice.
- Volume changes the answer: at 10 parts, CNC beats molding even with ugly geometry.
