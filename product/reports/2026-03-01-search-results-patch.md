# Patch Report: 新增 /search-results.html

why
- 新增一個輕量的搜尋結果頁 /search-results.html，使現有站內搜尋可產生可分享的結果網址（包含 q= 查詢參數）。此頁使用現有的 /rss.xml 作為索引來源，無需伺服器端變更。

acceptance
- /search-results.html 存在。
- 開啟 /search-results.html?q=台北 時，頁面會嘗試 fetch /rss.xml，並顯示基於 RSS 的搜尋結果；若 fetch 失敗會顯示可理解的錯誤訊息。
- 變動可回滾：刪除此檔案即可還原。

files_changed
- create: search-results.html
- create: product/reports/2026-03-01-search-results-patch.md

verifier
- verifier: static-html (entry: index.html)
- notes: 新增的檔案為獨立 HTML，未引用不存在的外部資產（使用內嵌 CSS/JS），因此對靜態驗證風險低。

next
- 若需要，下一步可加入更完整的無障礙導覽、分頁或用現有 /assets/search.js 做共用化（會在下一輪小改進中處理）。
