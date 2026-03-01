# Report: 新增 /tags/index.html（標籤索引）

- why: 新增以 client-side JS 從 /rss.xml 彙整熱門標籤的輕量頁面，提高內容可發現性與 SEO，且不需後端支援。
- what: 新增檔案 `tags/index.html`。頁面會在載入時 fetch('/rss.xml')、解析所有 <item> 的 <category> 標籤、計算頻率並顯示排序過的標籤清單。每個標籤提供連結到 `/search-results.html?q=標籤` 與 `/search.html?q=標籤`。
- acceptance: 
  1. /tags/index.html 存在且可載入。
  2. 頁面會嘗試 fetch('/rss.xml') 並顯示已排序的標籤清單（依出現頻率排序，頻率相同則字母排序）。
  3. 標籤連結導向搜尋相關頁面（/search-results.html 或 /search.html）。
  4. 若 rss.xml 無法取得或無法解析，頁面顯示友善的容錯訊息。
  5. 未修改現有 entry（index.html），應維持 static-html verifier 可通過的狀態（entry: index.html）。

- files added:
  - tags/index.html
  - product/reports/tags_index_report.md
  - product/metrics.json (更新/新增 metrics)

- verifier: 目標為 static-html（entry: index.html）。本次修改為新增靜態頁面，未變動 entry 與既有資產連結，預期 verifier 通過（請於 CI/本機驗證）。

- notes:
  - 實作採用純前端方式，無需新增伺服器端路由或資源。使用者可透過瀏覽器直接使用該頁面。
  - 若未來需要更完整的標籤頁（例如每個標籤的文章清單頁 /tags/{tag}/index.html），可分階段新增路由與預先渲染資料。

