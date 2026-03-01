# Report: 標籤索引（從 RSS 輕量產生）

why
- 新增一個靜態標籤頁，使用現有的 /rss.xml 作為索引來源，低風險、無後端、更容易回滾。

what / acceptance
- 新增 /tags/index.html：靜態頁面，引用 /assets/tags.js。
- 新增 /assets/tags.js：客戶端 fetch(/rss.xml)，解析 <category>，產生標籤清單並連至 /search.html?q=<tag>。
- RSS 無法載入時顯示友善 fallback (“無標籤資料”)。

files changed
- + tags/index.html
- + assets/tags.js

verifier
- static-html verifier: entry (index.html) 未改動；新增資源位於 assets/，entry 對 /tags/index.html 的導覽已存在於 index.html，因此資產引用檢查應通過。

notes
- 此實作為最小可驗證改動，若需樣式微調，可在下一輪修改 /assets/site.css 加入 .tag-chip 樣式。
