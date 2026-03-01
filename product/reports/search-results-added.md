# Patch report: 新增 search-results.html

Why:
- 補上輕量、無伺服器的搜尋結果頁，讓現有搜尋流程（透過 /rss.xml 作為前端索引）不會產生 404。提升使用者體驗與可測試性。

Acceptance / Verification:
- 新增檔案：search-results.html
- 透過 /search-results.html?q=關鍵字 能 fetch /rss.xml 並顯示對應結果（標題、分類、摘要與連結）。
- 如無結果，顯示「未找到結果」友善訊息。
- 有 aria-live 區域回報搜尋狀態，連結可被鍵盤聚焦。

Files changed:
- search-results.html (新增)
- product/reports/search-results-added.md (本報告檔案)
- product/metrics.json (更新/建立，記錄本次變動)

Verifier:
- static-html verifier 需要 entry index.html（未變動）與相對資源存在（/assets/site.css, /rss.xml 等）。
- 本次修改為新增頁面，依賴現有資源；請執行 verifier 以確認所有資源路徑皆可解析。

Rollback:
- 刪除 search-results.html 可回滾本次功能。