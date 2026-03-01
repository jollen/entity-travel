# Patch report: tags index feature (2026-03-01)

why
- 新增標籤索引頁，從現有的 /rss.xml 聚合 category 標籤，提升內容導覽與內部連結（SEO）。

what
- 新增檔案：
  - tags/index.html — 標籤索引頁，包含 /assets/tags-client.js。
  - assets/tags-client.js — 客戶端程式：fetch /rss.xml、聚合 category、顯示標籤雲，並在無資料或錯誤時做友善降級訊息。

acceptance
- tags/index.html 可解析且包含 <script src="/assets/tags-client.js" defer>
- 若 rss.xml 有 category，頁面會列出標籤與數量；若沒有，顯示「尚無標籤」。
- 若無法載入 RSS，顯示友善提示，而非拋出未處理錯誤。

files changed
- tags/index.html (new)
- assets/tags-client.js (new)
- product/reports/tags-feature-2026-03-01.md (this report)

verifier
- static-html verifier: entry remains index.html;新增的資源路徑位於 /tags 和 /assets，不會改動既有 entry。

notes
- 下一步（可在後續小 patch）為新增單一標籤頁範本 /tags/<tag>.html 或 server-side build 歸檔。
