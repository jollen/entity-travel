# Patch report: 新增 標籤索引頁

- why: 讀者常透過主題（標籤）找文章；網站已有 /rss.xml，可用來在客戶端建構標籤索引，屬於 low-risk 最小改動。
- acceptance: 新增 /tags/index.html 與 /assets/tags.js。打開 /tags/index.html 能成功 fetch /rss.xml 並顯示標籤列表；若無法 fetch，顯示說明訊息。

files added:
- tags/index.html
- assets/tags.js
- product/reports/001-tags-index.md
- product/metrics.json

verifier notes:
- static-html verifier 要求：entry (index.html) 指向 /tags/index.html（已存在），以及 /assets/tags.js 必須存在。已新增上述檔案。請以本報告為變更記錄保存。

next steps:
- (evolution) 為熱門標籤建立個別標籤頁（/tags/<tag>/index.html）或伺服器端產生靜態標籤頁，並在標籤列表加入連結到該頁面的機制。
