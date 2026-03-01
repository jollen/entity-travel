# Patch Report: 新增搜尋結果頁 (search-results)

Why:
- 補齊現有 header 中指向 /search-results.html 的連結，提供可分享的搜尋結果 URL（/search-results.html?q=關鍵字）。

What / Acceptance:
- 新增 search-results.html，含基本 head（title、meta description）。
- 新增 assets/search-results.js，並在 search-results.html 以 /assets/search-results.js 引用。
- 頁面會解析 URL 中 q 參數，載入 /rss.xml 作為輕量索引，並顯示匹配結果（標題、描述、連結、發佈日、標籤）。
- static-html verifier 要求：entry (index.html) 保持存在；新增資產路徑相對正確。

Files changed:
- + search-results.html
- + assets/search-results.js
- + product/reports/search-results.md
- + product/metrics.json

Verifier / Notes:
- static-html entry (index.html) 未被改動。
- 新增檔案已包含正確的相對/絕對路徑引用（/assets/search-results.js、/rss.xml）。
- 若部署後無法取得 /rss.xml，會在畫面顯示錯誤訊息，但不會中斷頁面。

Rollout / Rollback:
- 可單獨移除上述兩個檔案來回滾，變更小且易回滾。
