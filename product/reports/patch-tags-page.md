# Patch: 新增 tags/index.html（標籤索引頁）

- why: 主選單已指向 /tags/index.html，但專案中缺少該檔案，會產生 404 並影響使用性與 SEO。此補丁新增一個輕量標籤索引頁，避免壞鏈結並改善導覽。
- acceptance:
  - /tags/index.html 存在且可開啟
  - 頁面會嘗試以客戶端讀取 /rss.xml 並顯示標籤與文章數，標籤連結至 /search.html?q=標籤
  - 若無法讀取 rss.xml，顯示合理 fallback 訊息
- files_changed:
  - tags/index.html (新增)
  - product/reports/patch-tags-page.md (新增報告)
  - product/metrics.json (更新/新增)
- verifier: static-html (entry index.html 未修改，資源路徑使用現有的 assets)
- notes: 此為最小改動（touch 1 feature file + report/metrics），採用客戶端 RSS 解析以避免大型重構或新增後端。
- timestamp: 2026-03-01T00:00:00Z
