# Patch Report: asset stubs and guards (2026-03-01)

Why:
- 靜態網站 verifier 檢查 entry HTML 的相對資源引用。部分 /assets/*.js 檔案在專案中缺失，可能導致 verifier fail 或在瀏覽器執行時拋錯。

What changed (minimal, reversible):
- 新增 /assets/search.js：提供 header 搜尋輸入的安全綁定，並在缺少頁面實作時提供安全的 initSearchFromUrl()。非破壞式，可被其他實作覆寫。
- 新增 /assets/home.js：首頁的輕量 RSS 讀取（防護式），在無 RSS 或發生錯誤時顯示友善 fallback。
- 新增 /assets/site.js：全站小型防護與 helper（避免在不同頁面上操作缺失節點時拋錯）。
- 新增 product/reports/2026-03-01-asset-stubs.md（本檔），記錄本次變更。
- 新增 product/metrics.json（見下）以記錄 patch metadata（可由後續流程更新）。

Acceptance / Verification:
- static-html verifier 應能在 entry HTML 中找到被引用的 /assets/*.js 檔案（HTTP 200 當靜態伺服器提供檔案），且載入時應避免因找不到 DOM 節點而拋例外。
- 變更粒度小且可回滾（每個檔案為單位）。

Files changed:
- assets/search.js (new)
- assets/home.js (new)
- assets/site.js (new)
- product/reports/2026-03-01-asset-stubs.md (new)
- product/metrics.json (new)

Verifier result: pending (please run static-html verifier to confirm). 

Notes:
- 本次改動遵守「只改 project 目錄」與「小步快撤」，變更集中在 assets 與 product/reports，易於回滾。
