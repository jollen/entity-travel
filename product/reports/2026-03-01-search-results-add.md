Why
---
新增一個靜態的搜尋結果頁（/search-results.html），以現有的 /rss.xml 作為輕量索引來源。原始需求：index.html 的導覽中已有 /search-results.html 連結，但檔案缺失，會造成 verifier 的 missing-file 錯誤並影響使用者流程。

Acceptance criteria
---
- /search-results.html 檔案存在為純靜態 HTML。
- 使用者造訪 /search-results.html?q=關鍵字 時，頁面會嘗試 fetch /rss.xml，並將符合的項目列出；若 fetch 失敗顯示友善錯誤提示或 noscript 回退訊息。
- 不修改其他現有檔案；新增文件數量少，易回滾。

Files changed
---
- Added: /search-results.html
- Added: /product/reports/2026-03-01-search-results-add.md
- Added: /product/metrics.json

Verifier
---
- Expected: static-html verifier should pass because index.html 的 /search-results.html 連結已可解析（檔案存在），且新增檔案僅引用現有資源（/rss.xml, /assets/site.css, /assets/site.js）。

Notes
---
- 實作採用最小、可回滾的策略：單一新檔案提供核心功能與友善回退訊息。若需更進階的分頁或鍵盤操作，可在後續 evolution 中加入專用腳本檔並更新 metrics / roadmap。