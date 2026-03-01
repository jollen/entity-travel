# Patch Report — 搜尋結果（RSS 即時索引）

date: 2026-03-01

why:
- 提供低風險、可回滾的站內搜尋結果頁，使用現有 /rss.xml 作為輕量索引。

what changed (acceptance):
- 新增 assets/search-results.js：在 /search.html?q=<關鍵字> 時讀取 RSS、篩選並顯示結果（標題、描述、標籤、日期）；處理錯誤與空狀態。

files changed:
- + assets/search-results.js (new)
- + product/reports/2026-03-01-search-results.md (this report)
- + product/metrics.json (updated/created by patch)

verifier:
- static-html verifier 要求資產路徑存在。search.html 已經引用 /assets/search-results.js；本 patch 新增該檔案以通過資產引用檢查。

notes:
- 此實作為「最小修補」，不改動現有搜尋邏輯（search.html 內已有大量 client-side 搜尋程式）。新增檔案會在 DOMContentLoaded 時檢查是否應交由頁面既有 initSearchFromUrl() 處理，否則自行載入 RSS 並渲染結果。
- 建議下一步（evolution）：整合共用搜尋模組到 assets/search.js，並在 index.html 的全域建議中統一使用同一個索引。請於後續演化中逐步重構。
