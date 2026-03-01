# Patch Report: Add search-results.html

- why: 新增輕量搜尋結果頁以響應 header 選單中指向 /search-results.html 的連結，採用現有 /rss.xml 作為前端索引，無需伺服器端改動。
- acceptance:
  - /search-results.html 在 repository 中存在且可存取。
  - 開啟 /search-results.html?q=台北 時會嘗試 fetch /rss.xml，並顯示基於 RSS 的過濾結果（若 fetch 失敗則顯示可理解錯誤訊息）。
  - 變動最小且可回滾（刪除此檔案即可回復）。
- files_changed:
  - search-results.html (新增)
  - product/reports/patch-search-results.md (新增)
  - product/metrics.json (新增/更新)
- verifier: static-html (entry remains index.html); asset references limited to existing /assets/site.css and /assets/site.js; no new asset files required.
- result: pending (請執行 static-html verifier 以驗證)
