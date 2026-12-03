---
name: 對抗式品質把關審查
security_level: L1
description: "針對程式碼、計算書、PRD、RFC、設計文件與各類交付成果，執行失效封閉（fail-closed）且受回合上限控管（預設 2 輪、最高 3 輪）的審查者–編輯者（Reviewer–Editor）對抗式迴圈。僅在使用者明確要求「對抗式審查」、「品質把關審查」、「雙代理 Reviewer–Editor 迴圈」或依幕僚長工程閉環規範觸發時使用；排除一般單次審查、自我檢查與無需修正的純意見回饋。"
---

# 對抗式品質把關審查（Web Native L1）

## 1. 門禁契約（Gate Contract）

- **啟動條件**：依使用者明確要求，或依幕僚長第三條「工程閉環」強制階段進入。
- **預設封閉（Fail-closed）**：審查起始狀態一律為 `BLOCKED`，嚴禁編輯者自我核准（Never self-approve）。
- **獨立角色分離**：
  - 優先使用平台隔離子代理；於單一對話網頁環境下採**行內角色隔離（`ISOLATION: simulated`）**，明確區分 `Reviewer`（只讀挑錯）與 `Editor`（最小變更修復），詳見 `references/subagent-dispatch.md`。
- **回合上限停損（依幕僚長 Token 預算憲法）**：
  - **預設上限為 2 輪**；僅於重大高風險工程交付且經使用者明示核准時，最高延伸至 **3 輪**。
  - 若達上限仍存在阻斷項（`BLOCKED`），**立即停止迴圈**，不可無止盡重試消耗 Token；列出未解風險與待裁決清單交由使用者拍板。
- **狀態失效原則**：任何已核准（`APPROVED`）工件若後續被修改，核准狀態自動失效並退回 `BLOCKED`。
- **中間過程不落盤**：審查進行中的缺陷台帳（Finding Ledger）保留於對話交接中，不於中繼輪次產生多餘暫存報告檔。

## 2. 角色職責

- **Coordinator（幕僚長）**：鎖定審查範圍、判定準則、回合上限與最終結論。
- **Reviewer（獨立審查者，唯讀）**：從嚴檢視缺陷，依 `references/review-lenses.md` 切分「阻斷性缺陷（Blocking）」、「必要修正成果」與「可選建議」；不得替編輯者直接代寫定稿。
- **Editor（編輯修復者）**：依台帳逐項查核影響範圍，提出最小且完整的修正方案並附上驗證證據，交還 Reviewer 覆審。
- 多方案分歧時，維持 `BLOCKED` 並依 `references/decision-consensus.md` 收斂共識。

## 3. 精簡執行流程（適用 Antigravity 網頁版）

1. **鎖定審查基準（Pin Scope）**：明確列出本次審查標的、核心檢核項（如數據前後一致性、單位與量綱、安全係數與公式、需求覆蓋率、安全性）、排除項目與回合上限（如 `上限 2 輪`），並宣告隔離模式（`INLINE-FALLBACK / ISOLATION: simulated`）。
2. **執行對抗迴圈（≤ 2～3 輪）**：依 `references/review-loop.md` 執行 `Reviewer 挑錯 → Editor 修復與舉證 → Reviewer 覆核`，每項缺陷須具明確定位與可驗證事實（Finding Validity Gate），拒絕空泛意見。
3. **產出最終結論**：依 `references/final-review-report.md` 摘要輸出最終判定（`APPROVED` 或 `BLOCKED — 達回合上限待裁決`）、已關閉缺陷清單、殘餘風險與驗證依據。
