# Patch report: 新增 tags/index.html

- why: 新增一個輕量 "標籤索引" 頁面，客戶端從 /rss.xml 取得 category，彙整熱門標籤並提供搜尋連結，提升內容可發現性與 SEO。\n
- what: 新增檔案：
  - tags/index.html — 靜態頁面（HTML + inline JS）會 fetch('/rss.xml')、統計 category、排序並顯示列表。若無法取得 RSS，會顯示容錯訊息。\n
- acceptance: 
  1) /tags/index.html 存在且能載入；\n  2) 頁面會 fetch('/rss.xml') 並顯示已排序的標籤清單（按頻率降冪，並顯示數量）；每個標籤連到 /search.html?q=標籤；\n  3) 若 RSS 無法取得，顯示容錯訊息且頁面仍可閱讀；\n  4) static-html verifier 需通過（entry 不變）。\n
- files changed:
  - tags/index.html (新增)
  - product/reports/2026-03-01-add-tags-page.md (新增報告)
  - product/metrics.json (更新/新增)

- verifier: static-html (entry: index.html) — 請執行驗證流程以確認所有資產引用皆存在。

