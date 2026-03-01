# Patch report: 新增標籤索引頁 (tags/index.html)

Why:
- 依照 evolution_spec，要新增 /tags/index.html，使用 RSS 作為 external signal 建立漸進式標籤列表，改善使用者以標籤瀏覽文章的體驗。

Acceptance / What changed:
- 新增 out/tags/index.html（含 head/title/meta description、語意化標題、說明、#tag-cloud 容器、noscript fallback），並在頁尾載入 /assets/tag-cloud.js（defer）。
- 新增 out/assets/tag-cloud.js：從 /rss.xml 解析 category，計算頻次並渲染成連結至 /search.html?q=tag 的標籤清單（漸進增強）。

Files added:
- tags/index.html
- assets/tag-cloud.js
- product/reports/2026-03-01-add-tags-index.md
- product/metrics.json (updated)

Verifier expectation:
- static-html verifier 檢查 entry (index.html) 不受影響。
- 新檔案中的 /assets/tag-cloud.js 已存在且可被載入（已新增）。
- 若 /assets/site.css 與 /assets/site.js 已存在，則引用正確；若不存在，請補齊樣式檔以通過資產檢查。

Notes:
- 以最小改動為原則，僅新增必要檔案，避免修改既有 entry。
- 若需要，後續可把標籤頁整合成可分頁或按字母排序的版本；或在 tags page 上加入頻次視覺化（字體大小）。
