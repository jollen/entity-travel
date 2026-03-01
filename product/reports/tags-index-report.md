# Tag index feature — report

date: 2026-03-01

why:
- 導航中已有「標籤」連結，但網站並無集中的標籤頁。此變更新增一個輕量、純前端的標籤索引，利用既有的 /rss.xml 作為資料來源，無需後端支持。

what / acceptance:
- 新增檔案 tags/index.html，可在靜態伺服器上載入。
- 頁面會 fetch('/rss.xml')，解析並呈現：標籤列表（按數量排序）以及每個標籤下 1-3 篇代表文章（標題 + 連結與時間）。
- 若 RSS 無法抓取或解析失敗，頁面會顯示友善的 fallback 並在 console.warn 記錄錯誤。

files changed:
- added: tags/index.html
- added: product/reports/tags-index-report.md
- added: product/metrics.json

verifier:
- static-html verifier entry remains index.html. This change adds a new static entry (tags/index.html) and does not introduce new external assets. Asset references use existing /assets/*. No build required.
- verifier result: pending (please run static-html checks in CI/local)

notes:
- Implementation is intentionally self-contained and uses only /rss.xml. Tag links point to /search.html?q=<tag> to allow further exploration without server-side index.
- Follow-up: consider adding small client-side caching or pagination if RSS grows large.
