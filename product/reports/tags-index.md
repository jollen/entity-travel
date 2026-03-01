# Report: 新增標籤索引頁（tags/index.html）

why
- 補上能被搜尋引擎收錄的標籤索引頁，利用現有的 /rss.xml 作為輕量資料來源，風險低且可回滾。

what / acceptance
- 新增檔案：tags/index.html（提供可被靜態提供的頁面）
- 新增資產：assets/tags-index.js（載入 /rss.xml 並解析 category，輸出標籤清單）
- 若 RSS 無法取得，頁面會顯示「標籤目前無法載入」而不會拋例外。

files changed
- + tags/index.html
- + assets/tags-index.js
- + product/reports/tags-index.md
- + product/metrics.json (更新)

verifier
- static-html verifier 要求資產引用存在：tags/index.html 已以 /assets/tags-index.js 引用，該檔案也已建立。

notes
- 此實作小而可回滾；未改動既有檔案，僅新增兩個使用者可見檔案與報告。
