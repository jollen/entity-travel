# Patch report: RSS-client 搜尋（search.html + assets/search.js）

- why: 以現有 /rss.xml 為索引，新增一個無後端、輕量的客戶端搜尋功能，讓讀者可以快速找到文章與目的地。
- acceptance (mapped):
  1) 開啟 /search.html 頁面不會報錯（已新增 assets/search.js 並在頁面載入）。
  2) 啟用 JS 時，輸入關鍵字能在 RSS 項目（title、category、description）中搜尋並顯示結果（上限 50 筆）。
  3) 無 JS 時顯示友善提示（頁面已包含 <noscript> 與一個備註）。
  4) 所有新增資產使用相對路徑 /assets/search.js（已在 search.html 引用）。

- files changed:
  - search.html (edited: 插入無 JS 說明節點，保留現有結構與引用)
  - assets/search.js (new: RSS 解析、索引與搜尋、結果渲染)
  - product/reports/search-rss-client.md (this report)
  - product/metrics.json (updated)

- verifier: static-html (entry index.html). This patch keeps index.html unchanged; added asset under /assets so verifier asset check should pass.

- notes: Implementation keeps logic client-side, small and reversible. If roll-back needed, remove assets/search.js and revert search.html edit.
