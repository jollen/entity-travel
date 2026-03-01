# Patch Report: 新增搜尋結果頁（search-results）

- why: 依 evolution_spec，新增小型 client-side 搜尋結果頁，使用現有 /rss.xml 作為索引來源。
- acceptance:
  1) search-results.html 可由首頁導向並載入（index.html 已包含連結）。
  2) 開啟 /search-results.html?q=台北 會讀取 /rss.xml 並顯示符合項目，且在標題/描述中以 <mark> 高亮關鍵字。
  3) 若 /rss.xml 讀取失敗，顯示錯誤訊息並提供回到 /search.html 的連結。
  4) static-html verifier 檢查資產參考（/assets/search-results.js）存在。

- files changed:
  - add: search-results.html
  - add: assets/search-results.js
  - add: product/reports/search-results-patch-1.md
  - add: product/metrics.json

- verifier: pending (請在本地以 static-html verifier 檢查 entry/index.html 與資產引用)

