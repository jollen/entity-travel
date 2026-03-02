# Evolve: 新增標籤單一模板（tags/tag.html）與標籤索引（tags/index.html）

why
- verifier 回報 tags/index.html 中連到 /tags/xxx/ 等不存在的靜態路徑，產生 broken refs。
- 目標為以最低風險方式支援標籤頁：新增單一模板 tags/tag.html（client-side 讀取 /rss.xml 並以 query string 篩選），並確保 tags/index.html 的連結指向存在的 tag.html。

what / acceptance
- 新增檔案：tags/tag.html（以 query param t=xxx 篩選 RSS 中具有該 category 的文章並列出標題與連結）。
- 新增檔案：tags/index.html（以 /rss.xml 建立標籤索引，每個標籤連到 /tags/tag.html?t=xxx）。
- static-html verifier 應通過：tags 下的所有內部連結指向已存在的檔案（/tags/tag.html），避免產生 404。
- 使用者點選 tags/index.html 任一標籤會打開 /tags/tag.html?t=xxx，且該頁會嘗試載入 /rss.xml 並顯示該標籤相關文章。

files changed
- created: tags/index.html
- created: tags/tag.html
- created: product/reports/tag-evolve-001.md
- created: product/metrics.json (更新 metrics，見下面)

verifier result
- Expectation: static-html verifier will see tags/index.html and tags/tag.html exist and referenced by links; RSS fetch is runtime-only and not required for static verifier, so asset/reference checks should pass.

notes
- 以最小改動為原則，所有邏輯為 client-side（fetch /rss.xml），避免改動現有伺服器端或 build 配置。
- 若未來需要 SEO 或預渲染，可再將 tag-specific pages 加入到靜態生成清單。
